/* global __dirname */
// Un solo sistema (28 y 29 nov 2026, docs/HOMOLOGACION_2026-11-28.md y
// docs/BOTONES_Y_ESQUINAS_2026-11-29.md). Lee los estilos de todas las pantallas y falla
// si alguna usa otra medida, otra esquina u otro contorno. Si un caso de verdad lo
// necesita, se agrega aquí con su motivo; nunca se afloja la regla.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.tsx')) files.push(full);
  }
})(path.join(root, 'app'));
for (const name of fs.readdirSync(path.join(root, 'components'))) if (name.endsWith('.tsx')) files.push(path.join(root, 'components', name));

// El póster que se comparte (opción B, 1 dic 2026, docs/POSTER_2026-11-29.md): usa la
// escala del sistema, pero es una imagen siempre clara que va fuera de la app, con su
// propio margen de 28 (como `Layout.brand`) y su caja dibujada aparte. La entrada y la
// bienvenida entran a todas las reglas; su margen es `Layout.brand`.
const POSTER = /^components\/menu-poster-card\.tsx$/;

const sources = files.map((file) => {
  const rel = path.relative(root, file);
  return { rel, sf: ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX) };
});

function visit(callback) {
  for (const { rel, sf } of sources) {
    const at = (node) => `${rel}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`;
    (function walk(node) { callback({ node, sf, rel, at }); ts.forEachChild(node, walk); })(sf);
  }
}
function styleOf({ node, sf }) {
  if (!ts.isObjectLiteralExpression(node)) return null;
  const props = {};
  for (const prop of node.properties) if (ts.isPropertyAssignment(prop)) props[prop.name.getText(sf)] = prop.initializer.getText(sf);
  const name = ts.isPropertyAssignment(node.parent) ? node.parent.name.getText(sf) : '';
  const num = (key) => (props[key] !== undefined && /^-?[\d.]+$/.test(props[key]) ? Number(props[key]) : null);
  return { props, name, num };
}
function jsxOf({ node, sf }) {
  if (!ts.isJsxSelfClosingElement(node) && !ts.isJsxOpeningElement(node)) return null;
  const attrs = {}; let spread = false;
  for (const attr of node.attributes.properties) {
    if (ts.isJsxSpreadAttribute(attr)) spread = true;
    else attrs[attr.name.getText(sf)] = attr.initializer ? attr.initializer.getText(sf) : 'true';
  }
  return { tag: node.tagName.getText(sf), attrs, spread };
}
const theme = fs.readFileSync(path.join(root, 'lib/theme.tsx'), 'utf8');
const tokensOf = (name) => Object.fromEntries([...theme.slice(theme.indexOf(`export const ${name} `)).split('} as const')[0].matchAll(/^ {2}(\w+): ([\d.]+),/gm)].map((match) => [match[1], Number(match[2])]));

test('screen margin is 16 and a label starts at 28: no other side margins', () => {
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel)) return;
    // El aire adentro de un botón, de una ruleta o de una barra que se desliza no es margen.
    if (/cta|button|btn|enter|explore|follow|continue|finish|picker|^items$/i.test(style.name)) return;
    for (const key of ['paddingHorizontal', 'marginHorizontal', 'left', 'right', 'paddingLeft', 'paddingRight', 'marginLeft', 'marginRight']) {
      const value = style.num(key);
      // 32, un texto centrado; 28 sale de Layout.label.
      if (value !== null && value > 16 && value < 41 && value !== 32) wrong.push(`${context.at(context.node)} ${style.name} ${key} ${value}`);
    }
  });
  assert.deepEqual(wrong, []);
});

test('space comes from the scale', () => {
  const SCALE = new Set([0, 1, 2, 4, 6, 8, 12, 16, 24, 32, 48]);
  const OK = new Set([
    'app/patio/[id].tsx reviewReason paddingVertical 5', 'app/resenas.tsx tag paddingVertical 5', // la etiqueta de 24, con letra de 14 de alto
    'components/action-sheet.tsx content paddingVertical 5', 'components/action-sheet.tsx divider marginTop 5', 'components/foodie-filter-bar.tsx inlineContent paddingVertical 5', // el menú: 6 con el punto de su renglón
    'components/menu-composer.tsx undoBar paddingHorizontal 14', // el aviso que flota
    'components/search-field.tsx field paddingHorizontal 3', // para que la lupa empiece en 16
  ]);
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel)) return;
    for (const key of Object.keys(style.props)) {
      const value = /^(margin|padding)|^(gap|rowGap|columnGap)$/.test(key) ? style.num(key) : null;
      if (value !== null && !SCALE.has(Math.abs(value)) && !OK.has(`${context.rel} ${style.name} ${key} ${value}`)) wrong.push(`${context.at(context.node)} ${style.name} ${key} ${value}`);
    }
  });
  assert.deepEqual(wrong, []);
});

test('type uses the scale, one line height per size, no letter spacing of its own', () => {
  const LINE = { 10: 12, 11: 14, 12: 16, 13: 18, 15: 20, 16: 21, 17: 22 };
  // 10 en la barra de pestañas y en la cuenta de una insignia; 22, el código del correo.
  const SIZE_OK = { 'components/bottom-tab-bar.tsx label': 10, 'components/foodie-filter-bar.tsx activeCount': 10, 'components/email-code-form.tsx input': 22 };
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel)) return;
    // El mes del cuadrito de fecha, como la hoja de un calendario.
    const spacing = style.num('letterSpacing');
    if (spacing !== null && spacing !== 0 && context.rel !== 'components/date-tile.tsx') wrong.push(`${context.at(context.node)} ${style.name} espaciado ${spacing}`);
    if (style.props.textTransform) wrong.push(`${context.at(context.node)} ${style.name} ${style.props.textTransform}`);
    const size = style.num('fontSize');
    if (size === null) return;
    const key = `${context.rel} ${style.name}`;
    if (SIZE_OK[key] === size) return;
    if (size === 10 || !LINE[size]) wrong.push(`${context.at(context.node)} ${style.name} ${size}`);
    else if (style.num('lineHeight') !== null && style.num('lineHeight') !== LINE[size]) wrong.push(`${context.at(context.node)} ${style.name} ${size}/${style.num('lineHeight')}`);
  });
  assert.deepEqual(wrong, []);
});

test('a group title is written in lower case, like Apple', () => {
  const wrong = [];
  visit(({ node, sf, at }) => {
    if (!ts.isJsxElement(node) || node.openingElement.tagName.getText(sf) !== 'GroupLabel') return;
    const written = node.children.map((child) => (ts.isJsxText(child) ? child.getText(sf) : [...child.getText(sf).matchAll(/['`]([^'`]*)['`]/g)].map((match) => match[1]).join(' '))).join(' ');
    for (const text of written.match(/[A-ZÁÉÍÓÚÑ]{4,}/g) ?? []) wrong.push(`${at(node)} ${text}`);
  });
  assert.deepEqual(wrong, []);
});

test('icons come in six sizes', () => {
  const SIZES = new Set([12, 14, 16, 20, 22, 32]);
  const wrong = [];
  visit((context) => {
    const jsx = jsxOf(context);
    if (!jsx || POSTER.test(context.rel) || !/^(Ionicons|MaterialCommunityIcons|PatioGiros|PlaceIcon|BusinessCategoryIcon|PaymentIcon)$/.test(jsx.tag)) return;
    const size = /^\{([\d.]+)\}$/.exec(jsx.attrs.size ?? '');
    // El corazón grande que salta al dar me gusta a una foto o a la imagen de un aviso.
    // Y el giro de 24 en los aros de «sus lugares» de un perfil (25 dic 2026, ver su prueba).
    const exception = (context.rel === 'components/like-burst.tsx' && size?.[1] === '72') || (context.rel === 'components/profile-places.tsx' && size?.[1] === '24');
    if (size && !SIZES.has(Number(size[1])) && !exception) wrong.push(`${context.at(context.node)} ${size[1]}`);
  });
  assert.deepEqual(wrong, []);
});

