/* global __dirname */
// Las hojas del menú para WhatsApp (Parco, 28 dic 2026; still aprobado
// docs/design/poster-hojas-firma-chica-2026-12-28.png): qué va en cada hoja de 9:16. Las medidas
// de aquí son las del still (Neue Montreal y Editorial New); en el teléfono las toma la pantalla.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const load = (file) => {
  const out = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)(() => ({}), m, m.exports);
  return m.exports;
};
const pages = load('lib/poster-pages.ts');

// Un platillo con descripción mide 46 (4 + 20 + 18 + 4); sin ella, 28. El nombre de una sección, 22.
const DISH = 46;
const section = (label, dishes, extra = {}) => ({ label, carta: false, cartaHead: 0, cartaPriced: false, head: 22, headPriced: false, rows: Array(dishes).fill(DISH), ...extra });
// Un título de hasta tres secciones va en un renglón; de más, en dos (en 21: mayúscula 15 y 26 de renglón).
const titleOf = (names, wide = 3) => {
  const lines = names.length <= wide ? 1 : 2;
  return [{ lines, height: 15 + (lines - 1) * 26 }, { lines: Math.min(lines, 2), height: 12 + (Math.min(lines, 2) - 1) * 22 }];
};
const sizes = (blocks, extra = {}) => {
  const labels = blocks.map((block) => block.label);
  const titles = {};
  const index = {};
  for (const names of pages.titleRuns(labels)) {
    titles[pages.titleKey(names)] = (extra.titleOf ?? titleOf)(names);
    index[pages.titleKey(names)] = 24;
  }
  return {
    dateRow: 23, media: null,
    names: [{ lines: 1, height: 35 }, { lines: 1, height: 26 }, { lines: 1, height: 21 }],
    where: 11, prices: [], signature: 11, blocks, titles, index, indexLabel: 18,
    ...extra,
  };
};
const dishesOf = (plan, size) => plan.sheets.flatMap((sheet) => sheet.fragments.flatMap((fragment) => {
  const out = [];
  for (let row = fragment.from; row < fragment.to; row++) out.push(`${fragment.block}:${row}`);
  return out;
}));
const everyDish = (size) => size.blocks.flatMap((block, i) => block.rows.map((_, row) => `${i}:${row}`));

test('a short menu is one sheet: the cover carries it all and the signature', () => {
  const size = sizes([section('Sopas', 2), section('Guisados', 3)]);
  const plan = pages.planSheets(size);
  assert.equal(plan.sheets.length, 1);
  assert.equal(plan.sheets[0].cover, true);
  assert.equal(plan.sheets[0].signature, true);
  assert.deepEqual(dishesOf(plan), everyDish(size));
  assert.equal(plan.nameStep, 0, 'the name stays at 44');
});

test('a section splits with two dishes or more on each side, never one alone', () => {
  for (let dishes = 4; dishes <= 30; dishes++) {
    const size = sizes([section('Sopas', 3), section('Guisados', dishes), section('Postres', 2)]);
    const plan = pages.planSheets(size);
    for (const block of [0, 1, 2]) {
      const parts = plan.sheets.flatMap((sheet) => sheet.fragments.filter((fragment) => fragment.block === block));
      for (const part of parts) if (parts.length > 1) assert.ok(part.to - part.from >= 2, `section ${block} with ${dishes}: part of ${part.to - part.from}`);
    }
    assert.deepEqual(dishesOf(plan), everyDish(size), `${dishes} dishes, all once and in order`);
  }
});

test('nothing is ever cut: every sheet holds what it carries, with the signature at the end', () => {
  for (let a = 1; a <= 14; a++) {
    for (const photo of [null, 'photo', 'tile']) {
      const size = sizes([section('Entradas', a), section('Sopas', 3), section('Guisados', 2 + (a % 5)), section('Postres', a), section('Aguas', 2)], { media: photo, prices: a % 2 ? [32, 32] : [] });
      const plan = pages.planSheets(size);
      assert.deepEqual(dishesOf(plan), everyDish(size));
      assert.equal(plan.sheets.filter((sheet) => sheet.signature).length, 1, 'one signature');
      assert.equal(plan.sheets[plan.sheets.length - 1].signature, true, 'on the last sheet');
      for (const sheet of plan.sheets) assert.ok(pages.sheetSlack(size, plan, sheet) >= -0.5, `${a} ${photo}: ${pages.sheetSlack(size, plan, sheet)}`);
      for (const sheet of plan.sheets) if (!sheet.cover) assert.ok(sheet.fragments.length || sheet.signature);
    }
  }
});

