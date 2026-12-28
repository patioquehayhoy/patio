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
  const writes = [];
  const table = {
    upsert(row, options) { if (fail) return Promise.resolve({ error: { message: 'Network request failed' } }); writes.push({ op: 'upsert', row, options }); return Promise.resolve({ error: null }); },
    delete() {
      const filters = {};
      const chain = { eq(column, value) { filters[column] = value; if (Object.keys(filters).length < 2) return chain; if (fail) return Promise.resolve({ error: { message: 'Network request failed' } }); writes.push({ op: 'delete', filters }); return Promise.resolve({ error: null }); } };
      return chain;
    },
  };
  const supabase = {
    auth: { getSession: async () => ({ data: { session: user ? { user } : null } }) },
    from(name) { assert.equal(name, 'notice_likes'); return table; },
  };
  const storage = {
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) { values.set(key, value); },
  };
  const cache = {};
  const local = (file) => {
    if (cache[file]) return cache[file];
    const output = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', output)(requireModule, module, module.exports);
    cache[file] = module.exports;
    return module.exports;
  };
  function requireModule(id) {
    if (id === '@react-native-async-storage/async-storage') return { __esModule: true, default: storage };
    if (id === './storage-queue') return { withStorageLock: (_key, run) => run() };
    if (id === './sync-outbox') return { flushOutbox: async () => {}, pendingOutbox: async () => ({}) };
    if (id === './supabase') return { supabase };
    if (id === '@/lib/account-storage') return { activeLocalAccount: async () => user?.id ?? null };
    if (id === './place-outbox') return local('lib/place-outbox.ts');
    throw new Error(`Missing mock: ${id}`);
  }
  const api = local('lib/notice-likes.ts');
  const flush = () => local('lib/place-outbox.ts').flushPlaceOutbox();
  return { api, writes, values, flush, fail: (value) => { fail = value; } };
}

test('a like works without an account: it stays on the phone and nothing goes to the server', async () => {
  const { api, writes, flush } = load();
  await api.setNoticeLike(NOTICE, true);
  await flush();
  assert.deepEqual([...await api.getLikedNotices()], [NOTICE]);
  assert.deepEqual(writes, []);
  await api.setNoticeLike(NOTICE, false);
  assert.deepEqual([...await api.getLikedNotices()], []);
});

test('with an account the like also counts on the server, once, and can be taken back', async () => {
  const { api, writes, flush } = load({ user: { id: 'u1' } });
  await api.setNoticeLike(NOTICE, true);
  await flush();
  await api.setNoticeLike(NOTICE, false);
  await flush();
  assert.deepEqual(writes, [
    { op: 'upsert', row: { notice_id: NOTICE, user_id: 'u1' }, options: { ignoreDuplicates: true } },
    { op: 'delete', filters: { notice_id: NOTICE, user_id: 'u1' } },
  ]);
  // Los avisos de ejemplo nunca van al servidor.
  const demo = load({ user: { id: 'u1' } });
  await demo.api.setNoticeLike('demo-notice-demo-dev-1', true);
  await demo.flush();
  assert.deepEqual(demo.writes, []);
});

test('without signal the like waits on the phone and goes out later', async () => {
  const f = load({ user: { id: 'u1' }, fail: true });
  await f.api.setNoticeLike(NOTICE, true);
  await f.flush();
  assert.deepEqual(f.writes, []);
  f.fail(false);
  await f.flush();
  await f.flush();
  assert.equal(f.writes.length, 1, 'sent once');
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

// Quién le dio «me gusta» a tu promoción (Parco, 22 dic 2026; still
// docs/design/actividad-promocion-sintetizado-2026-12-22.png): Actividad, la campana, las caras sin
// «+N» y la cuenta corta en la frase.
const NEGOCIO = '3f0d8c4e-1b2a-4c5d-8e9f-0a1b2c3d4e5f';
const OLD_NOTICE = '9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d';
const compile = (file) => ts.transpileModule(read(file), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText;
const run = (file, mocks) => {
  const module = { exports: {} };
  new Function('require', 'module', 'exports', '__DEV__', compile(file))((id) => {
    if (id in mocks) return mocks[id];
    throw new Error(`Missing mock: ${id}`);
  }, module, module.exports, true);
  return module.exports;
};

function loadEvents(rows = []) {
  const calls = [];
  const supabase = {
    rpc: async (name, args) => { calls.push({ name, args }); return { data: rows, error: null }; },
    from: (name) => {
      assert.equal(name, 'special_notices');
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { body: '2x1 en tacos', image_path: null }, error: null }) }) }) };
    },
  };
  const api = run('lib/notice-like-events.ts', {
    '@/lib/supabase': { supabase },
    '@/lib/business-pro': {
      noticeImageUrl: (image) => (image ? `https://img/${image}` : null),
      getDemoBusinessPromo: () => ({ notice: { id: 'demo-own-promo', kind: 'promo', body: 'Agua de jamaica gratis con tu comida', image: 'https://x/promo.jpg', likes: 186 }, onFicha: true }),
    },
    '@/lib/business-demo': {
      DEMO_BUSINESS_ID: 'demo-mi-patio',
      getDemoBusinessSnapshot: () => ({ followers: Array.from({ length: 312 }, (_, index) => ({ name: `Vecino ${index}.` })) }),
    },
  });
  return { api, calls };
}

