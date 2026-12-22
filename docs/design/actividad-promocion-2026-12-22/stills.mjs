// Stills: los «me gusta» de la promoción en Actividad, antes y después (22 dic 2026).
// Uso: node docs/design/actividad-promocion-2026-12-22/stills.mjs <carpeta de salida>
// Copia de app/patio/[id].tsx (Mi Patio), app/resenas.tsx (Actividad), components/notice-card,
// post-actions, like-avatar-stack, group (Row, Lit, Tile) y glass-icon, con sus medidas.
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const OUT = process.argv[2] ?? '.';
const b64 = (p) => readFileSync(ROOT + p).toString('base64');
const G = JSON.parse(readFileSync(ROOT + 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'));
const ic = (name, size, color, extra = '') => {
  if (!G[name]) throw new Error(`Sin ícono ${name}`);
  return `<span class="ic" style="font-size:${size}px;width:${size}px;height:${size}px;color:${color};${extra}">&#${G[name]};</span>`;
};
const nw = (t) => t.replace(/ (\S+)$/, '&nbsp;$1');

const DARK = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)', fill: 'rgba(118,118,128,0.24)', iconBg: 'rgba(255,255,255,0.06)', accentSoft: 'rgba(255,106,61,0.18)', glass: 'rgba(20,20,22,0.55)', edge: 'rgba(255,255,255,0.20)', dark: true };
const LIGHT = { bg: '#F8F8F5', surface: '#FFFFFF', text: '#111214', sec: '#4A4A47', mute: '#8A8A85', accent: '#F2612F', line: 'rgba(0,0,0,0.12)', fill: 'rgba(118,118,128,0.12)', iconBg: 'rgba(17,18,20,0.04)', accentSoft: '#FBE7DD', glass: 'rgba(255,255,255,0.62)', edge: 'rgba(0,0,0,0.20)', dark: false };

const U = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&fit=crop`;
const PROMO = '1565299585323-38d6b0865b47';
const COVER = '1599020792689-9fde458e7e17';
const ENCH = '1534352956036-cd81e27dd615';
const POLLO = '1604908176997-125f25cc6f3d';
const ARRACHERA = '1504674900247-0877df9cc836';

// lib/patio-stats.ts (LIKE_PEOPLE) y lib/activity-feed.ts (formatLikeAuthors), con el número con comas.
const PEOPLE = ['Adriana G.', 'Beto L.', 'Claudia M.', 'Emilio R.', 'Fabiola S.', 'Gerardo T.', 'Hilda V.', 'Ignacio P.', 'Jazmín C.', 'Kevin D.', 'Lourdes N.', 'Mauricio B.', 'Nayeli O.', 'Óscar F.', 'Paola H.', 'Rocío A.', 'Samuel I.', 'Tania J.', 'Ulises E.', 'Vanesa Z.', 'Wendy U.', 'Ximena R.', 'Yahir M.', 'Zaira L.', 'Alonso T.', 'Brenda S.'];
const people = (start, count) => Array.from({ length: count }, (_, i) => PEOPLE[(start + i) % PEOPLE.length]);
const authorsLine = (names, total = names.length, short = false) => (total <= 1 ? names[0] : total === 2 ? `${names[0]} y ${names[1]}` : `${names[0]}, ${names[1]} y ${short ? compactText(total - 2) : (total - 2).toLocaleString('es-MX')} más`);
// La cuenta corta de la app (lib/compact-count.ts): 7 · 412 · 1.3k · 12.5k · 1.2M.
const compactText = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n));

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n));
// components/like-avatar-stack: hoy, dos caras y «+N»; propuesta, tres caras (la frase dice cuántos).
const avatar = (name, d, c) => `<div style="width:${d}px;height:${d}px;border-radius:50%;background:${c.iconBg};display:flex;align-items:center;justify-content:center;font:700 ${Math.max(11, d * 0.375)}px/1 N;color:${c.sec}">${name[0].toUpperCase()}</div>`;
function faces(names, total, c, size, plus) {
  const overflow = plus && total > 3;
  const avatarCount = overflow ? 2 : Math.min(total, 3);
  const slots = overflow ? 3 : avatarCount;
  const layout = slots <= 1 ? [[0, 0, size]]
    // Dos caras: hoy en diagonal hacia el corazón (lo tapa); propuesta, en la otra diagonal.
    : slots === 2 ? (() => { const d = size * 0.68; return plus ? [[0, 0, d], [size - d, size - d, d]] : [[0, size - d, d], [size - d, 0, d]]; })()
    : (() => { const d = size * 0.58; return [[0, 0, d], [size - d, 0, d], [0, size - d, d]]; })();
  let html = '';
  for (let i = 0; i < avatarCount; i++) {
    const [l, t, d] = layout[i];
    html += `<div style="position:absolute;left:${l - 2}px;top:${t - 2}px;width:${d + 4}px;height:${d + 4}px;border-radius:50%;background:${avatarCount > 1 ? c.surface : 'transparent'};display:flex;align-items:center;justify-content:center;z-index:${i}">${avatar(names[i], d, c)}</div>`;
  }
  if (overflow) {
    const [l, t, d] = layout[2];
    // «+N» como está hoy; o con la cuenta corta de la app (lib/compact-count), y aun más chico.
    const rest = total - 2;
    const label = plus === 'compact' || plus === 'tiny' ? compact(rest) : rest.toLocaleString('es-MX');
    const font = plus === 'tiny' ? 8 : Math.max(11, d * 0.34);
    html += `<div style="position:absolute;left:${l - 2}px;top:${t - 2}px;width:${d + 4}px;height:${d + 4}px;border-radius:50%;background:${c.surface};display:flex;align-items:center;justify-content:center;z-index:2"><div style="width:${d}px;height:${d}px;border-radius:50%;background:${c.iconBg};display:flex;align-items:center;justify-content:center;font:700 ${font}px/1 N;color:${c.sec};white-space:nowrap">+${label}</div></div>`;
  }
  const b = Math.round(size * 0.44);
  html += `<div style="position:absolute;right:-2px;bottom:-2px;width:${b}px;height:${b}px;border-radius:50%;background:${c.surface};display:flex;align-items:center;justify-content:center;z-index:5"><div style="width:${b - 4}px;height:${b - 4}px;border-radius:50%;background:${c.accent};display:flex;align-items:center;justify-content:center">${ic('heart', b * 0.5, '#FFFFFF')}</div></div>`;
  return `<div style="position:relative;width:${size}px;height:${size}px">${html}</div>`;
}

// components/group: Row (12 · recuadro · 12 · texto, 12 arriba y abajo), Lit (a 6, esquina 12; las
// seguidas se juntan) y Tile (alto ÷ 4).
function row(c, k, { lead, body, thumb, lit, joinAbove, joinBelow }) {
  const size = Math.round(44 * Math.min(Math.max(k, 1), 1.3));
  const r = (on) => (on ? 0 : 12);
  const litDiv = lit ? `<div style="position:absolute;top:${joinAbove ? 0 : 6}px;bottom:${joinBelow ? 0 : 6}px;left:6px;right:6px;background:${c.fill};border-radius:${r(joinAbove)}px ${r(joinAbove)}px ${r(joinBelow)}px ${r(joinBelow)}px"></div>` : '';
  return `<div style="position:relative;display:flex;gap:12px;padding-left:12px">${litDiv}
<div style="position:relative;padding-top:12px;width:${size}px;flex:none">${lead(size)}</div>
<div style="position:relative;flex:1;min-width:0;padding:12px 12px 12px 0;display:flex;align-items:flex-start;gap:8px;min-height:${size + 24}px">
<div style="flex:1;min-width:0;min-height:${size}px;display:flex;flex-direction:column;justify-content:center">${body}</div>
${thumb ? `<div style="width:${size}px;height:${size}px;border-radius:${size / 4}px;overflow:hidden;flex:none;background:${c.iconBg}"><img src="${U(thumb, 200)}" style="width:100%;height:100%;object-fit:cover;display:block"></div>` : ''}
</div></div>`;
}
const text = (c, k, html) => `<div style="font:400 ${15 * k}px/${20 * k}px N;color:${c.text}">${html}</div>`;
const when = (c, t) => `&nbsp;<span style="color:${c.mute}">${t}</span>`;

function likeRow(c, k, { names, total, dish, time, thumb, lit, joinAbove, joinBelow, plus, short }) {
  const verb = total === 1 ? 'le dio' : 'le dieron';
  const target = dish ? `<b>${dish}</b>` : 'tu promoción';
  return row(c, k, {
    lead: (size) => faces(names, total, c, size, plus),
    body: text(c, k, `<b>${authorsLine(names, total, short)}</b> ${verb} me gusta a ${target}${when(c, time)}`),
    thumb, lit, joinAbove, joinBelow,
  });
}
function reviewRow(c, k, { author, time, stars, note, tags, reply, lit }) {
  const starRow = `<div style="display:flex;gap:4px;margin-top:6px">${[1, 2, 3, 4, 5].map((i) => ic(i <= stars ? 'star' : 'star-outline', 12, i <= stars ? c.accent : c.mute)).join('')}</div>`;
  const tagRow = `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">${tags.map((tag) => `<span style="padding:5px 8px;border-radius:6px;background:${c.iconBg};font:400 ${11 * k}px/${14 * k}px N;color:${c.sec}">${tag}</span>`).join('')}</div>`;
  return row(c, k, {
    lead: (size) => `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${c.iconBg};display:flex;align-items:center;justify-content:center;font:700 ${size * 0.375}px/1 N;color:${c.sec}">${author[0]}</div>`,
    body: text(c, k, `<b>${author}</b> calificó tu menú${when(c, time)}`) + starRow
      + `<div style="margin-top:8px;font:400 ${15 * k}px/${20 * k}px N;color:${c.text}">${note}</div>` + tagRow
      + (reply ? `<div style="margin-top:8px;font:400 ${15 * k}px/${20 * k}px N;color:${c.sec}"><b style="color:${c.text}">Fonda Doña Rosa</b> ${reply}</div>` : ''),
    lit,
  });
}
const group = (c, rows) => `<div style="position:relative;background:${c.surface};border-radius:18px;overflow:hidden">${rows}<div style="position:absolute;inset:0;border:1px solid ${c.line};border-radius:18px;pointer-events:none"></div></div>`;

