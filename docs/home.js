// The front page: the opening map and the demo. Needs leaflet.js, basemap.js, site.js and hero-data.js.
const mapStyle = (t) => t === 'light' ? 'bright' : 'fiord';

function switchLibTab(lang) {
  document.querySelectorAll('.lib-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.lib-tab').forEach(t => t.setAttribute('aria-pressed', 'false'));
  event.currentTarget.classList.add('active');
  event.currentTarget.setAttribute('aria-pressed', 'true');
  document.querySelectorAll('.lib-content').forEach(c => c.classList.remove('active'));
  document.getElementById('lib-' + lang).classList.add('active');
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Place data ────────────────────────────────────────────────────────────

const PLACES = [
  {
    name: 'Nottingham Market Square',
    lat: 52.9534, lon: -1.1499,
    geon: `PLACE: Nottingham Market Square
TYPE: public_space
LOCATION: 52.95340, -1.14990
AREA: 22000 sqm
PURPOSE:
  - civic gathering
  - events and festivals
  - informal commerce
  - circulation
EXPERIENCE:
  openness: high
  enclosure: medium
  accessibility: high
  activity_density: busy (daytime), sparse (evening)
CHARACTER:
  - one of the largest public squares in England
  - Georgian and Victorian surrounding architecture
  - civic focal point since medieval era
ADJACENCIES:
  - Old Market Square tram stop (beside the square)
  - Council House (immediate east)
  - Exchange Arcade (southeast corner)
CONNECTIVITY:
  pedestrian_entries: 6
  vehicular_access: restricted
  public_transport: tram (adjacent)
TEMPORAL:
  weekday_footfall: 2000-3000 people/hour
  weekend_events: 2-3 per month
  evening_activity: low (20% of daytime)
SOURCE:
  - field survey (2025-01)
  - OpenStreetMap
UPDATED: 2025-01-15`,
    geojson: {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-1.1499, 52.9534] },
      properties: {
        name: 'Nottingham Market Square',
        type: 'public_space',
        area: '22000 sqm',
        purpose: ['civic gathering', 'events and festivals', 'informal commerce', 'circulation'],
        experience_openness: 'high',
        experience_enclosure: 'medium',
        experience_accessibility: 'high',
        experience_activity_density: 'busy (daytime), sparse (evening)',
        character: [
          'one of the largest public squares in England',
          'Georgian and Victorian surrounding architecture',
          'civic focal point since medieval era'
        ],
        adjacency_1: 'Old Market Square tram stop (beside the square)',
        adjacency_2: 'Council House (immediate east)',
        adjacency_3: 'Exchange Arcade (southeast corner)',
        connectivity_pedestrian_entries: 6,
        connectivity_vehicular_access: 'restricted',
        connectivity_public_transport: 'tram (adjacent)',
        temporal_weekday_footfall: '2000-3000 people/hour',
        temporal_weekend_events: '2-3 per month',
        temporal_evening_activity: 'low (20% of daytime)',
        source: ['field survey (2025-01)', 'OpenStreetMap'],
        updated: '2025-01-15'
      }
    },
    llm: {
      prompt: 'Using this GEON data, describe this place for a first-time visitor.',
      response: 'Nottingham Market Square is one of England\'s largest <span class="geon-ref">public squares</span> (<span class="geon-ref">22,000 sqm</span>), serving as the city\'s civic heart since the medieval era. Expect a <span class="geon-ref">highly open</span> space with <span class="geon-ref">busy daytimes</span>. It hosts <span class="geon-ref">2-3 weekend events</span> monthly with <span class="geon-ref">2,000-3,000 people/hour</span> on weekdays. The surrounding <span class="geon-ref">Georgian and Victorian architecture</span> frames a space used for <span class="geon-ref">civic gathering, events, and informal commerce</span>. The square is easily accessible by <span class="geon-ref">tram (adjacent)</span> with <span class="geon-ref">6 pedestrian entries</span>, though <span class="geon-ref">vehicular access is restricted</span>. Evening activity drops to about <span class="geon-ref">20% of daytime</span> levels.',
      fields: 12,
      hallucinations: 0
    }
  },
  {
    name: 'Nottingham Castle',
    lat: 52.9490, lon: -1.1560,
    geon: `PLACE: Nottingham Castle
TYPE: landmark
LOCATION: 52.94900, -1.15600
ELEVATION: 40m above river level
PURPOSE:
  - tourism (museum and gallery)
  - heritage
  - recreation
EXPERIENCE:
  openness: medium
  enclosure: medium
  accessibility: medium
  safety: high
CHARACTER:
  - 17th-century ducal mansion on medieval castle site
  - panoramic views across Nottingham from Castle Rock
  - Robin Hood heritage and legend connections
ADJACENCIES:
  - Ye Olde Trip to Jerusalem (50m south)
  - Castle Boulevard (immediate south)
  - The Park Estate (west)
CONNECTIVITY:
  pedestrian_access: stepped and ramped
  vehicular_access: limited
  nearest_tram: Nottingham station (400m)
TEMPORAL:
  opening_hours: 10:00-17:00 (Tue-Sun)
  peak_season: summer (June-August)
  events: seasonal exhibitions
SOURCE:
  - Nottingham City Council
  - OpenStreetMap
UPDATED: 2025-01-15`,
    geojson: {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-1.1560, 52.9490] },
      properties: {
        name: 'Nottingham Castle',
        type: 'landmark',
        elevation: '40m above river level',
        purpose: ['tourism (museum and gallery)', 'heritage', 'recreation'],
        experience_openness: 'medium',
        experience_enclosure: 'medium',
        experience_accessibility: 'medium',
        experience_safety: 'high',
        character: [
          '17th-century ducal mansion on medieval castle site',
          'panoramic views across Nottingham from Castle Rock',
          'Robin Hood heritage and legend connections'
        ],
        adjacency_1: 'Ye Olde Trip to Jerusalem (50m south)',
        adjacency_2: 'Castle Boulevard (immediate south)',
        connectivity_pedestrian_access: 'stepped and ramped',
        connectivity_vehicular_access: 'limited',
        temporal_opening_hours: '10:00-17:00 (Tue-Sun)',
        temporal_peak_season: 'summer (June-August)',
        source: ['Nottingham City Council', 'OpenStreetMap'],
        updated: '2025-01-15'
      }
    },
    llm: {
      prompt: 'Using this GEON data, describe this place for a first-time visitor.',
      response: 'Nottingham Castle is a <span class="geon-ref">landmark</span> perched on <span class="geon-ref">Castle Rock</span>, <span class="geon-ref">40m above river level</span>, offering <span class="geon-ref">panoramic views across Nottingham</span>. The current <span class="geon-ref">17th-century ducal mansion</span> replaced the medieval fortification and now operates as a <span class="geon-ref">museum and gallery</span>, open <span class="geon-ref">Tue-Sun 10:00-17:00</span>. Expect <span class="geon-ref">medium accessibility</span> due to <span class="geon-ref">stepped and ramped pedestrian access</span> on the elevated site. The castle connects to <span class="geon-ref">Robin Hood heritage</span>, and nearby you\'ll find <span class="geon-ref">Ye Olde Trip to Jerusalem</span> (50m south), one of England\'s oldest pubs. <span class="geon-ref">Summer</span> is peak season for visitors.',
      fields: 11,
      hallucinations: 0
    }
  },
  {
    name: 'Sherwood Forest',
    lat: 53.2036, lon: -1.0689,
    geon: `PLACE: Sherwood Forest
TYPE: natural_feature
LOCATION: 53.20360, -1.06890
AREA: 423 hectares
PURPOSE:
  - ecology
  - recreation
  - heritage
EXPERIENCE:
  openness: high
  noise: low
  safety: high
  naturalness: very_high
CHARACTER:
  - ancient oak woodland, remnant of royal hunting forest
  - home to the Major Oak (800+ years old)
  - Robin Hood legend origins
ADJACENCIES:
  - Edwinstowe village (immediate east)
  - Sherwood Forest visitor centre (within)
  - Clumber Park (8km north)
CONNECTIVITY:
  pedestrian_trails: extensive network
  vehicular_access: car park at visitor centre
  nearest_rail: Mansfield (10km)
TEMPORAL:
  peak_season: summer (June-August)
  autumn_interest: high (leaf colour)
  dawn_chorus: April-June
SOURCE:
  - Natural England
  - OpenStreetMap
UPDATED: 2025-01-15`,
    geojson: {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-1.0689, 53.2036] },
      properties: {
        name: 'Sherwood Forest',
        type: 'natural_feature',
        area: '423 hectares',
        purpose: ['ecology', 'recreation', 'heritage'],
        experience_openness: 'high',
        experience_noise: 'low',
        experience_safety: 'high',
        experience_naturalness: 'very_high',
        character: [
          'ancient oak woodland, remnant of royal hunting forest',
          'home to the Major Oak (800+ years old)',
          'Robin Hood legend origins'
        ],
        adjacency_1: 'Edwinstowe village (immediate east)',
        adjacency_2: 'Sherwood Forest visitor centre (within)',
        adjacency_3: 'Clumber Park (8km north)',
        connectivity_pedestrian_trails: 'extensive network',
        connectivity_vehicular_access: 'car park at visitor centre',
        temporal_peak_season: 'summer (June-August)',
        temporal_autumn_interest: 'high (leaf colour)',
        source: ['Natural England', 'OpenStreetMap'],
        updated: '2025-01-15'
      }
    },
    llm: {
      prompt: 'Using this GEON data, describe this place for a first-time visitor.',
      response: 'Sherwood Forest is a <span class="geon-ref">natural feature</span> covering <span class="geon-ref">423 hectares</span> of <span class="geon-ref">ancient oak woodland</span> north of Nottingham, famous as the <span class="geon-ref">origin of the Robin Hood legend</span>. The <span class="geon-ref">very high naturalness</span> and <span class="geon-ref">low noise</span> levels create a peaceful retreat with <span class="geon-ref">high safety</span>. The centrepiece is the <span class="geon-ref">Major Oak (800+ years old)</span>, accessible via an <span class="geon-ref">extensive pedestrian trail network</span>. Visit in <span class="geon-ref">summer</span> for the best weather, <span class="geon-ref">April-June for the dawn chorus</span>, or <span class="geon-ref">autumn for spectacular leaf colours</span>. Park at the <span class="geon-ref">visitor centre</span> near <span class="geon-ref">Edwinstowe village</span>.',
      fields: 12,
      hallucinations: 0
    }
  }
];

