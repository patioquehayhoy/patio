import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const b64 = (p) => readFileSync(ROOT + p).toString('base64');
const G = JSON.parse(readFileSync(ROOT + 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'));
const ic = (name, size, color, extra = '') => `<span class="ic" style="font-size:${size}px;color:${color};${extra}">&#${G[name]};</span>`;

const LIGHT = { bg: '#F8F8F5', surface: '#FFFFFF', text: '#111214', sec: '#4A4A47', mute: '#8A8A85', accent: '#F2612F', line: 'rgba(0,0,0,0.12)', fill: 'rgba(118,118,128,0.12)', iconBg: 'rgba(17,18,20,0.04)', edge: 'rgba(0,0,0,0.2)', glass: 'rgba(248,248,245,0.82)' };
const DARK = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)', fill: 'rgba(118,118,128,0.24)', iconBg: 'rgba(255,255,255,0.06)', edge: 'rgba(255,255,255,0.2)', glass: 'rgba(27,28,32,0.82)' };

// Datos: típico (Fonda Doña Rosa de desarrollo) y límite.
const TYPICAL = { published: true, menuName: 'Menú del día', dishes: 9, views: 86, usual: 64, weekday: 'domingo', week: [42, 58, 71, 63, 90, 104, 86],
  followers: ['Caro M.', 'Iván R.'], followersTotal: 48, likes: 8, liked: [['Mole con pollo', 4], ['Chiles rellenos', 3], ['Enchiladas verdes', 1]],
  review: { name: 'Pilar N.', stars: 5, text: 'La sopa de fideo como la de mi abuela' }, peak: 'Los domingos de 13 a 14 h' };
const LIMIT = { published: false, menuName: '', dishes: 0, views: 12480, usual: 13115, weekday: 'miércoles', week: [9870, 11240, 13115, 0, 12002, 14980, 12480],
  followers: ['María Fernanda de los Ángeles G.', 'Juan Pablo Hernández-Villaseñor'], followersTotal: 12480, likes: 1250,
  liked: [['Chiles en nogada con crema de nuez de Castilla', 412], ['Pozole rojo de Guerrero estilo jueves', 388], ['Tlacoyos', 97]],
  review: { name: 'Guadalupe Concepción R.', stars: 4, text: 'Llegamos a las 2:30 y ya no había chiles en nogada, pero el pozole estuvo increíble y la atención de doña Rosa, como siempre, de diez.' }, peak: 'Los miércoles de 13 a 14 h' };
const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const n = (x) => x.toLocaleString('es-MX');

const label = (t, c, first) => `<div class="label" style="color:${c.sec};margin-top:${first ? 4 : 24}px">${t}</div>`;
const group = (inner, c, padded) => `<div class="group${padded ? ' padded' : ''}" style="background:${c.surface};border-color:${c.line}">${inner}</div>`;
const chev = (c) => ic('chevron-forward', 16, c.mute, 'margin-left:8px');
const row = (lead, body, c, opts = {}) => `<div class="row">${lead ? `<div class="lead">${lead}</div>` : ''}<div class="body" style="${lead ? '' : 'margin-left:0'}">${body}</div>${opts.right ?? ''}${opts.chevron ? chev(c) : ''}</div>`;
const tile = (inner, c, bg) => `<div class="tile" style="background:${bg ?? c.iconBg}">${inner}</div>`;
const avatars = (names, c) => `<div class="avs">${names.slice(0, 2).map((nm, i) => `<div class="av av${i}" style="background:${c.iconBg};color:${c.sec};box-shadow:0 0 0 2px ${c.surface}">${nm[0]}</div>`).join('')}</div>`;
const sub = (t, c, clamp) => `<div class="sub" style="color:${c.sec}${clamp ? ';-webkit-line-clamp:3;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden' : ''}">${t}</div>`;
const listJoin = (a) => a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`;

function menuBlock(d, c, title) {
  if (d.published) return label(title ?? 'Lo que ven hoy', c, true) + group(row(`<div class="date" style="background:${c.iconBg}"><span style="color:${c.accent}">DOM</span><b style="color:${c.text}">20</b></div>`,
    `<div class="t" style="color:${c.text}">${d.menuName}</div>${sub(`${d.dishes} platillos`, c)}`, c, { chevron: true }), c);
  return label('Tu menú de hoy', c, true) + group(`<div class="t" style="color:${c.text}">Todavía no publicas el menú de&nbsp;hoy.</div><div class="note" style="color:${c.sec};margin-top:2px">Al publicarlo, lo ven quienes te siguen y quien busca comer&nbsp;cerca.</div><div class="btn" style="background:${c.accent}">Publicar el menú</div>`, c, true);
}
function activity(d, c, extra = []) {
  const rows = [
    row(avatars(d.followers, c), `<div class="s" style="color:${c.text}"><b>${d.followers[0]}</b> y <b>${d.followers[1]}</b> empezaron a&nbsp;seguirte</div>${sub(`${n(d.followersTotal)} seguidores`, c)}`, c, { chevron: true }),
    row(tile(ic('heart', 22, c.accent), c), `<div class="s" style="color:${c.text}">${n(d.likes)} me gusta en tus&nbsp;platillos</div>${sub(listJoin(d.liked.map(([x], i) => i ? x.toLowerCase() : x)), c)}`, c, { chevron: true }),
    row(avatars([d.review.name], c), `<div class="s" style="color:${c.text}"><b>${d.review.name}</b> te dejó ${d.review.stars}&nbsp;estrellas</div>${sub(`«${d.review.text}»`, c, true)}`, c, { chevron: true }),
    ...extra,
  ];
  return rows.join('');
}
function bars(d, c, h = 92, axis = false) {
  const top = Math.max(...d.week);
  return `<div class="bars" style="height:${h}px">${d.week.map((v, i) => { const today = i === 6; return `<div class="bc"><div class="bt">${v === 0 ? `<div class="zero" style="background:${c.line}"></div>` : `<div class="bar" style="height:${Math.max(4, v / top * 100)}%;background:${today ? c.accent : c.fill}"></div>`}</div><div class="bd" style="color:${today ? c.text : c.mute}">${DAYS[i]}</div></div>`; }).join('')}</div>`;
}
const diffLine = (d, c) => { const diff = d.views - d.usual; const up = diff >= 0; return `<div class="cmp" style="color:${c.text}">${ic(up ? 'arrow-up' : 'arrow-down', 15, up ? c.accent : c.sec, 'margin-right:4px')}${n(Math.abs(diff))} ${up ? 'más' : 'menos'} que un ${d.weekday}&nbsp;normal</div>`; };

// ACTUAL (copia del código de hoy)
function actual(d, c) {
  const diff = d.views - d.usual;
  return menuBlock(d, c) + label('Vistas de tu menú', c) + group(`<div class="head"><div><span class="big" style="color:${c.text}">${n(d.views)}</span> <span class="unit" style="color:${c.sec}">personas</span></div><div class="note" style="color:${c.mute}">dom 20 de dic</div></div><div class="head" style="margin-top:2px"><div class="cmpa" style="color:${diff >= 0 ? c.accent : c.sec}">${n(Math.abs(diff))} ${diff >= 0 ? 'más' : 'menos'} que un ${d.weekday} normal</div><div class="note" style="color:${c.mute}">prom. ${n(d.usual)}</div></div><div style="margin-top:16px">${bars(d, c)}</div>`, c, true)
    + label('Lo de hoy', c) + group(activity(d, c), c)
    + label('Lo que más gustó', c) + group(d.liked.map(([x, l], i) => row(tile(`<span class="rank" style="color:${c.sec}">${i + 1}</span>`, c), `<div class="t" style="color:${c.text}">${x}</div>`, c, { right: `<div class="lk">${ic('heart', 14, c.accent)}<span style="color:${c.sec}">${n(l)}</span></div>` })).join(''), c)
    + label('Cuándo hay más interés', c) + group(`<div class="t" style="color:${c.text}">${d.peak}</div>`, c, true);
}
// A — Ordenar lo que hay (las cinco partes, cada una como pide Apple)
function optA(d, c) {
  const top = d.liked[0][1];
  return menuBlock(d, c) + label('Vistas de tu menú', c) + group(`<div class="sum" style="color:${c.text}"><span class="big">${n(d.views)}</span> <span class="unit">personas vieron tu menú&nbsp;hoy</span></div>${diffLine(d, c)}<div style="margin-top:16px">${bars(d, c)}</div>`, c, true)
    + label('Lo de hoy', c) + group(activity(d, c), c)
    + label('Lo que más gustó', c) + group(`<div class="t" style="color:${c.text}">${d.liked[0][0]}</div><div class="note" style="color:${c.sec};margin-bottom:12px">${n(d.liked[0][1])} me gusta&nbsp;hoy</div>${d.liked.map(([x, l], i) => `<div class="hb"><div class="hbn" style="color:${c.text}">${x}</div><div class="hbr"><div class="hbb" style="width:${l / top * 100}%;background:${i ? c.fill : c.accent}"></div><span class="hbv" style="color:${c.sec}">${n(l)}</span></div></div>`).join('')}`, c, true)
    + label('Cuándo hay más interés', c) + group(`<div class="t" style="color:${c.text}">${d.peak}</div><div class="note" style="color:${c.sec}">Buen momento para publicar un&nbsp;aviso.</div>`, c, true);
}
// B — Resumen y detalle (Salud: un resumen arriba; cada tarjeta abre su detalle)
function optB(d, c) {
  const diff = d.views - d.usual;
  const head = `<div class="hero" style="color:${c.text}">${n(d.views)} personas vieron tu menú&nbsp;hoy</div><div class="body15" style="color:${c.sec};margin:4px 12px 0">${n(Math.abs(diff))} ${diff >= 0 ? 'más' : 'menos'} que un ${d.weekday} normal · ${d.followers.length} seguidores nuevos · ${n(d.likes)} me&nbsp;gusta</div>`;
  const platter = (title, value, chart, c) => group(`<div class="ph"><div class="note b" style="color:${c.sec}">${title}</div>${chev(c)}</div><div class="pv" style="color:${c.text}">${value}</div>${chart}`, c, true);
  const top = d.liked[0][1];
  return `<div style="height:4px"></div>${head}<div style="height:8px"></div>` + menuBlock(d, c, d.published ? 'Lo que ven hoy' : undefined).replace('margin-top:4px', 'margin-top:24px')
    + label('Lo de hoy', c) + group(activity(d, c), c)
    + label('Tus números', c) + platter('Vistas esta semana', `${n(d.week.reduce((a, b) => a + b, 0))} <span class="unit" style="color:${c.sec}">personas</span>`, `<div style="margin-top:8px">${bars(d, c, 56)}</div>`, c)
    + `<div style="height:12px"></div>` + platter('Lo que más gustó', `<span class="t">${d.liked[0][0]}</span>`, `<div style="margin-top:8px">${d.liked.map(([, l], i) => `<div class="hbb" style="height:8px;margin-top:6px;width:${l / top * 100}%;background:${i ? c.fill : c.accent}"></div>`).join('')}</div>`, c)
    + `<div style="height:12px"></div>` + platter('Cuándo hay más interés', `<span class="t">${d.peak}</span>`, '', c);
}
// C — Una sola gráfica (lo demás en frases; sin repetir platillos)
function optC(d, c) {
  const extra = [row(tile(ic('time-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Más interés: <b>${d.peak.replace('Los ', 'los ')}</b></div>${sub('De tus últimas cuatro semanas', c)}`, c)];
  const act = activity({ ...d, liked: d.liked }, c, extra).replace(/>([^<]*?) me gusta en tus&nbsp;platillos<\/div><div class="sub" style="color:([^"]*)">[^<]*</, (m, cnt, col) => `>${cnt} me gusta en tus&nbsp;platillos</div><div class="sub" style="color:${col}">${d.liked.map(([x, l]) => `${x} ${n(l)}`).join(' · ')}<`);
  return menuBlock(d, c) + label('Vistas de tu menú', c) + group(`<div class="sum" style="color:${c.text}"><span class="big">${n(d.views)}</span> <span class="unit">personas vieron tu menú&nbsp;hoy</span></div>${diffLine(d, c)}<div style="margin-top:16px">${bars(d, c)}</div>`, c, true)
    + label('Lo de hoy', c) + group(act, c);
}

