"""Build the GEON website in docs/ from spec.md, docs/examples/*.geon and tools/pages/*.html.

    uv run --with markdown --with tiktoken tools/build_site.py

The examples are made by tools/build_examples.py. explore.html and form.html are applications and are edited by hand. docs/shared/ comes from the jameswil.com
repository (scripts/sync-geon.sh). docs/geon.js is geon-js bundled for the browser:

    npx esbuild geon-js/src/index.ts --bundle --format=iife --global-name=GEON --target=es2020 --outfile=docs/geon.js
"""
import datetime
import html
import json
import re
import sys
from pathlib import Path

import markdown
import tiktoken

ROOT = Path(__file__).resolve().parent.parent
DOCS, PAGES = ROOT / "docs", ROOT / "tools" / "pages"
SITE = "https://jwilliamsresearch.github.io/GEON/"
NAV = [("index", "About"), ("guide", "Guide"), ("examples", "Examples"), ("spec", "Spec"), ("explore", "Map"), ("form", "Build"), ("check", "Check")]
AUTHOR = {"@type": "Person", "name": "James Williams", "url": "https://jameswil.com/"}
COORD = re.compile(r"-?\d+(\.\d+)?, *-?\d+(\.\d+)?")
TODAY = datetime.date.today().isoformat()


def highlight(code: str) -> str:
    out = []
    esc = lambda s: html.escape(s, quote=False)
    for line in code.strip("\n").splitlines():
        m = re.match(r"^(\s*)(- )?([A-Z_]+|(?<=  )[a-z_]+|[a-z_]+):(\s*)(.*)$", line) if not re.match(r"^\s*- (?!PLACE:)", line) or re.match(r"^\s*- [a-z_]+: ", line) else None
        if m:
            pad, dash, key, gap, value = m.groups()
            out.append(f'{pad}{dash or ""}<span class="geon-{"key" if value else "section"}">{key}:</span>{gap}'
                       + (f'<span class="geon-{"coord" if COORD.fullmatch(value) else "value"}">{esc(value)}</span>' if value else ""))
        elif line.lstrip().startswith("- "):
            out.append(f'<span class="geon-list">{esc(line)}</span>')
        else:
            out.append(esc(line))
    return "\n".join(out)


def slug(value: str, sep: str) -> str:
    return re.sub(r"\s+", sep, re.sub(r"[^\w\s-]", "", value).strip().lower())


# The specification
text = (ROOT / "spec.md").read_text(encoding="utf-8")
md = markdown.Markdown(extensions=["tables", "fenced_code", "toc", "sane_lists"], extension_configs={"toc": {"slugify": slug, "toc_depth": "2-3"}})
spec = md.convert(text.split("\n", 2)[2])  # the page has its own h1
spec = re.sub(r'<pre><code class="language-geon">(.*?)</code></pre>', lambda m: f'<pre tabindex="0"><code>{highlight(html.unescape(m[1]))}</code></pre>', spec, flags=re.S)
spec = spec.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")
(DOCS / "spec.md").write_text(text, encoding="utf-8")

# The examples
files = {p.stem: p.read_text(encoding="utf-8") for p in sorted((DOCS / "examples").glob("*.geon"))}
name = lambda t: re.search(r"^PLACE: (.*)", t, re.M)[1]
kind = lambda t: re.search(r"^TYPE: (.*)", t, re.M)[1].replace("_", " ").capitalize()
order = sorted(files, key=lambda k: (k != "old-market-square-nottingham", k != "bull-ring-markets-birmingham", k))
examples = "\n".join(f'''      <section class="row example" id="{k}">
        <div><h2>{html.escape(name(files[k]))}</h2><p>{kind(files[k])}{", with places inside it" if "CONTAINS:" in files[k] else ""}</p></div>
        <div>
          <pre class="block" id="x-{k}" tabindex="0">{highlight(files[k])}</pre>
          <div class="tools"><button class="btn" data-copy="x-{k}"><i class="i i-copy" aria-hidden="true"></i><span>Copy</span></button><a class="btn" href="examples/{k}.geon" download><i class="i i-download-simple" aria-hidden="true"></i>Download</a><a class="btn" href="check.html?example={k}"><i class="i i-check-circle" aria-hidden="true"></i>Open in the checker</a></div>
        </div>
      </section>''' for k in order)
