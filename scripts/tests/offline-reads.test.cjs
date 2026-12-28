/* global __dirname */
// Sin señal (auditoría del 28 dic 2026): una lectura fallida nunca es «vacío», «cero», «sin
// sesión» ni «sin publicar», y lo que no llegó al publicar sale después.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const BUSINESS = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const USER = '11111111-1111-4111-8111-111111111111';
const OFFLINE = { message: 'TypeError: Network request failed' };

function world() {
  const values = new Map();
  const state = { offline: true, session: { user: { id: USER } }, carta: null, saved: [], invoked: [] };
  const answer = (data) => (state.offline ? { data: null, error: OFFLINE } : { data, error: null });
  const supabase = {
    auth: {
      getSession: async () => ({ data: { session: state.session }, error: state.session ? null : { name: 'AuthRetryableFetchError', ...OFFLINE } }),
      getUser: async () => { throw new Error('getUser pide red'); },
    },
    rpc: async () => answer(null),
    functions: { invoke: async (name, options) => { state.invoked.push([name, options.body]); return { error: state.offline ? { name: 'FunctionsFetchError' } : null }; } },
    from: (table) => {
      const query = {
        select: () => query, eq: () => query, gte: () => query, limit: () => query, order: () => query,
        maybeSingle: async () => answer(state.carta ? { secciones: state.carta } : null),
        upsert: async (row) => { if (!state.offline) state.saved.push([table, row]); return answer(null); },
        then: (resolve, reject) => Promise.resolve(answer([])).then(resolve, reject),
      };
      return query;
    },
  };
  const storage = {
    getItem: async (key) => values.get(key) ?? null,
    setItem: async (key, value) => { values.set(key, value); },
  };
  let businessId = null;
  const mocks = {
    '@react-native-async-storage/async-storage': storage,
    '@/lib/supabase': { supabase },
    '@/lib/account-storage': { activeLocalAccount: async () => (state.account === undefined ? USER : state.account) },
    '@/lib/user-store': { getFonditaId: () => businessId, setFonditaId: (id) => { businessId = id; } },
    '@/lib/menu-changes': { menuChanged() {} },
    '@/lib/dish-diet': { autoVegetarian: () => [] },
    '@/lib/team': { myBusinessId: async () => BUSINESS },
    '@/lib/auth': { initializeSignedInUser: async () => { throw OFFLINE; } },
    '@/lib/analytics': { setAnalyticsRole() {} },
    '@/lib/business-demo': { getDemoBusinessSnapshot: () => null, DEMO_BUSINESS_ID: 'demo' },
    '@/lib/dev-new-business': { isNewBusinessDemo: () => false },
  };
  const cache = new Map();
  function load(relative) {
    const filename = path.resolve(root, relative);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    const requireModule = (id) => {
      const local = id.startsWith('@/') ? path.resolve(root, id.slice(2)) : id.startsWith('.') ? path.resolve(path.dirname(filename), id) : null;
      const canonical = local ? `@/${path.relative(root, local)}` : id;
      if (Object.hasOwn(mocks, canonical)) return mocks[canonical];
      if (!local) throw new Error(`Missing mock: ${id}`);
      return load(`${local}.ts`);
    };
    new Function('require', 'module', 'exports', '__DEV__', code)(requireModule, module, module.exports, false);
    return module.exports;
  }
  return { load, state, values, businessId: () => businessId };
}

const carta = (...names) => ({ secciones: [{ id: 'c', nombre: 'CARTA', precio: '110', platillos: names.map((nombre) => ({ id: nombre, nombre, descripcion: '', precio: '' })) }] });
const dishes = (data) => data.secciones.flatMap((section) => section.platillos.map((dish) => dish.nombre));

test('without signal a read throws instead of answering empty or zero', async () => {
  const w = world();
  const db = w.load('lib/db.ts');
  await assert.rejects(db.loadCarta(BUSINESS));
  await assert.rejects(db.loadMenuHoy(BUSINESS));
  await assert.rejects(w.load('lib/business-today.ts').getBusinessToday(BUSINESS));
  await assert.rejects(w.load('lib/business-days.ts').getBusinessDays(BUSINESS));
  await assert.rejects(w.load('lib/closed-days.ts').getClosedToday(BUSINESS));
  assert.equal(db.isNetworkError(OFFLINE), true);
  assert.equal(db.isNetworkError({ code: '42501', message: 'not authorized' }), false);
});

test('a business with its account on the phone never lands signed out for lack of signal', async () => {
  const w = world();
  w.values.set('@lafondita_fondita_id', BUSINESS);
  const flow = w.load('lib/entry-flow.ts');
  w.state.session = null;
  assert.equal(await flow.completeOnboarding('fondero'), '/hoy');
  assert.equal(w.businessId(), BUSINESS);
  w.state.account = null;
  assert.equal(await flow.completeOnboarding('fondero'), '/fondero-acceso');
});

test('the card that did not arrive waits, and one written blind is added to the saved one', async () => {
  const w = world();
  const outbox = w.load('lib/sync-outbox.ts');
  await outbox.queueOutbox('carta', { [BUSINESS]: { carta: carta('Arrachera'), merge: true } });
  await outbox.queueOutbox('announce', { [BUSINESS]: { fecha: w.load('lib/menu-date.ts').localMenuDate() } });
  await outbox.flushOutbox();
  assert.equal(w.state.saved.length, 0);
  assert.ok((await outbox.pendingOutbox('carta'))[BUSINESS]);
  assert.ok((await outbox.pendingOutbox('announce'))[BUSINESS]);
  w.state.offline = false;
  w.state.carta = carta('Milanesa');
  await outbox.flushOutbox();
  assert.deepEqual(dishes(w.state.saved[0][1].secciones), ['Milanesa', 'Arrachera']);
  assert.deepEqual(await outbox.pendingOutbox('carta'), {});
  assert.deepEqual(await outbox.pendingOutbox('announce'), {});
  assert.equal(w.state.invoked.at(-1)[0], 'send-publication-notifications');
});