// Cada ícono, con su dibujo en el centro de su caja (7 dic 2026; Parco: «las palomitas, en su
// recuadrito, desalineadas»). React Native centra la letra y algunos dibujos van corridos dentro
// de ella: las palomitas, 3 pt a la izquierda a 22. La tabla lib/icon-optics.ts sale de las
// fuentes (node scripts/design/icon-optics.mjs) y las piezas la aplican. Se mide como lo pinta
// iOS, con scripts/design/glyph-geometry.cjs.
test('every icon sits in the center of its box: the table comes from the fonts and the pieces apply it', () => {
  const geometry = require('../design/glyph-geometry.cjs');
  const regenerate = 'corre node scripts/design/icon-optics.mjs';
  const table = geometry.readTable();
  // Todo ícono que dibuja la app está en la tabla, con lo que miden las fuentes.
  const missing = [...geometry.iconNames(ts)].filter(([name]) => !(name in table)).map(([name, at]) => `${name} (${at[0]})`);
  assert.deepEqual(missing, [], `íconos sin medir: ${regenerate}`);
  const stale = Object.entries(table).filter(([name, shift]) => !geometry.isIcon(name) || String(geometry.correction(name)) !== String(shift)).map(([name]) => name);
  assert.deepEqual(stale, [], `la tabla no es la de las fuentes: ${regenerate}`);
  // Con la tabla, ninguno queda a medio punto del centro en un tamaño del sistema, en @2x ni en @3x.
  const off = [];
  for (const [name, shift] of Object.entries(table)) {
    for (const size of Object.values(geometry.iconSizes())) {
      for (const scale of geometry.SCALES) {
        const { dx, dy } = geometry.offsetAt(name, size, shift, scale);
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= geometry.VISIBLE) off.push(`${name} a ${size} en @${scale}x: ${dx.toFixed(2)}, ${dy.toFixed(2)}`);
      }
    }
  }
  assert.deepEqual(off, []);
  // Las piezas pasan cada ícono por iconCentering, con su nombre y su tamaño: lo que dibujan lo
  // eligen las pantallas. Los giros solo se dibujan con PatioGiros, que también.
  const PIECES = ['group', 'action-sheet', 'compact-button', 'choice', 'post-actions', 'glass-icon', 'icon-button', 'business-category-icon'].map((name) => `components/${name}.tsx`);
  const elements = geometry.iconElements(ts);
  assert.deepEqual(elements.filter((icon) => PIECES.includes(icon.rel) && !icon.centered).map((icon) => icon.at), []);
  assert.deepEqual(geometry.sourceFiles().filter((rel) => /PatioGiros\.ttf/.test(fs.readFileSync(path.join(root, rel), 'utf8'))), ['components/business-category-icon.tsx']);
  // En una pantalla, un ícono escrito que la tabla mueve también pasa por iconCentering.
  const loose = elements.filter((icon) => !icon.centered && icon.names.some((name) => String(table[name]) !== '0,0'));
  assert.deepEqual(loose.map((icon) => `${icon.at} ${icon.names.join(' ')}`), []);
});

test('pressing answers the same everywhere: a row lights up, 0.7 on controls, 0.85 on filled buttons', () => {
  // Sin bajar de opacidad: lo que se ilumina (fila, caja y renglón de menú) y el fondo que cierra una hoja.
  const LIGHTS = new Set(['components/group.tsx', 'components/action-sheet.tsx', 'components/library-sheet.tsx', 'components/foodie-filter-bar.tsx', 'components/list-editorial.tsx']); // la lista editorial se ilumina como fila (16 dic 2026)
  const wrong = [];
  visit((context) => {
    const jsx = jsxOf(context);
    if (!jsx || jsx.tag !== 'TouchableOpacity') return;
    const value = jsx.attrs.activeOpacity;
    if (!value && !jsx.spread) wrong.push(`${context.at(context.node)} sin activeOpacity`);
    else if (value && /^\{[\d.]+\}$/.test(value) && !['{0.7}', '{0.85}'].includes(value) && !(value === '{1}' && LIGHTS.has(context.rel))) wrong.push(`${context.at(context.node)} ${value}`);
  });
  assert.deepEqual(wrong, []);
});

test('every corner comes from the scale and has the curve of Apple', () => {
  // Redondo: personas, puntos, círculo de elegir, interruptor, cámara, mapa, vidrio y lo
  // que flota como cápsula. Lo demás sale de Radius (lib/theme).
  const CAPSULE = new Set([
    'components/bottom-tab-bar.tsx pill', 'components/bottom-tab-bar.tsx tab', 'components/bottom-tab-bar.tsx create', 'components/bottom-tab-bar.tsx createGlass', // la barra de abajo, su pestaña elegida y «Crear» a su lado
    'components/selection-actions.tsx bar', 'components/menu-composer.tsx undoBar', // barra de selección y «Deshacer»
    'components/toast.tsx toast', 'components/toast.tsx inner', 'app/patio/[id].tsx returnPill', 'app/patio/[id].tsx returnPillShadow', // avisos que flotan
    'components/foodie-filter-bar.tsx activeCount', // la cuenta de una insignia
    'components/comment-thread.tsx ', 'components/comment-thread.tsx capsuleSend', // el campo que flota abajo de Comentarios y su enviar (31 dic 2026)
    'app/entrada.tsx devBtn', // solo en desarrollo
  ]);
  // La cámara dibuja las cuatro esquinas de la hoja.
  const CAMERA = /^corner(TL|TR|BL|BR)$/;
  // El póster que se comparte y la caja de Patios que se arma por pedazos (la curva va en `cardSection`).
  const CURVE_ELSEWHERE = new Set(['app/favoritos.tsx cardTop', 'app/favoritos.tsx cardBottom', 'components/edge.tsx ', 'components/group.tsx ', 'components/date-tile.tsx ', 'components/patio-identity-icon.tsx ', 'components/business-logo-picker.tsx ']);
  const RADII = ['borderRadius', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'];
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel)) return;
    const key = `${context.rel} ${style.name}`;
    const radii = RADII.filter((name) => style.props[name] !== undefined);
    if (!radii.length || CAPSULE.has(key)) return;
    for (const name of radii) {
      const value = style.props[name];
      const size = style.num('width') ?? style.num('minWidth');
      const height = style.num('height') ?? style.num('minHeight');
      const radius = style.num(name);
      const circle = /^\(?(size|ringSize|badgeSize|slot\.circle)\b.*\/ 2$/.test(value) || (radius !== null && size !== null && size === height && Math.abs(radius * 2 - size) <= 1);
      const bar = radius !== null && radius <= 4; // agarre, barras de una gráfica, puntos
      if (circle || bar) continue;
      if (CAMERA.test(style.name) && radius === 8) continue;
      const scale = /^Radius\.\w+( - (RAIL|INSET|Layout\.screen|Layout\.inset))?$/.test(value) || /^(size|radius)( \/ 4)?$/.test(value) || radius === 17; // 17, el recuadro de 68 de una pantalla vacía
      if (!scale) wrong.push(`${context.at(context.node)} ${style.name} ${name} ${value}`);
      else if (style.props.borderCurve !== "'continuous'" && !CURVE_ELSEWHERE.has(key)) wrong.push(`${context.at(context.node)} ${style.name} sin curva`);
    }
  });
  assert.deepEqual(wrong, []);
});

test('glass fills its whole shape: the contour goes on top, never on the view that clips it', () => {
  // QA de Parco, 22 dic 2026 («los botones quedan mal, vienen cortados»): React Native acomoda a los
  // hijos de una vista adentro de su contorno, así que con el contorno en la vista que recorta, el
  // vidrio de adentro quedaba a 1 de la orilla: el círculo de la ficha se veía cortado arriba, abajo y
  // a los lados, y el botón «IA» del buscador quedaba a 4 de un lado y a 3 de arriba. El contorno va
  // encima: `Edge` en lo que flota, `Contour` en buscador, filtros y campos.
  const glass = new Set(sources.filter(({ sf }) => /<BlurView/.test(sf.getFullText())).map(({ rel }) => rel));
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || !glass.has(context.rel) || style.props.overflow !== "'hidden'") return;
    const text = context.node.getText(context.sf);
    if (/floatingEdge\(/.test(text) || (style.props.borderWidth && style.props.borderWidth !== '0')) wrong.push(`${context.at(context.node)} ${style.name}`);
  });
  assert.deepEqual(wrong, []);
  // `floatingEdge` en el estilo solo donde nada de adentro se recorta: su pieza, el anillo que ya va
  // en su propia vista encima del vidrio y dos que flotan con fondo propio.
  const EDGE_IN_STYLE = new Set([
    'components/edge.tsx',
    'components/rename-dialog.tsx',
  ]);
  assert.deepEqual(sources.filter(({ rel, sf }) => /floatingEdge\(/.test(sf.getFullText()) && !EDGE_IN_STYLE.has(rel)).map(({ rel }) => rel), []);
  const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
  // El círculo de vidrio: el contorno encima, con la curva del círculo que lo recorta.
  assert.match(read('components/glass-icon.tsx'), /<Edge radius=\{22\} round onPhoto=\{onPhoto\} \/>\n {6}<\/TouchableOpacity>/);
  assert.match(read('components/edge.tsx'), /borderCurve: round \? 'circular' : 'continuous'/);
  // El buscador: lo de adentro a 3 de la orilla por los cuatro lados (50 − 44 = 6).
  const search = read('components/search-field.tsx');
  assert.equal((search.match(/<Contour radius=\{Radius\.control\} \/>/g) ?? []).length, 2, 'both forms of the search field');
  assert.match(search, /paddingHorizontal: INSET \}/);
  assert.match(search, /export const INSET = 3;/);
  // Los filtros del Mapa: su contorno, encima del vidrio y debajo de su cuenta.
  assert.equal((read('components/foodie-filter-bar.tsx').match(/<Contour radius=\{Radius\.filter\} \/>/g) ?? []).length, 5);
  assert.doesNotMatch(read('components/foodie-filter-bar.tsx'), /organizer: \{[^}]*borderWidth/);
});

