"""Write docs/examples/*.geon from OpenStreetMap and Wikidata. Nothing in them is typed in by hand
except the name and type of each place, so every fact can be traced and refreshed.

    uv run --with shapely tools/build_examples.py [cache folder]

Two qualities are calculated, since they can be measured from a map:
  openness      the share of ground within 150 m, outside the place itself if it is a building, under buildings or trees
  permeability  the number of junctions between streets and paths within 250 m, for each hectare
Nothing else about how a place feels is included. That needs a person to go there.
"""
import datetime
import json
import math
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize, unary_union

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "examples"
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else None
TODAY = datetime.date.today().isoformat()
AGENT = {"User-Agent": "geon-examples-build/1.0 (+https://github.com/jwilliamsresearch/GEON)"}

# name, type, OpenStreetMap elements (several are joined), Wikidata item
PLACES = [
    ("Old Market Square, Nottingham", "public_space", ["relation/1060214"], "Q7084480"),
    ("Bull Ring Markets, Birmingham", "public_space", ["way/191725370", "way/28695995", "way/23975772"], None),
    ("Nottingham Castle", "landmark", ["way/16459858"], "Q17642916"),
    ("Sherwood Forest National Nature Reserve", "natural_feature", ["way/29432331"], "Q919191"),
    ("Eiffel Tower", "landmark", ["way/5013364"], "Q243"),
    ("Taj Mahal", "landmark", ["way/375257537"], "Q9141"),
    ("Sydney Opera House", "building", ["relation/9596872"], "Q45178"),
    ("Central Park", "public_space", ["way/427818536"], "Q160409"),
    ("Elizabeth Tower (Big Ben)", "landmark", ["way/123557148"], "Q41225"),
    ("CN Tower", "landmark", ["way/32742038"], "Q134883"),
    ("Square One Shopping Centre", "building", ["way/680646318"], "Q1629202"),
]
INSIDE = {"way/191725370": "public_space", "way/28695995": "building", "way/23975772": "building"}
PURPOSE = {("amenity", "marketplace"): "market trading", ("amenity", "arts_centre"): "performing arts", ("shop", "mall"): "retail", ("landuse", "retail"): "retail",
           ("tourism", "attraction"): "tourism", ("leisure", "park"): "recreation", ("leisure", "nature_reserve"): "nature conservation", ("historic", "tomb"): "mausoleum",
           ("historic", "castle"): "heritage", ("historic", "monument"): "heritage", ("tower:type", "communication"): "communications", ("place", "square"): "public square",
           ("communication:radio", "yes"): "broadcasting", ("communication:radio", "fm"): "broadcasting"}


def fetch(url, data=None, key=None):
    path = CACHE / f"{key}.json" if CACHE and key else None
    if path and path.exists():
        return json.loads(path.read_text())
    for attempt in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=AGENT), timeout=60) as r:
                out = json.load(r)
            if "error" not in out:
                break
        except Exception as e:
            print("  retry:", e)
        time.sleep(4 * (attempt + 1))
    else:
        raise SystemExit(f"could not fetch {key or url}")
    if path:
        path.write_text(json.dumps(out))
    time.sleep(1.5)
    return out


def shape(e):
    if e["type"] == "node":
        return Point(e["lon"], e["lat"])
    if e["type"] == "way":
        pts = [(p["lon"], p["lat"]) for p in e.get("geometry", [])]
        return Polygon(pts).buffer(0) if len(pts) > 3 and pts[0] == pts[-1] else LineString(pts) if len(pts) > 1 else None
    lines = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]]) for m in e.get("members", []) if m.get("role") in ("outer", "") and len(m.get("geometry") or []) > 1]
    polys = list(polygonize(unary_union(lines))) if lines else []
    return unary_union(polys) if polys else None


def metres(lat, lon):
    kx = 111320 * math.cos(math.radians(lat))
    from shapely.affinity import affine_transform
    return lambda g: affine_transform(g, [kx, 0, 0, 110574, -lon * kx, -lat * 110574])


def bearing(x, y):
    return ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"][round(math.degrees(math.atan2(x, y)) / 45) % 8]


