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
PLACE: Birmingham Bullring Markets
TYPE: public_space
ID: osm:way/191725370
LOCATION: 52.4761, -1.8946
BOUNDARY:
  - 52.4761, -1.8961
  - 52.4755, -1.8955
  - 52.4754, -1.8953
  - 52.4756, -1.8947
  - 52.4763, -1.8928
  - 52.4765, -1.8929
  - 52.4766, -1.8934
  - 52.4764, -1.8959
  - 52.4761, -1.8961
AREA: 17000 sqm
ELEVATION: 142m above sea level

PURPOSE:
  - retail (fresh food, flowers, clothing)
  - social gathering
  - cultural heritage (market tradition since 1166)
  - circulation (pedestrian link)

EXPERIENCE:
  openness: medium
  enclosure: medium-high (surrounding buildings)
  activity_density: busy (weekdays), crowded (weekends)
  noise_level: loud
  visual_complexity: very_complex (stalls, signage, products)
  sense_of_safety: safe (daytime), neutral (evening)
  social_diversity: very_high

CHARACTER:
  - vibrant (energetic street market atmosphere)
  - diverse (multicultural vendors and shoppers)
  - authentic (working market, not tourist recreation)
  - gritty (worn surfaces, informal trade)

ADJACENCIES:
  - Bullring Shopping Centre (immediate north)
  - St Martin's Church (130m northeast)
  - Moor Street Station (350m northeast)
  - Smithfield site (south)

CONNECTIVITY:
  pedestrian_entries: 4 (north, south, east, west)
  vehicular_access: service only (05:00-11:00)
  cycling: Rea Valley Route (via Digbeth)

CONTAINS:
  - PLACE: Outdoor Market
    TYPE: public_space
    LOCATION: 52.4764, -1.8932
    PURPOSE: retail (fresh produce, flowers)
    TEMPORAL:
      trading_days: Tuesday, Thursday, Friday, Saturday
      trading_hours: 09:00-17:00

  - PLACE: Rag Market
    TYPE: building
    LOCATION: 52.4762, -1.8941
    PURPOSE: retail (clothing, textiles, household)
    TEMPORAL:
      trading_days: Tuesday, Thursday, Friday, Saturday
      trading_hours: 09:00-17:00

PART_OF: Digbeth and Eastside

VIEWSHEDS:
  - St Martin's Church spire (prominent, 130m northeast)
  - Rotunda (visible, 250m north)
  - Selfridges building (240m northeast, iconic facade)

TEMPORAL:
  weekday_footfall: 5000-8000 people/hour (Thursday peak)
  weekend_footfall: 8000-12000 people/hour (Saturday peak)
  seasonal_variation: +30% December (Christmas), -20% January
  event_schedule: none (regular trading only)

BUILT_FORM:
  market_hall_height: 2 stories
  stall_configuration: modular (2m x 2m typical)
  canopy: metal frame with fabric (outdoor market)
  materials: brick (hall), steel and fabric (outdoor), asphalt (ground)
  condition: fair (worn, functional, some weathering)

INFRASTRUCTURE:
  utilities: electricity (stalls), water (limited), drainage
  waste_management: commercial collection (daily)
  digital: mobile coverage (good), limited public WiFi

DEMOGRAPHICS:
  vendor_count: ~120 (variable)
  visitor_demographics: diverse (age, ethnicity, socioeconomic)
  catchment: Birmingham city region + tourist visitors

ECONOMY:
  stall_rents: 50-150 per day (estimated, varies by location)
  employment: ~200 traders + support staff

SOURCE:
  - OpenStreetMap (2026-12)
  - Illustrative values, written to show the format (not surveyed)

CONFIDENCE:
  geometry: high (OpenStreetMap building outlines)
  footfall: low (illustrative figures)
  experience_qualities: low (illustrative)
  economic_data: low (illustrative figures)

UPDATED: 2026-12-31T12:00:00Z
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
