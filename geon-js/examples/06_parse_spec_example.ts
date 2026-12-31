import { parse, generate } from '../src';

const appendixA = `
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

EXPERIENCE:
  openness: medium
  noise_level: loud

CHARACTER:
  - vibrant
  - diverse

CONTAINS:
  - PLACE: Outdoor Market
    TYPE: public_space
    LOCATION: 52.4764, -1.8932

  - PLACE: Rag Market
    TYPE: building
    LOCATION: 52.4762, -1.8941

VIEWSHEDS:
  - St Martin's Church spire (prominent, 130m northeast)
  - Rotunda (visible, 250m north)

TEMPORAL:
  weekday_footfall: 5000-8000 people/hour

BUILT_FORM:
  market_hall_height: 2 stories
  stall_configuration: modular

SOURCE:
  - OpenStreetMap (2026-12)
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
