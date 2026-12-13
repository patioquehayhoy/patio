/* global __dirname */
// Largo de los avisos (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md). Un renglón de 40
// letras en «Recién salido» y en la promoción; la promoción suma detalles opcionales de hasta
// 140 que solo se ven en la ficha. Lo que pasa se rechaza (422) antes de guardar o avisar a
// nadie y nunca se recorta. Las funciones se corren de verdad, con una base y un Expo de mentira.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const flat = (text) => text.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();
const transpile = (file) => ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

// Como scripts/tests/backend-security.test.cjs: la función con Deno y supabase-js de mentira.
function loadEdge(name, admin, fetchImpl) {
  let handler;
  const cache = new Map();
  function load(filename) {
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    vm.runInNewContext(transpile(filename), {
      module, exports: module.exports,
      require: (id) => id.startsWith('npm:') ? { createClient: () => admin } : load(path.resolve(path.dirname(filename), id)),
      Deno: { env: { get: () => 'test-secret' }, serve: (fn) => { handler = fn; } },
      Response, Request, TextDecoder, TextEncoder, Uint8Array, AbortSignal, AbortController, setTimeout, clearTimeout,
      fetch: fetchImpl, console: { error() {}, info() {} },
    }, { filename });
    return module.exports;
  }
  load(path.resolve(root, 'supabase/functions', name, 'index.ts'));
  return handler;
}

// El módulo compartido, en Node (sin Deno), para escribir los casos con sus mismas cuentas.
function loadShared() {
  const module = { exports: {} };
  new Function('require', 'module', 'exports', transpile(path.join(root, 'supabase/functions/_shared/operation-notice.ts')))(() => ({}), module, module.exports);
  return module.exports;
}
const shared = loadShared();

const USER = 'a992e8c0-290e-4e17-a65f-bfd89d6e849c';
const FOLLOWER = '5b7c1f3e-8a2d-4c6b-9e1f-0d3a2b4c5e6f';
const PLACE_ID = '0f8e7d6c-5b4a-4392-8170-6f5e4d3c2b1a';
// El nombre largo de la tabla de casos (30 letras) y la promoción más larga que cabe.
const PLACE = 'Mariscos y Cocteles Dev Cinco';
const LINE = '2×1 en tacos al pastor, hoy de 6 a 9 pm.';
const DETAILS = 'Con tostadas, crema, lechuga, rábano y orégano. De 1 a 5 de la tarde o hasta que se acabe. El jueves también hay blanco con chicharrón, $90.';

