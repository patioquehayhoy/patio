/* global __dirname */
// La gráfica «A qué hora te abren» de Hoy (Parco, 22 dic 2026: la gráfica, opción A de
// docs/design/grafica-hoy-opciones-2026-12-22.png; el titular, opción B de
// docs/design/grafica-hoy-titular-opciones-2026-12-22.png), auditada con la HIG de Apple
// («Charts» y «Charting data»): titular, guías con números que se leen solos, la hora actual
// nombrada, VoiceOver con el tipo de gráfica, sus ejes y cada hora, y la comparación a esta hora.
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
// El titular como se lee: el dato en seminegrita entre ** y los espacios duros como espacios.
const said = (text) => text && {
  title: text.title.map((part) => (typeof part === 'string' ? part : `**${part.b}**`)).join('').replace(/\u00A0/g, ' '),
  detail: text.detail,
};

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

test('the headline says the peak hour like the sentences of Hoy: the usual one before it, today’s once it passed', () => {
  const at = (hour, minutes, hours = TODAY, usual = USUAL) => said(chart.hourHeadline({ hours: cut(hours, hour, minutes), usual, nowHour: hour, weekday: 2 }));
  const before = { title: 'Los martes, tu hora pico es de **13:00 a 14:00**', detail: 'Un martes normal, 58 personas' };
  assert.deepEqual(at(10, 17), before);
  assert.deepEqual(at(13, 40), before);
  assert.deepEqual(at(19, 30), { title: 'Hoy tu hora pico fue de **13:00 a 14:00**', detail: '104 personas · un martes normal, 58' });
  assert.deepEqual(at(16, 0, Array(24).fill(0)), before, 'nobody today: the usual peak still helps');
  assert.deepEqual(at(13, 40, day([1, 3, 2, 6, 4]), null), { title: 'Tu hora pico de hoy, hasta ahora, es de **12:00 a 13:00**', detail: '6 personas' });
  assert.equal(at(13, 40, day([1, 3, 2, 6, 4]), Array(24).fill(0)).title, 'Tu hora pico de hoy, hasta ahora, es de **12:00 a 13:00**', 'four weeks at zero are nothing to compare with');
  assert.equal(at(9, 20, Array(24).fill(0), null), null);
  assert.equal(at(10, 17, TODAY, day([0, 0, 0, 0, 0.3])).detail, 'Un martes normal, 1 persona', 'a usual day is an average: above zero counts at least one');
  assert.deepEqual(at(15, 20, day([1, 2, 3, 4, 5, 6, 30])), { title: 'Hoy tu hora pico es de **15:00 a 16:00**', detail: '10 personas · un martes normal, 25' }, 'the current hour is still going');
  const peak = chart.hourHeadline({ hours: cut(TODAY, 10, 17), usual: USUAL, nowHour: 10, weekday: 2 });
  assert.ok(peak.title.some((part) => typeof part !== 'string' && part.b === '13:00\u00A0a\u00A014:00'), 'an hour never breaks across lines');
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

test('the finger on an hour reads it: what passed, what goes of this hour, what usually comes', () => {
  const input = { hours: cut(TODAY, 13, 40), usual: USUAL, nowHour: 13, weekday: 2 };
  const read = (hour, over = {}) => said(chart.hourReadout({ ...input, ...over }, hour));
  assert.deepEqual(read(12), { title: 'De 12:00 a 13:00 te abrieron **61 personas**', detail: 'Un martes normal, 36' });
  assert.deepEqual(read(13), { title: 'De 13:00 a 14:00 van **69 personas**', detail: 'Un martes normal, 58 en toda la hora' });
  assert.deepEqual(read(15), { title: 'De 15:00 a 16:00 suelen abrirte **25 personas**', detail: 'Un martes normal · todavía no son las 15:00' });
  assert.deepEqual(read(12, { usual: null }), { title: 'De 12:00 a 13:00 te abrieron **61 personas**', detail: '' });
  // Uno y nadie.
  const one = { hours: day([1, 0, 0, 0, 1]), usual: day([1, 0, 0, 0, 0, 0.4, 0]), nowHour: 13 };
  assert.deepEqual(read(9, one), { title: 'De 9:00 a 10:00 te abrió **1 persona**', detail: 'Un martes normal, 1' });
  assert.deepEqual(read(10, one), { title: 'De 10:00 a 11:00 no te abrió **nadie**', detail: 'Un martes normal, nadie' });
  assert.deepEqual(read(13, one), { title: 'De 13:00 a 14:00 va **1 persona**', detail: 'Un martes normal, nadie en toda la hora' });
  assert.deepEqual(read(13, { ...one, hours: day([1]) }), { title: 'De 13:00 a 14:00 todavía no te abre **nadie**', detail: 'Un martes normal, nadie en toda la hora' });
  assert.deepEqual(read(14, one), { title: 'De 14:00 a 15:00 suele abrirte **1 persona**', detail: 'Un martes normal · todavía no son las 14:00' });
  assert.deepEqual(read(15, one), { title: 'De 15:00 a 16:00 no suele abrirte **nadie**', detail: 'Un martes normal · todavía no son las 15:00' });
  assert.equal(read(1, { hours: Array(24).fill(0), usual: day([1]).map((value, hour) => (hour === 1 ? 2 : value)), nowHour: 0 }).detail, 'Un martes normal · todavía no es la 1:00');
  assert.equal(read(12, { hours: day([310, 520, 980, 2010]), usual: day([300, 560, 1100, 2200]) }).title, 'De 12:00 a 13:00 te abrieron **2,010 personas**');
  assert.equal(chart.hourSpoken(input, 12), 'De 12:00 a 13:00 te abrieron 61 personas. Un martes normal, 36');
  assert.equal(chart.hourSpoken({ ...input, usual: null }, 12), 'De 12:00 a 13:00 te abrieron 61 personas');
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
  // Nada se mueve ni se oscurece (Parco, 22 dic 2026, opción B del titular).
  assert.match(piece, /\[hourHeadline\(input\), \.\.\.reach\.map\(\(hour\) => hourReadout\(input, hour\)\)\]/, 'every case of the headline is laid out at once: it measures the tallest');
  assert.match(piece, /stacked: \{ marginLeft: '-100%' \}/);
  assert.match(piece, /const reach = normal \? shown : shown\.filter\(\(hour\) => hour <= input\.nowHour\)/, 'without a usual day the finger stops at now');
  assert.doesNotMatch(piece, /DIM|opacity: selected/, 'nothing dims: the line and the dot mark the hour, like Stocks');
  assert.doesNotMatch(piece, /minHeight/);
  assert.match(piece, /title: \{ \.\.\.Type\.row, fontWeight: '400', color: c\.text \}/, 'a plain sentence like «Lo de hoy»');
  assert.match(piece, /strong: \{ fontWeight: '600' \}/, 'with the data in semibold');
  assert.match(piece, /noWidowSegments\(text\.title\)/);
  assert.doesNotMatch(piece, /allowFontScaling=\{false\}/, 'the numbers grow with the text size');
  assert.doesNotMatch(piece, /react-native-svg/, 'drawn with views: no new build');
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /<HourChart hours=\{today\.viewsHours!\} usual=\{today\.viewsHoursUsual\} now=\{now\} weekday=\{weekday\} c=\{c\} onScrub=\{setScrubbing\} \/>/);
  assert.match(hoy, /scrollEnabled=\{!scrubbing\}/);
  assert.match(hoy, /usualSoFar\(usualHours, now\)/);
  assert.match(hoy, /headlineRepeatsPeak\(chartInput, today\.peak\)/);
  assert.doesNotMatch(hoy, /function HourChart/);
});