test('the map search at rest is the same piece as the one you type in: nothing moves when you tap it', () => {
  // QA de Parco, 22 dic 2026 («el que se te antoja está descuadrado»): el de reposo tenía otro
  // contorno, otra sombra y el texto 3 más a la izquierda que el de escribir.
  const explore = fs.readFileSync(path.join(root, 'app/explorar.tsx'), 'utf8');
  assert.match(explore, /<SearchField onOpen=\{openSearch\} placeholder="¿Qué se te antoja\?" accessibilityLabel="Buscar comida o un lugar" style=\{\{ flex: 1 \}\} \/>/);
  assert.match(explore, /placeholder="¿Qué se te antoja\?"\n\s+autoFocus=\{searchAutoFocus\}/);
  assert.doesNotMatch(explore, /searchPill/);
  const search = fs.readFileSync(path.join(root, 'components/search-field.tsx'), 'utf8');
  // Mismo lugar para la lupa (el recuadro de 44) y para el texto (a 47 de la orilla).
  assert.match(search, /\{glass\}\n\s+\{magnifier\}\n\s+<Text style=\{\[s\.placeholder/);
  assert.match(search, /\{onCancel \? <TouchableOpacity activeOpacity=\{Press\.control\} style=\{s\.control\}/);
});

test('loading a screen: nothing for half a second, then the shape of what comes, never a lone wheel', () => {
  // Parco, 22 dic 2026 («los spinners hay que auditarlos»; «Cargar» en el sistema, still «Brillo ·
  // nuevo»). Apple (HIG, Loading): «Show something as soon as possible… placeholder text, graphics,
  // or animations as content loads»; Progress indicators: «Avoid vague terms like loading». Había
  // letras que cambiaban (⠋⠙⠹), un arco naranja (`FoodieLoading`), «Cargando…» escrito, ruedas a 8,
  // 32, 48 u 80 y 24 pantallas que abrían con una rueda sola.
  assert.equal(fs.existsSync(path.join(root, 'components/agent-spinner.tsx')), false);
  assert.equal(fs.existsSync(path.join(root, 'components/foodie-loading.tsx')), false);
  assert.match(theme, /export const Motion = \{ ms: 200, wait: 500 \} as const;/);
  const loading = fs.readFileSync(path.join(root, 'components/loading.tsx'), 'utf8');
  assert.match(loading, /Math\.max\(0, start \+ Motion\.wait - Date\.now\(\)\)/, 'nothing in between if it arrives in half a second');
  assert.match(loading, /Animated\.timing\(opacity, \{ toValue: 1, duration: Motion\.ms, useNativeDriver: true \}\)/, 'the shape comes in 200 ms');
  assert.match(loading, /accessibilityLabel=\{label\} accessibilityState=\{\{ busy: true \}\}/, 'VoiceOver says what loads and that it is busy');
  assert.match(loading, /<Shine>\{shape\}<\/Shine>/);
  assert.doesNotMatch(loading, /ActivityIndicator|Busy/);
  // Toda pantalla que carga dibuja la forma de lo suyo.
  const bare = [];
  visit((context) => {
    const jsx = jsxOf(context);
    if (jsx?.tag === 'Loading' && !jsx.attrs.shape) bare.push(context.at(context.node));
  });
  assert.deepEqual(bare, []);
  // La luz: una franja de 246 inclinada 20°, 1.1 s y 0.4 s de descanso, en el hilo nativo y sin
  // dibujarse con Reducir movimiento (HIG, Motion: «Make motion optional»). Las formas no cambian de gris.
  const placeholder = fs.readFileSync(path.join(root, 'components/placeholder.tsx'), 'utf8');
  assert.match(placeholder, /const BAND = 246;\nconst TILT = Math\.tan\(\(20 \* Math\.PI\) \/ 180\);\nconst SWEEP_MS = 1100;\nconst REST_MS = 400;/);
  assert.match(placeholder, /useNativeDriver: true \}\)\);/);
  assert.match(placeholder, /reduce \|\| !size \? null/);
  assert.match(placeholder, /backgroundColor: theme\.fill/);
  // Lo único que se repite solo es esa luz: ninguna pieza hace girar su propio dibujo.
  assert.deepEqual(sources.filter(({ sf }) => /Animated\.loop\(|withRepeat\(/.test(sf.getFullText())).map(({ rel }) => rel), ['components/placeholder.tsx']);
  // Hoy, Actividad y la ficha abren completas: nada brinca ni dice «nada por aquí» antes de tiempo.
  const hoy = fs.readFileSync(path.join(root, 'app/hoy.tsx'), 'utf8');
  assert.match(hoy, /const ready = !loading && todayReady;/);
  assert.match(hoy, /\{!ready \? <Loading label="Cargando lo de hoy" shape=\{<HoyShape \/>\} \/> : <>/);
  assert.doesNotMatch(hoy, /\{!loading && \(/);
  const activity = fs.readFileSync(path.join(root, 'app/resenas.tsx'), 'utf8');
  assert.match(activity, /const ready = loaded && openedRead && !menusLoading;/);
  assert.match(activity, /\{!ready \? \(\n\s+<Loading label="Cargando tu actividad"/);
  // Ninguna pantalla vuelve a escribir «Cargando…» ni a dibujar su propia rueda de cargar.
  assert.deepEqual(sources.filter(({ sf }) => /AgentSpinner|FoodieLoading|accessibilityLabel="Cargando"|'Cargando…'/.test(sf.getFullText())).map(({ rel }) => rel), []);
});

test('motion: one time for the app and Reduce Motion everywhere something slides, grows or bounces on its own', () => {
  // Revisión general (25 dic 2026): había 110, 120, 180, 200 y 250 escritos a mano y quince piezas
  // que se deslizaban o crecían igual con Reducir movimiento. Apple (HIG, Motion): «Make motion
  // optional»; con la preferencia, lo que se desliza o crece se desvanece o llega a su lugar, y lo
  // que sigue al dedo sigue al dedo.
  const literal = [];
  const motionFiles = [...sources.map(({ rel }) => rel), ...fs.readdirSync(path.join(root, 'lib')).filter((name) => /\.tsx?$/.test(name)).map((name) => `lib/${name}`)];
  for (const rel of motionFiles) {
    const text = fs.readFileSync(path.join(root, rel), 'utf8');
    for (const match of text.matchAll(/duration: (\d+)|LayoutAnimation\.create\((\d+)/g)) literal.push(`${rel} ${match[1] ?? match[2]}`);
  }
  // Las únicas cifras propias, con su motivo: deslizar filas sigue los tiempos de iOS (components/
  // CLAUDE.md, «Tiempos de Apple») y el acomodo del editor también (0.25 s).
  assert.deepEqual(literal, [
    'components/menu-composer.tsx 250',
    'components/swipe-row.tsx 120',
    'components/swipe-row.tsx 200',
    'components/swipe-row.tsx 150',
  ]);
  const hook = fs.readFileSync(path.join(root, 'lib/use-reduce-motion.ts'), 'utf8');
  assert.match(hook, /AccessibilityInfo\.isReduceMotionEnabled\(\)/);
  assert.match(hook, /addEventListener\('reduceMotionChanged'/, 'it follows the setting while the app is open');
  for (const rel of [
    'components/library-sheet.tsx', 'components/save-to-list-sheet.tsx', 'components/action-sheet.tsx', 'components/dish-peek.tsx',
    'components/like-burst.tsx', 'components/foodie-filter-bar.tsx', 'components/review-photo.tsx', // el interruptor es el del sistema: él sigue Reducir movimiento
    'components/zoom-flight.tsx', 'components/placeholder.tsx', 'lib/tab-bar-visibility.tsx',
    'lib/use-explore-sheet.ts', 'app/foodie/publicaciones.tsx', 'app/patio/[id].tsx',
  ]) assert.match(fs.readFileSync(path.join(root, rel), 'utf8'), /import \{ useReduceMotion \} from '@\/lib\/use-reduce-motion';/, rel);
  // Las hojas no se deslizan solas con la preferencia: se desvanecen en su lugar.
  for (const rel of ['components/library-sheet.tsx', 'components/save-to-list-sheet.tsx']) {
    assert.match(fs.readFileSync(path.join(root, rel), 'utf8'), /Animated\.timing\(fade, \{ toValue: 1, duration: Motion\.ms, useNativeDriver: true \}\)/, rel);
  }
  // push-screen decide antes de entrar (lee la preferencia una vez, sin el gancho).
  assert.match(fs.readFileSync(path.join(root, 'components/push-screen.tsx'), 'utf8'), /isReduceMotionEnabled/);
});

test('the wheel goes where you touched: the system one, in place, the size of what it replaces, and busy', () => {
  // Apple (HIG, Feedback): «integrating status feedback into your interface… near the items it
  // describes»; Progress indicators: la del sistema, «in a consistent location». Una sola
  // `ActivityIndicator`, en `components/busy`.
  const wheels = [];
  visit((context) => {
    if (jsxOf(context)?.tag === 'ActivityIndicator' && context.rel !== 'components/busy.tsx') wheels.push(context.at(context.node));
  });
  assert.deepEqual(wheels, []);
  assert.deepEqual(sources.filter(({ rel, sf }) => rel !== 'components/busy.tsx' && /\bActivityIndicator\b/.test(sf.getFullText())).map(({ rel }) => rel), []);
  const busy = fs.readFileSync(path.join(root, 'components/busy.tsx'), 'utf8');
  // Adentro de lo que tocaste no se lee aparte; sola, con su nombre.
  assert.match(busy, /<ActivityIndicator size="small" color=\{color\} accessibilityElementsHidden importantForAccessibility="no" \/>/);
  // Del tamaño de lo que reemplaza: nada se recorre.
  assert.match(busy, /<View style=\{s\.hidden\} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">\{children\}<\/View>/);
  assert.match(busy, /export const PHOTO_VEIL = 'rgba\(0,0,0,0\.32\)';/);
  assert.match(busy, /<Busy color="#FFFFFF" \/>/);
  // La fila dice «ocupado» y deja la rueda en el lugar de lo suyo.
  const group = fs.readFileSync(path.join(root, 'components/group.tsx'), 'utf8');
  assert.match(group, /if \(busy\) a11y\.accessibilityState = \{ \.\.\.a11y\.accessibilityState, busy: true \};/);
  assert.match(group, /\{busy \? <Busy color=\{tint\} \/> : <Ionicons/);
  // «Ver más» y «Ver anteriores»: la rueda en el acento de su palabra.
  const more = fs.readFileSync(path.join(root, 'components/more-button.tsx'), 'utf8');
  assert.match(more, /<BusySwap busy=\{busy\} color=\{theme\.accent\}>/);
  assert.match(more, /accessibilityState=\{\{ disabled: busy, busy \}\}/);
  for (const file of ['app/patio/[id].tsx', 'app/registro-actividad.tsx']) assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /<MoreButton label="Ver (más|anteriores)"/, file);
  // Una foto que sube: la que elegiste, con el velo y la rueda blanca, en los tres lugares.
  for (const file of ['app/foodie/[id].tsx', 'components/place-photo-picker.tsx', 'components/menu-composer.tsx']) assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /<PhotoBusy/, file);
  // Los que no avisaban «ocupado»: Quitar del equipo, Google y tu foto.
  assert.match(fs.readFileSync(path.join(root, 'app/equipo.tsx'), 'utf8'), /accessibilityState=\{\{ disabled: busy !== null, busy: busy === entry\.id \}\}/);
  assert.match(fs.readFileSync(path.join(root, 'components/social-sign-in.tsx'), 'utf8'), /busy=\{busy === 'google'\} busyColor="#1F1F1F"/);
  assert.match(fs.readFileSync(path.join(root, 'app/foodie/[id].tsx'), 'utf8'), /accessibilityState=\{\{ disabled: photoBusy, busy: photoBusy \}\}/);
});

test('launch: the launch screen stays until the first real screen, without the black wheel in between', () => {
  // Apple (HIG, Launching): «Design a launch screen that's nearly identical to the first screen…
  // an unpleasant flash». Antes: el arranque, una pantalla negra con rueda, otra negra y el Mapa
  // tapado al menos 0.9 s con otra rueda.
  const launch = fs.readFileSync(path.join(root, 'lib/launch.ts'), 'utf8');
  assert.match(launch, /export const LAUNCH_CAP_MS = 1500;/);
  assert.match(launch, /export const LAUNCH_WAITERS = \['\/explorar', '\/hoy'\];/);
  const layout = fs.readFileSync(path.join(root, 'app/_layout.tsx'), 'utf8');
  assert.match(layout, /herosLoaded && devFontsTried\) armLaunchFallback\(\);/);
  assert.match(layout, /if \(LAUNCH_PASSING\.includes\(pathname\) \|\| LAUNCH_WAITERS\.includes\(pathname\)\) return;\n {4}launchReady\(\);/);
  assert.doesNotMatch(layout, /hideAsync/);
  for (const file of ['app/index.tsx', 'app/warmup.tsx']) {
    const screen = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(screen, /ActivityIndicator|#0B0B0C/, file);
    assert.match(screen, /backgroundColor: theme\.bg/, file);
  }
  const explore = fs.readFileSync(path.join(root, 'app/explorar.tsx'), 'utf8');
  assert.match(explore, /onMapReady=\{launchReady\}/);
  assert.doesNotMatch(explore, /loadingEnabled|loadingOverlay/);
  // Una búsqueda espera su respuesta, y la primera a los lugares: nunca «Sin resultados» antes
  // de tiempo; mientras llega, el renglón no dice nada y, pasado medio segundo, la forma de sus filas.
  assert.match(explore, /const searchWaiting = isFiltering && \(searchUnanswered \|\| \(initialLoading && filteredMatches\.length === 0\)\);/, 'never «Sin resultados» before the places arrive');
  assert.match(explore, /emptyResults: isFiltering && !searchWaiting && filteredMatches\.length === 0,/);
  assert.match(explore, /\{resultsComing \? ' '/, 'the header waits without saying anything');
  assert.match(explore, /searchLate \? <Loading label="Buscando" since=\{0\} style=\{s\.results\}/, 'after half a second, the shape of its rows');
  const controller = fs.readFileSync(path.join(root, 'lib/controllers/useFoodieExploreController.ts'), 'utf8');
  assert.match(controller, /const searchUnanswered = submittedQuery\.trim\(\)\.length > 0 && answeredQuery !== submittedQuery;/, 'pending from the first frame, before its effect runs');
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'lib/controllers/useFoodieExploreController.ts'), 'utf8'), /minDelay|setTimeout\(resolve, 900\)/);
  assert.match(fs.readFileSync(path.join(root, 'app/hoy.tsx'), 'utf8'), /useEffect\(\(\) => \{ if \(ready\) launchReady\(\); \}, \[ready\]\);/);
});

test('the box, its outline and the big button are drawn only by their pieces', () => {
  // Cada excepción con su motivo. Lo demás: Group, BoxButton, Contour y Button.
  const BOX = new Set([
    'components/action-sheet.tsx menu', 'components/foodie-filter-bar.tsx inlineMenu', // menús anclados
    'components/rename-dialog.tsx card', 'components/dish-peek.tsx card', // flotan
    'components/place-photo-picker.tsx frame', 'app/patio/[id].tsx mapPanel', // foto y mapa, con Contour
    'app/favoritos.tsx cardTop', 'app/favoritos.tsx cardBottom', // la caja de A–Z, por pedazos, con Contour
    'app/onboarding.tsx artCardWrap', // en vidrio, sobre foto
  ]);
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel)) return;
    const key = `${context.rel} ${style.name}`;
    const radius = style.props.borderRadius ?? style.props.borderTopLeftRadius ?? style.props.borderBottomLeftRadius;
    if (radius === 'Radius.card' && context.rel !== 'components/group.tsx' && !BOX.has(key)) wrong.push(`${context.at(context.node)} ${style.name}: usa Group o BoxButton`);
    const height = style.props.minHeight ?? style.props.height;
    if (radius === 'Radius.control' && context.rel !== 'components/button.tsx' && /button|btn|cta/i.test(style.name)) wrong.push(`${context.at(context.node)} ${style.name}: usa Button`);
    if ((height === '50' || height === '54' || height === 'Layout.button') && style.props.backgroundColor && context.rel !== 'components/button.tsx' && /button|btn|cta|publish|save|send/i.test(style.name)) wrong.push(`${context.at(context.node)} ${style.name}: usa Button`);
  });
  assert.deepEqual(wrong, []);
});

test('an outline is 1 point, in the line of Apple, and only on what it belongs to', () => {
  // Caja (group), campo suelto, buscador, filtro y opción sin elegir. Lo que flota usa
  // Edge o floatingEdge. Cada otro borde, con su motivo.
  const OK = new Set([
    'components/choice.tsx chip', 'components/choice.tsx day', 'components/foodie-filter-bar.tsx pickerDayChip', // opciones
    'app/perfil-comunidad.tsx input', // campos sueltos
    'app/historial.tsx control', // filtros de 40
    'app/comunidad-acceso.tsx input', 'app/fondero-acceso.tsx backBtn', 'components/email-code-form.tsx input', // en vidrio, sobre foto
    'app/onboarding.tsx role', // en vidrio, sobre foto
    'app/patio/[id].tsx earnedBadge', // insignia redonda
    'app/explorar.tsx clusterPin', 'app/patio/[id].tsx mapMarker', 'app/patio/[id].tsx ring', // mapa (ring: cada lugar de un tianguis, 4 dic 2026)
    'app/perfil-comunidad.tsx avatar', 'components/bottom-tab-bar.tsx dot', // persona y punto
    'components/patio-identity-icon.tsx edge', // el filo de un logo o una foto, encima de la imagen (TileEdge, 28 dic 2026)
    'components/list-editorial.tsx thumb', // las fotitos encimadas de una lista se separan con el filo del lienzo, como las caras (16 dic 2026)
    'app/foto-menu.tsx pageThumb', 'app/foto-menu.tsx shutterOuter', 'app/onboarding.tsx shutter', // cámara
    'components/choice.tsx gridFrame', // el ícono de la cuadrícula (Ionicons no lo trae), con el trazo de sus íconos
    'components/social-sign-in.tsx google', // el botón de Google con el filo de su guía de marca (#747775), 16 dic 2026
    'components/profile-places.tsx ring', // el aro de «sus lugares» en un perfil, como las destacadas de Instagram (25 dic 2026)
  ]);
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel) || !style.props.borderWidth) return;
    if (!OK.has(`${context.rel} ${style.name}`)) wrong.push(`${context.at(context.node)} ${style.name} ${style.props.borderWidth}`);
  });
  assert.deepEqual(wrong, []);
});

