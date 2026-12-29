/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// Crecimiento (16 dic 2026; migración 20261216100000, docs/CRECIMIENTO_2026-12-16.md):
// funciones por grupos, invitaciones con código, calificar Patio en la tienda, entrar con
// Apple o Google y los correos. Corre el código real con la red, el disco y lo nativo
// simulados; lo que hace la base se ensaya en Supabase.

const root = path.resolve(__dirname, '../..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const flat = (sql) => sql.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();
const migrationSource = read('supabase/migrations/20261216100000_crecimiento.sql');
const migration = flat(migrationSource);

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) { values.set(key, String(value)); },
    async removeItem(key) { values.delete(key); },
  };
}

// Un módulo de lib/ con lo de afuera simulado, como en menu-flows.test.cjs. Un módulo nativo
// sin simular falla al pedirse, igual que en un build que todavía no lo trae.
function loader(mocks) {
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
    new Function('require', 'module', 'exports', '__DEV__', source)(requireModule, module, module.exports, false);
    return module.exports;
  }
  return load;
}

// ── Funciones por grupos (lib/flags.ts) ──────────────────────────────────────

const USER = { id: 'a992e8c0-290e-4e17-a65f-bfd89d6e849c', is_anonymous: false };

function loadFlags({ storage = memoryStorage(), session = null, rpc } = {}) {
  const supabase = {
    auth: { getSession: async () => ({ data: { session } }) },
    rpc: async (name, args) => (rpc ? rpc(name, args) : { data: [], error: null }),
  };
  const load = loader({
    react: { useEffect() {}, useState() {} },
    '@react-native-async-storage/async-storage': storage,
    '@/lib/supabase': { supabase },
  });
  return { flags: load('lib/flags.ts'), storage };
}

test('flags: each person falls in the same group on the phone and in the database', () => {
  const { flags } = loadFlags();
  // Lo que dio public.patio_bucket en producción el 16 dic 2026.
  const production = {
    'invitaciones:00000000-0000-0000-0000-000000000001': 58,
    'entrar_apple:a992e8c0-290e-4e17-a65f-bfd89d6e849c': 64,
    'calificar_app:9f1b2c3d-4e5f-4a6b-8c7d-0e1f2a3b4c5d': 6,
    'sugerencias_personas:install-7f3a': 55,
  };
  for (const [text, bucket] of Object.entries(production)) assert.equal(flags.flagBucket(text), bucket, text);
  // El mismo FNV-1a de 32 bits en la base.
  assert.match(migration, /create or replace function public\.patio_bucket\(p_text text\)/);
  assert.match(migration, /h bigint := 2166136261;/);
  assert.match(migration, /h := \(h \* 16777619\) % 4294967296;/);
  assert.match(migration, /return \(h % 100\)::integer;/);
});

test('flags: testers first, then role, zone and percent; without an id only 0 or 100 decide', () => {
  const { flags } = loadFlags();
  const rule = (extra) => ({ key: 'invitaciones', enabled: true, percent: 100, roles: [], zones: [], tester: false, ...extra });
  const id = '00000000-0000-0000-0000-000000000001'; // grupo 58
  assert.equal(flags.flagOn(undefined, true, { id }), true, 'without a rule, its default');
  assert.equal(flags.flagOn(undefined, false, { id }), false);
  assert.equal(flags.flagOn(rule({ enabled: false, tester: true }), false, { id }), true, 'a tester sees it before anyone');
  assert.equal(flags.flagOn(rule({ enabled: false }), true, { id }), false);
  assert.equal(flags.flagOn(rule({ roles: ['negocio'] }), false, { id, role: 'comensal' }), false);
  assert.equal(flags.flagOn(rule({ roles: ['negocio'] }), false, { id }), false, 'no role yet: outside the group');
  assert.equal(flags.flagOn(rule({ roles: ['negocio'] }), false, { id, role: 'negocio' }), true);
  assert.equal(flags.flagOn(rule({ zones: ['9g3w'] }), false, { id, zone: '9g3qrv' }), false);
  assert.equal(flags.flagOn(rule({ zones: ['9g3w', '9g3q'] }), false, { id, zone: '9g3qrv' }), true, 'a zone is a geohash prefix');
  assert.equal(flags.flagOn(rule({ zones: ['9g3q'] }), false, { id }), false);
  assert.equal(flags.flagOn(rule({ percent: 59 }), false, { id }), true, 'group 58 is inside 59 %');
  assert.equal(flags.flagOn(rule({ percent: 58 }), false, { id }), false);
  assert.equal(flags.flagOn(rule({ percent: 0 }), true, { id }), false);
  assert.equal(flags.flagOn(rule({ percent: 50 }), true, { id: null }), false, 'without an id, outside a partial rollout');
  assert.equal(flags.flagOn(rule({ percent: 100 }), false, { id: null }), true);
});

test('flags: the server rules replace the defaults, survive without network and skip junk', async () => {
  const online = loadFlags({
    session: { user: USER },
    rpc: (name) => {
      assert.equal(name, 'feature_flags_for_me');
      return { data: [
        { key: 'entrar_apple', enabled: true, percent: 100, roles: [], zones: [], tester: false },
        { key: 'invitaciones', enabled: false },
        { key: 7 }, null, 'nada',
      ], error: null };
    },
  });
  assert.equal(online.flags.isFlagOn('entrar_apple'), false, 'off until the server says so');
  assert.equal(online.flags.isFlagOn('entrar_google'), false);
  await online.flags.refreshFlags();
  assert.equal(online.flags.isFlagOn('entrar_apple'), true);
  assert.equal(online.flags.isFlagOn('invitaciones'), false);
  assert.equal(online.flags.isFlagOn('calificar_app'), true, 'a flag the server did not send keeps its default');
  const cached = online.storage.values.get('@patio_flags');
  assert.deepEqual(JSON.parse(cached).map((rule) => rule.key), ['entrar_apple', 'invitaciones']);

  const offline = loadFlags({ storage: memoryStorage({ '@patio_flags': cached }), rpc: () => ({ data: null, error: new Error('offline') }) });
  await offline.flags.refreshFlags();
  assert.equal(offline.flags.isFlagOn('entrar_apple'), true, 'without network, the last rules that arrived');
  assert.equal(offline.flags.isFlagOn('invitaciones'), false);
});

