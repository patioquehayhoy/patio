/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function load(session, answers = []) {
  const module = { exports: {} };
  const calls = [];
  let value = {};
  const store = { get: () => value, set: (next) => { value = next; } };
  const mocks = {
    './demo-faces': { DEMO_FACES: {} }, './demo-community': { demoFollowing: () => [] },
    './tiny-store': { createStore: () => store, useStore: (_store, select) => select(value) },
    './supabase': { supabase: {
      auth: { getSession: async () => ({ data: { session } }) },
      rpc: async (name) => { calls.push(name); return answers.shift(); },
    } },
  };
  const output = ts.transpileModule(read('lib/friends-by-place.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'module', 'exports', output)((id) => mocks[id], module, module.exports);
  return { ...module.exports, calls };
}
const row = (place, name) => ({ negocio_id: place, user_id: name, display_name: name, avatar_url: `https://x/${name}` });

test('VoiceOver says who follows the place', () => {
  const { friendsSpoken } = load(null);
  const said = (...names) => friendsSpoken(names.map((name) => ({ id: name, name, avatarUrl: '' })));
  assert.equal(said(), '');
  assert.equal(friendsSpoken(undefined), '');
  assert.equal(said('Caro M.'), 'Lo sigue Caro M.');
  assert.equal(said('Caro M.', 'Pilar N.'), 'Lo siguen Caro M. y Pilar N.');
  assert.equal(said('Pilar N.', 'Caro M.', 'Iván R.'), 'Lo siguen Pilar N., Caro M. e Iván R.');
});

test('one question brings the faces of every row; without an account nothing is asked', async () => {
  const out = load({ user: { id: 'me' } }, [{ data: [row('a', 'Caro'), row('a', 'Pilar'), row('b', 'Caro')] }, { error: new Error('sin red') }]);
  await Promise.all([out.refreshFriendsByPlace(), out.refreshFriendsByPlace()]);
  assert.deepEqual(out.calls, ['friends_by_place']);
  assert.deepEqual(out.useFriendsAt('a').map((friend) => friend.name), ['Caro', 'Pilar']);
  assert.equal(out.useFriendsAt('c'), out.useFriendsAt('d'), 'an empty row keeps the same value and is not drawn again');
  await out.refreshFriendsByPlace();
  assert.equal(out.useFriendsAt('b').length, 1, 'a failure keeps what was there');
  for (const session of [null, { user: { id: 'x', is_anonymous: true } }]) {
    const guest = load(session);
    await guest.refreshFriendsByPlace();
    assert.deepEqual(guest.calls, []);
    assert.deepEqual(guest.useFriendsAt('a'), []);
  }
});

test('the Dev places show faces while developing, and never in the published app', () => {
  const source = read('lib/friends-by-place.ts');
  const faces = read('lib/demo-faces.ts');
  const people = read('lib/demo-community.ts');
  assert.match(source, /const DEMO: FriendsByPlace = typeof __DEV__ !== 'undefined' && __DEV__ \? demoFriends\(\) : \{\};/);
  const block = source.slice(source.indexOf('DEMO_PLACES'), source.indexOf('function demoFriends'));
  for (const [, list] of block.matchAll(/: \[(.*)\],/g)) {
    const ids = list.split(', ').map((id) => id.replace(/'/g, ''));
    assert.ok(ids.length >= 1 && ids.length <= 3);
    for (const id of ids) assert.ok(faces.includes(`'${id}':`) && people.includes(`['${id}'`), id);
  }
  for (const [, place] of block.matchAll(/ {2}'(demo-[^']+)': \[/g)) assert.ok(read('lib/demo.ts').includes(`'${place}'`), place);
});

test('the faces sit beside the stars and never in a list someone wrote', () => {
  const card = read('components/patio-card-info.tsx');
  // Tocarlas abre «Personas que sigues» (16 dic 2026): siguen junto a las estrellas.
  assert.match(card, /info\.publicRating\}<\/Text>\s+<\/View>\s+\)\}\s+\{\/\*[^]*?\*\/\}\s+\{!!friends\.length && \(\s+<TouchableOpacity [^]*?onPress=\{\(\) => openFriendsPanel\(\[patio\.id\], patio\.name\)\}[^]*?<FriendFaces /);
  assert.equal(card.match(/<FriendFaces /g).length, 1);
  assert.match(read('components/place-list.tsx'), /friendsLabel: inList \? '' : friendsSpoken\(friends\)/);
});

test('people you follow: one panel for a place or a whole list, never who saved a list', () => {
  const { friendsAcross, friendsNames, friendsListLine, friendsSpoken } = load(null);
  const ana = { id: 'a', name: 'Ana', avatarUrl: 'x' };
  const luis = { id: 'l', name: 'Luis', avatarUrl: 'y' };
  const ivan = { id: 'i', name: 'Iván', avatarUrl: 'z' };
  const all = { p1: [ana, luis], p2: [ana], p3: [ivan] };
  const across = friendsAcross(all, ['p1', 'p2', 'p3']);
  assert.deepEqual(across.map((f) => [f.name, f.places]), [['Ana', 2], ['Luis', 1], ['Iván', 1]]);
  assert.equal(friendsNames(across), 'Ana, Luis y 1 más');
  assert.equal(friendsNames(across.slice(0, 2)), 'Ana y Luis');
  assert.equal(friendsNames([ana, ivan]), 'Ana e Iván');
  assert.equal(friendsListLine(across, 3), 'Ana, Luis y 1 más siguen estos lugares');
  assert.equal(friendsListLine(friendsAcross(all, ['p1', 'p2']).slice(0, 1), 2), 'Ana sigue estos lugares');
  assert.equal(friendsListLine([{ ...ivan, places: 1 }], 3), 'Iván sigue uno de estos lugares');
  assert.equal(friendsSpoken([ana, luis, ivan, { id: 'm', name: 'Mar', avatarUrl: 'w' }]), 'Lo siguen Ana, Luis, Iván y 1 más');
  const panel = read('app/amigos.tsx');
  assert.match(panel, /title="Personas que sigues" icon="close"/);
  assert.doesNotMatch(panel, /saved-lists|saved_lists|setListSaved/, 'who saved a list stays private (12 dic)');
  assert.match(read('app/_layout.tsx'), /name="amigos" options=\{\{ headerShown: false, presentation: 'fullScreenModal'/);
  assert.match(read('supabase/migrations/20261216090000_personas_que_sigues.sql'), /place_rank <= 50/);
});
