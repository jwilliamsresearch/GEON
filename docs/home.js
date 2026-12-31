// The front page: the opening map and the demo. Needs leaflet.js, basemap.js, site.js and places.js, which holds PLACES and HERO_PLACES.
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
  demoMap.flyTo([place.lat, place.lon], place.zoom, { duration: 0.8, animate: !still });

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
  document.getElementById('llmFieldsBadge').textContent = '';
  document.getElementById('llmOutput').innerHTML = `
    <div class="llm-prompt">
      <strong>Prompt</strong>
      ${esc(llm.prompt)}
    </div>
    <div class="llm-response">${llm.response}</div>
    <div class="llm-grounding">
      Written by a language model from this file alone. The <span class="geon-ref">highlighted</span> terms come from the file.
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
    console.warn('No places were loaded.');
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
