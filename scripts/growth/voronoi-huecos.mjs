#!/usr/bin/env node
// Huecos de Patio con Voronoi (16 dic 2026; docs/CRECIMIENTO_2026-12-16.md, «Dónde invitar negocios»).
//
// Cada negocio se queda con la parte de la ciudad que tiene más cerca (su celda de Voronoi). Donde
// la celda es grande, quien vive ahí camina más de 15 minutos al negocio más cercano: ahí falta
// oferta. Si además ahí abren Patio (app_events, zona de 6 letras de geohash), es un hueco con
// demanda: el primer lugar para invitar fondas (el lado difícil: el negocio que publica).
//
// Uso:  node scripts/growth/voronoi-huecos.mjs [--salida archivo.html] [--muestra]
//   Lee los negocios con ubicación (REST público) y, con la CLI de Supabase conectada, cuántas veces
//   se abrió Patio por zona en 30 días. Con menos de 3 negocios ubicados usa los lugares de ejemplo
//   de lib/demo.ts y lo dice en el reporte (--muestra lo fuerza).

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SUPABASE_URL = 'https://gjfjsjlrgycrgmcbjrus.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_oByo8H5l6DntBVlw78HoGA_TqeAEt2l';
const WALK_KM = 1.1; // 15 minutos a pie, a 4.5 km/h
const CELL_KM = 0.25;

const args = process.argv.slice(2);
const forceSample = args.includes('--muestra');
const outArg = args.indexOf('--salida');
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
const OUT = resolve(ROOT, outArg >= 0 ? args[outArg + 1] : `docs/research/voronoi-huecos-${today}.html`);

