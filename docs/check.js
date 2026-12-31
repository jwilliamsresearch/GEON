// The checker. Reading is done by geon-js; the rules are those of the Python validator (specification, section 7),
// with extra notes on indentation, because the libraries skip badly indented lines without saying so.
const LOW = ['very_low', 'low', 'medium', 'high', 'very_high'];
const SCALES = {
  openness: LOW, enclosure: LOW, permeability: LOW, legibility: LOW, social_diversity: LOW,
  noise_level: ['very_quiet', 'quiet', 'moderate', 'loud', 'very_loud'],
  visual_complexity: ['very_simple', 'simple', 'moderate', 'complex', 'very_complex'],
  air_quality: ['very_poor', 'poor', 'moderate', 'good', 'very_good'],
  activity_density: ['deserted', 'sparse', 'moderate', 'busy', 'crowded'],
  sense_of_safety: ['very_unsafe', 'unsafe', 'neutral', 'safe', 'very_safe'],
  territoriality: ['very_private', 'semi_private', 'semi_public', 'public', 'very_public'],
  pace: ['very_slow', 'slow', 'moderate', 'fast', 'very_fast'],
  temporal_stability: ['very_transient', 'transient', 'stable', 'permanent', 'very_permanent'],
};
const TYPES = ['public_space', 'street', 'building', 'transport_hub', 'infrastructure', 'natural_feature', 'district', 'landmark', 'threshold', 'hybrid'];
const FIELDS = ['PLACE', 'TYPE', 'LOCATION', 'PURPOSE', 'EXPERIENCE', 'CHARACTER', 'ADJACENCIES', 'CONNECTIVITY', 'CONTAINS', 'TEMPORAL', 'SOURCE', 'BOUNDARY'];
const list = (a) => a.map((x) => x.replace(/_/g, ' ')).join(', ');

function validate(p, at = '') {
  const out = []; const add = (level, field, text) => out.push({ level, field: at + field, text });
  if (!p.place) add('error', 'PLACE', 'Every place needs a name.');
  if (!p.type) add('error', 'TYPE', 'Every place needs a type.');
  if (!p.location) add('error', 'LOCATION', 'Every place needs a latitude and longitude, such as 52.9534, -1.1499.');
  if (p.type && !TYPES.includes(p.type)) add('warning', 'TYPE', `“${p.type}” is not one of the shared types: ${TYPES.join(', ')}.`);
  if (p.location) {
    if (Math.abs(p.location.lat) > 90) add('error', 'LOCATION', 'Latitude must be between -90 and 90. It comes first.');
    if (Math.abs(p.location.lon) > 180) add('error', 'LOCATION', 'Longitude must be between -180 and 180.');
  }
  const b = p.boundary;
  if (b.length >= 3 && (b[0].lat !== b.at(-1).lat || b[0].lon !== b.at(-1).lon)) add('warning', 'BOUNDARY', 'The last point should repeat the first, to close the shape.');
  for (const [k, v] of Object.entries(p.experience)) {
    if (!SCALES[k]) continue;
    const base = String(v).split('(')[0].trim().split(',')[0].trim();
    if (!base.includes('-') && !SCALES[k].includes(base)) add('warning', `EXPERIENCE.${k}`, `“${base}” is not on this scale: ${SCALES[k].join(', ')}.`);
  }
  const has = (v) => Array.isArray(v) ? v.length : v && Object.keys(v).length;
  for (const f of ['purpose', 'experience', 'adjacencies', 'connectivity', 'source']) if (!has(p[f])) add('info', f.toUpperCase(), 'Recommended, and empty.');
  p.contains.forEach((c, i) => out.push(...validate(c, `${at}CONTAINS[${i}].`)));
  return out;
}

