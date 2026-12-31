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

test('the profile is laid out like Instagram: photo beside the numbers, icon tabs, an edge-to-edge grid', () => {
  const profile = read('app/foodie/[id].tsx');
  // Su foto a la izquierda (80, sin verse tosca) y, a su lado, su nombre y sus números.
  assert.match(profile, /const AVATAR = 80;/);
  // Mientras sube tu foto, la que elegiste con el velo (components/busy).
  assert.match(profile, /<AvatarCircle name=\{author\.name\} avatarUrl=\{photoPreview \?\? profile\.avatar_url\} size=\{AVATAR\}/);
  assert.match(profile, /identity: \{ flexDirection: 'row', alignItems: 'center', gap: 16 \}/);
  // Un ícono por sección con su rayita, y la cuadrícula de orilla a orilla con cuadros de 3:4.
  assert.match(profile, /<IconTabs style=\{s\.sections\} value=\{section\} onChange=\{setPicked\} options=\{SECTIONS\} onLayout=/);
  // Tocar «reseñas» en sus números baja a sus reseñas, como «publicaciones» en Instagram; seguidores
  // y seguidos abren la lista (Parco, 22 dic 2026).
  assert.match(profile, /\[counts\.reviews, counts\.reviews === 1 \? 'reseña' : 'reseñas', 'resenas'\]/);
  assert.match(profile, /onPress=\{list === 'resenas' \? showReviews : \(\) => router\.push\(\{ pathname: '\/foodie\/seguidores'/);
  assert.match(profile, /setPicked\('resenas'\);\s+scrollRef\.current\?\.scrollTo\(\{ y: tabsY\.current - covered\.current, animated: true \}\);/);
  assert.match(profile, /key: 'fotos', label: 'Fotos', icon: 'cuadricula', iconOn: 'cuadricula'/, 'Fotos: the 3×3 grid icon, like Instagram');
  // Reseñas primero (Parco y Jev, 22 dic 2026): una reseña sin foto no sale en Fotos. Abre en la
  // primera que tiene algo y, sin nada, en la primera.
  const order = [...profile.matchAll(/\{ key: '(resenas|fotos|listas)', label:/g)].map((match) => match[1]);
  assert.deepEqual(order, ['resenas', 'fotos', 'listas']);
  assert.match(profile, /picked \?\? SECTIONS\.find\(\(\{ key \}\) => filled\[key\]\)\?\.key \?\? SECTIONS\[0\]\.key/);
  // Sus listas son las que puso en su perfil («Agregar al perfil», como Spotify), en las dos listas.
  assert.match(profile, /\.eq\('visibility', 'public'\)/);
  for (const file of ['app/coleccion/[id].tsx', 'components/foodie-filter-bar.tsx']) {
    const menu = read(file);
    assert.match(menu, /label: 'Agregar al perfil', icon: 'person-add-outline'/, file);
    assert.match(menu, /label: 'Quitar del perfil', icon: 'person-remove-outline'/, file);
    assert.match(menu, /setCollectionOnProfile\(/, file);
  }
  // Mientras carga, la forma enseña una reseña, la primera pestaña.
  assert.match(read('components/placeholder.tsx'), /<View style=\{s\.profilePosts\}><PostShape \/><\/View>/);
  // Los tres números juntos bajo el nombre, sin estirarse a lo ancho, en 15 sobre 13 (Parco,
  // 3 dic 2026: repartidos y en 17/15 eran «columnotas numerotes»).
  assert.match(profile, /name: \{ \.\.\.Type\.row \}/);
  assert.match(profile, /stats: \{ flexDirection: 'row', gap: 24, marginTop: 4 \}/);
  assert.match(profile, /stat: \{ flexShrink: 1, minWidth: 0 \}/);
  assert.match(profile, /statValue: \{ \.\.\.Type\.body, fontWeight: '700', fontVariant: \['tabular-nums'\] \}/);
  assert.match(profile, /statLabel: \{ \.\.\.Type\.note \}/);
  assert.doesNotMatch(profile, /Segmented|Radius\.row/);
  assert.match(profile, /const GRID_GAP = 2;/);
  assert.match(profile, /const TILE_RATIO = 4 \/ 3;/);
  // Tocar una foto se queda en el perfil: crece desde su cuadro hasta sus reseñas.
  assert.match(profile, /onPress=\{\(\) => \{ void openPost\(review, index\); \}\}/);
  assert.match(profile, /await beginZoom\(zoomName, `\$\{review\.reviewId\}:\$\{photo\}`\);/);
  assert.match(profile, /pathname: '\/foodie\/publicaciones'/);
  assert.match(profile, /desde: review\.reviewId, foto: String\(photo\)/);
  // Sus reseñas, en su pestaña, son las mismas publicaciones.
  assert.match(profile, /<ReviewPost\s/);
  assert.match(read('components/choice.tsx'), /export function IconTabs/);
});

test('a review is a post like Instagram: who and the place on top, the photo edge to edge, no box', () => {
  const screen = read('app/foodie/publicaciones.tsx');
  assert.match(screen, /onOpenPlace=\{\(\) => router\.push\(\{ pathname: '\/patio\/\[id\]', params: \{ id: review\.placeId \} \}\)\}/);
  // Comentar también se queda en el perfil: abre los comentarios de esa reseña.
  assert.match(screen, /onComment=\{\(\) => router\.push\(\{ pathname: '\/comentarios\/\[id\]', params: \{ id: review\.reviewId, autor: id,/);
  assert.match(read('app/_layout.tsx'), /name="comentarios\/\[id\]"/);
  // El platillo escrito sobre la foto lleva a ese platillo en la ficha, sin foto grande.
  assert.match(screen, /onOpenDish=\{\(dish\) => router\.push\(\{ pathname: '\/patio\/\[id\]', params: \{ id: review\.placeId, platillo: dish \} \}\)\}/);
  // Lo propio no se da «me gusta».
  assert.match(screen, /onToggleLike=\{own \? undefined :/);
  // Las fotos viven en su pieza (components/post-photos), la misma del menú de hoy en «Hoy».
  const post = read('components/review-post.tsx') + read('components/post-photos.tsx');
  assert.match(post, /style=\{s\.head\} onPress=\{onOpenPlace\}/);
  assert.match(post, /<AvatarCircle name=\{author\.name\}/);
  assert.doesNotMatch(post, /<Group|<Row/);
  assert.match(post, /export const POST_PHOTO_RATIO = 5 \/ 4;/);
  assert.match(post, /<PostActions/);
  // Dos renglones y «más»; «Ver los 2 comentarios»; la fecha.
  assert.match(post, /<Text style=\{s\.captionMore\}>más<\/Text>/);
  assert.match(post, /`Ver los \$\{comments\.toLocaleString\('es-MX'\)\} comentarios`/);
  // Dos toques dan «me gusta» y nunca lo quitan.
  assert.match(post, /if \(!like\.mine\) onToggleLike\(true\);/);
  assert.match(post, /<LikeBurst burst=\{burst\} \/>/);
  assert.match(post, /onPress=\{\(\) => onOpenDish\(photo\.dish!\)\}/);
  assert.match(post, /pointerEvents="box-none"/);
});

test('the zoom: the photo grows from its tile and goes back to the tile you are on', () => {
  // La ruta se dibuja encima del perfil, que sigue abajo.
  assert.match(read('app/_layout.tsx'), /name="foodie\/publicaciones" options=\{\{ headerShown: false, presentation: 'transparentModal', animation: 'none'/);
  const screen = read('app/foodie/publicaciones.tsx');
  assert.match(screen, /const start = useRef\(takeZoom\(zoomName\)\)\.current;/);
  assert.match(screen, /await zoom\.open\(next\);/);
  // Al cerrar: la reseña y la foto que se ven ahora, su cuadro a la vista, y de vuelta.
  assert.match(screen, /await source\.reveal\?\.\(key\);/);
  assert.match(screen, /await zoom\.close\(next\);/);
  assert.match(screen, /BackHandler\.addEventListener\('hardwareBackPress'/);
  assert.match(screen, /<NavBar title="Reseñas" onBack=\{\(\) => \{ void dismiss\(\); \}\} \/>/);
  assert.match(screen, /<ZoomFlight flight=\{zoom\.flight\} progress=\{zoom\.progress\} \/>/);
  const flight = read('components/zoom-flight.tsx');
  // El resorte de la app; con Reducir movimiento, solo se desvanece (como pide Apple).
  assert.match(flight, /Animated\.spring\(progress, \{ toValue, \.\.\.ZOOM_SPRING \}\)/);
  // El resorte por defecto que Apple documenta (SwiftUI «smooth»): 0.5 s, sin rebote.
  const motion = read('lib/sheet-motion.ts');
  assert.match(motion, /stiffness: \(2 \* Math\.PI \/ 0\.5\) \*\* 2,/);
  assert.match(motion, /damping: \(4 \* Math\.PI\) \/ 0\.5,/);
  // Reducir movimiento sale de una sola pieza para toda la app (lib/use-reduce-motion).
  assert.match(flight, /import \{ useReduceMotion \} from '@\/lib\/use-reduce-motion';/);
  assert.match(read('lib/use-reduce-motion.ts'), /AccessibilityInfo\.isReduceMotionEnabled\(\)/);
  assert.match(flight, /Animated\.divide\(scaleY, scaleX\)/);
  const registry = read('lib/zoom-transition.ts');
  assert.match(registry, /export function useZoomSource/);
  assert.match(read('app/foodie/[id].tsx'), /useZoomSource\(zoomName, zoom\);/);
});

test('a demo review counts the same likes and comments in the ficha and in the profile', () => {
  const ficha = read('app/patio/[id].tsx');
  const posts = read('lib/use-review-posts.ts');
  assert.match(ficha, /demoReviewLikes\(/);
  assert.match(posts, /demoReviewLikes\(/);
  for (const source of [ficha, read('app/foodie/publicaciones.tsx'), read('app/foodie/[id].tsx')]) assert.match(source, /shareReview\(\{/);
  assert.match(ficha, /demoReviewThread\(/);
  assert.match(posts, /demoReviewThreadCount\(/);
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
  assert.match(read('lib/use-review-posts.ts'), /\(commentCounts\[review\.reviewId\] \?\? 0\) \+ \(review\.businessReply \? 1 : 0\)/);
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
  assert.match(read('app/explorar.tsx'), /placeHref\(match\.patio, where\.key, match\.section === 'LUGAR' \? \{\} : \{ platillo: match\.item\.name \}\)/);
});
