"""Parse the full Appendix A example from the GEON spec.

Demonstrates that the parser handles all field types including
extended domain fields (BUILT_FORM, INFRASTRUCTURE, DEMOGRAPHICS, ECONOMY).

No external dependencies required.
"""

import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import json
import geon

APPENDIX_A = """\
PLACE: Bull Ring Markets, Birmingham
TYPE: public_space
ID: osm:way/191725370
LOCATION: 52.47607, -1.89467
BOUNDARY:
  - 52.47542, -1.89536
  - 52.47546, -1.89552
  - 52.47614, -1.89607
  - 52.47633, -1.89611
  - 52.47658, -1.89339
  - 52.47651, -1.89289
  - 52.47628, -1.89280
  - 52.47556, -1.89466
  - 52.47542, -1.89536
AREA: 17000 sqm
PURPOSE:
  - market trading
  - retail
EXPERIENCE:
  openness: low (50% of the ground within 150m is under buildings)
  permeability: high (9.5 street and path junctions per hectare within 250m)
ADJACENCIES:
  - St Martins (40m northeast)
  - The Old Repertory Theatre (150m west)
  - Back To Backs (170m southwest)
  - The Rotunda (210m north)
CONNECTIVITY:
  nearest_station: Birmingham New Street (230m)
  nearest_tram_stop: Grand Central (330m)
  nearest_bus_station: Birmingham Coach Station (310m)
CONTAINS:
  - PLACE: The Ring Open Market
    TYPE: public_space
    LOCATION: 52.47636, -1.89322
    AREA: 1800 sqm
    PURPOSE: market trading
  - PLACE: Birmingham Rag Market
    TYPE: building
    LOCATION: 52.47614, -1.89416
    AREA: 4900 sqm
    PURPOSE: market trading
  - PLACE: Birmingham Indoor Market
    TYPE: building
    LOCATION: 52.47595, -1.89539
    AREA: 7000 sqm
    PURPOSE: market trading
SOURCE:
  - OpenStreetMap contributors (way/191725370, way/28695995, way/23975772), ODbL
CONFIDENCE:
  geometry: high (mapped outline, simplified)
  experience: medium (calculated from the map, not observed)
UPDATED: 2026-12-31
"""

# ── Parse ─────────────────────────────────────────────────────────────────

place = geon.parse(APPENDIX_A)

print("=== Parsed Appendix A ===")
print(f"Place:       {place.place}")
print(f"Type:        {place.type}")
print(f"ID:          {place.id}")
print(f"Location:    {place.location}")
print(f"Boundary:    {len(place.boundary)} points")
print(f"Area:        {place.area}")
print(f"Elevation:   {place.elevation}")
print(f"Purposes:    {len(place.purpose)} items")
print(f"Experience:  {len(place.experience)} qualities")
print(f"Character:   {len(place.character)} traits")
print(f"Adjacencies: {len(place.adjacencies)} neighbours")
print(f"Contains:    {len(place.contains)} sub-places")
for child in place.contains:
    print(f"  - {child.place} ({child.type})")
print(f"Part of:     {place.part_of}")
print(f"Viewsheds:   {len(place.viewsheds)} views")
print(f"Temporal:    {len(place.temporal)} patterns")
print(f"Built form:  {len(place.built_form)} attributes")
print(f"Sources:     {len(place.source)} sources")
print(f"Confidence:  {len(place.confidence)} fields")
print(f"Updated:     {place.updated}")
print()

# ── Validate ──────────────────────────────────────────────────────────────

result = geon.validate(place)
print(f"Valid: {result.valid}")
print(f"Errors:   {len(result.errors)}")
print(f"Warnings: {len(result.warnings)}")
for issue in result.issues:
    print(f"  {issue}")
print()

# ── Convert to GeoJSON ───────────────────────────────────────────────────

geojson_str = geon.to_geojson_string(place, indent=2)
print("=== GeoJSON output (truncated) ===")
lines = geojson_str.split("\n")
for line in lines[:30]:
    print(line)
if len(lines) > 30:
    print(f"  ... ({len(lines) - 30} more lines)")
print()

# ── Re-generate GEON text ────────────────────────────────────────────────

regenerated = geon.generate(place)
print("=== Re-generated GEON (first 40 lines) ===")
for line in regenerated.split("\n")[:40]:
    print(line)
