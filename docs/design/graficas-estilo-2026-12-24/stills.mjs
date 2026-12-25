// Stills (24 dic 2026): los colores de «A qué hora te abren» y «Qué tan lleno». Parco, con su
// captura en claro: «no me gusta cómo quedan los colores de las gráficas… y el trazo blanco; si se
// puede estilizar y hacer más minimalista y con buen gusto, hagámoslo o llevar a otros tonos».
// Uso: node docs/design/graficas-estilo-2026-12-24/stills.mjs <carpeta de salida>
// Copia de components/hour-chart.tsx (titular, medidas, guías, horas cada 3, leyenda) en su caja de
// app/hoy.tsx; solo cambian los colores y cómo se dibuja un día normal. Validado con el validador
// de gráficas (claro sobre #FFFFFF y oscuro sobre #1B1C20).
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const OUT = process.argv[2] ?? '.';
const b64 = (p) => readFileSync(ROOT + p).toString('base64');

const LIGHT = { bg: '#F8F8F5', surface: '#FFFFFF', text: '#111214', sec: '#4A4A47', mute: '#8A8A85', accent: '#F2612F', line: 'rgba(0,0,0,0.12)', border: 'rgba(17,18,20,0.08)' };
const DARK = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.10)' };
// Cada opción: el tono de lo de hoy (y de «Qué tan lleno») y cómo va un día normal.
const STYLES = {
  hoy: { usual: 'line', tone: (c) => c.text, ghost: null, busy: (c) => opaque(c.mute, c.surface) },
  A: { usual: 'band', tone: (c) => (c === LIGHT ? '#7A7A7F' : '#9A9AA0'), ghost: (c) => (c === LIGHT ? '#DEDEE3' : '#2F3036') },
  B: { usual: 'behind', tone: (c) => (c === LIGHT ? '#7A7A7F' : '#9A9AA0'), ghost: (c) => (c === LIGHT ? '#DEDEE3' : '#2F3036') },
  C: { usual: 'band', tone: (c) => (c === LIGHT ? '#5B6F8A' : '#889DB9'), ghost: (c) => (c === LIGHT ? '#DFE5EE' : '#2B323D') },
};

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const cut = (arr, now, min) => arr.map((v, i) => (HOURS[i] < now ? v : HOURS[i] === now ? Math.round((v * min) / 60) : 0));
// El negocio de ejemplo (lib/business-demo.ts), un martes a las 12:52.
const D = { today: cut([14, 22, 33, 61, 104, 76, 40, 22, 15, 6], 12, 52), usual: [7, 11, 18, 36, 58, 47, 25, 14, 11, 4], now: 12, day: 'martes' };

const n = (x) => Math.round(x).toLocaleString('es-MX');
const people = (x) => `${n(x)}&nbsp;${Math.round(x) === 1 ? 'persona' : 'personas'}`;
const span = (h) => `${h}:00&nbsp;a&nbsp;${h + 1}:00`;
const nw = (t) => t.replace(/ ([^ ]+)$/, '&nbsp;$1');
const b = (t) => `<span style="font-weight:600">${t}</span>`;
const two = (c, a, z) => `<div style="font-weight:400;font-size:16px;line-height:21px;color:${c.text}">${a}</div><div style="font-weight:400;font-size:13px;line-height:18px;color:${c.sec};margin-top:2px">${z}</div>`;
const todayAt = (i) => (HOURS[i] > D.now ? 0 : D.today[i]);

