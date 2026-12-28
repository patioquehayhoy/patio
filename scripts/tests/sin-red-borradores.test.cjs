/* global __dirname */
// Sin red (auditoría del 28 dic 2026): lo escrito no se pierde, nada se queda colgado y una
// lectura cobrada no se cobra otra vez.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');

function load(relative, mocks) {
  const source = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  const requireModule = (id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    throw new Error(`Missing mock: ${id}`);
  };
  new Function('require', 'module', 'exports', '__DEV__', source)(requireModule, module, module.exports, false);
  return module.exports;
}

function storage() {
  const values = new Map();
  return { values, getItem: async (key) => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value); } };
}

test('a half-written review comes back per place and account, without photos the phone deleted', async () => {
  let account = null;
  const api = load('lib/review-draft.ts', {
    '@react-native-async-storage/async-storage': storage(),
    'expo-file-system/legacy': { getInfoAsync: async (uri) => ({ exists: uri !== 'gone.jpg' }) },
    'react-native': { Platform: { OS: 'ios' } },
    '@/lib/account-storage': { activeLocalAccount: async () => account },
  });
  const draft = { stars: 4, selected: [], note: 'Muy rico', spend: null, photos: [{ uri: 'a.jpg' }, { uri: 'gone.jpg' }] };
  await api.saveReviewDraft('place', draft);
  // Entrar a la cuenta no pierde lo escrito; publicarlo lo borra.
  account = 'me';
  assert.equal((await api.loadReviewDraft('place')).note, 'Muy rico');
  assert.deepEqual((await api.loadReviewDraft('place')).photos, [{ uri: 'a.jpg' }]);
  assert.equal(await api.loadReviewDraft('other'), null);
  await api.saveReviewDraft('place', null);
  assert.equal(await api.loadReviewDraft('place'), null);
});

test('pending changes to a live menu are kept per business and day; past days go away', async () => {
  const api = load('lib/live-edits.ts', {
    '@react-native-async-storage/async-storage': storage(),
    '@/lib/menu-date': { localMenuDate: () => '2026-12-28' },
  });
  const edits = { data: { secciones: [] }, cartaChanged: false, cartaUnread: false };
  await api.writeLiveEdits(api.liveEditsKey('a', '2026-12-27'), edits);
  await api.writeLiveEdits(api.liveEditsKey('a', '2026-12-28'), edits);
  assert.equal(await api.readLiveEdits('a:2026-12-27'), null);
  assert.deepEqual(await api.readLiveEdits('a:2026-12-28'), edits);
  assert.equal(await api.readLiveEdits('b:2026-12-28'), null);
  await api.writeLiveEdits('a:2026-12-28', null);
  assert.equal(await api.readLiveEdits('a:2026-12-28'), null);
});

test('a read already paid for is returned instead of read again; a failed one starts over', async () => {
  const rows = new Map();
  const admin = { from: () => {
    const filter = {};
    let action = 'select';
    let values;
    const run = () => {
      const key = `${filter.user_id}:${filter.request_id}`;
      if (action === 'insert') {
        const id = `${values.user_id}:${values.request_id}`;
        if (rows.has(id)) return { error: { code: '23505' } };
        rows.set(id, { result: null, created_at: new Date().toISOString() });
      }
      if (action === 'update') rows.get(key).result = values.result;
      if (action === 'delete' && filter.request_id) rows.delete(key);
      return { data: rows.get(key) ?? null, error: null };
    };
    const query = {
      insert(row) { action = 'insert'; values = row; return query; },
      update(row) { action = 'update'; values = row; return query; },
      delete() { action = 'delete'; return query; },
      select() { return query; },
      eq(column, value) { filter[column] = value; return query; },
      lt() { return query; },
      maybeSingle: async () => run(),
      then: (resolve, reject) => Promise.resolve(run()).then(resolve, reject),
    };
    return query;
  } };
  class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
  const api = load('supabase/functions/read-menu/replay.ts', { '../_shared/http.ts': { HttpError } });
  const id = '11111111-2222-3333-4444-555555555555';
  const soon = () => Date.now() + 40;
  const first = await api.claimRead(admin, 'me', id, soon(), 5);
  assert.ok(first.claim);
  // Mientras se lee, pedirlo otra vez espera; no aparta otro.
  await assert.rejects(api.claimRead(admin, 'me', id, soon(), 5), (error) => error.status === 503);
  await api.releaseRead(first.claim);
  const second = await api.claimRead(admin, 'me', id, soon(), 5);
  await api.saveRead(second.claim, { secciones: [1] });
  assert.deepEqual(await api.claimRead(admin, 'me', id, soon(), 5), { result: { secciones: [1] } });
  assert.deepEqual(await api.claimRead(admin, 'me', undefined, soon()), {});
});

test('a request that never answers is cut and reads as no signal', async (t) => {
  let options;
  const api = load('lib/supabase.ts', {
    'react-native-url-polyfill/auto': {},
    '@react-native-async-storage/async-storage': storage(),
    '@supabase/supabase-js': { createClient: (_url, _key, config) => { options = config; return {}; } },
    'react-native': { Platform: { OS: 'ios' } },
  });
  assert.equal(options.global.fetch, api.fetchWithTimeout);
  assert.ok(api.requestLimit('https://x/functions/v1/read-menu') > 120_000);
  assert.ok(api.requestLimit('https://x/storage/v1/object/a') > api.requestLimit('https://x/rest/v1/menus'));
  const real = global.fetch;
  global.fetch = (_input, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('AbortError'))));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const hung = api.fetchWithTimeout('https://x/rest/v1/menus');
    t.mock.timers.tick(30_000);
    await assert.rejects(hung, /Network request failed/);
    // Quien cancela sigue mandando.
    const outer = new AbortController();
    const cancelled = api.fetchWithTimeout('https://x/rest/v1/menus', { signal: outer.signal });
    outer.abort();
    await assert.rejects(cancelled, /AbortError/);
  } finally {
    global.fetch = real;
  }
});
