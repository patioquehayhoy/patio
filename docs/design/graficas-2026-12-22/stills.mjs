// Stills (22 dic 2026): el eje de «A qué hora te abren» cuando son pocas personas, y «Qué tan
// lleno» junto a ella, como está y con los mismos fundamentos.
// Uso: node docs/design/graficas-2026-12-22/stills.mjs <carpeta de salida>
// La gráfica de Hoy es copia de components/hour-chart.tsx (titular B ya construido, en su caja de
// app/hoy.tsx); «Qué tan lleno» es copia de la ficha (app/patio/[id].tsx, `busy*`). Todo con cajas,
// como en React Native. La letra: Neue Montreal (normal y seminegrita) y la marca, Monument.
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const OUT = process.argv[2] ?? '.';
const b64 = (p) => readFileSync(ROOT + p).toString('base64');

const LIGHT = { bg: '#F8F8F5', surface: '#FFFFFF', text: '#111214', sec: '#4A4A47', mute: '#8A8A85', accent: '#F2612F', line: 'rgba(0,0,0,0.12)', border: 'rgba(17,18,20,0.08)', fill: 'rgba(118,118,128,0.12)' };
const DARK = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.10)', fill: 'rgba(118,118,128,0.24)' };

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const cut = (arr, now, min) => arr.map((v, i) => (HOURS[i] < now ? v : HOURS[i] === now ? Math.round((v * min) / 60) : 0));
const moment = (today, usual, now, min, day) => ({ today: cut(today, now, min), usual, now, day });
const M = {
  // Recién llegado: 2 personas en su mejor hora, sin un día normal todavía.
  dos: moment([0, 1, 0, 2, 1, 1, 1, 0, 0, 0], null, 15, 10, 'lunes'),
  // Primeras semanas: 6 en su mejor hora, con un día normal de 5.
  seis: moment([1, 3, 2, 6, 4, 2, 1, 0, 0, 0], [1, 2, 2, 4, 5, 3, 2, 1, 1, 1], 14, 20, 'martes'),
  // Algunas: 14 en su mejor hora.
  catorce: moment([3, 5, 7, 11, 14, 9, 6, 0, 0, 0], [2, 4, 6, 9, 12, 10, 6, 4, 3, 2], 15, 30, 'jueves'),
  // El negocio de ejemplo (lib/business-demo.ts), un martes a las 12:52.
  ejemplo: moment([14, 22, 33, 61, 104, 76, 40, 22, 15, 6], [7, 11, 18, 36, 58, 47, 25, 14, 11, 4], 12, 52, 'martes'),
};

const n = (x) => Math.round(x).toLocaleString('es-MX');
const people = (x) => `${n(x)}&nbsp;${Math.round(x) === 1 ? 'persona' : 'personas'}`;
const span = (h) => `${h}:00&nbsp;a&nbsp;${h + 1}:00`;
const nw = (t) => t.replace(/ ([^ ]+)$/, '&nbsp;$1');
const b = (t) => `<span style="font-weight:600">${t}</span>`;
const todayAt = (d, i) => (HOURS[i] > d.now ? 0 : d.today[i]);
const argmax = (a) => a.reduce((best, v, i) => (v > a[best] ? i : best), 0);
const T = (k, size, line) => `font-size:${size * k}px;line-height:${line * k}px`;
// El titular B: frase normal con el dato en seminegrita y, debajo, el detalle en gris.
const two = (k, c, a, z) => `<div style="font-weight:400;${T(k, 16, 21)};color:${c.text}">${a}</div><div style="font-weight:400;${T(k, 13, 18)};color:${c.sec};margin-top:2px">${z || '&nbsp;'}</div>`;