function niceTicks(max) {
  const target = Math.max(1, max) / 3, power = 10 ** Math.floor(Math.log10(target));
  const steps = (power >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10]).map((s) => s * power);
  const step = Math.max(1, steps.find((s) => s >= target) ?? steps[steps.length - 1]);
  const top = Math.max(step, Math.ceil(max / step) * step);
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}
function seg(x1, y1, x2, y2, color, w) {
  const len = Math.hypot(x2 - x1, y2 - y1) + w, ang = Math.atan2(y2 - y1, x2 - x1);
  return `<div style="position:absolute;left:${(x1 + x2) / 2 - len / 2}px;top:${(y1 + y2) / 2 - w / 2}px;width:${len}px;height:${w}px;border-radius:${w / 2}px;background:${color};transform:rotate(${ang}rad)"></div>`;
}
function opaque(color, under) {
  const p = (v) => { const h = v.match(/^#([0-9a-f]{6})$/i); if (h) return [0, 2, 4].map((a) => parseInt(h[1].slice(a, a + 2), 16)).concat(1); const r = v.match(/\(([^)]+)\)/)[1].split(',').map(Number); return [r[0], r[1], r[2], r[3] ?? 1]; };
  const [r, g, bl, a] = p(color), [R, G2, B] = p(under);
  return `rgb(${Math.round(r * a + R * (1 - a))},${Math.round(g * a + G2 * (1 - a))},${Math.round(bl * a + B * (1 - a))})`;
}
const lab = (t, c) => `<span style="font:400 11px/14px N;color:${c.mute};white-space:nowrap;font-variant-numeric:tabular-nums">${t}</span>`;
const bar = (x, w, top, h, color) => `<div style="position:absolute;left:${x}px;width:${w}px;top:${top}px;height:${h}px;border-radius:${Math.min(4, w / 2)}px ${Math.min(4, w / 2)}px 0 0;background:${color}"></div>`;

function hoyCard(c, style) {
  const S = STYLES[style];
  const max = Math.max(1, ...HOURS.map((_, i) => Math.max(todayAt(i), D.usual[i])));
  const { top, ticks } = niceTicks(max);
  const yw = Math.ceil(Math.max(...ticks.map((t) => n(t).length)) * 6.4) + 8;
  const W = 337 - yw, H = 112, slot = W / HOURS.length, bw = Math.min(24, Math.round(slot * 0.58));
  const y = (v) => H - (v / top) * H;
  let plot = ticks.map((t) => `<div style="position:absolute;left:0;width:${W}px;top:${Math.min(y(t), H - 0.5)}px;height:.5px;background:${c.border}"></div><div style="position:absolute;left:${W + 8}px;top:${y(t) - 7}px">${lab(n(t), c)}</div>`).join('');
  const tone = S.tone(c);
  // Un día normal detrás: «band», la barra ancha y clara con la de hoy angosta adentro (gráfica de
  // bala); «behind», del mismo ancho, como las horas de Google Maps.
  const inner = S.usual === 'band' ? Math.round(bw * 0.5) : bw;
  HOURS.forEach((h, i) => {
    const cx = (i + 0.5) * slot;
    if (S.ghost) plot += bar(cx - bw / 2, bw, y(D.usual[i]), H - y(D.usual[i]), S.ghost(c));
    const v = todayAt(i);
    if (v) plot += bar(cx - inner / 2, inner, y(v), Math.max(2, H - y(v)), h === D.now ? c.accent : tone);
  });
  if (S.usual === 'line') {
    const lineColor = opaque(c.mute, c.surface);
    const pts = D.usual.map((u, i) => [(i + 0.5) * slot, y(u)]);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], c.surface, 5);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], lineColor, 2);
  }
  const axis = HOURS.map((h, i) => (h % 3 === 0 ? `<div style="position:absolute;left:${(i + 0.5) * slot - 30}px;width:60px;text-align:center">${lab(`${h}:00`, c)}</div>` : '')).join('');
  const usualSwatch = S.usual === 'line' ? `<i style="width:14px;height:2px;border-radius:1px;background:${opaque(c.mute, c.surface)}"></i>` : `<i style="width:10px;height:10px;border-radius:2px;background:${S.ghost(c)}"></i>`;
  const items = [[`<i style="width:10px;height:10px;border-radius:2px;background:${tone}"></i>`, 'Hoy'], [`<i style="width:10px;height:10px;border-radius:2px;background:${c.accent}"></i>`, 'Ahora'], [usualSwatch, `Un ${D.day} normal`]];
  const legend = `<div style="display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px">${items.map(([sw, t]) => `<div style="display:flex;align-items:center;gap:6px">${sw}<span style="font:400 13px/18px N;color:${c.sec}">${t}</span></div>`).join('')}</div>`;
  const head = two(c, `Los ${D.day}, tu hora pico es de ${b(span(13))}`, `Un ${D.day} normal, ${people(58)}`);
  const body = `<div style="padding:12px">${head}<div style="position:relative;height:${H}px;margin-top:16px">${plot}</div><div style="position:relative;height:14px;margin-top:8px">${axis}</div>${legend}</div>`;
  return `<div style="font:700 13px/18px N;color:${c.sec};margin:0 0 8px 12px">A qué hora te abren</div><div style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;overflow:hidden">${body}</div>`;
}