const statusBar = (color) => `<div style="position:absolute;left:0;right:0;top:0;height:54px;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:6px 28px 0 50px;color:${color}"><span style="font:600 17px/22px N">9:41</span><span style="display:flex;gap:6px;align-items:center">${ic('cellular', 16, color)}${ic('wifi', 17, color)}${ic('battery-full', 25, color)}</span></div>`;
const phone = (c, inner) => `<div style="position:relative;width:393px;height:852px;border-radius:28px;overflow:hidden;background:${c.bg};box-shadow:0 0 0 1px rgba(0,0,0,.12)">${inner}</div>`;

// Mi Patio: app/patio/[id].tsx con own (héroe de 320, círculos de vidrio arriba, la hoja a -26 y el aviso a 16).
const glassStyle = (c) => `border:${c.dark ? 1 : 0.5}px solid ${c.edge};backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);background:${c.glass}`;
const glass = (c, name, dot) => `<div style="position:relative;width:44px;height:44px"><div style="width:44px;height:44px;border-radius:22px;overflow:hidden;${glassStyle(c)};box-shadow:0 6px 16px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center">${ic(name, 20, c.text)}</div>${dot ? `<div style="position:absolute;top:8px;right:8px;width:8px;height:8px;border-radius:4px;background:${c.accent}"></div>` : ''}</div>`;
function promoCard(c) {
  const action = (icon, color, count, countColor) => `<div style="min-height:36px;display:flex;align-items:center;gap:6px">${ic(icon, 20, color)}${count ? `<span style="font:400 13px/18px N;color:${countColor};font-variant-numeric:tabular-nums">${count}</span>` : ''}</div>`;
  return `<div style="border-radius:10px;overflow:hidden;background:${c.accentSoft}">
<img src="${U(PROMO, 1080)}" style="width:100%;aspect-ratio:1;object-fit:cover;display:block">
<div style="display:flex;gap:16px;align-items:center;padding:4px 12px 0">${action('heart', c.mute, '186', c.sec)}${action('chatbubble-outline', c.text, '24', c.text)}${action('arrow-redo-outline', c.text)}</div>
<div style="display:flex;gap:8px;align-items:flex-start;padding:4px 12px 12px">${ic('megaphone-outline', 20, c.accent)}<div style="flex:1;min-width:0"><div style="font:400 15px/20px N;color:${c.text}">Agua de jamaica gratis con tu&nbsp;comida</div><div style="font:400 13px/18px N;color:${c.sec};margin-top:2px">De 1 a 4 de la tarde, con cualquier comida corrida. Una por&nbsp;persona.</div></div></div>
</div>`;
}
function miPatio(c, dot) {
  const hero = `<div style="position:relative;height:320px;background:url('${U(COVER, 1200)}') center/cover">
<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0.02) 0%,rgba(0,0,0,0.08) 62%,rgba(0,0,0,0.48) 100%)"></div>
<div style="position:absolute;left:16px;right:16px;top:67px;display:flex;align-items:center;justify-content:space-between;z-index:20">${glass(c, 'arrow-redo-outline')}<div style="display:flex;gap:8px">${glass(c, 'notifications-outline', dot)}${glass(c, 'settings-outline')}</div></div>
<div style="position:absolute;left:16px;right:16px;bottom:44px">
<div style="font:32px/39px M;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,0.25)">Fonda Doña&nbsp;Rosa</div>
<div style="margin-top:4px;min-height:36px;display:flex;align-items:center;justify-content:space-between;gap:16px"><span style="font:400 15px/20px N;color:rgba(255,255,255,0.86)"><b style="color:#fff">248</b> seguidores</span>
<span style="width:112px;height:36px;border-radius:9px;overflow:hidden;${glassStyle(c)};display:flex;align-items:center;justify-content:center;font:700 15px/20px N;color:${c.text}">Editar perfil</span></div>
</div></div>`;
  const card = `<div style="position:relative;margin-top:-26px;background:${c.bg};border-radius:26px 26px 0 0;padding:24px 16px 0"><div style="margin-top:-8px">${promoCard(c)}</div></div>`;
  return phone(c, statusBar('#FFFFFF') + hero + card);
}

