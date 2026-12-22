// Stills: el titular de «A qué hora te abren» sin brincos y con otros pesos (22 dic 2026).
// Uso: node docs/design/grafica-hoy-titular-2026-12-22/stills.mjs <carpeta de salida>
// Copia de components/hour-chart.tsx (lo construido de la opción A) dentro de su caja de app/hoy.tsx.
// Todo con cajas, como en React Native. La letra: Neue Montreal trae dos cortes (normal y
// seminegrita) y la marca es Monument (components/app-text, lib/theme Type).
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const OUT = process.argv[2] ?? '.';
const b64 = (p) => readFileSync(ROOT + p).toString('base64');
const G = JSON.parse(readFileSync(ROOT + 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'));

const LIGHT = { bg: '#F8F8F5', surface: '#FFFFFF', text: '#111214', sec: '#4A4A47', mute: '#8A8A85', accent: '#F2612F', line: 'rgba(0,0,0,0.12)', border: 'rgba(17,18,20,0.08)', iconBg: 'rgba(17,18,20,0.04)' };
const DARK = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.10)', iconBg: 'rgba(255,255,255,0.06)' };

// El negocio de ejemplo (lib/business-demo.ts): un martes con más gente que uno normal.
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const USUAL = [7, 11, 18, 36, 58, 47, 25, 14, 11, 4];
const TODAY = [14, 22, 33, 61, 104, 76, 40, 22, 15, 6];
const BIG_U = [300, 560, 1100, 2200, 3300, 2800, 1600, 700, 450, 300];
const BIG_T = [310, 520, 980, 2010, 3120, 2650, 1440, 760, 420, 250];
const NEW_T = [1, 3, 2, 6, 4, 2, 1, 0, 0, 0];
const cut = (arr, now, min) => arr.map((v, i) => (HOURS[i] < now ? v : HOURS[i] === now ? Math.round((v * min) / 60) : 0));
const moment = (today, usual, now, min, day, plural, peak) => ({ today: cut(today, now, min), usual, now, min, day, plural, peak });
const M = {
  t1252: moment(TODAY, USUAL, 12, 52, 'martes', 'martes', 'Los domingos de 13:00 a 14:00'),
  t1930: moment(TODAY, USUAL, 19, 30, 'martes', 'martes', 'Los domingos de 13:00 a 14:00'),
  miles: moment(BIG_T, BIG_U, 14, 25, 'miércoles', 'miércoles', 'Los miércoles de 13:00 a 14:00'),
  nuevo: moment(NEW_T, null, 13, 40, 'martes', 'martes', null),
};

const n = (x) => Math.round(x).toLocaleString('es-MX');
const people = (x) => `${n(x)}&nbsp;${Math.round(x) === 1 ? 'persona' : 'personas'}`;
// Una hora nunca se parte: «13:00 a 14:00» va junta.
const span = (h) => `${h}:00&nbsp;a&nbsp;${h + 1}:00`;
const nw = (t) => t.replace(/ ([^ ]+)$/, '&nbsp;$1');
const ic = (name, size, color) => `<span class="ic" style="font-size:${size}px;color:${color}">&#${G[name]};</span>`;
const todayAt = (d, i) => (HOURS[i] > d.now ? 0 : d.today[i]);
const argmax = (a) => a.reduce((b, v, i) => (v > a[b] ? i : b), 0);

// lib/hour-chart.ts, headlinePeak: la hora pico de un día igual mientras no llega; luego la de hoy.
function headPeak(d) {
  const sofar = HOURS.map((_, i) => i).filter((i) => todayAt(d, i) > 0);
  const tp = sofar.length ? sofar.reduce((b, i) => (todayAt(d, i) > todayAt(d, b) ? i : b), sofar[0]) : null;
  if (d.usual) { const up = argmax(d.usual); if (d.now <= HOURS[up] || tp === null) return { i: up, today: false }; }
  return tp === null ? null : { i: tp, today: true };
}
// Lo que hay que decir en cada caso: sin tocar o con el dedo en una hora.
function facts(d, state) {
  if (state === 'rest') {
    const p = headPeak(d);
    if (!p) return null;
    if (!p.today) return { kind: 'before', h: HOURS[p.i], usual: d.usual[p.i] };
    return { kind: d.usual ? 'after' : 'new', h: HOURS[p.i], today: todayAt(d, p.i), usual: d.usual?.[p.i] };
  }
  const h = HOURS[state];
  return { kind: h < d.now ? 'past' : h === d.now ? 'now' : 'future', h, today: todayAt(d, state), usual: d.usual?.[state] };
}
// Todos los casos de un día: sin tocar y cada hora que el dedo puede tocar (sin un día igual, hasta ahora).
const allStates = (d) => ['rest', ...HOURS.map((_, i) => i).filter((i) => d.usual || HOURS[i] <= d.now)];

// ── Los titulares ──
const T = (k, size, line) => `font-size:${size * k}px;line-height:${line * k}px`;
const lines = (k, c, a, b, aWeight = 600) => `<div style="font-weight:${aWeight};${T(k, 16, 21)};color:${c.text}">${a}</div>${b ? `<div style="font-weight:400;${T(k, 13, 18)};color:${c.sec};margin-top:2px">${b}</div>` : ''}`;
const usualDay = (d) => `un ${d.day} normal`;

const HEADS = {
  // Como está (components/hour-chart.tsx): título en seminegrita y detalle; al deslizar, otro texto.
  actual(d, f, c, k) {
    const u = d.usual ? usualDay(d) : '';
    if (f.kind === 'before') return lines(k, c, nw(`Los ${d.plural}, tu hora pico es ${'de ' + span(f.h)}`));
    if (f.kind === 'after') return lines(k, c, nw(`Hoy tu hora pico fue de ${span(f.h)}`), nw(`${people(f.today)} · ${u}, ${n(f.usual)}`));
    if (f.kind === 'new') return lines(k, c, nw(`Tu hora pico de hoy, hasta ahora: de ${span(f.h)}`), people(f.today));
    const parts = [];
    if (f.kind === 'past') parts.push(people(f.today));
    if (f.kind === 'now') parts.push(`${people(f.today)} hasta&nbsp;ahora`);
    if (d.usual) parts.push(`${u}, ${n(f.usual)}`);
    const detail = parts.join(' · ');
    return lines(k, c, `De ${span(f.h)}`, detail ? nw(detail.charAt(0).toUpperCase() + detail.slice(1)) : '');
  },
  // A · Como Salud: qué es (seminegrita, gris), el dato grande con la letra de marca y el detalle.
  salud(d, f, c, k) {
    const cap = (t) => `<div style="font-weight:600;${T(k, 13, 18)};color:${c.sec}">${nw(t)}</div>`;
    const big = (value, unit) => `<div class="fit" style="white-space:nowrap;margin-top:2px"><span class="m" style="font-family:M;${T(k, 26, 32)};color:${c.text}">${value}</span>${unit ? `<span style="font-weight:600;${T(k, 15, 20)};color:${c.sec};margin-left:6px">${unit}</span>` : ''}</div>`;
    const det = (t) => `<div style="font-weight:400;${T(k, 13, 18)};color:${c.sec};margin-top:2px">${t ? nw(t) : '&nbsp;'}</div>`;
    const u = d.usual ? usualDay(d) : '';
    const U = u.charAt(0).toUpperCase() + u.slice(1);
    if (f.kind === 'before') return cap(`Tu hora pico, los ${d.plural}`) + big(span(f.h)) + det(`${U}, ${people(f.usual)}`);
    if (f.kind === 'after') return cap('Tu hora pico de hoy') + big(span(f.h)) + det(`${people(f.today)} · ${u}, ${n(f.usual)}`);
    if (f.kind === 'new') return cap('Tu hora pico de hoy, hasta ahora') + big(span(f.h)) + det(people(f.today));
    const count = (x) => big(n(x), Math.round(x) === 1 ? 'persona' : 'personas');
    if (f.kind === 'past') return cap(`Hoy, de ${span(f.h)}`) + count(f.today) + det(d.usual ? `${U}, ${n(f.usual)}` : '');
    if (f.kind === 'now') return cap(`Hasta ahora, de ${span(f.h)}`) + count(f.today) + det(d.usual ? `${U}, ${n(f.usual)} en toda la hora` : '');
    return cap(`${U}, de ${span(f.h)}`) + count(f.usual) + det(`Todavía no son las ${f.h}:00`);
  },
  // B · Como las frases de Hoy: normal, con el dato en seminegrita, y su detalle en gris.
  frases: (d, f, c, k) => sentence(d, f, c, k, 400),
  // C · Las mismas palabras, todo el título en seminegrita (como está hoy), en dos renglones siempre.
  clima: (d, f, c, k) => sentence(d, f, c, k, 600),
};

// B y C dicen lo mismo; solo cambia el peso del primer renglón.
function sentence(d, f, c, k, weight) {
  const u = d.usual ? usualDay(d) : '';
  const U = u.charAt(0).toUpperCase() + u.slice(1);
  const b = (t) => `<span style="font-weight:600">${t}</span>`;
  const one = (x) => Math.round(x) === 1;
  const two = (a, z) => lines(k, c, a, z || '&nbsp;', weight);
  if (f.kind === 'before') return two(`Los ${d.plural}, tu hora pico es de ${b(span(f.h))}`, `${U}, ${people(f.usual)}`);
  if (f.kind === 'after') return two(`Hoy tu hora pico fue de ${b(span(f.h))}`, nw(`${people(f.today)} · ${u}, ${n(f.usual)}`));
  if (f.kind === 'new') return two(`Tu hora pico de hoy, hasta ahora, es de ${b(span(f.h))}`, people(f.today));
  if (f.kind === 'past') return two(`De ${span(f.h)} ${one(f.today) ? 'te abrió' : 'te abrieron'} ${b(people(f.today))}`, d.usual ? `${U}, ${n(f.usual)}` : '');
  if (f.kind === 'now') return two(`De ${span(f.h)} ${one(f.today) ? 'va' : 'van'} ${b(people(f.today))}`, d.usual ? nw(`${U}, ${n(f.usual)} en toda la hora`) : '');
  return two(`De ${span(f.h)} ${one(f.usual) ? 'suele abrirte' : 'suelen abrirte'} ${b(people(f.usual))}`, nw(`${U} · todavía no son las ${f.h}:00`));
}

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
// Un color sin transparencia (lib/hour-chart.ts, opaque): la línea no se aclara en sus uniones.
function opaque(color, under) {
  const p = (v) => { const h = v.match(/^#([0-9a-f]{6})$/i); if (h) return [0, 2, 4].map((a) => parseInt(h[1].slice(a, a + 2), 16)).concat(1); const r = v.match(/\(([^)]+)\)/)[1].split(',').map(Number); return [r[0], r[1], r[2], r[3] ?? 1]; };
  const [r, g, b, a] = p(color), [R, G2, B] = p(under);
  return `rgb(${Math.round(r * a + R * (1 - a))},${Math.round(g * a + G2 * (1 - a))},${Math.round(b * a + B * (1 - a))})`;
}

// La caja completa: etiqueta, titular, gráfica, horas, leyenda y «Cuándo hay más interés».
function card(d, c, k, option, state, row) {
  const f = facts(d, state);
  const head = HEADS[option];
  // Como está: el titular aparta lo de sin tocar y crece si lo del dedo mide más. Las opciones: lo
  // que mide el más alto de todos sus casos (sin tocar y cada hora), así nada se mueve.
  const variants = option === 'actual' ? ['rest', state] : allStates(d);
  const stack = [...new Set(variants)].map((s) => `<div style="grid-area:1/1;visibility:${s === state ? 'visible' : 'hidden'}">${head(d, facts(d, s), c, k)}</div>`).join('');
  const axisK = Math.min(k, 1.5);
  const lab = (t) => `<span style="font:400 ${11 * axisK}px/${14 * axisK}px N;color:${c.mute};white-space:nowrap;font-variant-numeric:tabular-nums">${t}</span>`;
  const max = Math.max(1, ...HOURS.map((_, i) => Math.max(todayAt(d, i), d.usual?.[i] ?? 0)));
  const { top, ticks } = niceTicks(max);
  const yw = Math.ceil(Math.max(...ticks.map((t) => n(t).length)) * 6.4 * axisK) + 8;
  const W = 337 - yw, H = 112, slot = W / HOURS.length, bw = Math.min(24, Math.round(slot * 0.58));
  const y = (v) => H - (v / top) * H;
  const lineColor = opaque(c.mute, c.surface);
  const sel = state === 'rest' ? -1 : state;
  let plot = ticks.map((t) => `<div style="position:absolute;left:0;width:${W}px;top:${Math.min(y(t), H - 0.5)}px;height:.5px;background:${c.border}"></div><div style="position:absolute;left:${W + 8}px;top:${y(t) - 7 * axisK}px">${lab(n(t))}</div>`).join('');
  if (sel >= 0) plot += `<div style="position:absolute;left:${(sel + 0.5) * slot - 0.5}px;top:0;width:1px;height:${H}px;background:${c.mute}"></div>`;
  HOURS.forEach((h, i) => {
    const v = todayAt(d, i);
    // Como está: lo que no eliges baja a 35 %. Las opciones: nada se oscurece.
    const dim = option === 'actual' && sel >= 0 && sel !== i ? 0.35 : 1;
    if (v) plot += `<div style="position:absolute;left:${(i + 0.5) * slot - bw / 2}px;width:${bw}px;top:${y(v)}px;height:${Math.max(2, H - y(v))}px;border-radius:4px 4px 0 0;background:${h === d.now ? c.accent : c.text};opacity:${dim}"></div>`;
  });
  if (d.usual) {
    const pts = d.usual.map((u, i) => [(i + 0.5) * slot, y(u)]);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], c.surface, 5);
    for (let i = 1; i < pts.length; i++) plot += seg(...pts[i - 1], ...pts[i], lineColor, 2);
    if (sel >= 0) plot += `<div style="position:absolute;left:${(sel + 0.5) * slot - 6}px;top:${y(d.usual[sel]) - 6}px;width:12px;height:12px;border-radius:6px;background:${c.surface}"></div><div style="position:absolute;left:${(sel + 0.5) * slot - 4}px;top:${y(d.usual[sel]) - 4}px;width:8px;height:8px;border-radius:4px;background:${lineColor}"></div>`;
  }
  const axis = HOURS.map((h, i) => (h % 3 === 0 ? `<div style="position:absolute;left:${(i + 0.5) * slot - 30}px;width:60px;text-align:center">${lab(`${h}:00`)}</div>` : '')).join('');
  const past = HOURS.some((h, i) => h < d.now && todayAt(d, i) > 0), current = HOURS.includes(d.now) && todayAt(d, HOURS.indexOf(d.now)) > 0;
  const items = [...(past ? [['bar', c.text, 'Hoy']] : []), ...(current ? [['bar', c.accent, 'Ahora']] : []), ...(d.usual ? [['line', lineColor, `Un ${d.day} normal`]] : [])];
  const legend = `<div style="display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px">${items.map(([kind, color, t]) => `<div style="display:flex;align-items:center;gap:6px">${kind === 'bar' ? `<i style="width:10px;height:10px;border-radius:2px;background:${color}"></i>` : `<i style="width:14px;height:2px;border-radius:1px;background:${color}"></i>`}<span style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec}">${t}</span></div>`).join('')}</div>`;
  const peak = d.peak ? `<div style="display:flex;align-items:center;padding:12px"><div style="width:${44 * Math.min(k, 1.3)}px;height:${44 * Math.min(k, 1.3)}px;border-radius:${11 * Math.min(k, 1.3)}px;background:${c.iconBg};display:flex;align-items:center;justify-content:center;flex:none">${ic('time-outline', 22 * Math.min(k, 1.3), c.sec)}</div><div style="flex:1;margin-left:12px"><div style="font:700 ${16 * k}px/${21 * k}px N;color:${c.text}">Cuándo hay más interés</div><div style="font:400 ${13 * k}px/${18 * k}px N;color:${c.sec};margin-top:2px">${nw(d.peak)}</div></div></div>` : '';
  const inner = `<div style="padding:12px"><div style="display:grid">${stack}</div><div class="plot" data-row="${row}" style="position:relative;height:${H}px;margin-top:16px">${plot}</div><div style="position:relative;height:${14 * axisK}px;margin-top:8px">${axis}</div>${legend}</div>${peak}`;
  return `<div style="font:700 ${13 * k}px/${18 * k}px N;color:${c.sec};margin:0 0 8px 12px">A qué hora te abren</div><div class="card" data-row="${row}" style="background:${c.surface};border:1px solid ${c.line};border-radius:18px;overflow:hidden">${inner}</div>`;
}

