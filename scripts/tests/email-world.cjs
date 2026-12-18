/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Los correos de Patio sin red (16 dic 2026): corre las funciones de verdad
// (supabase/functions/send-lifecycle-emails y email-unsubscribe) con una base en memoria y Resend
// simulado. Lo usan growth.test.cjs y la galería de correos (scripts/design/mensajes.cjs), así lo
// que se ve en la galería es lo mismo que se prueba.

const root = path.resolve(__dirname, '../..');

const SECRET = 'cron-secret-for-tests-0123456789abcdef';
const ENV = { SUPABASE_URL: 'https://patio.example', SUPABASE_SERVICE_ROLE_KEY: 'service-role', EMAIL_LINK_SECRET: 'link-secret' };
const WEDNESDAY = '2026-12-16T17:00:00.000Z';
const MONDAY = '2026-12-14T17:00:00.000Z';

function loadEdge(name, { admin, env = ENV, now = WEDNESDAY, fetch: fetchImpl }) {
  let handler;
  const cache = new Map();
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return Date.parse(now); }
  }
  function load(filename) {
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    vm.runInNewContext(code, {
      module, exports: module.exports,
      require: (id) => (id.startsWith('npm:') ? { createClient: () => admin } : load(path.resolve(path.dirname(filename), id))),
      Deno: { env: { get: (key) => env[key] }, serve: (fn) => { handler = fn; } },
      Date: TestDate, crypto: globalThis.crypto, btoa, URL, Response, Request, TextDecoder, TextEncoder, Uint8Array,
      AbortSignal: { timeout: () => undefined },
      fetch: fetchImpl ?? (async () => { throw new Error('Unexpected request'); }),
      console: { error() {}, info() {} },
    }, { filename });
    return module.exports;
  }
  load(path.join(root, 'supabase/functions', name, 'index.ts'));
  return handler;
}

// Una base en memoria con lo que piden las dos funciones: filtros, cuenta, una fila, alta,
// cambio y alta-o-cambio (email_log no acepta la misma persona, tipo y referencia dos veces).
function fakeDb(tables, rpcs) {
  const rpcCalls = [];
  function from(table) {
    const filters = [];
    let op = 'select';
    let payload = null;
    let head = false;
    let order = null;
    let limit = null;
    const run = () => {
      const rows = (tables[table] ??= []);
      if (op === 'insert') {
        if (table === 'email_log' && rows.some((row) => row.user_id === payload.user_id && row.kind === payload.kind && row.ref === payload.ref)) {
          return { error: { code: '23505' } };
        }
        rows.push({ status: 'sent', ...payload });
        return { error: null };
      }
      if (op === 'upsert') {
        const found = rows.find((row) => row.user_id === payload.user_id);
        if (found) Object.assign(found, payload); else rows.push({ ...payload });
        return { error: null };
      }
      let found = rows.filter((row) => filters.every((keep) => keep(row)));
      if (op === 'update') { found.forEach((row) => Object.assign(row, payload)); return { error: null }; }
      if (order) found = [...found].sort((a, b) => String(a[order]).localeCompare(String(b[order])));
      if (limit !== null) found = found.slice(0, limit);
      return head ? { count: found.length, data: null, error: null } : { data: found, count: found.length, error: null };
    };
    const query = {
      select(_columns, options = {}) { head = !!options.head; return query; },
      eq(field, value) { filters.push((row) => row[field] === value); return query; },
      gte(field, value) { filters.push((row) => row[field] >= value); return query; },
      lte(field, value) { filters.push((row) => row[field] <= value); return query; },
      order(field) { order = field; return query; },
      limit(count) { limit = count; return query; },
      insert(row) { op = 'insert'; payload = row; return query; },
      update(patch) { op = 'update'; payload = patch; return query; },
      upsert(row) { op = 'upsert'; payload = row; return query; },
      maybeSingle: async () => { const { data, error } = run(); return { data: data?.[0] ?? null, error }; },
      then(resolve, reject) { return Promise.resolve(run()).then(resolve, reject); },
    };
    return query;
  }
  const admin = {
    from,
    rpc: async (name, args) => {
      rpcCalls.push(name);
      if (!Object.hasOwn(rpcs, name)) throw new Error(`Unexpected rpc ${name}`);
      const value = rpcs[name];
      return { data: typeof value === 'function' ? value(args) : value, error: null };
    },
    auth: { admin: { getUserById: async (id) => ({ data: { user: { id, email: `${id.slice(0, 4)}@example.test`, is_anonymous: false } }, error: null }) } },
  };
  return { admin, tables, rpcCalls };
}

function resend() {
  const sent = [];
  const fetchImpl = async (url, init) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(init.headers.Authorization, 'Bearer re_test');
    sent.push(JSON.parse(init.body));
    return new Response('{"id":"x"}', { status: 200 });
  };
  return { sent, fetchImpl };
}

const cronRequest = (secret = SECRET) => new Request('https://patio.example/functions/v1/send-lifecycle-emails', {
  method: 'POST', headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }, body: '{}',
});

module.exports = { root, SECRET, ENV, WEDNESDAY, MONDAY, loadEdge, fakeDb, resend, cronRequest };