test('flags: a rollout by role or zone follows what the app sets', async () => {
  const { flags } = loadFlags({
    session: { user: USER },
    rpc: () => ({ data: [
      { key: 'invitaciones', enabled: true, percent: 100, roles: ['negocio'], zones: [], tester: false },
      { key: 'sugerencias_personas', enabled: true, percent: 100, roles: [], zones: ['9g3w'], tester: false },
    ], error: null }),
  });
  await flags.refreshFlags();
  assert.equal(flags.isFlagOn('invitaciones'), false);
  flags.setFlagContext({ role: 'negocio' });
  assert.equal(flags.isFlagOn('invitaciones'), true);
  assert.equal(flags.isFlagOn('sugerencias_personas'), false);
  flags.setFlagContext({ zone: '9g3w8f' });
  assert.equal(flags.isFlagOn('sugerencias_personas'), true);
  assert.equal(flags.isFlagOn('invitaciones'), true, 'setting the zone keeps the role');
  // Lo ponen el arranque, el cambio de modo y el mapa, por los mismos dos ajustes del registro.
  const analytics = read('lib/analytics.ts');
  assert.match(analytics, /role = next;\s*setFlagContext\(\{ role: next \}\);/);
  assert.match(analytics, /ZONE_PRECISION\) : undefined;\s*setFlagContext\(\{ zone \}\);/);
});

// ── Invitaciones (lib/invites.ts) ────────────────────────────────────────────

function loadInvites({ rpc, storage = memoryStorage() } = {}) {
  const state = { session: { user: USER }, business: '', me: null };
  const tracked = [];
  const rpcCalls = [];
  const shared = [];
  const supabase = {
    auth: { getSession: async () => ({ data: { session: state.session } }) },
    rpc: async (name, args) => { rpcCalls.push([name, args]); return rpc ? rpc(name, args) : { data: null, error: null }; },
  };
  const load = loader({
    '@react-native-async-storage/async-storage': storage,
    'react-native': { Share: { sharedAction: 'sharedAction', share: async (content) => { shared.push(content.message); return { action: 'sharedAction' }; } } },
    '@/lib/analytics': { track: (name, props) => tracked.push([name, props]) },
    '@/lib/menu-store': { getFonditaName: () => state.business },
    '@/lib/my-public-name': { peekMyPublicName: () => null, loadMyPublicName: async () => state.me },
    '@/lib/supabase': { supabase },
  });
  return { invites: load('lib/invites.ts'), state, tracked, rpcCalls, storage, shared };
}

test('invites: a code is read from what people paste or dictate, never with look-alike letters', () => {
  const { invites } = loadInvites();
  assert.equal(invites.normalizeInviteCode('abc 234'), 'ABC234');
  assert.equal(invites.normalizeInviteCode('  k7m2qx '), 'K7M2QX');
  assert.equal(invites.normalizeInviteCode('ABC-234'), 'ABC234');
  assert.equal(invites.normalizeInviteCode('patio://invita/k7m2qx?para=negocio'), 'K7M2QX');
  for (const bad of ['', null, undefined, 'ABC23', 'ABC2345', 'AB0234', 'ABO234', 'AB1234', 'ABI234', 'patio://invita/']) {
    assert.equal(invites.normalizeInviteCode(bad), null, String(bad));
  }
  // Todo código que crea la base es uno que la app acepta, y al revés.
  const alphabet = /alphabet constant text := '([A-Z0-9]+)';/.exec(migrationSource)?.[1];
  assert.equal(alphabet, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    assert.equal(invites.normalizeInviteCode(letter.repeat(6)) !== null, alphabet.includes(letter), letter);
  }
});

