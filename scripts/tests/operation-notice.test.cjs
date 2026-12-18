/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
function load(relative) {
  const output = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)((id) => (id === '@/lib/horario' ? load('lib/horario.ts') : { supabase: {} }), module, module.exports);
  return module.exports;
}
const app = load('lib/operation-notice.ts');
const server = load('supabase/functions/_shared/operation-notice.ts');

test('the app preview and the server write exactly the same notice', () => {
  const cases = [['late', '20:00'], ['late', '13:00'], ['late', '13:30'], ['early', '16:00'], ['early', '00:15'], ['early', '12:00'],
    ['closed', null], ['soldout', null], ['late', null], ['late', '25:00'], ['late', '8:00']];
  for (const [kind, time] of cases) {
    assert.equal(app.operationNoticeText(kind, time), server.operationNoticeText(kind, time), `${kind} ${time}`);
  }
  assert.deepEqual(app.OPERATION_OPTIONS.map((option) => option.kind), [...server.OPERATION_KINDS]);
  for (const text of ['Recién salió la sopa', '  Hay   agua de jamaica\n bien fría ', '', null, 'x'.repeat(80), '🍞'.repeat(70)]) {
    assert.equal(app.operationNoticeText('fresh', null, text), server.operationNoticeText('fresh', null, text), `fresh ${text}`);
  }
  assert.equal(app.FRESH_MAX, server.FRESH_MAX);
});

// Un renglón (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md): hasta 40 letras, contadas
// como las cuenta la base. Lo que pasa se rechaza (422) y la app dice cuánto quitar; nada se recorta.
test('«Recién salido» is written by the business: one line of up to 40, rejected when longer, never cut (Parco, 7 dic 2026)', () => {
  assert.equal(server.operationNoticeText('fresh', null, 'Recién salió la sopa de fideo'), 'Recién salió la sopa de fideo');
  assert.equal(server.operationNoticeText('fresh', null, '  Ya hay   agua\nde jamaica '), 'Ya hay agua de jamaica');
  // Llega completo a la revisión del renglón, que lo rechaza: nunca medio aviso ni medio emoji.
  assert.equal(server.operationNoticeText('fresh', null, 'x'.repeat(80)), 'x'.repeat(80));
  assert.equal(server.operationNoticeText('fresh', null, '🍞'.repeat(70)), '🍞'.repeat(70));
  assert.equal(server.operationNoticeText('fresh', null, '   '), null);
  assert.equal(server.operationNoticeText('fresh'), null);
  for (const file of ['lib/operation-notice.ts', 'supabase/functions/_shared/operation-notice.ts']) {
    const fresh = /export function freshNoticeText[\s\S]*?\n}/.exec(read(file))?.[0] ?? '';
    assert.ok(fresh, `${file}: freshNoticeText`);
    assert.doesNotMatch(fresh, /slice|substring|FRESH_MAX/, `${file}: nothing is cut`);
  }
  const fn = read('supabase/functions/send-operation-notice/index.ts');
  assert.doesNotMatch(fn, /Elige un platillo de tu menú/, 'no dish from the menu is required');
  assert.match(fn, /fresh && \(count \?\? 0\) >= 3/, 'still up to 3 a day');
  assert.match(fn, /typeof body\.dish === 'string' \? `Recién salido: \$\{body\.dish\}`/, 'older apps that send only the dish still work');
  assert.match(fn, /CONTENT_REJECTED[\s\S]*422/, 'offensive language gets a clear answer, like the special notice');
  assert.match(fn, /const over = fresh \? lettersOver\(text, FRESH_MAX\) : 0;\s*if \(over\) throw new HttpError\(422, lineTooLongMessage\(over\)\);/);
  assert.ok(fn.indexOf('lineTooLongMessage(over)') < fn.indexOf("from('negocios')"), 'checked before reading or saving anything');
});

