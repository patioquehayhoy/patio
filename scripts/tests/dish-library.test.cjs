/* global __dirname */
// «Lo de hoy» como recetario (Parco, 20 dic 2026) y la gráfica por hora de Hoy.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const load = (file, deps) => {
  const out = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((id) => deps(id), m, m.exports);
  return m.exports;
};
const store = load('lib/menu-store.ts', (id) => (id === './photo-hash' ? load('lib/photo-hash.ts', () => ({})) : {}));
const identity = load('lib/dish-identity.ts', (id) => (id === './menu-store' ? store : {}));
const carta = load('lib/menu-carta.ts', () => ({}));
const lib = load('lib/dish-library.ts', (id) => (id === './dish-identity' ? identity : id === './menu-carta' ? carta : {}));
const today = load('lib/business-today.ts', (id) => (id === '@/lib/supabase' ? { supabase: {} } : { getDemoBusinessSnapshot: () => null }));

const dish = (nombre, extra = {}) => ({ id: nombre, nombre, descripcion: '', precio: '', ...extra });
const menu = (fecha, secciones, published = true) => ({ fecha, published, secciones: { secciones } });
const sec = (nombre, platillos, extra = {}) => ({ id: nombre, nombre, precio: '', platillos, ...extra });

test('the last menu comes checked; older dishes wait unchecked, most made first; the carta stays out', () => {
  const menus = [
    menu('2026-12-17', [sec('SOPAS', [dish('Sopa de fideo'), dish('Arroz rojo')]), sec('GUISADOS', [dish('Mole con pollo', { agotado: true })]), sec('CARTA', [dish('Agua de jamaica')], { carta: true })]),
    menu('2026-12-16', [sec('Sopas', [dish('Consomé de pollo'), dish('Sopa de fideo')]), sec('GUISADOS', [dish('Enchiladas verdes'), dish('Pollo con mole')])]),
    menu('2026-12-15', [sec('GUISADOS', [dish('Enchiladas verdes'), dish('Chiles rellenos')]), sec('POSTRES', [dish('Flan')])]),
    menu('2026-12-21', [sec('GUISADOS', [dish('Pozole')])]),
  ];
  const built = lib.buildDishLibrary(menus, '2026-12-20');
  assert.deepEqual(built.sections.map((s) => s.nombre), ['SOPAS', 'GUISADOS', 'POSTRES'], 'sections by name, the newest order first; nothing from the future');
  assert.deepEqual(built.sections[1].dishes.map((d) => d.dish.nombre), ['Mole con pollo', 'Enchiladas verdes', 'Chiles rellenos'], '«Pollo con mole» is the same dish');
  assert.equal(built.sections[1].dishes[0].times, 2);
  assert.equal(built.sections[1].dishes[0].dish.agotado, undefined, 'yesterday’s «Se acabó» does not come back');
  assert.equal(built.checked.length, 3);
  assert.ok(!built.sections.some((s) => s.nombre === 'CARTA'));
  const out = lib.menuFromLibrary(built, new Set([built.sections[0].dishes[0].key, built.sections[2].dishes[0].key]), (() => { let n = 0; return () => `id${n++}`; })());
  assert.deepEqual(out.secciones.map((s) => [s.nombre, s.platillos.map((d) => d.nombre)]), [['SOPAS', ['Sopa de fideo']], ['POSTRES', ['Flan']]]);
});

test('no menus yet: nothing to check (the first time is Crear)', () => {
  const built = lib.buildDishLibrary([], '2026-12-20');
  assert.equal(built.sections.length, 0);
  assert.equal(built.base, null);
});

test('history line: short, typical and long ago', () => {
  const entry = (times, lastDay) => ({ key: 'k', dish: dish('x'), times, lastDay });
  assert.equal(lib.dishHistoryLine(entry(31, '2026-12-17'), '2026-12-20'), 'Salió 31 veces');
  assert.equal(lib.dishHistoryLine(entry(1, '2026-12-19'), '2026-12-20'), 'La última vez, ayer');
  assert.equal(lib.dishHistoryLine(entry(3, '2026-12-11'), '2026-12-20'), 'La última vez, hace 9 días');
  assert.equal(lib.dishHistoryLine(entry(2, '2026-11-29'), '2026-12-20'), 'La última vez, hace 3 semanas');
});

test('the hour chart shows 9 to 18 at least, and more if people came earlier or later', () => {
  const hours = Array(24).fill(0);
  assert.deepEqual(today.chartHours(hours, null), [9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
  hours[7] = 2; hours[21] = 1;
  const shown = today.chartHours(hours, null);
  assert.equal(shown[0], 7);
  assert.equal(shown[shown.length - 1], 21);
  assert.equal(today.peakLabel({ weekday: 0, hour: 13 }), 'Los domingos de 13:00 a 14:00');
  assert.equal(today.peakLabel({ weekday: 3, hour: 23 }), 'Los miércoles de 23:00 a 0:00');
});

test('the «+» opens the anchored menu and Hoy leads to «Lo de hoy»', () => {
  const bar = read('components/bottom-tab-bar.tsx');
  assert.match(bar, /<ActionSheet/);
  assert.match(bar, /'\/menu-hoy'/);
  assert.doesNotMatch(bar, /router\.push\('\/crear'\)/);
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /Partir del último/);
  assert.match(hoy, /abrieron tu ficha hoy/);
  assert.match(hoy, /A qué hora te abren/);
});