test('invites: each message says who gains what, with both stores and where the code goes', () => {
  const { invites } = loadInvites();
  assert.equal(invites.INVITE_STEP, 'Al abrir Patio, toca «Tengo un código».');
  for (const kind of ['negocio', 'fonda', 'amigos']) {
    const message = invites.inviteMessage(kind, 'K7M2QX');
    assert.match(message, /K7M2QX/, kind);
    assert.ok(message.includes(`iPhone: ${invites.APP_STORE_URL}\nAndroid: ${invites.PLAY_STORE_URL}`), kind);
    assert.ok(message.endsWith(invites.INVITE_STEP), `${kind}: without a name, it ends where the code goes`);
    // WhatsApp solo abre enlaces https: un patio:// se vería sin poder tocarse.
    assert.doesNotMatch(message, /patio:\/\//, kind);
  }
  // Donde dice el mensaje: en la bienvenida, al abrir Patio, y en Ajustes, con el mismo nombre.
  assert.match(read('components/invite-settings.tsx'), /title="Tengo un código"/);
  assert.match(read('app/entrada.tsx'), /<TextButton label="Tengo un código" onDark onPress=\{handleCode\}/);
  assert.match(read('app/entrada.tsx'), /const handleCode = \(\) => \{ router\.push\('\/codigo'\); \};/);
  // «Invita al negocio de al lado» solo lo ve el dueño principal: los dos ganan de verdad.
  assert.match(invites.inviteMessage('negocio', 'K7M2QX'), /los dos ganamos un mes de Patio Pro/);
  // El comensal que invita a su fonda no gana Pro: solo la fonda.
  assert.match(invites.inviteMessage('fonda', 'K7M2QX'), /ganas un mes de Patio Pro/);
  assert.doesNotMatch(invites.inviteMessage('fonda', 'K7M2QX'), /los dos/);
  assert.doesNotMatch(invites.inviteMessage('amigos', 'K7M2QX'), /Pro/);
  // Jev: a un negocio, el largo firmado (confía 53 % contra 19 %); a los amigos, el corto y sin
  // firma, que mandarían tal cual (47 % contra 22 %): WhatsApp ya dice quién lo manda.
  assert.ok(invites.inviteMessage('fonda', 'K7M2QX', ' Ana R. ').endsWith(`${invites.INVITE_STEP}\n\n— Ana R.`));
  assert.ok(invites.inviteMessage('negocio', 'K7M2QX', 'Fonda Doña Rosa').endsWith('\n\n— Fonda Doña Rosa'));
  assert.ok(invites.inviteMessage('amigos', 'K7M2QX', 'Ana R.').endsWith(invites.INVITE_STEP), 'friends: never signed');
  assert.ok(invites.inviteMessage('fonda', 'K7M2QX', '  ').endsWith(invites.INVITE_STEP), 'an empty name is no signature');
  assert.ok(invites.inviteMessage('amigos', 'K7M2QX').length < invites.inviteMessage('fonda', 'K7M2QX').length);
  // Donde sí se abre (Notas, la cámara, Safari), el enlace llega con el código escrito.
  assert.equal(invites.normalizeInviteCode('patio://invita/K7M2QX?para=negocio'), 'K7M2QX');
  assert.equal(invites.normalizeInviteCode('patio://invita/K7M2QX'), 'K7M2QX');
  assert.equal(JSON.parse(read('app.json')).expo.scheme, 'patio', 'the link opens Patio');
  assert.match(read('components/invite-settings.tsx'), /signedIn && canInvite && business &&/);
  assert.match(read('app/perfil.tsx'), /<InviteSettings role="fondero" canInvite=\{settings\.principal\} state=\{settings\} \/>/);
});

test('invites: the business signs with its name, a person with their public name, friends with none', async () => {
  const f = loadInvites({ rpc: (name) => (name === 'my_referral_code' ? { data: 'k7m2qx', error: null } : { data: null, error: null }) });
  f.state.business = 'Fonda Doña Rosa';
  f.state.me = { id: USER.id, name: 'Ana R.' };
  for (const kind of ['negocio', 'fonda', 'amigos']) assert.equal(await f.invites.shareInvite(kind), true, kind);
  assert.ok(f.shared[0].endsWith('— Fonda Doña Rosa'));
  assert.ok(f.shared[1].endsWith('— Ana R.'));
  assert.ok(f.shared[2].endsWith(f.invites.INVITE_STEP));
  assert.deepEqual(f.tracked, [['invite_shared', { kind: 'negocio' }], ['invite_shared', { kind: 'fonda' }], ['invite_shared', { kind: 'amigos' }]]);
  // Sin nombre todavía, sin firma: nunca «— undefined».
  f.state.business = '';
  f.state.me = null;
  await f.invites.shareInvite('negocio');
  await f.invites.shareInvite('fonda');
  assert.ok(f.shared.slice(3).every((message) => message.endsWith(f.invites.INVITE_STEP)));
  // El negocio invita al de al lado (Jev: se entiende más que «otro negocio», 36 % contra 29 %).
  assert.match(read('components/invite-settings.tsx'), /title="Invita al negocio de al lado"/);
  assert.doesNotMatch(read('components/invite-settings.tsx'), /title="Invita a otro negocio"/);
});

test('invites: the settings line says what already happened, or what the invitation gives', () => {
  const { invites } = loadInvites();
  assert.equal(invites.referralLine('negocio', { invited: 2, qualified: 1, rewardDays: 30 }), 'Llevas 30 días de Pro por invitar');
  assert.equal(invites.referralLine('amigos', { invited: 1, qualified: 0, rewardDays: 0 }), 'Una persona llegó con tu código');
  assert.equal(invites.referralLine('amigos', { invited: 3, qualified: 0, rewardDays: 0 }), '3 personas llegaron con tu código');
  assert.equal(invites.referralLine('negocio', null), 'Un mes de Pro para los dos cuando publique tres días');
  assert.equal(invites.referralLine('fonda', null), 'Para ver su menú del día en Patio');
  assert.equal(invites.referralLine('amigos', { invited: 0, qualified: 0, rewardDays: 0 }), 'Para ver los lugares que recomiendan');
});

test('invites: using a code needs an account, and each answer of the server reaches the person', async () => {
  let answer = { data: 'ok', error: null };
  const f = loadInvites({ rpc: () => answer });
  assert.equal(await f.invites.claimInviteCode('AB0234'), 'invalid');
  assert.equal(f.rpcCalls.length, 0, 'a code that cannot exist never reaches the server');

  f.state.session = null;
  assert.equal(await f.invites.claimInviteCode('K7M2QX'), 'sign_in');
  f.state.session = { user: { ...USER, is_anonymous: true } };
  assert.equal(await f.invites.claimInviteCode('K7M2QX'), 'sign_in');
  assert.equal(f.rpcCalls.length, 0);

  f.state.session = { user: USER };
  for (const result of ['ok', 'own', 'already', 'too_late', 'invalid']) {
    answer = { data: result, error: null };
    assert.equal(await f.invites.claimInviteCode('k7m2qx'), result);
  }
  answer = { data: 'algo nuevo', error: null };
  assert.equal(await f.invites.claimInviteCode('K7M2QX'), 'invalid');
  answer = { data: null, error: new Error('offline') };
  assert.equal(await f.invites.claimInviteCode('K7M2QX'), 'offline');
  assert.deepEqual(f.rpcCalls[0], ['claim_referral', { p_code: 'K7M2QX' }]);
  assert.deepEqual(f.tracked.map(([, props]) => props.result), ['ok', 'own', 'already', 'too_late', 'invalid', 'invalid']);

  // Cada respuesta que ve la persona tiene su frase.
  for (const result of ['invalid', 'own', 'already', 'too_late', 'offline']) assert.ok(f.invites.CLAIM_MESSAGES[result], result);
  // Las mismas respuestas en la base: un código por cuenta, en sus primeros 30 días, nunca el tuyo
  // y nunca de alguien bloqueado.
  assert.match(migration, /if inviter = me then return 'own'; end if;/);
  assert.match(migration, /if exists \(select 1 from public\.referrals r where r\.invitee_id = me\) then return 'already'; end if;/);
  assert.match(migration, /if joined < now\(\) - interval '30 days' then return 'too_late'; end if;/);
  assert.match(migration, /if public\.is_blocked_by\(inviter, me\) or public\.is_blocked_by\(me, inviter\) then return 'invalid'; end if;/);
});

test('invites: a link that arrives before the account waits for it and is used once', async () => {
  const f = loadInvites({ rpc: () => ({ data: 'ok', error: null }) });
  await f.invites.rememberInviteCode('K7M2QX');
  f.state.session = null;
  assert.equal(await f.invites.claimPendingInvite(), 'sign_in');
  assert.equal(f.storage.values.get('@patio_invite_code'), 'K7M2QX', 'kept until there is an account');
  f.state.session = { user: USER };
  assert.equal(await f.invites.claimPendingInvite(), 'ok');
  assert.equal(f.storage.values.has('@patio_invite_code'), false);
  assert.equal(await f.invites.claimPendingInvite(), null);
  assert.equal(f.rpcCalls.length, 1);
});

test('invites: the reward is a month for the invited business, and for its inviter only as principal owner', () => {
  assert.match(migration, /if days_published < 3 then return new; end if;/);
  assert.match(migration, /select count\(distinct pe\.menu_date\) into days_published/);
  assert.match(migration, /insert into public\.referral_rewards \(referral_id, user_id\) values \(referral_row\.id, owner\)/);
  assert.match(migration, /if exists \(select 1 from public\.marcas m where m\.propietario_principal = referral_row\.inviter_id\) then/);
  assert.match(migration, /w\.user_id = referral_row\.inviter_id and w\.created_at > now\(\) - interval '365 days'; if inviter_rewards < 12 then/);
});

test('invites: the link and «Tengo un código» are real screens', () => {
  const layout = read('app/_layout.tsx');
  // «Tengo un código» tiene «‹»: se declara con las que entran desde la derecha (`PUSHED`).
  const pushed = layout.slice(layout.indexOf('const PUSHED = ['), layout.indexOf('] as const;'));
  for (const name of ['personas', 'codigo', 'invita/[code]']) assert.ok(layout.includes(`<Stack.Screen name="${name}"`) || pushed.includes(`'${name}'`), name);
  assert.match(read('app/invita/[code].tsx'), /export \{ default \} from '\.\.\/codigo';/);
  assert.ok(fs.existsSync(path.join(root, 'app/personas.tsx')));
  // Sin cuenta, el código se guarda y se regresa a donde estabas: nadie tiene que entrar ahí.
  const codigo = read('app/codigo.tsx');
  assert.match(codigo, /if \(result === 'sign_in'\) \{\s*await rememberInviteCode\(code\);\s*Alert\.alert\(noWidow\('Guardamos tu código'\), noWidow\('Se usa solo en cuanto entres a tu cuenta\.'\), \[\{ text: 'Entendido', onPress: close \}\]\);/);
  assert.doesNotMatch(codigo, /fondero-acceso|comunidad-acceso/);
});

// ── Calificar Patio en la tienda (lib/store-review.ts) ───────────────────────

function loadStoreReview({ os = 'ios', flag = true, available = true, installed = true, storage = memoryStorage() } = {}) {
  const calls = [];
  const state = { flag };
  const mocks = {
    '@react-native-async-storage/async-storage': storage,
    'react-native': { Platform: { OS: os } },
    '@/lib/analytics': { track: (name, props) => calls.push(['track', name, props]) },
    '@/lib/flags': { isFlagOn: (key) => { assert.equal(key, 'calificar_app'); return state.flag; } },
  };
  if (installed) mocks['expo-store-review'] = { isAvailableAsync: async () => available, requestReview: async () => { calls.push(['request']); } };
  return { review: loader(mocks)('lib/store-review.ts'), calls, state, storage };
}
const asked = (calls) => calls.filter(([kind]) => kind === 'request').length;

test('store review: from the second review, it asks once, right after a happy one (4 or 5 stars)', async () => {
  const f = loadStoreReview();
  await f.review.afterReviewPublished(5);
  assert.equal(asked(f.calls), 0, 'the first review already offers «Tus visitas»');
  await f.review.afterReviewPublished(2);
  assert.equal(asked(f.calls), 0, 'never right after a bad visit');
  await f.review.afterReviewPublished(4);
  assert.equal(asked(f.calls), 1);
  await f.review.afterReviewPublished(5);
  assert.equal(asked(f.calls), 1, 'once');
  assert.deepEqual(f.calls.filter(([kind]) => kind === 'track'), [['track', 'review_prompt', { moment: 'resenas' }]]);
});

test('store review: the third distinct menu day asks once, and the same day counts once', async () => {
  const f = loadStoreReview();
  for (const day of ['2026-12-14', '2026-12-14', '2026-12-15']) await f.review.afterMenuPublished(day);
  assert.equal(asked(f.calls), 0);
  await f.review.afterMenuPublished('2026-12-16');
  assert.equal(asked(f.calls), 1);
  await f.review.afterMenuPublished('2026-12-17');
  assert.equal(asked(f.calls), 1);
});

test('store review: two weeks at least between one time and the next, like Apple asks', async () => {
  const days = (count) => new Date(Date.now() - count * 86_400_000).toISOString();
  const seeded = (last) => memoryStorage({ '@patio_store_review': JSON.stringify({ resenas: 3, menus: ['2026-12-14', '2026-12-15'], asked: ['menus'], last }) });
  const soon = loadStoreReview({ storage: seeded(days(3)) });
  await soon.review.afterReviewPublished(5);
  assert.equal(asked(soon.calls), 0, 'asked three days ago: it waits');
  assert.deepEqual(JSON.parse(soon.storage.values.get('@patio_store_review')).asked, ['menus'], 'not spent: the next happy review can ask');
  const later = loadStoreReview({ storage: seeded(days(15)) });
  await later.review.afterReviewPublished(5);
  assert.equal(asked(later.calls), 1);
  const saved = JSON.parse(later.storage.values.get('@patio_store_review'));
  assert.deepEqual(saved.asked, ['menus', 'resenas']);
  assert.ok(Date.now() - Date.parse(saved.last) < 60_000, 'the time of this one is kept');
  // Lo mismo del otro lado: el menú espera si la reseña preguntó hace poco.
  const menus = loadStoreReview({ storage: memoryStorage({ '@patio_store_review': JSON.stringify({ resenas: 2, menus: ['2026-12-14', '2026-12-15'], asked: ['resenas'], last: days(1) }) }) });
  await menus.review.afterMenuPublished('2026-12-16');
  assert.equal(asked(menus.calls), 0);
});

test('store review: with the flag off, without the store sheet, on the web or on an old build it never asks', async () => {
  const off = loadStoreReview({ flag: false });
  await off.review.afterReviewPublished(5);
  await off.review.afterReviewPublished(5);
  assert.equal(asked(off.calls), 0);
  off.state.flag = true;
  await off.review.afterReviewPublished(5);
  assert.equal(asked(off.calls), 1, 'never marked as asked while the flag was off');

  const unavailable = loadStoreReview({ available: false });
  await unavailable.review.afterReviewPublished(5);
  await unavailable.review.afterReviewPublished(5);
  assert.equal(asked(unavailable.calls), 0);
  assert.deepEqual(JSON.parse(unavailable.storage.values.get('@patio_store_review')).asked, []);

  for (const options of [{ os: 'web' }, { installed: false }]) {
    const f = loadStoreReview(options);
    await f.review.afterReviewPublished(5);
    await f.review.afterReviewPublished(5);
    assert.equal(asked(f.calls), 0, JSON.stringify(options));
  }
  // Solo la hoja del sistema: ninguna pregunta propia antes («¿te gusta Patio?»), como pide Google.
  const source = read('lib/store-review.ts');
  assert.doesNotMatch(source, /\bAlert\b|\bModal\b/);
  assert.match(read('app/resena/[id].tsx'), /void afterReviewPublished\(stars\)/);
});

// ── Entrar con Apple o Google (lib/social-sign-in.ts) ────────────────────────

function loadSignIn({ os = 'ios', apple, browserResult = { type: 'cancel' } } = {}) {
  const calls = [];
  const session = { user: { id: USER.id, email: 'ana@correo.com' } };
  const mocks = {
    'expo-web-browser': { openAuthSessionAsync: async (url, redirect) => { calls.push(['browser', url, redirect]); return browserResult; } },
    'react-native': { Platform: { OS: os } },
    '@/lib/account-storage': { withLocalAccountTransition: async (operation) => operation(async (id) => { calls.push(['activate', id]); }) },
    '@/lib/analytics': { track: (name, props) => calls.push(['track', name, props]) },
    '@/lib/auth': { LOGIN_CALLBACK_URL: 'patio://login-callback' },
    '@/lib/auth-callback': { resolveLoginSession: async (url) => { calls.push(['resolve', url]); return session; } },
    '@/lib/last-sign-in': { rememberSignIn: async (method, email) => { calls.push(['remember', method, email]); } },
    '@/lib/supabase': { supabase: { auth: {
      signInWithIdToken: async (args) => { calls.push(['idToken', args]); return { data: { session }, error: null }; },
      updateUser: async (args) => { calls.push(['updateUser', args]); return { data: {}, error: null }; },
      signInWithOAuth: async (args) => { calls.push(['oauth', args]); return { data: { url: 'https://auth.example/google' }, error: null }; },
    } } },
  };
  if (apple) mocks['expo-apple-authentication'] = apple;
  return { signIn: loader(mocks)('lib/social-sign-in.ts'), calls, session };
}

function appleModule(result) {
  return {
    AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
    isAvailableAsync: async () => true,
    signInAsync: async () => { if (result instanceof Error || result?.code) throw result; return result; },
  };
}

test('sign in with Apple: only on an iPhone whose build brings it', async () => {
  const android = loadSignIn({ os: 'android', apple: appleModule({}) });
  assert.equal(await android.signIn.appleSignInAvailable(), false);
  await assert.rejects(android.signIn.signInWithApple(), /no está disponible en este teléfono/);
  assert.equal(await loadSignIn().signIn.appleSignInAvailable(), false, 'an old build without the module');
  assert.equal(await loadSignIn({ apple: appleModule({}) }).signIn.appleSignInAvailable(), true);
});

test('sign in with Apple: closing the sheet is not an error, and the name is kept the first time', async () => {
  const cancelled = loadSignIn({ apple: appleModule({ code: 'ERR_REQUEST_CANCELED' }) });
  await assert.rejects(cancelled.signIn.signInWithApple(), (error) => error instanceof cancelled.signIn.SignInCancelled);
  const failed = loadSignIn({ apple: appleModule(new Error('boom')) });
  await assert.rejects(failed.signIn.signInWithApple(), /No pudimos entrar con Apple/);
  const noToken = loadSignIn({ apple: appleModule({ identityToken: null }) });
  await assert.rejects(noToken.signIn.signInWithApple(), /No pudimos entrar con Apple/);

  const first = loadSignIn({ apple: appleModule({ identityToken: 'apple-token', fullName: { givenName: ' Alejandra ', familyName: 'Ruiz' } }) });
  assert.equal(await first.signIn.signInWithApple(), first.session);
  assert.deepEqual(first.calls, [
    ['idToken', { provider: 'apple', token: 'apple-token' }],
    ['updateUser', { data: { given_name: 'Alejandra', family_name: 'Ruiz', full_name: 'Alejandra Ruiz' } }],
    ['activate', USER.id],
    ['track', 'sign_in', { method: 'apple' }],
    ['remember', 'apple', 'ana@correo.com'],
  ]);
  // Las siguientes veces Apple ya no manda el nombre: no se borra el que hay.
  const later = loadSignIn({ apple: appleModule({ identityToken: 'apple-token', fullName: null }) });
  await later.signIn.signInWithApple();
  assert.ok(!later.calls.some(([kind]) => kind === 'updateUser'));
});

test('sign in with Google: the browser comes back to Patio and uses the same exchange as the email link', async () => {
  const closed = loadSignIn();
  await assert.rejects(closed.signIn.signInWithGoogle(), (error) => error instanceof closed.signIn.SignInCancelled);
  const ok = loadSignIn({ browserResult: { type: 'success', url: 'patio://login-callback?code=abc' } });
  assert.equal(await ok.signIn.signInWithGoogle(), ok.session);
  assert.deepEqual(ok.calls, [
    ['oauth', { provider: 'google', options: { redirectTo: 'patio://login-callback', skipBrowserRedirect: true } }],
    ['browser', 'https://auth.example/google', 'patio://login-callback'],
    ['resolve', 'patio://login-callback?code=abc'],
    ['track', 'sign_in', { method: 'google' }],
    ['remember', 'google', 'ana@correo.com'],
  ]);
});

// ── La última vez (lib/last-sign-in.ts) ─────────────────────────────────────

test('last sign in: the phone remembers how you came in, and skips what it cannot read', async () => {
  const storage = memoryStorage();
  const last = loader({ '@react-native-async-storage/async-storage': storage })('lib/last-sign-in.ts');
  assert.equal(await last.loadLastSignIn(), null);
  await last.rememberSignIn('google', ' Ana@Correo.com ');
  assert.deepEqual(await last.loadLastSignIn(), { method: 'google', email: 'ana@correo.com' });
  await last.rememberSignIn('apple', null);
  assert.deepEqual(await last.loadLastSignIn(), { method: 'apple', email: null });
  for (const junk of ['nada', '{"method":"facebook"}', 'null', '{"method":7}']) {
    storage.values.set(last.LAST_SIGN_IN_KEY, junk);
    assert.equal(await last.loadLastSignIn(), null, junk);
  }
  // Se borra con la cuenta, nunca al salir: sirve para volver a entrar.
  assert.match(read('lib/account-storage.ts'), /'@patio_last_sign_in',\s*\]\);/);
  assert.equal(last.LAST_SIGN_IN_KEY, '@patio_last_sign_in');
  // Lo guardan las tres formas de entrar: Apple y Google (arriba), el código y el enlace del correo.
  assert.match(read('components/email-code-form.tsx'), /track\('sign_in', \{ method: 'email' \}\);\s*await rememberSignIn\('email', email\)/);
  assert.match(read('app/login-callback.tsx'), /const method = onlyMethodOf\(session\.user\);\s*if \(method\) await rememberSignIn\(method, session\.user\.email\)/);
});