options = "".join(f'<option value="{k}">{html.escape(name(files[k]))}</option>' for k in order)

# Real data for the rest of the site, all taken from the examples
sys.path.insert(0, str(ROOT / "geon-py"))
sys.dont_write_bytecode = True
import geon  # noqa: E402

FIRST = "old-market-square-nottingham"


def part(text: str, keys: str) -> str:
    """The named top-level fields of a file."""
    blocks = re.split(r"^(?=[A-Z])", text, flags=re.M)
    return "".join(b for b in blocks if b.split(":")[0] in keys.split(",")).rstrip()


def as_geojson(text: str) -> dict:
    """The file as GeoJSON, with every field kept, so that both hold the same facts."""
    p = geon.parse(text)
    f = geon.to_geojson(p)
    if p.lifespan:
        f["properties"]["lifespan"] = p.lifespan
    if p.contains:
        f["properties"]["contains"] = [as_geojson(geon.generate(c)) for c in p.contains]
    f.pop("id", None)
    return f


enc = tiktoken.get_encoding("cl100k_base")
size = lambda t: len(enc.encode(t))
short = part(files[FIRST], "PLACE,TYPE,LOCATION,PURPOSE,EXPERIENCE,ADJACENCIES")
sample = as_geojson(short)
tokens = {"geon": size(short), "pretty": size(json.dumps(sample, indent=2, ensure_ascii=False)), "compact": size(json.dumps(sample, separators=(",", ":"), ensure_ascii=False))}
total = {"geon": sum(size(t) for t in files.values()), "pretty": sum(size(json.dumps(as_geojson(t), indent=2, ensure_ascii=False)) for t in files.values()),
         "compact": sum(size(json.dumps(as_geojson(t), separators=(",", ":"), ensure_ascii=False)) for t in files.values())}
saving = {"n": len(files), **{k: round(100 * (1 - total["geon"] / total[k])) for k in ("pretty", "compact")}}
saving["more"] = -saving.pop("compact")
assert saving["pretty"] > 0 and saving["more"] > 0, "the wording on index.html and geojson.html assumes GEON sits between the two layouts"

answers = json.loads((ROOT / "tools" / "answers.json").read_text(encoding="utf-8"))
places = []
for k in ("old-market-square-nottingham", "nottingham-castle", "sherwood-forest-national-nature-reserve"):
    p = geon.parse(files[k])
    places.append({"name": p.place, "lat": p.location.lat, "lon": p.location.lon, "zoom": 12 if "natural" in p.type else 16, "geon": files[k].rstrip(), "geojson": as_geojson(files[k]),
                   "llm": {"prompt": "Using only this GEON file, describe the place for a first-time visitor.", "response": answers[k]}})
hero = []
for k in order:
    p = geon.parse(files[k])
    hero.append({"name": p.place, "lat": p.location.lat, "lon": p.location.lon, "zoom": 13 if geon.parse(files[k]).area.endswith("km²") else 16, "text": re.sub(r" \([^)]*(?:within|per)[^)]*\)", "", part(files[k], "PLACE,TYPE,LOCATION,AREA,PURPOSE,EXPERIENCE"))})