test('there are no lines between rows', () => {
  const OK = new Set([
    'components/group.tsx ', 'components/edge.tsx ', // el contorno de la caja y de lo que flota
    'components/action-sheet.tsx divider', // entre grupos de un menú, como iOS; nunca entre renglones
    'app/plan.tsx tableHead', 'app/plan.tsx tableRow', // tabla de precios
    'app/patio/[id].tsx cartaHead', // dónde acaba lo de hoy y empieza la carta
    'components/section-bar.tsx wrap', 'components/menu-composer.tsx bar', // orilla de una barra fija
    'components/comments-panel.tsx bar', // orilla de la barra fija del campo de comentario (sobre el teclado)
    'app/foodie/seguidores.tsx tabs', // orilla de las pestañas fijas de seguidores y seguidos (la lista pasa por debajo), como Instagram
    'components/notice-compose.tsx strip', // orilla de la tira fija del aviso (Aviso y Promoción): lo que se elige corre por debajo (still aprobado, 8 dic)
    'components/action-bar.tsx bar', // orilla de la barra fija de abajo, la de toda pantalla con su acción abajo (21 dic 2026: lo que no cabe se corta ahí)
    'app/explorar.tsx pinPointer', // la punta de un pin
    'components/hour-chart.tsx grid', // las guías de la gráfica por hora (HIG, Charts: grid lines con su número), no entre filas (20 y 22 dic 2026)
    'components/week-line.tsx grid', // las guías de la línea de «Tu semana», como las de la gráfica por hora (27 dic 2026)
  ]);
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel) || OK.has(`${context.rel} ${style.name}`) || /^corner(TL|TR|BL|BR)$/.test(style.name)) return;
    if (style.props.borderTopWidth || style.props.borderBottomWidth) wrong.push(`${context.at(context.node)} ${style.name}`);
    // Una línea dibujada como vista: solo la orilla de una barra y los apartados del manifiesto.
    if (style.props.height === 'StyleSheet.hairlineWidth' && !/^app\/(manifiesto|perfil-editar)\.tsx$/.test(context.rel)) wrong.push(`${context.at(context.node)} ${style.name}`);
  });
  assert.deepEqual(wrong, []);
});

