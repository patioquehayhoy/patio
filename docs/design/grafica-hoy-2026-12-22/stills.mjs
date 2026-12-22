// Stills de la gráfica «A qué hora te abren» (Hoy del negocio), 22 dic 2026.
// Uso: node docs/design/grafica-hoy-2026-12-22/stills.mjs <carpeta de salida>
// Todo se dibuja con cajas (sin SVG), igual que se haría en React Native.
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const OUT = process.argv[2] ?? '.';
const b64 = (p) => readFileSync(ROOT + p).toString('base64');
const G = JSON.parse(readFileSync(ROOT + 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'));

const LIGHT = { bg: '#F8F8F5', surface: '#FFFFFF', text: '#111214', sec: '#4A4A47', mute: '#8A8A85', accent: '#F2612F', line: 'rgba(0,0,0,0.12)', border: 'rgba(17,18,20,0.08)', iconBg: 'rgba(17,18,20,0.04)' };
const DARK = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.10)', iconBg: 'rgba(255,255,255,0.06)' };

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const n = (x) => Math.round(x).toLocaleString('es-MX');
const cut = (arr, now, min) => arr.map((v, i) => (HOURS[i] < now ? v : HOURS[i] === now ? Math.round((v * min) / 60) : 0));
const USUAL = [7, 11, 18, 36, 58, 47, 25, 14, 11, 4];
const TODAY = [14, 22, 33, 61, 104, 76, 40, 22, 15, 6];
const BIG_U = [300, 560, 1100, 2200, 3300, 2800, 1600, 700, 450, 300];
const BIG_T = [310, 520, 980, 2010, 3120, 2650, 1440, 760, 420, 250];
const NEW_T = [1, 3, 2, 6, 4, 2, 1, 0, 0, 0];
const C = {
  manana: { title: 'Mañana · 10:17', now: 10, min: 17, today: cut(TODAY, 10, 17), usual: USUAL, day: 'martes', peak: 'Los domingos de 13:00 a 14:00' },
  mediodia: { title: 'A mediodía · 13:40', now: 13, min: 40, today: cut(TODAY, 13, 40), usual: USUAL, day: 'martes', peak: 'Los domingos de 13:00 a 14:00' },
  cerrar: { title: 'Al cerrar · 19:30', now: 19, min: 30, today: TODAY, usual: USUAL, day: 'martes', peak: 'Los domingos de 13:00 a 14:00' },
  nuevo: { title: 'Negocio nuevo · 13:40 (sin «un martes normal»)', now: 13, min: 40, today: cut(NEW_T, 13, 40), usual: null, day: 'martes', peak: null },
  nadie: { title: 'Nadie todavía · 9:20', now: 9, min: 20, today: cut(TODAY, 9, 0), usual: USUAL, day: 'martes', peak: 'Los domingos de 13:00 a 14:00' },
  miles: { title: 'Miles de personas · 14:25', now: 14, min: 25, today: cut(BIG_T, 14, 25), usual: BIG_U, day: 'miércoles', peak: 'Los miércoles de 13:00 a 14:00' },
};

const ic = (name, size, color, extra = '') => `<span class="ic" style="font-size:${size}px;color:${color};${extra}">&#${G[name]};</span>`;
const sum = (a) => a.reduce((s, v) => s + v, 0);
const usualByNow = (d) => sum(d.usual.map((v, i) => (HOURS[i] < d.now ? v : HOURS[i] === d.now ? (v * d.min) / 60 : 0)));
const argmax = (a) => a.reduce((b, v, i) => (v > a[b] ? i : b), 0);
const range = (h) => `${h}:00&nbsp;a&nbsp;${h + 1}:00`;
const nw = (t) => t.replace(/ (\S+)$/, '&nbsp;$1');

// Segmento de línea con una caja girada (como se haría en React Native).
function seg(x1, y1, x2, y2, color, w) {
  // Cada tramo se alarga medio grosor por lado: las puntas redondas se enciman y la unión queda redonda.
  const len = Math.hypot(x2 - x1, y2 - y1) + w, ang = Math.atan2(y2 - y1, x2 - x1);
  return `<div style="position:absolute;left:${(x1 + x2) / 2 - len / 2}px;top:${(y1 + y2) / 2 - w / 2}px;width:${len}px;height:${w}px;border-radius:${w / 2}px;background:${color};transform:rotate(${ang}rad)"></div>`;
}
function niceTicks(max) {
  const raw = max / 3, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  const step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  const top = Math.ceil(max / step) * step;
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}
const legend = (items, c, k) => `<div style="display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:${12}px">${items.map(([kind, color, label]) => `<div style="display:flex;align-items:center;gap:6px">${kind === 'bar' ? `<i style="width:10px;height:10px;border-radius:2px;background:${color}"></i>` : `<i style="width:14px;height:2px;border-radius:1px;background:${color}"></i>`}<span style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec}">${label}</span></div>`).join('')}</div>`;
const peakRow = (d, c, k) => (d.peak ? `<div class="row">${tile('time-outline', c, k)}<div style="flex:1;margin-left:12px"><div style="font:700 ${16 * k}px/${21 * k}px N;color:${c.text}">Cuándo hay más interés</div><div style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec};margin-top:2px">${d.peak}</div></div></div>` : '');
const tile = (icon, c, k) => `<div style="width:${44 * k}px;height:${44 * k}px;border-radius:${11 * k}px;background:${c.iconBg};display:flex;align-items:center;justify-content:center;flex:none">${ic(icon, 22 * k, c.sec)}</div>`;
const label = (t, c, k) => `<div style="font:700 ${13 * k}px/${18 * k}px N;color:${c.sec};margin:0 0 8px 12px">${t}</div>`;
const group = (inner, c) => `<div style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;overflow:hidden">${inner}</div>`;

