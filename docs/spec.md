# GEON Specification

**Geospatial Experience-Oriented Notation, version 0.1.1**

- **Status:** Draft, open for comment
- **Published:** February 2026 (0.1.0). Revised December 2026 (0.1.1)
- **Author:** James Williams
- **Licence:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Version 0.1.1 is an editorial revision. It explains the format more fully and says what the reference libraries do in edge cases. No field, value or rule has changed, and every valid 0.1.0 document is a valid 0.1.1 document. See [Changes](#appendix-c-changes).

## 1. Introduction

GEON is a plain text format for describing places. It records what a place is called, what it is for, how it feels, what is around it and how it changes, next to where it is. People can write it by hand, and language models can read it without decoding long lists of coordinates.

```geon
PLACE: Nottingham Market Square
TYPE: public_space
LOCATION: 52.9534, -1.1499
PURPOSE:
  - civic gathering
  - events and festivals
EXPERIENCE:
  openness: high
  noise_level: moderate
ADJACENCIES:
  - Council House (immediate east)
```

### 1.1 Design principles

1. **Semantic richness over geometric precision.** A few metres of uncertainty is acceptable when the description is good.
2. **Human readability.** Nobody should need GIS training to read or write a document.
3. **LLM accessibility.** Field names explain themselves, values use natural language, and there is little punctuation.
4. **Interoperability.** GEON converts to and from GeoJSON. It sits beside existing formats and does not replace them.
5. **Hierarchical flexibility.** Places contain other places.
6. **Temporal awareness.** Places change by the hour, the season and the decade.
7. **Experiential grounding.** How a place is perceived matters as much as its coordinates.

### 1.2 Terms used here

**Must** marks something a valid document needs. **Should** marks a recommendation, which a validator may report without rejecting the document. **May** marks something optional.

## 2. Document structure

### 2.1 A minimal document

A document describes one place. It must have a name, a type and a location. Everything else is optional.

```geon
PLACE: Victoria Park
TYPE: public_space
LOCATION: 52.9564, -1.1389
```

### 2.2 Core fields

Field names are written in capitals and are case-sensitive.

#### 2.2.1 Identity

| Field | Status | Value |
|---|---|---|
| `PLACE` | Required | The name of the place |
| `TYPE` | Required | One of the [place types](#31-place-types) |
| `ID` | Optional | An identifier, such as a URI, a UUID or `osm:way/191725370` |

#### 2.2.2 Geometry

| Field | Status | Value |
|---|---|---|
| `LOCATION` | Required | Latitude, then longitude, in decimal degrees (WGS84) |
| `BOUNDARY` | Optional | A list of coordinates. The last should repeat the first, to close the shape |
| `EXTENT` | Optional | A bounding box: north, south, east, west |
| `ELEVATION` | Optional | A value with its unit, such as `142m above sea level` |
| `AREA` | Optional | A value with its unit, such as `4200 sqm` |

GEON puts latitude first. GeoJSON puts longitude first. Converters must swap them.

#### 2.2.3 Semantic

| Field | Status | Value |
|---|---|---|
| `PURPOSE` | Recommended | A list of what the place is for. See [purposes](#33-purposes) |
| `EXPERIENCE` | Recommended | Qualities and their values. See [experiential qualities](#32-experiential-qualities) |
| `CHARACTER` | Optional | A list of descriptive traits |

#### 2.2.4 Relational

| Field | Status | Value |
|---|---|---|
| `ADJACENCIES` | Recommended | A list of neighbours, with direction or distance in brackets |
| `CONNECTIVITY` | Recommended | How the place is reached: on foot, by cycle, by vehicle, by public transport |
| `CONTAINS` | Optional | Places inside this one. See [nesting](#41-nested-places) |
| `PART_OF` | Optional | The name of the place this one belongs to |
| `VIEWSHEDS` | Optional | What can be seen from here, with direction or distance |

#### 2.2.5 Temporal

| Field | Status | Value |
|---|---|---|
| `TEMPORAL` | Optional | Patterns that vary with time, such as footfall, opening hours and events |
| `LIFESPAN` | Optional | How old the place is and how long it is expected to last |

#### 2.2.6 Provenance

| Field | Status | Value |
|---|---|---|
| `SOURCE` | Recommended | A list of where the information came from, with dates |
| `CONFIDENCE` | Optional | How far to trust each part of the description |
| `UPDATED` | Optional | When the document was last changed, as an ISO 8601 date or timestamp |

### 2.3 Extended fields

These hold details for particular fields of work. Each takes `key: value` pairs, and the keys are open.

| Field | For |
|---|---|
| `BUILT_FORM` | Heights, materials, layout and condition |
| `ECOLOGY` | Habitat, canopy cover and species |
| `INFRASTRUCTURE` | Utilities, waste and digital coverage |
| `DEMOGRAPHICS` | Who lives in, works in or visits the place |
| `ECONOMY` | Rents, employment and types of business |

Three more, `VISUAL`, `VERTICAL_PROFILE` and `HISTORY`, are described in [section 9](#9-extensions).

## 3. Controlled vocabularies

Shared words make documents comparable. A value outside these lists earns a warning, and the document is still valid.

### 3.1 Place types

| Value | Covers |
|---|---|
| `public_space` | Squares, plazas and parks |
| `street` | Roads, lanes and boulevards |
| `building` | Structures with a roof and walls |
| `transport_hub` | Stations and terminals |
| `infrastructure` | Utilities and facilities |
| `natural_feature` | Rivers, hills and woodland |
| `district` | Neighbourhoods and quarters |
| `landmark` | Monuments and notable structures |
| `threshold` | Gateways, bridges and boundaries |
| `hybrid` | Mixed-use places |

### 3.2 Experiential qualities

There are thirteen qualities, each with a five-point scale running from left to right.

| Quality | Scale |
|---|---|
| `openness` | `very_low`, `low`, `medium`, `high`, `very_high` |
| `enclosure` | `very_low`, `low`, `medium`, `high`, `very_high` |
| `permeability` | `very_low`, `low`, `medium`, `high`, `very_high` |
| `legibility` | `very_low`, `low`, `medium`, `high`, `very_high` |
| `noise_level` | `very_quiet`, `quiet`, `moderate`, `loud`, `very_loud` |
| `visual_complexity` | `very_simple`, `simple`, `moderate`, `complex`, `very_complex` |
| `air_quality` | `very_poor`, `poor`, `moderate`, `good`, `very_good` |
| `activity_density` | `deserted`, `sparse`, `moderate`, `busy`, `crowded` |
| `social_diversity` | `very_low`, `low`, `medium`, `high`, `very_high` |
| `sense_of_safety` | `very_unsafe`, `unsafe`, `neutral`, `safe`, `very_safe` |
| `territoriality` | `very_private`, `semi_private`, `semi_public`, `public`, `very_public` |
| `pace` | `very_slow`, `slow`, `moderate`, `fast`, `very_fast` |
| `temporal_stability` | `very_transient`, `transient`, `stable`, `permanent`, `very_permanent` |

A value may carry a note in brackets, and may differ by time:

```geon
EXPERIENCE:
  noise_level: loud (market days), quiet (Sundays)
  sense_of_safety: safe (daytime), neutral (after dark)
```

A document may add qualities of its own, such as `accessibility`. Validators do not check them.

These values record a judgement. Two people may describe the same place differently, so say who observed it, and when, in `SOURCE`.

### 3.3 Purposes

| Category | Activities |
|---|---|
| Economic | commerce, retail, services, production, agriculture |
| Civic | governance, community, education, health, emergency |
| Social | gathering, celebration, protest, exchange, encounter |
| Cultural | arts, heritage, performance, exhibition, worship |
| Recreational | play, sport, leisure, contemplation, exercise |
| Residential | dwelling, sleeping, domesticity |
| Circulation | movement, waiting, transition, parking |
| Ecological | habitat, biodiversity, environmental services |

These are suggestions. `PURPOSE` accepts any text, so `retail (fresh food, flowers)` is fine.

## 4. Relationships

### 4.1 Nested places

`CONTAINS` holds complete places, each starting with `- PLACE:`. Their own fields line up under the word `PLACE`. Nesting may go as deep as needed.

```geon
PLACE: Birmingham Bullring Markets
TYPE: public_space
LOCATION: 52.4761, -1.8946
CONTAINS:
  - PLACE: Rag Market
    TYPE: building
    LOCATION: 52.4762, -1.8941
    PURPOSE:
      - retail (clothing, textiles, household)
```

A nested place should meet the same requirements as any other, and validators check it the same way. To point to a parent without nesting, use `PART_OF`.

### 4.2 Neighbours and views

Write `ADJACENCIES` and `VIEWSHEDS` as a name followed by a note in brackets: `St Martin's Church (130m northeast)`. This states the relationship outright, so a reader does not have to work it out from geometry.

## 5. Converting to and from GeoJSON

### 5.1 GEON to GeoJSON

A place becomes a `Feature`. `BOUNDARY` becomes a `Polygon` when there is one, and otherwise `LOCATION` becomes a `Point`. `PLACE` becomes the property `name`, and `TYPE` becomes `geon_type`. Most other fields go into `properties`.

### 5.2 GeoJSON to GEON

| GeoJSON | GEON |
|---|---|
| `name`, or a similar property | `PLACE`, or `Unnamed` if there is none |
| `geon_type`, or common OpenStreetMap tags | `TYPE`, or `hybrid` if nothing matches |
| Point | `LOCATION` |
| Polygon | `BOUNDARY`, with `LOCATION` as the average of its corners |
| `id` | `ID` |

GeoJSON rarely says how a place feels, so a converted document needs a person to add `EXPERIENCE` and `CHARACTER`. Conversion does not preserve everything, so keep the GEON file as the original.

## 6. Using GEON with language models

- Give the model the document as plain text. No schema or preamble is needed.
- To save space, leave out fields that do not bear on the question. The three required fields are enough to identify a place.
- Ask for GEON back when you want a proposal that a person can read and edit, then validate it.
- Treat what a model writes as a suggestion. Record it in `SOURCE` and lower its `CONFIDENCE`.

In the evaluation published with version 0.1.0, GEON used 20% fewer tokens than equivalent GeoJSON. It has not yet been measured whether models reason better with it.

## 7. Validation

| Level | Meaning | Raised when |
|---|---|---|
| Error | The document is not valid | `PLACE`, `TYPE` or `LOCATION` is missing, or a coordinate is out of range |
| Warning | Valid, with something to check | `TYPE` or a listed quality uses a value outside the vocabulary, or a boundary is not closed |
| Info | Valid, and could say more | A recommended field is empty |

Latitude must be between -90 and 90, and longitude between -180 and 180. Validation includes every place in `CONTAINS`.

## 8. Syntax

### 8.1 Indentation and structure

- Files are UTF-8 text with the extension `.geon`.
- Each level is indented by exactly **two spaces**. Do not use tabs.
- A line is either `KEY: value`, a heading `KEY:` with indented lines below it, or a list item starting with a dash and a space.
- The first colon ends the key, so values may contain colons, as in `trading_hours: 09:00-17:00`.
- Blank lines are ignored.
- Fields may come in any order. The order in section 2 is the usual one.
- A list with one item may be written on the same line for `PURPOSE` and `SOURCE`.

List items need their two spaces. Current libraries skip items that are indented differently, and do so without an error:

```geon
PURPOSE:
  - retail
  - social gathering
```

### 8.2 Comments

GEON 0.1 has no comment syntax. Some editors colour text after `#` as a comment, but the libraries keep it as part of the value. Put notes in brackets instead.

### 8.3 Several places in one file

Start each place with `PLACE:` at the left margin. A new `PLACE:` ends the one before it.

### 8.4 Unknown fields

A reader must accept fields it does not recognise, and should keep them when it writes the document out.

## 9. Extensions

| Field | Holds |
|---|---|
| `VISUAL` | References to images, and how visible the place is |
| `VERTICAL_PROFILE` | What is on each floor or level |
| `HISTORY` | Dated events, as a list of entries |

```geon
HISTORY:
  - year: 1166
    event: market charter granted
```

You may add fields of your own. Write the name in capitals with underscores, and choose one that is unlikely to clash with a later version.

## Appendix A. A full example

```geon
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
```

The outline and distances are drawn from [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors. Everything else, including how the place feels, its footfall and its rents, is made up to show the format and is not a survey of the real markets.

## Appendix B. Reference libraries

| | Python | Rust | JavaScript / TypeScript |
|---|---|---|---|
| Read GEON | Yes | Yes | Yes |
| Write GEON | Yes | Yes | Yes |
| From GeoJSON | Yes | Yes | Yes |
| To GeoJSON | Yes | Not yet | Not yet |
| Validate | Yes | Not yet | Not yet |

Known limits: when writing a document out, the libraries keep only the main fields of a nested place. The Python library does not yet write `HISTORY` in a form it can read back.

## Appendix C. Changes

### 0.1.1, December 2026

- Published the full text of the specification on the web and in the repository.
- Described indentation, comments, unknown fields and files with several places.
- Set out how conversion to and from GeoJSON works.
- Listed what each library supports.
- Redrew the full example from OpenStreetMap, and brought its values onto the scales.
- Made no change to fields, vocabularies or validation rules.

### 0.1.0, February 2026

- First version, published with [the paper](https://jameswil.com/assets/papers/Williams2026GEON.pdf).