test('every text says its size: nothing falls back to 14', () => {
  const wrong = [];
  for (const { rel, sf } of sources) {
    const sized = {};
    (function walk(node) {
      if (ts.isPropertyAssignment(node) && ts.isObjectLiteralExpression(node.initializer)) {
        const name = node.name.getText(sf);
        sized[name] ||= node.initializer.properties.some((prop) => (ts.isSpreadAssignment(prop) ? /\.\.\.(Type\.|[a-z])/.test(prop.getText(sf)) : ts.isPropertyAssignment(prop) && prop.name.getText(sf) === 'fontSize'));
      }
      ts.forEachChild(node, walk);
    })(sf);
    (function walk(node, inside) {
      if (ts.isJsxElement(node) && node.openingElement.tagName.getText(sf) === 'Text') {
        const attrs = node.openingElement.attributes.properties;
        const style = attrs.find((attr) => attr.name?.getText(sf) === 'style')?.initializer?.getText(sf) ?? '';
        // Un enlace dentro de otro texto toma su tamaño.
        const nested = inside || attrs.some((attr) => attr.name?.getText(sf) === 'suppressHighlighting');
        if (!nested && !/fontSize|Type\.|textButtonText\(/.test(style) && ![...style.matchAll(/\b(?:s|styles|sh|rowStyles)\.(\w+)/g)].some((match) => sized[match[1]]) && !/\bstyle\b.*\bstyle\b/.test(style)) {
          wrong.push(`${rel}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`);
        }
        ts.forEachChild(node, (child) => walk(child, true));
        return;
      }
      ts.forEachChild(node, (child) => walk(child, inside));
    })(sf, false);
  }
  assert.deepEqual(wrong, []);
});

test('choosing and small buttons come from the shared pieces', () => {
  // Los días de la ruleta de «Abierto» son de esa ruleta; la hora en Android hace las veces del picker compacto de iOS.
  const OK = new Set(['components/foodie-filter-bar.tsx pickerDayChip', 'app/avisar.tsx timeChip', 'components/business-where-editor.tsx timeChip']);
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel) || /^components\/(choice|compact-button)\.tsx$/.test(context.rel) || OK.has(`${context.rel} ${style.name}`)) return;
    const height = style.num('minHeight') ?? style.num('height');
    if (/chip$|chipOn|segment|preset|^tag$|dayDot/i.test(style.name) && (height === 44 || height === 36) && style.props.borderRadius) wrong.push(`${context.at(context.node)} ${style.name}`);
  });
  assert.deepEqual(wrong, []);
});

test('the verified seal is one piece, glued to the last word of the name', () => {
  // Parco, 6 dic 2026: en los comentarios el sello se iba a la orilla de la fila («súper
  // alejada»). Uno solo (components/verified-mark), dentro del texto del nombre.
  const wrong = sources
    .filter(({ rel, sf }) => rel !== 'components/verified-mark.tsx' && /checkmark\.seal|ANDROID_ICONS\.verified|Negocio verificado/.test(sf.getFullText()))
    .map(({ rel }) => rel);
  assert.deepEqual(wrong, []);
  assert.match(fs.readFileSync(path.join(root, 'components/verified-mark.tsx'), 'utf8'), /'\\u00A0'/, 'the seal brings its non-breaking space');
  // Un nombre que lleva el sello nunca ocupa todo el ancho: lo empujaría a la orilla.
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'components/comment-thread.tsx'), 'utf8'), /author: \{ flex: 1/);
});

test('a place tile and a giro drawing come from one piece each, at any size', () => {
  // Parco, 24 dic 2026: las fotitos de una lista en el perfil salían con «?». Dibujaban la olla
  // de las fonditas (PatioGiros) con Ionicons, que no la trae. Lo de adentro del recuadro de un
  // lugar sale de `usePlaceTile` + `PlaceTileFill`, y el dibujo de un giro, de `CategoryGlyph`.
  const owners = { placeTileCandidates: 'components/patio-identity-icon.tsx', businessCategoryIcon: 'components/business-category-icon.tsx', placeIcon: 'components/patio-identity-icon.tsx' };
  const wrong = [];
  for (const { rel, sf } of sources) {
    const text = sf.getFullText();
    for (const [call, owner] of Object.entries(owners)) if (rel !== owner && new RegExp(`\\b${call}\\(`).test(text)) wrong.push(`${rel} calls ${call}`);
    if (rel !== 'components/business-category-icon.tsx' && /PatioGiroGlyph/.test(text) && /\bIonicons\b/.test(text) && /startsWith\('patio-'\)/.test(text)) wrong.push(`${rel} picks the icon font itself`);
  }
  assert.deepEqual(wrong, []);
  const thumb = fs.readFileSync(path.join(root, 'components/list-editorial.tsx'), 'utf8');
  assert.match(thumb, /<PlaceTileFill /, 'the thumbnails of a list use the tile piece');
});

