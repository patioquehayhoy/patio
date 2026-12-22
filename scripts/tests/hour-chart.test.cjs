/* global __dirname */
// La gráfica «A qué hora te abren» de Hoy (Parco, 22 dic 2026, opción A de
// docs/design/grafica-hoy-opciones-2026-12-22.png), auditada con la HIG de Apple («Charts» y
// «Charting data»): titular, guías con números que se leen solos, la hora actual nombrada,
// VoiceOver con el tipo de gráfica, sus ejes y cada hora, y la comparación a esta hora.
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
const chart = load('lib/hour-chart.ts');
const today = load('lib/business-today.ts', (id) => (id === '@/lib/supabase' ? { supabase: {} } : { getDemoBusinessSnapshot: () => null }));

// Un martes: un día normal (231) y hoy, con más gente.
const day = (values) => { const hours = Array(24).fill(0); values.forEach((value, index) => { hours[9 + index] = value; }); return hours; };
const USUAL = day([7, 11, 18, 36, 58, 47, 25, 14, 11, 4]);
const TODAY = day([14, 22, 33, 61, 104, 76, 40, 22, 15, 6]);
const cut = (hours, hour, minutes) => hours.map((value, index) => (index < hour ? value : index === hour ? Math.round((value * minutes) / 60) : 0));

test('the grid lines step in numbers that read at a glance, from zero', () => {
  const ticks = (max) => chart.niceTicks(max).ticks;
  assert.deepEqual(ticks(6), [0, 2, 4, 6]);
  assert.deepEqual(ticks(58), [0, 20, 40, 60]);
  assert.deepEqual(ticks(69), [0, 25, 50, 75]);
  assert.deepEqual(ticks(104), [0, 50, 100, 150]);
  assert.deepEqual(ticks(3300), [0, 2000, 4000]);
  assert.deepEqual(ticks(7), [0, 5, 10], 'never half a person');
  assert.deepEqual(ticks(1), [0, 1]);
  assert.deepEqual(ticks(0), [0, 1]);
});

test('the headline says the peak hour: the usual one before it, today’s once it passed', () => {
  const at = (hour, minutes, hours = TODAY, usual = USUAL) => chart.hourHeadline({ hours: cut(hours, hour, minutes), usual, nowHour: hour, weekday: 2 });
  assert.deepEqual(at(10, 17), { title: 'Los martes, tu hora pico es de 13:00 a 14:00' });
  assert.deepEqual(at(13, 40), { title: 'Los martes, tu hora pico es de 13:00 a 14:00' });
  assert.deepEqual(at(19, 30), { title: 'Hoy tu hora pico fue de 13:00 a 14:00', detail: '104 personas · un martes normal, 58' });
  assert.deepEqual(at(16, 0, Array(24).fill(0)), { title: 'Los martes, tu hora pico es de 13:00 a 14:00' }, 'nobody today: the usual peak still helps');
  assert.deepEqual(at(13, 40, day([1, 3, 2, 6, 4]), null), { title: 'Tu hora pico de hoy, hasta ahora: de 12:00 a 13:00', detail: '6 personas' });
  assert.equal(at(13, 40, day([1, 3, 2, 6, 4]), Array(24).fill(0)).title, 'Tu hora pico de hoy, hasta ahora: de 12:00 a 13:00', 'four weeks at zero are nothing to compare with');
  assert.equal(at(9, 20, Array(24).fill(0), null), null);
  assert.equal(chart.hasHourChart({ hours: Array(24).fill(0), usual: null, nowHour: 9, weekday: 2 }), false);
  assert.equal(chart.hasHourChart({ hours: Array(24).fill(0), usual: USUAL, nowHour: 9, weekday: 2 }), true);
});

test('«Cuándo hay más interés» goes away when the headline already says it', () => {
  const morning = { hours: cut(TODAY, 10, 17), usual: USUAL, nowHour: 10, weekday: 2 };
  assert.equal(chart.headlineRepeatsPeak(morning, { weekday: 2, hour: 13 }), true);
  assert.equal(chart.headlineRepeatsPeak(morning, { weekday: 0, hour: 13 }), false, 'another day says something new');
  assert.equal(chart.headlineRepeatsPeak(morning, { weekday: 2, hour: 14 }), false);
  assert.equal(chart.headlineRepeatsPeak({ hours: TODAY, usual: USUAL, nowHour: 19, weekday: 2 }, { weekday: 2, hour: 13 }), false, 'after the peak the headline is about today');
  assert.equal(chart.headlineRepeatsPeak({ hours: cut(TODAY, 13, 40), usual: null, nowHour: 13, weekday: 2 }, { weekday: 2, hour: 13 }), false);
});

