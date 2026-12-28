const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '../..', file), 'utf8');

test('la historia del lugar: «Abrió en» la abre solo si existe, y el servidor revisa sus bloques y fotos', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /businessOpeningLabel && patio\.hasStory \?/);
  assert.match(ficha, /pathname: '\/historia\/\[id\]'/);
  const sql = read('supabase/migrations/20261228190000_historia_del_lugar.sql');
  assert.match(sql, /own_storage_url\(block->>'url', 'place-photos', people\.uid\)/);
  assert.match(sql, /generated always as/);
  const story = read('lib/place-story.ts');
  assert.match(story, /export function cleanStory/);
  // Opcional: nunca se pide en el alta ni en Hoy.
  assert.doesNotMatch(read('app/patio-smart.tsx'), /historia-editar/);
  assert.doesNotMatch(read('app/hoy.tsx'), /historia-editar/);
});
