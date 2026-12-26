/* global __dirname */
// Hoy del negocio (Parco, 20 dic 2026): la gráfica por hora y cómo se pone el menú de hoy. El
// menú de hoy parte del último en el editor (21 dic 2026: la lista para palomear se quitó).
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
const today = load('lib/business-today.ts', (id) => (id === '@/lib/supabase' ? { supabase: {} } : { getDemoBusinessSnapshot: () => null }));
const routes = [];
const history = load('lib/controllers/useMenuHistoryController.ts', (id) => (id === 'expo-router' ? { router: { push: (route) => routes.push(route) } } : {}));

const dish = (nombre, extra = {}) => ({ id: nombre, nombre, descripcion: '', precio: '', ...extra });
const menu = (fecha, secciones, extra = {}) => ({ id: fecha, fecha, published: true, secciones: { secciones }, ...extra });
const sec = (nombre, platillos) => ({ id: nombre, nombre, precio: '', platillos });

test('the menu of today starts from the last one; tomorrow is a copy of today', () => {
  const yesterday = menu('2026-12-20', [sec('GUISADOS', [dish('Mole con pollo', { agotado: true }), dish('Chiles rellenos')])]);
  const live = menu('2026-12-21', [sec('GUISADOS', [dish('Enchiladas verdes', { agotado: true })])], { nombre: 'Comida corrida' });
  const scheduled = menu('2026-12-22', [sec('GUISADOS', [dish('Pozole')])], { publishAt: '2026-12-22T15:00:00.000Z' });

  const fromYesterday = history.latestMenuSeed([scheduled, yesterday], '2026-12-21');
  assert.equal(fromYesterday.localLive, undefined, 'yesterday opens as a new draft, never the published one');
  assert.deepEqual(fromYesterday.secciones[0].platillos.map((d) => [d.nombre, d.agotado]), [['Mole con pollo', undefined], ['Chiles rellenos', undefined]], 'yesterday’s «Se acabó» does not come back; tomorrow’s scheduled menu is not «the last»');

  const sameDay = history.latestMenuSeed([scheduled, live, yesterday], '2026-12-21');
  assert.equal(sameDay.localLive, true, 'published today: it changes in place («Actualizar»)');
  assert.equal(sameDay.localDraftId, '2026-12-21');

  const slot = { fecha: '2026-12-22', publishAt: '2026-12-22T15:00:00.000Z' };
  const tomorrow = history.latestMenuSeed([live, yesterday], '2026-12-21', slot);
  assert.equal(tomorrow.localLive, undefined, 'for tomorrow, a copy: today stays as it is');
  assert.equal(tomorrow.localDraftId, undefined);
  assert.equal(tomorrow.localFecha, '2026-12-22', 'the copy carries its day and hour, so the editor schedules it');
  assert.equal(tomorrow.localPublishAt, slot.publishAt);
  assert.equal(tomorrow.localNombre, 'Comida corrida');
  assert.equal(tomorrow.secciones[0].platillos[0].agotado, undefined);
  assert.equal(live.secciones.secciones[0].platillos[0].agotado, true, 'today’s menu is not touched');

  assert.equal(history.latestMenuSeed([], '2026-12-21'), null, 'no menus: the editor opens empty');
});

test('every way to the menu of today opens the same editor', () => {
  routes.length = 0;
  history.openLatestMenu();
  history.openLatestMenu('manana');
  assert.deepEqual(routes, [
    { pathname: '/menu-editar', params: { desde: 'ultimo' } },
    { pathname: '/menu-editar', params: { desde: 'ultimo', para: 'manana' } },
  ]);
  const editor = read('app/menu-editar.tsx');
  assert.match(editor, /const slot = tomorrow \? nextPublishSlot\(getFonditaHorarioSemanal\(\)\) : null;/, 'the same hour Hoy shows in «Deja listo lo de mañana»');
  assert.match(editor, /latestMenuSeed\(menus, localMenuDate\(\), forDay\)/);
  const composer = read('components/menu-composer.tsx');
  assert.match(composer, /const label = live \? 'Actualizar' : plannedFor \? 'Programar' : 'Publicar';/, 'a menu for another day is scheduled by the main button, never published over today');
  assert.match(composer, /\{!live && !plannedFor && <View ref=\{scheduleRef\}/, 'one button per job: no second «Programar»');
  assert.match(composer, /Sale solo \$\{comesOut/);
  assert.match(read('lib/notification-routes.ts'), /pathname: '\/menu-editar', params: \{ desde: 'ultimo' \}/);
  assert.match(read('app/crear.tsx'), /pathname: '\/menu-editar', params: \{ desde: 'ultimo' \}/);

  const bar = read('components/bottom-tab-bar.tsx');
  assert.match(bar, /<ActionSheet/);
  assert.match(bar, /label: 'Menú de hoy', sectionLabel: 'Menú', description: 'Parte del último', icon: 'copy-outline', afterDismiss: true, onPress: \(\) => openLatestMenu\(\)/);
  assert.match(bar, /hasLast === false\s*\? \{ label: 'Menú nuevo', sectionLabel: 'Menú', description: 'Platillo por platillo', icon: 'create-outline'/, 'with no menu to start from, the «+» says it starts a new one');
  assert.match(read('lib/controllers/useMenuHistoryController.ts'), /export async function hasLatestMenu\(\)/);
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /label="Partir del último" onPress=\{\(\) => openLatestMenu\(\)\}/);
  assert.match(hoy, /onPress=\{\(\) => openLatestMenu\('manana'\)\}/);
  assert.match(hoy, /label="Crear menú" onPress=\{\(\) => router\.push\('\/crear'\)\}/);
  assert.doesNotMatch(hoy, /primer menú/, 'with every menu deleted it is not the first one');
  assert.match(read('app/patio/[id].tsx'), /if \(!live\) \{ openLatestMenu\(\); return; \}/);
  assert.match(hoy, /abrieron tu ficha hoy/);
  assert.match(hoy, /A qué hora te abren/);
});

test('the list to tick dishes is gone everywhere', () => {
  for (const file of ['app/menu-hoy.tsx', 'lib/dish-library.ts']) assert.equal(fs.existsSync(path.join(root, file)), false, file);
  for (const file of ['app/_layout.tsx', 'app/hoy.tsx', 'components/bottom-tab-bar.tsx', 'app/patio/[id].tsx']) {
    assert.doesNotMatch(read(file), /menu-hoy|dish-library|[Pp]alome/, file);
  }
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
