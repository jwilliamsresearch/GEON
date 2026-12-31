use geon_rs::{parse, generate};

fn main() {
    let appendix_a = r#"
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