function makeBackend() {
  const calls = { reads: [], inserts: [], pushes: [] };
  const query = (table) => {
    let insert = false;
    const result = () => {
      if (table === 'negocios') return { data: { id: PLACE_ID, nombre: PLACE, owner_id: USER }, error: null };
      if (table === 'special_notices') return insert ? { data: { id: 'notice-1' }, error: null } : { count: 0, error: null };
      if (table === 'push_devices') return { data: [{ id: 'device-1', user_id: FOLLOWER, expo_push_token: 'ExponentPushToken[follower]' }], error: null };
      if (table === 'notification_preferences') return { data: [{ user_id: FOLLOWER, paused: false, special_notices: true, patio_publications: true }], error: null };
      return { data: null, error: null };
    };
    const builder = {
      select: () => builder, eq: () => builder, gte: () => builder, in: () => builder, update: () => builder,
      insert: (row) => { insert = true; calls.inserts.push({ table, row: JSON.parse(JSON.stringify(row)) }); return builder; },
      maybeSingle: async () => result(),
      single: async () => result(),
      then: (resolve, reject) => Promise.resolve(result()).then(resolve, reject),
    };
    calls.reads.push(table);
    return builder;
  };
  const admin = {
    auth: { getUser: async () => ({ data: { user: { id: USER, is_anonymous: false, email_confirmed_at: '2026-12-01T12:00:00Z' } }, error: null }) },
    from: query,
    rpc: async (name) => {
      calls.reads.push(name);
      if (name === 'has_pro') return { data: true, error: null };
      if (name === 'realtime_followers') return { data: [{ user_id: FOLLOWER }], error: null };
      return { data: null, error: null };
    },
    storage: { from: () => ({ list: async () => ({ data: [], error: null }) }) },
  };
  const fetchImpl = async (_url, init) => {
    calls.pushes.push(...JSON.parse(init.body));
    return new Response(JSON.stringify({ data: [{ status: 'ok' }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  return { admin, calls, fetchImpl };
}

async function send(name, body) {
  const backend = makeBackend();
  const response = await loadEdge(name, backend.admin, backend.fetchImpl)(new Request('https://example.test/function', {
    method: 'POST', headers: { Authorization: 'Bearer user-session' }, body: JSON.stringify(body),
  }));
  return { status: response.status, json: await response.json(), ...backend.calls };
}

test('promotion: a line over 40 is rejected before anything is read, saved or sent', async () => {
  const long = `${LINE} Ya`;
  const result = await send('send-special-notice', { fonditaId: PLACE_ID, text: long });
  assert.equal(result.status, 422);
  assert.equal(result.json.error, 'Tu aviso es de un renglón, hasta 40 letras. Quita 3 letras.');
  assert.equal(result.json.error, shared.lineTooLongMessage(shared.lettersOver(long, 40)));
  assert.deepEqual(result.reads, []);
  assert.deepEqual(result.inserts, []);
  assert.deepEqual(result.pushes, []);
});

test('promotion: details over 140 are rejected with how much to remove, never cut', async () => {
  const result = await send('send-special-notice', { fonditaId: PLACE_ID, text: LINE, details: `${DETAILS}!` });
  assert.equal(result.status, 422);
  assert.equal(result.json.error, 'Los detalles son de hasta 140 letras. Quita 1 letra.');
  assert.deepEqual(result.inserts, []);
  assert.deepEqual(result.pushes, []);
});

test('promotion: the details are optional; without them it is saved and sent as always', async () => {
  for (const details of [undefined, '', '   \n ', null, 42]) {
    const result = await send('send-special-notice', { fonditaId: PLACE_ID, text: `  ${LINE}  `, ...(details === undefined ? {} : { details }) });
    assert.equal(result.status, 200, `details: ${details}`);
    assert.equal(result.inserts.length, 1);
    const { row } = result.inserts[0];
    assert.equal(row.body, LINE);
    assert.equal(row.kind, 'promo');
    assert.equal('details' in row, false, 'the column is not written, so it also works before the migration');
    assert.equal(result.pushes.length, 1);
    assert.equal(result.pushes[0].body, LINE);
  }
});

test('promotion: with details, they are saved for the ficha and the notification carries only the line', async () => {
  const result = await send('send-special-notice', { fonditaId: PLACE_ID, text: LINE, details: `  ${DETAILS.replace('. ', '.\n\n')}  ` });
  assert.equal(result.status, 200);
  assert.equal(result.json.delivered, 1);
  const { row } = result.inserts[0];
  assert.equal(row.body, LINE);
  assert.equal(row.details, DETAILS, 'saved clean: spaces and line breaks in a row count one');
  assert.equal(result.pushes.length, 1);
  const [push] = result.pushes;
  assert.equal(push.title, PLACE);
  assert.equal(push.body, LINE);
  assert.doesNotMatch(JSON.stringify(push), /tostadas|chicharrón/, 'the details never go in the notification');
});

test('«Recién salido»: over 40 is rejected and nothing is saved; 40 goes out whole', async () => {
  const long = await send('send-operation-notice', { fonditaId: PLACE_ID, kind: 'fresh', text: 'Recién salió la sopa de fideo con su limón' });
  assert.equal(long.status, 422);
  assert.equal(long.json.error, 'Tu aviso es de un renglón, hasta 40 letras. Quita 2 letras.');
  assert.deepEqual(long.reads, []);
  assert.deepEqual(long.inserts, []);
  assert.deepEqual(long.pushes, []);
  const whole = await send('send-operation-notice', { fonditaId: PLACE_ID, kind: 'fresh', text: LINE });
  assert.equal(whole.status, 200);
  assert.equal(whole.json.text, LINE);
  assert.equal(whole.inserts[0].row.body, LINE);
  assert.equal(whole.pushes[0].body, LINE);
  // Las versiones de antes mandan solo el platillo: si cabe, sale; si no, la misma respuesta clara.
  const dish = await send('send-operation-notice', { fonditaId: PLACE_ID, kind: 'fresh', dish: 'Pan de muerto' });
  assert.equal(dish.status, 200);
  assert.equal(dish.inserts[0].row.body, 'Recién salido: Pan de muerto');
  const longDish = await send('send-operation-notice', { fonditaId: PLACE_ID, kind: 'fresh', dish: 'Chiles en nogada con capeado' });
  assert.equal(longDish.status, 422);
  assert.deepEqual(longDish.inserts, []);
});

test('the base keeps the details only on promotions, up to 140, through the same language filter', () => {
  const migrations = fs.readdirSync(path.join(root, 'supabase/migrations')).filter((file) => file.endsWith('.sql')).sort();
  const last = (pattern) => migrations.filter((file) => pattern.test(read(`supabase/migrations/${file}`))).at(-1);
  const sql = flat(read('supabase/migrations/20261208090000_promocion_en_dos_partes.sql'));
  assert.match(sql, /alter table public\.special_notices add column if not exists details text;/);
  assert.match(sql, /check \(details is null or \(kind = 'promo' and char_length\(btrim\(details\)\) between 1 and 140\)\)/);
  // La función que revisa el lenguaje y la ficha: la última versión de cada una es esta.
  assert.equal(last(/function public\.special_notices_moderation\(\)/), '20261208090000_promocion_en_dos_partes.sql');
  assert.match(sql, /perform public\.moderation_assert\(new\.body, new\.details\);/);
  assert.equal(last(/function public\.patio_highlights\(/), '20261208090000_promocion_en_dos_partes.sql');
  assert.match(sql, /notice_comments integer, notice_details text \)/);
  assert.match(sql, /select id, body, created_at, kind, image_path, details from public\.special_notices/);
  assert.match(sql, /kind = 'promo' and created_at > now\(\) - interval '24 hours'/);
  assert.match(sql, /kind = 'fresh' and created_at > now\(\) - interval '3 hours'/);
  assert.match(sql, /grant execute on function public\.patio_highlights\(uuid\) to anon, authenticated/);
  // El resumen de la mañana y del mediodía lee solo el renglón.
  const digestSql = flat(read(`supabase/migrations/${last(/function public\.follower_digest_candidates\(/)}`));
  assert.match(digestSql, /s\.created_at, a\.horario_semanal, s\.body/);
  assert.doesNotMatch(digestSql, /details/);
});

test('the digest carries only the line, even if a row brought the details', () => {
  const file = path.join(root, 'supabase/functions/_shared/follower-digest.ts');
  const cache = new Map();
  const load = (filename) => {
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    new Function('require', 'module', 'exports', transpile(filename))((id) => load(path.resolve(path.dirname(filename), id)), module, module.exports);
    return module.exports;
  };
  const { buildFollowerDigests } = load(file);
  const week = Array.from({ length: 7 }, (_, dia) => ({ dia, cerrado: false, abre: '13:00', cierra: '18:00' }));
  const noon = new Date('2026-11-23T17:30:00Z'); // lunes 11:30 CDMX
  const [promo] = buildFollowerDigests([
    { user_id: 'u1', negocio_id: 'p1', nombre: PLACE, kind: 'promo', at: '2026-11-23T16:00:00Z', horario_semanal: week, body: LINE, details: DETAILS },
  ], noon, () => ({ menus: true, promos: true }));
  assert.equal(promo.title, PLACE);
  assert.equal(promo.body, LINE);
  assert.doesNotMatch(JSON.stringify(promo), /tostadas/);
});

test('the app: two parts in Promoción, the details under the line in the ficha, never in the strip', () => {
  const screen = read('app/aviso-especial.tsx');
  assert.equal((screen.match(/<NoticeField/g) ?? []).length, 1, 'the line is written in the strip');
  assert.match(screen, /<NoticeStrip [^>]*write=\{state === 'sent' \? undefined : \{\s+max: NOTICE_LINE_MAX,/);
  assert.match(screen, /label="Detalles · opcional"[\s\S]*?max=\{PROMO_DETAILS_MAX\}/);
  assert.match(screen, /accessibilityLabel="Detalles, opcional"/);
  assert.match(screen, /const missing = !line \? 'Escribe tu aviso'/, 'the line is required, the details are not');
  assert.match(screen, /sendSpecialNotice\(id, line, imagePath, more\)/);
  assert.doesNotMatch(screen, /\.slice\(/, 'nothing is cut');
  const pro = read('lib/business-pro.ts');
  assert.match(pro, /export async function sendSpecialNotice\(negocioId: string, text: string, imagePath: string \| null = null, details: string \| null = null\)/);
  assert.match(pro, /\.\.\.\(details \? \{ details \} : \{\}\)/, 'without details, the request is the same as before');
  assert.match(pro, /details: row\.notice_details \?\? null/);
  const card = read('components/notice-card.tsx');
  assert.match(card, /const details = notice\.details\?\.trim\(\) \|\| null;/);
  assert.match(card, /\{!!details && <Text style=\{s\.noticeDetails\} allowFontScaling=\{true\}>\{noWidow\(details\)\}<\/Text>\}/);
  assert.match(card, /accessibilityLabel=\{`Aviso de \$\{placeName\}: \$\{notice\.body\}\$\{details \? `\. \$\{details\}` : ''\}`\}/, 'VoiceOver reads both parts');
  const bar = /export function NoticeStrip[\s\S]*?\n}\n/.exec(read('components/notice-compose.tsx'))?.[0] ?? '';
  assert.ok(bar, 'NoticeStrip');
  assert.doesNotMatch(bar, /details/, 'the details never go in the strip');
});
