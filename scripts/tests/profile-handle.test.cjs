/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// @usuario y «Sobre ti» (lib/profile-handle.ts + migración 20261203090000).

const root = path.resolve(__dirname, '../..');
const appSource = fs.readFileSync(path.join(root, 'lib/profile-handle.ts'), 'utf8');
const sqlSource = fs.readFileSync(path.join(root, 'supabase/migrations/20261203090000_usuario_como_instagram.sql'), 'utf8');

function load({ dev = false, session = null, rpc } = {}) {
  const output = ts.transpileModule(appSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const calls = [];
  const supabase = {
    auth: { getSession: async () => ({ data: { session } }) },
    async rpc(name, args) { calls.push({ name, args }); return rpc ? rpc(args) : { data: 'available', error: null }; },
  };
  const module = { exports: {} };
  const requireModule = (id) => {
    if (id === './supabase') return { supabase };
    throw new Error(`Missing mock: ${id}`);
  };
  new Function('require', 'module', 'exports', '__DEV__', output)(requireModule, module, module.exports, dev);
  return { api: module.exports, calls };
}

test('what is typed becomes a handle: no @, accents, spaces or capitals, at most 24', () => {
  const { api } = load();
  assert.equal(api.cleanHandle('@Arturito'), 'arturito');
  assert.equal(api.cleanHandle('María José'), 'mariajose');
  assert.equal(api.cleanHandle('Peña_Ñuñoa.CDMX'), 'pena_nunoa.cdmx');
  assert.equal(api.cleanHandle('tacos!orinoco#'), 'tacosorinoco');
  assert.equal(api.cleanHandle('x'.repeat(30)).length, 24);
});

test('the handle format matches the server: 3 to 24, no dot at the ends or twice', () => {
  const { api } = load();
  for (const ok of ['arturito', 'vale.come', 'tacos_orinoco', 'a1b', 'x'.repeat(24)]) assert.equal(api.handleIsValid(ok), true, ok);
  for (const bad of ['', 'ab', '.vale', 'vale.', 'va..le', 'x'.repeat(25), 'Vale', 'vale come']) assert.equal(api.handleIsValid(bad), false, bad);
  assert.match(sqlSource, /handle ~ '\^\[a-z0-9\._\]\{3,24\}\$' and handle !~ '\(\^\\\.\|\\\.\$\|\\\.\\\.\)'/);
});

test('the first suggestion is nombre.apellido, valid even with long or compound names', () => {
  const { api } = load();
  assert.equal(api.suggestHandle('Valeria', 'Martínez'), 'valeria.martinez');
  assert.equal(api.suggestHandle('María José', 'de la Peña'), 'mariajose.delapena');
  assert.equal(api.suggestHandle("O'Neil", 'Pérez-Ruiz'), 'oneil.perezruiz');
  const long = api.suggestHandle('María Guadalupe de los Ángeles', 'Hernández');
  assert.ok(long.length <= 24 && api.handleIsValid(long), long);
  assert.equal(api.suggestHandle('Ana', ''), 'ana');
  assert.equal(api.suggestHandle('', ''), '');
});

test('«Sobre ti» rejects links like the server, and plain text with dots passes', () => {
  const { api } = load();
  for (const link of ['instagram.com/yo', 'https://patio', 'www.algo', 'menú en bit.ly/abc', 'linktr.ee/yo', 'pide en tacos.mx']) assert.equal(api.hasLink(link), true, link);
  for (const text of ['Tacos de la Narvarte.Me encanta el pozole', 'CDMX. 10/10', 'Fondas, mercados y tacos.', 'Vivo en la Roma.']) assert.equal(api.hasLink(text), false, text);
  const appList = appSource.match(/\\\.\((com\|[a-z|]+)\)/)[1];
  const sqlList = sqlSource.match(/\\\.\((com\|[a-z|]+)\)/)[1];
  assert.equal(appList, sqlList, 'same domains in the app and the server');
});

test('availability asks the server; without network it lets the server decide on save', async () => {
  const signedIn = load({ session: { user: { id: 'u' } }, rpc: ({ p_handle }) => ({ data: p_handle === 'arturito' ? 'taken' : 'available', error: null }) });
  assert.equal(await signedIn.api.checkHandle('arturito'), 'taken');
  assert.equal(await signedIn.api.checkHandle('vale.come'), 'available');
  assert.equal(await signedIn.api.checkHandle('.mal'), 'invalid');
  assert.deepEqual(signedIn.calls.map((call) => call.name), ['handle_available', 'handle_available']);

  const offline = load({ session: { user: { id: 'u' } }, rpc: () => { throw new Error('Network request failed'); } });
  assert.equal(await offline.api.checkHandle('vale.come'), 'unknown');
  const weird = load({ session: { user: { id: 'u' } }, rpc: () => ({ data: 'quién sabe', error: null }) });
  assert.equal(await weird.api.checkHandle('vale.come'), 'unknown');

  const demo = load({ dev: true });
  assert.equal(await demo.api.checkHandle('arturito'), 'taken');
  assert.equal(await demo.api.checkHandle('patio.mx'), 'reserved');
  assert.equal(demo.calls.length, 0, 'the demo never calls the server');
});

const sql = sqlSource.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();

test('the server keeps handles unique, lowercase and away from Patio names', () => {
  assert.match(sql, /add constraint user_profiles_handle_format check/);
  assert.match(sql, /not public\.handle_reserved\(handle\)/);
  assert.match(sql, /'soporte'/);
  assert.match(sql, /\^\(patio\|quehayhoy\|que\\\.hay\\\.hoy\)/);
  assert.match(sql, /\(q\.created_at, q\.user_id\) < \(p\.created_at, p\.user_id\)/, 'on a clash the oldest keeps it');
  assert.match(sql, /create or replace function public\.handle_available\(p_handle text\) returns text language plpgsql stable security definer set search_path = ''/);
  assert.match(sql, /p\.user_id is distinct from auth\.uid\(\)/, 'your own handle is available to you');
  assert.match(sql, /revoke all on function public\.handle_available\(text\) from public, anon/);
  assert.match(sql, /grant execute on function public\.handle_available\(text\) to authenticated/);
});

test('links in «Sobre ti» are checked only when the text changes', () => {
  assert.match(sql, /before insert or update of bio on public\.user_profiles/);
  assert.match(sql, /tg_op = 'insert' or new\.bio is distinct from old\.bio/);
  assert.match(sql, /raise exception 'bio_link'/);
});

test('the editor maps every server refusal to its sentence', () => {
  const safety = fs.readFileSync(path.join(root, 'lib/content-safety.ts'), 'utf8');
  assert.match(safety, /user_profiles_handle_key'\)\) return HANDLE_TAKEN_MESSAGE/);
  assert.match(safety, /user_profiles_handle_format'\)\) return HANDLE_INVALID_MESSAGE/);
  assert.match(safety, /BIO_LINK'\)\) return BIO_LINK_MESSAGE/);
});
