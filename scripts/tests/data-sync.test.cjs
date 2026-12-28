/* global __dirname */
// Que lo que la persona hace sí llegue al servidor (auditoría del 5 dic 2026):
// seguir un lugar (lo que el negocio cuenta y lo que le manda sus avisos) y los
// «me gusta», con o sin red, sin salir nunca con la sesión de otra cuenta, y lo
// que sigues de vuelta en otro teléfono.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const USER = '11111111-1111-4111-8111-111111111111';
const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const GONE = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const REVIEW = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const KEYS = { saved_patios: ['user_id', 'negocio_id'], patio_follows: ['user_id', 'negocio_id'], dish_likes: ['user_id', 'negocio_id', 'dish_name'], review_likes: ['user_id', 'review_id'] };
const OFFLINE = { message: 'TypeError: Network request failed' };

function fakeServer() {
  const tables = { saved_patios: [], patio_follows: [], dish_likes: [], review_likes: [] };
  const state = { offline: false, refuse: () => null, owner: USER, user: { id: USER }, gate: null, writes: 0 };
  const matches = (row, filters) => filters.every(([kind, column, value]) => (kind === 'eq' ? row[column] === value : value.includes(row[column])));
  const same = (table, a, b) => KEYS[table].every((key) => a[key] === b[key]);
  async function run(op) {
    if (op.kind !== 'select') {
      state.writes++;
      if (state.gate) await state.gate;
    }
    if (state.offline) return { data: null, error: OFFLINE };
    const refused = state.refuse(op);
    if (refused) return { data: null, error: refused };
    const rows = tables[op.table];
    if (op.kind === 'upsert') {
      for (const row of op.rows) {
        const at = rows.findIndex((existing) => same(op.table, existing, row));
        if (at < 0) rows.push({ ...row });
        else if (!op.options?.ignoreDuplicates) rows[at] = { ...rows[at], ...row };
      }
      return { data: null, error: null };
    }
    if (op.kind === 'delete') {
      tables[op.table] = rows.filter((row) => !matches(row, op.filters));
      return { data: null, error: null };
    }
    return { data: rows.filter((row) => matches(row, op.filters)), error: null };
  }
  const from = (table) => {
    const op = { table, kind: 'select', filters: [], rows: null, options: null };
    const query = {
      select() { return query; },
      upsert(rows, options) { op.kind = 'upsert'; op.rows = Array.isArray(rows) ? rows : [rows]; op.options = options; return query; },
      delete() { op.kind = 'delete'; return query; },
      eq(column, value) { op.filters.push(['eq', column, value]); return query; },
      in(column, values) { op.filters.push(['in', column, values]); return query; },
      order() { return query; },
      then(resolve, reject) { return run(op).then(resolve, reject); },
    };
    return query;
  };
  const supabase = { from, auth: {
    getSession: async () => ({ data: { session: state.user ? { user: state.user } : null } }),
    getUser: async () => ({ data: { user: state.user }, error: null }),
  } };
  // Las funciones que usan las listas: se contesta lo que la prueba ponga en `state.rpc`.
  const invoked = [];
  const sent = [];
  supabase.rpc = async (name, params) => {
    if (state.gate) await state.gate;
    if (state.offline) return { data: null, error: OFFLINE };
    sent.push([name, params]);
    return state.rpc?.[name]?.(params) ?? { data: null, error: null };
  };
  supabase.functions = { invoke: async (name, options) => { invoked.push([name, options.body]); return { data: null, error: null }; } };
  return { tables, state, supabase, invoked, sent };
}