test('the row tokens add up to one text column, with the same air on every side of the tile', () => {
  const layout = tokensOf('Layout');
  assert.equal(layout.inset, layout.row);
  assert.equal(layout.inset, layout.gap);
  assert.equal(layout.screen + layout.inset, layout.label);
  assert.equal(layout.label + layout.tile + layout.gap, layout.text);
  assert.equal(layout.text, 84);
  assert.equal(layout.tile + layout.row * 2, 68);
  // Lo iluminado: a la mitad, de la caja al recuadro.
  assert.equal(layout.lit * 2, layout.inset);
});

test('what you touch takes a quarter of its height; what contains, one inside the other', () => {
  const radius = tokensOf('Radius');
  const layout = tokensOf('Layout');
  assert.equal(radius.control, layout.button / 4);
  assert.equal(radius.control, layout.field / 4);
  assert.equal(radius.option, layout.touchTarget / 4);
  assert.equal(radius.option, layout.tile / 4);
  assert.equal(radius.compact, layout.compact / 4);
  assert.equal(radius.filter, 40 / 4);
  assert.equal(radius.section, 32 / 4);
  // Excepción (Parco y Jev, 17 dic 2026): «Seguir» en la cabeza de un post de «Hoy» mide 32,
  // no 36: junto a la foto pesaba de más, y el naranja hace seguir (75 % de comensales, 76 % de
  // negocios; docs/research/jev-hoy-seguir-boton-2026-12-17.json). Solo ahí.
  assert.equal(radius.section, layout.postButton / 4);
  const posts = sources.filter(({ sf }) => /<FollowButton[^>]*\spost[\s/>]/.test(sf.text)).map(({ rel }) => rel);
  assert.deepEqual(posts, ['components/today-post.tsx']);
  assert.equal(radius.tag, 24 / 4);
  // La de afuera menos el hueco (concéntricas, WWDC25 356): lo iluminado en
  // su caja y la pestaña elegida en su riel.
  assert.equal(radius.row, radius.card - layout.lit);
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  // Sin botón de «IA» en el buscador hasta que haya un agente que converse (Parco, 23 dic 2026).
  assert.doesNotMatch(read('app/explorar.tsx'), /trailingAction|aiProButton|Búsqueda con inteligencia artificial/);
  // El aviso, concéntrico con la hoja de la ficha (components/notice-card, se traslapa desde la ficha).
  assert.match(read('app/patio/[id].tsx'), /notices: \{[^}]*marginTop: Layout\.screen - 24/);
  assert.match(read('components/notice-card.tsx'), /notice: \{[^}]*borderRadius: Radius\.sheet - Layout\.screen/);
  assert.match(read('components/choice.tsx'), /segment: \{[^}]*borderRadius: Radius\.section - RAIL/);
  assert.match(read('components/bottom-tab-bar.tsx'), /borderRadius: \(BOTTOM_TAB_HEIGHT - 8\) \/ 2/);
});