test('last sign in: it says how you came in only next to its button, and asks before another account', () => {
  const last = loader({ '@react-native-async-storage/async-storage': memoryStorage() })('lib/last-sign-in.ts');
  const both = { apple: true, google: true };
  assert.equal(last.lastSignInLine(null, both), null);
  assert.equal(last.lastSignInLine({ method: 'google', email: 'ana@gmail.com' }, both), 'La última vez entraste con Google.');
  assert.equal(last.lastSignInLine({ method: 'apple', email: 'x@privaterelay.appleid.com' }, both), 'La última vez entraste con Apple.');
  assert.equal(last.lastSignInLine({ method: 'email', email: 'ana@correo.com' }, both), 'La última vez entraste con tu correo.');
  assert.equal(last.lastSignInLine({ method: 'google', email: 'ana@gmail.com' }, { apple: true, google: false }), null, 'never a button that is not there');

  assert.equal(last.otherAccountQuestion(null, 'ana@correo.com'), null);
  assert.equal(last.otherAccountQuestion({ method: 'email', email: 'ana@correo.com' }, ' ANA@correo.com'), null, 'the same email is the same account');
  assert.equal(last.otherAccountQuestion({ method: 'google', email: 'ana@gmail.com' }, 'ana@gmail.com'), null, 'Google with the same email is the same account');
  assert.deepEqual(last.otherAccountQuestion({ method: 'email', email: 'ana@correo.com' }, 'ana.ruiz@correo.com'), {
    title: '¿Entrar con otra cuenta?', message: 'La última vez entraste con ana@correo.com. Con otro correo entras a otra cuenta.',
  });
  // Con Apple no se dice el correo: puede ser el que Apple oculta.
  assert.equal(last.otherAccountQuestion({ method: 'apple', email: 'x@privaterelay.appleid.com' }, 'ana@correo.com').message,
    'La última vez entraste con Apple. Con otro correo entras a otra cuenta.');

  assert.equal(last.onlyMethodOf({ app_metadata: { providers: ['email'] } }), 'email');
  assert.equal(last.onlyMethodOf({ app_metadata: { providers: ['google'] } }), 'google');
  assert.equal(last.onlyMethodOf({ app_metadata: { providers: ['email', 'google'] } }), null, 'with two, it does not guess');
  assert.equal(last.onlyMethodOf({ app_metadata: { providers: ['phone'] } }), null);
  assert.equal(last.onlyMethodOf(null), null);
});