function fixture({ dev = false } = {}) {
  const values = new Map();
  const server = fakeServer();
  const storage = {
    async getItem(key) { await new Promise(setImmediate); return values.get(key) ?? null; },
    async setItem(key, value) { await new Promise(setImmediate); values.set(key, value); },
  };
  const mocks = {
    '@react-native-async-storage/async-storage': storage,
    '@/lib/supabase': { supabase: server.supabase },
    '@/lib/account-storage': { activeLocalAccount: async () => server.state.owner },
    '@/lib/analytics': { track() {} },
    '@/lib/recent-patios': { recordRecentPatio: async () => {} },
    '@/lib/content-safety': { CONTENT_REJECTED_MESSAGE: '', isContentRejected: () => false },
    'expo-constants': {},
    'react-native': { Platform: { OS: 'ios' } },
  };
  const cache = new Map();
  function load(relative) {
    const filename = path.resolve(root, relative);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    const requireModule = (id) => {
      if (Object.hasOwn(mocks, id)) return mocks[id];
      const local = id.startsWith('@/') ? path.resolve(root, id.slice(2)) : id.startsWith('.') ? path.resolve(path.dirname(filename), id) : null;
      if (!local) throw new Error(`Missing mock: ${id}`);
      const canonical = `@/${path.relative(root, local).replace(/\.ts$/, '')}`;
      if (Object.hasOwn(mocks, canonical)) return mocks[canonical];
      return load(fs.existsSync(`${local}.ts`) ? `${local}.ts` : local);
    };
    new Function('require', 'module', 'exports', '__DEV__', source)(requireModule, module, module.exports, dev);
    return module.exports;
  }
  const outbox = () => JSON.parse(values.get('patio:outbox:v1') ?? '{}');
  return { load, values, server, outbox, flush: () => load('lib/sync-outbox.ts').flushOutbox() };
}

const ids = (rows) => rows.map((row) => row.negocio_id).sort();

test('following with a session reaches what the business counts and what sends its notices', async () => {
  const f = fixture();
  const favorites = f.load('lib/favorites.ts');
  await favorites.toggleFavoritePatio(A);
  await f.flush();
  assert.deepEqual(f.server.tables.saved_patios, [{ user_id: USER, negocio_id: A }]);
  assert.equal(f.server.tables.patio_follows.length, 1);
  assert.equal(f.server.tables.patio_follows[0].notifications_enabled, true);
  assert.deepEqual(f.outbox().follow, {});
});

test('without connection the follow waits on the phone and goes out on the next try', async () => {
  const f = fixture();
  const favorites = f.load('lib/favorites.ts');
  f.server.state.offline = true;
  await favorites.toggleFavoritePatio(A);
  await f.flush();
  assert.deepEqual(f.server.tables.saved_patios, []);
  assert.deepEqual(f.outbox().follow, { [A]: true }, 'kept, not lost');
  assert.deepEqual(await favorites.getFavoritePatioIds(), [A], 'the phone already shows it');
  f.server.state.offline = false;
  await f.flush();
  assert.deepEqual(ids(f.server.tables.saved_patios), [A]);
  assert.deepEqual(ids(f.server.tables.patio_follows), [A]);
  assert.deepEqual(f.outbox().follow, {});
});

test('unfollowing removes only that place on the server, and keeps what was chosen for the others', async () => {
  const f = fixture();
  const favorites = f.load('lib/favorites.ts');
  await favorites.toggleFavoritePatio(A);
  await favorites.toggleFavoritePatio(B);
  await f.flush();
  f.server.tables.patio_follows.find((row) => row.negocio_id === B).every_time = true;
  await favorites.removeFavoritePatios([A]);
  // B goes up again (another phone, a retry): its bell («Todas») stays.
  await f.load('lib/sync-outbox.ts').queueOutbox('follow', { [B]: true });
  await f.flush();
  assert.deepEqual(ids(f.server.tables.saved_patios), [B]);
  assert.deepEqual(ids(f.server.tables.patio_follows), [B]);
  assert.equal(f.server.tables.patio_follows[0].every_time, true, 'following again never overwrites its bell');
});

test('a place that no longer exists is let go instead of blocking the rest forever', async () => {
  const f = fixture();
  const favorites = f.load('lib/favorites.ts');
  f.server.state.refuse = (op) => (op.kind === 'upsert' && op.rows.some((row) => row.negocio_id === GONE) ? { code: '23503', message: 'violates foreign key constraint' } : null);
  await favorites.toggleFavoritePatio(GONE);
  await favorites.toggleFavoritePatio(A);
  await f.flush();
  assert.deepEqual(ids(f.server.tables.saved_patios), [A]);
  assert.deepEqual(f.outbox().follow, {});
});

