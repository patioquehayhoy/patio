/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// Comentar el aviso especial y el ícono de compartir de toda la app (Parco, 3 dic 2026).

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const flat = (text) => text.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();
function load(relative) {
  const output = ts.transpileModule(read(relative), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)(() => ({}), module, module.exports);
  return module.exports;
}
const sql = flat(read('supabase/migrations/20261203130000_comentarios_en_avisos.sql'));

test('notice comments follow the review comments: one level, filtered, blocked people hidden', () => {
  assert.match(sql, /notice_id uuid not null references public\.special_notices\(id\) on delete cascade/);
  assert.match(sql, /char_length\(btrim\(body\)\) between 1 and 280/);
  assert.match(sql, /if parent_parent is not null then new\.parent_id := parent_parent; end if;/);
  assert.match(sql, /perform public\.moderation_assert\(new\.body\);/);
  assert.match(sql, /as restrictive for select to authenticated using \(not public\.is_blocked_by\(auth\.uid\(\), user_id\)\)/);
  assert.match(sql, /revoke all on public\.notice_comments, public\.notice_comment_likes from public, anon, authenticated/);
});

test('only people with a profile, or the business on its own notice, comment; only promotions', () => {
  assert.match(sql, /for insert to authenticated with check \( user_id = auth\.uid\(\) and exists \(select 1 from public\.special_notices s where s\.id = notice_id and s\.kind = 'promo'\)/);
  assert.match(sql, /p\.setup_completed/);
  assert.match(sql, /public\.puede\(s\.negocio_id, 'operar'\)/);
  // Borra quien lo escribió o el negocio del aviso.
  assert.match(sql, /for delete to authenticated using \( user_id = auth\.uid\(\) or exists \(select 1 from public\.special_notices s where s\.id = notice_id and public\.puede\(s\.negocio_id, 'operar'\)\) \)/);
  assert.match(sql, /'comment', 'notice_comment'\)\)/);
  assert.match(sql, /notice_comments integer/);
});

test('a comment reaches the business and a reply reaches who wrote the comment; the push opens the comments', () => {
  const fn = read('supabase/functions/send-community-notification/index.ts');
  assert.match(fn, /body\.kind === 'notice_comment'/);
  assert.match(fn, /from\('notice_comments'\)\s*\.update\(\{ notified_at: now \}\)/);
  assert.match(fn, /teamUserIds\(admin, fondita\)/);
  assert.match(fn, /Comentó tu aviso: /);
  assert.match(fn, /type: 'notice_comment', patioId: notice\.negocio_id, noticeId: comment\.notice_id/);
  const { routeForNotification } = load('lib/notification-routes.ts');
  assert.deepEqual(
    routeForNotification({ type: 'notice_comment', patioId: 'p1', noticeId: 'n1' }),
    { pathname: '/aviso/[id]', params: { id: 'n1', lugar: 'p1' } },
  );
  assert.deepEqual(routeForNotification({ type: 'notice_comment', patioId: 'p1' }), { pathname: '/patio/[id]', params: { id: 'p1' } });
});

test('the notice and the reviews draw comments with the same piece', () => {
  const ficha = read('app/patio/[id].tsx');
  // Un solo panel de comentarios: el del aviso y el de una reseña desde un perfil.
  const shared = read('components/comments-panel.tsx');
  for (const source of [ficha, shared]) {
    assert.match(source, /<CommentItem/);
    assert.match(source, /<CommentComposer/);
    assert.match(source, /<CommentList/);
    assert.match(source, /<CommentReplies>/);
    assert.doesNotMatch(source, /reviewThreadBubble|reviewReplyInput/);
  }
  const notice = read('app/aviso/[id].tsx');
  const review = read('app/comentarios/[id].tsx');
  for (const screen of [notice, review]) {
    assert.match(screen, /<CommentsPanel</);
    assert.doesNotMatch(screen, /<CommentItem|<CommentComposer|TextInput/);
  }
  assert.match(notice, /await reportContent\('notice_comment', comment\.id, reason\)/);
  assert.match(notice, /canDelete: \(comment\) => comment\.mine \|\| own,/);
  // En una reseña, el negocio no borra lo de sus clientes: solo quien lo escribió o quien reseñó.
  assert.match(review, /reportContent\('comment', comment\.id, reason\)/);
  assert.match(review, /&& \(comment\.mine \|\| reviewMine\)/);
});

test('comments open in a full panel of only comments, like Facebook — never a sheet over the post', () => {
  const layout = read('app/_layout.tsx');
  for (const name of ['aviso/\\[id\\]', 'comentarios/\\[id\\]']) {
    assert.match(layout, new RegExp(`name="${name}" options=\\{\\{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' \\}\\}`));
  }
  const panel = read('components/comments-panel.tsx');
  // «Comentarios» arriba con su ✕; el campo fijo abajo, encima del teclado.
  assert.match(panel, /<NavBar title="Comentarios" onBack=\{close\} icon="close" backLabel="Cerrar" \/>/);
  assert.match(panel, /<KeyboardAvoidingView behavior=\{Platform\.OS === 'ios' \? 'padding' : undefined\}/);
  // Parco detesta las hojas que suben a medias con vidrio: nada de eso aquí.
  assert.doesNotMatch(panel, /BlurView|SheetGrabber|SHEET_SPRING|PanResponder|transparent/);
  // Solo la conversación: sin repetir lo que se comenta.
  assert.doesNotMatch(panel, /caption|<Group/i);
});

test('like, comment, share: the same order and the same share arrow everywhere', () => {
  const row = read('components/post-actions.tsx');
  const like = row.indexOf("name={like.mine ? 'heart' : 'heart-outline'}");
  const comment = row.indexOf('name="chatbubble-outline"');
  const share = row.indexOf('name="arrow-redo-outline"');
  assert.ok(like > 0 && like < comment && comment < share, 'like, comment, share');
  // La misma fila en el aviso y en las reseñas.
  assert.match(read('components/notice-card.tsx'), /<PostActions/);
  assert.match(read('app/patio/[id].tsx'), /<PostActions\s+style=\{s\.reviewActions\}/);
  assert.doesNotMatch(read('app/patio/[id].tsx'), /reviewActionText|justifyContent: 'space-between' \}\,\n\s+reviewAction:/);
  // «Compartir» es la flecha curva de YouTube, Facebook y TikTok: nunca la caja de archivo.
  const files = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) files.push(rel);
    }
  })('app');
  (function walk(dir) {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) files.push(rel);
    }
  })('components');
  const boxes = files.filter((file) => /share-outline|share-social|square\.and\.arrow\.up/.test(read(file)));
  assert.deepEqual(boxes, []);
});

test('signing in from the comments comes back to them', () => {
  const auth = read('lib/auth-links.ts');
  assert.match(auth, /\|aviso\|avisos\|comentarios\|/);
});

test('the comment field sits centered and its send button goes gray when it cannot send', () => {
  const composer = require('node:fs').readFileSync(require('node:path').resolve(__dirname, '../../components/comment-thread.tsx'), 'utf8');
  assert.match(composer, /input: \{ flex: 1, paddingVertical: 0, paddingHorizontal: 12, fontSize: 15,/, 'like the search field: fixed height, no vertical padding, its own size');
  assert.match(composer, /style=\{\[s\.input, \{ height \}\]\}/);
  assert.match(composer, /off && \{ backgroundColor: theme\.fill \}/, 'off is gray, never a washed-out orange');
  assert.doesNotMatch(composer, /opacity: 0\.35/);
});