// ── Helpers ───────────────────────────────────────────────────────────────

function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
function estimateTokens(text) { return Math.max(1, Math.round(text.length / 4)); }

function highlightGeon(text) {
  return text.split('\n').map(line => {
    if (line.match(/^\s*-\s+(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/))
      return `<span class="geon-list">  - </span><span class="geon-coord">${esc(line.replace(/^\s*-\s+/, ''))}</span>`;
    if (line.match(/^\s*-\s+/))
      return `<span class="geon-list">${esc(line)}</span>`;
    const m = line.match(/^(\s*)([\w_]+):\s*(.*)$/);
    if (m) {
      const [, indent, key, value] = m;
      const sections = ['PURPOSE', 'EXPERIENCE', 'CHARACTER', 'ADJACENCIES', 'CONNECTIVITY', 'CONTAINS', 'TEMPORAL', 'SOURCE', 'CONFIDENCE', 'BOUNDARY', 'VIEWSHEDS'];
      if (!value && sections.includes(key)) return `${indent}<span class="geon-section">${esc(key)}:</span>`;
      const isCoord = value.match(/^-?\d+\.?\d*,\s*-?\d+\.?\d*$/);
      return `${indent}<span class="geon-key">${esc(key)}:</span> <span class="${isCoord ? 'geon-coord' : 'geon-value'}">${esc(value)}</span>`;
    }
    return esc(line);
  }).join('\n');
}

// ── Map setup ─────────────────────────────────────────────────────────────

const demoMap = L.map('demoMap', { zoomControl: false, attributionControl: false }).setView([52.97, -1.14], 11);
L.control.attribution({ prefix: false }).addTo(demoMap);
const demoBase = basemap(demoMap, mapStyle(theme()));

const markerGroup = L.layerGroup().addTo(demoMap);
let activeMarkerIdx = 0;

const defaultIcon = L.circleMarker([0, 0], { radius: 8, color: '#2343dc', fillColor: '#2343dc', fillOpacity: 0.5, weight: 2 }).options;
const activeIcon = L.circleMarker([0, 0], { radius: 10, color: '#fff', fillColor: '#2343dc', fillOpacity: 1, weight: 3 }).options;

const markers = PLACES.map((p, i) => {
  const m = L.circleMarker([p.lat, p.lon], i === 0 ? activeIcon : defaultIcon).addTo(markerGroup);
  m.bindTooltip(p.name, { direction: 'top', offset: [0, -10] });
  m.on('click', () => selectPlace(i));
  return m;
});

// Fix map rendering after scroll into view
const mapObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) demoMap.invalidateSize(); });
}, { threshold: 0.1 });
mapObserver.observe(document.getElementById('demoMap'));