// Actividad: app/resenas.tsx (barra de 52, contenido a 16, «Esta semana» y la caja).
function actividad(c, k, rows) {
  return phone(c, statusBar(c.text) + `<div style="padding-top:59px">
<div style="min-height:52px;padding:0 14px;display:flex;align-items:center"><div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">${ic('chevron-back', 20, c.text)}</div><div style="flex:1;text-align:center;font:700 ${17 * k}px/${22 * k}px N;color:${c.text}">Actividad</div><div style="width:44px"></div></div>
<div style="padding:4px 16px 0"><div style="padding:8px 12px;font:700 ${13 * k}px/${18 * k}px N;color:${c.sec}">Esta semana</div>${group(c, rows)}</div></div>`);
}

// El negocio de ejemplo (lib/patio-stats.ts, BUSINESS_LIKES; usePatioDetailController, DEMO_PROFILE_REVIEWS).
const MOLE = { names: people(0, 3), total: 18, dish: 'Mole con pollo', time: 'Hoy' };
const ENCHILADAS = { names: people(5, 3), total: 12, dish: 'Enchiladas verdes', time: 'Hoy', thumb: ENCH };
const POLLO_ROW = { names: people(10, 3), total: 9, dish: 'Pollo a la mexicana', time: '1d', thumb: POLLO };
const ARRACHERA_ROW = { names: people(15, 3), total: 7, dish: 'Arrachera', time: '2d', thumb: ARRACHERA };
const PROMO_ROW = { names: ['Ximena R.', 'Paola H.', 'Brenda S.'], total: 186, time: 'Hoy', thumb: PROMO };
const SOFIA = { author: 'Sofía R.', time: '1d', stars: 5, tags: ['Sabor casero', 'Buena porción'], note: 'El mole está muy bien servido y las tortillas llegan calientes. Regresaría por las enchiladas.', reply: 'Gracias, Sofía. El mole lo preparamos desde temprano; aquí te esperamos.' };
const MARIANA = { author: 'Mariana L.', time: '3d', stars: 5, tags: ['Menú variado'], note: 'Probé el chile relleno y el agua de horchata. Todo se sintió fresco.', lit: true };
const DIEGO = { author: 'Diego M.', time: '2d', stars: 4, tags: ['Precio justo', 'Servicio amable'], note: 'Comida sencilla y rica. Al mediodía se llena, pero avanzan rápido.', lit: true };

