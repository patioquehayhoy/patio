/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// Tocar una foto o una reseña en un perfil se queda en el perfil (Parco, 3 dic 2026: «no debe
// irse a la ficha directo; ya como segunda acción, sí»). La ficha abre sin foto grande.

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
function load(relative) {
  const output = ts.transpileModule(read(relative), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)(() => ({}), module, module.exports);
  return module.exports;
}

test('the profile never jumps to a place: photos and reviews open the posts, on the one tapped', () => {
  const profile = read('app/foodie/[id].tsx');
  assert.doesNotMatch(profile, /pathname: '\/patio\/\[id\]'/);
  assert.doesNotMatch(profile, /platillo:/);
  assert.match(profile, /onPress=\{\(\) => openPost\(review, index\)\}/);
  assert.match(profile, /onPress=\{\(\) => openPost\(review\)\}/);
  assert.match(profile, /pathname: '\/foodie\/publicaciones'/);
  assert.match(profile, /desde: review\.reviewId, foto: String\(photo\)/);
  assert.match(read('app/_layout.tsx'), /name="foodie\/publicaciones"/);
});

test('the place is the second action and opens its ficha plain, without a big photo', () => {
  const screen = read('app/foodie/publicaciones.tsx');
  assert.match(screen, /onOpenPlace=\{\(\) => router\.push\(\{ pathname: '\/patio\/\[id\]', params: \{ id: review\.placeId \} \}\)\}/);
  // Comentar también se queda en el perfil: abre los comentarios de esa reseña.
  assert.match(screen, /onComment=\{\(\) => router\.push\(\{ pathname: '\/comentarios\/\[id\]', params: \{ id: review\.reviewId, autor: id,/);
  assert.match(read('app/_layout.tsx'), /name="comentarios\/\[id\]"/);
  // El platillo escrito sobre la foto lleva a ese platillo en la ficha, sin foto grande.
  assert.match(screen, /onOpenDish=\{\(dish\) => router\.push\(\{ pathname: '\/patio\/\[id\]', params: \{ id: review\.placeId, platillo: dish \} \}\)\}/);
  // Lo propio no se da «me gusta».
  assert.match(screen, /onToggleLike=\{own \? undefined :/);
  const post = read('components/review-post.tsx');
  assert.match(post, /<Row title=\{review\.placeName\} strong sub=\{date\} chevron onPress=\{onOpenPlace\}/);
  assert.match(post, /<PostActions/);
  // Dos toques dan «me gusta» y nunca lo quitan.
  assert.match(post, /if \(!like\.mine\) onToggleLike\(true\);/);
  assert.match(post, /<LikeBurst burst=\{burst\} \/>/);
  assert.match(post, /onPress=\{\(\) => onOpenDish\(photo\.dish!\)\}/);
  assert.match(post, /pointerEvents="box-none"/);
});

test('a demo review counts the same likes and comments in the ficha and in the profile', () => {
  const ficha = read('app/patio/[id].tsx');
  const screen = read('app/foodie/publicaciones.tsx');
  for (const source of [ficha, screen]) {
    assert.match(source, /demoReviewLikes\(/);
    assert.match(source, /shareReview\(\{/);
  }
  assert.match(ficha, /demoReviewThread\(/);
  assert.match(screen, /demoReviewThreadCount\(/);
  assert.match(read('lib/review-thread.ts'), /demoReviewThread\(\{ userId: review\.authorId, stars: review\.stars \}/);
  assert.doesNotMatch(ficha, /SYNTHETIC_THREAD_NAMES|Share\.share/);
  const { demoReviewLikes, demoReviewThread } = load('lib/demo-review-social.ts');
  assert.equal(demoReviewLikes({ userId: 'demo-critical-1', stars: 2 }), 14);
  assert.equal(demoReviewLikes({ userId: 'demo-x', stars: 4, photos: [{ url: 'https://x/a.jpg?v=dev6-0' }] }), 12480);
  assert.equal(demoReviewLikes({ userId: '7c1e1c52-6a0b-4d55-9a57-2f5c2c4d0b11', stars: 5 }), 0);
  assert.equal(demoReviewThread({ userId: 'demo-critical-1', stars: 2 }, 'k', 'Fondita').length, 4);
  const once = demoReviewThread({ userId: 'demo-dev1-5', stars: 5 }, 'a', 'Fondita');
  assert.deepEqual(demoReviewThread({ userId: 'demo-dev1-5', stars: 5 }, 'b', 'Fondita').length, once.length);
  assert.deepEqual(demoReviewThread({ userId: '7c1e1c52-6a0b-4d55-9a57-2f5c2c4d0b11', stars: 5 }, 'k', 'Fondita'), []);
});

test('the business reply counts as a comment, as in the ficha', () => {
  const ratings = read('lib/ratings.ts');
  assert.match(ratings, /id,negocio_id,stars,note,created_at,business_reply,business_replied_at,review_photos/);
  assert.match(read('app/foodie/publicaciones.tsx'), /\(commentCounts\[review\.reviewId\] \?\? 0\) \+ \(review\.businessReply \? 1 : 0\)/);
  assert.match(read('lib/review-comments.ts'), /export async function getReviewCommentCounts/);
});

test('the comments of a review show the business reply first and never call you «Tú»', () => {
  const thread = read('lib/review-thread.ts');
  assert.match(thread, /return \[\.\.\.officialReply\(review\), \.\.\.comments\.map/);
  assert.match(thread, /author: comment\.mine && comment\.author === 'Tú' \? me\?\.name \?\? comment\.author : comment\.author/);
  assert.match(read('lib/review-comments.ts'), /const author = byPatio \? patio\.name : profile\?\.display_name\?\.trim\(\) \|\| \(mine \? 'Tú' : undefined\);/);
});

test('arriving at a review from Actividad lands on it in the ficha, also with demo reviews', () => {
  const ficha = read('app/patio/[id].tsx');
  assert.match(ficha, /fetchedReviews\.find\(\(review\) => !review\.reviewId && focusReview\.startsWith\(`\$\{review\.userId\}-`\)\)/);
});

test('searching a dish lands on it in the ficha without opening its photos big', () => {
  const ficha = read('app/patio/[id].tsx');
  const effect = ficha.slice(ficha.indexOf('const focusedDish = useRef'), ficha.indexOf('const focusedReview = useRef'));
  assert.match(effect, /scrollRef\.current\?\.scrollTo\(/);
  assert.doesNotMatch(effect, /openDishPhotos/);
  assert.match(read('app/explorar.tsx'), /params: \{ id: match\.patio\.id, platillo: match\.item\.name \}/);
});