// ── Pipeline animation ────────────────────────────────────────────────────

let currentPlace = 0;

function selectPlace(idx) {
  currentPlace = idx;
  const place = PLACES[idx];

  // Update chips
  document.querySelectorAll('.place-chip').forEach((c, i) => c.classList.toggle('active', i === idx));

  // Update markers
  markers.forEach((m, i) => {
    m.setStyle(i === idx ? activeIcon : defaultIcon);
    if (i === idx) m.setRadius(10); else m.setRadius(8);
  });

  // Pan map
  demoMap.flyTo([place.lat, place.lon], place.name === 'Sherwood Forest' ? 12 : 15, { duration: 0.8, animate: !still });

  // Cascade panel updates with flash animation
  const delays = [0, 150, 300, 450];

  delays.forEach((delay, i) => {
    setTimeout(() => {
      if (i === 1) updateGeonPanel(place);
      if (i === 2) updateGeojsonPanel(place);
      if (i === 3) updateLlmPanel(place);
    }, delay);
  });
}

function updateGeonPanel(place) {
  const gt = estimateTokens(place.geon);
  document.getElementById('geonTokenBadge').textContent = `~${gt} tokens`;
  document.getElementById('geonOutput').innerHTML = highlightGeon(place.geon);
}

function updateGeojsonPanel(place) {
  const geojsonStr = JSON.stringify(place.geojson, null, 2);
  const jt = estimateTokens(geojsonStr);
  const gt = estimateTokens(place.geon);
  const overhead = ((jt / gt - 1) * 100).toFixed(0);
  document.getElementById('geojsonTokenBadge').textContent = `~${jt} tokens (+${overhead}%)`;
  document.getElementById('geojsonOutput').textContent = geojsonStr;
}

