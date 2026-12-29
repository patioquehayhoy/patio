/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
function load(relative) {
  const filename = path.resolve(root, relative);
  const module = { exports: {} };
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'module', 'exports', output)(
    (id) => load(path.resolve(path.dirname(filename), `${id}.ts`)), module, module.exports,
  );
  return module.exports;
}

const { menuTile, menuMeta, menuPeriod, periodFromDaysAgo, PERIOD_LABELS, tileSize } = load('lib/menu-tile.ts');
const { placeTileCandidates, placeIcon } = load('lib/place-tile.ts');
const { placePhotoMini } = load('lib/place-photo-url.ts');
const { isBusinessLogoUrl, BUSINESS_LOGO_PREFIX } = load('lib/business-logo-url.ts');
const { groupByToday, sortByToday } = load('lib/place-groups.ts');

// Sábado 28 de noviembre de 2026, al mediodía.
const today = new Date(2026, 10, 28, 13, 5);

test('the date tile shows the weekday while it is recent and the month once it is older', () => {
  assert.deepEqual(menuTile('2026-11-28', today), { top: 'SÁB', day: 28, year: null });
  assert.deepEqual(menuTile('2026-11-30', today), { top: 'LUN', day: 30, year: null }, 'what is scheduled ahead');
  assert.deepEqual(menuTile('2026-11-18', today), { top: 'MIÉ', day: 18, year: null }, 'same month');
  assert.deepEqual(menuTile('2026-11-01', today), { top: 'DOM', day: 1, year: null });
  assert.deepEqual(menuTile('2026-10-30', today), { top: 'OCT', day: 30, year: null }, 'three weeks ago is another month');
  assert.deepEqual(menuTile('2026-09-30', today), { top: 'SEP', day: 30, year: null });
  assert.deepEqual(menuTile('2025-12-31', today), { top: 'DIC', day: 31, year: 2025 }, 'another year is said');
});

test('a group never contradicts the tile of what is inside it', () => {
  assert.equal(menuPeriod('2026-11-30', today), 'week', 'scheduled ahead');
  assert.equal(menuPeriod('2026-11-22', today), 'week');
  assert.equal(menuPeriod('2026-11-21', today), 'month');
  assert.equal(menuPeriod('2026-11-01', today), 'month');
  assert.equal(menuPeriod('2026-10-31', today), 'older', '«Este mes» never holds an October tile');
  // The first days of a month: last week is still this week; the rest is before.
  const dec2 = new Date(2026, 11, 2, 9);
  assert.equal(menuPeriod('2026-11-27', dec2), 'week');
  assert.deepEqual(menuTile('2026-11-27', dec2), { top: 'VIE', day: 27, year: null });
  assert.equal(menuPeriod('2026-11-20', dec2), 'older');
  assert.equal(menuTile('2026-11-20', dec2).top, 'NOV');
  assert.deepEqual(Object.values(PERIOD_LABELS), ['Esta semana', 'Este mes', 'Anteriores']);
  // Actividad, en los dos roles, usa la misma regla.
  assert.deepEqual([0, 6, 7, 27, 28, 40].map((days) => periodFromDaysAgo(days, today)), ['week', 'week', 'month', 'month', 'older', 'older']);
});

test('the second line says only what the tile does not', () => {
  assert.equal(menuMeta({ state: 'previous', dishes: 14, year: null }), '14 platillos');
  assert.equal(menuMeta({ state: 'previous', dishes: 1, year: null }), '1 platillo');
  assert.equal(menuMeta({ state: 'previous', dishes: 14, year: 2025 }), '2025 · 14 platillos');
  assert.equal(menuMeta({ state: 'draft', dishes: 2, year: null }), 'Borrador · 2 platillos');
  assert.equal(menuMeta({ state: 'live', dishes: 14, year: null }), '14 platillos', 'the group label already says it is live');
  assert.equal(menuMeta({ state: 'live', dishes: 14, year: null, showLive: true }), 'Lo ven hoy · 14 platillos');
  const at = new Date(2026, 10, 30, 8, 5).toISOString();
  assert.equal(menuMeta({ state: 'scheduled', dishes: 12, publishAt: at, year: null }), 'Programado · 8:05 · 12 platillos');
  assert.equal(menuMeta({ state: 'scheduled', dishes: 12, year: null }), 'Programado · 12 platillos');
  assert.match(menuMeta({ state: 'previous', dishes: 1240, year: null }), /^1,240 platillos$/);
});

