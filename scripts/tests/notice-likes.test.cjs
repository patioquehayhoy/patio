/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// «Me gusta» y compartir en el aviso especial (migración 20261203120000,
// lib/notice-likes.ts, lib/share-notice.ts y components/notice-card.tsx).

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const flat = (text) => text.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();
const sql = flat(read('supabase/migrations/20261203120000_me_gusta_en_avisos.sql'));
const NOTICE = '7c1e1c52-6a0b-4d55-9a57-2f5c2c4d0b11';

function load({ user = null, values = new Map(), fail = false } = {}) {
  const output = ts.transpileModule(read('lib/notice-likes.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const writes = [];
  const table = {
    upsert(row, options) { writes.push({ op: 'upsert', row, options }); return Promise.resolve({ error: fail ? { message: 'x' } : null }); },
    delete() {
      const filters = {};
      const chain = { eq(column, value) { filters[column] = value; return Object.keys(filters).length === 2 ? Promise.resolve({ error: null }).then((r) => { writes.push({ op: 'delete', filters }); return r; }) : chain; } };
      return chain;
    },
  };
  const supabase = {
    auth: { getUser: async () => ({ data: { user } }) },
    from(name) { assert.equal(name, 'notice_likes'); return table; },
  };
  const storage = {
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) { values.set(key, value); },
  };
  const module = { exports: {} };
  const requireModule = (id) => {
    if (id === '@react-native-async-storage/async-storage') return { __esModule: true, default: storage };
    if (id === './storage-queue') return { withStorageLock: (_key, run) => run() };
    if (id === '@/lib/supabase') return { supabase };
    throw new Error(`Missing mock: ${id}`);
  };
  new Function('require', 'module', 'exports', output)(requireModule, module, module.exports);
  return { api: module.exports, writes, values };
}

test('a like works without an account: it stays on the phone and nothing goes to the server', async () => {
  const { api, writes } = load();
  assert.equal(await api.setNoticeLike(NOTICE, true), true);
  assert.deepEqual([...await api.getLikedNotices()], [NOTICE]);
  assert.deepEqual(writes, []);
  await api.setNoticeLike(NOTICE, false);
  assert.deepEqual([...await api.getLikedNotices()], []);
});

test('with an account the like also counts on the server, once, and can be taken back', async () => {
  const { api, writes } = load({ user: { id: 'u1' } });
  await api.setNoticeLike(NOTICE, true);
  await api.setNoticeLike(NOTICE, false);
  assert.deepEqual(writes, [
    { op: 'upsert', row: { notice_id: NOTICE, user_id: 'u1' }, options: { ignoreDuplicates: true } },
    { op: 'delete', filters: { notice_id: NOTICE, user_id: 'u1' } },
  ]);
  // Los avisos de ejemplo nunca van al servidor.
  const demo = load({ user: { id: 'u1' } });
  await demo.api.setNoticeLike('demo-notice-demo-dev-1', true);
  assert.deepEqual(demo.writes, []);
  assert.equal(await load({ user: { id: 'u1' }, fail: true }).api.setNoticeLike(NOTICE, true), false);
});

test('a broken saved list never breaks the heart', async () => {
  const { api } = load({ values: new Map([['@patio_notice_likes', '{oops']]) });
  assert.deepEqual([...await api.getLikedNotices()], []);
});

test('only promotions take likes, each person sees only their own, and the business sees how many', () => {
  assert.match(sql, /primary key \(notice_id, user_id\)/);
  assert.match(sql, /references public\.special_notices\(id\) on delete cascade/);
  assert.match(sql, /revoke all on public\.notice_likes from public, anon, authenticated/);
  assert.match(sql, /for select to authenticated using \(user_id = auth\.uid\(\)\)/);
  assert.match(sql, /for insert to authenticated with check \( user_id = auth\.uid\(\) and exists \(select 1 from public\.special_notices s where s\.id = notice_id and s\.kind = 'promo'\) \)/);
  assert.match(sql, /for delete to authenticated using \(user_id = auth\.uid\(\)\)/);
  assert.doesNotMatch(sql, /for update/);
  assert.match(sql, /notice_id uuid, notice_likes integer, notice_liked boolean/);
  assert.match(sql, /\(select count\(\*\)::integer from public\.notice_likes l where l\.notice_id = s\.id\)/);
  assert.match(sql, /l\.user_id = auth\.uid\(\)/);
  assert.match(sql, /grant execute on function public\.patio_highlights\(uuid\) to anon, authenticated/);
  // Lo de la migración anterior se queda: «Recién salido» 3 horas, promo 24.
  assert.match(sql, /kind = 'fresh' and created_at > now\(\) - interval '3 hours'/);
  assert.match(sql, /kind = 'promo' and created_at > now\(\) - interval '24 hours'/);
});

test('the phone adds its own like to the count when the server does not have it yet', () => {
  const pro = read('lib/business-pro.ts');
  assert.match(pro, /if \(!notice\?\.id \|\| notice\.kind !== 'promo'\) return notice;/);
  assert.match(pro, /if \(!local \|\| notice\.liked\) return notice;/);
  assert.match(pro, /likes: \(notice\.likes \?\? 0\) \+ 1/);
  assert.match(pro, /id: row\.notice_id \?\? undefined/);
});

test('the card: double tap likes (never unlikes), the heart toggles, the business only sees how many', () => {
  const card = read('components/notice-card.tsx');
  // El mismo doble toque y el mismo corazón que las fotos de los platillos y las reseñas.
  assert.match(read('components/like-burst.tsx'), /export const DOUBLE_TAP_MS = 280;/);
  assert.match(card, /const tapImage = useDoubleTap\(/);
  assert.match(card, /<LikeBurst burst=\{burst\} \/>/);
  assert.match(card, /if \(!liked\) onToggleLike\?\.\(true\);/);
  assert.match(card, /onToggleLike\?\.\(!liked\)/);
  assert.match(card, /const canLike = mode === 'public' && promo && !!onToggleLike;/);
  assert.match(card, /const canShare = mode !== 'preview' && promo && !!onShare;/);
  // La vista previa no dibuja controles que no hacen nada.
  assert.match(card, /const withActions = showLikes \|\| canComment \|\| canShare;/);
  assert.match(card, /label: 'Compartir el aviso'/);
});

test('sharing sends the brand image with its text and the link to the place', () => {
  const share = read('lib/share-notice.ts');
  assert.match(share, /File\.downloadFileAsync\(image, new File\(Paths\.cache, name\), \{ idempotent: true \}\)/);
  assert.match(share, /Share\.share\(\{ url: uri, message \}\)/);
  assert.match(share, /Sharing\.shareAsync\(uri, \{ mimeType: 'image\/jpeg'/);
  assert.match(share, /patio:\/\/patio\/\$\{notice\.placeId\}/);
  assert.match(share, /track\('notice_shared'/);
});