// ── Como está hoy (copia de HourChart en app/hoy.tsx) ──
function actual(d, c, k) {
  const W = 337, H = 96, gap = 4, colW = (W - gap * (HOURS.length - 1)) / HOURS.length;
  const top = Math.max(1, ...HOURS.map((_, i) => Math.max(d.today[i], d.usual?.[i] ?? 0))) * 1.1;
  let plot = [0.5, 1].map((f) => `<div style="position:absolute;left:0;right:0;bottom:${f * 90}%;height:.5px;background:${c.border}"></div>`).join('') + `<div style="position:absolute;left:0;right:0;bottom:0;height:.5px;background:${c.border}"></div>`;
  HOURS.forEach((h, i) => {
    const x = i * (colW + gap), v = h > d.now ? 0 : d.today[i], u = d.usual?.[i] ?? 0;
    if (v) plot += `<div style="position:absolute;left:${x}px;width:${colW}px;bottom:0;height:${(v / top) * H}px;border-radius:3px;background:${h === d.now ? c.accent : c.text}"></div>`;
    if (d.usual && u > 0) plot += `<div style="position:absolute;left:${x}px;width:${colW}px;bottom:${(u / top) * H}px;height:2px;border-radius:1px;background:${c.sec}"></div>`;
  });
  const axis = HOURS.map((h, i) => (h % 3 === 0 && i > 0 && i < HOURS.length - 1 ? `<div style="position:absolute;left:${(i + 0.5) * (W / HOURS.length) - 24}px;width:48px;text-align:center;font:400 11px/14px N;color:${c.mute}">${h}:00</div>` : '')).join('');
  const inner = `<div style="padding:12px"><div style="position:relative;height:${H}px">${plot}</div><div style="position:relative;height:14px;margin-top:6px">${axis}</div>${legend([['bar', c.text, 'Hoy'], ...(d.usual ? [['line', c.sec, `Un ${d.day} normal`]] : [])], c, k)}</div>${peakRow(d, c, k)}`;
  return label('A qué hora te abren', c, k) + group(inner, c);
}

