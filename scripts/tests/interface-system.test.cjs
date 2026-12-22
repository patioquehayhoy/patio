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
    if (size && !SIZES.has(Number(size[1])) && !(context.rel === 'components/like-burst.tsx' && size[1] === '72')) wrong.push(`${context.at(context.node)} ${size[1]}`);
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
  const PIECES = ['group', 'action-sheet', 'compact-button', 'choice', 'post-actions', 'glass-icon', 'glass-button', 'business-category-icon'].map((name) => `components/${name}.tsx`);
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
    'app/patio/[id].tsx followToast', 'app/patio/[id].tsx followToastInner', 'app/patio/[id].tsx returnPill', 'app/patio/[id].tsx returnPillShadow', // avisos que flotan
    'components/toggle-switch.tsx track', // el interruptor
    'components/foodie-filter-bar.tsx activeCount', // la cuenta de una insignia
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
    'components/search-field.tsx field', 'app/perfil-comunidad.tsx input', // campos sueltos
    'components/foodie-filter-bar.tsx organizer', 'app/historial.tsx control', // filtros de 40
    'app/comunidad-acceso.tsx input', 'app/fondero-acceso.tsx field', 'app/fondero-acceso.tsx backBtn', 'components/email-code-form.tsx input', 'components/button.tsx glass', // en vidrio, sobre foto
    'app/onboarding.tsx role', 'app/onboarding.tsx artCardWrap', // en vidrio, sobre foto
    'app/patio/[id].tsx earnedBadge', // insignia redonda
    'app/explorar.tsx clusterPin', 'app/patio/[id].tsx mapMarker', 'app/patio/[id].tsx ring', // mapa (ring: cada lugar de un tianguis, 4 dic 2026)
    'app/perfil-comunidad.tsx avatar', 'components/bottom-tab-bar.tsx dot', // persona y punto
    'components/patio-identity-icon.tsx frame', 'components/business-logo-picker.tsx tile', // el filo de un logo o una foto
    'components/list-editorial.tsx thumb', // las fotitos encimadas de una lista se separan con el filo del lienzo, como las caras (16 dic 2026)
    'app/foto-menu.tsx pageThumb', 'app/foto-menu.tsx shutterOuter', 'app/onboarding.tsx shutter', // cámara
    'components/foodie-loading.tsx arc', // el arco que gira
    'components/choice.tsx gridFrame', // el ícono de la cuadrícula (Ionicons no lo trae), con el trazo de sus íconos
    'components/social-sign-in.tsx google', // el botón de Google con el filo de su guía de marca (#747775), 16 dic 2026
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
  ]);
  const wrong = [];
  visit((context) => {
    const style = styleOf(context);
    if (!style || POSTER.test(context.rel) || OK.has(`${context.rel} ${style.name}`) || /^corner(TL|TR|BL|BR)$/.test(style.name)) return;
    if (style.props.borderTopWidth || style.props.borderBottomWidth) wrong.push(`${context.at(context.node)} ${style.name}`);
    // Una línea dibujada como vista: solo la orilla de una barra y los apartados del manifiesto.
    if (style.props.height === 'StyleSheet.hairlineWidth' && !/^app\/(manifiesto|perfil-editar)\.tsx$|^components\/collapsing-header\.tsx$/.test(context.rel)) wrong.push(`${context.at(context.node)} ${style.name}`);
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
        if (!nested && !/fontSize|Type\./.test(style) && ![...style.matchAll(/\b(?:s|styles|sh|rowStyles)\.(\w+)/g)].some((match) => sized[match[1]]) && !/\bstyle\b.*\bstyle\b/.test(style)) {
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
  // su caja, el botón de adentro del buscador y la pestaña elegida en su riel.
  assert.equal(radius.row, radius.card - layout.lit);
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  assert.match(read('app/explorar.tsx'), /aiProButton: \{[^}]*borderRadius: Radius\.control - INSET/);
  // El aviso, concéntrico con la hoja de la ficha (components/notice-card, se traslapa desde la ficha).
  assert.match(read('app/patio/[id].tsx'), /notices: \{[^}]*marginTop: Layout\.screen - 24/);
  assert.match(read('components/notice-card.tsx'), /notice: \{[^}]*borderRadius: Radius\.sheet - Layout\.screen/);
  assert.match(read('components/choice.tsx'), /segment: \{[^}]*borderRadius: Radius\.option - RAIL/);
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
  assert.match(ficha, /\{!shown && <View style=\{\[StyleSheet\.absoluteFill, s\.container, \{ paddingTop: insets\.top \+ 8 \}\]\}>\{loadingBody\}<\/View>\}/, 'the same spinner in the same place until then');
  assert.match(ficha, /if \(shownFor\.current !== placeId\) setSettleGaveUp\(placeId\); \}, 1000\)/, 'never stuck on the spinner');
  assert.doesNotMatch(ficha, /getBusinessStats|getPatioHighlights|getDishLikeCounts|getProStatus/, 'the controller brings them with the place');
  // Todo lo que se dibuja al abrir llega con la ficha: seguidores, calificación, distancia, menú,
  // promoción y platillo recomendado, «me gusta» por platillo y la estrella de Pro.
  const controller = fs.readFileSync(path.join(root, 'lib/controllers/usePatioDetailController.ts'), 'utf8');
  assert.match(controller, /if \(found\) await Promise\.race\(\[Promise\.all\(\[statsArrived, reviewsArrived, menuArrived, highlightsArrived, likesArrived, proArrived, refreshKnownLocation\(\)\]\), wait\(HERO_WAIT_MS\)\]\);/);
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

