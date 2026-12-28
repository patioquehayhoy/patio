/* global __dirname */
// Sin red (auditoría del 28 dic 2026): si se pierde la respuesta, reintentar no duplica y la app
// no dice que falló lo que sí salió.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const PLACE = '11111111-2222-3333-4444-555555555555';
const lost = { message: 'TypeError: Network request failed', code: '' };

function load(relative, mocks, cache = new Map()) {
  const filename = path.resolve(root, relative);
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const requireModule = (id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    const local = id.startsWith('@/') ? path.resolve(root, id.slice(2)) : path.resolve(path.dirname(filename), id);
    return load(`${local}.ts`, mocks, cache);
  };
  new Function('require', 'module', 'exports', '__DEV__', source)(requireModule, module, module.exports, false);
  return module.exports;
}

test('the same attempt keeps its id until it goes out, and then the next one is new', () => {
  const { attemptId, hasAttempt, settleAttempt } = load('lib/request-id.ts', {});
  const id = attemptId('a');
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(attemptId('a'), id);
  assert.ok(hasAttempt('a'));
  assert.notEqual(attemptId('b'), id);
  settleAttempt('a');
  assert.notEqual(attemptId('a'), id);
});

test('a notice whose answer was lost is checked before saying it failed; the retry sends the same id', async () => {
  const sent = [];
  let saved = null;
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: saved }) };
  const supabase = {
    from: () => query,
    functions: { invoke: async (name, { body }) => { sent.push(body.requestId); return { data: null, error: new Error('lost') }; } },
  };
  const api = load('lib/operation-notice.ts', {
    '@/lib/supabase': { supabase },
    '@/lib/closed-days': { markClosedToday: async () => {}, unmarkClosedToday: async () => {} },
    '@/lib/horario': { atHour: () => '', hourLabel: () => '' },
  });
  await assert.rejects(api.sendOperationNotice(PLACE, 'soldout', null), /No pudimos enviar el aviso/);
  saved = { id: 'n1' };
  assert.deepEqual(await api.sendOperationNotice(PLACE, 'soldout', null), { delivered: null });
  assert.equal(sent[0], sent[1]);
});

test('a review whose answer was lost is not reported as failed and keeps its photos', async () => {
  const removed = [];
  const attempts = [];
  let saved = false;
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: saved ? { id: 'r' } : null }) };
  const supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    from: () => query,
    rpc: async (name, args) => { attempts.push(args.attempt_id); return { error: lost }; },
    storage: { from: () => ({ remove: async (paths) => { removed.push(...paths); return {}; } }) },
    functions: { invoke: async () => ({}) },
  };
  const values = new Map();
  const ratings = load('lib/ratings.ts', {
    '@react-native-async-storage/async-storage': { getItem: async (key) => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value); } },
    '@/lib/supabase': { supabase },
    './storage-queue': { withStorageLock: (_key, run) => run() },
    './menu-date': { localMenuDate: (date = new Date()) => date.toISOString().slice(0, 10) },
    './dish-photo': { uploadReviewPhoto: async () => ({ url: 'https://x/storage/v1/object/public/review-photos/me/a.jpg' }) },
    './dish-photo-url': { isReviewPhotoUrl: () => true },
    './photo-hash': { isPhotoHash: () => false },
    './spend': { isSpendBucket: () => false },
  });
  const review = { stars: 5, photos: [{ uri: 'a' }] };
  await assert.rejects(ratings.savePatioRating(PLACE, review));
  assert.deepEqual(removed, []);
  saved = true;
  await ratings.savePatioRating(PLACE, review);
  assert.equal(attempts.length, 1, 'already published: nothing is sent again');
  assert.equal(await ratings.hasRatedPatio(PLACE), true);
});

test('the functions answer success to a repeated attempt and a push failure never becomes an error', () => {
  for (const name of ['send-operation-notice', 'send-special-notice']) {
    const fn = fs.readFileSync(path.join(root, `supabase/functions/${name}/index.ts`), 'utf8');
    assert.match(fn, /\.eq\('request_id', requestId\)/);
    assert.match(fn, /insertError\?\.code === '23505'/);
    assert.match(fn, /catch \(pushError\)/);
  }
});