// ── A · La forma del día: titular, barras de hoy y la línea de un día normal ──
function headlineA(d) {
  const ti = argmax(d.today);
  if (!d.usual) return d.today[ti] ? [`Tu hora pico de hoy, hasta ahora: de ${range(HOURS[ti])}`, `${n(d.today[ti])} personas`] : null;
  const ui = argmax(d.usual);
  if (d.now <= HOURS[ui]) return [`Los ${d.day === 'miércoles' ? 'miércoles' : 'martes'}, tu hora pico es de ${range(HOURS[ui])}`, null];
  return [`Hoy tu hora pico fue de ${range(HOURS[ti])}`, nw(`${n(d.today[ti])} personas · un ${d.day} normal, ${n(d.usual[ti])}`)];
}
function optA(d, c, k) {
  const head = headlineA(d);
  const lab = (t) => `<span style="font:400 ${11 * k}px/${14 * k}px N;color:${c.mute};white-space:nowrap">${t}</span>`;
  const max = Math.max(1, ...d.today, ...(d.usual ?? []));
  const { top, ticks } = niceTicks(max);
  const yw = Math.ceil(Math.max(...ticks.map((t) => n(t).length)) * 6.4 * k) + 8;
  const W = 337 - yw, H = 112, slot = W / HOURS.length, bw = Math.min(24, slot * 0.58);
  const y = (v) => H - (v / top) * H;
  let plot = ticks.map((t) => `<div style="position:absolute;left:0;width:${W}px;top:${y(t)}px;height:.5px;background:${c.border}"></div><div style="position:absolute;left:${W + 8}px;top:${y(t) - 7 * k}px">${lab(n(t))}</div>`).join('');
  HOURS.forEach((h, i) => {
    const v = h > d.now ? 0 : d.today[i];
    if (v) plot += `<div style="position:absolute;left:${i * slot + (slot - bw) / 2}px;width:${bw}px;top:${y(v)}px;height:${H - y(v)}px;border-radius:4px 4px 0 0;background:${h === d.now ? c.accent : c.text}"></div>`;
  });
  if (d.usual) {
    const pts = d.usual.map((u, i) => [(i + 0.5) * slot, y(u)]);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], c.surface, 5);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], c.mute, 2);
  }
  const axis = HOURS.map((h, i) => (h % 3 === 0 ? `<div style="position:absolute;left:${(i + 0.5) * slot - 30}px;width:60px;text-align:center">${lab(`${h}:00`)}</div>` : '')).join('');
  const past = HOURS.some((h, i) => h < d.now && d.today[i] > 0), current = HOURS.includes(d.now) && d.today[HOURS.indexOf(d.now)] > 0;
  const items = [...(past ? [['bar', c.text, 'Hoy']] : []), ...(current ? [['bar', c.accent, 'Ahora']] : []), ...(d.usual ? [['line', c.mute, `Un ${d.day} normal`]] : [])];
  const title = head ? `<div style="font:700 ${16 * k}px/${21 * k}px N;color:${c.text}">${head[0]}</div>${head[1] ? `<div style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec};margin-top:2px">${head[1]}</div>` : ''}` : '';
  const inner = `<div style="padding:12px">${title}<div style="position:relative;height:${H}px;margin-top:16px">${plot}</div><div style="position:relative;height:${14 * k}px;margin-top:8px">${axis}</div>${legend(items, c, k)}</div>${peakRow(d, c, k)}`;
  return label('A qué hora te abren', c, k) + group(inner, c);
}

