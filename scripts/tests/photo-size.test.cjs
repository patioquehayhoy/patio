/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const code = ts.transpileModule(fs.readFileSync(path.join(root, 'lib/photo-size.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = { exports: {} };
let ratio = 3;
new Function('module', 'exports', 'require', code)(mod, mod.exports, () => ({ PixelRatio: { get: () => ratio } }));
const { sizedPhoto } = mod.exports;

const PHOTO = 'https://images.unsplash.com/photo-abc?w=900&q=75';
const param = (url, key) => new URL(url).searchParams.get(key);

test('a tile asks for a small square photo, in a shared bucket', () => {
  const url = sizedPhoto(PHOTO, 44, true);
  assert.equal(url, 'https://images.unsplash.com/photo-abc?w=256&q=70&h=256&fit=crop&auto=format');
  assert.equal(param(sizedPhoto(PHOTO, 32, true), 'w'), '128');
  ratio = 2;
  assert.equal(param(sizedPhoto(PHOTO, 44, true), 'w'), '128');
  ratio = 3;
});

test('a wide photo never grows past what was asked, and keeps its proportion', () => {
  assert.equal(param(sizedPhoto(PHOTO, 430), 'w'), '900');
  assert.equal(param(sizedPhoto(PHOTO, 430), 'h'), null);
  const notice = 'https://images.unsplash.com/photo-abc?w=1200&h=900&fit=crop&q=75';
  const url = sizedPhoto(notice, 100);
  assert.equal(param(url, 'w'), '512');
  assert.equal(param(url, 'h'), '384');
});

test('sizing twice gives the same address', () => {
  assert.equal(sizedPhoto(sizedPhoto(PHOTO, 44, true), 44, true), sizedPhoto(PHOTO, 44, true));
});

test('other addresses are left alone', () => {
  for (const url of ['https://x.supabase.co/storage/v1/object/public/place-photos/u/a-mini.jpg?v=1', 'file:///tmp/a.jpg', 'data:image/png;base64,AA==']) {
    assert.equal(sizedPhoto(url, 44, true), url);
  }
});
