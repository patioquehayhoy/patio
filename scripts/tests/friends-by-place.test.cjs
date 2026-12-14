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
  assert.match(card, /info\.publicRating\}<\/Text>\s+<\/View>\s+<FriendFaces /);
  assert.equal(card.match(/<FriendFaces /g).length, 1);
  assert.match(read('components/place-list.tsx'), /friendsLabel: inList \? '' : friendsSpoken\(friends\)/);
});