function feed(c, k, after) {
  const plus = !after;
  return [
    ...(after ? [likeRow(c, k, { ...PROMO_ROW, lit: true, joinBelow: true })] : []),
    likeRow(c, k, { ...MOLE, plus, lit: true, joinAbove: after, joinBelow: true }),
    likeRow(c, k, { ...ENCHILADAS, plus, lit: true, joinAbove: true }),
    reviewRow(c, k, SOFIA),
    likeRow(c, k, { ...POLLO_ROW, plus }),
    reviewRow(c, k, DIEGO),
    likeRow(c, k, { ...ARRACHERA_ROW, plus }),
    reviewRow(c, k, MARIANA),
  ].join('');
}

const css = `@font-face{font-family:M;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/Monument-Black.otf')})}@font-face{font-family:N;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Regular.otf')})}@font-face{font-family:N;font-weight:600 900;src:url(data:font/otf;base64,${b64('assets/fonts/prueba/NeueMontreal-Semibold.otf')})}@font-face{font-family:I;src:url(data:font/ttf;base64,${b64('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf')})}
*{box-sizing:border-box;margin:0}body{font-family:N;background:#d9d9d4;padding:32px;width:max-content}b{font-weight:700}
.ic{font-family:I;line-height:1;display:inline-flex;align-items:center;justify-content:center;font-style:normal;flex:none}
.grid{display:grid;gap:24px 24px;align-items:start}.rowcap{font:400 14px/19px N;color:#55554f;padding-top:12px}.rowcap b{display:block;font:700 17px/22px N;color:#111;margin-bottom:6px}.rowcap p{margin-top:8px}
.colcap{font:700 15px/20px N;color:#111;padding:0 0 0 4px}.cell{border-radius:28px;padding:16px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.top{font:700 22px/28px N;color:#111;margin-bottom:6px}.topsub{font:400 15px/20px N;color:#55554f;margin-bottom:24px;max-width:1100px}`;
const page = (file, title, sub, columns, grid) => writeFileSync(`${OUT}/${file}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="top">${title}</div><div class="topsub">${sub}</div><div class="grid" style="grid-template-columns:${columns}">${grid}</div>
<script>document.fonts.ready.then(()=>{document.body.dataset.size=Math.ceil(document.body.scrollWidth)+'x'+Math.ceil(document.body.scrollHeight)})</script></body></html>`);
const cap = (title, ...lines) => `<div class="rowcap"><b>${title}</b>${lines.map((line) => `<p>${nw(line)}</p>`).join('')}</div>`;