test('what one account left pending never goes out with another account’s session', async () => {
  const f = fixture();
  const favorites = f.load('lib/favorites.ts');
  f.server.state.owner = 'someone-else';
  await favorites.toggleFavoritePatio(A);
  await f.flush();
  assert.equal(f.server.state.writes, 0);
  assert.deepEqual(f.outbox().follow, { [A]: true });
  f.server.state.user = null;
  f.server.state.owner = USER;
  await f.flush();
  assert.equal(f.server.state.writes, 0, 'without a session it waits too');
});

test('a tap made while sending is sent after, never erased', async () => {
  const f = fixture();
  const favorites = f.load('lib/favorites.ts');
  let release;
  f.server.state.gate = new Promise((resolve) => { release = resolve; });
  await favorites.toggleFavoritePatio(A);
  const sending = f.flush();
  await new Promise((resolve) => setTimeout(resolve, 5));
  await favorites.toggleFavoritePatio(A);
  f.server.state.gate = null;
  release();
  await sending;
  await f.flush();
  assert.deepEqual(f.server.tables.saved_patios, [], 'the last tap wins');
  assert.deepEqual(f.outbox().follow, {});
});

test('on another phone your places come back, and what this phone followed goes up', async () => {
  const f = fixture();
  f.server.tables.saved_patios.push({ user_id: USER, negocio_id: A, created_at: '2026-12-01' });
  f.server.tables.patio_follows.push({ user_id: USER, negocio_id: A, notifications_enabled: true }, { user_id: USER, negocio_id: C, notifications_enabled: false });
  f.values.set('patio:favorites', JSON.stringify([B]));
  const favorites = f.load('lib/favorites.ts');
  await favorites.syncFollows();
  await f.flush();
  assert.deepEqual(await favorites.getFavoritePatioIds(), [B, A, C]);
  assert.deepEqual(ids(f.server.tables.saved_patios), [A, B, C]);
  assert.deepEqual(ids(f.server.tables.patio_follows), [A, B, C]);
  assert.equal(f.server.tables.patio_follows.find((row) => row.negocio_id === C).notifications_enabled, false, 'its bell stays as it was');
});

test('signing in on another phone brings back each place with its note, visit and rating', async () => {
  const f = fixture();
  f.server.tables.saved_patios.push(
    { user_id: USER, negocio_id: A, created_at: '2026-12-01', note: 'Pedir el mole', status: 'visited', personal_rating: 5 },
    { user_id: USER, negocio_id: B, created_at: '2026-12-02', note: null, status: null, personal_rating: null },
  );
  f.values.set('patio:saved-meta:v1', JSON.stringify([{ patioId: B, note: 'La de este teléfono' }]));
  await f.load('lib/collections.ts').syncLocalLibraryToCloud();
  assert.deepEqual((await f.load('lib/favorites.ts').getFavoritePatioIds()).sort(), [A, B]);
  const meta = JSON.parse(f.values.get('patio:saved-meta:v1'));
  assert.deepEqual(meta, [{ patioId: B, note: 'La de este teléfono' }, { patioId: A, note: 'Pedir el mole', status: 'visited', rating: 5 }], 'what the phone has is never overwritten');
});

test('a place unfollowed without connection does not come back from the account', async () => {
  const f = fixture();
  f.server.tables.saved_patios.push({ user_id: USER, negocio_id: A, created_at: '2026-12-01' });
  f.values.set('patio:favorites', JSON.stringify([A]));
  const favorites = f.load('lib/favorites.ts');
  f.server.state.offline = true;
  await favorites.removeFavoritePatios([A]);
  f.server.state.offline = false;
  await favorites.syncFollows();
  await f.flush();
  assert.deepEqual(await favorites.getFavoritePatioIds(), []);
  assert.deepEqual(f.server.tables.saved_patios, []);
});

