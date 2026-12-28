const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '../..', file), 'utf8');
const sql = read('supabase/migrations/20261228140000_privado_como_instagram.sql');

test('perfil privado: el servidor cierra reseñas, «me gusta», seguidos y listas del perfil', () => {
  assert.match(sql, /"private authors reviews hidden" on public\.reviews as restrictive for select to anon, authenticated/);
  assert.match(sql, /can_view_profile_content\(followed_id\) and public\.can_view_profile_content\(follower_id\)/);
  // Quién sigue un lugar sale completo, privados incluidos, como en Instagram (28 dic 2026).
  assert.doesNotMatch(sql, /public\.can_view_in_place\(sp\.user_id, target\)/);
  for (const table of ['dish_likes', 'review_likes', 'review_comment_likes', 'notice_comment_likes']) {
    assert.doesNotMatch(sql, new RegExp(`on public\\.${table} for select\\s*using \\(true\\)`));
  }
  assert.match(sql, /c\.visibility <> 'public' or public\.can_view_profile_content\(c\.owner_id\)/);
});

test('la calificación y los «me gusta» siguen contando a todos', () => {
  for (const fn of ['review_summary', 'place_spend', 'review_like_counts', 'review_comment_like_counts', 'notice_comment_like_counts']) {
    const body = sql.slice(sql.indexOf(`function public.${fn}(`));
    assert.match(body.slice(0, body.indexOf('$$;')), /security definer/, fn);
  }
  assert.match(read('lib/review-likes.ts'), /serverLikeCounts\('review_like_counts'/);
  assert.match(read('lib/review-comments.ts'), /serverLikeCounts\('review_comment_like_counts'/);
  assert.match(read('lib/notice-comments.ts'), /serverLikeCounts\('notice_comment_like_counts'/);
});