page('antes-despues', 'Los «me gusta» de tu promoción: antes y después',
  nw('Oscuro, como tu iPhone. Fonda Doña Rosa con su promoción de hoy (186 «me gusta»). Lo demás de las dos pantallas no cambia.'),
  '280px 393px 393px',
  `<div></div><div class="colcap">Tu ficha (Mi Patio)</div><div class="colcap">Actividad (la campana)</div>`
  + cap('Antes', 'Le dan «me gusta» a tu promoción y la campana no se prende.', 'En Actividad solo salen reseñas y platillos: de tu promoción, solo sube el número en tu ficha.')
  + miPatio(DARK, false) + actividad(DARK, 1, feed(DARK, 1, false))
  + cap('Después', 'La campana se prende y en Actividad sale quién, con la imagen de tu promoción, iluminado hasta que lo tocas (como los platillos).', 'Tocarlo abre tu ficha en la promoción mientras dura (24 horas); después, el panel «Me gusta».', 'El corazón de tu ficha se queda gris: el naranja quiere decir «le diste me gusta».', 'Las caras van sin «+16»: «+184» o «+12,478» no caben en el círculo y la frase ya dice cuántos (como Instagram). Igual en los platillos.')
  + miPatio(DARK, true) + actividad(DARK, 1, feed(DARK, 1, true)));

