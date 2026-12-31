// Built by tools/build_site.py from docs/examples. © OpenStreetMap contributors (ODbL), Wikidata (CC0).
const PLACES = [
 {
  "name": "Old Market Square, Nottingham",
  "lat": 52.95337,
  "lon": -1.15016,
  "zoom": 16,
  "geon": "PLACE: Old Market Square, Nottingham\nTYPE: public_space\nID: osm:relation/1060214\nLOCATION: 52.95337, -1.15016\nBOUNDARY:\n  - 52.95359, -1.15117\n  - 52.95354, -1.15012\n  - 52.95358, -1.14922\n  - 52.95324, -1.14920\n  - 52.95306, -1.15063\n  - 52.95350, -1.15113\n  - 52.95359, -1.15117\nAREA: 5600 sqm\nPURPOSE:\n  - public square\nEXPERIENCE:\n  openness: low (54% of the ground within 150m is under buildings)\n  permeability: high (10.6 street and path junctions per hectare within 250m)\nADJACENCIES:\n  - Council House (40m east)\n  - St Peter with St James Church (120m southeast)\n  - Theatre Royal (200m north)\n  - Royal Concert Hall (240m northwest)\nCONNECTIVITY:\n  nearest_station: Nottingham (720m)\n  nearest_tram_stop: Old Market Square (10m)\n  nearest_bus_station: Broad Marsh Bus Station (470m)\nPART_OF: City of Nottingham\nSOURCE:\n  - OpenStreetMap contributors (relation/1060214), ODbL\n  - Wikidata (Q7084480), CC0\nCONFIDENCE:\n  geometry: high (mapped outline, simplified)\n  experience: medium (calculated from the map, not observed)\nUPDATED: 2026-12-31",
  "geojson": {
   "type": "Feature",
   "geometry": {
    "type": "Polygon",
    "coordinates": [
     [
      [
       -1.15117,
       52.95359
      ],
      [
       -1.15012,
       52.95354
      ],
      [
       -1.14922,
       52.95358
      ],
      [
       -1.1492,
       52.95324
      ],
      [
       -1.15063,
       52.95306
      ],
      [
       -1.15113,
       52.9535
      ],
      [
       -1.15117,
       52.95359
      ]
     ]
    ]
   },
   "properties": {
    "name": "Old Market Square, Nottingham",
    "geon_type": "public_space",
    "id": "osm:relation/1060214",
    "purpose": [
     "public square"
    ],
    "experience": {
     "openness": "low (54% of the ground within 150m is under buildings)",
     "permeability": "high (10.6 street and path junctions per hectare within 250m)"
    },
    "adjacencies": [
     "Council House (40m east)",
     "St Peter with St James Church (120m southeast)",
     "Theatre Royal (200m north)",
     "Royal Concert Hall (240m northwest)"
    ],
    "connectivity": {
     "nearest_station": "Nottingham (720m)",
     "nearest_tram_stop": "Old Market Square (10m)",
     "nearest_bus_station": "Broad Marsh Bus Station (470m)"
    },
    "part_of": "City of Nottingham",
    "source": [
     "OpenStreetMap contributors (relation/1060214), ODbL",
     "Wikidata (Q7084480), CC0"
    ],
    "confidence": {
     "geometry": "high (mapped outline, simplified)",
     "experience": "medium (calculated from the map, not observed)"
    },
    "updated": "2026-12-31",
    "area": "5600 sqm"
   }
  },
  "llm": {
   "prompt": "Using only this GEON file, describe the place for a first-time visitor.",
   "response": "Old Market Square is a <span class=\"geon-ref\">public square</span> of about <span class=\"geon-ref\">5,600 sqm</span> in the <span class=\"geon-ref\">City of Nottingham</span>. It sits in a built-up area: <span class=\"geon-ref\">54% of the ground within 150m</span> is under buildings, so expect an open space with the city close around it. It is easy to walk to and through, with <span class=\"geon-ref\">10.6 junctions per hectare</span> nearby. The <span class=\"geon-ref\">Council House</span> is just to the <span class=\"geon-ref\">east</span>, and the <span class=\"geon-ref\">Theatre Royal</span> is about <span class=\"geon-ref\">200m north</span>. A <span class=\"geon-ref\">tram stop</span> is right beside it, and <span class=\"geon-ref\">Nottingham station</span> is about <span class=\"geon-ref\">720m</span> away. The file does not say how busy, noisy or safe it feels."
  }
 },
 {
  "name": "Nottingham Castle",
  "lat": 52.9494,
  "lon": -1.15451,
  "zoom": 16,
  "geon": "PLACE: Nottingham Castle\nTYPE: landmark\nID: osm:way/16459858\nLOCATION: 52.94940, -1.15451\nBOUNDARY:\n  - 52.94921, -1.15455\n  - 52.94928, -1.15435\n  - 52.94941, -1.15448\n  - 52.94934, -1.15467\n  - 52.94941, -1.15474\n  - 52.94940, -1.15488\n  - 52.94954, -1.15505\n  - 52.94972, -1.15459\n  - 52.94919, -1.15400\n  - 52.94905, -1.15437\n  - 52.94921, -1.15455\nAREA: 2000 sqm\nPURPOSE:\n  - heritage\nEXPERIENCE:\n  openness: high (18% of the ground within 150m is under buildings or trees)\n  permeability: very_high (19.4 street and path junctions per hectare within 250m)\nCHARACTER:\n  - listed as scheduled monument\n  - listed as Grade I listed building\nADJACENCIES:\n  - Brewhouse Yard (70m east)\n  - Ye Olde Trip to Jerusalem (90m east)\n  - Grace Church (170m southeast)\n  - University of Nottingham Castle Meadow Campus (240m south)\nCONNECTIVITY:\n  nearest_station: Nottingham (640m)\n  nearest_tram_stop: Old Market Square (470m)\n  nearest_bus_station: Broad Marsh Bus Station (470m)\n  wheelchair_access: no\nPART_OF: City of Nottingham\nLIFESPAN:\n  established: 1067\nBUILT_FORM:\n  architect: Thomas Chambers Hine\nSOURCE:\n  - OpenStreetMap contributors (way/16459858), ODbL\n  - Wikidata (Q17642916), CC0\nCONFIDENCE:\n  geometry: high (mapped outline, simplified)\n  experience: medium (calculated from the map, not observed)\nUPDATED: 2026-12-31",
  "geojson": {
   "type": "Feature",
   "geometry": {
    "type": "Polygon",
    "coordinates": [
     [
      [
       -1.15455,
       52.94921
      ],
      [
       -1.15435,
       52.94928
      ],
      [
       -1.15448,
       52.94941
      ],
      [
       -1.15467,
       52.94934
      ],
      [
       -1.15474,
       52.94941
      ],
      [
       -1.15488,
       52.9494
      ],
      [
       -1.15505,
       52.94954
      ],
      [
       -1.15459,
       52.94972
      ],
      [
       -1.154,
       52.94919
      ],
      [
       -1.15437,
       52.94905
      ],
      [
       -1.15455,
       52.94921
      ]
     ]
    ]
   },
   "properties": {
    "name": "Nottingham Castle",
    "geon_type": "landmark",
    "id": "osm:way/16459858",
    "purpose": [
     "heritage"
    ],
    "experience": {
     "openness": "high (18% of the ground within 150m is under buildings or trees)",
     "permeability": "very_high (19.4 street and path junctions per hectare within 250m)"
    },
    "character": [
     "listed as scheduled monument",
     "listed as Grade I listed building"
    ],
    "adjacencies": [
     "Brewhouse Yard (70m east)",
     "Ye Olde Trip to Jerusalem (90m east)",
     "Grace Church (170m southeast)",
     "University of Nottingham Castle Meadow Campus (240m south)"
    ],
    "connectivity": {
     "nearest_station": "Nottingham (640m)",
     "nearest_tram_stop": "Old Market Square (470m)",
     "nearest_bus_station": "Broad Marsh Bus Station (470m)",
     "wheelchair_access": "no"
    },
    "part_of": "City of Nottingham",
    "source": [
     "OpenStreetMap contributors (way/16459858), ODbL",
     "Wikidata (Q17642916), CC0"
    ],
    "confidence": {
     "geometry": "high (mapped outline, simplified)",
     "experience": "medium (calculated from the map, not observed)"
    },
    "updated": "2026-12-31",
    "area": "2000 sqm",
    "built_form": {
     "architect": "Thomas Chambers Hine"
    },
    "lifespan": {
     "established": "1067"
    }
   }
  },
  "llm": {
   "prompt": "Using only this GEON file, describe the place for a first-time visitor.",
   "response": "Nottingham Castle is a <span class=\"geon-ref\">Grade I listed building</span> and <span class=\"geon-ref\">scheduled monument</span>, <span class=\"geon-ref\">established in 1067</span>. Its setting is fairly open, with <span class=\"geon-ref\">18% of the ground within 150m</span> under buildings or trees, and there are many paths to choose from. <span class=\"geon-ref\">Ye Olde Trip to Jerusalem</span> is about <span class=\"geon-ref\">90m east</span>. <span class=\"geon-ref\">Old Market Square</span> tram stop is about <span class=\"geon-ref\">470m</span> away and <span class=\"geon-ref\">Nottingham station</span> about <span class=\"geon-ref\">640m</span>. Wheelchair access is recorded as <span class=\"geon-ref\">no</span>, so check before you travel. The file does not give opening hours or prices."
  }
 },
 {
  "name": "Sherwood Forest National Nature Reserve",
  "lat": 53.20837,
  "lon": -1.08393,
  "zoom": 12,
  "geon": "PLACE: Sherwood Forest National Nature Reserve\nTYPE: natural_feature\nID: osm:way/29432331\nLOCATION: 53.20837, -1.08393\nBOUNDARY:\n  - 53.19750, -1.10471\n  - 53.21957, -1.10266\n  - 53.21809, -1.07050\n  - 53.21362, -1.06221\n  - 53.20297, -1.05938\n  - 53.19846, -1.06425\n  - 53.20161, -1.07163\n  - 53.19755, -1.09206\n  - 53.19750, -1.10471\nAREA: 6.00 km²\nPURPOSE:\n  - nature conservation\nEXPERIENCE:\n  openness: very_low (100% of the ground within 150m is under buildings or trees)\n  permeability: very_low (0.5 street and path junctions per hectare within 250m)\nADJACENCIES:\n  - Thynghowe (20m west)\n  - St Mary's Church (300m southeast)\n  - Budby Castle (550m northeast)\nPART_OF: Nottinghamshire\nSOURCE:\n  - OpenStreetMap contributors (way/29432331), ODbL\n  - Wikidata (Q919191), CC0\nCONFIDENCE:\n  geometry: high (mapped outline, simplified)\n  experience: medium (calculated from the map, not observed)\nUPDATED: 2026-12-31",
  "geojson": {
   "type": "Feature",
   "geometry": {
    "type": "Polygon",
    "coordinates": [
     [
      [
       -1.10471,
       53.1975
      ],
      [
       -1.10266,
       53.21957
      ],
      [
       -1.0705,
       53.21809
      ],
      [
       -1.06221,
       53.21362
      ],
      [
       -1.05938,
       53.20297
      ],
      [
       -1.06425,
       53.19846
      ],
      [
       -1.07163,
       53.20161
      ],
      [
       -1.09206,
       53.19755
      ],
      [
       -1.10471,
       53.1975
      ]
     ]
    ]
   },
   "properties": {
    "name": "Sherwood Forest National Nature Reserve",
    "geon_type": "natural_feature",
    "id": "osm:way/29432331",
    "purpose": [
     "nature conservation"
    ],
    "experience": {
     "openness": "very_low (100% of the ground within 150m is under buildings or trees)",
     "permeability": "very_low (0.5 street and path junctions per hectare within 250m)"
    },
    "adjacencies": [
     "Thynghowe (20m west)",
     "St Mary's Church (300m southeast)",
     "Budby Castle (550m northeast)"
    ],
    "part_of": "Nottinghamshire",
    "source": [
     "OpenStreetMap contributors (way/29432331), ODbL",
     "Wikidata (Q919191), CC0"
    ],
    "confidence": {
     "geometry": "high (mapped outline, simplified)",
     "experience": "medium (calculated from the map, not observed)"
    },
    "updated": "2026-12-31",
    "area": "6.00 km²"
   }
  },
  "llm": {
   "prompt": "Using only this GEON file, describe the place for a first-time visitor.",
   "response": "Sherwood Forest is a <span class=\"geon-ref\">national nature reserve</span> of about <span class=\"geon-ref\">6 km²</span> in <span class=\"geon-ref\">Nottinghamshire</span>, kept for <span class=\"geon-ref\">nature conservation</span>. At its centre it is dense woodland: <span class=\"geon-ref\">all of the ground within 150m</span> is under trees, and there are few paths to choose between, with <span class=\"geon-ref\">0.5 junctions per hectare</span>. <span class=\"geon-ref\">Thynghowe</span> is close by to the <span class=\"geon-ref\">west</span>. No railway station is listed nearby, so plan how you will get there. The file does not say when it is open or how quiet it is."
  }
 }
];
const HERO_PLACES = [
 {
  "name": "Old Market Square, Nottingham",
  "lat": 52.95337,
  "lon": -1.15016,
  "zoom": 16,
  "text": "PLACE: Old Market Square, Nottingham\nTYPE: public_space\nLOCATION: 52.95337, -1.15016\nAREA: 5600 sqm\nPURPOSE:\n  - public square\nEXPERIENCE:\n  openness: low\n  permeability: high"
 },
 {
  "name": "Bull Ring Markets, Birmingham",
  "lat": 52.47607,
  "lon": -1.89467,
  "zoom": 16,
  "text": "PLACE: Bull Ring Markets, Birmingham\nTYPE: public_space\nLOCATION: 52.47607, -1.89467\nAREA: 17000 sqm\nPURPOSE:\n  - market trading\n  - retail\nEXPERIENCE:\n  openness: low\n  permeability: high"
 },
 {
  "name": "Central Park",
  "lat": 40.78249,
  "lon": -73.96555,
  "zoom": 13,
  "text": "PLACE: Central Park\nTYPE: public_space\nLOCATION: 40.78249, -73.96555\nAREA: 3.40 km²\nPURPOSE:\n  - recreation\nEXPERIENCE:\n  openness: high\n  permeability: medium"
 },
 {
  "name": "CN Tower",
  "lat": 43.64259,
  "lon": -79.38709,
  "zoom": 16,
  "text": "PLACE: CN Tower\nTYPE: landmark\nLOCATION: 43.64259, -79.38709\nAREA: 1800 sqm\nPURPOSE:\n  - tourism\n  - communications\n  - broadcasting\nEXPERIENCE:\n  openness: low\n  permeability: high"
 },
 {
  "name": "Eiffel Tower",
  "lat": 48.85826,
  "lon": 2.2945,
  "zoom": 16,
  "text": "PLACE: Eiffel Tower\nTYPE: landmark\nLOCATION: 48.85826, 2.29450\nAREA: 9700 sqm\nPURPOSE:\n  - tourism\n  - heritage\n  - broadcasting\nEXPERIENCE:\n  openness: very_high\n  permeability: high"
 },
 {
  "name": "Elizabeth Tower (Big Ben)",
  "lat": 51.5007,
  "lon": -0.12457,
  "zoom": 16,
  "text": "PLACE: Elizabeth Tower (Big Ben)\nTYPE: landmark\nLOCATION: 51.50070, -0.12457\nAREA: 190 sqm\nPURPOSE:\n  - tourism\nEXPERIENCE:\n  openness: medium\n  permeability: very_high"
 },
 {
  "name": "Nottingham Castle",
  "lat": 52.9494,
  "lon": -1.15451,
  "zoom": 16,
  "text": "PLACE: Nottingham Castle\nTYPE: landmark\nLOCATION: 52.94940, -1.15451\nAREA: 2000 sqm\nPURPOSE:\n  - heritage\nEXPERIENCE:\n  openness: high\n  permeability: very_high"
 },
 {
  "name": "Sherwood Forest National Nature Reserve",
  "lat": 53.20837,
  "lon": -1.08393,
  "zoom": 13,
  "text": "PLACE: Sherwood Forest National Nature Reserve\nTYPE: natural_feature\nLOCATION: 53.20837, -1.08393\nAREA: 6.00 km²\nPURPOSE:\n  - nature conservation\nEXPERIENCE:\n  openness: very_low\n  permeability: very_low"
 },
 {
  "name": "Square One Shopping Centre",
  "lat": 43.59276,
  "lon": -79.64322,
  "zoom": 16,
  "text": "PLACE: Square One Shopping Centre\nTYPE: building\nLOCATION: 43.59276, -79.64322\nAREA: 330000 sqm\nPURPOSE:\n  - retail\nEXPERIENCE:\n  openness: very_low\n  permeability: high"
 },
 {
  "name": "Sydney Opera House",
  "lat": -33.85711,
  "lon": 151.21512,
  "zoom": 16,
  "text": "PLACE: Sydney Opera House\nTYPE: building\nLOCATION: -33.85711, 151.21512\nAREA: 16000 sqm\nPURPOSE:\n  - performing arts\n  - tourism\nEXPERIENCE:\n  openness: very_high\n  permeability: high"
 },
 {
  "name": "Taj Mahal",
  "lat": 27.17501,
  "lon": 78.0421,
  "zoom": 16,
  "text": "PLACE: Taj Mahal\nTYPE: landmark\nLOCATION: 27.17501, 78.04210\nAREA: 9500 sqm\nPURPOSE:\n  - tourism\n  - mausoleum\nEXPERIENCE:\n  openness: very_high\n  permeability: low"
 }
];