test('access: both screens say one thing under the title, on the left, and the buttons say how', () => {
  const business = read('app/fondero-acceso.tsx');
  const person = read('app/comunidad-acceso.tsx');
  assert.match(business, /noWidow\('Publica tu menú del día y apareces en el mapa\.'\)/);
  assert.match(person, /noWidow\(sent \? 'Te mandamos un código y un enlace a' : `Para \$\{purpose\}\.`\)/);
  for (const [name, source] of [['negocio', business], ['comensal', person]]) {
    assert.doesNotMatch(source, /methodsPhrase|sin contraseñas|con Apple, con Google/, name);
    assert.match(source, /if \(!\(await confirmOtherAccount\(last, \w+\)\)\) return;/, `${name}: asks before another account`);
    assert.match(source, /<SocialSignIn role="(fondero|foodie)" methods=\{methods\} last=\{last\} \/>/, name);
    assert.match(source, /onResend=\{\(\) => sendCode\(email\)\}/, `${name}: sending again never asks again`);
    assert.match(source, /'Revisa spam si el correo no aparece\.'/, name);
    assert.match(source, /'Usar otro correo'/, name);
  }
  // El texto del negocio, a la izquierda (centrado en varios renglones se lee peor).
  assert.doesNotMatch(business.slice(business.indexOf('const s = StyleSheet.create')), /title: \{[^}]*textAlign: 'center'|sub: \{[^}]*textAlign: 'center'/);
});

