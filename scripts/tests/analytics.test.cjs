/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// Registro de uso (lib/analytics.ts + migración 20261202110000): lo que la app junta,
// cómo lo manda y lo que el servidor acepta.

const root = path.resolve(__dirname, '../..');
const source = ts.transpileModule(fs.readFileSync(path.join(root, 'lib/analytics.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function load({ dev = false, values = new Map(), rpc } = {}) {
  const storage = {
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) { values.set(key, value); },
  };
  const listeners = [];
  const calls = [];
  const flagContext = [];
  const mocks = {
    '@react-native-async-storage/async-storage': storage,
    'react-native': {
      Platform: { OS: 'ios' },
      AppState: { addEventListener: (_event, listener) => { listeners.push(listener); return { remove() {} }; } },
    },
    'expo-constants': { default: { expoConfig: { version: '1.4.0' } } },
    // El rol y la zona también van a las funciones por grupos (growth.test.cjs).
    './flags': { setFlagContext(next) { flagContext.push(next); } },
    './supabase': {
      supabase: {
        async rpc(name, args) {
          calls.push({ name, args: JSON.parse(JSON.stringify(args)) });
          return rpc ? rpc(calls.length) : { data: args.p_events.length, error: null };
        },
      },
    },
  };
  const module = { exports: {} };
  const requireModule = (id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    throw new Error(`Missing mock: ${id}`);
  };
  // El envío programado (20 s) no corre en la prueba: se manda a mano con flushEvents.
  const noTimer = () => 0;
  new Function('require', 'module', 'exports', '__DEV__', 'setTimeout', source)(requireModule, module, module.exports, dev, noTimer);
  return { api: module.exports, values, calls, listeners, flagContext };
}

const queued = (values) => JSON.parse(values.get('@patio_event_queue') ?? '[]');

test('geohash matches the published reference; the zone is a colonia (6), never the exact point', () => {
  const { api } = load();
  assert.equal(api.geohash(57.64911, 10.40744, 11), 'u4pruydqqvj');
  assert.equal(api.geohash(57.64911, 10.40744), 'u4pru');
  assert.match(api.geohash(19.4326, -99.1332), /^[0-9b-hjkmnp-z]{5}$/);
});

test('development builds never queue or send events', async () => {
  const f = load({ dev: true });
  f.api.track('search', { q: 'mole' });
  await f.api.flushEvents();
  f.api.startAnalytics();
  assert.equal(f.calls.length, 0);
  assert.equal(f.values.has('@patio_event_queue'), false);
  assert.equal(f.listeners.length, 0);
});

test('events go in batches of 50 with role, rounded zone, platform and version; props are trimmed', async () => {
  const f = load();
  f.api.setAnalyticsRole('comensal');
  f.api.setAnalyticsZone({ latitude: 19.4326, longitude: -99.1332 });
  for (let i = 0; i < 120; i++) f.api.track('open_place', { negocio_id: 'b992e8c0-290e-4e17-a65f-bfd89d6e849c', from: 'map' });
  f.api.track('search', { q: 'a'.repeat(200), results: 3, dish: true, extra: undefined });
  await f.api.flushEvents();

  assert.deepEqual(f.calls.map((call) => call.args.p_events.length), [50, 50, 21]);
  assert.ok(f.calls.every((call) => call.name === 'track_events'));
  const install = f.calls[0].args.p_install;
  assert.match(install, UUID);
  assert.ok(f.calls.every((call) => call.args.p_install === install), 'one install id for every batch');

  const first = f.calls[0].args.p_events[0];
  assert.equal(first.role, 'comensal');
  assert.equal(first.zone, f.api.geohash(19.4326, -99.1332, 6));
  assert.equal(first.zone.length, 6);
  assert.deepEqual(f.flagContext, [{ role: 'comensal' }, { zone: first.zone }], 'the same role and zone decide the flags');
  assert.equal(first.platform, 'ios');
  assert.equal(first.app_version, '1.4.0');
  assert.equal(first.negocio_id, 'b992e8c0-290e-4e17-a65f-bfd89d6e849c');
  assert.deepEqual(first.props, { from: 'map' }, 'negocio_id travels apart from props');
  assert.ok(!Number.isNaN(Date.parse(first.at)));

  const search = f.calls[2].args.p_events.at(-1);
  assert.equal(search.props.q.length, 120);
  assert.equal(search.props.results, 3);
  assert.equal(search.props.dish, true);
  assert.equal('extra' in search.props, false);
  await new Promise(setImmediate);
  assert.deepEqual(queued(f.values), [], 'nothing pending after a full send');

  f.api.track('app_open');
  await f.api.flushEvents();
  assert.equal(f.calls.at(-1).args.p_install, install, 'the install id is kept between sends');
});

test('without network events stay queued and go out on the next send', async () => {
  let offline = true;
  const f = load({ rpc: () => (offline ? { data: null, error: { message: 'offline' } } : { data: 3, error: null }) });
  f.api.track('follow_place', { negocio_id: 'b992e8c0-290e-4e17-a65f-bfd89d6e849c' });
  f.api.track('like_dish', { negocio_id: 'b992e8c0-290e-4e17-a65f-bfd89d6e849c' });
  f.api.track('app_open');
  await f.api.flushEvents();
  await new Promise(setImmediate);
  assert.equal(f.calls.length, 1);
  assert.equal(queued(f.values).length, 3);

  offline = false;
  await f.api.flushEvents();
  assert.equal(f.calls.length, 2);
  assert.deepEqual(f.calls[1].args.p_events.map((event) => event.name), ['follow_place', 'like_dish', 'app_open']);
  await new Promise(setImmediate);
  assert.deepEqual(queued(f.values), []);
});

test('a thrown network error never reaches the caller and keeps the events', async () => {
  const f = load({ rpc: () => { throw new Error('Network request failed'); } });
  f.api.track('search', { q: 'pozole' });
  await assert.doesNotReject(f.api.flushEvents());
  await new Promise(setImmediate);
  assert.equal(queued(f.values).length, 1);
});

test('pending events survive closing the app and the queue keeps only the newest 500', async () => {
  const values = new Map();
  const before = load({ values });
  for (let i = 0; i < 600; i++) before.api.track('open_place', { i });
  await new Promise(setImmediate);
  assert.equal(queued(values).length, 500);

  const after = load({ values });
  await after.api.flushEvents();
  const sent = after.calls.flatMap((call) => call.args.p_events);
  assert.equal(sent.length, 500);
  assert.equal(sent[0].props.i, 100, 'the oldest 100 were dropped');
  assert.equal(sent.at(-1).props.i, 599);
});

test('going to the background sends what is pending', async () => {
  const f = load();
  f.api.startAnalytics();
  f.api.startAnalytics();
  assert.equal(f.listeners.length, 1, 'started once');
  f.api.track('notification_open', { type: 'menu' });
  f.listeners[0]('active');
  await new Promise(setImmediate);
  assert.equal(f.calls.length, 0);
  f.listeners[0]('background');
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  assert.equal(f.calls.length, 1);
});

const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261202110000_eventos_de_uso.sql'), 'utf8')
  .replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();

test('the event table is closed to the app: only the RPC writes and nobody reads it', () => {
  assert.match(sql, /alter table public\.app_events enable row level security/);
  assert.match(sql, /revoke all on public\.app_events from public, anon, authenticated/);
  assert.match(sql, /revoke all on public\.app_event_names from public, anon, authenticated/);
  assert.doesNotMatch(sql, /create policy/);
});

test('the event RPC takes the person from the session, caps batches and ignores unknown names', () => {
  assert.match(sql, /security definer set search_path = ''/);
  assert.match(sql, /caller uuid := auth\.uid\(\)/);
  assert.match(sql, /from auth\.users u where u\.id = caller and not coalesce\(u\.is_anonymous, false\)/);
  assert.doesNotMatch(sql, /ev ->> 'user_id'/, 'the phone never says who the person is');
  assert.match(sql, /jsonb_array_length\(p_events\) > 50 then return 0/);
  assert.match(sql, /interval '1 day'\) > 2000 then return 0/);
  assert.match(sql, /from public\.app_event_names n where n\.name = ev ->> 'name'\) then continue/);
  assert.match(sql, /zone ~ '\^\[0-9b-hjkmnp-z\]\{5\}\$'/);
  assert.match(sql, /grant execute on function public\.track_events\(uuid, jsonb\) to anon, authenticated, service_role/);
});