def about(d):
    return f"{round(d, -1 if d < 1000 else -2):.0f}m" if d < 1000 else f"{d / 1000:.1f}km"


def best(tags):
    return tags.get("name:en") or tags.get("name")


def wikidata(ids):
    return fetch("https://www.wikidata.org/w/api.php?format=json&action=wbgetentities&props=labels|claims&languages=en&ids=" + "|".join(ids), key="wd-" + "-".join(ids)[:80])["entities"]


def claims(entity, prop):
    cs = [c for c in entity.get("claims", {}).get(prop, []) if c["rank"] != "deprecated" and c["mainsnak"]["snaktype"] == "value" and "P582" not in c.get("qualifiers", {})]
    return [c for c in cs if c["rank"] == "preferred"] or cs


def value(c):
    return c["mainsnak"]["datavalue"]["value"]


def labels(entity, prop, limit=3):
    ids = [value(c)["id"] for c in claims(entity, prop)][:limit]
    found = wikidata(ids) if ids else {}
    return [found[i]["labels"]["en"]["value"] for i in ids if "en" in found[i].get("labels", {})]


def year(c):
    v = value(c)
    return re.match(r"\+0*(\d+)", v["time"])[1] if v["precision"] >= 9 and v["time"][0] == "+" else None


def scale(x, limits, words):
    return words[sum(x >= l for l in limits)]