test('the tile grows with large text and stops at 1.3', () => {
  assert.equal(tileSize(1), 44);
  assert.equal(tileSize(0.8), 44);
  assert.equal(tileSize(1.3), 57);
  assert.equal(tileSize(3), 57);
});

test('a place shows its logo, else its photo, else the drawing of its type, never an empty box', () => {
  const big = 'https://x/storage/v1/object/public/place-photos/u/n.jpg?v=1';
  const mini = 'https://x/storage/v1/object/public/place-photos/u/n-mini.jpg?v=1';
  const tacos = { categories: ['taqueria'] };
  assert.deepEqual(placeTileCandidates({ ...tacos, logoUrl: 'logo', photoUrl: big }), [
    { kind: 'logo', uri: 'logo' }, { kind: 'photo', uri: mini }, { kind: 'photo', uri: big }, { kind: 'icon', icon: 'patio-tacos' },
  ], 'an image that does not open gives way to the next one');
  assert.deepEqual(placeTileCandidates({ ...tacos, photoUrl: 'https://demo/foto.jpg' }).map((t) => t.kind), ['photo', 'icon']);
  assert.deepEqual(placeTileCandidates(tacos), [{ kind: 'icon', icon: 'patio-tacos' }]);
  assert.equal(placeIcon(['otro', 'cafeteria']), 'cafe-outline');
  assert.equal(placeIcon(['otro']), 'location-outline');
  assert.equal(placeIcon([]), 'location-outline');
});

test('the small photo is the same photo, and never of another address', () => {
  const big = 'https://p.supabase.co/storage/v1/object/public/place-photos/uid/neg.jpg?v=9';
  assert.equal(placePhotoMini(big), 'https://p.supabase.co/storage/v1/object/public/place-photos/uid/neg-mini.jpg?v=9');
  assert.equal(placePhotoMini(placePhotoMini(big)), placePhotoMini(big), 'idempotent');
  assert.equal(placePhotoMini('https://images.unsplash.com/photo-1?w=900'), 'https://images.unsplash.com/photo-1?w=900');
});

test('places go by what there is today: menu, carta, not published, closed; each A to Z', () => {
  const week = (over) => Array.from({ length: 7 }, (_, dia) => ({ dia, abre: '08:00', cierra: '18:00', cerrado: false, ...(dia === 6 ? over : {}) }));
  const menu = [{ section: 'Comida', items: [{ name: 'Sopa de fideo' }] }];
  const place = (name, over = {}) => ({ name, menu: [], weeklyHours: week({}), hasTodayMenu: false, ...over });
  const places = [
    place('Elotes', { weeklyHours: null }), place('Zafrán', { menu, hasTodayMenu: true }), place('Café', { menu }),
    place('Árbol', { menu, hasTodayMenu: true }), place('Lunes cerrado', { menu, weeklyHours: week({ cerrado: true }) }),
  ];
  const now = new Date('2026-11-28T13:05:00-06:00'); // sábado en la Ciudad de México
  assert.deepEqual(groupByToday(places, now).map((g) => [g.key, g.label, g.items.map((p) => p.name)]), [
    ['menu', 'Con menú hoy', ['Árbol', 'Zafrán']],
    ['carta', 'Con carta', ['Café']],
    ['none', 'Todavía sin publicar', ['Elotes']],
    ['closed', 'Hoy no abren', ['Lunes cerrado']],
  ]);
  assert.deepEqual(groupByToday([]), []);
  // Los resultados del Mapa: el mismo orden y, dentro de cada uno, el que traían.
  assert.deepEqual(sortByToday(places, (p) => p, now).map((p) => p.name), ['Zafrán', 'Árbol', 'Café', 'Elotes', 'Lunes cerrado']);
});

test('only logos kept in Patio are shown', () => {
  assert.equal(isBusinessLogoUrl(`${BUSINESS_LOGO_PREFIX}uid/neg.png?v=1`), true);
  assert.equal(isBusinessLogoUrl('https://otro.sitio/logo.png'), false);
  assert.equal(isBusinessLogoUrl(`${BUSINESS_LOGO_PREFIX}../place-photos/uid/neg.jpg`), false);
  assert.equal(isBusinessLogoUrl(`${BUSINESS_LOGO_PREFIX}${'a'.repeat(700)}`), false);
  assert.equal(isBusinessLogoUrl(null), false);
});