// ── «A qué hora te abren» (lib/hour-chart.ts) ──
function headPeak(d) {
  const sofar = HOURS.map((_, i) => i).filter((i) => todayAt(d, i) > 0);
  const tp = sofar.length ? sofar.reduce((best, i) => (todayAt(d, i) > todayAt(d, best) ? i : best), sofar[0]) : null;
  if (d.usual) { const up = argmax(d.usual); if (d.now <= HOURS[up] || tp === null) return { i: up, today: false }; }
  return tp === null ? null : { i: tp, today: true };
}
function hoyHead(d, c, k) {
  const p = headPeak(d);
  const u = `un ${d.day} normal`;
  if (!p.today) return two(k, c, `Los ${d.day}, tu hora pico es de ${b(span(HOURS[p.i]))}`, `${u.charAt(0).toUpperCase() + u.slice(1)}, ${people(d.usual[p.i])}`);
  if (!d.usual) return two(k, c, `Tu hora pico de hoy, hasta ahora, es de ${b(span(HOURS[p.i]))}`, people(todayAt(d, p.i)));
  return two(k, c, `Hoy tu hora pico fue de ${b(span(HOURS[p.i]))}`, nw(`${people(todayAt(d, p.i))} · ${u}, ${n(d.usual[p.i])}`));
}

function niceTicks(max) {
  const target = Math.max(1, max) / 3, power = 10 ** Math.floor(Math.log10(target));
  const steps = (power >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10]).map((s) => s * power);
  const step = Math.max(1, steps.find((s) => s >= target) ?? steps[steps.length - 1]);
  const top = Math.max(step, Math.ceil(max / step) * step);
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}
// Las tres maneras de poner el eje con pocas personas.
const AXES = {
  actual: (max) => niceTicks(max),
  min10: (max) => (max < 10 ? { top: 10, ticks: [0, 5, 10] } : niceTicks(max)),
  sin: (max) => (max < 10 ? { top: niceTicks(max).top, ticks: [0], bare: true } : niceTicks(max)),
};

function seg(x1, y1, x2, y2, color, w) {
  const len = Math.hypot(x2 - x1, y2 - y1) + w, ang = Math.atan2(y2 - y1, x2 - x1);
  return `<div style="position:absolute;left:${(x1 + x2) / 2 - len / 2}px;top:${(y1 + y2) / 2 - w / 2}px;width:${len}px;height:${w}px;border-radius:${w / 2}px;background:${color};transform:rotate(${ang}rad)"></div>`;
}
function opaque(color, under) {
  const p = (v) => { const h = v.match(/^#([0-9a-f]{6})$/i); if (h) return [0, 2, 4].map((a) => parseInt(h[1].slice(a, a + 2), 16)).concat(1); const r = v.match(/\(([^)]+)\)/)[1].split(',').map(Number); return [r[0], r[1], r[2], r[3] ?? 1]; };
  const [r, g, bl, a] = p(color), [R, G2, B] = p(under);
  return `rgb(${Math.round(r * a + R * (1 - a))},${Math.round(g * a + G2 * (1 - a))},${Math.round(bl * a + B * (1 - a))})`;
}
const lab = (t, c, k) => `<span style="font:400 ${11 * k}px/${14 * k}px N;color:${c.mute};white-space:nowrap;font-variant-numeric:tabular-nums">${t}</span>`;

function hoyCard(d, c, k, axisName) {
  const axisK = Math.min(k, 1.5);
  const max = Math.max(1, ...HOURS.map((_, i) => Math.max(todayAt(d, i), d.usual?.[i] ?? 0)));
  const { top, ticks, bare } = AXES[axisName](max);
  const yw = bare ? 0 : Math.ceil(Math.max(...ticks.map((t) => n(t).length)) * 6.4 * axisK) + 8;
  const W = 337 - yw, H = 112, slot = W / HOURS.length, bw = Math.min(24, Math.round(slot * 0.58));
  const y = (v) => H - (v / top) * H;
  const lineColor = opaque(c.mute, c.surface);
  let plot = ticks.map((t) => `<div style="position:absolute;left:0;width:${W}px;top:${Math.min(y(t), H - 0.5)}px;height:.5px;background:${c.border}"></div>${bare ? '' : `<div style="position:absolute;left:${W + 8}px;top:${y(t) - 7 * axisK}px">${lab(n(t), c, axisK)}</div>`}`).join('');
  HOURS.forEach((h, i) => {
    const v = todayAt(d, i);
    if (v) plot += `<div style="position:absolute;left:${(i + 0.5) * slot - bw / 2}px;width:${bw}px;top:${y(v)}px;height:${Math.max(2, H - y(v))}px;border-radius:4px 4px 0 0;background:${h === d.now ? c.accent : c.text}"></div>`;
  });
  if (d.usual) {
    const pts = d.usual.map((u, i) => [(i + 0.5) * slot, y(u)]);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], c.surface, 5);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], lineColor, 2);
  }
  const axis = HOURS.map((h, i) => (h % 3 === 0 ? `<div style="position:absolute;left:${(i + 0.5) * slot - 30}px;width:60px;text-align:center">${lab(`${h}:00`, c, axisK)}</div>` : '')).join('');
  const past = HOURS.some((h, i) => h < d.now && todayAt(d, i) > 0), current = HOURS.includes(d.now) && todayAt(d, HOURS.indexOf(d.now)) > 0;
  const items = [...(past ? [['bar', c.text, 'Hoy']] : []), ...(current ? [['bar', c.accent, 'Ahora']] : []), ...(d.usual ? [['line', lineColor, `Un ${d.day} normal`]] : [])];
  const legend = `<div style="display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px">${items.map(([kind, color, t]) => `<div style="display:flex;align-items:center;gap:6px">${kind === 'bar' ? `<i style="width:10px;height:10px;border-radius:2px;background:${color}"></i>` : `<i style="width:14px;height:2px;border-radius:1px;background:${color}"></i>`}<span style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec}">${t}</span></div>`).join('')}</div>`;
  const inner = `<div style="padding:12px">${hoyHead(d, c, k)}<div style="position:relative;height:${H}px;margin-top:16px">${plot}</div><div style="position:relative;height:${14 * axisK}px;margin-top:8px">${axis}</div>${legend}</div>`;
  return `<div style="font:700 ${13 * k}px/${18 * k}px N;color:${c.sec};margin:0 0 8px 12px">A qué hora te abren</div><div style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;overflow:hidden">${inner}</div>`;
}