(DOCS / "places.js").write_text("// Built by tools/build_site.py from docs/examples. \u00a9 OpenStreetMap contributors (ODbL), Wikidata (CC0).\nconst PLACES = " + json.dumps(places, ensure_ascii=False, indent=1) + ";\nconst HERO_PLACES = " + json.dumps(hero, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")

layout = (ROOT / "tools" / "layout.html").read_text(encoding="utf-8")
pages = []
for path in sorted(PAGES.glob("*.html")):
    head, body = path.read_text(encoding="utf-8").split("-->\n", 1)
    meta = json.loads(head.removeprefix("<!--"))
    url = SITE + ("" if path.stem == "index" else path.name)
    body = body.replace("{{examples}}", examples).replace("{{options}}", options).replace("{{toc}}", md.toc).replace("{{spec}}", spec)
    body = re.sub(r"\{\{geon:(.*?)\}\}", lambda m: highlight(m[1]), body, flags=re.S)
    body = re.sub(r"\{\{part:([\w-]+):([\w,]+)\}\}", lambda m: highlight(part(files[m[1]], m[2])), body)
    body = body.replace("{{hero}}", highlight(hero[0]["text"])).replace("{{count}}", str(len(files))).replace("{{compare:geon}}", highlight(short)).replace("{{compare:geojson}}", html.escape(json.dumps(sample, indent=2, ensure_ascii=False), quote=False))
    body = re.sub(r"\{\{saving:(\w+)\}\}", lambda m: str(saving[m[1]]), body)
    body = re.sub(r"\{\{tokens:(\w+)\}\}", lambda m: str(tokens[m[1]]), body)
    base = {"@context": "https://schema.org", "name": meta["title"], "description": meta["description"], "url": url, "author": AUTHOR}
    if meta["type"] == "home":
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "WebSite", "@id": SITE + "#site", "url": SITE, "name": "GEON", "alternateName": "Geospatial Experience-Oriented Notation", "author": AUTHOR},
            {"@type": "SoftwareSourceCode", "name": "GEON", "description": meta["description"], "codeRepository": "https://github.com/jwilliamsresearch/GEON", "programmingLanguage": ["Python", "Rust", "TypeScript"], "license": "https://opensource.org/license/mit", "author": AUTHOR, "url": SITE},
            {"@type": "ScholarlyArticle", "headline": "Geospatial Experience-Oriented Notation (GEON): A Semantic Format for LLM-Native Spatial Intelligence", "author": AUTHOR, "datePublished": "2026-02", "url": "https://jameswil.com/assets/papers/Williams2026GEON.pdf"}]}
    elif meta["type"] == "app":
        ld = base | {"@type": "WebApplication", "applicationCategory": "DeveloperApplication", "operatingSystem": "Any", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "GBP"}}
    else:
        ld = base | {"@type": "TechArticle", "headline": meta["title"], "dateModified": TODAY, "isPartOf": {"@id": SITE + "#site"}}
        if meta["type"] == "spec":
            ld |= {"version": "0.1.1", "datePublished": "2026-02", "license": "https://creativecommons.org/licenses/by/4.0/"}
    nav = "".join(f'      <a href="{p}.html"{" aria-current=" + chr(34) + "page" + chr(34) if n == meta["nav"] else ""}>{n}</a>\n' for p, n in NAV)
    out = layout
    for k, v in {"title": html.escape(meta["title"]), "description": html.escape(meta["description"]), "url": url, "nav": nav, "ld": json.dumps(ld, ensure_ascii=False).replace("</", "<\\/"),
                 "head": "".join(f'  <link rel="stylesheet" href="{c}">\n' for c in meta.get("css", [])), "scripts": "".join(f'  <script src="{s}"></script>\n' for s in meta.get("scripts", [])), "body": body}.items():
        out = out.replace("{{" + k + "}}", v)
    assert "{{" not in re.sub(r"<script.*?</script>", "", out, flags=re.S), path
    (DOCS / path.name).write_text(out, encoding="utf-8")
    pages.append("" if path.stem == "index" else path.name)

pages = sorted(pages + ["explore.html", "form.html"])
(DOCS / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}{p}</loc><lastmod>{TODAY}</lastmod></url>\n" for p in pages) + "</urlset>\n", encoding="utf-8")
print("built", len(pages), "pages; one place", tokens, "; all", total, saving)