test('swiping: the row carries its own margin, so nothing touches the buttons midway; the full swipe covers with the last action', () => {
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const row = read('components/swipe-row.tsx');
  // El margen viaja con la fila (12 dic 2026): con el aire detrás, el precio iba pegado al botón.
  assert.match(row, /bleed > 0 && \{ marginHorizontal: -bleed \}/);
  assert.match(row, /bleed > 0 && \{ paddingHorizontal: bleed \}/);
  assert.equal((read('components/menu-composer.tsx').match(/bleed=\{Layout\.screen\}/g) ?? []).length, 2, 'dishes and section titles');
  assert.match(row, /cover\.value = reduce \? \(past \? 1 : 0\) : withTiming\(past \? 1 : 0, COVER\)/);
  assert.match(row, /\{fullSwipe && actions\[last\] && \(/);
});

test('the ficha decides the meta line by measuring, never by cutting it under the button', () => {
  const ficha = fs.readFileSync(path.join(root, 'app/patio/[id].tsx'), 'utf8');
  assert.doesNotMatch(ficha, /heroMeta: \{ height:/, 'the row grows instead of cutting');
  assert.match(ficha, /const metaStacked = !!metaRowWidth && \(metaLineWidth \?\? 0\) > metaRoom;/);
  assert.match(ficha, /metaMeasure: \{ position: 'absolute'/);
  assert.doesNotMatch(ficha, /setMetaStacked/);
  // Al abrir nada se mueve (Parco, 22 dic 2026: «se reacomodan los seguidores» y «que
  // simplemente abra en la posición que es»). En su tercer video el nombre se veía antes de que la
  // foto creciera con él (bajaba 12) y la promoción llegaba después, empujando el menú: la ficha
  // sigue en la rueda hasta medir su encabezado con la forma que va a tener (se vuelve a montar
  // con cada forma, así su alto siempre es el de lo que se ve), el nombre que cabe, la columna de
  // «me gusta» y el renglón de datos; y se ve completa de una vez.
  assert.match(ficha, /<View key=\{identityShape\} style=\{s\.heroIdentity\} onLayout=\{\(event\) => \{/);
  assert.match(ficha, /setIdentityLayout\(\(current\) => \(current\?\.shape === identityShape && current\.height === height \? current : \{ shape: identityShape, height \}\)\);/);
  assert.match(ficha, /const settled = metaKnown && identityLayout\?\.shape === identityShape && titleFit === titleShape && likeMeasuredFor === patio\.id && !!facts;/);
  assert.match(ficha, /style=\{shown \? undefined : s\.unmeasured\}/, 'the whole list, not only the name');
  assert.match(ficha, /!shown && s\.unmeasured,\n {8}\]\}/, 'the photo behind too');
  // Mientras llega y mientras se acomoda, la misma espera (components/loading): nada en medio si
  // tarda menos de medio segundo y, si no, la forma de la ficha, que no se apaga al pasar de una a otra.
  assert.match(ficha, /\{!shown && <View style=\{\[StyleSheet\.absoluteFill, s\.container\]\}>\{loadingBody\}<\/View>\}/, 'the same wait in the same place until then');
  assert.match(ficha, /<Loading label="Cargando el lugar" shape=\{<FichaShape \/>\} since=\{openedAt\} \/>/);
  assert.match(ficha, /if \(shownFor\.current !== placeId\) setSettleGaveUp\(placeId\); \}, 1000\)/, 'never stuck on the spinner');
  assert.doesNotMatch(ficha, /getBusinessStats|getPatioHighlights|getDishLikeCounts|getProStatus/, 'the controller brings them with the place');
  // Todo lo que se dibuja al abrir llega con la ficha: seguidores, calificación, distancia, menú,
  // promoción y platillo recomendado, «me gusta» por platillo y la estrella de Pro.
  const controller = fs.readFileSync(path.join(root, 'lib/controllers/usePatioDetailController.ts'), 'utf8');
  assert.match(controller, /if \(found && !remembered\) await Promise\.race\(\[Promise\.all\(\[statsArrived, reviewsArrived, menuArrived, highlightsArrived, likesArrived, proArrived, refreshKnownLocation\(\)\]\), wait\(HERO_WAIT_MS\)\]\);/);
  // Mi Patio al volver (23 dic 2026): tu ficha sale como la dejaste y se pone al día en su lugar,
  // solo si en este teléfono no cambió ningún menú desde que se leyó. La de otro negocio espera.
  assert.match(controller, /const found = own && id \? rememberedFichas\.get\(id\) : undefined;\n {2}return found && found\.day === localMenuDate\(\) && found\.menuVersion === menuVersion\(\) \? found : undefined;/);
  assert.match(controller, /if \(!own \|\| !cleanId \|\| !patio \|\| loading\) return;\n\s*rememberedFichas\.set\(cleanId, \{ menuVersion: menuSeen\.current,/, 'only your own ficha, once it is complete');
  const db = fs.readFileSync(path.join(root, 'lib/db.ts'), 'utf8');
  for (const write of ['saveMenuHoy', 'deleteMenuHoy', 'deleteCarta', 'saveCarta']) {
    const body = db.slice(db.indexOf(`export async function ${write}(`));
    assert.match(body.slice(0, body.indexOf('\n}\n')), /menuChanged\(\);/, `${write} marks the menus as changed`);
  }
  assert.match(fs.readFileSync(path.join(root, 'lib/controllers/useMenuHistoryController.ts'), 'utf8'), /menuChanged\(\);/, 'deleting from Menús too');
  assert.match(controller, /const reviewsPaged = usePatioReviews\(cleanId, withDemoProfileReviews\);/, 'reviews start with the place, not after it');
  assert.match(controller, /const back = focusedOnce\.current === cleanId;/, 'coming back refreshes in place; opening already asked for everything');
  // En el segundo video, Mi Patio salía con el precio del lugar de muestra («$90–125») y luego
  // cambiaba a «Menú $85»: en desarrollo la ficha se lee con su menú publicado desde el principio.
  assert.match(controller, /const sample = __DEV__ \? null : getPatioById\(id\);/);
  assert.match(controller, /loadPlace\(cleanId\)\.then\(async \(found\) => \{/);
  assert.match(fs.readFileSync(path.join(root, 'lib/controllers/usePatioReviews.ts'), 'utf8'), /if \(inflight\.current\) return inflight\.current;/, 'one load at a time: coming back never cancels the one the ficha waits for');
  assert.match(fs.readFileSync(path.join(root, 'lib/business-stats.ts'), 'utf8'), /known\.set\(negocioId, stats\);/);
});

test('arriving at a dish: a third down, lit in the system gray, gone with your first gesture, never by time', () => {
  const ficha = fs.readFileSync(path.join(root, 'app/patio/[id].tsx'), 'utf8');
  // A un tercio de la pantalla, con su sección arriba (Parco, 7 dic 2026, opción A).
  assert.match(ficha, /cardY \+ menuY \+ groupTop \+ dishTop - Math\.round\(windowHeight \/ 3\)/);
  // El gris de lo elegido es la pieza `Lit`, no un fondo dibujado aquí.
  assert.match(ficha, /<Lit on style=\{s\.dishLit\} \/>/);
  // Se apaga con el primer toque o desplazamiento, en los 200 ms de Patio; nunca un temporizador.
  assert.match(ficha, /onTouchStart=\{leaveArrival\}/);
  assert.match(ficha, /Animated\.timing\(arrivedFade, \{ toValue: 0, duration: Motion\.ms/);
  const leave = ficha.slice(ficha.indexOf('const leaveArrival'), ficha.indexOf('useEffect(', ficha.indexOf('const leaveArrival')));
  assert.doesNotMatch(leave, /setTimeout/);
  // VoiceOver lee ese platillo.
  assert.match(ficha, /AccessibilityInfo\.setAccessibilityFocus\(tag\)/);
});

test('an action in text is one piece: the weight says which one matters (Parco, 25 dic 2026)', () => {
  // docs/design/botones-de-texto-pesos-2026-12-25.png: lo que se espera, seminegrita en acento; lo demás,
  // normal en gris; lo que borra, normal en rojo. 16 sola o en la barra de arriba, 15 en un renglón o aviso.
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const piece = read('components/text-button.tsx');
  assert.match(piece, /fontWeight: tone === 'accent' \? '700' : '400'/);
  assert.match(piece, /onDark \? Colors\.textSecondaryDark : theme\.textSecondary/);
  assert.match(piece, /size === 16 \? \{ fontSize: Type\.row\.fontSize, lineHeight: Type\.row\.lineHeight \} : \{ fontSize: Type\.body\.fontSize, lineHeight: Type\.body\.lineHeight \}/);
  const users = ['app/entrada.tsx', 'app/onboarding.tsx', 'app/equipo.tsx', 'app/foto-menu.tsx', 'app/historial.tsx', 'app/patio-smart.tsx', 'app/perfil-comunidad.tsx', 'app/plan.tsx', 'app/preview.tsx', 'app/punto-editar.tsx', 'components/foodie-filter-bar.tsx', 'components/library-sheet.tsx', 'components/save-to-list-sheet.tsx', 'components/selection-header.tsx'];
  for (const file of users) assert.match(read(file), /<TextButton /, file);
  // Los estilos que cada pantalla tenía para su propia acción en texto ya no existen.
  const gone = /\b(createBtnText|createBtnDisabled|headerActionText|createText|closeText|cancelText|laterText|finishEditText|shareLinkText|deleteText|photoActionText|rowActionText|linkText|panelClear|buttonText)\b/;
  for (const file of users) assert.doesNotMatch(read(file), gone, file);
  assert.match(read('app/equipo.tsx'), /textButtonText\(theme, 'danger', 15\)/, '«Quitar» keeps its wheel but takes the letter of the piece');
});

test('the bar fixed at the bottom is one piece, with its edge (Parco, 21 dic 2026: «no me gusta cómo se corta»)', () => {
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const bar = read('components/action-bar.tsx');
  assert.match(bar, /borderTopWidth: StyleSheet\.hairlineWidth/);
  assert.match(bar, /borderTopColor: theme\.border/);
  assert.match(bar, /paddingBottom: keyboardVisible \? Layout\.screen : insets\.bottom \+ Layout\.screen/);
  const users = ['app/avisar.tsx', 'app/aviso-especial.tsx', 'app/codigo.tsx', 'app/punto-editar.tsx', 'app/preview.tsx', 'app/resena/[id].tsx', 'components/dish-photo-fix.tsx'];
  assert.doesNotMatch(bar, /position: 'absolute'/, 'the bar goes below the list, never over it');
  for (const file of users) assert.match(read(file), /<ActionBar>/, file);
  const wrong = sources.filter(({ rel, sf }) => /\bctaWrap\b|NoticeActions|ScrollEdgeFade/.test(sf.getFullText()) && rel !== 'components/action-bar.tsx').map(({ rel }) => rel);
  assert.deepEqual(wrong, [], 'no screen draws its own bottom bar or fades what goes under it');
});


test('the notice that floats at the bottom is one piece: following a place, saving someone’s list and copying an account', () => {
  // Parco, 22 dic 2026: guardar una lista «no se sabe qué hace… ¿se guarda en…?». El aviso de
  // cuando sigues un lugar pasó a components/toast y dice a dónde fue. Desde el 24 dic se va solo
  // a los 4 s (Parco y Jev: 62 %), como el Snackbar de Android, y antes al cerrarlo o al desplazarte.
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /<Toast icon="notifications-outline"/);
  assert.doesNotMatch(ficha, /followToastInner|followToastText/, 'the ficha no longer draws its own');
  const list = read('app/coleccion-publica/[id].tsx');
  assert.match(list, /<Toast icon="bookmark-outline" text="Guardada en tus listas"/);
  assert.match(list, /Math\.abs\(y - toastScrollY\.current\) > 48\) setSavedToast\(false\)/);
  const toast = read('components/toast.tsx');
  assert.match(toast, /export const TOAST_MS = 4000;/);
  // Mientras el dedo está encima no se va; con lector de pantalla se queda (el Snackbar de Android
  // deja sin tiempo el que lleva acción con TalkBack); en Android, el «Tiempo para actuar».
  assert.match(toast, /onTouchStart=\{\(\) => setHeld\(true\)\}/);
  assert.match(toast, /if \(held \|\| reader !== false\) return;/);
  // Excepción (Parco, 28 dic 2026): el del Mapa sin lugares no corre el reloj; se queda hasta que cargan.
  assert.match(toast, /if \(persistent\) return;/);
  assert.match(toast, /getRecommendedTimeoutMillis\(TOAST_MS\)/);
  // Sin cuenta, seguir pide entrar ahí mismo para recibir los avisos (la cuenta, cuando sirve).
  assert.match(ficha, /text="Entra para recibir sus avisos"/);
  assert.match(ficha, /para: 'avisos'/);
  // Copiar la cuenta: «Copiado» en el botón y el aviso, salvo Android 13 o más, que avisa solo.
  assert.match(read('lib/clipboard.ts'), /Platform\.OS === 'android' && Number\(Platform\.Version\) >= 33/);
  assert.match(read('components/transfer-account-box.tsx'), /if \(onCopied && !systemConfirmsCopy\(\)\) onCopied\(notice\);/);
  assert.match(ficha, /<Toast icon="copy-outline"/);
});

test('the hours semáforo is one set of theme tokens: green open, amber closing (always with its text), gray closed, never red', () => {
  // Parco, 24 dic 2026: «que el usuario no se pierda». Medido con el validador de gráficas: el verde
  // de antes (#1F9D55) tenía la claridad del gris y con daltonismo eran el mismo punto.
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const theme = read('lib/theme.tsx');
  for (const token of ['open', 'closing', 'closed']) assert.match(theme, new RegExp(`\\n  ${token}: string;`), token);
  assert.match(read('lib/colors.ts'), /open: {10}'#15803D'/);
  assert.match(read('components/patio-status-indicator.tsx'), /info\.closingSoon \? theme\.closing : theme\.open\) : theme\.closed/);
  const hard = sources.filter(({ rel, sf }) => rel !== 'lib/colors.ts' && /#1F9D55|#B88600|#15803D|#30D158|#FFD60A/i.test(sf.getFullText())).map(({ rel }) => rel);
  assert.deepEqual(hard, [], 'the semáforo colors live only in lib/colors.ts');
});

test('one glass circle, two glasses like Apple: regular over the interface, clear over a photo', () => {
  // Parco, 24 dic 2026: «homologado o lo que funcione mejor». Había dos círculos (el de la ficha, de
  // 44, y otro de 40 con fondo sólido en Crear, el editor, la vista previa y la reseña) y el vidrio de
  // la ficha era blanco en claro y oscuro en oscuro. Ahora, uno de 44; sobre la foto, el transparente
  // (still C de docs/design/vidrio-claro-2026-12-24.png) con el velo de 35 % de Apple.
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  assert.equal(fs.existsSync(path.join(root, 'components/glass-button.tsx')), false);
  assert.deepEqual(sources.filter(({ sf }) => /GlassIconButton/.test(sf.getFullText())).map(({ rel }) => rel), []);
  const icon = read('components/glass-icon.tsx');
  assert.match(icon, /const glass = onPhoto \? CLEAR_GLASS : regularGlass\(theme\.isDark\);/);
  assert.match(read('lib/surface-styles.ts'), /intensity: isDark \? 16 : 20, tint: isDark \? 'dark' : 'light'/);
  const ficha = read('app/patio/[id].tsx');
  const hero = ficha.slice(ficha.indexOf('<View style={[s.heroNav'), ficha.indexOf('{/* Card traslapada */}'));
  assert.equal((hero.match(/<GlassIcon /g) ?? []).length, (hero.match(/<GlassIcon onPhoto /g) ?? []).length, 'every circle over the photo is clear');
  assert.match(hero, /<ContentSafetyMenu targetType="patio" targetId=\{patioId\} onPhoto \/>/);
  assert.match(ficha, /colors=\{PHOTO_SCRIM\.colors\} locations=\{PHOTO_SCRIM\.locations\}/);
  // El velo de arriba va con la foto (al jalar no queda una orilla) y el de abajo con el nombre,
  // hasta donde empieza la carta (25 dic 2026).
  assert.match(ficha, /<\/Animated\.View>[\s\S]{0,400}<LinearGradient pointerEvents="none" colors=\{PHOTO_SCRIM\.colors\}/);
  assert.match(ficha, /<View style=\{\[s\.hero, \{ height: heroHeight \}\]\}>[\s\S]{0,300}colors=\{HERO_SCRIM\.colors\}/);
  // Agregar a una lista: el marcador junto a compartir, lo sigas o no (25 dic 2026).
  assert.match(ficha, /<GlassIcon onPhoto name=\{inList \? 'bookmark' : 'bookmark-outline'\} onPress=\{\(\) => setSaveSheetVisible\(true\)\}\n\s+label="Agregar a una lista" \/>/);
  assert.equal((ficha.match(/<Edge radius=\{Radius\.compact\} onPhoto \/>/g) ?? []).length, 2, '«Siguiendo» and «Editar perfil» in the clear glass');
  assert.match(ficha, /<StatusBar style=\{overPhoto \|\| theme\.isDark \? 'light' : 'dark'\} \/>/);
});

test('their places on a profile: rings of 60 with their name below, like Instagram highlights, only there', () => {
  // Excepción (Parco, 25 dic 2026, opción A de docs/design/sus-lugares-instagram-2026-12-25.png; el 24,
  // círculos de 64 con número y palabra, «enormes»): el sistema no tenía un aro con su nombre debajo. Es
  // el de las historias destacadas de Instagram: un aro de 60 con un filo, adentro su mapa o un círculo de
  // 54 con el giro en 24 (el séptimo tamaño de ícono, solo aquí), y a 6 su nombre en 12/16. Un paso para
  // todos, la palabra más ancha más 8 y nunca menos de 76, con el primer aro en 16: con letra grande
  // crece, nunca se corta. Solo va en el perfil, bajo «Seguir».
  const piece = fs.readFileSync(path.join(root, 'components/profile-places.tsx'), 'utf8');
  assert.match(piece, /const RING = 60;\nconst INNER = 54;/);
  assert.match(piece, /const MIN_STEP = 76;\nconst LABEL_AIR = 8;/);
  assert.match(piece, /return Math\.max\(MIN_STEP, Math\.ceil\(widest\) \+ LABEL_AIR\);/);
  assert.match(piece, /ring: \{ width: 60, height: 60, borderRadius: 30, borderWidth: 1, alignItems: 'center', justifyContent: 'center' \},\n {2}inner: \{ width: 54, height: 54, borderRadius: 27, overflow: 'hidden'/);
  assert.match(piece, /<View style=\{\[s\.ring, \{ borderColor: theme\.line \}\]\}>/, 'the ring is the line of a box');
  assert.match(piece, /name: \{ \.\.\.Type\.caption, marginTop: 6 \}/);
  assert.match(piece, /<BusinessCategoryIcon category=\{category\} size=\{24\} color=\{theme\.text\} \/>/);
  assert.match(piece, /const side = Layout\.screen - \(at - RING\) \/ 2;/, 'the first ring at 16');
  assert.match(piece, /const tint = MAP_TINT\[theme\.isDark \? 'dark' : 'light'\];/, 'its map in the colors of the map');
  assert.deepEqual(sources.filter(({ rel, sf }) => rel !== 'components/profile-places.tsx' && /<ProfilePlaces\b/.test(sf.getFullText())).map(({ rel }) => rel), ['app/foodie/[id].tsx']);
  assert.match(fs.readFileSync(path.join(root, 'components/placeholder.tsx'), 'utf8'), /<Bone width=\{60\} height=\{60\} round \/>/, 'the loading shape of a profile has them too');
});

test('following feels the same everywhere: one tick once it is done, and «Siguiendo» always asks', () => {
  // Revisión general (25 dic 2026): cada pantalla daba otra háptica (selección, impacto o ninguna) y
  // el perfil de una persona dejaba de seguir sin preguntar. Suena cuando el cambio ya se hizo (si
  // falla, no) y nunca al abrir la confirmación; «Dejar de seguir» se pregunta en todos lados.
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  assert.doesNotMatch(read('components/follow-button.tsx'), /Haptics/, 'the piece only draws; who changes it, ticks');
  for (const rel of ['app/amigos.tsx', 'app/foodie/seguidores.tsx', 'app/foodie/[id].tsx', 'components/people-suggestions.tsx', 'components/place-list.tsx', 'components/today-post.tsx']) {
    const text = read(rel);
    assert.match(text, /Haptics\.selectionAsync\(\)\.catch\(\(\) => \{\}\)/, rel);
    assert.doesNotMatch(text, /impactAsync\(Haptics\.ImpactFeedbackStyle\.Light\)\.catch\(\(\) => \{\}\);\n\s*\} catch/, rel);
    assert.match(text, /Alert\.alert\(noWidow\('Dejar de seguir'\)/, `${rel}: «Siguiendo» asks first`);
  }
  assert.match(read('lib/controllers/usePatioDetailController.ts'), /const handleToggleSaved = useCallback\(async \(\) => \{[\s\S]*?Haptics\.selectionAsync\(\)\.catch\(\(\) => \{\}\);\n {2}\}, \[patio\]\);/);
});

test('Editorial New only from 21, with no exception; titles and numbers stay in Neue Montreal', () => {
  // Parco, 28 dic 2026 («la combinada», con los números en Neue Montreal): Editorial en lo que
  // se cuenta (nombre del lugar, listas, historia, la voz de la marca), nunca más chica que 21
  // (en chico se adelgaza: la prueba de Codex del 27 dic). El par «¿Qué hay hoy?» /
  // «Saaaaaaabes.» bajo el logo sube de 15 a 21 y ya no es excepción. Monument salió.
  const small = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || !/^(Fonts\.editorial|Fonts\.editorialItalic)$/.test(style.props.fontFamily ?? '')) return;
    const size = style.num('fontSize');
    if (size !== null && size < 21) small.push(`${context.rel} ${style.name} ${size}`);
  });
  assert.deepEqual(small, []);
  const theme = fs.readFileSync(path.join(root, 'lib/theme.tsx'), 'utf8');
  assert.doesNotMatch(theme, /Monument-|Fonts\.brand/, 'Monument is gone');
  for (const role of ['celebration', 'story', 'storyTitle', 'storySection']) {
    const line = theme.match(new RegExp(`\\n  ${role}: +\\{([^}]*)\\}`))?.[1] ?? '';
    assert.match(line, /fontFamily: Fonts\.editorial/, `${role} is Editorial`);
    const size = Number(line.match(/fontSize: (\d+)/)?.[1]);
    const height = Number(line.match(/lineHeight: (\d+)/)?.[1]);
    assert.ok(size >= 21 && height / size >= 1.22, `${role}: ${size}/${height}, from 21 and 1.22 or more`);
  }
  for (const role of ['screen', 'number', 'title', 'section', 'metric']) {
    const line = theme.match(new RegExp(`\\n  ${role}: +\\{([^}]*)\\}`))?.[1] ?? '';
    assert.doesNotMatch(line, /fontFamily/, `${role} stays in Neue Montreal`);
  }
});

test('a full-screen empty state takes the height that is left and centers there; only an embedded one has its own', () => {
  const empty = fs.readFileSync(path.join(root, 'components/empty-state.tsx'), 'utf8');
  assert.match(empty, /minHeight === undefined \? s\.fill : \{ minHeight \}/);
  assert.match(empty, /fill: \{ flexGrow: 1, minHeight: 280 \}/);
  assert.match(empty, /justifyContent: 'center'/);
});