// ── B · Cómo va el día: lo que llevas contra un día normal a esta hora, bajo el número grande ──
function optB(d, c, k) {
  const total = sum(d.today);
  const cmp = d.usual ? (() => { const diff = Math.round(total - usualByNow(d)); return diff === 0 ? `Igual que un ${d.day} normal a esta hora` : `${n(Math.abs(diff))} ${diff > 0 ? 'más' : 'menos'} que un ${d.day} normal a esta hora`; })() : null;
  const up = d.usual && total >= usualByNow(d);
  const hero = `<div style="padding:4px 12px 0"><div style="font:700 ${13 * k}px/${18 * k}px N;color:${c.sec}">${d.day === 'miércoles' ? 'Miércoles 23 de diciembre' : 'Martes 22 de diciembre'}</div><div style="display:flex;align-items:baseline;gap:8px;margin-top:2px"><span style="font:${32 * k}px/${39 * k}px M;color:${c.text}">${n(total)}</span><span style="font:600 ${17 * k}px/${22 * k}px N;color:${c.sec}">personas</span></div><div style="font:400 ${16 * k}px/${21 * k}px N;color:${c.text}">abrieron tu ficha hoy</div>${cmp ? `<div style="display:flex;align-items:center;gap:4px;margin-top:2px">${ic(up ? 'arrow-up' : 'arrow-down', 14, up ? c.accent : c.sec)}<span style="font:400 ${15 * k}px/${20 * k}px N;color:${c.sec}">${nw(cmp)}</span></div>` : `<div style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec};margin-top:2px">Cuando lleves una semana, aquí verás cómo vas contra un día&nbsp;normal.</div>`}</div>`;
  const lab = (t) => `<span style="font:400 ${11 * k}px/${14 * k}px N;color:${c.mute};white-space:nowrap">${t}</span>`;
  const cumT = [0], cumU = [0];
  d.today.forEach((v) => cumT.push(cumT[cumT.length - 1] + v));
  (d.usual ?? []).forEach((v) => cumU.push(cumU[cumU.length - 1] + v));
  const max = Math.max(1, total, d.usual ? sum(d.usual) : 0);
  const { top, ticks } = niceTicks(max);
  const yw = Math.ceil(Math.max(...ticks.map((t) => n(t).length)) * 6.4 * k) + 8;
  const W = 345 - yw - 6, H = 112, x = (t) => ((t - 9) / 10) * W, y = (v) => H - (v / top) * H;
  let plot = ticks.map((t) => `<div style="position:absolute;left:0;width:${W}px;top:${y(t)}px;height:.5px;background:${c.border}"></div><div style="position:absolute;left:${W + 14}px;top:${y(t) - 7 * k}px">${lab(n(t))}</div>`).join('');
  if (d.usual) for (let i = 1; i < cumU.length; i++) plot += seg(x(8 + i), y(cumU[i - 1]), x(9 + i), y(cumU[i]), c.mute, 2);
  const nowT = Math.min(19, d.now + d.min / 60);
  const pts = [[x(9), y(0)]];
  for (let h = 10; h <= Math.floor(nowT); h++) pts.push([x(h), y(cumT[h - 9])]);
  if (nowT < 19 && nowT > Math.floor(nowT)) pts.push([x(nowT), y(total)]);
  for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], c.text, 2);
  const [ex, ey] = pts[pts.length - 1];
  plot += `<div style="position:absolute;left:${ex - 6}px;top:${ey - 6}px;width:12px;height:12px;border-radius:6px;background:${c.bg}"></div><div style="position:absolute;left:${ex - 4}px;top:${ey - 4}px;width:8px;height:8px;border-radius:4px;background:${c.accent}"></div>`;
  const axis = [9, 12, 15, 18].map((h) => `<div style="position:absolute;left:${x(h) - 30}px;width:60px;text-align:center">${lab(`${h}:00`)}</div>`).join('');
  const chart = `<div style="padding:0 12px;margin-top:16px"><div style="position:relative;height:${H}px">${plot}</div><div style="position:relative;height:${14 * k}px;margin-top:8px">${axis}</div>${d.usual ? legend([['line', c.text, 'Hoy'], ['line', c.mute, `Un ${d.day} normal`]], c, k) : ''}</div>`;
  const rest = d.peak ? `<div style="margin-top:24px">${label('A qué hora te abren', c, k)}${group(peakRow(d, c, k), c)}</div>` : '';
  return hero + chart + rest;
}

// ── C · Sin gráfica: lo mismo en filas ──
function optC(d, c, k) {
  const row = (icon, main, detail) => `<div class="row" style="align-items:flex-start">${tile(icon, c, k)}<div style="flex:1;margin-left:12px"><div style="font:400 ${16 * k}px/${21 * k}px N;color:${c.text}">${main}</div>${detail ? `<div style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec};margin-top:2px">${detail}</div>` : ''}</div></div>`;
  const rows = [];
  const ni = HOURS.indexOf(d.now);
  const ui = d.usual ? argmax(d.usual) : -1, ti = argmax(d.today);
  if (ni >= 0) {
    const v = d.today[ni];
    rows.push(row('pulse-outline', v ? `<b>${n(v)} ${v === 1 ? 'persona' : 'personas'}</b> desde las&nbsp;${d.now}:00` : `Todavía nadie desde las&nbsp;${d.now}:00`, d.usual ? nw(`${ni === ui ? 'Es tu hora pico: un' : 'Un'} ${d.day} normal, ${n(d.usual[ni])} en toda la hora`) : null));
  }
  if (d.usual && d.now < HOURS[ui]) rows.push(row('trending-up-outline', `Tu hora pico de los ${d.day === 'miércoles' ? 'miércoles' : 'martes'}: <b>${range(HOURS[ui])}</b>`, nw(`Un ${d.day} normal, ${n(d.usual[ui])} personas`)));
  else if (d.usual && d.now > HOURS[ui]) rows.push(row('trending-up-outline', `Tu hora pico de hoy: <b>${range(HOURS[ti])}</b>`, nw(`${n(d.today[ti])} personas · un ${d.day} normal, ${n(d.usual[ti])}`)));
  else if (!d.usual && d.today[ti]) rows.push(row('trending-up-outline', `Tu hora pico de hoy, hasta ahora: <b>${range(HOURS[ti])}</b>`, `${n(d.today[ti])} personas`));
  return label('A qué hora te abren', c, k) + group(rows.join('') + peakRow(d, c, k), c);
}