test('a place unfollowed on another phone does not come back, and this one stops sending it', async () => {
  const f = fixture();
  f.server.tables.saved_patios.push({ user_id: USER, negocio_id: A, created_at: '2026-12-01' });
  f.server.tables.patio_follows.push({ user_id: USER, negocio_id: A });
  f.values.set('patio:favorites', JSON.stringify([A]));
  const favorites = f.load('lib/favorites.ts');
  await favorites.syncFollows();
  // El otro teléfono lo deja.
  f.server.tables.saved_patios.length = 0;
  f.server.tables.patio_follows.length = 0;
  await favorites.syncFollows();
  await f.flush();
  assert.deepEqual(await favorites.getFavoritePatioIds(), []);
  assert.deepEqual(f.server.tables.saved_patios, []);
});

test('likes of a dish and of a review reach the server, also after a dropped connection', async () => {
  const f = fixture();
  const dishes = f.load('lib/dish-likes.ts');
  const reviews = f.load('lib/review-likes.ts');
  f.server.state.offline = true;
  assert.equal(await dishes.toggleDishLike(A, 'Pozole Rojo'), true);
  assert.equal(await reviews.toggleReviewLike(REVIEW), true);
  await f.flush();
  assert.deepEqual(f.server.tables.dish_likes, []);
  f.server.state.offline = false;
  await f.flush();
  assert.equal(f.server.tables.dish_likes.length, 1);
  assert.equal(f.server.tables.dish_likes[0].negocio_id, A);
  assert.equal(f.server.tables.dish_likes[0].dish_name_display, 'Pozole Rojo');
  assert.deepEqual(f.server.tables.review_likes, [{ user_id: USER, review_id: REVIEW }]);
  assert.equal(await dishes.toggleDishLike(A, 'Pozole Rojo'), false);
  assert.equal(await reviews.toggleReviewLike(REVIEW), false);
  await f.flush();
  assert.deepEqual(f.server.tables.dish_likes, []);
  assert.deepEqual(f.server.tables.review_likes, []);
  assert.deepEqual(f.outbox(), { dishLike: {}, reviewLike: {} }, 'nothing left');
});

test('the pending changes travel with their account when the phone switches accounts', () => {
  const source = fs.readFileSync(path.join(root, 'lib/account-storage.ts'), 'utf8');
  assert.match(source, /'patio:outbox:v1'/);
});

test('no screen follows or unfollows on the server on its own', () => {
  // Seguir y dejar de seguir: solo lib/sync-outbox.ts. La nota de un lugar
  // (lib/collections.ts) y su campana (lib/community-notifications.ts) editan
  // la fila de algo que ya sigues.
  const rules = [
    [/from\('saved_patios'\)\s*\.(insert|delete)\(/, ['lib/sync-outbox.ts']],
    [/from\('saved_patios'\)\s*\.upsert\(/, ['lib/sync-outbox.ts', 'lib/collections.ts']],
    [/from\('patio_follows'\)\s*\.(insert|delete)\(/, ['lib/sync-outbox.ts']],
    [/from\('patio_follows'\)\s*\.upsert\(/, ['lib/sync-outbox.ts', 'lib/community-notifications.ts']],
  ];
  const offenders = [];
  const walk = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry.name)) {
        const file = path.relative(root, full);
        const text = fs.readFileSync(full, 'utf8');
        for (const [pattern, allowed] of rules) if (pattern.test(text) && !allowed.includes(file)) offenders.push(file);
      }
    }
  };
  for (const dir of ['app', 'components', 'lib']) walk(path.join(root, dir));
  assert.deepEqual(offenders, []);
});

const LIST = { id: A, ref: 'Ab3dE6gH9k', title: 'Bares de la Roma', ownerId: B, ownerName: 'Luis P.', count: 6 };
const remoteList = (over = {}) => ({ id: A, code: 'Ab3dE6gH9k', title: 'Bares de la Roma', owner_id: B, owner_name: 'Luis P.', places: 6, saved_at: '2026-12-10T10:00:00Z', ...over });
const settle = async (f) => { await f.flush(); await new Promise((resolve) => setTimeout(resolve, 10)); };