test('the signature takes two dishes or the whole section to a new sheet, never a sheet of its own', () => {
  // Un nombre largo, en dos renglones en cualquier paso: la hoja más chica no ahorra nada.
  const long = { names: [{ lines: 2, height: 89 }, { lines: 2, height: 66 }, { lines: 2, height: 54 }], where: 0 };
  for (let dishes = 1; dishes <= 30; dishes++) {
    const size = sizes([section('Guisados', dishes)], long);
    const plan = pages.planSheets(size);
    const last = plan.sheets[plan.sheets.length - 1];
    assert.equal(last.signature, true);
    assert.ok(last.fragments.length > 0, `${dishes}: the signature never goes alone`);
    if (plan.sheets.length > 1) for (const sheet of plan.sheets) for (const fragment of sheet.fragments) assert.ok(fragment.to - fragment.from >= 2, `${dishes}`);
  }
});

test('a smaller name that saves a sheet goes smaller; four sheets or more open with the index', () => {
  // Con el nombre en 44 y dos renglones no cabe todo en una hoja; en 32 sí.
  const tall = { names: [{ lines: 2, height: 89 }, { lines: 1, height: 26 }, { lines: 1, height: 21 }] };
  const short = sizes([section('Guisados', 9)], { ...tall, where: 0 });
  const one = pages.planSheets(short);
  assert.equal(one.sheets.length, 1);
  assert.equal(one.compact, true);
  assert.equal(one.nameStep, 1);

  const long = sizes(['Entradas', 'Sopas', 'Arroces', 'Guisados', 'Tacos', 'Tortas', 'Postres', 'Aguas'].map((name) => section(name, 6)));
  const album = pages.planSheets(long);
  assert.ok(album.sheets.length >= 4);
  assert.equal(album.index, true);
  assert.equal(album.sheets[0].fragments.length, 0, 'the cover carries only the index');
  assert.deepEqual(dishesOf(album), everyDish(long));
});

test('every title goes at 17 when one of them does not fit in two lines at 21', () => {
  const blocks = ['Pan', 'Café', 'Té', 'Jugos', 'Fruta', 'Huevos'].map((name) => section(name, 1));
  const many = sizes([section('Desayunos', 9), ...blocks, section('Comidas', 9)], { titleOf: (names) => {
    const lines = names.length <= 2 ? 1 : names.length <= 4 ? 2 : 3;
    return [{ lines, height: 15 + (lines - 1) * 26 }, { lines: Math.min(lines, 2), height: 12 + (Math.min(lines, 2) - 1) * 22 }];
  } });
  const plan = pages.planSheets(many);
  assert.equal(plan.titleStep, 1);
  const calm = pages.planSheets(sizes([section('Sopas', 9), section('Guisados', 9), section('Postres', 9)]));
  assert.equal(calm.titleStep, 0);
});

test('a sheet with one section does not repeat its name under a title that says it, unless it has a price', () => {
  const size = sizes([section('Sopas', 3), section('Guisados', 20), section('Postres', 9, { headPriced: true })]);
  const plan = pages.planSheets(size);
  for (const sheet of plan.sheets.slice(1)) {
    if (sheet.names.length !== 1) continue;
    const first = sheet.fragments[0];
    assert.equal(first.head, size.blocks[first.block].headPriced, `${sheet.names[0]}`);
  }
});

test('«La carta» is said once; a sheet that starts with it lets the title say it, unless it has a price', () => {
  const carta = (label, dishes, extra) => section(label, dishes, { carta: true, ...extra });
  const blocks = [section('Guisados', 9), carta('La carta', 6, { cartaHead: 22 }), carta('La carta', 6)];
  const plan = pages.planSheets(sizes(blocks));
  const heads = plan.sheets.flatMap((sheet) => sheet.fragments.filter((fragment) => fragment.cartaHead));
  assert.ok(heads.length <= 1);
  for (const sheet of plan.sheets) {
    sheet.fragments.forEach((fragment, i) => {
      if (!sheet.cover && i === 0) assert.equal(fragment.cartaHead, false, 'the title says «La carta»');
    });
  }
  const priced = pages.planSheets(sizes([section('Guisados', 9), carta('La carta', 14, { cartaHead: 24, cartaPriced: true, head: 0 })]));
  const start = priced.sheets.flatMap((sheet) => sheet.fragments).find((fragment) => fragment.block === 1);
  assert.equal(start.cartaHead, true, '«La carta $110» keeps its price');
});

test('titles name each stretch of sections once, up to eight', () => {
  const runs = pages.titleRuns(['Sopas', 'Guisados', 'Guisados', 'La carta', 'La carta']);
  assert.deepEqual(runs.map((names) => names.join(' · ')), ['Sopas', 'Sopas · Guisados', 'Sopas · Guisados · La carta', 'Guisados', 'Guisados · La carta', 'La carta']);
  const long = pages.titleRuns(Array.from({ length: 12 }, (_, i) => `S${i}`));
  assert.ok(long.every((names) => names.length <= pages.MAX_TITLE));
});