test('the business sees who liked its own promotions, through one guarded function', () => {
  const events = flat(read('supabase/migrations/20261222120000_me_gusta_de_la_promocion.sql'));
  assert.match(events, /language plpgsql stable security definer set search_path = public/);
  assert.match(events, /if not public\.puede\(target, 'operar'\) then raise exception 'not authorized' using errcode = '42501'; end if;/);
  assert.match(events, /where p\.negocio_id = target and p\.kind = 'promo'/);
  assert.match(events, /limit greatest\(1, least\(coalesce\(max_rows, 500\), 1000\)\)/);
  assert.match(events, /revoke all on function public\.notice_like_events\(uuid, integer, uuid\) from public, anon/);
  assert.match(events, /grant execute on function public\.notice_like_events\(uuid, integer, uuid\) to authenticated/);
  assert.doesNotMatch(events, /to anon|grant select/, 'the table stays closed: each person reads only their own');
  // «En tu ficha»: la misma regla de patio_highlights (promoción 24 horas, un aviso más nuevo la tapa).
  assert.match(events, /s\.kind = 'promo' and s\.created_at > now\(\) - interval '24 hours'/);
  assert.match(events, /s\.kind = 'fresh' and s\.created_at > now\(\) - interval '3 hours'/);
  assert.match(events, /order by s\.created_at desc limit 1/);
});

test('Actividad: one row per promotion with its total, the most recent person first', async () => {
  const at = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();
  const row = (fields) => ({ notice_id: NOTICE, notice_body: 'Agua de jamaica gratis', notice_image: 'a/promo.jpg', on_ficha: true, total: 186, avatar_url: null, ...fields });
  const { api, calls } = loadEvents([
    row({ liked_at: at(5), display_name: 'Ximena R.' }),
    row({ liked_at: at(9), display_name: null }),
    row({ liked_at: at(12), display_name: ' Paola H. ', avatar_url: 'https://a/paola.jpg' }),
    row({ notice_id: OLD_NOTICE, notice_body: '2x1 en tacos', notice_image: null, on_ficha: false, total: 3, liked_at: at(60 * 24 * 3 + 5), display_name: 'Brenda S.' }),
  ]);
  const events = await api.getNoticeLikeEvents(NEGOCIO);
  assert.deepEqual(calls, [{ name: 'notice_like_events', args: { target: NEGOCIO } }]);
  assert.deepEqual(events[0], {
    noticeId: NOTICE, body: 'Agua de jamaica gratis', image: 'https://img/a/promo.jpg', onFicha: true, count: 186,
    authors: [{ name: 'Ximena R.', avatarUrl: undefined }, { name: 'Paola H.', avatarUrl: 'https://a/paola.jpg' }], daysAgo: 0,
  });
  assert.equal(events[1].onFicha, false, 'after 24 hours it opens the «Me gusta» panel');
  assert.equal(events[1].daysAgo, 3);
  // Sin cuenta de negocio no se pregunta nada al servidor.
  assert.deepEqual(await loadEvents().api.getNoticeLikeEvents('demo-mi-patio'), []);
  // La campana: solo el más reciente.
  const bell = loadEvents([row({ liked_at: at(1), display_name: 'Ximena R.' })]);
  assert.ok(Date.now() - await bell.api.latestNoticeLikeAt(NEGOCIO) < 5 * 60000);
  assert.deepEqual(bell.calls[0].args, { target: NEGOCIO, max_rows: 1 });
  // El panel de una promoción sin «me gusta» sigue diciendo cuál es.
  const empty = await loadEvents().api.getNoticeLikeDetail(NEGOCIO, OLD_NOTICE);
  assert.equal(empty.body, '2x1 en tacos');
  assert.equal(empty.count, 0);
});

test('the example business: its promotion of today with 186 likes from 186 different people', () => {
  const [event] = loadEvents().api.demoNoticeLikeEvents();
  assert.equal(event.count, 186);
  assert.equal(event.authors.length, 186);
  assert.equal(new Set(event.authors.map((author) => author.name)).size, 186);
  assert.deepEqual(event.authors.slice(0, 3).map((author) => author.name), ['Ximena R.', 'Paola H.', 'Brenda S.']);
  assert.equal(event.onFicha, true);
  assert.match(read('lib/business-pro.ts'), /return \{ notice: demoBusinessPromo\(\), onFicha: !demoOwnNotice \};/, 'a notice you send covers it');
});