const css = `@font-face{font-family:M;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/Monument-Black.otf')})}@font-face{font-family:N;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Regular.otf')})}@font-face{font-family:N;font-weight:600 900;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Semibold.otf')})}@font-face{font-family:I;src:url(data:font/ttf;base64,${b64('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf')})}
*{box-sizing:border-box;margin:0}body{font-family:N;background:#d9d9d4;padding:32px;width:max-content;position:relative}b{font-weight:600}i{display:inline-block;flex:none}
.ic{font-family:I;line-height:1;display:inline-block;font-style:normal}
.grid{display:grid;gap:24px 24px;align-items:start;position:relative}.rowcap{width:250px;font:400 14px/19px N;color:#55554f;padding-top:26px}.rowcap b{display:block;font:700 17px/22px N;color:#111;margin-bottom:4px}.rowcap p{margin-top:8px}
.colcap{font:700 15px/20px N;color:#111;padding:0 0 0 4px}.cell{position:relative;z-index:1;width:393px;border-radius:28px;padding:20px 16px 24px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.guide{position:absolute;height:0;border-top:1.5px dashed #9b9b95;z-index:0}
.top{font:700 22px/28px N;color:#111;margin-bottom:6px}.topsub{font:400 15px/20px N;color:#55554f;margin-bottom:24px;max-width:1500px}`;

