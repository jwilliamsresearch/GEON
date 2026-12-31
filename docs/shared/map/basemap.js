/* The background map for every Leaflet map on this site, LWSWG and GEON.
 *
 *   const base = basemap(map, 'light');   // or 'dark', or an OpenFreeMap style name
 *   base.setStyle('dark');
 *
 * Tiles are from OpenFreeMap, which allows commercial use and needs no key: https://openfreemap.org/tos/
 * To move to another provider, change STYLE here. The credit comes with the style.
 */
(function () {
  const HERE = new URL('.', document.currentScript.src).href;
  const STYLE = 'https://tiles.openfreemap.org/styles/';
  const NAMES = { light: 'positron', dark: 'dark' };
  let loading;

  function load() {
    return loading ??= import(HERE + 'maplibre-gl.mjs').then((gl) => {
      window.maplibregl = gl.default ?? gl;
      return new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = HERE + 'leaflet-maplibre-gl.js'; s.onload = ok; s.onerror = no;
        document.head.append(s);
      });
    });
  }

  window.basemap = function (map, name) {
    const url = (n) => STYLE + (NAMES[n] ?? n);
    let layer;
    load().then(() => {
      layer = L.maplibreGL({ style: url(name), interactive: false }).addTo(map);
    }).catch((e) => console.warn('The background map could not load.', e));
    return { setStyle(n) { if (n === name) return; name = n; layer?.getMaplibreMap().setStyle(url(n)); } };
  };
})();