function phone(fn, d, c, caption) {
  return `<div class="col"><div class="cap">${caption}</div><div class="phone" style="background:${c.bg}"><div class="status" style="color:${c.text}">9:41</div><div class="content">${fn(d, c)}</div><div style="height:120px"></div>
  <div class="tabs"><div class="tabbar" style="background:${c.glass};border-color:${c.edge}"><div class="tb on" style="background:${c.fill}">${ic('calendar', 24, c.accent)}<span style="color:${c.accent}">Hoy</span></div><div class="tb">${ic('book-outline', 24, c.text)}<span style="color:${c.text}">Menús</span></div><div class="tb">${ic('storefront-outline', 24, c.text)}<span style="color:${c.text}">Mi Patio</span></div></div><div class="plus" style="background:${c.glass};border-color:${c.edge}">${ic('add', 30, c.accent)}</div></div></div></div>`;
}
const css = `@font-face{font-family:M;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/Monument-Black.otf')})}@font-face{font-family:N;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Regular.otf')})}@font-face{font-family:N;font-weight:600 900;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Semibold.otf')})}@font-face{font-family:I;src:url(data:font/ttf;base64,${b64('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf')})}
*{box-sizing:border-box;margin:0}body{font-family:N;background:#d9d9d4;padding:32px;display:flex;gap:28px;align-items:flex-start}
.ic{font-family:I;line-height:1;display:inline-block}.col{width:393px}.cap{font:600 15px/20px N;color:#111;margin:0 0 10px 4px;white-space:pre-line}
.phone{width:393px;border-radius:44px;position:relative;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.15)}.status{height:54px;padding:18px 0 0 48px;font:600 17px N}
.content{padding:0 16px}.label{font:700 13px/18px N;margin-left:12px;margin-bottom:8px}.group{border:1px solid;border-radius:18px;overflow:hidden}.padded{padding:12px}
.row{display:flex;align-items:center;padding:12px}.lead{width:44px;flex:none;margin-right:12px;align-self:flex-start}.body{flex:1;min-width:0}
.t{font:700 16px/21px N}.s{font:400 16px/21px N}.s b{font-weight:700}.sub{font:400 13px/18px N;margin-top:2px}.note{font:400 13px/18px N}.b{font-weight:700}
.tile{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center}.rank{font:700 17px N}
.date{width:44px;height:44px;border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center}.date span{font:700 11px/14px N;letter-spacing:.4px}.date b{font:700 17px/22px N}
.avs{position:relative;width:44px;height:44px}.av{position:absolute;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 13px N}.av0{width:30px;height:30px;left:0;top:0}.av1{width:30px;height:30px;right:0;bottom:0}.avs .av0:only-child{width:44px;height:44px;font-size:17px}
.btn{margin-top:12px;height:50px;border-radius:12.5px;color:#fff;font:700 17px/50px N;text-align:center}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.big{font:32px/39px M}.unit{font:600 17px/22px N}.cmpa{font:600 15px/20px N}
.sum{display:block}.sum .unit{font-weight:600}.cmp{font:600 15px/20px N;margin-top:2px;display:flex;align-items:center}
.bars{display:flex;align-items:flex-end;gap:8px}.bc{flex:1;height:100%;display:flex;flex-direction:column;align-items:center;gap:8px}.bt{flex:1;width:100%;display:flex;align-items:flex-end}.bar{width:100%;border-radius:4px}.zero{width:100%;height:2px;border-radius:1px}.bd{font:600 11px/14px N}
.lk{display:flex;align-items:center;gap:4px;font:700 16px N}
.hb{margin-top:10px}.hbn{font:400 15px/20px N}.hbr{display:flex;align-items:center;gap:8px;margin-top:4px}.hbb{height:12px;border-radius:3px;min-width:4px}.hbv{font:400 13px/18px N;font-variant-numeric:tabular-nums}
.hero{font:26px/32px M;margin:0 12px}.body15{font:400 15px/20px N}.ph{display:flex;justify-content:space-between;align-items:center}.pv{font:700 21px/26px N;margin-top:2px}.pv .t{font:700 17px/22px N}
.tabs{position:absolute;left:0;right:0;bottom:24px;display:flex;justify-content:center;gap:12px}.tabbar{display:flex;border:1px solid;border-radius:40px;padding:4px;backdrop-filter:blur(20px)}.tb{width:62px;height:58px;border-radius:29px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:600 11px N}.tb.on{width:62px}.plus{width:66px;height:66px;border-radius:50%;border:1px solid;display:flex;align-items:center;justify-content:center}`;

const sheet = (name, fn, title) => writeFileSync(`${name}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
${phone(fn, TYPICAL, LIGHT, `${title}\nCaso típico · claro`)}${phone(fn, LIMIT, LIGHT, `${title}\nCaso límite · claro`)}${phone(fn, TYPICAL, DARK, `${title}\nCaso típico · oscuro`)}</body></html>`);
sheet('0-actual', actual, 'Hoy, como está');
sheet('a-ordenar', optA, 'A · Ordenar lo que hay');
sheet('b-resumen', optB, 'B · Resumen y detalle');
sheet('c-una-grafica', optC, 'C · Una sola gráfica');

// ───────── Desde cero ─────────
const img = (f) => `data:image/jpeg;base64,${b64('artifacts/img/listas/' + f)}`;
const FACES = ['cara-1.jpg', 'cara-2.jpg', 'cara-3.jpg', 'cara-4.jpg', 'cara-5.jpg'].map(img);
const DISH = ['lugar-1.jpg', 'lugar-2.jpg', 'lugar-3.jpg'].map(img);
// Vistas por hora de hoy y de un día normal (dato nuevo: sale de app_events).
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const TODAY_H = { t: [2, 4, 7, 14, 23, 18, 9, 5, 3, 1], u: [2, 3, 5, 10, 16, 13, 7, 4, 3, 1] };
const LIMIT_H = { t: [310, 520, 980, 2010, 3120, 2650, 1440, 760, 420, 250], u: [300, 560, 1100, 2200, 3300, 2800, 1600, 700, 450, 300] };
const face = (i, s, c) => `<img src="${FACES[i % 5]}" style="width:${s}px;height:${s}px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px ${c.surface};flex:none">`;
const faces = (k, s, c) => `<div style="display:flex">${Array.from({ length: k }, (_, i) => `<div style="margin-left:${i ? -6 : 0}px">${face(i, s, c)}</div>`).join('')}</div>`;

