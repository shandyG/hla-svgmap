import { CONFIG } from '../config.js';

function xmlEscape(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildCitizenLayerUrl() {
  const raw = CONFIG.citizenLayerEndpoint.trim();
  if (!raw || raw.includes('xxxxxxxx')) {
    console.warn('config.js の citizenLayerEndpoint を Apps Script の /exec URL に差し替えてください。');
  }

  const url = new URL(raw || 'https://script.google.com/macros/s/xxxxxxxxxxxxxxxx/exec');
  url.searchParams.set('format', 'svg');
  // キャッシュ回避。Apps Script の反映確認時に古い SVG を掴みにくくする。
  url.searchParams.set('v', Date.now().toString());
  return url.toString();
}

function buildContainerSvg() {
  const citizenUrl = xmlEscape(buildCitizenLayerUrl());
  const baseVisibility = CONFIG.baseMapVisible ? 'visible' : 'hidden';
  const citizenVisibility = CONFIG.citizenLayerVisible ? 'visible' : 'hidden';

  // CRS84: 経度=x, 緯度=y。SVGMap では transform matrix(100,0,0,-100,0,0) を使い、
  // lon=139.7, lat=35.6 は x=13970, y=-3560 に対応します。
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="-18000 -9000 36000 18000">
  <globalCoordinateSystem
    srsName="http://purl.org/crs/84"
    transform="matrix(100,0,0,-100,0,0)" />

  <animation
    title="OpenStreetMap(Global)"
    x="-18000" y="-9000" width="36000" height="18000"
    xlink:href="https://svgmap.github.io/svgmapAppLayers/basemaps/dynamicOSM_r11.svg"
    class="basemap switch"
    visibility="${baseVisibility}" />

  <animation
    title="市民投稿"
    x="-18000" y="-9000" width="36000" height="18000"
    xlink:href="${citizenUrl}"
    visibility="${citizenVisibility}" />
</svg>`;
}

function setContainerBeforeSvgMapStarts() {
  const svg = buildContainerSvg();
  if (CONFIG.debug) console.log(svg);

  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  document.getElementById('mapcanvas').setAttribute('data-src', url);
}

setContainerBeforeSvgMapStarts();

// data-src をセットしてから SVGMap を import するのが重要です。
const { svgMap } = await import('https://cdn.jsdelivr.net/gh/svgmap/svgmapjs@latest/SVGMapLv0.1_r18module.js');
window.svgMap = svgMap;

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('appTitle').textContent = CONFIG.appTitle;

  document.getElementById('zoomIn')?.addEventListener('click', () => svgMap.zoomup());
  document.getElementById('zoomOut')?.addEventListener('click', () => svgMap.zoomdown());
  document.getElementById('gps')?.addEventListener('click', () => svgMap.gps());
  document.getElementById('reloadMap')?.addEventListener('click', () => location.reload());

  const updateCenter = () => {
    const out = document.getElementById('centerPos');
    if (!out) return;

    try {
      const center =
        typeof svgMap.getCentralGeoCoorinates === 'function'
          ? svgMap.getCentralGeoCoorinates()
          : typeof svgMap.getCentralGeoCoordinates === 'function'
            ? svgMap.getCentralGeoCoordinates()
            : null;

      if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
        out.textContent = `${center.lat.toFixed(6)}, ${center.lng.toFixed(6)}`;
      }
    } catch (_) {}
  };

  setInterval(updateCenter, 500);
});