function loadFeed({ latestPromoLike = 0, seen = null } = {}) {
  const values = new Map(seen == null ? [] : [['@patio_activity_seen_at', String(seen)]]);
  const chain = { select: () => chain, eq: () => chain, order: () => chain, limit: () => chain, maybeSingle: async () => ({ data: null }) };
  return run('lib/activity-feed.ts', {
    '@react-native-async-storage/async-storage': { __esModule: true, default: { getItem: async (key) => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value); } } },
    '@/lib/compact-count': run('lib/compact-count.ts', {}),
    '@/lib/notice-like-events': { latestNoticeLikeAt: async () => latestPromoLike },
    '@/lib/supabase': { supabase: { from: () => chain } },
    './dev-new-business': { isNewBusinessDemo: () => false },
  });
}

test('who liked it, synthesized like Instagram and YouTube: two names and the short count', () => {
  const { formatLikeAuthors } = loadFeed();
  const three = ['Ximena R.', 'Paola H.', 'Brenda S.'];
  assert.equal(formatLikeAuthors(['Ximena R.']), 'Ximena R.');
  assert.equal(formatLikeAuthors(three.slice(0, 2)), 'Ximena R. y Paola H.');
  assert.equal(formatLikeAuthors(three), 'Ximena R., Paola H. y 1 más');
  assert.equal(formatLikeAuthors(three, 18), 'Ximena R., Paola H. y 16 más');
  assert.equal(formatLikeAuthors(three, 186), 'Ximena R., Paola H. y 184 más');
  assert.equal(formatLikeAuthors(three, 1234), 'Ximena R., Paola H. y 1.2k más');
  assert.equal(formatLikeAuthors(three, 12480), 'Ximena R., Paola H. y 12.5k más');
  assert.equal(formatLikeAuthors(three, 12480, true), 'Ximena R., Paola H. y 12,478 más', 'VoiceOver says the whole number');
  assert.equal(formatLikeAuthors(['Ximena R.'], 5), 'Ximena R. y 4 más', 'who has no public name still counts');
  assert.equal(formatLikeAuthors([], 0), '');
});

test('the bell lights up with a new like on your promotion, and the example business shows it until Actividad', async () => {
  assert.equal(await loadFeed({ latestPromoLike: Date.now(), seen: Date.now() - 60000 }).hasUnseenActivity(NEGOCIO), true);
  assert.equal(await loadFeed({ latestPromoLike: Date.now() - 120000, seen: Date.now() - 60000 }).hasUnseenActivity(NEGOCIO), false);
  const demo = loadFeed();
  assert.equal(await demo.hasUnseenActivity(''), true);
  await new Promise((resolve) => setTimeout(resolve, 2));
  await demo.markActivitySeen();
  assert.equal(await demo.hasUnseenActivity(''), false);
});

test('the faces go without «+N» (it does not fit in the circle) and two never sit under the heart', () => {
  const stack = read('components/like-avatar-stack.tsx');
  assert.match(stack, /const visible = authors\.slice\(0, MAX_VISIBLE\);/);
  assert.match(stack, /const MAX_VISIBLE = 3;/);
  assert.doesNotMatch(stack, /overflow|`\+\$\{/);
  assert.match(stack, /\[\{ left: 0, top: size - c, circle: c \}, \{ left: size - c, top: 0, circle: c \}\]/);
});

test('Actividad shows the promotion with its image and takes you to your ficha or to who liked it', () => {
  const activity = read('app/resenas.tsx');
  // Llega junto con las reseñas y los «me gusta» de platillos: Actividad abre completa.
  assert.match(activity, /getNoticeLikeEvents\(fonditaId\),\n {4}\]\)\.then\(\(\[nextReviews, nextDishLikes, nextPromoLikes\]\) => \{/);
  assert.match(activity, /setPromoLikes\(nextPromoLikes\);/);
  assert.match(activity, /setPromoLikes\(demoNoticeLikeEvents\(\)\)/);
  assert.match(activity, /key: `promo-\$\{event\.noticeId\}-\$\{event\.count\}`/, 'a new like lights the row again');
  assert.match(activity, /author: formatLikeAuthors\(event\.authors\.map\(\(a\) => a\.name\), event\.count\)/);
  assert.match(activity, /\? ` \$\{liked\} tu promoción`/);
  assert.match(activity, /const photo = item\.kind === 'promo' \? item\.image \?\? undefined/);
  // Mi Patio es una pestaña: se abre como si la tocaras abajo (lib/navigation), nunca encima.
  assert.match(activity, /if \(item\.onFicha\) openTab\('\/mi-patio', \{ aviso: item\.noticeId \}\);\s*else router\.push\(\{ pathname: '\/me-gusta', params: \{ aviso: item\.noticeId \} \}\);/);
  assert.match(activity, /const hasReal = !!getFonditaId\(\) &&/, 'the example business keeps its reviews and dishes');
  assert.match(read('app/mi-patio.tsx'), /focusNotice=\{aviso\}/);
  assert.match(read('app/patio/[id].tsx'), /if \(!focusNotice\) \{ focusedNotice\.current = null; return; \}/);
  const panel = read('app/me-gusta.tsx');
  assert.match(panel, /' · ya no está en tu ficha'/);
  assert.match(panel, /icon=\{aviso \? 'megaphone-outline' : 'restaurant-outline'\}/);
});
