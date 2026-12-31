import { parse, generate } from '../src';

const appendixA = `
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
`;

const place = parse(appendixA);
console.log("=== Parsed Appendix A ===");
console.log(`Place: ${place.place}`);
console.log(`Type: ${place.type}`);
console.log(`Boundary: ${place.boundary.length} points`);
console.log(`Contains: ${place.contains.length} sub-places`);
for (const child of place.contains) {
    console.log(`  - ${child.place}`);
}

const regenerated = generate(place);
console.log("\n=== Re-generated GEON (first 40 lines) ===");
console.log(regenerated.split('\n').slice(0, 40).join('\n'));
