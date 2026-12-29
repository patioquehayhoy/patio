/* global __dirname */
// La miniatura de los avisos (29 dic 2026): el de «menú de hoy» lleva la foto de un guisado (la
// sección que el aviso nombra primero; sin fotos de platillos, la del lugar; si tampoco, nada) y
// el de una promoción, su imagen. Solo fotos públicas de Patio; sin imagen, el aviso va igual.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const cache = new Map();
function load(relative) {
  if (cache.has(relative)) return cache.get(relative);
  const output = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  cache.set(relative, module.exports);
  const local = (name) => load(path.join(path.dirname(relative), name));
  new Function('require', 'module', 'exports', output)(local, module, module.exports);
  return module.exports;
}
const { menuPhotos } = load('supabase/functions/_shared/menu-teaser.ts');
const { menuPushImage, noticePushImage, pushImageFields, storagePhoto } = load('supabase/functions/_shared/push-image.ts');

const BASE = 'https://demo.supabase.co';
const dishPhoto = (name) => `${BASE}/storage/v1/object/public/dish-photos/owner/${name}.jpg`;
const placePhoto = `${BASE}/storage/v1/object/public/place-photos/owner/lugar-1.jpg?v=1`;
const dish = (nombre, extra = {}) => ({ id: nombre, nombre, descripcion: '', precio: '', ...extra });

test('the guisado the notice names comes first, then other food, then drinks and desserts', () => {
  const menu = { secciones: [
    { nombre: 'AGUAS', platillos: [dish('Jamaica', { foto: dishPhoto('jamaica') })] },
    { nombre: 'SOPAS', platillos: [dish('Consomé', { foto: dishPhoto('consome') })] },
    { nombre: 'GUISADOS', platillos: [dish('Pozole rojo'), dish('Tinga', { foto: dishPhoto('tinga') }), dish('Mole')] },
  ] };
  assert.deepEqual(menuPhotos(menu), [dishPhoto('tinga'), dishPhoto('consome'), dishPhoto('jamaica')]);
  assert.equal(menuPushImage(menu, placePhoto, BASE), dishPhoto('tinga'));
});

test('what ran out is not shown; a long name still lends its photo', () => {
  const long = 'Enchiladas suizas gratinadas con crema y queso manchego';
  const menu = { secciones: [{ nombre: 'Hoy', platillos: [
    dish('Pozole', { agotado: true, foto: dishPhoto('pozole') }),
    dish(long, { foto: dishPhoto('suizas') }),
  ] }] };
  assert.equal(menuPushImage(menu, null, BASE), dishPhoto('suizas'));
});

test('without dish photos, the place photo; without either, nothing', () => {
  const menu = { secciones: [{ nombre: 'Hoy', platillos: [dish('Pozole'), 'Tinga / 80'] }] };
  assert.equal(menuPushImage(menu, placePhoto, BASE), placePhoto);
  assert.equal(menuPushImage(menu, null, BASE), null);
  assert.equal(menuPushImage(null, null, BASE), null);
  assert.deepEqual(pushImageFields(null), {});
});

test('only public photos of Patio travel in a notification', () => {
  const outside = { secciones: [{ nombre: 'Hoy', platillos: [
    dish('Pozole', { foto: 'https://images.unsplash.com/photo-123' }),
    dish('Tinga', { foto: `${BASE}/storage/v1/object/public/dish-photos/../review-photos/x.jpg` }),
    dish('Mole', { foto: `${BASE}/storage/v1/object/public/place-photos/owner/x.jpg` }),
  ] }] };
  assert.equal(menuPushImage(outside, 'https://example.com/lugar.jpg', BASE), null);
  assert.equal(storagePhoto(dishPhoto('a'), 'http://insecure.test', 'dish-photos'), null);
  assert.equal(storagePhoto(dishPhoto('a'), '', 'dish-photos'), null);
  assert.equal(storagePhoto(`${dishPhoto('a')}${'x'.repeat(600)}`, BASE, 'dish-photos'), null);
});

test('a promotion carries its own image', () => {
  const owner = '11111111-2222-3333-4444-555555555555';
  const file = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  assert.equal(noticePushImage(`${owner}/${file}.jpg`, `${BASE}/`), `${BASE}/storage/v1/object/public/notice-images/${owner}/${file}.jpg`);
  assert.equal(noticePushImage(null, BASE), null);
  assert.equal(noticePushImage('../x.jpg', BASE), null);
  assert.deepEqual(pushImageFields('https://x.test/a.jpg'), { richContent: { image: 'https://x.test/a.jpg' }, mutableContent: true });
});
