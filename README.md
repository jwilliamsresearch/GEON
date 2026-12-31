<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.png">
    <img src="docs/logo.png" alt="GEON: Geospatial Experience-Oriented Notation" width="420">
  </picture>
</p>

<p align="center">
  <a href="https://jwilliamsresearch.github.io/GEON/">Website</a> ·
  <a href="spec.md">Specification</a> ·
  <a href="https://jwilliamsresearch.github.io/GEON/explore.html">Map Explorer</a> ·
  <a href="https://jwilliamsresearch.github.io/GEON/form.html">Place Builder</a> ·
  <a href="https://jwilliamsresearch.github.io/GEON/check.html">Checker</a> ·
  <a href="https://jameswil.com/assets/papers/Williams2026GEON.pdf">Paper</a>
</p>

# GEON — Geospatial Experience-Oriented Notation

**A human-curated, LLM-native format for spatial intelligence.**

GEON (Geospatial Experience-Oriented Notation) bridges the gap between machine-optimized geometric data (GeoJSON, WKT) and human-centric descriptions of place. It embeds semantic meaning, experiential qualities, and spatial relationships directly alongside coordinate data — making it the ideal currency for AI agents reasoning about the built environment.

```yaml
PLACE: Old Market Square, Nottingham
TYPE: public_space
LOCATION: 52.95337, -1.15016
PURPOSE:
  - public square
EXPERIENCE:
  openness: low (54% of the ground within 150m is under buildings)
  permeability: high (10.6 street and path junctions per hectare within 250m)
ADJACENCIES:
  - Council House (40m east)
  - St Peter with St James Church (120m southeast)
  - Theatre Royal (200m north)
  - Royal Concert Hall (240m northwest)
```

*Data: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) and Wikidata (CC0).*

> **Final version.** GEON was completed in February 2026. James Williams came back to tidy it up in December 2026, before support ended. It is no longer updated or supported. See [Status](#status).

## The GEON Philosophy

### 1. Place > Geometry
Traditional GIS formats treat the world as a collection of points, lines, and polygons. GEON treats the world as a collection of **Places**. A `PLACE` has identity, history, purpose, and feel — widely varying attributes that rigid schemas often fail to capture.

### 2. Human-in-the-Loop Curation
GEON is designed to be written and read by humans. Its indentation-based structure (resembling a clean YAML/Markdown hybrid) allows domain experts — urban planners, architects, historians — to curate spatial knowledge without fighting complex syntax (like JSON braces or XML tags).

### 3. LLM-Native Reasoning
Large Language Models excel at understanding unstructured text but struggle with dense coordinate arrays. GEON optimizes for "Semantic Density" — maximizing the amount of reasoning-relevant information per token. By explicating relationships ("ADJACENCIES") and qualities ("EXPERIENCE"), GEON gives LLMs the context they need to make high-level inferences about urban dynamics.

## Implementations

GEON is language-agnostic. Official implementations are available for:

| Language | Directory | Description |
|----------|-----------|-------------|
| **Python** | [`geon-py/`](geon-py/) | Original reference implementation. Best for data science & scripting. |
| **Rust** | [`geon-rs/`](geon-rs/) | High-performance system integration & CLIs. |
| **JavaScript** | [`geon-js/`](geon-js/) | Web & Node.js integration (TypeScript). |

Each implementation parses and generates GEON and converts from GeoJSON. The Python library also validates documents and converts back to GeoJSON.

## Conceptual Guidance

### When to use GEON?
- **Agentic Workflows**: When AI agents need to reason about a location (e.g., "Find a quiet park near a coffee shop suitable for reading").
- **Knowledge Graphs**: When building a spatial knowledge graph that connects places by semantic relationships rather than just proximity.
- **Urban Analysis**: When analyzing "soft" metrics like vibrancy, safety, or community value that aren't present in standard maps.

### When to use GeoJSON?
- **Rendering**: When you just need to draw raw shapes on a screen (Leaflet, Mapbox).
- **Storage**: When storing raw geometric primitives in a spatial database (PostGIS).

*Note: the Python library converts in both directions. See section 5 of the [specification](spec.md).*

## Status

**GEON is complete and no longer supported.** It was completed in February 2026. James Williams came back in December 2026 to tidy it up before support ended, and version 0.1.1 is the final version. It was made during research roles at the University of Nottingham that have now ended. The site, specification and code stay online and free to use, but there will be no further updates, fixes or support. The licences let anyone copy it and carry it on.

## Specification

See [`spec.md`](spec.md) for the complete version 0.1.1 specification, also [on the web](https://jwilliamsresearch.github.io/GEON/spec.html). Version 0.1.1 is an editorial revision: the format is the same as 0.1.0. It covers:
- **Core Fields**: `PLACE`, `TYPE`, `LOCATION`, `BOUNDARY`.
- **Semantic Fields**: `PURPOSE`, `EXPERIENCE`, `CHARACTER`.
- **Relational Fields**: `ADJACENCIES`, `CONNECTIVITY`, `CONTAINS`.
- **Temporal Fields**: `TEMPORAL`, `LIFESPAN`.



## Editing the website

The site is in `docs/`. The pages are built from `spec.md`, `docs/examples/` and `tools/pages/`:

    uv run --with markdown --with tiktoken tools/build_site.py

The example places are real. To refresh them from OpenStreetMap and Wikidata:

    uv run --with shapely tools/build_examples.py

`explore.html` and `form.html` are edited by hand. `docs/shared/` holds the fonts, icons and map code from [jameswil.com](https://jameswil.com/), and is copied from there by its `scripts/share.sh`. Jameswil Sans and Jameswil Mono are copyright James Williams and are not covered by the licences below. The icons are [Phosphor](https://phosphoricons.com/) (MIT), and the maps use [Leaflet](https://leafletjs.com/) (BSD-2-Clause), [MapLibre](https://maplibre.org/) (BSD-3-Clause) and [OpenFreeMap](https://openfreemap.org/).

## License

GEON Specification: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

All code: [MIT](LICENSE)