function updateLlmPanel(place) {
  const llm = place.llm;
  document.getElementById('llmFieldsBadge').textContent = `${llm.fields} fields used`;
  document.getElementById('llmOutput').innerHTML = `
    <div class="llm-prompt">
      <strong>Prompt</strong>
      ${esc(llm.prompt)}
    </div>
    <div class="llm-response">${llm.response}</div>
    <div class="llm-grounding">
      An example answer. The <span class="geon-ref">highlighted</span> terms come from the GEON file.
    </div>
  `;
}

// ── Initialize ────────────────────────────────────────────────────────────

// ── Hero Animation ────────────────────────────────────────────────────────

// Simplified map for hero
const heroMap = L.map('heroMap', {
  zoomControl: false,
  attributionControl: false, // credited in the caption
  zoomSnap: 0.1,
  dragging: false,
  scrollWheelZoom: false,
  doubleClickZoom: false,
  boxZoom: false,
  keyboard: false,
  touchZoom: false
}).setView([52.9534, -1.1499], 16); // Default start

const heroBase = basemap(heroMap, mapStyle(theme()));
onTheme((t) => { heroBase.setStyle(mapStyle(t)); demoBase.setStyle(mapStyle(t)); });


// Hero marker
const heroMarker = L.circleMarker([0, 0], {
  radius: 12, color: '#fff', fillColor: '#2343dc', fillOpacity: 1, weight: 3
}).addTo(heroMap);