test('saving someone’s list goes up with its code and lets the server count it; taking it out too', async () => {
  const f = fixture();
  const lists = f.load('lib/saved-lists.ts');
  await lists.setListSaved(LIST, true);
  await settle(f);
  assert.deepEqual(f.server.sent, [['save_list', { p_ref: 'Ab3dE6gH9k', p_saved: true }]]);
  assert.deepEqual(f.server.invoked, [['send-community-notification', { kind: 'list_saved', listId: A }]]);
  assert.equal((await lists.getSavedLists())[0].synced, true);
  await lists.setListSaved(LIST, false);
  await settle(f);
  assert.deepEqual(f.server.sent[1], ['save_list', { p_ref: A, p_saved: false }]);
  assert.equal(f.server.invoked.length, 1, 'taking it out tells no one');
  assert.deepEqual(await lists.getSavedLists(), []);
  assert.deepEqual(f.outbox().savedList, {});
});

test('a list saved without an account stays on the phone and goes up when there is one', async () => {
  const f = fixture();
  const lists = f.load('lib/saved-lists.ts');
  f.server.state.user = null; f.server.state.owner = null;
  await lists.setListSaved(LIST, true);
  await settle(f);
  assert.deepEqual(f.server.sent, []);
  // Al entrar a una cuenta que ya tenía datos, lo pendiente sin cuenta no viaja: lo repone el repaso.
  f.values.delete('patio:outbox:v1');
  f.server.state.user = { id: USER }; f.server.state.owner = USER;
  f.server.state.rpc = { saved_lists: () => ({ data: [], error: null }) };
  await lists.syncSavedLists();
  await settle(f);
  assert.ok(f.server.sent.some(([name, params]) => name === 'save_list' && params.p_saved));
  assert.equal((await lists.getSavedLists()).length, 1);
});

test('what its owner made private leaves your saved lists; on another phone the rest come back', async () => {
  const f = fixture();
  const lists = f.load('lib/saved-lists.ts');
  f.values.set('patio:saved-lists:v1', JSON.stringify([{ ...LIST, id: C, title: 'Ya es privada', savedAt: '2026-12-01', synced: true }]));
  f.server.state.rpc = { saved_lists: () => ({ data: [remoteList()], error: null }) };
  await lists.syncSavedLists();
  assert.deepEqual((await lists.getSavedLists()).map((item) => [item.title, item.ownerName, item.count]), [['Bares de la Roma', 'Luis P.', 6]]);
});

test('a list the server does not accept is not left as saved', async () => {
  const f = fixture();
  const lists = f.load('lib/saved-lists.ts');
  f.server.state.rpc = { save_list: () => ({ data: null, error: { code: '22023', message: 'LIST_UNAVAILABLE' } }) };
  await lists.setListSaved(LIST, true);
  await settle(f);
  assert.deepEqual(await lists.getSavedLists(), []);
  assert.deepEqual(f.server.invoked, []);
});

const ownList = (over = {}) => ({ id: 'local-1', title: 'Mis bares', description: '', visibility: 'unlisted', patioIds: [A], createdAt: '2026-12-01', remoteId: C, ...over });
const publishOk = { publish_collection: (params) => ({ data: params.p_collection_id, error: null }), list_link: () => ({ data: 'patio://coleccion-publica/Ab3dE6gH9k', error: null }) };

test('a shared list changes for whoever saved it; a private one stays on the phone', async () => {
  const f = fixture();
  const collections = f.load('lib/collections.ts');
  f.server.state.rpc = publishOk;
  f.values.set('patio:collections:v1', JSON.stringify([ownList(), ownList({ id: 'local-2', visibility: 'private', remoteId: undefined })]));
  await collections.setPatiosInCollection('local-1', [B], true);
  await collections.setPatiosInCollection('local-2', [B], true);
  f.server.state.offline = true;
  await collections.syncSharedCollections();
  assert.equal((await collections.getCollection('local-1')).dirty, true, 'kept for later');
  assert.equal((await collections.getCollection('local-1')).late, true, 'the page says the link is behind');
  f.server.state.offline = false;
  await collections.syncSharedCollections();
  assert.deepEqual(f.server.sent.map(([name, params]) => [name, params.p_collection_id, params.p_negocio_ids]), [['publish_collection', C, [A, B]]]);
  assert.equal((await collections.getCollection('local-1')).dirty, undefined);
  await collections.setCollectionsPinned(['local-1'], true);
  await collections.syncSharedCollections();
  assert.equal(f.server.sent.length, 1, 'pinning is only yours');
});