// En la página: la marca baja un paso si no cabe (26 → 21), y las rayas marcan dónde empieza la
// gráfica y dónde acaba la caja en la primera de cada fila.
const script = (guides) => `<script>document.fonts.ready.then(()=>{
for(const el of document.querySelectorAll('.fit')){if(el.scrollWidth>el.clientWidth+1){const m=el.querySelector('.m');const k=parseFloat(m.style.fontSize)/26;m.style.fontSize=(21*k)+'px';m.style.lineHeight=(26*k)+'px';}}
${guides ? `const grid=document.querySelector('.grid');const g=grid.getBoundingClientRect();const rows=new Set([...document.querySelectorAll('.plot')].map(p=>p.dataset.row));
for(const r of rows){const first=document.querySelector('.plot[data-row="'+r+'"]');const cardEl=document.querySelector('.card[data-row="'+r+'"]');const cells=[...document.querySelectorAll('.cell[data-row="'+r+'"][data-guide="1"]')];const left=cells[0].getBoundingClientRect().left-g.left-12;const right=cells[cells.length-1].getBoundingClientRect().right-g.left+12;
for(const yy of [first.getBoundingClientRect().top,cardEl.getBoundingClientRect().bottom]){const line=document.createElement('div');line.className='guide';line.style.left=left+'px';line.style.width=(right-left)+'px';line.style.top=(yy-g.top)+'px';grid.appendChild(line);}}` : ''}
document.body.dataset.size=Math.ceil(document.body.scrollWidth)+'x'+Math.ceil(document.body.scrollHeight)})</script>`;

