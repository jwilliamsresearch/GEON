use geon_rs::{parse, generate};

fn main() {
    let appendix_a = r#"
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
"#;

    // Parse
    let place = parse(appendix_a);
    
    println!("=== Parsed Appendix A ===");
    println!("Place:       {}", place.place);
    println!("Type:        {}", place.type_);
    if let Some(id) = &place.id { println!("ID:          {}", id); }
    if let Some(loc) = &place.location { println!("Location:    {}", loc); }
    println!("Boundary:    {} points", place.boundary.len());
    if let Some(area) = &place.area { println!("Area:        {}", area); }
    if let Some(el) = &place.elevation { println!("Elevation:   {}", el); }
    
    println!("Purposes:    {} items", place.purpose.len());
    println!("Experience:  {} qualities", place.experience.len());
    println!("Character:   {} traits", place.character.len());
    println!("Adjacencies: {} neighbours", place.adjacencies.len());
    println!("Contains:    {} sub-places", place.contains.len());
    for child in &place.contains {
        println!("  - {} ({})", child.place, child.type_);
    }
    if let Some(po) = &place.part_of { println!("Part of:     {}", po); }
    
    // Viewsheds - handled as generic Value in Rust currently if complex
    // Or string list if implemented that way? In models.rs it's just `serde_json::Value`.
    // Let's print recursively format it or just count?
    if let Some(arr) = &place.viewsheds.as_array() {
        println!("Viewsheds:   {} views", arr.len());
    } else if let Some(obj) = &place.viewsheds.as_object() {
        println!("Viewsheds:   {} items", obj.len());
    }
    
    println!("Temporal:    {} patterns", place.temporal.len());
    println!("Built form:  {} attributes", place.built_form.len());
    println!("Sources:     {} sources", place.source.len());
    println!("Confidence:  {} fields", place.confidence.len());
    if let Some(upd) = &place.updated { println!("Updated:     {}", upd); }
    println!();
    
    // Re-generate
    let regenerated = generate(&place);
    println!("=== Re-generated GEON (first 40 lines) ===");
    for line in regenerated.lines().take(40) {
        println!("{}", line);
    }
}