// ── «Qué tan lleno» (lib/busyness.ts y la ficha) ──
// Un martes de fonda: se llena de 13:00 a 15:00 (las horas con 3/4 de la más llena o más).
const BUSY = { hours: [15, 25, 40, 70, 100, 90, 55, 30, 20, 10], currentHour: 12, peak: { from: 13, to: 15 } };
const LIVE = { live: 'más lleno que de costumbre', liveLevel: 85 };
const label = (i) => i > 0 && i < HOURS.length - 1 && HOURS[i] % 3 === 0;

function busyActual(c, k, live) {
  const line = live
    ? `<span style="font-weight:600;color:${c.accent}">En vivo:</span> ${nw(live.live)}`
    : `Con lugar antes de las 13:00<span style="color:${c.sec}">&nbsp;· se llena de 13:00 a&nbsp;15:00</span>`;
  const bars = HOURS.map((h, i) => {
    const now = h === BUSY.currentHour;
    const usual = `<div style="width:100%;height:${Math.max(4, BUSY.hours[i])}%;border-radius:4px 4px 0 0;background:${now && !live ? c.accent : c.fill}"></div>`;
    const over = now && live ? `<div style="position:absolute;left:0;bottom:0;width:100%;height:${live.liveLevel}%;border-radius:4px 4px 0 0;background:${c.accent}"></div>` : '';
    return `<div style="flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;position:relative">${usual}${over}</div>`;
  }).join('');
  const axis = HOURS.map((h, i) => `<div style="flex:1;display:flex;justify-content:center;position:relative">${label(i) ? `<div style="position:absolute;width:48px;text-align:center">${lab(`${h}:00`, c, 1)}</div>` : ''}</div>`).join('');
  return `<div style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;padding:12px"><div style="font:400 ${15 * k}px/${20 * k}px N;color:${c.text}">${line}</div><div style="height:72px;margin-top:12px;display:flex;align-items:flex-end;gap:4px">${bars}</div><div style="height:1px;background:${c.line}"></div><div style="height:14px;margin-top:6px;display:flex;gap:4px">${axis}</div></div>`;
}