function hourChart(d, c, h = 120, now = 14) {
  const H = d.views > 1000 ? LIMIT_H : TODAY_H;
  const top = Math.max(...H.t, ...H.u) * 1.1;
  const w = 337, bw = w / HOURS.length;
  const pts = H.u.map((v, i) => `${(i + 0.5) * bw},${h - v / top * h}`).join(' ');
  const bars = HOURS.map((hr, i) => { const future = hr > now; const v = future ? 0 : H.t[i];
    return `<rect x="${i * bw + 3}" y="${h - v / top * h}" width="${bw - 6}" height="${v / top * h}" rx="3" fill="${hr === now ? c.accent : c.text}" opacity="${hr === now ? 1 : 0.85}"/>`; }).join('');
  const grid = [0.5, 1].map((f) => `<line x1="0" x2="${w}" y1="${h - f * h * 0.9}" y2="${h - f * h * 0.9}" stroke="${c.line}"/>`).join('');
  return `<svg width="${w}" height="${h + 22}" style="display:block;overflow:visible">${grid}<line x1="0" x2="${w}" y1="${h}" y2="${h}" stroke="${c.line}"/>${bars}<polyline points="${pts}" fill="none" stroke="${c.sec}" stroke-width="1.5" stroke-dasharray="3 3"/>
  ${[9, 12, 15, 18].map((hr) => `<text x="${(HOURS.indexOf(hr) + 0.5) * bw}" y="${h + 16}" text-anchor="middle" font-family="N" font-size="11" fill="${c.mute}">${hr}:00</text>`).join('')}</svg>
  <div style="display:flex;gap:16px;margin-top:8px" class="note"><span style="color:${c.sec};display:flex;align-items:center;gap:6px"><i style="width:10px;height:10px;border-radius:2px;background:${c.text};display:inline-block"></i>Hoy</span><span style="color:${c.sec};display:flex;align-items:center;gap:6px"><i style="width:14px;border-top:1.5px dashed ${c.sec};display:inline-block"></i>Un ${d.weekday} normal</span></div>`;
}

// D · El día en una frase (Apple Clima, Salud, Tiempo en pantalla)
function optD(d, c) {
  const diff = d.views - d.usual, up = diff >= 0;
  const hero = d.published
    ? `<div class="kick" style="color:${c.sec}">Domingo 20 de diciembre</div><div class="hero2" style="color:${c.text}">${n(d.views)} personas vieron tu menú</div><div class="lead2" style="color:${c.sec}">${ic(up ? 'arrow-up' : 'arrow-down', 15, up ? c.accent : c.sec, 'margin-right:4px;vertical-align:-2px')}${n(Math.abs(diff))} ${up ? 'más' : 'menos'} que un ${d.weekday} normal. Lo vieron más de 13 a 14&nbsp;h.</div>`
    : `<div class="kick" style="color:${c.sec}">Miércoles 16 de diciembre</div><div class="hero2" style="color:${c.text}">Todavía no publicas el menú de&nbsp;hoy</div><div class="lead2" style="color:${c.sec}">Un ${d.weekday} normal lo ven ${n(d.usual)} personas. Te siguen ${n(d.followersTotal)} y esperan el&nbsp;aviso.</div><div class="btn" style="background:${c.accent};margin-top:16px">Publicar el menú</div>`;
  const chart = group(`<div class="note b" style="color:${c.sec}">Vistas por hora</div><div style="margin-top:12px">${hourChart(d, c)}</div>`, c, true);
  const top = d.liked[0][1];
  const card = (icon, kind, sentence, extra) => group(`<div class="ph"><div class="note b" style="color:${c.accent};display:flex;align-items:center;gap:6px">${ic(icon, 14, c.accent)}${kind}</div>${chev(c)}</div><div class="t" style="color:${c.text};margin-top:4px">${sentence}</div>${extra}`, c, true);
  return `<div style="padding:4px 12px 0">${hero}</div>`
    + (d.published ? `<div style="height:24px"></div>${chart}` : '')
    + label('Lo de hoy', c) + `<div class="stack">`
    + card('person-add', 'Seguidores', `<b>${d.followers[0]}</b> y <b>${d.followers[1]}</b> empezaron a seguirte`, `<div style="display:flex;align-items:center;gap:8px;margin-top:8px">${faces(2, 24, c)}<span class="note" style="color:${c.sec}">${n(d.followersTotal)} seguidores</span></div>`)
    + card('heart', 'Lo que más gusta', `${d.liked[0][0]}`, `<div style="margin-top:8px">${d.liked.map(([x, l], i) => `<div class="hbr" style="margin-top:6px"><div class="hbb" style="height:8px;width:${l / top * 70}%;background:${i ? c.fill : c.accent}"></div><span class="hbv" style="color:${c.sec}">${n(l)}</span></div>`).join('')}</div>`)
    + card('star', 'Reseña', `<b>${d.review.name}</b> te dejó ${d.review.stars} estrellas`, `<div class="note" style="color:${c.sec};margin-top:2px;-webkit-line-clamp:2;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden">«${d.review.text}»</div>`)
    + `</div>` + label('Tu menú de hoy', c) + (d.published ? group(row(`<div class="date" style="background:${c.iconBg}"><span style="color:${c.accent}">DOM</span><b style="color:${c.text}">20</b></div>`, `<div class="t" style="color:${c.text}">${d.menuName}</div>${sub(`Lo ven hoy · ${d.dishes} platillos`, c)}`, c, { chevron: true }), c) : group(row(tile(ic('time-outline', 22, c.sec), c), `<div class="t" style="color:${c.text}">Ayer: Menú del día</div>${sub('12 platillos · Partir de este', c)}`, c, { chevron: true }), c));
}

// E · Tu menú como lo ve la gente (Instagram: el post y sus estadísticas)
function optE(d, c) {
  const head = `<div style="display:flex;align-items:center;gap:10px;padding:0 4px 10px"><div style="width:32px;height:32px;border-radius:50%;background:${c.accent};display:flex;align-items:center;justify-content:center;color:#fff;font:700 13px N">FR</div><div style="flex:1"><div class="t" style="color:${c.text};font-size:15px">Fonda Doña Rosa</div><div class="note" style="color:${c.sec}">${d.views > 1000 ? 'Jardines del Pedregal de San Ángel' : 'Narvarte'} · así te ven&nbsp;hoy</div></div></div>`;
  const photos = d.published
    ? `<div style="display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr;gap:2px;height:300px;border-radius:12px;overflow:hidden"><img src="${DISH[0]}" style="grid-row:1/3;width:100%;height:100%;object-fit:cover"><img src="${DISH[1]}" style="width:100%;height:100%;object-fit:cover"><img src="${DISH[2]}" style="width:100%;height:100%;object-fit:cover"></div>`
    : `<div style="height:300px;border-radius:12px;border:1.5px dashed ${c.line};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:24px;text-align:center">${ic('camera-outline', 32, c.sec)}<div class="t" style="color:${c.text}">Aquí va tu menú de&nbsp;hoy</div><div class="note" style="color:${c.sec}">Un ${d.weekday} normal lo ven ${n(d.usual)} personas</div></div>`;
  const caption = d.published ? `<div class="s" style="color:${c.text};margin-top:10px;padding:0 4px"><b>Menú de hoy · $120</b> Sopa de fideo, mole con pollo, chiles rellenos y 6&nbsp;más</div>` : `<div class="btn" style="background:${c.accent}">Publicar el menú</div>`;
  const stat = (v, l) => `<div style="flex:1;text-align:center"><div class="stat" style="color:${c.text}">${v}</div><div class="note" style="color:${c.sec}">${l}</div></div>`;
  const stats = d.published ? `<div style="display:flex;margin-top:16px;padding:12px 0;border-radius:18px;border:1px solid ${c.line};background:${c.surface}">${stat(n(d.views), 'vistas')}${stat(n(d.likes), 'me gusta')}${stat('+' + d.followers.length, 'seguidores')}${stat(1, 'reseña')}</div><div class="note" style="color:${c.sec};margin:8px 12px 0">${ic('arrow-up', 13, c.accent, 'vertical-align:-1px;margin-right:2px')}${n(Math.abs(d.views - d.usual))} vistas ${d.views >= d.usual ? 'más' : 'menos'} que un ${d.weekday}&nbsp;normal</div>` : '';
  return `<div style="height:4px"></div>${head}${photos}${caption}${stats}` + label('Lo de hoy', c) + group(activity(d, c), c);
}