test('one line is 40 letters, counted like the database: an emoji is one, spaces in a row are one, the edges none', () => {
  for (const copy of [app, server]) {
    assert.equal(copy.NOTICE_LINE_MAX, 40);
    assert.equal(copy.FRESH_MAX, 40);
    assert.equal(copy.PROMO_DETAILS_MAX, 140);
  }
  // Corto, típico, largo y límite (docs/design/CONTENT_STRESS_CASES.md).
  const fits = [['Ya hay pozole', 13], ['Recién salió la sopa de fideo', 29], ['Hoy hay chiles en nogada hasta las 5 pm', 39],
    ['2×1 en tacos al pastor, hoy de 6 a 9 pm.', 40], ['  Ya   hay\n\npozole  ', 13], ['🍞'.repeat(40), 40], ['', 0], [null, 0]];
  for (const [text, letters] of fits) {
    assert.equal(server.noticeLetters(text), letters, `${text}`);
    assert.equal(server.lettersOver(text, server.NOTICE_LINE_MAX), 0, `${text} fits`);
  }
  assert.equal(server.lettersOver('2×1 en tacos al pastor, hoy de 6 a 9 pm.!', 40), 1);
  assert.equal(server.lettersOver('🍞'.repeat(41), 40), 1);
  assert.equal(server.lettersOver('x'.repeat(48), 40), 8);
  assert.equal(server.lineTooLongMessage(1), 'Tu aviso es de un renglón, hasta 40 letras. Quita 1 letra.');
  assert.equal(server.lineTooLongMessage(8), 'Tu aviso es de un renglón, hasta 40 letras. Quita 8 letras.');
  assert.equal(server.lettersOver('x'.repeat(140), 140), 0);
  assert.equal(server.lettersOver('x'.repeat(141), 140), 1);
  assert.equal(server.detailsTooLongMessage(1), 'Los detalles son de hasta 140 letras. Quita 1 letra.');
  // La vista previa y el servidor cuentan y contestan igual.
  const texts = [...fits.map(([text]) => text), 'x'.repeat(48), '🍞'.repeat(41), ' a \t b ', 'Ñandú pozole'];
  for (const name of ['cleanNoticeText', 'noticeLetters', 'freshNoticeText']) {
    for (const text of texts) assert.deepEqual(app[name](text), server[name](text), `${name} ${text}`);
  }
  for (const count of [1, 2, 8, 101]) {
    for (const name of ['lettersCount', 'lineTooLongMessage', 'detailsTooLongMessage']) assert.equal(app[name](count), server[name](count), `${name} ${count}`);
  }
});

test('the button says how much to remove and VoiceOver hears how much is over', () => {
  assert.equal(app.removeLettersLabel(1), 'Quita 1 letra');
  assert.equal(app.removeLettersLabel(8), 'Quita 8 letras');
  assert.equal(app.lettersOverLabel(1), '1 letra de más');
  assert.equal(app.lettersOverLabel(6), '6 letras de más');
  const avisar = read('app/avisar.tsx');
  assert.match(avisar, /const over = option\?\.needsText \? lettersOver\(note, FRESH_MAX\) : 0;/);
  assert.match(avisar, /: over \? removeLettersLabel\(over\) : ''/);
  assert.match(avisar, /\|\| over > 0\) return;/, 'nothing is sent while it is over');
  assert.match(avisar, /disabled=\{!text \|\| over > 0\}/);
  const promo = read('app/aviso-especial.tsx');
  assert.match(promo, /const over = lettersOver\(text, NOTICE_LINE_MAX\) \+ lettersOver\(details, PROMO_DETAILS_MAX\);/);
  assert.match(promo, /: over \? removeLettersLabel\(over\) : ''/);
  assert.match(promo, /disabled=\{!!missing\}/);
  // Los ejemplos caben en el renglón.
  for (const [file, example] of [['app/avisar.tsx', 'Recién salió la sopa de fideo'], ['app/aviso-especial.tsx', 'Hoy el café va gratis con la comida']]) {
    assert.ok(read(file).includes(`placeholder: '${example}'`), `${file}: the example`);
    assert.ok(app.noticeLetters(example) <= app.NOTICE_LINE_MAX, `${file}: the example fits`);
  }
});