test('every event name the app sends is accepted by the server', () => {
  const app = fs.readFileSync(path.join(root, 'lib/analytics.ts'), 'utf8');
  const union = app.slice(app.indexOf('export type EventName'), app.indexOf(';', app.indexOf('export type EventName')));
  const names = [...union.matchAll(/'([a-z_]+)'/g)].map((match) => match[1]);
  assert.ok(names.length >= 19);
  // Los nombres que llegaron después viven en su propia migración.
  const all = fs.readdirSync(path.join(root, 'supabase/migrations')).filter((file) => file >= '20261202110000')
    .map((file) => fs.readFileSync(path.join(root, 'supabase/migrations', file), 'utf8')).join('\n');
  for (const name of names) assert.match(all, new RegExp(`\\('${name}', '`), `${name} missing from app_event_names`);
});

test('events recorded while a batch is on its way are sent once, right after it', async () => {
  let release;
  const f = load({ rpc: (n) => (n === 1 ? new Promise((resolve) => { release = () => resolve({ data: 1, error: null }); }) : { data: 1, error: null }) });
  f.api.track('search', { q: 'mole' });
  const sending = f.api.flushEvents();
  await new Promise(setImmediate);
  f.api.track('open_place', { from: 'search' });
  release();
  await sending;
  await new Promise(setImmediate);
  assert.deepEqual(f.calls.map((call) => call.args.p_events.map((event) => event.name)), [['search'], ['open_place']]);
  assert.deepEqual(queued(f.values), []);
});

test('the server accepts the zone the app sends (a colonia, geohash of 6)', () => {
  const app = fs.readFileSync(path.join(root, 'lib/analytics.ts'), 'utf8');
  assert.match(app, /export const ZONE_PRECISION = 6;/);
  const zone = fs.readFileSync(path.join(root, 'supabase/migrations/20261203110000_zona_de_colonia.sql'), 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();
  assert.match(zone, /drop constraint if exists app_events_zone_check/);
  assert.match(zone, /zone ~ '\^\[0-9b-hjkmnp-z\]\{5,6\}\$'/);
});