def build(name, kind, refs, qid):
    sel = "".join(f'{r.split("/")[0]}({r.split("/")[1]});' for r in refs)
    slug = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()).strip("-")
    parts = fetch("https://overpass-api.de/api/interpreter", urllib.parse.urlencode({"data": f"[out:json][timeout:50];({sel});out geom;"}).encode(), f"own-{slug}")["elements"]
    parts.sort(key=lambda e: refs.index(f'{e["type"]}/{e["id"]}'))
    own = unary_union([shape(e) for e in parts])
    outline = own if own.geom_type == "Polygon" else own.convex_hull
    point = own.centroid if own.contains(own.centroid) or len(refs) > 1 else own.representative_point()
    lat, lon = point.y, point.x
    m = metres(lat, lon)
    area = m(outline).area
    reach = max(700, math.sqrt(area) * .75)
    near = fetch("https://overpass-api.de/api/interpreter", urllib.parse.urlencode({"data": f"""[out:json][timeout:55];
(nwr["name"]["tourism"~"^(attraction|museum|gallery)$"](around:{reach:.0f},{lat},{lon});nwr["name"]["historic"](around:{reach:.0f},{lat},{lon});nwr["name"]["leisure"~"^(park|garden|stadium)$"](around:{reach:.0f},{lat},{lon});
nwr["name"]["amenity"~"^(theatre|townhall|place_of_worship|library|arts_centre|university)$"](around:{reach:.0f},{lat},{lon});way["name"]["building"]["shop"="mall"](around:{reach:.0f},{lat},{lon}););out tags center;
nwr["name"]["railway"~"^(station|halt|tram_stop)$"](around:4000,{lat},{lon});out tags center;nwr["name"]["amenity"="bus_station"](around:4000,{lat},{lon});out tags center;"""}).encode(), f"near-{slug}")["elements"]
    ground = fetch("https://overpass-api.de/api/interpreter", urllib.parse.urlencode({"data": f"""[out:json][timeout:55];
(wr["building"](around:160,{lat},{lon});wr["natural"="wood"](around:160,{lat},{lon});wr["landuse"="forest"](around:160,{lat},{lon}););out geom;
way["highway"]["highway"!~"^(motorway|motorway_link|construction|proposed|platform)$"](around:260,{lat},{lon});out geom;"""}).encode(), f"ground-{slug}")["elements"]
    entity = wikidata([qid])[qid] if qid else {}
    tags = {k: v for e in reversed(parts) for k, v in e["tags"].items()}

    L = [f"PLACE: {name}", f"TYPE: {kind}", f"ID: osm:{refs[0]}", f"LOCATION: {lat:.5f}, {lon:.5f}"]
    tol = max(3.0, math.sqrt(area) / 25)
    ring = m(outline).simplify(tol)
    while len(ring.exterior.coords) > 13:
        tol *= 1.3
        ring = m(outline).simplify(tol)
    kx = 111320 * math.cos(math.radians(lat))
    L += ["BOUNDARY:"] + [f"  - {y / 110574 + lat:.5f}, {x / kx + lon:.5f}" for x, y in ring.exterior.coords]
    L.append(f"AREA: {area / 1e6:.2f} km²" if area > 1e6 else f"AREA: {float(f'{area:.2g}'):.0f} sqm")
    if up := [c for c in claims(entity, "P2044") if value(c)["unit"].endswith("Q11573")]:
        L.append(f'ELEVATION: {float(value(up[0])["amount"]):g}m above sea level')

    purpose = list(dict.fromkeys([p for (k, v), p in PURPOSE.items() if tags.get(k) == v] + [x for x in labels(entity, "P366") if x != "tourist attraction"]))
    if purpose:
        L += ["PURPOSE:"] + [f"  - {p}" for p in purpose]

    disc = Point(0, 0).buffer(150)
    around = disc.difference(m(own)) if kind in ("building", "landmark") else disc
    if around.area < disc.area / 5:  # the place fills the circle, so measure all of it
        around = disc
    cover = [m(g) for e in ground if "highway" not in e.get("tags", {}) and (g := shape(e)) is not None and g.area > 0]
    closed = unary_union([c.buffer(0) for c in cover]).intersection(around).area / around.area if cover else 0
    nodes = Counter(n for e in ground if "highway" in e.get("tags", {}) for n in {(p["lat"], p["lon"]) for p in e["geometry"]})
    ends = Counter((e["geometry"][i]["lat"], e["geometry"][i]["lon"]) for e in ground if "highway" in e.get("tags", {}) for i in (0, -1))
    junctions = sum(1 for n, c in nodes.items() if c > 1 and 2 * c - ends[n] > 2 and m(Point(n[1], n[0])).distance(Point(0, 0)) <= 250)
    dense = junctions / (math.pi * 6.25)
    words = ["very_low", "low", "medium", "high", "very_high"]
    trees = any(e.get("tags", {}).get("natural") == "wood" or e.get("tags", {}).get("landuse") == "forest" for e in ground)
    L += ["EXPERIENCE:", f'  openness: {scale(closed, [.05, .2, .4, .6], words[::-1])} ({closed:.0%} of the ground within 150m is under buildings{" or trees" if trees else ""})',
          f'  permeability: {scale(dense, [1, 3, 6, 12], words)} ({dense:.1f} street and path junctions per hectare within 250m)']

    character = [f"{x} style" if "style" not in x and "architecture" not in x else x for x in labels(entity, "P149")] + [x if x.startswith("listed") else f"listed as {x}" for x in labels(entity, "P1435")]
    if tags.get("listed_status") and not any("Grade" in c for c in character):
        character.append(f'{tags["listed_status"]} listed')
    if character:
        L += ["CHARACTER:"] + [f"  - {c}" for c in character]

    seen, neighbours = {name.split(",")[0].lower(), *(best(e["tags"]).lower() for e in parts if best(e["tags"]))}, []
    for e in near:
        t = e["tags"]
        c = e.get("center") or e
        n = best(t)
        if "lat" not in c or not n or f'{e["type"]}/{e["id"]}' in refs or not n.isascii() and not t.get("name:en"):
            continue
        p = m(Point(c["lon"], c["lat"]))
        entry = (p.distance(m(own)), n, bearing(p.x, p.y), t, p.distance(Point(0, 0)), e["type"])
        if t.get("railway") in ("station", "halt", "tram_stop") or t.get("amenity") == "bus_station":
            continue
        # larger or better-known things first: those with their own Wikidata item
        if t.get("wikidata") and t["wikidata"] != qid and n.lower() not in seen and not own.contains(Point(c["lon"], c["lat"])):
            seen.add(n.lower())
            neighbours.append(entry)
    neighbours.sort(key=lambda x: (x[5] == "node", x[0]))
    if neighbours:
        L += ["ADJACENCIES:"] + [f"  - {n} ({about(max(d, 10))} {b})" for d, n, b, *_ in sorted(neighbours[:4])]

    link = []
    for label, test in (("nearest_station", lambda t: t.get("railway") in ("station", "halt") and t.get("station") != "miniature" and t.get("usage") != "tourism"), ("nearest_tram_stop", lambda t: t.get("railway") == "tram_stop"), ("nearest_bus_station", lambda t: t.get("amenity") == "bus_station")):
        found = sorted((m(Point((e.get("center") or e)["lon"], (e.get("center") or e)["lat"])).distance(m(own)), best(e["tags"])) for e in near if test(e["tags"]) and best(e["tags"]) and "lat" in (e.get("center") or e))
        if found and (label != "nearest_bus_station" or found[0][0] < 600) and (label != "nearest_tram_stop" or found[0][0] < 1500):
            link.append(f"  {label}: {found[0][1]} ({about(max(found[0][0], 10))})")
    if tags.get("wheelchair"):
        link.append(f'  wheelchair_access: {tags["wheelchair"]}')
    if link:
        L += ["CONNECTIVITY:"] + link

    if len(parts) > 1:
        L.append("CONTAINS:")
        for e in parts:
            g = shape(e)
            c = g.centroid
            L += [f'  - PLACE: {best(e["tags"])}', f'    TYPE: {INSIDE[e["type"] + "/" + str(e["id"])]}', f"    LOCATION: {c.y:.5f}, {c.x:.5f}", f"    AREA: {float(f'{m(g).area:.2g}'):.0f} sqm", "    PURPOSE: market trading"]
    if inside := labels(entity, "P131", 1):
        L.append(f"PART_OF: {inside[0]}")

    now = []
    if len(parts) == 1 and tags.get("opening_hours"):
        now.append(f'  opening_hours: {tags["opening_hours"].replace("; ", ", ")}')
    if v := [c for c in claims(entity, "P1174") if "P585" in c.get("qualifiers", {})]:
        c = max(v, key=lambda c: c["qualifiers"]["P585"][0]["datavalue"]["value"]["time"])
        now.append(f'  visitors: {float(value(c)["amount"]):,.0f} in {c["qualifiers"]["P585"][0]["datavalue"]["value"]["time"][1:5]}')
    if now:
        L += ["TEMPORAL:"] + now
    life = []
    if y := [y for c in claims(entity, "P571") if (y := year(c))]:
        life.append(f"  established: {min(y, key=int)}")
    elif tags.get("start_date"):
        life.append(f'  established: {tags["start_date"]}')
    if y := [y for c in claims(entity, "P1619") if (y := year(c))]:
        life.append(f"  opened: {min(y, key=int)}")
    if len(life) == 2 and life[0].split()[-1] == life[1].split()[-1]:
        life = life[1:]
    if life:
        L += ["LIFESPAN:"] + life

    form = []
    # the two sources often name different people, so keep both, OpenStreetMap first
    plain = lambda n: unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode().lower()
    named = [n.strip() for n in tags.get("architect", "").split(";") if n.strip()]
    named += [n for n in labels(entity, "P84", 5) if plain(n).split()[-1] not in {plain(x).split()[-1] for x in named}]
    if named:
        form.append(f'  architect: {", ".join(named)}')
    if tags.get("height") and kind != "public_space":
        form.append(f'  height: {tags["height"].rstrip("m ")}m')
    if a := labels(entity, "P186"):
        form.append(f'  materials: {", ".join(a)}')
    if form:
        L += ["BUILT_FORM:"] + form

    L += ["SOURCE:", f'  - OpenStreetMap contributors ({", ".join(refs)}), ODbL']
    if qid:
        L.append(f"  - Wikidata ({qid}), CC0")
    L += ["CONFIDENCE:", "  geometry: high (mapped outline, simplified)", "  experience: medium (calculated from the map, not observed)", f"UPDATED: {TODAY}"]
    (OUT / f"{slug}.geon").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("wrote", slug)


for p in PLACES:
    build(*p)