test('the field takes everything typed or pasted and paints what is over; the strip shows one line of each', () => {
  const compose = read('components/notice-compose.tsx');
  const field = compose;
  assert.match(compose, /function NoticeInput\(/);
  assert.match(compose, /<NoticeInput label="Tu aviso" \{\.\.\.write\}/, 'you write in the strip');
  assert.doesNotMatch(field, /maxLength=|\bcut\(|\.slice\(0, max\)/, 'nothing is cut while typing');
  assert.match(field, /Omit<TextInputProps, [^>]*'maxLength'/, 'and no screen can pass a cut of its own');
  assert.match(field, /const extra = over \? noticeOverflowStart\(value, max\) : null;/);
  assert.match(field, /<Text style=\{\{ color: theme\.danger, backgroundColor: theme\.dangerSoft \}\}>\{value\.slice\(extra\)\}<\/Text>/, 'what is over, in red over soft red');
  assert.match(field, /color: over \? theme\.danger : theme\.textMute/, 'the counter too');
  assert.match(field, /AccessibilityInfo\.announceForAccessibility\(lettersOverLabel\(over\)\)/);
  assert.match(field, /accessibilityHint=\{over \? lettersOverLabel\(over\) : undefined\}/);
  assert.match(field, /accessibilityLabel=\{`\$\{count\} de \$\{max\} letras\$\{over \? `, \$\{lettersOverLabel\(over\)\}` : ''\}`\}/);
  const bar = /export function NoticeStrip[\s\S]*?\n}\n/.exec(compose)?.[0] ?? '';
  assert.match(bar, /numberOfLines=\{1\}>\{placeName\}<\/Text>/, 'the name, one line');
  assert.match(bar, /numberOfLines=\{1\}>\{text\}<\/Text>/, 'the notice, one line with «…» like the system');
  assert.doesNotMatch(bar, /details/, 'the details never go in the notification');
  // Dónde empieza lo que sobra, en lo escrito tal cual.
  assert.equal(app.noticeOverflowStart('x'.repeat(40), 40), null);
  assert.equal(app.noticeOverflowStart('x'.repeat(41), 40), 40);
  assert.equal(app.noticeOverflowStart(`  ${'x'.repeat(41)}`, 40), 42, 'the edges do not count');
  assert.equal(app.noticeOverflowStart(`${'x'.repeat(40)}   `, 40), null);
  assert.equal(app.noticeOverflowStart('ab   cd', 4), 6, 'spaces in a row count one');
  assert.equal(app.noticeOverflowStart('🍞'.repeat(41), 40), 80, 'never half an emoji');
  for (const raw of ['2×1 en tacos al pastor, hoy de 6 a 9 pm. Ya', ' Hoy   hay chiles en nogada\nhasta las 5 pm y pozole', '🍞 '.repeat(30), 'x'.repeat(39) + '  yz']) {
    const start = app.noticeOverflowStart(raw, 40);
    assert.equal(start === null, app.lettersOver(raw, 40) === 0, raw);
    if (start === null) continue;
    const next = start + (raw.codePointAt(start) > 0xffff ? 2 : 1);
    assert.ok(app.noticeLetters(raw.slice(0, start)) <= 40, `${raw}: what is painted fits`);
    assert.ok(app.noticeLetters(raw.slice(0, next)) > 40, `${raw}: the first painted letter is already over`);
  }
});

test('Aviso and Promoción share the strip on top, where you write, and the button fixed at the bottom', () => {
  for (const screen of ['app/avisar.tsx', 'app/aviso-especial.tsx']) {
    const source = fs.readFileSync(path.join(root, screen), 'utf8');
    assert.match(source, /<NavBar title="(Aviso|Promoción)"[\s\S]*<NoticeStrip [\s\S]*<ScrollView[\s\S]*<\/ScrollView>[\s\S]*<NoticeActions>/, `${screen}: strip, options, button`);
    // Enviado: se quita lo que se elegía, queda la confirmación y un solo botón (12 dic 2026).
    assert.match(source, /state === 'sent' \? <NoticeSent /, `${screen}: the confirmation takes the place of the options`);
    assert.match(source, /state === 'sent'\s+\? <Button label="Ver en tu ficha"/, `${screen}: one button after sending`);
    assert.doesNotMatch(source, /icon=\{state === 'sent'/, `${screen}: no dead button as confirmation`);
    assert.doesNotMatch(source, /<TextInput/, `${screen}: no field of its own`);
  }
  const avisar = fs.readFileSync(path.join(root, 'app/avisar.tsx'), 'utf8');
  assert.match(avisar, /max: FRESH_MAX/);
  // Nada viene elegido; arriba, cómo llega y cómo se ve en la ficha (Parco, 12 dic 2026).
  assert.match(avisar, /item\.kind === tipo\)\?\.kind \?\? null/);
  assert.match(avisar, /!option \? 'Elige un aviso'/);
  assert.match(avisar, /<NoticePreview pinned [\s\S]*<\/NoticeStrip>\s+<ScrollView/);
  assert.match(read('lib/operation-notice.ts'), /kind: 'fresh', label: 'Escribir'/);
  assert.match(read('app/aviso-especial.tsx'), /missing \|\| 'Enviar promoción'/);
  assert.doesNotMatch(avisar, /Gratis\. (Uno|Hasta 3) al día/, 'the limits belong to the plans, not to this screen');
});

test('notice copy: short, in Spanish hours, «a la 1»', () => {
  assert.equal(server.operationNoticeText('late', '20:00'), 'Hoy abrimos a las 20:00.');
  assert.equal(server.operationNoticeText('late', '13:00'), 'Hoy abrimos a las 13:00.');
  assert.equal(server.operationNoticeText('late', '01:00'), 'Hoy abrimos a la 1:00.');
  assert.equal(server.operationNoticeText('early', '16:30'), 'Hoy cerramos a las 16:30.');
  assert.equal(server.operationNoticeText('early', '00:00'), 'Hoy cerramos a las 0:00.');
  assert.equal(server.operationNoticeText('closed'), 'Hoy no abrimos.');
  assert.equal(server.operationNoticeText('soldout'), 'Se acabó lo de hoy.');
  assert.equal(server.operationNoticeText('late', null), null);
  assert.equal(server.operationNoticeText('late', '24:00'), null);
});