test('«Hacer privada» is the last word: a change on its way never opens the list again', async () => {
  const f = fixture();
  const collections = f.load('lib/collections.ts');
  f.server.state.rpc = publishOk;
  f.values.set('patio:collections:v1', JSON.stringify([ownList({ dirty: true })]));
  const list = await collections.getCollection('local-1');
  await Promise.all([collections.syncSharedCollections(), collections.makeCollectionPrivate(list), collections.syncSharedCollections()]);
  await collections.syncSharedCollections();
  const visibility = f.server.sent.filter(([name]) => name === 'publish_collection').map(([, params]) => params.p_visibility);
  assert.equal(visibility.at(-1), 'private');
  assert.equal((await collections.getCollection('local-1')).visibility, 'private');
});

// Tu lista es una página, como en Notion (Parco, 25 dic 2026, concepto A): lo que escribes se
// guarda tal cual mientras escribes; al salir, la que quedó en blanco se borra, la que quedó sin
// nombre se llama «Lista nueva» y la nota se limpia (renglones vacíos de más, espacios al final).
test('your list is a page: what you write is kept as typed, a blank one is let go and an unnamed one is «Lista nueva»', async () => {
  const f = fixture();
  const collections = f.load('lib/collections.ts');
  f.server.state.rpc = publishOk;
  f.values.set('patio:collections:v1', JSON.stringify([ownList({ title: 'Comida corrida' })]));
  const typed = 'Menos de $150: sopa, arroz y guisado.  \n\n\n\nCasi todas abren a la una. ';
  await collections.writeCollectionText('local-1', { description: typed });
  assert.equal((await collections.getCollection('local-1')).description, typed, 'nothing moves while you type');
  await collections.setPlaceNote('local-1', A, 'La sopa de fideo.  ');
  assert.equal((await collections.getCollection('local-1')).notes[A], 'La sopa de fideo.');
  await collections.finishCollectionPage('local-1');
  const kept = await collections.getCollection('local-1');
  assert.equal(kept.description, 'Menos de $150: sopa, arroz y guisado.\n\nCasi todas abren a la una.');
  await collections.syncSharedCollections();
  const sent = f.server.sent.filter(([name]) => name === 'publish_collection').at(-1)[1];
  assert.equal(sent.p_title, 'Comida corrida');
  assert.equal(sent.p_description, kept.description);
  assert.deepEqual(sent.p_notes, { [A]: 'La sopa de fideo.' });
  await collections.setPlaceNote('local-1', A, '   ');
  assert.equal((await collections.getCollection('local-1')).notes[A], undefined, 'an empty note is taken away');
  // La que abriste con «+» y dejaste así no se guarda; con un lugar se queda y se llama «Lista nueva».
  const blank = await collections.createCollection('');
  assert.equal(collections.collectionTitle(blank), 'Lista nueva');
  assert.equal(await collections.finishCollectionPage(blank.id), null);
  assert.equal(await collections.getCollection(blank.id), null);
  const quick = await collections.createCollection('');
  await collections.writeCollectionText(quick.id, { title: '   ' });
  await collections.setPatiosInCollection(quick.id, [B], true);
  assert.equal((await collections.finishCollectionPage(quick.id)).title, 'Lista nueva');
  // Una compartida nunca se borra sola, aunque se quede en blanco: su enlace ya existe.
  f.values.set('patio:collections:v1', JSON.stringify([ownList({ title: '', patioIds: [] })]));
  assert.equal((await collections.finishCollectionPage('local-1')).title, 'Lista nueva');
  // Los límites: 60 el nombre, 5000 la nota y 2000 cada lugar (migración 20261225120000).
  assert.equal([collections.LIST_TITLE_MAX, collections.LIST_NOTE_MAX, collections.PLACE_NOTE_MAX].join(), '60,5000,2000');
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261225120000_notas_largas_en_listas.sql'), 'utf8');
  assert.match(sql, /char_length\(description\) <= 5000/);
  assert.match(sql, /char_length\(note\) <= 2000/);
});