const css = `@font-face{font-family:M;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/Monument-Black.otf')})}@font-face{font-family:N;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Regular.otf')})}@font-face{font-family:N;font-weight:600 900;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Semibold.otf')})}@font-face{font-family:I;src:url(data:font/ttf;base64,${b64('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf')})}
*{box-sizing:border-box;margin:0}body{font-family:N;background:#d9d9d4;padding:32px;width:max-content}b{font-weight:700}i{display:inline-block;flex:none}
.ic{font-family:I;line-height:1;display:inline-block;font-style:normal}.row{display:flex;align-items:center;padding:12px}
.grid{display:grid;gap:20px 24px;align-items:start}.rowcap{width:250px;font:400 14px/19px N;color:#55554f;padding-top:30px}.rowcap b{display:block;font:700 17px/22px N;color:#111;margin-bottom:4px}
.colcap{font:700 15px/20px N;color:#111;padding:0 0 0 4px}.cell{width:393px;border-radius:28px;padding:20px 16px 24px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.top{font:700 22px/28px N;color:#111;margin-bottom:6px}.topsub{font:400 15px/20px N;color:#55554f;margin-bottom:24px;max-width:1500px}`;

const ROWS = [
  ['Como está', 'Con los mismos datos que las otras. Rayas sueltas, guías sin números, el naranja sin explicar y sin titular.', actual],
  ['A · La forma del día', 'Titular arriba (como Clima). Barras de hoy, la hora actual en naranja y en la leyenda, y un día normal como línea. Guías con números a la derecha y horas a los lados. Deslizar el dedo cambia el titular a esa hora (como Bolsa).', optA],
  ['B · Cómo va el día', 'La gráfica pasa arriba, bajo el número grande: lo que llevas contra un día normal a esta hora. Abajo, «A qué hora te abren» queda solo con «Cuándo hay más interés».', optB],
  ['C · Sin gráfica', 'Apple: «no todo dato necesita gráfica». Lo mismo en filas: ahora, tu hora pico y el mejor día de la semana.', optC],
];
function sheet(file, title, sub, cols) {
  const head = `<div class="colcap"></div>` + cols.map(([d, , , cap]) => `<div class="colcap">${cap ?? d.title}</div>`).join('');
  const body = ROWS.map(([name, why, fn]) => `<div class="rowcap"><b>${name}</b>${why}</div>` + cols.map(([d, c, k]) => `<div class="cell" style="background:${c.bg}">${fn(d, c, k)}</div>`).join('')).join('');
  writeFileSync(`${OUT}/${file}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="top">${title}</div><div class="topsub">${sub}</div><div class="grid" style="grid-template-columns:250px repeat(${cols.length},393px)">${head}${body}</div>
<script>document.fonts.ready.then(()=>{document.body.dataset.size=Math.ceil(document.body.scrollWidth)+'x'+Math.ceil(document.body.scrollHeight)})</script></body></html>`);
}
sheet('opciones', 'La gráfica de Hoy: como está y tres opciones', 'Oscuro, como tu iPhone. Un martes con más gente que uno normal. En todas, el número grande compara contra un día normal a esta hora.', [[C.manana, DARK, 1], [C.mediodia, DARK, 1], [C.cerrar, DARK, 1]]);
sheet('casos', 'Los mismos, en los demás casos', 'Negocio nuevo sin cuatro semanas de datos, nadie todavía, miles de personas, en claro y con letra grande.', [[C.nuevo, DARK, 1], [C.nadie, DARK, 1], [C.miles, DARK, 1], [C.manana, LIGHT, 1, 'Claro · mañana'], [C.mediodia, DARK, 1.3, 'Letra grande · a mediodía']]);
console.log('ok');
