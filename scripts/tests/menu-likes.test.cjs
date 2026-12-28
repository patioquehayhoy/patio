/* global __dirname */
// «Lo que más gusta de tu menú» en Hoy (Parco, 28 dic 2026, docs/design/lo-que-gusta-2026-12-28.png): un «me gusta» es
// uno por persona y platillo, para siempre; cada platillo de hoy suma todos los suyos y aparte los nuevos de hoy.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const load = (file, deps = () => ({})) => {
  const out = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', '__DEV__', out)((id) => deps(id), m, m.exports, true);
  return m.exports;
};
const canonicalDishName = (nombre) => nombre.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const identity = load('lib/dish-identity.ts', (id) => (id === './menu-store' || id === '@/lib/menu-store' ? { canonicalDishName } : {}));
const { menuDishLikes } = load('lib/menu-likes.ts', () => identity);

test('each dish of today counts every like it ever got, plus the new ones apart', () => {
  const rows = menuDishLikes(
    [{ nombre: 'Mole con pollo' }, { nombre: 'Enchiladas verdes', antes: ['Enchiladas'] }, { nombre: 'Agua de jamaica' }],
    [{ name: 'Mole con pollo', likes: 112 }, { name: 'Enchiladas verdes', likes: 80 }, { name: 'Enchiladas', likes: 6 }, { name: 'Pozole', likes: 40 }],
    [{ name: 'Mole con pollo', likes: 2 }],
  );
  assert.deepEqual(rows, [
    { name: 'Mole con pollo', likes: 112, today: 2 },
    { name: 'Enchiladas verdes', likes: 86, today: 0 },
  ]);
});

test('nothing liked on today menu shows nothing', () => {
  assert.deepEqual(menuDishLikes([{ nombre: 'Sopa' }], [{ name: 'Pozole', likes: 4 }], []), []);
});

test('Hoy uses it, never the likes given today alone', () => {
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /menuDishLikes\(dishesOf\(liveMenu\), likeTotals/);
  assert.match(hoy, /Lo que más gusta de tu menú/);
  assert.doesNotMatch(hoy, /Lo que más gustó hoy/);
});
