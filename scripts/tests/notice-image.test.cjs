/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

// Imagen del aviso especial (migración 20261203100000, send-special-notice y la ficha).

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const flat = (text) => text.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toLowerCase();
const sql = flat(read('supabase/migrations/20261203100000_imagen_en_avisos.sql'));
const fn = read('supabase/functions/send-special-notice/index.ts');

test('the image lives in a public bucket, written only into the uploader folder', () => {
  assert.match(sql, /values \('notice-images', 'notice-images', true, 5242880, array\['image\/jpeg'\]\)/);
  assert.match(sql, /for insert to authenticated with check \(bucket_id = 'notice-images' and \(storage\.foldername\(name\)\)\[1\] = auth\.uid\(\)::text\)/);
  assert.match(sql, /for delete to authenticated using \(bucket_id = 'notice-images' and \(storage\.foldername\(name\)\)\[1\] = auth\.uid\(\)::text\)/);
  assert.doesNotMatch(sql, /for update to authenticated using \(bucket_id = 'notice-images'/, 'an image is never replaced under the same name');
  assert.match(sql, /image_path text check \(image_path is null or image_path ~ '\^\[0-9a-f-\]\{36\}\/\[0-9a-f-\]\{36\}\\\.jpg\$'\)/);
});

test('the function only accepts an image from the sender folder and that really exists', () => {
  assert.match(fn, /new RegExp\(`\^\$\{user\.id\}\/\[0-9a-f-\]\{36\}\\\\\.jpg\$`\)\.test\(imagePath\)/);
  assert.match(fn, /storage\.from\('notice-images'\)\.list\(folder, \{ search: file, limit: 1 \}\)/);
  assert.match(fn, /found\?\.some\(\(item\) => item\.name === file\)/);
  assert.match(fn, /image_path: imagePath/);
  // La revisión de Pro y del cupo va antes de aceptar la imagen.
  assert.ok(fn.indexOf("rpc('has_pro'") < fn.indexOf("storage.from('notice-images')"));
  assert.ok(fn.indexOf('MONTHLY_NOTICES)') < fn.indexOf("storage.from('notice-images')"));
});

test('the ficha receives the image and «Recién salido» for three hours', () => {
  assert.match(sql, /returns table \(featured_dish text, notice_body text, notice_at timestamptz, notice_kind text, notice_image text\)/);
  assert.match(sql, /s\.body, s\.created_at, s\.kind, s\.image_path/);
  assert.match(sql, /kind = 'fresh' and created_at > now\(\) - interval '3 hours'/);
  assert.match(sql, /kind = 'promo' and created_at > now\(\) - interval '24 hours'/);
  assert.match(sql, /grant execute on function public\.patio_highlights\(uuid\) to anon, authenticated/);
  const pro = read('lib/business-pro.ts');
  assert.match(pro, /image: noticeImageUrl\(row\.notice_image\)/);
  assert.match(pro, /getPublicUrl\(path\)/);
});

test('the app crops to a square of at most 1080 and never overwrites an image', () => {
  const upload = read('lib/notice-image.ts');
  assert.match(upload, /NOTICE_IMAGE_SIDE = 1080/);
  assert.match(upload, /if \(width !== height\) actions\.push\(\{ crop: centerSquare\(width, height\) \}\)/);
  assert.match(upload, /upsert: false/);
  assert.match(upload, /`\$\{auth\.user\.id\}\/\$\{randomId\(\)\}\.jpg`/);
});

test('the ficha, Mi Patio and the preview draw the same card: image edge to edge, clipped by the card corner', () => {
  const card = read('components/notice-card.tsx');
  assert.match(card, /noticeImage: \{ width: '100%', aspectRatio: 1 \}/);
  assert.match(card, /noticeWithImage: \{ overflow: 'hidden' \}/);
  assert.match(card, /noticeRow: \{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: Layout\.inset \}/);
  assert.match(card, /borderRadius: Radius\.sheet - Layout\.screen/);
  const ficha = read('app/patio/[id].tsx');
  const editor = read('app/aviso-especial.tsx');
  // La vista previa de «Aviso especial» (y de «Avisar») la dibuja la barra fija compartida.
  const bar = read('components/notice-compose.tsx');
  assert.match(ficha, /<NoticeCard[\s\S]*?mode=\{own \? 'own' : 'public'\}/);
  assert.match(bar, /<NoticeCard [^>]*mode="preview"/);
  assert.match(editor, /<NoticeBar /);
  for (const source of [ficha, editor, bar]) assert.doesNotMatch(source, /noticeImage:/, 'the card is drawn only by components/notice-card');
});