// Con los mismos fundamentos: el titular B (todos sus casos encimados, así nada se mueve), las
// barras del ancho de las de Hoy, la línea de base de un filo, la raya del dedo y las horas igual.
function busyHomo(c, k, live, finger) {
  const detail = 'Se llena de 13:00 a&nbsp;15:00';
  const states = [
    two(k, c, `Con lugar antes de las ${b('13:00')}`, detail),
    two(k, c, `<span style="font-weight:600;color:${c.accent}">En vivo:</span> ${nw(LIVE.live)}`, detail),
    ...HOURS.map((h, i) => two(k, c, BUSY.hours[i] >= 75 ? `De ${span(h)} suele estar ${b('lleno')}` : `De ${span(h)} suele haber ${b('lugar')}`, detail)),
  ];
  const show = finger !== null ? 2 + HOURS.indexOf(finger) : live ? 1 : 0;
  const head = `<div style="display:grid">${states.map((s, i) => `<div style="grid-area:1/1;visibility:${i === show ? 'visible' : 'hidden'}">${s}</div>`).join('')}</div>`;
  const W = 337, H = 72, slot = W / HOURS.length, bw = Math.min(24, Math.round(slot * 0.58));
  let plot = `<div style="position:absolute;left:0;width:${W}px;top:${H - 0.5}px;height:.5px;background:${c.border}"></div>`;
  if (finger !== null) plot += `<div style="position:absolute;left:${(HOURS.indexOf(finger) + 0.5) * slot - 0.5}px;top:0;width:1px;height:${H}px;background:${c.mute}"></div>`;
  HOURS.forEach((h, i) => {
    const now = h === BUSY.currentHour;
    const x = (i + 0.5) * slot - bw / 2;
    const hh = (lvl) => Math.max(3, (lvl / 100) * H);
    plot += `<div style="position:absolute;left:${x}px;width:${bw}px;top:${H - hh(BUSY.hours[i])}px;height:${hh(BUSY.hours[i])}px;border-radius:4px 4px 0 0;background:${now && !live ? c.accent : c.fill}"></div>`;
    if (now && live) plot += `<div style="position:absolute;left:${x}px;width:${bw}px;top:${H - hh(live.liveLevel)}px;height:${hh(live.liveLevel)}px;border-radius:4px 4px 0 0;background:${c.accent}"></div>`;
  });
  const axis = HOURS.map((h, i) => (label(i) ? `<div style="position:absolute;left:${(i + 0.5) * slot - 30}px;width:60px;text-align:center">${lab(`${h}:00`, c, 1)}</div>` : '')).join('');
  return `<div style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;padding:12px">${head}<div style="position:relative;height:${H}px;margin-top:16px">${plot}</div><div style="position:relative;height:14px;margin-top:8px">${axis}</div></div>`;
}

const css = `@font-face{font-family:M;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/Monument-Black.otf')})}@font-face{font-family:N;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Regular.otf')})}@font-face{font-family:N;font-weight:600 900;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Semibold.otf')})}
*{box-sizing:border-box;margin:0}body{font-family:N;background:#d9d9d4;padding:32px;width:max-content;position:relative}i{display:inline-block;flex:none}
.grid{display:grid;gap:24px 24px;align-items:start;position:relative}.rowcap{width:250px;font:400 14px/19px N;color:#55554f;padding-top:26px}.rowcap b{display:block;font:700 17px/22px N;color:#111;margin-bottom:4px}.rowcap p{margin-top:8px}
.colcap{font:700 15px/20px N;color:#111;padding:0 0 0 4px}.cell{position:relative;width:393px;border-radius:28px;padding:20px 16px 24px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.note{font:400 13px/18px N;margin:10px 4px 0}
.top{font:700 22px/28px N;color:#111;margin-bottom:6px}.topsub{font:400 15px/20px N;color:#55554f;margin-bottom:24px;max-width:1500px}`;
const script = `<script>document.fonts.ready.then(()=>{document.body.dataset.size=Math.ceil(document.body.scrollWidth)+'x'+Math.ceil(document.body.scrollHeight)})</script>`;