// ── Distancias y geohash ──
const toRad = (deg) => (deg * Math.PI) / 180;
function km(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
function geohashCenter(hash) {
  let even = true;
  const lat = [-90, 90];
  const lng = [-180, 180];
  for (const char of hash.toLowerCase()) {
    const value = BASE32.indexOf(char);
    if (value < 0) return null;
    for (let bit = 4; bit >= 0; bit--) {
      const range = even ? lng : lat;
      const mid = (range[0] + range[1]) / 2;
      if ((value >> bit) & 1) range[0] = mid; else range[1] = mid;
      even = !even;
    }
  }
  return { lat: (lat[0] + lat[1]) / 2, lng: (lng[0] + lng[1]) / 2 };
}
function nearest(point, sites) {
  let best = null;
  for (let index = 0; index < sites.length; index++) {
    const distance = km(point, sites[index]);
    if (!best || distance < best.distance) best = { index, distance };
  }
  return best;
}

// ── Datos ──
async function realSites() {
  const url = `${SUPABASE_URL}/rest/v1/negocios?select=id,nombre,latitude,longitude&latitude=not.is.null&longitude=not.is.null&nombre=not.is.null`;
  const response = await fetch(url, { headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${PUBLISHABLE_KEY}` } });
  if (!response.ok) throw new Error(`negocios: HTTP ${response.status}`);
  const rows = await response.json();
  return rows
    .filter((row) => row.nombre !== 'Mi Fondita' && Number.isFinite(row.latitude) && Number.isFinite(row.longitude))
    .map((row) => ({ name: row.nombre, lat: row.latitude, lng: row.longitude }));
}

function sampleSites() {
  const source = readFileSync(resolve(ROOT, 'lib/demo.ts'), 'utf8');
  const parts = source.split(/\bname: '/).slice(1);
  const sites = [];
  for (const part of parts) {
    const name = part.slice(0, part.indexOf("'"));
    const coords = /latitude:\s*(-?\d+\.\d+),\s*longitude:\s*(-?\d+\.\d+)/.exec(part);
    if (coords) sites.push({ name, lat: Number(coords[1]), lng: Number(coords[2]) });
  }
  const seen = new Set();
  return sites.filter((site) => {
    const key = `${site.lat},${site.lng}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function demandZones() {
  try {
    const sql = "select zone, count(*)::int as n from public.app_events where name = 'app_open' and zone is not null and at > now() - interval '30 days' group by zone";
    const raw = execFileSync('npx', ['supabase', 'db', 'query', '--linked', '-o', 'json', sql], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 120_000 });
    const parsed = JSON.parse(raw.slice(raw.indexOf('{')));
    return (parsed.rows ?? [])
      .map((row) => ({ zone: String(row.zone), n: Number(row.n), center: geohashCenter(String(row.zone)) }))
      .filter((row) => row.center && row.n > 0);
  } catch {
    return null;
  }
}

// ── Análisis ──
const real = forceSample ? [] : await realSites().catch((error) => { console.warn(`No se leyeron los negocios: ${error.message}`); return []; });
const sample = real.length < 3;
const sites = sample ? sampleSites() : real;
if (sites.length < 2) throw new Error('Hacen falta al menos dos lugares con ubicación.');
const demand = demandZones() ?? [];

const points = [...sites, ...demand.map((zone) => zone.center)];
const margin = 2 / 111; // 2 km en grados
const box = {
  south: Math.min(...points.map((p) => p.lat)) - margin,
  north: Math.max(...points.map((p) => p.lat)) + margin,
  west: Math.min(...points.map((p) => p.lng)) - margin,
  east: Math.max(...points.map((p) => p.lng)) + margin,
};
const dLat = CELL_KM / 111;
const dLng = CELL_KM / (111 * Math.cos(toRad((box.south + box.north) / 2)));
const cells = [];
for (let lat = box.south; lat < box.north; lat += dLat) {
  for (let lng = box.west; lng < box.east; lng += dLng) {
    const center = { lat: lat + dLat / 2, lng: lng + dLng / 2 };
    const near = nearest(center, sites);
    cells.push({ s: +lat.toFixed(5), w: +lng.toFixed(5), site: near.index, d: +near.distance.toFixed(2) });
  }
}
const far = cells.filter((cell) => cell.d > WALK_KM).length;
const gaps = demand
  .map((zone) => {
    const near = nearest(zone.center, sites);
    return { zone: zone.zone, n: zone.n, lat: zone.center.lat, lng: zone.center.lng, distance: near.distance, nearest: sites[near.index].name };
  })
  .sort((a, b) => (b.distance > WALK_KM) - (a.distance > WALK_KM) || b.n - a.n);
const opens = demand.reduce((sum, zone) => sum + zone.n, 0);
const covered = gaps.filter((gap) => gap.distance <= WALK_KM).reduce((sum, gap) => sum + gap.n, 0);
const sizes = sites.map((_, index) => cells.filter((cell) => cell.site === index).length * CELL_KM * CELL_KM);

// ── Reporte ──
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (value, digits = 1) => value.toLocaleString('es-MX', { maximumFractionDigits: digits, minimumFractionDigits: digits });
const biggest = sites.map((site, index) => ({ name: site.name, area: sizes[index] })).sort((a, b) => b.area - a.area).slice(0, 8);
const data = { sites, cells, gaps: gaps.slice(0, 40), cellLat: dLat, cellLng: dLng, walk: WALK_KM };

const html = `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Huecos de Patio · ${today}</title>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>
  body { margin: 0; font: 15px/20px -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif; color: #1D1D1F; background: #FFFFFF; }
  main { max-width: 1100px; margin: 0 auto; padding: 32px 16px 48px; }
  h1 { font-size: 26px; line-height: 32px; margin: 0 0 8px; }
  h2 { font-size: 17px; line-height: 22px; margin: 32px 0 8px; }
  p { margin: 0 0 12px; color: #3A3A3C; max-width: 760px; }
  .note { padding: 12px 16px; border-radius: 12px; background: #EFEFF0; margin: 16px 0; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 16px 0 24px; }
  .stat { border: 1px solid rgba(0,0,0,0.12); border-radius: 18px; padding: 12px 16px; }
  .stat b { display: block; font-size: 26px; line-height: 32px; }
  .stat span { font-size: 13px; line-height: 18px; color: #6E6E73; }
  #map { height: 620px; border-radius: 18px; border: 1px solid rgba(0,0,0,0.12); }
  table { border-collapse: collapse; width: 100%; font-size: 13px; line-height: 18px; }
  th, td { text-align: left; padding: 6px 8px; }
  th { color: #6E6E73; font-weight: 600; }
  tr:nth-child(even) td { background: #F7F7F8; }
  .far { color: #C8401A; font-weight: 600; }
  .legend { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; color: #6E6E73; margin: 8px 0 0; }
  .swatch { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
</style>
</head>
<body>
<main>
  <h1>Dónde faltan negocios</h1>
  <p>Cada color es la parte de la ciudad que tiene más cerca cada negocio (su celda de Voronoi). En naranja, lo que queda a más de ${fmt(WALK_KM)} km (15 minutos a pie) del negocio más cercano. Los círculos son las zonas donde se abrió Patio en los últimos 30 días: un círculo dentro del naranja es un hueco con demanda, el primer lugar para invitar fondas.</p>
  ${sample ? `<p class="note"><b>Lugares de ejemplo.</b> ${real.length === 0 ? 'Todavía ningún negocio tiene ubicación en Patio' : real.length === 1 ? 'Todavía solo un negocio tiene ubicación en Patio' : `Todavía solo ${real.length} negocios tienen ubicación en Patio`}; el mapa usa los ${sites.length} lugares de ejemplo de la app (lib/demo.ts) para enseñar la lectura. Con negocios reales, el mismo comando los usa solos.</p>` : ''}
  ${demand.length ? '' : '<p class="note"><b>Sin aperturas todavía.</b> No hay aperturas de Patio por zona en los últimos 30 días (o la CLI de Supabase no está conectada): el mapa muestra solo la oferta.</p>'}
  <div class="stats">
    <div class="stat"><b>${sites.length}</b><span>${sample ? 'lugares de ejemplo' : 'negocios con ubicación'}</span></div>
    <div class="stat"><b>${fmt(100 * far / cells.length, 0)} %</b><span>del área a más de 15 minutos a pie</span></div>
    <div class="stat"><b>${demand.length ? `${fmt(100 * covered / Math.max(1, opens), 0)} %` : '—'}</b><span>de las aperturas a 15 minutos o menos de un negocio</span></div>
    <div class="stat"><b>${demand.length ? gaps.filter((gap) => gap.distance > WALK_KM).length : '—'}</b><span>zonas con demanda y sin negocio cerca</span></div>
  </div>
  <div id="map"></div>
  <div class="legend">
    <span><i class="swatch" style="background:#F2612F;opacity:.45"></i>A más de 15 minutos a pie</span>
    <span><i class="swatch" style="background:#888;opacity:.3"></i>Celda de cada negocio (un color por negocio)</span>
    <span><i class="swatch" style="background:#1D1D1F;border-radius:6px"></i>Negocio</span>
    <span><i class="swatch" style="background:#0066CC;border-radius:6px;opacity:.6"></i>Aperturas de Patio (tamaño = cuántas)</span>
  </div>
  ${demand.length ? `<h2>Zonas con demanda, primero las que no tienen negocio cerca</h2>
  <table><thead><tr><th>Zona</th><th>Aperturas</th><th>Negocio más cercano</th><th>Distancia</th></tr></thead><tbody>
  ${gaps.slice(0, 25).map((gap) => `<tr><td>${esc(gap.zone)}</td><td>${gap.n}</td><td>${esc(gap.nearest)}</td><td class="${gap.distance > WALK_KM ? 'far' : ''}">${fmt(gap.distance)} km</td></tr>`).join('\n  ')}
  </tbody></table>` : ''}
  <h2>Los negocios con más ciudad a su cargo</h2>
  <p>Una celda grande no es mala: es el negocio que más gente tiene cerca sin competencia en Patio. Es el mejor lugar para invitar a sus vecinos de giro.</p>
  <table><thead><tr><th>${sample ? 'Lugar de ejemplo' : 'Negocio'}</th><th>Área de su celda (dentro del mapa)</th></tr></thead><tbody>
  ${biggest.map((row) => `<tr><td>${esc(row.name)}</td><td>${fmt(row.area)} km²</td></tr>`).join('\n  ')}
  </tbody></table>
  <p style="margin-top:24px;font-size:13px;color:#6E6E73">Generado con <code>node scripts/growth/voronoi-huecos.mjs</code> el ${today}. Rejilla de ${CELL_KM * 1000} m; distancias en línea recta. Mapa © OpenStreetMap.</p>
</main>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  const DATA = ${JSON.stringify(data)};
  const map = L.map('map', { scrollWheelZoom: false });
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, attribution: '© Esri, HERE, Garmin, © OpenStreetMap' }).addTo(map);
  const hue = (index) => (index * 137.508) % 360;
  for (const cell of DATA.cells) {
    const bounds = [[cell.s, cell.w], [cell.s + DATA.cellLat, cell.w + DATA.cellLng]];
    const far = cell.d > DATA.walk;
    L.rectangle(bounds, { stroke: false, fillColor: far ? '#F2612F' : 'hsl(' + hue(cell.site) + ',45%,55%)', fillOpacity: far ? 0.38 : 0.3, interactive: false }).addTo(map);
  }
  const group = [];
  for (const site of DATA.sites) {
    group.push([site.lat, site.lng]);
    L.circleMarker([site.lat, site.lng], { radius: 5, color: '#FFFFFF', weight: 2, fillColor: '#1D1D1F', fillOpacity: 1 }).bindTooltip(site.name).addTo(map);
  }
  for (const gap of DATA.gaps) {
    L.circleMarker([gap.lat, gap.lng], { radius: 4 + Math.sqrt(gap.n), color: '#0066CC', weight: 1, fillColor: '#0066CC', fillOpacity: 0.35 })
      .bindTooltip(gap.zone + ' · ' + gap.n + ' aperturas · ' + gap.distance.toFixed(1) + ' km de ' + gap.nearest).addTo(map);
  }
  map.fitBounds(group.length ? group : [[19.3, -99.2], [19.5, -99.05]], { padding: [24, 24] });
</script>
</body>
</html>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, html);
console.log(`${sample ? 'Muestra' : 'Real'}: ${sites.length} lugares, ${demand.length} zonas con aperturas, ${cells.length} celdas, ${fmt(100 * far / cells.length, 0)} % a más de 15 min.`);
console.log(OUT);