let heroIndex = 0;
let heroTypingDetails = { timeout: null, interval: null, cycleTimeout: null };

// NOTE: HERO_PLACES is now loaded from hero-data.js

// --- Improved HTML Typing for Syntax Highlighting ---

function typeHeroHtml(html, elementId, speed = 10) {
  const el = document.getElementById(elementId);
  if (!el) return;

  // Clear previous
  if (heroTypingDetails.interval) clearInterval(heroTypingDetails.interval);

  // 1. Set the full syntax-highlighted HTML immediately
  el.innerHTML = html;

  // 2. Find all Text Nodes in the DOM tree
  const textNodes = [];
  function collectTextNodes(node) {
    if (node.nodeType === 3) { // Text node
      // Only strictly text content that isn't just whitespace? 
      // Actually we want all text to appear correctly spacing-wise.
      textNodes.push({ node: node, fullText: node.nodeValue });
      node.nodeValue = ''; // Clear it initially
    } else {
      node.childNodes.forEach(collectTextNodes);
    }
  }
  collectTextNodes(el);

  // 3. Animate revealing characters across all text nodes sequentially
  let currentNodeIndex = 0;
  let currentCharIndex = 0;

  heroTypingDetails.interval = setInterval(() => {
    // Stop if done
    if (currentNodeIndex >= textNodes.length) {
      clearInterval(heroTypingDetails.interval);
      return;
    }

    const textNodeData = textNodes[currentNodeIndex];
    const char = textNodeData.fullText.charAt(currentCharIndex);

    textNodeData.node.nodeValue += char;
    currentCharIndex++;

    // Move to next node if finished current
    if (currentCharIndex >= textNodeData.fullText.length) {
      currentNodeIndex++;
      currentCharIndex = 0;
    }

    // Auto-scroll (optional, keep bottom in view)
    el.scrollTop = el.scrollHeight;

  }, speed);
}

function runHeroCycle() {
  if (typeof HERO_PLACES === 'undefined' || HERO_PLACES.length === 0) {
    console.warn('HERO_PLACES not found or empty.');
    return;
  }

  const p = HERO_PLACES[heroIndex];

  // 1. Move Map & Marker
  if (still) heroMap.setView([p.lat, p.lon], p.zoom);
  else heroMap.flyTo([p.lat, p.lon], p.zoom, { duration: 3.0, easeLinearity: 0.25 });
  heroMarker.setLatLng([p.lat, p.lon]);

  // 2. Start Typing
  if (heroTypingDetails.timeout) clearTimeout(heroTypingDetails.timeout);
  heroTypingDetails.timeout = setTimeout(() => {
    // Use regex or highlightGeon to get HTML first
    // highlightGeon is defined below, ensure it is available or hoisted.
    // JS functions are hoisted.
    const highlightedHtml = highlightGeon(p.text);
    if (still) document.getElementById('heroGeon').innerHTML = highlightedHtml;
    else typeHeroHtml(highlightedHtml, 'heroGeon', 5);
  }, 500);

  // 3. Schedule Next Cycle
  heroIndex = (heroIndex + 1) % HERO_PLACES.length;

  if (heroTypingDetails.cycleTimeout) clearTimeout(heroTypingDetails.cycleTimeout);
  if (!still) heroTypingDetails.cycleTimeout = setTimeout(runHeroCycle, 12000); // 12s per place
}

// Start Animation Loop once map is ready/loaded
heroMap.whenReady(() => {
  // Small delay to ensure everything is rendered
  setTimeout(runHeroCycle, 1000);
});

// ── Pipeline Init ─────────────────────────────────────────────────────────

// Load first place immediately
updateGeonPanel(PLACES[0]);
updateGeojsonPanel(PLACES[0]);
updateLlmPanel(PLACES[0]);

// Run initial pipeline animation after a brief delay
setTimeout(() => selectPlace(0), 500);