function sheet(file, title, sub, rows, cols) {
  const head = `<div class="colcap"></div>` + cols.map((cap) => `<div class="colcap">${cap}</div>`).join('');
  const body = rows.map(([name, why, cells]) => `<div class="rowcap"><b>${name}</b>${why.map((p) => `<p>${nw(p)}</p>`).join('')}</div>` + cells.map(([html, c, note]) => `<div class="cell" style="background:${c.bg}">${html}${note ? `<div class="note" style="color:${c.sec}">${nw(note)}</div>` : ''}</div>`).join('')).join('');
  writeFileSync(`${OUT}/${file}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="top">${title}</div><div class="topsub">${nw(sub)}</div><div class="grid" style="grid-template-columns:250px repeat(${cols.length},393px)">${head}${body}</div>${script}</body></html>`);
}

const CASES = [M.dos, M.seis, M.catorce, M.ejemplo];
const axisRow = (axisName) => CASES.map((d) => [hoyCard(d, DARK, 1, axisName), DARK]);
sheet('eje', 'El eje de la gráfica cuando son pocas personas', 'Oscuro, como tu iPhone, sin tocar. Arriba de 10 personas en la mejor hora las tres son iguales; solo cambia el negocio que empieza.', [
  ['Como está', ['El eje se ajusta a los datos, como el de Pasos en Salud (Apple: «the largest number… is close to the top»): 0 · 1 · 2.', 'Las barras llenan la gráfica, pero los números chicos se ven en la orilla.'], axisRow('actual')],
  ['A · Desde 10 (tu idea)', ['Con menos de 10, el eje llega a 10: 0\u00a0·\u00a05\u00a0·\u00a010.', 'Las barras quedan bajitas y sobra gráfica: lo chico se nota más.'], axisRow('min10')],
  ['B · Sin números mientras son pocas', ['Con menos de 10 en la mejor hora, sin números ni guías: solo la línea de base, y las barras llenan la gráfica.', 'Recomendada. Cuántas lo dice el titular y el dedo hora por hora (Apple: con una gráfica que se toca, menos guías). Desde 10, como está.'], axisRow('sin')],
], ['Recién llegado · 2 en su mejor hora', 'Primeras semanas · 6', 'Algunas · 14', 'Con movimiento (el de ejemplo) · 104']);

const hoy = [hoyCard(M.ejemplo, DARK, 1, 'actual'), DARK];
sheet('homologar', '«Qué tan lleno» junto a «A qué hora te abren»', 'Oscuro. La de Hoy queda como está; «Qué tan lleno» (la ficha, sin título) como está y con los mismos fundamentos. Mismo martes de fonda a las 12:52.', [
  ['Como está', ['Ya comparten: esquinas de 4, el naranja para ahora, las horas cada 3 en 11 gris y la línea de base.', 'Difieren: el titular (un renglón, sin dato en seminegrita), las barras anchas y pegadas, y que no responde al dedo.'], [hoy, [busyActual(DARK, 1, null), DARK], [busyActual(DARK, 1, LIVE), DARK], [busyActual(DARK, 1, null), DARK, 'Hoy no responde al dedo.']]],
  ['Con los mismos fundamentos', ['La misma pieza: el titular en dos renglones (el dato en seminegrita y el detalle en gris), barras del ancho de las de Hoy, la raya del dedo con su golpecito y VoiceOver por hora.', 'Recomendada. Sigue sin números (es relativo, como Google) y en gris, porque es lo de costumbre; el naranja es ahora o en vivo. En la ficha sigue de 72 de alto.'], [hoy, [busyHomo(DARK, 1, null, null), DARK], [busyHomo(DARK, 1, LIVE, null), DARK], [busyHomo(DARK, 1, null, 14), DARK]]],
], ['A qué hora te abren · Hoy', 'Qué tan lleno · sin dato en vivo', 'Qué tan lleno · en vivo', 'Qué tan lleno · el dedo en 14:00']);
console.log('ok');
