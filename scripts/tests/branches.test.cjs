/* global __dirname */
// Sucursales (Parco, 13 dic 2026): una en la ficha, las demás en el mapa. La fila, la ficha y
// el mapa en grande hablan siempre del mismo lugar, medido desde la persona.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
function load(relative, mocks = {}) {
  const output = ts.transpileModule(read(relative), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)((id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    if (id.startsWith('./')) return load(path.join(path.dirname(relative), `${id}.ts`));
    return {};
  }, module, module.exports);
  return module.exports;
}
const map = load('lib/place-map.ts');
const N = ' ';

const at = (latitude, longitude) => ({ latitude, longitude });
const toks = {
  id: 'toks', name: 'Toks', area: 'Narvarte', address: 'Dr. Vértiz 800', categories: ['Café'], price: '$', menu: [], rating: 'Nuevo', weeklyHours: null,
  ...at(19.3972, -99.1518), modalidad: 'local',
  puntos: [
    { id: 'roma', nombre: 'Toks Roma', direccion: 'Medellín 120', ...at(19.414, -99.163) },
    { id: 'valle', nombre: 'Sucursal Del Valle', direccion: 'Av. Coyoacán 1500, Del Valle', ...at(19.378, -99.172) },
    { id: 'centro', nombre: 'Sucursal Centro', ...at(19.434, -99.139) },
  ],
};
const two = { ...toks, puntos: toks.puntos.slice(0, 1) };
const alone = { ...toks, puntos: undefined };
const tianguis = {
  ...toks, id: 'beto', name: 'Tacos Don Beto', area: '', address: '', modalidad: 'itinerante', ...at(0, 0),
  puntos: [
    { id: 'pensil', nombre: 'Tianguis de la Pensil', ...at(19.45, -99.18), dias: [3] },
    { id: 'tacuba', nombre: 'Tianguis de Tacuba', ...at(19.46, -99.19), dias: [4] },
  ],
};
const home = { ...toks, id: 'casa', modalidad: 'domicilio', puntos: undefined, offMap: true };
const inNarvarte = at(19.396, -99.15);
const inRoma = at(19.4145, -99.1625);

test('a branch is called by its area, without repeating the business; a number stays as written', () => {
  const names = { 'Sucursal Roma': 'Roma', 'Toks Roma': 'Roma', 'TOKS - Narvarte': 'Narvarte', 'suc. del Valle': 'Del Valle', 'Sucursal de Coyoacán': 'Coyoacán', 'Sucursal 2': 'Sucursal 2', 'Toks': 'Toks', 'Roma': 'Roma',
    'Sucursal Jardines del Pedregal de San Ángel': 'Jardines del Pedregal de San Ángel' };
  for (const [written, shown] of Object.entries(names)) assert.equal(map.branchName('Toks', written), shown, written);
});

test('a row names one branch: the closest to you, with the distance of that same branch', () => {
  assert.deepEqual([map.placeWhere(toks, inNarvarte).area, map.placeWhere(toks, inRoma).area], ['Narvarte', 'Roma']);
  assert.ok(map.placeWhere(toks, inRoma).km < 0.2);
  assert.deepEqual(map.placeWhere(toks, null), { key: 'main', area: 'Narvarte', ...at(19.3972, -99.1518), km: null }, 'without your location, the main address and no distance');
  // Looking at another part of the city: its branch there, but how far it is from you.
  const there = map.placeWhere(toks, inNarvarte, { near: inRoma });
  assert.equal(there.area, 'Roma');
  assert.ok(there.km > 2 && there.km < 3);
  // «toks roma» asks for that one, wherever you are; «toks» names none.
  assert.equal(map.placeWhere(toks, inNarvarte, { asked: 'Toks  ROMÁ' }).area, 'Roma');
  assert.equal(map.placeWhere(toks, inNarvarte, { asked: 'toks' }).area, 'Narvarte');
  assert.equal(map.placeWhere(tianguis, inRoma, { weekday: 3 }).area, 'Tianguis de la Pensil', 'a tianguis: where it is today');
  assert.deepEqual([map.placeWhere(home, inRoma).area, map.placeWhere(home, inRoma).km], ['Narvarte', null], 'delivery only: its area, never how far');
  assert.equal(map.placeAreas(toks), 'Narvarte Toks Roma Sucursal Del Valle Sucursal Centro');
});

