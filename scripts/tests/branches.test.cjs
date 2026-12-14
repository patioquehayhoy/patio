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
const travel = load('lib/travel.ts');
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

test('one line for the others: how many or, if it is only one, which and how far', () => {
  const line = (patio, here, key) => { const marks = map.placeMarks(patio, 3); return map.otherBranches(marks, map.mainMark(patio, marks, 3, { here, key }), here); };
  assert.equal(line(alone, inRoma), null);
  assert.deepEqual(line(toks, inRoma), { title: 'Otras 3 sucursales', open: 'roma' });
  assert.deepEqual(line(two, inNarvarte), { title: 'Otra sucursal', value: `Roma · 2.4${N}km`, open: 'roma' });
  assert.deepEqual(line(two, null), { title: 'Otra sucursal', value: 'Roma', open: 'roma' });
  assert.equal(line(tianguis, inRoma), null);
  assert.equal(map.markAddress({ detail: 'Dr. Vértiz 800', area: 'Narvarte' }), 'Dr. Vértiz 800, Narvarte');
  assert.equal(map.markAddress({ detail: 'Av. Coyoacán 1500, Del Valle', area: 'Del Valle' }), 'Av. Coyoacán 1500, Del Valle', 'the area is said once');
  assert.equal(map.markAddress({ detail: null, area: 'Centro' }), 'Centro');
});

test('the big map: your area, the chosen one named with its address, and the ficha keeps it', () => {
  const marks = map.placeMarks(toks, 3);
  const roma = map.mainMark(toks, marks, 3, { key: 'roma' });
  assert.equal(map.markTitle(toks, marks, roma), 'Toks Roma');
  assert.equal(map.markTitle(alone, map.placeMarks(alone, 3), marks[0]), 'Toks');
  assert.equal(map.markTitle({ ...toks, name: 'Café Roma' }, marks, roma), 'Café Roma');
  const open = { ...toks, weeklyHours: load('lib/horario.ts').crearHorarioBase('08:00', '23:00') };
  assert.equal(map.markMeta(open, marks, roma, new Date('2026-12-02T19:00:00Z')), `Abierto · cierra 11${N}pm · Medellín 120`);
  // Opened from the mini map: the place and you. Opened to choose: also the closest ones.
  assert.equal(map.bigMapPoints(inRoma, marks, roma).length, 2);
  assert.equal(map.bigMapPoints(inRoma, marks, roma, true).length, 5);
  assert.equal(map.bigMapPoints(at(20.6, -103.3), marks, roma).length, 1, 'from another city, the place and its streets');
  map.leaveBranch('toks', 'valle');
  assert.deepEqual([map.takeBranch('toks'), map.takeBranch('toks')], ['valle', null], 'only once');
});

test('the map stays still when everything already fits', () => {
  const frame = map.frameOf([inRoma]);
  assert.ok(Math.abs(frame[1].latitude - frame[0].latitude - 0.004) < 1e-9, 'one place: also its streets');
  assert.equal(map.frameOf([at(0, 0)]), null);
  const region = { ...inRoma, latitudeDelta: 0.02, longitudeDelta: 0.02 };
  assert.equal(map.frameVisible(frame, region), true);
  assert.equal(map.frameVisible(frame, region, 0.45), false, 'under the back button it does not count');
  assert.equal(map.frameVisible(map.frameOf([inRoma, inNarvarte]), region), false);
});

test('the route of Apple, when there is one, gives the minutes; without it they are estimated', () => {
  assert.equal(travel.routeMinutes(7 * 60 + 10), 7);
  assert.equal(travel.travelLine(0.4, 6), `6${N}min a pie · 400${N}m`);
  const react = { useEffect: (run) => { run(); } };
  const store = { './tiny-store': { createStore: (value) => ({ get: () => value, set: (next) => { value = next; } }), useStore: (from, select) => select(from.get()) } };
  const android = load('lib/route.ts', { ...store, react, 'react-native': { Platform: { OS: 'android' } }, 'expo-modules-core': { requireOptionalNativeModule() { throw new Error('only on iPhone'); } } });
  assert.equal(android.useRoute(inRoma, inNarvarte, 'walk'), null);
  const old = load('lib/route.ts', { ...store, react, 'react-native': { Platform: { OS: 'ios' } }, 'expo-modules-core': { requireOptionalNativeModule: () => null } });
  assert.equal(old.useRoute(inRoma, inNarvarte, 'walk'), null, 'an app installed before the module keeps working');
  assert.equal(old.parseRoute({ points: [19.4, -99.1], meters: 1, seconds: 1 }), null, 'one point is no line');
  assert.deepEqual(old.parseRoute({ points: [1, 2, 3, 4], meters: 5, seconds: 6 }), { points: [at(1, 2), at(3, 4)], meters: 5, seconds: 6 });
});

test('the ficha has one line for the others, never one strip each, at 16 from the address', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /\{others && \(\s+<Group style=\{s\.branches\}>\s+<Row title=\{others\.title\} value=\{others\.value\} chevron/);
  assert.match(ficha, /branches: \{ marginTop: 16 \}/);
  assert.doesNotMatch(ficha, /<GroupLabel>Otras sucursales|puntos\.map\(\(punto\) => \{/);
  const big = read('app/mapa/[id].tsx');
  assert.match(big, /leaveBranch\(placeId, branch\)/);
  assert.match(big, /accessibilityLabel=\{spoken\(mark\)\}/, 'VoiceOver says each branch and how far it is');
});