test('the finger on an hour reads it: today, what goes of this hour, and a normal day', () => {
  const input = { hours: cut(TODAY, 13, 40), usual: USUAL, nowHour: 13, weekday: 2 };
  assert.deepEqual(chart.hourReadout(input, 12), { title: 'De 12:00 a 13:00', detail: '61 personas · un martes normal, 36' });
  assert.deepEqual(chart.hourReadout(input, 13), { title: 'De 13:00 a 14:00', detail: '69 personas hasta ahora · un martes normal, 58' });
  assert.deepEqual(chart.hourReadout(input, 15), { title: 'De 15:00 a 16:00', detail: 'Un martes normal, 25' });
  assert.deepEqual(chart.hourReadout({ ...input, usual: null }, 15), { title: 'De 15:00 a 16:00' });
  assert.equal(chart.hourSpoken(input, 12), 'De 12:00 a 13:00: 61 personas · un martes normal, 36');
  const label = chart.hourChartLabel(input, [9, 10, 11, 12, 13, 14, 15, 16, 17, 18], 75);
  assert.match(label, /^Gráfica de barras: personas que abrieron tu ficha cada hora hoy, de 9:00 a 19:00, con una línea de un martes normal\. Va de 0 a 75 personas\.$/);
});

test('a normal day is compared at this hour, not against the whole day', () => {
  const tenSeventeen = new Date(2026, 11, 22, 10, 17);
  assert.equal(Math.round(chart.usualSoFar(USUAL, tenSeventeen) * 10) / 10, 10.1);
  assert.equal(today.viewsComparison(20, chart.usualSoFar(USUAL, tenSeventeen), 2, true), '10 más que un martes normal a esta hora');
  assert.equal(today.viewsComparison(20, 231, 2), '211 menos que un martes normal', 'without the hours, the whole day as before');
  assert.equal(chart.usualDay(Array(24).fill(0)), null);
});

test('the normal-day line is one solid color, so its joints never look lighter', () => {
  assert.equal(chart.opaque('rgba(248,248,245,0.5)', '#1B1C20'), '#8a8a8b');
  assert.equal(chart.opaque('#8A8A85', '#FFFFFF'), '#8a8a85');
});

test('the piece follows Apple: one chart, labeled grid, named current hour, VoiceOver per hour, finger like Stocks', () => {
  const piece = read('components/hour-chart.tsx');
  assert.match(piece, /accessibilityRole="adjustable"/);
  assert.match(piece, /accessibilityActions=\{\[\{ name: 'increment' \}, \{ name: 'decrement' \}\]\}/);
  assert.match(piece, /Gesture\.Race\(/);
  assert.match(piece, /activeOffsetX\(\[-14, 14\]\)\.failOffsetY\(\[-10, 10\]\)/, 'sideways like a row swipe; up or down scrolls the list');
  assert.match(piece, /activateAfterLongPress\(HOLD_MS\)/);
  assert.match(piece, /const HOLD_MS = 500;/);
  assert.match(piece, /Haptics\.selectionAsync\(\)/);
  assert.match(piece, /opaque\(c\.textMute, c\.surface\)/);
  assert.match(piece, />Ahora</);
  assert.doesNotMatch(piece, /allowFontScaling=\{false\}/, 'the numbers grow with the text size');
  assert.doesNotMatch(piece, /react-native-svg/, 'drawn with views: no new build');
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /<HourChart hours=\{today\.viewsHours!\} usual=\{today\.viewsHoursUsual\} now=\{now\} weekday=\{weekday\} c=\{c\} onScrub=\{setScrubbing\} \/>/);
  assert.match(hoy, /scrollEnabled=\{!scrubbing\}/);
  assert.match(hoy, /usualSoFar\(usualHours, now\)/);
  assert.match(hoy, /headlineRepeatsPeak\(chartInput, today\.peak\)/);
  assert.doesNotMatch(hoy, /function HourChart/);
});
