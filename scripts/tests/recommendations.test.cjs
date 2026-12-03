const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

function load() {
  const code = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../../lib/recommendations.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', code)(module, module.exports, () => ({}));
  return module.exports;
}
const place = (id, categories, dishes, latitude = 19.396, longitude = -99.155) => ({
  id, name: id, categories, latitude, longitude, menu: [{ section: 'MENÚ', items: dishes.map((name) => ({ name })) }],
});

test('similar places share giros or dishes, never repeat the base or reviewed places', () => {
  const { similarPlaces } = load();
  const base = place('base', ['Tacos'], ['Al pastor', 'Suadero']);
  const all = [
    base,
    place('tacos-cerca', ['Tacos'], ['Pastor', 'Campechanos'], 19.397, -99.155),
    place('tacos-lejos', ['Tacos'], ['Suadero'], 19.5, -99.3),
    place('mismo-platillo', ['Fondita'], ['Tacos al pastor'], 19.396, -99.156),
    place('nada-que-ver', ['Postres'], ['Pastel de tres leches'], 19.396, -99.155),
    place('ya-reseñado', ['Tacos'], ['Al pastor'], 19.396, -99.155),
  ];
  const result = similarPlaces(base, all, new Set(['ya-reseñado'])).map((p) => p.id);
  assert.ok(!result.includes('base'));
  assert.ok(!result.includes('ya-reseñado'));
  assert.ok(!result.includes('nada-que-ver'), 'nothing in common');
  assert.equal(result[0], 'tacos-cerca', 'same giro and close wins');
  assert.ok(result.length <= 3);
});

test('at the end of the ficha, similar places that published today go first', () => {
  const { similarPlaces } = load();
  const base = place('base', ['Tacos'], ['Al pastor', 'Suadero']);
  const sinMenu = place('tacos-cerca', ['Tacos'], ['Pastor', 'Suadero'], 19.396, -99.155);
  const conMenu = { ...place('tacos-hoy', ['Tacos'], ['Pastor'], 19.41, -99.17), hasTodayMenu: true };
  const all = [base, sinMenu, conMenu, place('otro', ['Tacos'], ['Campechanos'], 19.397, -99.156)];
  assert.equal(similarPlaces(base, all)[0].id, 'tacos-cerca', 'by default, the most similar first');
  const today = similarPlaces(base, all, new Set(), 3, { todayFirst: true }).map((p) => p.id);
  assert.equal(today[0], 'tacos-hoy', 'the one with a menu today comes first');
  assert.ok(today.includes('tacos-cerca'), 'the others stay, after it');
  assert.ok(!today.includes('base'));
});

test('the ficha ends with «Parecidos cerca» using the place rows, never in the business own view', () => {
  const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /\{!own && <SimilarPlaces patio=\{patio\} \/>\}/);
  const piece = read('components/similar-places.tsx');
  assert.match(piece, /<GroupLabel[^>]*>Parecidos cerca<\/GroupLabel>/);
  assert.match(piece, /<PlaceRow /, 'same rows as the rest of the app, not a new carousel');
  assert.match(piece, /todayFirst: true/);
  assert.doesNotMatch(piece, /horizontal/, 'no carousel');
});
