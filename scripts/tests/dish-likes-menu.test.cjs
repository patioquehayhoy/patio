/* global __dirname */
// «Me gusta» en el menú y en Actividad (Parco y Jev, 22 dic 2026; docs/research/jev_likes_menu_3_2026-12-22.py):
// el número debajo del corazón, en una columna igual para todo el menú; en Actividad, la foto del
// platillo a la derecha y tocarlo lleva a la ficha en ese platillo o, si hoy no está, al panel.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const load = (file, deps = {}) => {
  const out = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((id) => {
    if (deps[id]) return deps[id];
    throw new Error(`falta ${id}`);
  }, m, m.exports);
  return m.exports;
};
const canonicalDishName = (nombre) => nombre.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const identity = load('lib/dish-identity.ts', { './menu-store': { canonicalDishName } });
const photoUrl = load('lib/dish-photo-url.ts');
const liked = load('lib/liked-dish.ts', { './dish-identity': identity, './dish-photo-url': photoUrl });
const { compactCount } = load('lib/compact-count.ts');

const dish = (nombre, extra = {}) => ({ id: nombre, nombre, descripcion: '', precio: '', ...extra });
const menu = (...platillos) => ({ secciones: [{ id: 's', nombre: 'GUISADOS', precio: '', platillos }] });
const photo = (name) => `${photoUrl.DISH_PHOTO_PREFIX}negocio/${name}.jpg`;

test('one short count for the whole app: 7 · 412 · 1.3k · 12.5k · 125.3k · 1.2M', () => {
  assert.deepEqual([7, 412, 999, 1000, 1300, 12500, 125300, 1200000].map(compactCount), ['7', '412', '999', '1k', '1.3k', '12.5k', '125.3k', '1.2M']);
  assert.match(read('lib/patio-card-info.ts'), /compactCount\(count\)/, 'the place card counts reviews the same way');
});

test('the liked dish is found by its identity: plurals, accents, order and its other names', () => {
  const today = menu(dish('Pollo con mole'), dish('Pozole rojo', { antes: ['Pozole'] }));
  assert.equal(liked.hasDish(today, 'Mole con pollo'), true, 'same words in another order');
  assert.equal(liked.hasDish(today, 'POZOLE'), true, 'a name the business confirmed before');
  assert.equal(liked.hasDish(today, 'Pozole verde'), false, 'a different dish never joins');
  assert.equal(liked.hasDish(null, 'Mole con pollo'), false);
});

test('its photo comes from the newest menu that has one; never a photo from outside Patio', () => {
  const newest = menu(dish('Enchiladas verdes'), dish('Tacos de camarón', { foto: 'https://example.com/x.jpg' }));
  const older = menu(dish('Enchilada verde', { foto: photo('enchiladas-2') }));
  const oldest = menu(dish('Enchiladas verdes', { foto: photo('enchiladas-1') }));
  assert.equal(liked.likedDishPhoto('Enchiladas verdes', [newest, older, oldest]), photo('enchiladas-2'));
  assert.equal(liked.likedDishPhoto('Tacos de camarón', [newest]), undefined, 'outside the dish-photos bucket it is not shown');
  assert.equal(liked.likedDishPhoto('Arroz rojo', [newest, undefined, null]), undefined, 'without a photo the row goes without one');
});

test('the menu: the heart and, under it, how many; the price alone on its line', () => {
  const ficha = read('app/patio/[id].tsx');
  const piece = read('components/dish-like.tsx');
  assert.match(ficha, /<DishLikeMeasure counts=\{menuLikeCounts\}/, 'one width for every column of the menu');
  assert.match(ficha, /<DishLike name=\{item\.name\} count=\{likes\} width=\{likeWidth\} own=\{own\}/);
  assert.doesNotMatch(ficha, /Lo que más gusta|mostLiked/, 'the number already says what people like most');
  assert.match(ficha, /const likeColumn = !own \|\| menuLikeCounts\.some/, 'your ficha without likes keeps the prices at the edge');
  assert.match(piece, /count: \{ \.\.\.Type\.caption, marginTop: 2/, 'the count sits on the description line');
  assert.match(piece, /Math\.max\(DISH_LIKE_MIN_WIDTH, Math\.ceil\(widest\)\)/, 'never narrower than the heart');
  assert.match(piece, /name="heart" size=\{IconSize\.inline\} color=\{theme\.textMute\}/, 'your own: the gray heart that is not tapped, as on your notice');
  assert.match(piece, /accessibilityValue=\{count > 0 \? \{ text: spoken \}/, 'VoiceOver says how many');
});

test('«Recomendado» goes under the description, in gray: no orange caption on a dish', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.doesNotMatch(ficha, /featuredLabel/);
  assert.match(ficha, /<View style=\{s\.dishNote\} accessible=\{false\}>\s*<Ionicons name="star" size=\{12\} color=\{theme\.textMute\} \/>\s*<Text style=\{s\.dishNoteText\}[^>]*>Recomendado/);
  assert.match(ficha, /featured \? ', recomendado' : ''/, 'VoiceOver says it with the name');
});

test('Actividad: the dish photo on the right, and it takes you to the dish or to who liked it', () => {
  const activity = read('app/resenas.tsx');
  assert.match(activity, /'le dio' : 'le dieron'\} me gusta a/);
  assert.doesNotMatch(activity, /like a tu/, 'the button is called «Me gusta»; «a tu Enchiladas» did not agree');
  assert.match(activity, /right=\{photo \? <Tile><Image/);
  // Mi Patio es una pestaña: se abre como si la tocaras abajo (lib/navigation), nunca encima.
  assert.match(activity, /if \(onToday\(name\)\) openTab\('\/mi-patio', \{ platillo: name \}\);\s*else router\.push\(\{ pathname: '\/me-gusta', params: \{ platillo: name \} \}\);/);
  assert.match(activity, /\{'\\u00A0'\}<Text style=\{\{ color: c\.textMute \}\}>\{time\}<\/Text>/, 'the time never ends alone on a line');
  assert.match(read('app/mi-patio.tsx'), /own focusDish=\{platillo\}/);
  assert.match(read('app/patio/[id].tsx'), /if \(!focusDish\) \{ focusedDish\.current = null; return; \}/, 'arriving at the same dish again scrolls again');
});

test('who liked it opens as a full panel, never the glass sheet', () => {
  assert.equal(fs.existsSync(path.join(root, 'components/dish-like-detail-sheet.tsx')), false);
  assert.match(read('app/_layout.tsx'), /name="me-gusta" options=\{\{ headerShown: false, presentation: 'fullScreenModal'/);
  const panel = read('app/me-gusta.tsx');
  assert.match(panel, /<NavBar title="Me gusta" onBack=\{[^\n]*\} icon="close" backLabel="Cerrar" \/>/);
  assert.match(panel, /sub=\{menuOf\(person\.fecha\)\}/, 'each person with the menu where they liked it');
  assert.match(read('lib/dish-likes.ts'), /fecha: localMenuDate\(new Date\(row\.created_at\)\)/, 'the day of the business, not of UTC');
});