test('sign in: on an iPhone, Google only shows together with Apple (App Store 4.8), as Google draws it', () => {
  const source = read('components/social-sign-in.tsx');
  assert.match(source, /return \{ apple, google: googleOn && \(Platform\.OS !== 'ios' \|\| apple\) \};/);
  // El tema claro de la guía de Google: blanco, filo de 1 pt #747775 y texto #1F1F1F.
  assert.match(source, /google: \{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#747775' \}/);
  assert.match(source, /color: '#1F1F1F'/);
  // Apple primero y con su botón: «Continuar con Apple», blanco sobre la foto, del alto de los demás.
  assert.match(source, /buttonType=\{Apple\.AppleAuthenticationButtonType\.CONTINUE\}/);
  assert.match(source, /buttonStyle=\{Apple\.AppleAuthenticationButtonStyle\.WHITE\}/);
  assert.ok(source.indexOf('Apple.AppleAuthenticationButton') < source.indexOf('Continuar con Google'));
});

test('sign in: the build carries Apple and the store sheet; both stay off by flag until their provider exists', () => {
  const app = JSON.parse(read('app.json')).expo;
  assert.equal(app.ios.usesAppleSignIn, true);
  assert.ok(app.plugins.some((plugin) => (Array.isArray(plugin) ? plugin[0] : plugin) === 'expo-apple-authentication'));
  const { dependencies } = JSON.parse(read('package.json'));
  assert.ok(dependencies['expo-apple-authentication'] && dependencies['expo-store-review']);
  const { flags } = loadFlags();
  assert.equal(flags.FLAG_DEFAULTS.entrar_apple, false);
  assert.equal(flags.FLAG_DEFAULTS.entrar_google, false);
});

// ── Avisos y correos (lib/community-notifications.ts) ────────────────────────

test('turning on an email saves it without asking for the phone notification permission', async () => {
  const asks = [];
  const upserts = [];
  const row = {};
  const query = {
    select() { return query; },
    eq() { return query; },
    maybeSingle: async () => ({ data: { ...row }, error: null }),
    upsert: async (payload) => { upserts.push(payload); Object.assign(row, payload); return { error: null }; },
  };
  const load = loader({
    'expo-constants': { __esModule: true, default: { expoConfig: { extra: { eas: { projectId: 'test' } } } } },
    'react-native': { Platform: { OS: 'ios' } },
    'expo-notifications': {
      getPermissionsAsync: async () => { asks.push('status'); return { granted: false, canAskAgain: true }; },
      requestPermissionsAsync: async () => { asks.push('ask'); return { granted: false, canAskAgain: true }; },
    },
    '@/lib/supabase': { supabase: { auth: { getSession: async () => ({ data: { session: { user: USER } } }) }, from: () => query } },
    '@/lib/push-device-session': { rememberPushDevice: async () => {} },
    '@/lib/session-queue': { withSessionLock: (operation) => operation() },
  });
  const notifications = load('lib/community-notifications.ts');
  const after = await notifications.updateRemoteNotificationPreferences({ emailTips: true, emailNews: false });
  assert.deepEqual(asks, []);
  assert.equal(upserts[0].email_tips, true);
  assert.equal(upserts[0].email_news, false);
  assert.equal(after.emailTips, true);
  assert.equal(after.emailNews, false);
  assert.equal(after.emailSocial, true, 'emails start on');
  await notifications.updateRemoteNotificationPreferences({ socialActivity: true });
  assert.deepEqual(asks, ['status', 'ask'], 'a phone notice does ask');
  // Encendidos al empezar en la base, con su enlace para apagarlos en cada correo.
  for (const column of ['email_news', 'email_social', 'email_tips']) {
    assert.match(migration, new RegExp(`add column if not exists ${column} boolean not null default true;`));
  }
});

// ── Correos (supabase/functions/send-lifecycle-emails y email-unsubscribe) ───

const { SECRET, ENV, WEDNESDAY, MONDAY, loadEdge, fakeDb, resend, cronRequest } = require('./email-world.cjs');

const U = {
  nuevo: '11111111-1111-4111-8111-111111111111', // negocio en su día 1, sin publicar
  callado: '22222222-2222-4222-8222-222222222222', // negocio en su día 3, con los consejos apagados
  duena: '33333333-3333-4333-8333-333333333333', // dueña principal que invitó a otro negocio
  fonda: '44444444-4444-4444-8444-444444444444', // el negocio que llegó con su código
  comensal: '55555555-5555-4555-8555-555555555555', // invitó a su fonda y a una amiga
  guero: '66666666-6666-4666-8666-666666666666', // la fonda que llegó con el código del comensal
  caro: '77777777-7777-4777-8777-777777777777', // la amiga, sin negocio y sin novedades
};
const mailOf = (id) => `${id.slice(0, 4)}@example.test`;

function growthWorld(now) {
  const ago = (hours) => new Date(Date.parse(now) - hours * 3_600_000).toISOString();
  const tables = {
    notification_preferences: [
      { user_id: U.callado, email_news: true, email_social: true, email_tips: false },
      { user_id: U.caro, email_news: false, email_social: true, email_tips: true },
    ],
    email_log: [],
    referrals: [
      { id: 'r-negocio', inviter_id: U.duena, invitee_id: U.fonda, claimed_at: ago(30) },
      { id: 'r-fonda', inviter_id: U.comensal, invitee_id: U.guero, claimed_at: ago(20) },
      { id: 'r-amiga', inviter_id: U.comensal, invitee_id: U.caro, claimed_at: ago(10) },
      { id: 'r-vieja', inviter_id: U.duena, invitee_id: U.nuevo, claimed_at: ago(24 * 5) },
    ],
    referral_rewards: [
      { id: 'w-fonda', referral_id: 'r-negocio', user_id: U.fonda, days: 30, created_at: ago(2) },
      { id: 'w-duena', referral_id: 'r-negocio', user_id: U.duena, days: 30, created_at: ago(2) },
    ],
    marcas: [{ id: 'm-duena', propietario_principal: U.duena }],
    negocios: [
      { id: 'n-fonda', owner_id: U.fonda, nombre: 'Fonda Lupita', created_at: ago(40) },
      { id: 'n-guero', owner_id: U.guero, nombre: 'Tacos El Güero', created_at: ago(22) },
    ],
    user_profiles: [{ user_id: U.caro, display_name: 'Caro Méndez' }],
    email_campaigns: [{
      key: 'novedades-dic', subject: 'Novedades de diciembre', title: 'Lo nuevo en Patio',
      body: 'Ahora puedes invitar a tu fonda.\n\nY entrar con Apple.', button_label: 'Abrir Patio', button_url: 'https://example.test', send_after: ago(1),
    }],
  };
  const rpcs = {
    cron_secret: SECRET,
    email_business_onboarding: [
      { user_id: U.nuevo, negocio_id: 'n-nuevo', negocio_name: 'Cocina Doña Mary', day: 1, published: false },
      { user_id: U.callado, negocio_id: 'n-callado', negocio_name: 'La Esquina', day: 3, published: true },
      { user_id: U.fonda, negocio_id: 'n-fonda', negocio_name: 'Fonda Lupita', day: 1, published: true },
    ],
    email_campaign_audience: ({ p_key }) => (p_key === 'novedades-dic' ? [{ user_id: U.nuevo }, { user_id: U.caro }] : []),
    email_review_activity: [{ user_id: U.caro, likes: 3, comments: 1 }, { user_id: U.comensal, likes: 0, comments: 0 }],
    email_suggestion_targets: [{ user_id: U.caro }, { user_id: U.callado }],
    people_you_may_know_for: ({ p_user }) => (p_user === U.caro ? [
      { user_id: U.duena, display_name: 'Sofía Ramírez', handle: 'sofi', avatar_url: null, reason: 'Te sigue' },
      { user_id: U.fonda, display_name: 'Lupita Hernández', handle: null, avatar_url: 'https://example.test/l.jpg', reason: 'Sofía y 2 más en común' },
    ] : []),
  };
  return fakeDb(tables, rpcs);
}

test('emails: only the cron secret starts a run', async () => {
  const world = growthWorld(WEDNESDAY);
  const handler = loadEdge('send-lifecycle-emails', { admin: world.admin });
  const response = await handler(cronRequest('not-the-secret'));
  assert.equal(response.status, 401);
  assert.deepEqual(world.rpcCalls, ['cron_secret']);
  assert.match(read('supabase/config.toml'), /\[functions\.send-lifecycle-emails\]\nverify_jwt = false/);
  assert.match(read('supabase/config.toml'), /\[functions\.email-unsubscribe\]\nverify_jwt = false/);
  assert.match(migration, /cron\.schedule\('patio-correos', '0 17 \* \* \*'/);
  assert.match(migration, /cron\.schedule\('patio-premios-invitaciones', '0 13 \* \* \*'/);
});

test('emails: without a provider the run only counts, and sends or logs nothing', async () => {
  const world = growthWorld(WEDNESDAY);
  const handler = loadEdge('send-lifecycle-emails', { admin: world.admin });
  const response = await handler(cronRequest());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    dry: true, total: 7, counts: { negocio_dia_1: 1, invitacion_aceptada: 3, invitacion_premio: 2, campaign: 1 },
  });
  assert.equal(world.tables.email_log.length, 0);
});

test('emails: each one goes once, to whom it applies, saying only what is true', async () => {
  const world = growthWorld(WEDNESDAY);
  const mail = resend();
  const handler = loadEdge('send-lifecycle-emails', { admin: world.admin, env: { ...ENV, RESEND_API_KEY: 're_test' }, fetch: mail.fetchImpl });
  const body = await (await handler(cronRequest())).json();
  assert.equal(body.dry, false);
  assert.equal(body.total, 7);
  assert.equal(mail.sent.length, 7);
  const to = (id, subject) => mail.sent.filter((email) => email.to[0] === mailOf(id) && (!subject || email.subject === subject));

  assert.equal(to(U.nuevo, 'Tu primer menú en Patio, en un minuto').length, 1);
  assert.match(to(U.nuevo, 'Tu primer menú en Patio, en un minuto')[0].text, /Cocina Doña Mary/);
  assert.equal(to(U.callado).length, 0, 'tips off: nothing');
  assert.equal(to(U.fonda, 'Tu primer menú en Patio, en un minuto').length, 0, 'already published on day 1');

  // Quien invita: «los dos ganan» solo si es dueño principal de un negocio.
  const [business] = to(U.duena, 'Fonda Lupita se unió a Patio con tu invitación');
  assert.match(business.text, /Cuando publique su menú tres días distintos, los dos ganan un mes de Patio Pro\./);
  const [fonda] = to(U.comensal, 'Tacos El Güero se unió a Patio con tu invitación');
  assert.match(fonda.text, /Cuando publique su menú tres días distintos, gana un mes de Patio Pro\./);
  assert.doesNotMatch(fonda.text, /los dos/);
  const [friend] = to(U.comensal, 'Caro Méndez se unió a Patio con tu invitación');
  assert.match(friend.text, /Ya pueden seguirse/);
  assert.doesNotMatch(friend.text, /Pro/);
  assert.equal(mail.sent.filter((email) => /Cocina Doña Mary|se unió/.test(email.subject) && email.to[0] === mailOf(U.duena)).length, 1, 'older than three days: already told');

  // El mes de Pro: a quien usó el código y a quien lo compartió, cada uno con lo suyo.
  const [invited] = to(U.fonda, 'Ganaste un mes de Patio Pro');
  assert.match(invited.text, /Publicaste tu menú tres días con el código que te compartieron\. Tienes 30 días de Pro/);
  assert.match(invited.text, /Te llegó porque usaste un código de Patio\./);
  const [inviter] = to(U.duena, 'Ganaste un mes de Patio Pro');
  assert.match(inviter.text, /Un negocio que llegó con tu código ya publica su menú\. Tienes 30 días de Pro/);
  assert.match(inviter.text, /Te llegó porque compartiste tu código de Patio\./);
  assert.match(inviter.html, /Ganaste un mes de Patio&nbsp;Pro/, 'no word alone on the last line');

  assert.equal(to(U.nuevo, 'Novedades de diciembre').length, 1);
  assert.equal(to(U.caro).length, 0, 'news off, and the weekly emails only go on Mondays');
  assert.ok(!world.rpcCalls.includes('email_suggestion_targets'));

  for (const email of mail.sent) {
    assert.equal(email.from, 'Patio <hola@patiosabe.com>');
    assert.match(email.headers['List-Unsubscribe'], /^<https:\/\/patio\.example\/functions\/v1\/email-unsubscribe\?u=[0-9a-f-]{36}&t=(news|social|tips)&s=[\w-]{32}>$/);
    assert.equal(email.headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
    assert.ok(email.text.includes('Dejar de recibir estos correos: https://patio.example/functions/v1/email-unsubscribe?'));
  }
  assert.deepEqual(world.tables.email_log.map((row) => `${row.kind}:${row.ref}`).sort(), [
    'campaign:novedades-dic', 'invitacion_aceptada:r-amiga', 'invitacion_aceptada:r-fonda', 'invitacion_aceptada:r-negocio',
    'invitacion_premio:w-duena', 'invitacion_premio:w-fonda', 'negocio_dia_1:n-nuevo',
  ]);

  const again = await (await handler(cronRequest())).json();
  assert.deepEqual(again, { dry: false, total: 0, counts: {} }, 'the next day nothing repeats');
  assert.equal(mail.sent.length, 7);
});

test('emails: on Mondays, what happened in your reviews and people you may know', async () => {
  const world = growthWorld(MONDAY);
  const mail = resend();
  const handler = loadEdge('send-lifecycle-emails', { admin: world.admin, env: { ...ENV, RESEND_API_KEY: 're_test' }, fetch: mail.fetchImpl, now: MONDAY });
  const body = await (await handler(cronRequest())).json();
  assert.equal(body.counts.resenas_semana, 1, 'nobody gets «nothing happened»');
  assert.equal(body.counts.sugerencias, 1, 'nobody gets an empty suggestions email');
  const reviews = mail.sent.find((email) => email.subject === 'Esta semana en tus reseñas');
  assert.equal(reviews.to[0], mailOf(U.caro));
  assert.match(reviews.text, /A 3 personas les gustó lo que escribiste y tienes 1 comentario nuevo\./);
  const people = mail.sent.find((email) => email.to[0] === mailOf(U.caro) && /en Patio$/.test(email.subject) && email.subject !== 'Esta semana en tus reseñas');
  assert.equal(people.subject, 'Sofía, Lupita y más personas en Patio');
  assert.match(people.text, /^Caro, mira quién está en Patio/);
  assert.match(people.text, /- Sofía Ramírez · Te sigue: /);
  assert.match(people.text, /- Lupita Hernández · Sofía y 2 más en común: /);
  assert.match(people.html, /Sugerencias para&nbsp;ti/);
  assert.match(people.html, />Ver todo</);
  assert.match(people.html, />Ver perfil</);
  assert.equal(world.tables.email_log.filter((row) => row.kind === 'sugerencias')[0].ref, '2026-12-14', 'one a week');
  // Sugerencias sin contactos, sin bloqueados de ningún lado, sin a quien ya sigues o quitaste.
  assert.match(migration, /not exists \( select 1 from public\.blocked_users b where \(b\.blocker_id = p_user and b\.blocked_user_id = s\.id\) or \(b\.blocker_id = s\.id and b\.blocked_user_id = p_user\)\)/);
  assert.match(migration, /not exists \(select 1 from public\.profile_follows f where f\.follower_id = p_user and f\.followed_id = s\.id\)/);
  assert.match(migration, /not exists \(select 1 from public\.suggestion_dismissals d where d\.user_id = p_user and d\.dismissed_id = s\.id\)/);
  assert.match(migration, /\(s\.invite > 0 or s\.fan or s\.mutuals is not null or up\.visibility = 'public'\)/, 'shared places only from public profiles');
});

test('emails: news about a feature reach whoever already sees it, by the same rules as the app', () => {
  const audience = flat(read('supabase/migrations/20261216120000_campana_por_funcion.sql'));
  assert.match(audience, /create or replace function public\.email_campaign_audience/);
  assert.match(audience, /or u\.id = any\(f\.users\) or \(f\.enabled/, 'testers first, even while the feature is off');
  assert.match(audience, /and cardinality\(f\.zones\) = 0/, 'by zone it waits: the server does not know where each person is');
  assert.match(audience, /then 'negocio' else 'comensal' end\) = any\(f\.roles\)/);
  assert.match(audience, /public\.patio_bucket\(f\.key \|\| ':' \|\| u\.id::text\) < f\.percent/);
  assert.match(audience, /coalesce\(\(select np\.email_news from public\.notification_preferences np where np\.user_id = u\.id\), true\)/);
});

test('emails: the link in each email turns off that kind only, and a changed link does nothing', async () => {
  const world = growthWorld(WEDNESDAY);
  const mail = resend();
  const send = loadEdge('send-lifecycle-emails', { admin: world.admin, env: { ...ENV, RESEND_API_KEY: 're_test' }, fetch: mail.fetchImpl });
  await send(cronRequest());
  const linkOf = (email) => email.headers['List-Unsubscribe'].slice(1, -1);
  const tips = linkOf(mail.sent.find((email) => email.to[0] === mailOf(U.duena) && email.subject === 'Ganaste un mes de Patio Pro'));
  const social = linkOf(mail.sent.find((email) => email.to[0] === mailOf(U.duena) && /se unió/.test(email.subject)));

  const unsubscribe = loadEdge('email-unsubscribe', { admin: world.admin });
  const prefs = () => world.tables.notification_preferences.find((row) => row.user_id === U.duena);
  const tampered = await unsubscribe(new Request(tips.replace(/s=[\w-]+/, 's=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA')));
  assert.equal(tampered.status, 400);
  const swapped = await unsubscribe(new Request(tips.replace('t=tips', 't=news')));
  assert.equal(swapped.status, 400, 'a link signed for one kind does not turn off another');
  assert.equal(prefs(), undefined);

  const off = await unsubscribe(new Request(tips));
  assert.equal(off.status, 200);
  assert.match(await off.text(), /^Listo: ya no te mandaremos «Consejos para tu negocio»\./);
  assert.equal(prefs().email_tips, false);
  assert.equal(prefs().email_social, undefined, 'only that kind');
  // El botón de Gmail y Yahoo (RFC 8058) manda un POST al mismo enlace.
  const oneClick = await unsubscribe(new Request(social, { method: 'POST', body: 'List-Unsubscribe=One-Click' }));
  assert.equal(oneClick.status, 200);
  assert.equal(prefs().email_social, false);

  // Lo apagado ya no sale.
  world.tables.referral_rewards.push({ id: 'w-duena-2', referral_id: 'r-negocio', user_id: U.duena, days: 30, created_at: '2026-12-16T16:00:00.000Z' });
  const next = await (await send(cronRequest())).json();
  assert.equal(next.total, 0);
});