function layout(text) {
  const out = []; let parent = null;
  text.split('\n').forEach((raw, i) => {
    if (!raw.trim()) return;
    const add = (t) => out.push({ level: 'warning', line: i + 1, text: t });
    if (/^\s*\t/.test(raw)) return add('Indent with two spaces. Lines indented with a tab are skipped.');
    const pad = raw.length - raw.trimStart().length; const body = raw.trim();
    if (body.startsWith('#')) return add('GEON has no comments. Put notes in brackets, or in a field of their own.');
    if (/\s#\s/.test(raw)) add('Text after # is kept as part of the value.');
    if (/^-\S/.test(body) && !/^-\d/.test(body)) add('Leave a space after the dash.');
    if (parent !== null && pad > parent && pad !== parent + 2) add(`Indent this line by ${parent + 2} spaces, not ${pad}. It may be skipped.`);
    else if (body.startsWith('- ') && parent !== null && pad <= parent && pad === 0) add('Indent list items by two spaces. This one is skipped.');
    const key = body.replace(/^- /, '').match(/^([A-Za-z_]+):/)?.[1];
    if (key && pad === 0 && FIELDS.includes(key.toUpperCase()) && key !== key.toUpperCase()) add(`Write ${key.toUpperCase()} in capitals.`);
    if (/^[A-Za-z_ ]+:$/.test(body)) parent = pad; else if (body.startsWith('- PLACE:')) parent = pad; else if (pad <= (parent ?? 0) && !body.startsWith('- ')) parent = null;
  });
  return out;
}

function toGeoJSON(p) {
  const properties = { name: p.place, geon_type: p.type };
  for (const f of ['id', 'purpose', 'experience', 'character', 'adjacencies', 'connectivity', 'part_of', 'temporal', 'source', 'confidence', 'updated', 'area', 'elevation', 'built_form', 'ecology', 'infrastructure', 'demographics', 'economy']) {
    const v = p[f]; if (v && (typeof v !== 'object' || Object.keys(v).length)) properties[f] = v;
  }
  const at = (c) => [c.lon, c.lat];
  const geometry = p.boundary.length >= 3 ? { type: 'Polygon', coordinates: [p.boundary.map(at)] }
    : { type: 'Point', coordinates: p.location ? at(p.location) : [0, 0] };
  const feature = { type: 'Feature', geometry, properties };
  if (p.id) feature.id = p.id;
  return feature;
}

const places = (text) => text.split(/^(?=PLACE:)/m).filter((x) => x.trim()).map((x) => GEON.parse(x));

if (typeof document !== 'undefined') {
  const input = document.getElementById('input');
  const run = () => {
    const text = input.value.replace(/\r/g, ''); const verdict = document.getElementById('verdict');
    const ul = document.getElementById('issues'); ul.replaceChildren();
    if (!text.trim()) { verdict.className = 'verdict'; verdict.textContent = 'Paste a GEON file to check it.'; document.getElementById('geojson').textContent = ''; return; }
    const all = places(text); const issues = [...layout(text), ...all.flatMap((p) => validate(p, all.length > 1 ? `${p.place || 'Unnamed'}: ` : ''))];
    const n = (l) => issues.filter((x) => x.level === l).length; const ok = !n('error');
    const say = (c, w) => `${c} ${w}${c === 1 ? '' : 's'}`;
    verdict.className = `verdict ${ok ? 'ok' : 'bad'}`;
    verdict.textContent = `${ok ? 'Valid GEON' : 'Not valid yet'}. ${say(n('error'), 'error')}, ${say(n('warning'), 'warning')}, ${say(n('info'), 'suggestion')}.`;
    const icon = { error: 'x-circle', warning: 'warning', info: 'lightbulb' };
    for (const l of ['error', 'warning', 'info']) for (const x of issues.filter((y) => y.level === l)) {
      const li = document.createElement('li'); const i = document.createElement('i'); i.className = `i i-${icon[l]} ${l}`; i.setAttribute('aria-hidden', 'true');
      const d = document.createElement('div'); const b = document.createElement('strong'); b.textContent = x.line ? `Line ${x.line}` : x.field; d.append(b, ' ', x.text); li.append(i, d); ul.append(li);
    }
    const g = all.map(toGeoJSON);
    document.getElementById('geojson').textContent = JSON.stringify(g.length === 1 ? g[0] : { type: 'FeatureCollection', features: g }, null, 2);
  };
  const open = async (name) => { const r = await fetch(`examples/${name}.geon`); if (r.ok) { input.value = await r.text(); run(); } };
  let wait; input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(run, 200); });
  document.getElementById('example').addEventListener('change', (e) => e.target.value && open(e.target.value));
  document.getElementById('file').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { input.value = await f.text(); run(); } });
  const want = new URLSearchParams(location.search).get('example');
  if (/^[a-z0-9-]+$/.test(want ?? '')) { document.getElementById('example').value = want; open(want); } else run();
}
