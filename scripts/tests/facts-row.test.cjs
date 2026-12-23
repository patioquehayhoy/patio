/* global __dirname */
// El renglón de datos de la ficha (horario | pagos | «Abrió en»), con anchos fijos: en el iPhone,
// con `flex` y mínimos, el horario se comía el renglón y los pagos y el año bajaban de renglón
// (QA de Parco, 18 dic 2026). Medidas en Neue Montreal de 12, como en la app.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function load() {
  const code = ts.transpileModule(read('lib/facts-row.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', code)(module, module.exports);
  return module.exports;
}

// Lo que mide cada dato sin partirse (reloj o calendario, 4, texto, 4, flecha). Los pagos, solo la
// palabra: su flecha cuelga aparte (FACTS_CHEVRON).
const HOURS = { sinHorario: 74, corto: 102, largo: 107 }; // «Sin horario», «8:00 – 22:00 ⌄», «10:30 – 23:30 ⌄»
const WORDS = { tarjeta: 36, soloEfectivo: 68, transferencia: 71, tarjetaYTransferencia: 114 };
const YEAR = 90; // «Abrió en 2014»
const ROW = { iphone: 361, se: 343 };

const close = (a, b, message) => assert.ok(Math.abs(a - b) < 0.01, `${message}: ${a} ≠ ${b}`);

function check(layout, natural) {
  assert.equal(layout.mode, 'row');
  assert.ok(Math.abs(layout.hours + layout.payments + layout.year - natural.row) < 0.01, 'the three fill the row');
  assert.ok(layout.hours >= natural.hours, 'the hours never split');
  close(layout.payments, natural.payments + (natural.chevron ?? 0) + 16, 'the payments fit in one line, 8 from each side');
  assert.ok(layout.year >= natural.year, 'the year never splits');
}

test('the payment word sits at the exact center of the ficha, its arrow hanging to the right (Parco, 23 dic 2026)', () => {
  const { factsLayout, FACTS_CHEVRON } = load();
  assert.equal(FACTS_CHEVRON, 16, 'the arrow (12) and its air (4)');
  let shifted = 0;
  for (const row of Object.values(ROW)) {
    for (const hours of Object.values(HOURS)) {
      for (const payments of Object.values(WORDS)) {
        for (const chevron of [0, FACTS_CHEVRON]) {
          const natural = { row, hours, payments, chevron, year: YEAR };
          const layout = factsLayout(natural);
          check(layout, natural);
          // Donde empieza la palabra más su mitad: el centro del renglón, salvo lo mínimo si no cabe.
          const offset = layout.hours + 8 + payments / 2 - row / 2;
          if (Math.abs(offset) > 0.01) { shifted += 1; assert.ok(offset > 0 && offset <= 1, `only the longest on an SE moves, and less than a point (${offset})`); }
        }
      }
    }
  }
  assert.equal(shifted, 2, 'only «10:30 – 23:30 ⌄ · Tarjeta y transferencia · Abrió en 2014» on an SE, with or without its arrow');
  // «Transferencia ⌄» quedaba 8 a la izquierda: se centraba la palabra junto con su flecha.
  const carmelita = factsLayout({ row: ROW.iphone, hours: HOURS.corto, payments: WORDS.transferencia, chevron: FACTS_CHEVRON, year: YEAR });
  close(carmelita.hours + 8 + WORDS.transferencia / 2, ROW.iphone / 2, '«Transferencia» at the center, the arrow outside');
});

test('without payments or year their place stays; with big text each fact gets its own line', () => {
  const { factsLayout, FACTS_CHEVRON } = load();
  const noPay = factsLayout({ row: ROW.iphone, hours: HOURS.corto, payments: 0, year: 0 });
  assert.equal(noPay.mode, 'row');
  close(noPay.payments, ROW.iphone / 3, 'an empty center keeps its third, so the hours stay put');
  const big = (n) => Math.ceil(n * 1.2);
  assert.deepEqual(factsLayout({ row: ROW.iphone, hours: big(HOURS.largo), payments: big(WORDS.tarjetaYTransferencia), chevron: FACTS_CHEVRON, year: big(YEAR) }), { mode: 'stack' }, 'like Apple at large sizes: one fact per line, never a split one');
  // Con letra un poco más grande, la palabra sigue al centro (antes el horario la empujaba).
  const larger = factsLayout({ row: ROW.iphone, hours: 124, payments: 84, year: 111 });
  close(larger.hours + 8 + 84 / 2, ROW.iphone / 2, 'larger text keeps «Solo efectivo» centered');
});

test('the ficha gives each fact its measured width, never flex with minimums', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /factsLayout\(\{ row: factsSize\.row, hours: factsSize\.hours/);
  assert.match(ficha, /chevron: paymentLine\?\.opensAccount \? FACTS_CHEVRON : 0/);
  assert.match(ficha, /factColumnPayments: \{ justifyContent: 'flex-start', paddingHorizontal: 8 \}/);
  assert.match(ficha, /onLayout=\{measureFact\('hours'\)\}/);
  assert.match(ficha, /onLayout=\{measureFact\('payments'\)\}/);
  assert.match(ficha, /onLayout=\{measureFact\('year'\)\}/);
  assert.match(ficha, /width, flexGrow: 0, flexShrink: 0, flexBasis: 'auto'/, 'fixed widths; flex: 1 would turn the basis to 0 on native');
  assert.doesNotMatch(ficha, /minWidth: hoursWidth|minWidth: '33\.333%'/, 'Yoga adds a flexible column minimum to its share: never again');
});
