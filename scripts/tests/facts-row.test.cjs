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

// Lo que mide cada dato sin partirse (reloj o calendario, 4, texto, 4, flecha).
const HOURS = { sinHorario: 74, corto: 102, largo: 106 }; // «Sin horario», «8:00 – 22:00 ⌄», «10:30 – 23:30 ⌄»
const PAYS = { transferencia: 86, tarjetaYTransferencia: 113, conFlecha: 129 }; // «Transferencia ⌄», «Tarjeta y transferencia», «… ⌄»
const YEAR = 89; // «Abrió en 2014»
const ROW = { iphone: 361, se: 343 };

const close = (a, b, message) => assert.ok(Math.abs(a - b) < 0.01, `${message}: ${a} ≠ ${b}`);

function check(layout, natural) {
  assert.equal(layout.mode, 'row');
  assert.ok(Math.abs(layout.hours + layout.payments + layout.year - natural.row) < 0.01, 'the three fill the row');
  assert.ok(layout.hours >= natural.hours, 'the hours never split');
  assert.ok(layout.payments >= natural.payments + 16, 'the payments fit in one line, 8 from each side');
  assert.ok(layout.year >= natural.year, 'the year never splits');
}

test('the data row fits in one line, payments in the center, nothing splits (Parco, 18 dic 2026)', () => {
  const { factsLayout } = load();
  for (const row of Object.values(ROW)) {
    for (const hours of Object.values(HOURS)) {
      for (const payments of Object.values(PAYS)) {
        const natural = { row, hours, payments, year: YEAR };
        check(factsLayout(natural), natural);
      }
    }
  }
  const carmelita = factsLayout({ row: ROW.iphone, hours: HOURS.sinHorario, payments: PAYS.transferencia, year: YEAR });
  close(carmelita.hours, carmelita.year, 'with room to spare the sides are equal and the payments sit at the center');
  close(carmelita.payments, ROW.iphone / 3, 'the center is at least a third');
  const narvarte = factsLayout({ row: ROW.iphone, hours: HOURS.corto, payments: PAYS.tarjetaYTransferencia, year: YEAR });
  close(narvarte.hours, narvarte.year, '«Tarjeta y transferencia» grows the center and stays centered');
  close(narvarte.payments, PAYS.tarjetaYTransferencia + 16, 'the center is as wide as the payments ask');
});

test('without payments or year their place stays; with big text each fact gets its own line', () => {
  const { factsLayout } = load();
  const noPay = factsLayout({ row: ROW.iphone, hours: HOURS.corto, payments: 0, year: 0 });
  assert.equal(noPay.mode, 'row');
  close(noPay.payments, ROW.iphone / 3, 'an empty center keeps its third, so the hours stay put');
  const big = (n) => Math.ceil(n * 1.2);
  assert.deepEqual(factsLayout({ row: ROW.iphone, hours: big(HOURS.largo), payments: big(PAYS.conFlecha), year: big(YEAR) }), { mode: 'stack' }, 'like Apple at large sizes: one fact per line, never a split one');
});

test('the ficha gives each fact its measured width, never flex with minimums', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /factsLayout\(\{ row: factsSize\.row, hours: factsSize\.hours/);
  assert.match(ficha, /onLayout=\{measureFact\('hours'\)\}/);
  assert.match(ficha, /onLayout=\{measureFact\('payments'\)\}/);
  assert.match(ficha, /onLayout=\{measureFact\('year'\)\}/);
  assert.match(ficha, /width, flexGrow: 0, flexShrink: 0, flexBasis: 'auto'/, 'fixed widths; flex: 1 would turn the basis to 0 on native');
  assert.doesNotMatch(ficha, /minWidth: hoursWidth|minWidth: '33\.333%'/, 'Yoga adds a flexible column minimum to its share: never again');
});