const CASES = [
  ['Una persona', { names: ['Ximena R.'], total: 1, time: 'Hoy', thumb: PROMO, lit: true }],
  ['Dos personas', { names: ['Ximena R.', 'Paola H.'], total: 2, time: 'Hoy', thumb: PROMO, lit: true }, 'En la otra diagonal: hoy el corazón tapa la segunda cara.'],
  ['186 · lo típico', { ...PROMO_ROW, lit: true }],
  ['Nombres largos y miles', { names: ['María Fernanda de los Ángeles R.', 'José Guadalupe Hernández T.', 'Brenda S.'], total: 12480, time: '3d', thumb: PROMO }, 'Ya visto: sin iluminar.'],
  ['Con «+N», como está hoy', { names: ['María Fernanda de los Ángeles R.', 'José Guadalupe Hernández T.', 'Brenda S.'], total: 12480, time: '3d', thumb: PROMO, plus: true }, 'El número no cabe en el círculo.'],
  ['Promoción sin imagen', { names: ['Wendy U.', 'Yahir M.', 'Zaira L.'], total: 16, time: '5d' }, 'Sin miniatura, como un platillo sin foto.'],
  ['Un platillo, igual', { ...ENCHILADAS, time: '6d' }, 'Las mismas tres caras.'],
];
const COLS = [[DARK, 1, 'Oscuro'], [LIGHT, 1, 'Claro'], [DARK, 1.3, 'Letra grande']];
page('casos', 'La fila nueva de Actividad en todos los casos',
  nw('De una persona a miles, nombres largos, sin imagen y un platillo. Oscuro, claro y letra grande.'),
  `220px ${COLS.map(() => '393px').join(' ')}`,
  `<div></div>${COLS.map(([, , name]) => `<div class="colcap">${name}</div>`).join('')}`
  + CASES.map(([name, data, note]) => cap(name, ...(note ? [note] : [])) + COLS.map(([c, k]) => `<div class="cell" style="background:${c.bg}">${group(c, likeRow(c, k, data))}</div>`).join('')).join(''));
const COUNTS = [[18, '18 personas'], [186, '186 · lo típico'], [12480, '12,480']];
const WAYS = [
  ['Como está hoy', 'full', 'Se sale del círculo desde «+184».'],
  ['Sintetizado', 'compact', 'Con la cuenta corta de la app: «+12.5k» y «+184» tampoco caben a 11 pt, lo mínimo de Apple.'],
  ['Sintetizado y más chico', 'tiny', 'Para que quepa, 8 pt: ya no se lee.'],
  ['Tres caras (la propuesta)', false, 'Sin número en el círculo: lo dice la frase, como Instagram.'],
];
page('numero', 'El número en las caras: ¿sintetizarlo o quitarlo?',
  nw('El círculo mide 25. A 11 pt, lo mínimo que pide Apple, caben dos dígitos.'),
  `220px ${COUNTS.map(() => '393px').join(' ')}`,
  `<div></div>${COUNTS.map(([, name]) => `<div class="colcap">${name}</div>`).join('')}`
  + WAYS.map(([name, way, note]) => cap(name, note) + COUNTS.map(([total]) => `<div class="cell" style="background:${DARK.bg}">${group(DARK, likeRow(DARK, 1, { names: ['Ximena R.', 'Paola H.', 'Brenda S.'], total, time: 'Hoy', thumb: PROMO, plus: way }))}</div>`).join('')).join(''));
const FINAL = [[18, '18'], [186, '186 · lo típico'], [1234, '1,234'], [12480, '12,480 · el límite']];
page('final', 'Sintetizado, como Instagram y YouTube',
  nw('Tres caras sin número (no cabe en el círculo) y la cuenta corta en la frase: 184 · 1.2k · 12.5k. Igual en los platillos.'),
  `220px ${COLS.map(() => '393px').join(' ')}`,
  `<div></div>${COLS.map(([, , name]) => `<div class="colcap">${name}</div>`).join('')}`
  + FINAL.map(([total, name]) => cap(name) + COLS.map(([c, k]) => `<div class="cell" style="background:${c.bg}">${group(c, likeRow(c, k, { names: ['Ximena R.', 'Paola H.', 'Brenda S.'], total, time: 'Hoy', thumb: PROMO, lit: true, short: true }))}</div>`).join('')).join(''));
console.log('ok');
