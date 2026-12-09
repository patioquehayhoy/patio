/* global __dirname */
// El aviso de un menú publicado, en el tono de barrio (Parco, 5 dic 2026): «¡Ya hay menú!» y
// dos platillos de la sección con más platillos, sin bebidas ni postres ni lo que se acabó.
// Más la búsqueda sin resultados («Uy, por aquí no hay chilaquiles»).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
function load(relative) {
  const output = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)(() => ({}), module, module.exports);
  return module.exports;
}
const { menuTeaser, publicationBody } = load('supabase/functions/_shared/menu-teaser.ts');
const { noResultsTitle } = load('lib/search-copy.ts');

const dish = (nombre, extra = {}) => ({ id: nombre, nombre, descripcion: '', precio: '', ...extra });

test('a comida corrida says its guisados', () => {
  const menu = { secciones: [
    { nombre: 'SOPAS', platillos: [dish('Sopa de fideo'), dish('Consomé')] },
    { nombre: 'GUISADOS', platillos: [dish('Pozole rojo'), dish('ENCHILADAS VERDES'), dish('Tinga de pollo')] },
    { nombre: 'AGUAS', platillos: [dish('Jamaica'), dish('Horchata'), dish('Limón'), dish('Tamarindo')] },
  ] };
  assert.equal(publicationBody(menu), '¡Ya hay menú! Hoy toca pozole rojo, enchiladas verdes y más.');
});

test('two dishes and nothing else are said whole; what ran out is not offered', () => {
  assert.equal(menuTeaser({ secciones: [{ nombre: 'Hoy', platillos: [dish('Mole poblano'), dish('Chiles rellenos')] }] }), 'Hoy toca mole poblano y chiles rellenos.');
  assert.equal(menuTeaser({ secciones: [{ nombre: 'Hoy', platillos: [dish('Mole poblano'), dish('Chiles rellenos', { agotado: true })] }] }), 'Hoy toca mole poblano.');
  assert.equal(menuTeaser({ secciones: [{ nombre: 'Postres', platillos: [dish('Flan'), dish('Arroz con leche')] }] }), 'Hoy toca flan y arroz con leche.', 'a bakery still says what it has');
});

test('a long name is skipped, never cut; an empty menu says only that there is one', () => {
  const long = 'Enchiladas suizas gratinadas con crema y queso manchego';
  assert.equal(menuTeaser({ secciones: [{ nombre: 'Hoy', platillos: [dish(long), dish('Tinga')] }] }), 'Hoy toca tinga.');
  assert.equal(publicationBody({ secciones: [] }), '¡Ya hay menú!');
  assert.equal(publicationBody(null), '¡Ya hay menú!');
});

test('no results repeat a short search and lower a plain word', () => {
  assert.equal(noResultsTitle('Chilaquiles'), 'Uy, por aquí no hay chilaquiles');
  assert.equal(noResultsTitle('tacos de canasta'), 'Uy, por aquí no hay tacos de canasta');
  assert.equal(noResultsTitle('Fonda Lupita'), 'Uy, por aquí no hay Fonda Lupita');
  assert.equal(noResultsTitle('algo barato para desayunar cerca de la oficina'), 'Uy, por aquí no hay nada así');
  assert.equal(noResultsTitle(''), 'Uy, por aquí no hay nada así');
});