test('a search starts from you, unless you moved the map to another area or you are in another city', () => {
  const roma = { ...inRoma, latitudeDelta: 0.012, longitudeDelta: 0.012 };
  assert.equal(map.searchOrigin(inNarvarte, roma, false), inNarvarte, 'the camera framed another area by itself');
  assert.deepEqual(map.searchOrigin(inNarvarte, roma, true), inRoma, 'you moved it there');
  assert.equal(map.searchOrigin(inRoma, roma, true), inRoma);
  assert.deepEqual(map.searchOrigin(at(20.67, -103.35), roma, false), inRoma, 'from Guadalajara, what the map shows');
  assert.deepEqual(map.searchOrigin(null, roma, false), inRoma);
});

test('the ficha opens on the branch you tapped or, if none, on the closest one', () => {
  const marks = map.placeMarks(toks, 3);
  const main = (options) => map.mainMark(toks, marks, 3, options)?.key;
  assert.deepEqual([main(), main({ here: inRoma }), main({ here: inRoma, key: 'valle' }), main({ here: inRoma, key: 'ya-no-existe' })], ['main', 'roma', 'valle', 'roma']);
  assert.equal(map.mainMark(tianguis, map.placeMarks(tianguis, 3), 3, { here: at(19.46, -99.19) }).key, 'pensil', 'a tianguis goes by day, not by distance');
  // One pin per branch; each opens the ficha on its own.
  const pins = map.placePins(toks, 3);
  assert.deepEqual(pins.map((pin) => pin.id), ['toks#main', 'toks#roma', 'toks#valle', 'toks#centro']);
  assert.deepEqual(pins.map((pin) => pin.label), ['Toks, Narvarte', 'Toks, Roma', 'Toks, Del Valle', 'Toks, Centro']);
  assert.deepEqual(map.placePins(alone, 3).map((pin) => pin.label), ['Toks']);
  assert.deepEqual([map.placePins(home, 3), map.placePins({ ...tianguis, offMap: true }, 1)], [[], []]);
  assert.deepEqual(map.placeHref(toks, 'roma', { platillo: 'Molletes' }).params, { id: 'toks', sucursal: 'roma', platillo: 'Molletes' });
  assert.deepEqual(map.placeHref(alone, 'main').params, { id: 'toks' });
});

test('the address says the area once', () => {
  assert.equal(map.markAddress({ detail: 'Dr. Vértiz 800', area: 'Narvarte' }), 'Dr. Vértiz 800, Narvarte');
  assert.equal(map.markAddress({ detail: 'Av. Coyoacán 1500, Del Valle', area: 'Del Valle' }), 'Av. Coyoacán 1500, Del Valle', 'the area is said once');
  assert.equal(map.markAddress({ detail: null, area: 'Centro' }), 'Centro');
});

test('the ficha says the others with the shop icon and how many, in the address line; they show on the main map', () => {
  const ficha = read('app/patio/[id].tsx');
  // Parco, 15 dic 2026, opción B: un renglón con la letra del horario; sin caja ni renglón propio.
  assert.match(ficha, /\{branchCount > 0 && \(\s+<TouchableOpacity[^>]*onPress=\{showBranches\}/);
  assert.match(ficha, /name="storefront-outline" size=\{14\}/);
  assert.match(ficha, /address: \{ \.\.\.Type\.caption, color: t\.textMute/);
  assert.match(ficha, /onPress=\{\(\) => openInMaps\(mapMark\)\}/, 'the mapita opens Maps directly');
  assert.match(read('app/explorar.tsx'), /searchFor\(wanted\)/, 'the main map searches the place');
  assert.doesNotMatch(ficha, /<GroupLabel>Otras sucursales|puntos\.map\(\(punto\) => \{/);
});
