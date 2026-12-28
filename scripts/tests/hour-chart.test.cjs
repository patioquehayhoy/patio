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

test('with fewer than 10 people at the top hour, no numbers or guides: the bars fill the chart (Parco, option B)', () => {
  assert.deepEqual(chart.chartScale(2), { top: 2, ticks: [0], bare: true });
  assert.deepEqual(chart.chartScale(6), { top: 6, ticks: [0], bare: true });
  assert.deepEqual(chart.chartScale(9.4), { top: 9.4, ticks: [0], bare: true });
  assert.deepEqual(chart.chartScale(9.6), { top: 10, ticks: [0, 5, 10], bare: false }, 'it reads as 10 people');
  assert.deepEqual(chart.chartScale(14), { top: 15, ticks: [0, 5, 10, 15], bare: false });
  assert.deepEqual(chart.chartScale(104), { top: 150, ticks: [0, 50, 100, 150], bare: false });
  assert.deepEqual(chart.chartScale(0.3), { top: 0.3, ticks: [0], bare: true }, 'a usual day of few still reaches the top');
  assert.deepEqual(chart.chartScale(0), { top: 1, ticks: [0], bare: true });
  const piece = read('components/hour-chart.tsx');
  assert.match(piece, /const \{ top, ticks, bare \} = chartScale\(max\);/);
  assert.match(piece, /const plotWidth = bare \? width : labelWidth/, 'without numbers the chart takes the whole width');
  assert.match(piece, /\{!bare && ticks\.map\(\(tick\) => \(\n\s+<Text key=\{`tick-/, 'no numbers');
  assert.match(piece, /\{!bare && \(\n\s+<View style=\{s\.measure\}/);
});

test('«Qué tan lleno» is the same piece: stacked headline, bar width, hour axis, the finger with its tap, VoiceOver per hour', () => {
  const piece = read('components/hour-chart.tsx');
  assert.match(piece, /export function BusyChart\(/);
  const count = (pattern) => (piece.match(pattern) || []).length;
  // Desde el 27 dic 2026 el titular se queda quieto y el dato flota sobre la barra (still
  // docs/design/hoy-final-divan-2026-12-27.png); los titulares de los otros días van encimados.
  assert.match(piece, /const texts: HourText\[\] = \[busyHeadline\(busyness\), \.\.\.others\];/, 'the headline of every day laid out at once');
  assert.equal(count(/<Tip x=\{center\(selectedIndex\)\}/g), 2, 'a floating label over the bar in both charts');
  assert.equal(count(/<Headline texts=\{texts\} visible=\{visible\} s=\{s\} \/>/g), 2, 'one headline for both charts');
  assert.equal(count(/useHourScrub\((shown|all), (reach|all), slot, onScrub\)/g), 2, 'one finger for both charts');
  // Del 27 al 28 dic 2026 fueron tres barritas por hora que repetían el mismo número; desde el 28, una por hora
  // en las dos gráficas (Jev: 98 % la entiende de un vistazo, docs/research/jev-barritas-2026-12-28.json).
  assert.equal(count(/const barWidth = slot \* BAR_SHARE;/g), 2, 'one bar per hour, the same width in both charts (Parco y Jev, 28 dic 2026)');
  assert.doesNotMatch(piece, /\[0, 1, 2\]\.map/, 'the three thin bars repeated one number: gone');
  assert.match(piece, /\{tail\.map\(/, 'after closing, the hours as dots with «cerrado»');
  assert.match(piece, />cerrado</);
  assert.equal(count(/<HourAxis /g), 2, 'the same hours');
  assert.equal(count(/accessibilityRole="adjustable"/g), 2, 'VoiceOver says each hour in both');
  // Como Divan (28 dic 2026): los tonos de la tinta dicen qué tan lleno; sólo esta hora en el acento.
  assert.match(piece, /const color = now \? c\.accent : tint\(c\.text,/, 'this hour in the accent, the rest in tones of ink');
  assert.match(piece, /hour === input\.nowHour \? c\.accent : tone\(value\)/, 'in Hoy too: only now in the accent');
  assert.doesNotMatch(piece, /tint\(c\.accent/, 'no bar in tones of the accent');
  assert.match(piece, />\s*ahora\s*</, 'the word over the current hour');
  assert.match(piece, /now && busyness\.liveLevel !== null \? busyness\.liveLevel/, 'live at the height of now');
  assert.match(piece, /move\(-1\)[\s\S]*move\(1\)/, '‹ › to see another day');
  assert.match(piece, /labelAt=\{\(index\) => axisLabelAt\(allHours, index\)\}/, 'every three hours, without the first or the last');
  assert.match(piece, /part\.accent && s\.accent/, '«En vivo:» in accent');
  assert.match(piece, /const BUSY_PLOT = 72;/);
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /<BusyChart busyness=\{busyness\} c=\{theme\} onScrub=\{setScrubbing\} \/>/);
  assert.match(ficha, /scrollEnabled=\{!scrubbing\}/, 'the ficha does not scroll while the finger is on the chart');
  assert.doesNotMatch(ficha, /busyBar|busyLine|busyAxis|usualLine/, 'the ficha draws no chart of its own');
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
  assert.equal(chart.headlineRepeatsPeak({ hours: TODAY, usual: USUAL, nowHour: 19, weekday: 2 }, { weekday: 2, hour: 13 }), true, 'after the peak, the same hour is still said twice');
  assert.equal(chart.headlineRepeatsPeak({ hours: cut(TODAY, 13, 40), usual: null, nowHour: 13, weekday: 2 }, { weekday: 2, hour: 13 }), true);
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
  const { opaque } = load('lib/colors.ts');
  assert.equal(opaque('rgba(248,248,245,0.5)', '#1B1C20'), '#8a8a8b');
  assert.equal(opaque('#8A8A85', '#FFFFFF'), '#8a8a85');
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
  assert.match(piece, />Ahora</);
  // Nada se mueve ni se oscurece (Parco, 22 dic 2026, opción B del titular).
  assert.match(piece, /const texts: \(HourText \| null\)\[\] = \[headline \?\? hourHeadline\(input\)\];/, 'the headline stays still; the hour under the finger floats over its bar');
  assert.match(piece, /stacked: \{ marginLeft: '-100%' \}/);
  assert.match(piece, /const reach = normal \? shown : shown\.filter\(\(hour\) => hour <= input\.nowHour\)/, 'without a usual day the finger stops at now');
  assert.doesNotMatch(piece, /DIM|opacity: selected/, 'nothing dims: the line and the dot mark the hour, like Stocks');
  assert.doesNotMatch(piece, /minHeight/);
  assert.match(piece, /title: \{ \.\.\.Type\.row, fontWeight: '400', color: c\.textSecondary \}/, 'two tones like Divan: the context in gray');
  assert.match(piece, /strong: \{ color: c\.text \}/, 'and the data in ink, without bold');
  assert.match(piece, /noWidowSegments\(text\.title\)/);
  assert.doesNotMatch(piece, /allowFontScaling=\{false\}/, 'the numbers grow with the text size');
  assert.doesNotMatch(piece, /react-native-svg/, 'drawn with views: no new build');
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /<HourChart hours=\{today\.viewsHours!\} usual=\{today\.viewsHoursUsual\} now=\{now\} weekday=\{weekday\} c=\{c\} onScrub=\{setScrubbing\} headline=\{menuUnknown \? null : hourNudge\(chartInput!, moment\)\} \/>/);
  assert.match(hoy, /scrollEnabled=\{!scrubbing\}/);
  assert.match(hoy, /usualSoFar\(usualHours, now\)/);
  assert.match(hoy, /headlineRepeatsPeak\(chartInput, today\.peak\)/);
  assert.doesNotMatch(hoy, /function HourChart/);
});

test('«Cuándo te buscan» says when and what to do, in every case of the day, cheering and never scolding', () => {
  // USUAL peaks at 13:00 (index 4 of the day from 9:00).
  const morning = { hours: cut(TODAY, 10, 30), usual: USUAL, nowHour: 10, weekday: 0 };
  const say = (input, moment) => { const text = chart.hourNudge(input, moment); return `${text.title.map((part) => (typeof part === 'string' ? part : part.b)).join('')} | ${text.detail}`.replace(/\u00a0/g, ' '); };
  assert.equal(say(morning, { menu: 'none' }), 'Te buscan más de 13:00 a 14:00 | Publica antes de las 12:00 y te encuentran a tiempo');
  assert.equal(say({ ...morning, nowHour: 12 }, { menu: 'none' }), 'Te buscan más de 13:00 a 14:00 | Publica ya: todavía te alcanzan a ver');
  assert.equal(say(morning, { menu: 'live' }), 'Te buscan más de 13:00 a 14:00 | Tu menú ya está: llegas a tiempo');
  assert.equal(say(morning, { menu: 'live', soldOut: 2 }), 'Te buscan más de 13:00 a 14:00 | Marcaste lo que se acabó: nadie llega en balde');
  assert.equal(say(morning, { menu: 'scheduled', scheduledHour: 14 }), 'Te buscan más de 13:00 a 14:00 | Tu menú sale a las 14:00; antes de las 12:00 te ven más');
  assert.equal(say(morning, { menu: 'carta' }), 'Te buscan más de 13:00 a 14:00 | Tu carta se ve todo el día; si hoy hay algo especial, publícalo antes de las 12:00');
  assert.equal(say(morning, { menu: 'closed' }), 'Te buscan más de 13:00 a 14:00 | Hoy descansas; mañana te vuelven a buscar');
  const evening = { hours: TODAY, usual: USUAL, nowHour: 19, weekday: 0 };
  assert.equal(say(evening, { menu: 'none' }), 'Hoy te buscaron más de 13:00 a 14:00 | Mañana publica más temprano y te ven más');
  assert.equal(say(evening, { menu: 'live' }), 'Hoy te buscaron más de 13:00 a 14:00 | Si algo se acaba, márcalo y nadie llega en balde');
  assert.equal(chart.hourNudge({ hours: day([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), usual: null, nowHour: 10, weekday: 0 }, { menu: 'none' }), null);
});