// «Qué tan lleno» (BusyChart): lo de costumbre en el tono de la opción; ahora, en acento.
const BUSY = [15, 25, 40, 70, 100, 90, 55, 30, 20, 10];
function busyCard(c, style) {
  const S = STYLES[style];
  const tone = S.busy ? S.busy(c) : S.tone(c);
  const head = two(c, `Con lugar antes de las ${b('13:00')}`, 'Se llena de 13:00 a&nbsp;15:00');
  const W = 337, H = 72, slot = W / HOURS.length, bw = Math.min(24, Math.round(slot * 0.58));
  let plot = `<div style="position:absolute;left:0;width:${W}px;top:${H - 0.5}px;height:.5px;background:${c.border}"></div>`;
  HOURS.forEach((h, i) => {
    const hh = Math.max(3, (BUSY[i] / 100) * H);
    plot += bar((i + 0.5) * slot - bw / 2, bw, H - hh, hh, h === D.now ? c.accent : tone);
  });
  const axis = HOURS.map((h, i) => (i > 0 && i < HOURS.length - 1 && h % 3 === 0 ? `<div style="position:absolute;left:${(i + 0.5) * slot - 30}px;width:60px;text-align:center">${lab(`${h}:00`, c)}</div>` : '')).join('');
  return `<div style="font:700 13px/18px N;color:${c.sec};margin:0 0 8px 12px">Qué tan lleno · en la ficha</div><div style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;padding:12px">${head}<div style="position:relative;height:${H}px;margin-top:16px">${plot}</div><div style="position:relative;height:14px;margin-top:8px">${axis}</div></div>`;
}

const css = `@font-face{font-family:N;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Regular.otf')})}@font-face{font-family:N;font-weight:600 900;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Semibold.otf')})}
*{box-sizing:border-box;margin:0}body{font-family:N;background:#d9d9d4;padding:32px;width:max-content}i{display:inline-block;flex:none}
.grid{display:grid;gap:20px 24px;align-items:start;grid-template-columns:200px repeat(4,393px)}.rowcap{font:700 16px/21px N;color:#111;padding-top:30px}.rowcap span{display:block;font:400 13px/18px N;color:#55554f;margin-top:4px}
.colcap{font:700 15px/20px N;color:#111;padding:0 4px}.colcap span{display:block;font:400 13px/18px N;color:#55554f;margin-top:4px}.cell{width:393px;border-radius:28px;padding:20px 16px 24px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.top{font:700 22px/28px N;color:#111;margin-bottom:6px}.topsub{font:400 15px/20px N;color:#55554f;margin-bottom:24px;max-width:1500px}`;
const script = `<script>document.fonts.ready.then(()=>{document.body.dataset.size=Math.ceil(document.body.scrollWidth)+'x'+Math.ceil(document.body.scrollHeight)})</script>`;
const cols = [
  ['Como está', 'Barras en tinta y un día normal en línea gris con orilla blanca para que se vea sobre las barras.'],
  ['A · Grafito y banda', 'Hoy en grafito, angosto, adentro de la banda clara de un día normal (gráfica de bala). Sin línea ni orilla.'],
  ['B · Grafito, como Google', 'Un día normal en barras claras del mismo ancho y hoy encima, como «Horarios concurridos» de Google Maps.'],
  ['C · Pizarra y banda', 'Como A, en un azul pizarra: el contrario del naranja, así «ahora» resalta más. Un tono nuevo, solo en gráficas.'],
];
const rows = [['Claro', 'A qué hora te abren', LIGHT, hoyCard], ['Claro', 'Qué tan lleno', LIGHT, busyCard], ['Oscuro', 'A qué hora te abren', DARK, hoyCard], ['Oscuro', 'Qué tan lleno', DARK, busyCard]];
const keys = ['hoy', 'A', 'B', 'C'];
let grid = `<div></div>` + cols.map(([t, d]) => `<div class="colcap">${t}<span>${nw(d)}</span></div>`).join('');
for (const [mode, what, c, card] of rows) grid += `<div class="rowcap">${mode}<span>${what}</span></div>` + keys.map((k) => `<div class="cell" style="background:${c.bg}">${card(c, k)}</div>`).join('');
writeFileSync(`${OUT}/estilo.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="top">Las gráficas, más limpias</div><div class="topsub">${nw('El mismo martes a las 12:52 en las cuatro. Todas pasan 3:1 y se distinguen con daltonismo (validador de gráficas); el naranja sigue siendo solo «ahora». «Qué tan lleno» usa el tono de la opción para lo de costumbre.')}</div><div class="grid">${grid}</div>${script}</body></html>`);
console.log('ok');