// F · Tablero y pendientes (Airbnb Hoy, Uber Eats Manager, Shopify)
function optF(d, c) {
  const status = d.published
    ? group(row(`<div class="date" style="background:${c.iconBg}"><span style="color:${c.accent}">DOM</span><b style="color:${c.text}">20</b></div>`, `<div class="t" style="color:${c.text}">${d.menuName}</div>${sub(`Lo ven hoy · ${d.dishes} platillos`, c)}`, c, { chevron: true }), c)
    : group(`<div class="t" style="color:${c.text}">Todavía no publicas el menú de&nbsp;hoy.</div><div class="note" style="color:${c.sec};margin-top:2px">Al publicarlo, lo ven quienes te siguen y quien busca comer&nbsp;cerca.</div><div class="btn" style="background:${c.accent}">Publicar el menú</div>`, c, true);
  const spark = (vals, hi) => { const m = Math.max(...vals); return `<svg width="100%" height="28" viewBox="0 0 100 28" preserveAspectRatio="none" style="display:block;margin-top:8px"><polyline points="${vals.map((v, i) => `${i / (vals.length - 1) * 100},${26 - v / m * 24}`).join(' ')}" fill="none" stroke="${hi ? c.accent : c.sec}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
  const tileM = (l, v, delta, vals, hi) => `<div class="mt" style="background:${c.surface};border-color:${c.line}"><div class="note b" style="color:${c.sec}">${l}</div><div class="mv" style="color:${c.text}">${v}</div><div class="note" style="color:${c.sec}">${delta}</div>${spark(vals, hi)}</div>`;
  const grid = `<div class="mg">${tileM('Vistas', n(d.views), `${d.views >= d.usual ? '+' : '−'}${n(Math.abs(d.views - d.usual))} vs. un ${d.weekday}`, d.week, true)}${tileM('Seguidores', n(d.followersTotal), `+${d.followers.length} hoy`, [40, 41, 43, 44, 46, 46, 48], false)}${tileM('Me gusta', n(d.likes), 'hoy', [3, 5, 4, 9, 6, 11, 8], false)}${tileM('Reseñas', '4.8', '1 nueva hoy', [4.6, 4.7, 4.7, 4.7, 4.8, 4.8, 4.8], false)}</div>`;
  const todo = [
    row(face(3, 44, c), `<div class="s" style="color:${c.text}">Responde a <b>${d.review.name}</b></div>${sub(`«${d.review.text}»`, c, true)}`, c, { chevron: true }),
    row(tile(ic('calendar-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Deja listo el menú de&nbsp;mañana</div>${sub('Sale solo a las 9:00', c)}`, c, { chevron: true }),
    row(tile(ic('megaphone-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Avisa algo a tus ${n(d.followersTotal)}&nbsp;seguidores</div>${sub(`Más interés: ${d.peak.replace('Los ', 'los ')}`, c)}`, c, { chevron: true }),
  ].join('');
  return label(d.published ? 'Lo que ven hoy' : 'Tu menú de hoy', c, true) + status + label('Cómo va hoy', c) + grid + label('Para hoy', c) + group(todo, c);
}

const css2 = `.kick{font:700 13px/18px N}.hero2{font:32px/39px M;margin-top:4px}.lead2{font:400 17px/22px N;margin-top:6px}.stack>.group+.group{margin-top:12px}.stat{font:21px/26px M}
.mg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.mt{border:1px solid;border-radius:18px;padding:12px}.mv{font:26px/32px M;margin-top:2px}`;
const sheet2 = (name, fn, title) => writeFileSync(`${name}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phone(fn, TYPICAL, LIGHT, `${title}\nCaso típico · claro`)}${phone(fn, LIMIT, LIGHT, `${title}\nCaso límite · claro (sin publicar)`)}${phone(fn, TYPICAL, DARK, `${title}\nCaso típico · oscuro`)}</body></html>`);
sheet2('d-frase', optD, '1 · El día en una frase');
sheet2('e-post', optE, '2 · Tu menú como lo ve la gente');
sheet2('f-tablero', optF, '3 · Tablero y pendientes');

// ───────── 1, segunda vuelta: el menú arriba y visual; editar las tarjetas ─────────
function menuVisual(d, c, photos = true) {
  if (!d.published) return '';
  const strip = photos
    ? `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${[0, 1, 2].map((i) => `<img src="${DISH[i]}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px">`).join('')}<div style="aspect-ratio:1;border-radius:12px;background:${c.fill};display:flex;align-items:center;justify-content:center;font:700 16px N;color:${c.sec}">+6</div></div>`
    : `<div class="s" style="color:${c.text}">Sopa de fideo, arroz rojo, mole con pollo, chiles rellenos, enchiladas verdes y 4&nbsp;más</div>`;
  return `<div class="group padded" style="background:${c.surface};border-color:${c.line};margin-top:24px"><div class="ph" style="margin-bottom:10px"><div><div class="t" style="color:${c.text}">Menú del día · $120</div><div class="note" style="color:${c.sec}">Lo ven hoy · 9&nbsp;platillos</div></div>${chev(c)}</div>${strip}</div>`;
}
function optD2(d, c, photos = true) {
  const base = optD(d, c);
  // Quita «Tu menú de hoy» de abajo y pone el menú, visual, bajo la frase.
  const cut = base.split(label('Tu menú de hoy', c))[0];
  const withMenu = cut.replace(/(<div style="height:24px"><\/div>)/, (m) => menuVisual(d, c, photos) + m);
  const lo = label('Lo de hoy', c);
  return withMenu.replace(lo, () => `<div class="label" style="color:${c.sec};margin-top:24px;display:flex;justify-content:space-between;margin-right:12px"><span>Lo de hoy</span><span style="color:${c.accent}">Editar</span></div>`)
    + label('También', c) + group(row(tile(ic('time-outline', 22, c.sec), c), `<div class="t" style="color:${c.text}">Cuándo hay más interés</div>${sub(d.peak, c)}`, c, { chevron: true }), c);
}
function editCards(d, c) {
  const item = (on, icon, t, s, pro) => `<div class="row"><div class="lead" style="align-self:center">${tile(ic(on ? 'checkmark-circle' : 'ellipse-outline', 24, on ? c.accent : c.mute), c, 'transparent')}</div><div class="body"><div class="t" style="color:${c.text};display:flex;align-items:center;gap:6px">${ic(icon, 14, c.sec)}${t}${pro ? `<span class="note" style="color:${c.mute};font-weight:400"> · Pro</span>` : ''}</div>${sub(s, c)}</div></div>`;
  return `<div style="display:flex;align-items:center;justify-content:space-between;padding:0 0 8px"><div style="width:44px;height:44px;border-radius:50%;background:${c.glass};border:1px solid ${c.edge};display:flex;align-items:center;justify-content:center">${ic('close', 22, c.text)}</div><div class="t" style="color:${c.text};font-size:17px">Editar Hoy</div><div style="height:36px;padding:0 14px;border-radius:9px;background:${c.accent};color:#fff;font:700 15px/36px N">Listo</div></div>`
    + `<div class="note" style="color:${c.sec};margin:8px 12px 0">Elige qué ves en Hoy y en qué orden. Mantén presionada una tarjeta para&nbsp;moverla.</div>`
    + label('En Hoy', c) + group([
      item(true, 'bar-chart', 'Vistas por hora', 'Hoy contra un día normal'),
      item(true, 'person-add', 'Seguidores', 'Quién empezó a seguirte'),
      item(true, 'heart', 'Lo que más gusta', 'Tus platillos con más me gusta'),
      item(true, 'star', 'Reseñas', 'La última y cuántas llegaron'),
      item(true, 'time-outline', 'Cuándo hay más interés', 'Día y hora con más vistas', true),
    ].join(''), c)
    + label('Fuera de Hoy', c) + group([
      item(false, 'megaphone-outline', 'Tus avisos', 'Cuántos vieron tu último aviso'),
      item(false, 'calendar-outline', 'Tu semana', 'Vistas de los últimos 7 días'),
    ].join(''), c);
}
const sheet3 = () => writeFileSync('g-frase-2.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phone((d, c) => optD2(d, c, true), TYPICAL, LIGHT, '1 · Segunda vuelta\nCon fotos · claro')}${phone((d, c) => optD2(d, c, false), TYPICAL, LIGHT, '1 · Segunda vuelta\nSin fotos de platillos · claro')}${phone((d, c) => optD2(d, c, true), LIMIT, LIGHT, '1 · Segunda vuelta\nCaso límite · sin publicar')}${phone((d, c) => optD2(d, c, true), TYPICAL, DARK, '1 · Segunda vuelta\nCon fotos · oscuro')}${phone(editCards, TYPICAL, LIGHT, 'Editar Hoy\n(al tocar «Editar»)')}</body></html>`);
sheet3();

// ───────── 1, tercera vuelta (Jev 20 dic): número arriba, pendientes, «Usar de nuevo», carta fija ─────────
function head3(d, c, sub3) {
  const diff = d.views - d.usual, up = diff >= 0;
  return `<div style="padding:4px 12px 0"><div class="kick" style="color:${c.sec}">${d.dayLabel ?? 'Domingo 20 de diciembre'}</div><div style="display:flex;align-items:baseline;gap:8px;margin-top:2px;flex-wrap:wrap"><span style="font:44px/54px M;color:${c.text}">${n(d.views)}</span><span class="unit" style="color:${c.sec}">${sub3 ?? 'vistas hoy'}</span></div><div class="cmp" style="color:${c.sec};font-weight:400">${ic(up ? 'arrow-up' : 'arrow-down', 15, up ? c.accent : c.sec, 'margin-right:4px')}${n(Math.abs(diff))} ${up ? 'más' : 'menos'} que un ${d.weekday}&nbsp;normal</div></div>`;
}
const photoStrip = (c, more = '+6') => `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${[0, 1, 2].map((i) => `<img src="${DISH[i]}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px">`).join('')}<div style="aspect-ratio:1;border-radius:12px;background:${c.fill};display:flex;align-items:center;justify-content:center;font:700 16px N;color:${c.sec}">${more}</div></div>`;
const cbtn = (t, c, tone) => `<span style="height:36px;padding:0 14px;border-radius:9px;font:700 15px/36px N;display:inline-block;${tone === 'accent' ? `background:${c.accent};color:#fff` : `background:${c.fill};color:${c.text}`}">${t}</span>`;
function menuCard3(d, c, kind) {
  const box = (inner) => `<div class="group padded" style="background:${c.surface};border-color:${c.line};margin-top:24px">${inner}</div>`;
  if (kind === 'carta') return box(`<div class="ph" style="margin-bottom:10px"><div><div class="t" style="color:${c.text}">Tu carta</div><div class="note" style="color:${c.sec}">La ven siempre · 14&nbsp;platillos</div></div>${chev(c)}</div>${photoStrip(c, '+11')}<div style="display:flex;gap:8px;margin-top:12px">${cbtn('Se acabó algo', c)}${cbtn('Hoy no abro', c)}</div>`);
  if (!d.published) return box(`<div class="t" style="color:${c.text}">Todavía no publicas lo de&nbsp;hoy</div><div class="note" style="color:${c.sec};margin-bottom:10px">La última vez: Menú del día · jueves 17 · 9&nbsp;platillos</div>${photoStrip(c)}<div style="display:flex;gap:8px;margin-top:12px;align-items:center">${cbtn('Usar de nuevo', c, 'accent')}${cbtn('Hoy no abro', c)}</div>`);
  return box(`<div class="ph" style="margin-bottom:10px"><div><div class="t" style="color:${c.text}">Menú del día · $120</div><div class="note" style="color:${c.sec}">Lo ven hoy · 9&nbsp;platillos</div></div>${chev(c)}</div>${photoStrip(c)}<div style="display:flex;gap:8px;margin-top:12px">${cbtn('Se acabó algo', c)}</div>`);
}
function pendientes(d, c) {
  return label('Para hoy', c) + group([
    row(avatars([d.review.name], c), `<div class="s" style="color:${c.text}">Contesta a <b>${d.review.name.replace(/ (\S+)$/, "&nbsp;$1")}</b></div>${sub(`${d.review.stars} estrellas · «${d.review.text}»`, c, true)}`, c, { chevron: true }),
    row(tile(ic('calendar-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Deja listo lo de&nbsp;mañana</div>${sub('Sale solo a las 9:00', c)}`, c, { chevron: true }),
  ].join(''), c);
}
function personas3(d, c) {
  return label('Lo de hoy', c) + group([
    row(avatars(d.followers, c), `<div class="s" style="color:${c.text}"><b>${d.followers[0]}</b> y <b>${d.followers[1]}</b> empezaron a&nbsp;seguirte</div>${sub(`${n(d.followersTotal)} seguidores`, c)}`, c, { chevron: true }),
    row(tile(ic('heart', 22, c.accent), c), `<div class="s" style="color:${c.text}">${n(d.likes)} me gusta en tus&nbsp;platillos</div>${sub(d.liked.map(([x, l]) => `${x} ${n(l)}`).join(' · '), c)}`, c, { chevron: true }),
  ].join(''), c);
}
function chart3(d, c) {
  return `<div class="label" style="color:${c.sec};margin-top:24px;display:flex;justify-content:space-between;margin-right:12px"><span>Vistas por hora</span><span style="color:${c.sec};font-weight:400">Editar</span></div>` + group(hourChart(d, c, 90), c, true);
}
function opt3(d, c, kind = 'diario') {
  return head3(d, c) + menuCard3(d, c, kind) + pendientes(d, c) + personas3(d, c) + chart3(d, c);
}
const sheet4 = () => writeFileSync('h-frase-3.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phone((d, c) => opt3(d, c), TYPICAL, LIGHT, 'Fonda que cambia diario\nYa publicó · claro')}${phone((d, c) => opt3({ ...d, published: false }, c), TYPICAL, LIGHT, 'Fonda que cambia diario\nTodavía no publica · claro')}${phone((d, c) => opt3(d, c, 'carta'), { ...TYPICAL, views: 212, usual: 190 }, LIGHT, 'Taquería o restaurante con carta fija\nclaro')}${phone((d, c) => opt3(d, c), LIMIT, LIGHT, 'Caso límite\n12,480 vistas, nombres largos')}${phone((d, c) => opt3(d, c), TYPICAL, DARK, 'Fonda que cambia diario\nYa publicó · oscuro')}</body></html>`);
sheet4();

// ───────── tercera vuelta con usuarios y la reseña contestada ─────────
const H_TYP = { followers: ['caro.mtz', 'ivan.rmz'], review: { ...TYPICAL.review, name: 'pilar.nav' } };
const H_LIM = { followers: ['mafer.delosangeles.g', 'juanpablo.hdz.villasen'], review: { ...LIMIT.review, name: 'lupita.concepcion.rdz' } };
function opt3b(d, c, kind = 'diario', answered = false) {
  let html = head3(d, c) + menuCard3(d, c, kind);
  if (!answered) html += pendientes(d, c);
  else html += label('Para hoy', c) + group(row(tile(ic('calendar-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Deja listo lo de&nbsp;mañana</div>${sub('Sale solo a las 9:00', c)}`, c, { chevron: true }), c);
  const extra = answered ? row(avatars([d.review.name], c), `<div class="s" style="color:${c.text}"><b>${d.review.name}</b> te dejó ${d.review.stars}&nbsp;estrellas</div>${sub(`Contestaste · «${d.review.text}»`, c, true)}`, c, { chevron: true }) : '';
  html += personas3(d, c).replace(/<\/div>$/, `${extra}</div>`);
  return html + chart3(d, c);
}
writeFileSync('i-frase-3b.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phone((d, c) => opt3b(d, c), { ...TYPICAL, ...H_TYP }, LIGHT, 'Con usuarios\nReseña por contestar · claro')}${phone((d, c) => opt3b(d, c, 'diario', true), { ...TYPICAL, ...H_TYP }, LIGHT, 'Con usuarios\nReseña ya contestada · claro')}${phone((d, c) => opt3b(d, c), { ...LIMIT, ...H_LIM }, LIGHT, 'Con usuarios\nCaso límite (usuarios de 22 a 24)')}${phone((d, c) => opt3b(d, c, 'diario', true), { ...TYPICAL, ...H_TYP }, DARK, 'Con usuarios\nReseña ya contestada · oscuro')}</body></html>`);

// ───────── cuarta vuelta: correcciones del cotejo con toda la app (20 dic) ─────────
// Personas que abrieron la ficha; «Partir del último»; «Hoy cierras»; negocio nuevo; varias
// reseñas; mañana según `nextPublishSlot`; gráfica y mejor hora gratis (Jev); «Se acabó» en carta.
const faces4 = (k, c, start = 0) => {
  if (k === 1) return `<img src="${FACES[start % 5]}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;display:block">`;
  return `<div class="avs">${[0, 1].map((i) => `<img src="${FACES[(start + i) % 5]}" class="av av${i}" style="object-fit:cover;box-shadow:0 0 0 2px ${c.surface}">`).join('')}</div>`;
};
function head4(d, c) {
  const diff = d.views - d.usual, up = diff >= 0;
  const cmp = d.isNew ? `<div class="note" style="color:${c.sec};margin-top:2px">Tu primera semana: la comparación llega en&nbsp;7&nbsp;días</div>`
    : `<div class="cmp" style="color:${c.sec};font-weight:400">${ic(up ? 'arrow-up' : 'arrow-down', 15, up ? c.accent : c.sec, 'margin-right:4px')}${n(Math.abs(diff))} ${up ? 'más' : 'menos'} que un ${d.weekday}&nbsp;normal</div>`;
  return `<div style="padding:4px 12px 0"><div class="kick" style="color:${c.sec}">Domingo 20 de diciembre</div><div style="display:flex;align-items:baseline;gap:8px;margin-top:2px;flex-wrap:wrap"><span style="font:44px/54px M;color:${c.text}">${n(d.views)}</span><span class="unit" style="color:${c.sec}">${d.views === 1 ? 'persona' : 'personas'}</span></div><div class="s" style="color:${c.text};margin-top:-2px">abrieron tu ficha&nbsp;hoy</div>${cmp}</div>`;
}
function menuCard4(d, c, kind) {
  const box = (inner) => `<div class="group padded" style="background:${c.surface};border-color:${c.line};margin-top:24px">${inner}</div>`;
  const top = (t, s) => `<div class="ph" style="margin-bottom:10px"><div><div class="t" style="color:${c.text}">${t}</div><div class="note" style="color:${c.sec}">${s}</div></div>${chev(c)}</div>`;
  if (kind === 'cerrado') return box(`<div class="ph"><div><div class="t" style="color:${c.text}">Hoy cierras</div><div class="note" style="color:${c.sec}">Avisaste «Hoy no abrimos» a tus 48&nbsp;seguidores</div></div>${chev(c)}</div>`);
  if (kind === 'carta') return box(top('Tu carta', 'La ven siempre · 14&nbsp;platillos') + photoStrip(c, '+11') + `<div style="display:flex;gap:8px;margin-top:12px">${cbtn('Se acabó algo', c)}${cbtn('Hoy no abro', c)}</div>`);
  if (kind === 'nuevo') return box(top('Menú del día · $120', 'Lo ven hoy · 9&nbsp;platillos') + photoStrip(c) + `<div style="display:flex;gap:8px;margin-top:12px">${cbtn('Se acabó algo', c)}</div>`);
  if (!d.published) return box(`<div class="t" style="color:${c.text}">Todavía no publicas lo de&nbsp;hoy</div><div class="note" style="color:${c.sec};margin-bottom:10px">La última vez: Menú del día · jueves 17 · 9&nbsp;platillos</div>${photoStrip(c)}<div style="display:flex;gap:8px;margin-top:12px;align-items:center">${cbtn('Partir del último', c, 'accent')}${cbtn('Hoy no abro', c)}</div>`);
  return box(top('Menú del día · $120', 'Lo ven hoy · 9&nbsp;platillos') + photoStrip(c) + `<div style="display:flex;gap:8px;margin-top:12px">${cbtn('Se acabó algo', c)}</div>`);
}
function pend4(d, c, kind) {
  const rows = [];
  if (kind === 'nuevo') rows.push(row(tile(ic('arrow-redo-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Comparte tu&nbsp;menú</div>${sub('Mándalo por WhatsApp o&nbsp;Instagram', c)}`, c, { chevron: true }));
  if (d.reviews > 1) rows.push(row(faces4(2, c, 2), `<div class="s" style="color:${c.text}">Contesta ${d.reviews}&nbsp;reseñas</div>${sub(`La última, de <b>${d.review.name}</b>: «${d.review.text}»`, c, true)}`, c, { chevron: true }));
  else if (d.reviews === 1) rows.push(row(faces4(1, c, 2), `<div class="s" style="color:${c.text}">Contesta a <b>${d.review.name}</b></div>${sub(`${d.review.stars} estrellas · «${d.review.text}»`, c, true)}`, c, { chevron: true }));
  if (d.tomorrow) rows.push(row(tile(ic('calendar-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Deja listo lo de&nbsp;mañana</div>${sub(`Sale solo mañana a las ${d.tomorrow}`, c)}`, c, { chevron: true }));
  return rows.length ? label('Para hoy', c) + group(rows.join(''), c) : '';
}
function people4(d, c) {
  if (!d.followers.length) return '';
  return label('Lo de hoy', c) + group([
    row(faces4(d.followers.length, c), `<div class="s" style="color:${c.text}">${d.followers.length > 1 ? `<b>${d.followers[0]}</b> y <b>${d.followers[1]}</b> empezaron` : `<b>${d.followers[0]}</b> empezó`} a&nbsp;seguirte</div>${sub(`${n(d.followersTotal)} ${d.followersTotal === 1 ? 'seguidor' : 'seguidores'}`, c)}`, c, { chevron: true }),
    d.likes ? row(tile(ic('heart', 22, c.accent), c), `<div class="s" style="color:${c.text}">${n(d.likes)} me gusta en tus&nbsp;platillos</div>${sub(d.liked.map(([x, l]) => `${x} ${n(l)}`).join(' · '), c)}`, c, { chevron: true }) : '',
  ].join(''), c);
}
function chart4(d, c) {
  if (d.isNew) return label('A qué hora te abren', c) + group(hourChart({ ...d, weekday: 'día' }, c, 90).replace(/<span style="color:[^"]+;display:flex;align-items:center;gap:6px"><i style="width:14px;border-top[^]*?<\/span>/, ''), c, true);
  return label('A qué hora te abren', c) + group(`<div style="padding:12px">${hourChart(d, c, 90)}</div>` + row(tile(ic('time-outline', 22, c.sec), c), `<div class="t" style="color:${c.text}">Cuándo hay más interés</div>${sub(d.peak, c)}`, c, { chevron: true }), c);
}
function opt4(d, c, kind = 'diario') {
  if (kind === 'cerrado') return head4(d, c) + menuCard4(d, c, kind) + people4(d, c);
  return head4(d, c) + menuCard4(d, c, kind) + pend4(d, c, kind) + people4(d, c) + chart4(d, c);
}
const T4 = { ...TYPICAL, ...H_TYP, reviews: 1, tomorrow: '8:00' };
const L4 = { ...LIMIT, ...H_LIM, reviews: 3, tomorrow: '10:30' };
const NEW4 = { ...TYPICAL, views: 7, isNew: true, followers: ['caro.mtz'], followersTotal: 1, likes: 0, reviews: 0, tomorrow: '8:00' };
writeFileSync('j-cotejo.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phone((d, c) => opt4(d, c), T4, LIGHT, 'Fonda que cambia diario\nYa publicó · claro')}${phone((d, c) => opt4({ ...d, published: false }, c), { ...T4, reviews: 3 }, LIGHT, 'Fonda · todavía no publica\n3 reseñas por contestar')}${phone((d, c) => opt4(d, c, 'carta'), { ...T4, views: 212, usual: 190, tomorrow: null }, LIGHT, 'Taquería o restaurante con carta\n(sin «mañana»: la carta no se programa)')}${phone((d, c) => opt4(d, c, 'cerrado'), { ...T4, views: 9, usual: 61 }, LIGHT, 'Hoy cierra\n(mandó «Hoy no abro»)')}${phone((d, c) => opt4(d, c, 'nuevo'), NEW4, LIGHT, 'Negocio nuevo\nprimera semana')}${phone((d, c) => opt4({ ...d, published: false }, c), L4, LIGHT, 'Caso límite\n12,480 personas, usuarios largos')}${phone((d, c) => opt4(d, c), T4, DARK, 'Fonda · ya publicó\noscuro')}</body></html>`);

// ───────── Crear y Menús por segmento (20 dic) ─────────
const screen = (title, inner, c, close = true) => `${close ? `<div style="height:44px;display:flex;align-items:center"><div style="width:44px;height:44px;border-radius:50%;background:${c.glass};border:1px solid ${c.edge};display:flex;align-items:center;justify-content:center">${ic('close', 22, c.text)}</div></div>` : ''}<div style="font:32px/39px M;color:${c.text};margin:4px 0 0">${title}</div>${inner}`;
const box = (inner, c, extra = '') => `<div class="group padded" style="background:${c.surface};border-color:${c.line};${extra}">${inner}</div>`;
const lab = (t, c, top = 24) => `<div class="label" style="color:${c.sec};margin-top:${top}px">${t}</div>`;
const iconT = (name, c, color) => tile(ic(name, 22, color ?? c.sec), c);
const hero = (icon, t, s, c, h = 160) => box(`<div style="min-height:${h - 24}px;display:flex;flex-direction:column;justify-content:flex-end">${iconT(icon, c, c.accent)}<div style="font:700 21px/26px N;color:${c.text};margin-top:16px">${t}</div><div class="note" style="color:${c.sec};margin-top:4px">${s}</div></div>`, c);
const pair = (a, b, c) => `<div style="display:flex;gap:12px;margin-top:12px">${[a, b].map(([i, t, s]) => box(`<div style="min-height:88px;display:flex;flex-direction:column;justify-content:flex-end">${ic(i, 20, c.text)}<div class="t" style="color:${c.text};margin-top:8px">${t}</div><div class="note" style="color:${c.sec}">${s}</div></div>`, c, 'flex:1')).join('')}</div>`;
const lastHero = (c) => box(`<div class="ph" style="margin-bottom:10px"><div><div style="font:700 21px/26px N;color:${c.text}">Partir del último</div><div class="note" style="color:${c.sec};margin-top:2px">Menú del día · jueves 17 · 9&nbsp;platillos</div></div>${chev(c)}</div>${photoStrip(c)}<div class="note" style="color:${c.sec};margin-top:10px">Cambias lo que no hay y&nbsp;publicas.</div>`, c);
function crearHoy(d, c) {
  return screen('Crear', lab('Menú de hoy', c, 16) + lastHero(c) + pair(['camera-outline', 'Tomar foto', 'El pizarrón o una hoja'], ['create-outline', 'Escribir a mano', 'Platillo por platillo'], c)
    + `<div style="margin-top:12px">${group(row(iconT('images-outline', c), `<div class="t" style="color:${c.text}">Elegir de Fotos</div>${sub('Una o varias hojas', c)}`, c, { chevron: true }) + row(iconT('calendar-outline', c), `<div class="t" style="color:${c.text}">Para mañana</div>${sub('Sale solo mañana a las 8:00', c)}`, c, { chevron: true }), c)}</div>`
    + lab('Avisos', c) + group(row(iconT('notifications-outline', c), `<div class="t" style="color:${c.text}">Avisar a quienes te siguen</div>${sub('Abrimos tarde, hoy no abrimos, cambio de&nbsp;horario', c)}`, c, { chevron: true }) + row(iconT('megaphone-outline', c), `<div class="t" style="color:${c.text}">Promoción</div>${sub('24 horas en tu ficha · te quedan 8 de 8', c)}`, c, { chevron: true }), c), c);
}
function crearCarta(d, c) {
  return screen('Crear', lab('Tu carta', c, 16) + box(`<div class="ph" style="margin-bottom:10px"><div><div style="font:700 21px/26px N;color:${c.text}">Editar tu carta</div><div class="note" style="color:${c.sec};margin-top:2px">La ven siempre · 14&nbsp;platillos</div></div>${chev(c)}</div>${photoStrip(c, '+11')}`, c)
    + pair(['camera-outline', 'Foto de la carta', 'Si cambió completa'], ['sparkles-outline', 'Especial de hoy', 'Algo que no está en la&nbsp;carta'], c)
    + lab('Avisos', c) + group(row(iconT('notifications-outline', c), `<div class="t" style="color:${c.text}">Avisar a quienes te siguen</div>${sub('Abrimos tarde, hoy no abrimos, cambio de&nbsp;horario', c)}`, c, { chevron: true }) + row(iconT('megaphone-outline', c), `<div class="t" style="color:${c.text}">Promoción</div>${sub('24 horas en tu ficha · te quedan 8 de 8', c)}`, c, { chevron: true }), c), c);
}
const dtile = (m, dd, c, on) => `<div class="date" style="background:${on ? c.accent : c.iconBg};color:${on ? '#fff' : c.text}"><span>${m}</span><b>${dd}</b></div>`;
const mrow = (lead, t, s, c) => row(lead, `<div class="t" style="color:${c.text}">${t}</div>${sub(s, c)}`, c);
function menusHoy(d, c) {
  return screen('Menús', lab('Lo que ven hoy', c, 16) + group(mrow(dtile('DIC', 20, c, true), 'Menú del día', 'Lo ven hoy · 9 platillos · $120', c), c)
    + lab('Tu carta', c) + group(mrow(iconT('book-outline', c), 'Carta', 'La ven siempre, abajo del menú del día · 6&nbsp;platillos', c), c)
    + lab('Esta semana', c) + group([mrow(dtile('DIC', 19, c), 'Menú del día', '9 platillos · $120', c), mrow(dtile('DIC', 18, c), 'Menú del día', '8 platillos · $120', c), mrow(dtile('DIC', 17, c), 'Menú navideño', '11 platillos · $180', c)].join(''), c), c, false);
}
function menusCarta(d, c) {
  return screen('Menús', lab('Tu carta', c, 16) + group(mrow(iconT('book-outline', c, c.accent), 'Carta', 'La ven siempre · 14 platillos · 1 se acabó hoy', c), c)
    + lab('Especiales', c) + group([mrow(dtile('DIC', 20, c, true), 'Pozole de los domingos', 'Lo ven hoy · 1 platillo · $95', c), mrow(dtile('DIC', 13, c), 'Pozole de los domingos', '1 platillo · $95', c)].join(''), c), c, false);
}
// Crear se abre a pantalla completa, sin barra; Menús lleva su pestaña elegida.
const phoneOn = (fn, d, c, cap, tab) => {
  const html = phone(fn, d, c, cap);
  if (tab === 'crear') return html.replace(/<div style="height:120px"><\/div>\s*<div class="tabs">[\s\S]*<\/div><\/div><\/div>$/, '<div style="height:32px"></div></div></div>');
  return html.replace('class="tb on" style="background:' + c.fill + '">' + ic('calendar', 24, c.accent) + '<span style="color:' + c.accent + '">Hoy</span>', 'class="tb">' + ic('calendar-outline', 24, c.text) + '<span style="color:' + c.text + '">Hoy</span>')
    .replace('class="tb">' + ic('book-outline', 24, c.text) + '<span style="color:' + c.text + '">Menús</span>', 'class="tb on" style="background:' + c.fill + '">' + ic('book', 24, c.accent) + '<span style="color:' + c.accent + '">Menús</span>');
};
writeFileSync('k-crear-menus.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phoneOn(crearHoy, TYPICAL, LIGHT, 'Crear (el «+») · la comida del día\nPartir del último arriba, con fotos', 'crear')}${phoneOn(crearCarta, TYPICAL, LIGHT, 'Crear (el «+») · la carta fija\nLa carta arriba; el especial aparte', 'crear')}${phoneOn(menusHoy, TYPICAL, LIGHT, 'Pestaña Menús · la comida del día\nLa carta en su propio grupo', 'menus')}${phoneOn(menusCarta, TYPICAL, LIGHT, 'Pestaña Menús · la carta fija\nLa carta primero; especiales abajo', 'menus')}${phoneOn(crearHoy, TYPICAL, DARK, 'Crear (el «+») · la comida del día\noscuro', 'crear')}</body></html>`);

// ───────── Crear y Menús desde cero: el recetario (Jev 20 dic: 54 % diario, 84 % carta) ─────────
const photoTile = (i, c, on) => `<div style="position:relative;width:44px;height:44px"><img src="${DISH[i % 3]}" style="width:44px;height:44px;border-radius:11px;object-fit:cover;display:block">${on === undefined ? '' : `<div style="position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:${on ? c.accent : c.surface};border:${on ? 'none' : `1.5px solid ${c.mute}`};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px ${c.surface}">${on ? ic('checkmark', 14, '#fff') : ''}</div>`}</div>`;
const emptyTile = (c, on) => `<div style="position:relative;width:44px;height:44px"><div style="width:44px;height:44px;border-radius:11px;background:${c.iconBg};display:flex;align-items:center;justify-content:center">${ic('camera-outline', 20, c.mute)}</div>${on === undefined ? '' : `<div style="position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;border-radius:50%;background:${on ? c.accent : c.surface};border:${on ? 'none' : `1.5px solid ${c.mute}`};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px ${c.surface}">${on ? ic('checkmark', 14, '#fff') : ''}</div>`}</div>`;
const dish = (i, name, meta, c, on, opts = {}) => row(i === null ? emptyTile(c, on) : photoTile(i, c, on), `<div class="t" style="color:${opts.out ? c.mute : c.text}${opts.out ? ';text-decoration:line-through' : ''}">${name}</div>${sub(meta, c)}`, c, { right: opts.price ? `<div class="s" style="color:${opts.out ? c.mute : c.text};margin-left:8px">${opts.out ? 'Se acabó' : opts.price}</div>` : '' });
const navBar = (left, title, right, c) => `<div style="height:44px;display:flex;align-items:center;justify-content:space-between"><div style="width:44px;height:44px;border-radius:50%;background:${c.glass};border:1px solid ${c.edge};display:flex;align-items:center;justify-content:center">${ic(left, 22, c.text)}</div><div class="t" style="color:${c.text};font-size:17px">${title}</div>${right}</div>`;
const search = (c, t = 'Buscar en tus platillos') => `<div style="height:44px;border-radius:11px;background:${c.fill};display:flex;align-items:center;gap:8px;padding:0 12px;margin-top:12px">${ic('search', 17, c.mute)}<span class="s" style="color:${c.mute}">${t}</span></div>`;
// 1 · El «+» abre un menú anclado (el de iOS, `action-sheet.tsx`), sin pantalla de en medio.
function plusMenu(d, c) {
  const base = head4(d, c) + menuCard4(d, c, 'diario') + pend4(d, c, 'diario');
  const item = (t, i, s) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:11px 16px;gap:16px"><div><div class="s" style="color:${c.text}">${t}</div>${s ? `<div class="note" style="color:${c.sec}">${s}</div>` : ''}</div>${ic(i, 20, c.text)}</div>`;
  const menu = `<div style="position:absolute;right:16px;bottom:112px;width:270px;border-radius:18px;background:${c.glass};backdrop-filter:blur(20px);border:1px solid ${c.edge};box-shadow:0 4px 12px rgba(0,0,0,.14);overflow:hidden">${item('Lo de hoy', 'checkmark-circle-outline', 'Palomea lo que hay')}${item('Foto del menú', 'camera-outline', 'Patio lo escribe')}<div style="height:8px;background:${c.fill}"></div>${item('Aviso', 'notifications-outline')}${item('Promoción', 'megaphone-outline', 'Te quedan 8 de 8')}</div>`;
  return `<div style="opacity:.35">${base}</div>${menu}`;
}
// 2 · Lo de hoy: tus platillos con lo de ayer palomeado.
function loDeHoy(d, c, long) {
  const nm = long ? ['Chiles en nogada con crema de nuez de Castilla', 'Pozole rojo de Guerrero estilo jueves'] : ['Mole con pollo', 'Chiles rellenos'];
  return navBar('close', 'Lo de hoy', `<div style="height:36px;padding:0 14px;border-radius:9px;background:${c.accent};color:#fff;font:700 15px/36px N">Publicar</div>`, c)
    + `<div class="note" style="color:${c.sec};margin:12px 12px 0">Ya están palomeados los del jueves. Quita lo que no hay y agrega lo&nbsp;nuevo.</div>`
    + search(c)
    + lab('Menú del día · $120', c) + group([
      dish(0, 'Sopa de fideo', 'La hiciste 31 veces', c, true),
      dish(null, 'Consomé de pollo', 'La última vez, hace 9 días', c, false),
      dish(1, 'Arroz rojo', 'La hiciste 40 veces', c, true),
    ].join(''), c)
    + lab('Guisados', c) + group([
      dish(2, nm[0], 'La hiciste 22 veces · 412 me gusta', c, true),
      dish(0, nm[1], 'La hiciste 18 veces', c, true),
      dish(1, 'Enchiladas verdes', 'La última vez, hace 3 semanas', c, false),
    ].join(''), c)
    + `<div style="margin-top:12px">${group(row(tile(ic('camera-outline', 22, c.accent), c), `<div class="t" style="color:${c.text}">Algo nuevo</div>${sub('Tómale foto o escríbelo', c)}`, c, { chevron: true }), c)}</div>`;
}
// 3 · Pestaña Platillos (antes Menús): todo lo que has hecho, por sección.
function platillosTab(d, c) {
  return `<div style="font:32px/39px M;color:${c.text};margin:4px 0 0">Platillos</div>` + search(c)
    + lab('Lo ven hoy · 9', c) + group([
      dish(0, 'Sopa de fideo', 'Menú del día · 31 veces', c, undefined, { price: '' }),
      dish(2, 'Mole con pollo', 'Guisados · 22 veces · 412 me gusta', c, undefined, { price: '' }),
      `<div class="row"><div class="lead"></div><div class="body note" style="color:${c.accent};font-weight:700">Ver los 9</div></div>`,
    ].join(''), c)
    + lab('Tu carta · la ven siempre', c) + group([
      dish(1, 'Agua de jamaica', 'Bebidas', c, undefined, { price: '$25' }),
      dish(null, 'Flan napolitano', 'Postres', c, undefined, { price: '$35' }),
    ].join(''), c)
    + lab('Los que más haces', c) + group([
      dish(1, 'Arroz rojo', 'Menú del día · 40 veces', c),
      dish(0, 'Chiles rellenos', 'Guisados · 18 veces', c),
    ].join(''), c);
}
// 4 · Carta fija: la carta es la pestaña; lo de hoy es marcar lo que se acabó.
function platillosCarta(d, c) {
  return `<div style="font:32px/39px M;color:${c.text};margin:4px 0 0">Platillos</div>` + search(c)
    + lab('Tacos · la ven siempre', c) + group([
      dish(0, 'Pastor', 'Orden de 5', c, undefined, { price: '$85' }),
      dish(1, 'Suadero', 'Orden de 5', c, undefined, { price: '$85', out: true }),
      dish(2, 'Campechano', 'Orden de 5', c, undefined, { price: '$90' }),
    ].join(''), c)
    + lab('Especial de hoy', c) + group(dish(0, 'Pozole de los domingos', 'Solo hoy · vuelve a tu lista mañana', c, undefined, { price: '$95' }), c)
    + `<div class="note" style="color:${c.sec};margin:8px 12px 0">Desliza un platillo para marcar que se acabó. Mañana vuelve&nbsp;solo.</div>`;
}
const phoneTab = (fn, d, c, cap, tab) => {
  let html = phone(fn, d, c, cap);
  if (tab === 'none') return html.replace(/<div style="height:120px"><\/div>\s*<div class="tabs">[\s\S]*<\/div><\/div><\/div>$/, '<div style="height:32px"></div></div></div>');
  html = html.replace('<span style="color:' + c.text + '">Menús</span>', '<span style="color:' + c.text + '">Platillos</span>');
  if (tab === 'platillos') html = html.replace('class="tb on" style="background:' + c.fill + '">' + ic('calendar', 24, c.accent) + '<span style="color:' + c.accent + '">Hoy</span>', 'class="tb">' + ic('calendar-outline', 24, c.text) + '<span style="color:' + c.text + '">Hoy</span>')
    .replace('class="tb">' + ic('book-outline', 24, c.text) + '<span style="color:' + c.text + '">Platillos</span>', 'class="tb on" style="background:' + c.fill + '">' + ic('book', 24, c.accent) + '<span style="color:' + c.accent + '">Platillos</span>');
  return html;
};
writeFileSync('l-recetario.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}</style></head><body>
${phoneTab(plusMenu, T4, LIGHT, '1 · Tocas «+»\nun menú anclado, sin pantalla de en medio', 'hoy')}${phoneTab((d, c) => loDeHoy(d, c), T4, LIGHT, '2 · «Lo de hoy» (fonda)\nlo del jueves ya palomeado', 'none')}${phoneTab(platillosTab, T4, LIGHT, '3 · Pestaña Platillos (antes Menús)\nla comida del día', 'platillos')}${phoneTab(platillosCarta, T4, LIGHT, '4 · Pestaña Platillos\ntaquería con carta fija', 'platillos')}${phoneTab((d, c) => loDeHoy(d, c, true), T4, DARK, '5 · «Lo de hoy» · nombres largos\noscuro', 'none')}</body></html>`);

// ───────── Recorrido completo, para explicarlo (20 dic) ─────────
const arrow = `<div style="align-self:center;font:700 40px N;color:#555;margin-top:-120px">→</div>`;
const step = (n, title, desc, html) => `<div class="col"><div style="font:700 22px/28px N;color:#111;margin:0 0 4px 4px">${n} · ${title}</div><div style="font:400 16px/21px N;color:#444;margin:0 0 12px 4px;min-height:42px">${desc}</div>${html.replace(/<div class="cap">[\s\S]*?<\/div>/, '')}</div>`;
const published = (d, c) => opt4(d, c);
writeFileSync('m-recorrido.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}body{gap:20px}</style></head><body>
${step('A', 'Abres la app: pestaña Hoy', 'Ya quedó (la imagen 7). Todavía no publicas: «Partir del último» o el «+» llevan a C.', phoneTab((d, c) => opt4({ ...d, published: false }, c), T4, LIGHT, '', 'hoy'))}${arrow}
${step('B', 'Tocas el «+» (abajo a la derecha)', 'Sale un menú chico encima. Tocas «Lo de hoy».', phoneTab(plusMenu, T4, LIGHT, '', 'hoy'))}${arrow}
${step('C', '«Lo de hoy»', 'Tus platillos, con los de la última vez ya palomeados. Quitas o pones palomitas y tocas Publicar.', phoneTab((d, c) => loDeHoy(d, c), T4, LIGHT, '', 'none'))}${arrow}
${step('D', 'Regresas a Hoy', 'Ya publicado: ves tu menú, quién te abre y lo que falta.', phoneTab(published, T4, LIGHT, '', 'hoy'))}
<div style="width:2px;background:#999;margin:60px 8px 0"></div>
${step('Aparte', 'Pestaña «Platillos»', 'Lo que hoy se llama «Menús». Todos tus platillos, para consultarlos o corregirlos.', phoneTab(platillosTab, T4, LIGHT, '', 'platillos'))}
</body></html>`);

// ───────── «Lo de hoy» sin platillos todavía (negocio nuevo) ─────────
function loDeHoyVacio(d, c) {
  return navBar('close', 'Lo de hoy', `<div style="height:36px;padding:0 14px;border-radius:9px;background:${c.fill};color:${c.mute};font:700 15px/36px N">Publicar</div>`, c)
    + `<div style="font:700 21px/26px N;color:${c.text};margin:24px 12px 0">Tu primer menú</div><div class="note" style="color:${c.sec};margin:4px 12px 0">Después de este, tus platillos se guardan aquí y cada día solo&nbsp;palomeas.</div>`
    + `<div style="margin-top:24px">${hero('camera-outline', 'Tómale foto a tu menú', 'El pizarrón, una hoja o la carta. Patio lo escribe&nbsp;solo.', c)}</div>`
    + pair(['images-outline', 'Elegir de Fotos', 'Una o varias hojas'], ['create-outline', 'Escribir a mano', 'Platillo por platillo'], c);
}
function homeNuevo(d, c) {
  return head4({ ...d, isNew: true, views: 0 }, c).replace('0</span><span class="unit" style="color:' + c.sec + '">personas', '0</span><span class="unit" style="color:' + c.sec + '">personas')
    + box(`<div class="t" style="color:${c.text}">Todavía no publicas lo de&nbsp;hoy</div><div class="note" style="color:${c.sec};margin-bottom:12px">Publica tu primer menú y quienes están cerca te&nbsp;encuentran.</div>${cbtn('Publicar mi primer menú', c, 'accent')}`, c, 'margin-top:24px')
    + label('Para hoy', c) + group(row(tile(ic('arrow-redo-outline', 22, c.sec), c), `<div class="s" style="color:${c.text}">Comparte tu&nbsp;ficha</div>${sub('Mándala por WhatsApp o&nbsp;Instagram', c)}`, c, { chevron: true }), c);
}
writeFileSync('n-vacio.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}${css2}body{gap:20px}</style></head><body>
${step('A', 'Negocio nuevo: Hoy', 'Todavía no hay platillos ni personas.', phoneTab(homeNuevo, { ...TYPICAL, followers: [] }, LIGHT, '', 'hoy'))}${arrow}
${step('B', '«Lo de hoy» la primera vez', 'Nada que palomear: foto, Fotos o a mano. Desde mañana ya palomeas.', phoneTab(loDeHoyVacio, TYPICAL, LIGHT, '', 'none'))}
${step('B', 'Oscuro', '', phoneTab(loDeHoyVacio, TYPICAL, DARK, '', 'none'))}
</body></html>`);
