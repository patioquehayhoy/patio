/* global __dirname */
// «Lo de hoy» (opción C, Parco, 8 dic 2026): quién y qué, en frases. Con casos cortos,
// típicos, largos y límite; quién da «me gusta» nunca se dice.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const output = ts.transpileModule(read('lib/business-today.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const module_ = { exports: {} };
const dishesModule = { exports: {} };
new Function('module', 'exports', ts.transpileModule(read('lib/dishes-line.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(dishesModule, dishesModule.exports);
new Function('require', 'module', 'exports', output)((id) => (id === '@/lib/supabase' ? { supabase: {} } : id === './dishes-line' ? dishesModule.exports : { getDemoBusinessSnapshot: () => null }), module_, module_.exports);
const { todayActivity, dishesLine } = module_.exports;

const plain = (value) => value.replace(/\u00a0/g, ' ');
const sentence = (row) => plain(row.sentence.map((part) => (typeof part === 'string' ? part : `*${part.b}*`)).join(''));
const day = (over = {}) => ({
  viewsToday: 0, viewsUsual: null, week: [], followersToday: 0, dishLikesToday: 0, reviewsToday: 0, topDishes: [],
  followersTotal: 0, newFollowers: [], likedDishes: [], likedDishCount: 0, latestReview: null, ...over,
});
const caro = { id: '1', name: 'Caro M.' };
const jorge = { id: '2', name: 'Jorge A.' };
const pilar = { id: 'r1', authorId: '3', name: 'Pilar N.', stars: 5, text: 'La sopa de fideo\ncomo la de mi abuela' };

test('the day as in the approved still', () => {
  const rows = todayActivity(day({ followersToday: 6, followersTotal: 312, newFollowers: [caro, jorge], dishLikesToday: 14, likedDishes: ['Chiles en nogada', 'Sopa de fideo', 'Flan'], likedDishCount: 4, reviewsToday: 1, latestReview: pilar }));
  assert.deepEqual(rows.map(sentence), ['*Caro M.*, *Jorge A.* y 4 más empezaron a seguirte', '14 me gusta en tus platillos', '*Pilar N.* te dejó 5 estrellas']);
  assert.deepEqual(rows.map((row) => row.detail), ['312 seguidores', 'Chiles en nogada, sopa de fideo y 2 más', '«La sopa de fideo como la de mi abuela»']);
  assert.equal(rows[1].people.length, 0, 'who liked a dish is never said');
});

test('one, two and nobody to name', () => {
  const followers = (over) => sentence(todayActivity(day(over))[0]);
  assert.equal(followers({ followersToday: 1, newFollowers: [caro] }), '*Caro M.* empezó a seguirte');
  assert.equal(followers({ followersToday: 2, newFollowers: [caro, jorge] }), '*Caro M.* y *Jorge A.* empezaron a seguirte');
  assert.equal(followers({ followersToday: 1 }), '1 persona empezó a seguirte');
  assert.equal(followers({ followersToday: 1248, newFollowers: [caro, jorge] }), '*Caro M.*, *Jorge A.* y 1,246 más empezaron a seguirte');
  assert.equal(sentence(todayActivity(day({ reviewsToday: 1, latestReview: { ...pilar, stars: 1, text: undefined } }))[0]), '*Pilar N.* te dejó 1 estrella');
  assert.equal(sentence(todayActivity(day({ reviewsToday: 3, latestReview: pilar }))[0]), '*Pilar N.* y 2 más te dejaron reseña');
  assert.deepEqual(todayActivity(day()), [], 'only what happened');
});

test('dishes by name, up to three', () => {
  assert.equal(dishesLine(['Pozole'], 1), 'Pozole');
  assert.equal(dishesLine(['Pozole', 'Flan'], 2), 'Pozole y flan');
  assert.equal(dishesLine(['Pozole', 'Flan', 'BBQ Ribs'], 3), 'Pozole, flan y BBQ Ribs');
  assert.equal(dishesLine([], 3), undefined);
});

test('the screen tells it in sentences with faces, and says so when the day is quiet', () => {
  const screen = read('app/hoy.tsx');
  assert.match(screen, /<GroupLabel>Lo de hoy<\/GroupLabel>/);
  assert.doesNotMatch(screen, /Hoy también|Me gusta en platillos/);
  assert.match(screen, /noWidowSegments\(row\.sentence\)/);
  assert.match(screen, /accessibilityLabel=\{row\.label\}/);
  assert.match(screen, /Aquí verás tus nuevos seguidores, me gusta y reseñas\./, 'a quiet day still says what will show up');
  assert.match(read('components/like-avatar-stack.tsx'), /\{!!accent && <View style=\{\[s\.badge/, 'no heart on who follows you');
});

test('«Tu menú» goes before your numbers only when today is not published, closed or scheduled', () => {
  const day = { live: false, closed: false, scheduled: false, unknown: false };
  assert.equal(module_.exports.menuGoesFirst(day), true);
  for (const key of Object.keys(day)) assert.equal(module_.exports.menuGoesFirst({ ...day, [key]: true }), false, key);
  const hoy = read('app/hoy.tsx');
  assert.match(hoy, /\{menuBlock\}\n\s+<GroupLabel>Tus números<\/GroupLabel>/);
});