// «Agregar al perfil» / «Quitar del perfil» (Spotify; Parco y Jev, 22 dic 2026): la lista sale en la
// pestaña «Listas» de tu perfil; quitarla no la hace privada (su enlace sigue abriendo).
test('a list goes on your profile as public and comes off with its link still working', async () => {
  const f = fixture();
  const collections = f.load('lib/collections.ts');
  f.server.state.rpc = publishOk;
  f.values.set('patio:collections:v1', JSON.stringify([ownList({ visibility: 'private', remoteId: undefined })]));
  const added = await collections.setCollectionOnProfile(await collections.getCollection('local-1'), true);
  assert.equal(added.visibility, 'public');
  const removed = await collections.setCollectionOnProfile(added, false);
  assert.equal(removed.visibility, 'unlisted');
  assert.deepEqual(f.server.sent.filter(([name]) => name === 'publish_collection').map(([, params]) => params.p_visibility), ['public', 'unlisted']);
  assert.equal((await collections.getCollection('local-1')).visibility, 'unlisted');
});

test('sharing asks the server for the link; no screen builds it with the id of the list', async () => {
  const f = fixture();
  const collections = f.load('lib/collections.ts');
  f.server.state.rpc = publishOk;
  f.values.set('patio:collections:v1', JSON.stringify([ownList({ visibility: 'private', remoteId: undefined })]));
  const { collection, link } = await collections.shareableCollection(await collections.getCollection('local-1'));
  assert.equal(link, 'patio://coleccion-publica/Ab3dE6gH9k');
  assert.equal(collection.visibility, 'unlisted');
  for (const file of ['app/coleccion/[id].tsx', 'app/coleccion-publica/[id].tsx', 'app/favoritos.tsx', 'components/foodie-filter-bar.tsx']) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, file), 'utf8'), /coleccion-publica\/\$\{[^}]*(remoteId|item\.id)/, file);
  }
});

// «Elegir lugares» con los lugares de ejemplo que sigues (Parco, 18 dic 2026: «mete ahí
// lugares sintéticos»): en la app de desarrollo su campana se queda en el teléfono; en la
// tienda no existen y al servidor solo llegan los lugares de verdad.
test('example places keep their bell only in the development app, and never reach the server', async () => {
  for (const dev of [false, true]) {
    const f = fixture({ dev });
    const notices = f.load('lib/community-notifications.ts');
    await notices.setPatioNotificationMode('demo-cocina-carmelita', 'every');
    await notices.setPatioNotificationMode(A, 'off');
    const modes = await notices.getPatioNotificationModes();
    assert.equal(modes.get('demo-cocina-carmelita'), dev ? 'every' : undefined);
    assert.equal(modes.get(A), 'off');
    assert.deepEqual(f.server.tables.patio_follows.map((row) => row.negocio_id), [A], 'only the real place reaches the server');
    // Sin cuenta, la app de desarrollo se ve como con cuenta; la de la tienda pide entrar.
    f.server.state.user = null;
    if (dev) assert.deepEqual([...(await notices.getPatioNotificationModes())], [['demo-cocina-carmelita', 'every']]);
    else await assert.rejects(notices.getPatioNotificationModes(), { name: 'CommunitySignInRequiredError' });
  }
  const screen = fs.readFileSync(path.join(root, 'app/avisos-lugares.tsx'), 'utf8');
  assert.match(screen, /const examples = __DEV__ \? followed\.filter/, 'the example places only exist in the development app');
});