function sheet(file, title, sub, rows, cols, guides) {
  const head = `<div class="colcap"></div>` + cols.map(([, , , , cap]) => `<div class="colcap">${cap}</div>`).join('');
  const body = rows.map(([option, name, ...why], r) => `<div class="rowcap"><b>${name}</b>${why.map((p) => `<p>${nw(p)}</p>`).join('')}</div>` + cols.map(([d, c, k, state, , guide]) => `<div class="cell" data-row="${r}" data-guide="${guide ? 1 : 0}" style="background:${c.bg}">${card(d, c, k, option, state, r)}</div>`).join('')).join('');
  writeFileSync(`${OUT}/${file}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="top">${title}</div><div class="topsub">${nw(sub)}</div><div class="grid" style="grid-template-columns:250px repeat(${cols.length},393px)">${head}${body}</div>${script(guides)}</body></html>`);
}

const ROWS = [
  ['actual', 'Como está', 'Al deslizar, el titular crece un renglón y la gráfica, la leyenda y «Cuándo hay más interés» bajan (lo que viste).', 'Lo que no eliges baja a 35 %: el blanco se vuelve gris y el naranja, café.'],
  ['salud', 'A · Como Salud', 'Tres renglones fijos: qué es (seminegrita, gris), el dato grande con la letra de marca y el detalle.', 'Con el número grande de arriba de Hoy, son dos números grandes en la pantalla.'],
  ['frases', 'B · Como las frases de Hoy', 'La voz de «Lo de hoy»: frase normal con el dato en seminegrita y el detalle en gris. Dos renglones siempre.', 'Recomendada. Apple (Charts): que lo que más se vea sea la gráfica y el texto dé contexto sin competir con ella.'],
  ['clima', 'C · Las mismas palabras, en seminegrita', 'Lo mismo que B con todo el título en seminegrita, como está hoy.', 'El título compite con la gráfica.'],
];
const IDX = (h) => HOURS.indexOf(h);
sheet('opciones', 'El titular de la gráfica, sin brincos', 'Oscuro, como tu iPhone, un martes a las 12:52. En A, B y C el titular aparta lo que mide el más alto de todos sus casos (sin tocar y con el dedo en cada hora): la gráfica y lo de abajo nunca se mueven. Las rayas marcan dónde empieza la gráfica y dónde acaba la caja. Con el dedo nada se oscurece: la raya y el punto marcan la hora, como Bolsa.', ROWS, [
  [M.t1252, DARK, 1, 'rest', 'Sin tocar · 12:52', true],
  [M.t1252, DARK, 1, IDX(10), 'El dedo en 10:00 · ya pasó', true],
  [M.t1252, DARK, 1, IDX(12), 'El dedo en 12:00 · ahora', true],
  [M.t1252, DARK, 1, IDX(14), 'El dedo en 14:00 · todavía no', true],
  [M.t1930, DARK, 1, 'rest', 'Al cerrar · 19:30 (otro momento)'],
], true);
sheet('casos', 'Las tres, en los demás casos', 'Miércoles con miles de personas, un negocio nuevo sin un día normal (el dedo llega hasta ahora), letra grande y claro.', ROWS.slice(1), [
  [M.miles, DARK, 1, IDX(13), 'Miércoles con miles · el dedo en 13:00'],
  [M.nuevo, DARK, 1, 'rest', 'Negocio nuevo · sin tocar'],
  [M.t1252, DARK, 1.3, IDX(12), 'Letra grande · el dedo en 12:00'],
  [M.t1252, LIGHT, 1, 'rest', 'Claro · sin tocar'],
], false);
console.log('ok');
