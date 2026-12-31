/* geon-js, built by tools/build_site.py. Do not edit. */
"use strict";
var GEON = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // geon-js/src/index.ts
  var index_exports = {};
  __export(index_exports, {
    GeonPlace: () => GeonPlace,
    fromGeoJSON: () => fromGeoJSON,
    generate: () => generate,
    parse: () => parse
  });

  // geon-js/src/models.ts
  var GeonPlace = class {
    constructor() {
      // --- Identity (2.2.1) ---
      this.place = "";
      this.type = "";
      this.id = null;
      // --- Geometry (2.2.2) ---
      this.location = null;
      this.boundary = [];
      this.extent = null;
      this.elevation = null;
      this.area = null;
      // --- Semantic (2.2.3) ---
      this.purpose = [];
      this.experience = {};
      this.character = [];
      // --- Relational (2.2.4) ---
      this.adjacencies = [];
      this.connectivity = {};
      this.contains = [];
      this.part_of = null;
      this.viewsheds = [];
      // --- Temporal (2.2.5) ---
      this.temporal = {};
      this.lifespan = {};
      // --- Data provenance (2.2.6) ---
      this.source = [];
      this.confidence = {};
      this.updated = null;
      // --- Extended / domain-specific (2.3) ---
      this.built_form = {};
      this.ecology = {};
      this.infrastructure = {};
      this.demographics = {};
      this.economy = {};
      // --- Extensions (section 9) ---
      this.visual = {};
      this.history = [];
      this.vertical_profile = {};
      // --- Catch-all for unknown / user-defined fields ---
      this.extra = {};
    }
  };

  // geon-js/src/parser.ts
  var COORD_RE = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;
  function indentLevel(line) {
    return line.length - line.trimStart().length;
  }
  function parseCoordinate(text) {
    const m = COORD_RE.exec(text);
    if (m) {
      return { lat: parseFloat(m[1]), lon: parseFloat(m[2]) };
    }
    return null;
  }
  function splitKeyValue(line) {
    const stripped = line.trim();
    const idx = stripped.indexOf(":");
    if (idx === -1) return null;
    const key = stripped.substring(0, idx).trim();
    const value = stripped.substring(idx + 1).trim();
    return [key, value];
  }
  function tokenizeLines(text) {
    return text.split("\n").filter((line) => line.trim().length > 0).map((line) => ({
      indent: indentLevel(line),
      content: line.trim()
    }));
  }
  function parseBlock(lines, start, baseIndent) {
    const result = {};
    let i = start;
    while (i < lines.length) {
      const line = lines[i];
      if (line.indent < baseIndent) {
        break;
      }
      if (line.indent > baseIndent) {
        i++;
        continue;
      }
      const kv = splitKeyValue(line.content);
      if (kv) {
        const [key, value] = kv;
        if (value) {
          result[key] = value;
          i++;
        } else {
          const [children, nextI] = collectChildren(lines, i + 1, baseIndent + 2);
          result[key] = children;
          i = nextI;
        }
      } else {
        i++;
      }
    }
    return [result, i];
  }
  function collectChildren(lines, start, childIndent) {
    if (start >= lines.length) return [[], start];
    const firstLine = lines[start];
    if (firstLine.indent < childIndent) return [[], start];
    const isList = firstLine.content.startsWith("- ");
    if (isList) {
      const items = [];
      let i = start;
      while (i < lines.length) {
        const line = lines[i];
        if (line.indent < childIndent) break;
        if (line.indent === childIndent && line.content.startsWith("- ")) {
          const itemText = line.content.substring(2).trim();
          const kv = splitKeyValue(itemText);
          if (kv && kv[0] === "PLACE") {
            let j2 = i + 1;
            while (j2 < lines.length && lines[j2].indent > childIndent) {
              j2++;
            }
            const fieldIndent = j2 > i + 1 ? lines[i + 1].indent : childIndent + 2;
            const [subBlock, _] = parseBlock(lines, i + 1, fieldIndent);
            if (kv) subBlock[kv[0]] = kv[1];
            items.push(subBlock);
            i = j2;
            continue;
          }
          let j = i + 1;
          while (j < lines.length && lines[j].indent > childIndent) {
            j++;
          }
          if (j > i + 1) {
            const fieldIndent = lines[i + 1].indent;
            const [subBlock, _] = parseBlock(lines, i + 1, fieldIndent);
            if (kv) {
              subBlock[kv[0]] = kv[1];
            } else {
              subBlock["_value"] = itemText;
            }
            items.push(subBlock);
            i = j;
          } else {
            items.push(itemText);
            i++;
          }
        } else {
          i++;
        }
      }
      return [items, i];
    } else {
      return parseBlock(lines, start, childIndent);
    }
  }
  function rawToPlace(raw) {
    const p = new GeonPlace();
    if (raw["PLACE"]) p.place = raw["PLACE"];
    if (raw["TYPE"]) p.type = raw["TYPE"];
    if (raw["ID"]) p.id = raw["ID"];
    if (raw["LOCATION"]) p.location = parseCoordinate(raw["LOCATION"]);
    if (raw["BOUNDARY"] && Array.isArray(raw["BOUNDARY"])) {
      for (const item of raw["BOUNDARY"]) {
        const coord = parseCoordinate(typeof item === "string" ? item : String(item));
        if (coord) p.boundary.push(coord);
      }
    }
    if (raw["EXTENT"]) {
      const parts = String(raw["EXTENT"]).split(",").map((s) => s.trim());
      if (parts.length === 4) {
        p.extent = {
          north: parseFloat(parts[0]),
          south: parseFloat(parts[1]),
          east: parseFloat(parts[2]),
          west: parseFloat(parts[3])
        };
      }
    }
    if (raw["ELEVATION"]) p.elevation = raw["ELEVATION"];
    if (raw["AREA"]) p.area = raw["AREA"];
    const toStringList = (val) => {
      if (Array.isArray(val)) return val.map(String);
      if (typeof val === "string") return [val];
      return [];
    };
    const toStringMap = (val) => {
      if (typeof val === "object" && val !== null && !Array.isArray(val)) {
        const res = {};
        for (const k in val) {
          res[k] = String(val[k]);
        }
        return res;
      }
      return {};
    };
    p.purpose = toStringList(raw["PURPOSE"]);
    p.experience = toStringMap(raw["EXPERIENCE"]);
    p.character = toStringList(raw["CHARACTER"]);
    p.adjacencies = toStringList(raw["ADJACENCIES"]);
    p.connectivity = toStringMap(raw["CONNECTIVITY"]);
    if (raw["CONTAINS"] && Array.isArray(raw["CONTAINS"])) {
      for (const item of raw["CONTAINS"]) {
        if (typeof item === "object") {
          p.contains.push(rawToPlace(item));
        } else if (typeof item === "string") {
          const child = new GeonPlace();
          child.place = item;
          p.contains.push(child);
        }
      }
    }
    if (raw["PART_OF"]) p.part_of = raw["PART_OF"];
    if (raw["VIEWSHEDS"]) p.viewsheds = raw["VIEWSHEDS"];
    p.temporal = raw["TEMPORAL"] || {};
    p.lifespan = toStringMap(raw["LIFESPAN"]);
    p.source = toStringList(raw["SOURCE"]);
    p.confidence = toStringMap(raw["CONFIDENCE"]);
    p.updated = raw["UPDATED"] || null;
    p.built_form = raw["BUILT_FORM"] || {};
    p.ecology = raw["ECOLOGY"] || {};
    p.infrastructure = raw["INFRASTRUCTURE"] || {};
    p.demographics = raw["DEMOGRAPHICS"] || {};
    p.economy = raw["ECONOMY"] || {};
    p.visual = raw["VISUAL"] || {};
    p.vertical_profile = raw["VERTICAL_PROFILE"] || {};
    if (Array.isArray(raw["HISTORY"])) {
      p.history = raw["HISTORY"];
    }
    const known = /* @__PURE__ */ new Set([
      "PLACE",
      "TYPE",
      "ID",
      "LOCATION",
      "BOUNDARY",
      "EXTENT",
      "ELEVATION",
      "AREA",
      "PURPOSE",
      "EXPERIENCE",
      "CHARACTER",
      "ADJACENCIES",
      "CONNECTIVITY",
      "CONTAINS",
      "PART_OF",
      "VIEWSHEDS",
      "TEMPORAL",
      "LIFESPAN",
      "SOURCE",
      "CONFIDENCE",
      "UPDATED",
      "BUILT_FORM",
      "ECOLOGY",
      "INFRASTRUCTURE",
      "DEMOGRAPHICS",
      "ECONOMY",
      "VISUAL",
      "HISTORY",
      "VERTICAL_PROFILE"
    ]);
    for (const k in raw) {
      if (!known.has(k)) {
        p.extra[k] = raw[k];
      }
    }
    return p;
  }
  function parse(text) {
    const lines = tokenizeLines(text);
    if (lines.length === 0) return new GeonPlace();
    const [raw, _] = parseBlock(lines, 0, 0);
    return rawToPlace(raw);
  }

  // geon-js/src/generator.ts
  var INDENT = "  ";
  function writeIndent(depth) {
    return INDENT.repeat(depth);
  }
  function writeLine(key, value, depth) {
    return `${writeIndent(depth)}${key}: ${value}
`;
  }
  function writeSection(key, depth) {
    return `${writeIndent(depth)}${key}:
`;
  }
  function writeList(items, depth) {
    let buf = "";
    for (const item of items) {
      buf += `${writeIndent(depth)}- ${item}
`;
    }
    return buf;
  }
  function writeDict(map, depth) {
    let buf = "";
    const keys = Object.keys(map).sort();
    for (const key of keys) {
      const val = map[key];
      if (typeof val === "object" && val !== null) {
        buf += `${writeIndent(depth)}${key}:
`;
        if (!Array.isArray(val)) {
          buf += writeDict(val, depth + 1);
        }
      } else {
        buf += `${writeIndent(depth)}${key}: ${val}
`;
      }
    }
    return buf;
  }
  function generateNested(place, depth) {
    let buf = `${writeIndent(depth)}- PLACE: ${place.place}
`;
    const inner = depth + 2;
    if (place.type) buf += writeLine("TYPE", place.type, inner);
    if (place.location) buf += writeLine("LOCATION", `${place.location.lat}, ${place.location.lon}`, inner);
    if (place.area) buf += writeLine("AREA", place.area, inner);
    if (place.purpose.length > 0) {
      if (place.purpose.length === 1) {
        buf += writeLine("PURPOSE", place.purpose[0], inner);
      } else {
        buf += writeSection("PURPOSE", inner);
        buf += writeList(place.purpose, inner + 1);
      }
    }
    if (Object.keys(place.temporal).length > 0) {
      buf += writeSection("TEMPORAL", inner);
      buf += writeDict(place.temporal, inner + 1);
    }
    return buf;
  }
  function generate(place) {
    let buf = "";
    buf += writeLine("PLACE", place.place, 0);
    if (place.type) buf += writeLine("TYPE", place.type, 0);
    if (place.id) buf += writeLine("ID", place.id, 0);
    if (place.location) {
      buf += writeLine("LOCATION", `${place.location.lat}, ${place.location.lon}`, 0);
    }
    if (place.boundary.length > 0) {
      buf += writeSection("BOUNDARY", 0);
      const items = place.boundary.map((c) => `${c.lat}, ${c.lon}`);
      buf += writeList(items, 1);
    }
    if (place.extent) {
      const e = place.extent;
      buf += writeLine("EXTENT", `${e.north}, ${e.south}, ${e.east}, ${e.west}`, 0);
    }
    if (place.elevation) buf += writeLine("ELEVATION", place.elevation, 0);
    if (place.area) buf += writeLine("AREA", place.area, 0);
    if (place.purpose.length > 0) {
      if (place.purpose.length === 1) {
        buf += writeLine("PURPOSE", place.purpose[0], 0);
      } else {
        buf += writeSection("PURPOSE", 0);
        buf += writeList(place.purpose, 1);
      }
    }
    if (Object.keys(place.experience).length > 0) {
      buf += writeSection("EXPERIENCE", 0);
      buf += writeDict(place.experience, 1);
    }
    if (place.character.length > 0) {
      buf += writeSection("CHARACTER", 0);
      buf += writeList(place.character, 1);
    }
    if (place.adjacencies.length > 0) {
      buf += writeSection("ADJACENCIES", 0);
      buf += writeList(place.adjacencies, 1);
    }
    if (Object.keys(place.connectivity).length > 0) {
      buf += writeSection("CONNECTIVITY", 0);
      buf += writeDict(place.connectivity, 1);
    }
    if (place.contains.length > 0) {
      buf += writeSection("CONTAINS", 0);
      for (const child of place.contains) {
        buf += generateNested(child, 1);
        buf += "\n";
      }
    }
    if (place.part_of) buf += writeLine("PART_OF", place.part_of, 0);
    if (Array.isArray(place.viewsheds)) {
      if (place.viewsheds.length > 0) {
        buf += writeSection("VIEWSHEDS", 0);
        buf += writeList(place.viewsheds, 1);
      }
    } else if (Object.keys(place.viewsheds).length > 0) {
      buf += writeSection("VIEWSHEDS", 0);
      buf += writeDict(place.viewsheds, 1);
    }
    if (Object.keys(place.temporal).length > 0) {
      buf += writeSection("TEMPORAL", 0);
      buf += writeDict(place.temporal, 1);
    }
    if (Object.keys(place.lifespan).length > 0) {
      buf += writeSection("LIFESPAN", 0);
      buf += writeDict(place.lifespan, 1);
    }
    if (place.source.length > 0) {
      buf += writeSection("SOURCE", 0);
      buf += writeList(place.source, 1);
    }
    if (Object.keys(place.confidence).length > 0) {
      buf += writeSection("CONFIDENCE", 0);
      buf += writeDict(place.confidence, 1);
    }
    if (place.updated) buf += writeLine("UPDATED", place.updated, 0);
    const extendedFields = [
      ["BUILT_FORM", place.built_form],
      ["ECOLOGY", place.ecology],
      ["INFRASTRUCTURE", place.infrastructure],
      ["DEMOGRAPHICS", place.demographics],
      ["ECONOMY", place.economy],
      ["VISUAL", place.visual],
      ["VERTICAL_PROFILE", place.vertical_profile]
    ];
    for (const [key, map] of extendedFields) {
      if (Object.keys(map).length > 0) {
        buf += writeSection(key, 0);
        buf += writeDict(map, 1);
      }
    }
    if (place.history.length > 0) {
      buf += writeSection("HISTORY", 0);
      for (const h of place.history) {
        buf += writeDict(h, 1);
      }
    }
    for (const key of Object.keys(place.extra).sort()) {
      const val = place.extra[key];
      if (typeof val === "object") {
        if (Array.isArray(val)) {
          buf += writeSection(key, 0);
          buf += writeList(val.map(String), 1);
        } else {
          buf += writeSection(key, 0);
          buf += writeDict(val, 1);
        }
      } else {
        buf += writeLine(key, String(val), 0);
      }
    }
    return buf;
  }

  // geon-js/src/converter.ts
  var TYPE_MAPPING = {
    "park": "public_space",
    "garden": "public_space",
    "playground": "public_space",
    "plaza": "public_space",
    "square": "public_space",
    "marketplace": "public_space",
    "yes": "building",
    "house": "building",
    "apartments": "building",
    "commercial": "building",
    "retail": "building",
    "office": "building",
    "school": "building",
    "hospital": "building",
    "railway_station": "transport_hub",
    "station": "transport_hub",
    "bus_station": "transport_hub",
    "airport": "transport_hub",
    "monument": "landmark",
    "memorial": "landmark",
    "church": "building",
    "cathedral": "building"
  };
  function inferType(props) {
    if (props["geon_type"]) return String(props["geon_type"]);
    const keys = ["type", "building", "highway", "railway", "leisure", "amenity", "natural", "landuse"];
    for (const k of keys) {
      if (props[k]) {
        const val = String(props[k]);
        if (TYPE_MAPPING[val]) return TYPE_MAPPING[val];
      }
    }
    return "hybrid";
  }
  function inferName(props) {
    const keys = ["name", "name:en", "official_name", "title", "label"];
    for (const k of keys) {
      if (props[k]) return String(props[k]);
    }
    return "Unnamed";
  }
  function extractCentroid(geom) {
    if (!geom || !geom.type) return null;
    const coords = geom.coordinates;
    if (!coords) return null;
    if (geom.type === "Point") {
      return { lat: coords[1], lon: coords[0] };
    }
    if (geom.type === "Polygon") {
      const ring = coords[0];
      if (Array.isArray(ring) && ring.length > 0) {
        let latSum = 0, lonSum = 0;
        for (const pt of ring) {
          lonSum += pt[0];
          latSum += pt[1];
        }
        return { lat: latSum / ring.length, lon: lonSum / ring.length };
      }
    }
    return null;
  }
  function featureToGeon(feature) {
    const props = feature.properties || {};
    const geom = feature.geometry || {};
    const p = new GeonPlace();
    p.place = inferName(props);
    p.type = inferType(props);
    p.location = extractCentroid(geom);
    if (geom.type === "Polygon" && geom.coordinates && geom.coordinates.length > 0) {
      p.boundary = geom.coordinates[0].map((pt) => ({
        lat: pt[1],
        lon: pt[0]
      }));
    }
    const fid = feature.id || props.id || props["@id"];
    if (fid) p.id = String(fid);
    if (props.amenity) p.purpose.push(String(props.amenity));
    if (props.leisure) p.purpose.push(String(props.leisure));
    if (props.shop) p.purpose.push(`retail (${props.shop})`);
    if (props.experience && typeof props.experience === "object") {
      for (const k in props.experience) {
        p.experience[k] = String(props.experience[k]);
      }
    }
    p.source.push("GeoJSON conversion");
    return p;
  }
  function fromGeoJSON(json) {
    if (json.type === "FeatureCollection" && Array.isArray(json.features)) {
      return json.features.map(featureToGeon);
    }
    if (json.type === "Feature") {
      return [featureToGeon(json)];
    }
    return [];
  }
  return __toCommonJS(index_exports);
})();
