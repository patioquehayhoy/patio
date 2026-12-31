/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { tokens, pieces, slots: inner } = require('./interface-mocks.cjs');

// Run the screen's real event handlers with isolated native and network APIs.
// Assertions inspect user-visible state, returned routes and failed mutations.
function screenFixture(kind, { signedIn = true, failRead = false, missing = false, failWrite = false, own = false } = {}) {
  const id = 'target-id';
  const slots = [];
  let cursor = 0;
  let focus;
  let subject;
  const routes = [];
  const alerts = [];
  const writes = [];
  const currentUser = signedIn ? { id: 'current-user', is_anonymous: false } : null;
  const react = {
    useState(initial) {
      const slot = cursor++;
      if (!(slot in slots)) slots[slot] = typeof initial === 'function' ? initial() : initial;
      return [slots[slot], (next) => { slots[slot] = typeof next === 'function' ? next(slots[slot]) : next; }];
    },
    useRef(initial) {
      const slot = cursor++;
      if (!(slot in slots)) slots[slot] = { current: initial };
      return slots[slot];
    },
    useCallback: (fn) => fn,
    useMemo: (fn) => fn(),
    useEffect() {},
  };
  const jsx = (type, props) => ({ type, props: props ?? {} });
  const theme = { bg: 'white', text: 'black', textSecondary: 'gray', textMute: 'gray', accent: 'orange', surface: 'white', border: 'gray' };
  const supabase = {
    auth: {
      getUser: async () => ({ data: { user: currentUser }, error: null }),
      getSession: async () => ({ data: { session: currentUser ? { user: currentUser } : null }, error: null }),
    },
    from(table) {
      let mode = 'read';
      const query = {};
      for (const method of ['select', 'eq', 'order', 'maybeSingle']) query[method] = () => query;
      query.upsert = (payload) => { mode = 'write'; writes.push([table, payload]); return query; };
      query.delete = () => { mode = 'write'; writes.push([table, 'delete']); return query; };
      query.then = (resolve, reject) => {
        if (mode === 'write') return Promise.resolve({ error: failWrite ? new Error('Offline') : null }).then(resolve, reject);
        let data = null;
        if (table === 'user_profiles' && !missing) data = { user_id: id, display_name: 'Vecino', bio: '' };
        if (table === 'collections') data = [];
        return Promise.resolve({ data, count: 0, error: failRead ? new Error('Network failed') : null }).then(resolve, reject);
      };
      return query;
    },
  };
  const native = Object.fromEntries(['ActivityIndicator', 'Image', 'ScrollView', 'Text', 'TouchableOpacity', 'View'].map((name) => [name, name]));
  const mocks = {
    react,
    '@/components/back-light': { BackLight: ({ children }) => children, useBackLight: () => false },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'react-native': { ...native, Alert: { alert: (...args) => alerts.push(args) }, Share: { share: async () => {} }, StyleSheet: { create: (style) => style, hairlineWidth: 0.5 }, useWindowDimensions: () => ({ width: 390, height: 844 }) },
    // El perfil también muestra sus fotos y reseñas (2026-11-15).
    'expo-image': { Image: 'Image' },
    '@/lib/photo-hash': { photoPlaceholder: () => undefined },
    '@/lib/photo-size': { sizedPhoto: (url) => url },
    // Tu foto, como Instagram (5 dic 2026): cambiarla o quitarla al momento.
    'expo-image-picker': { launchImageLibraryAsync: async () => ({ canceled: true, assets: [] }) },
    '@/lib/avatar': { changeProfileAvatar: async (uri) => uri },
    // Tocar una foto o una reseña abre sus publicaciones (3 dic 2026).
    '@/lib/profile-posts': { holdProfilePosts() {} },
    // Como Instagram (3 dic 2026): sus reseñas como publicaciones y la transición zoom.
    '@/components/review-post': { ReviewPost: 'ReviewPost' },
    // Entra desde la derecha (components/push-screen): aquí solo envuelve.
    '@/components/push-screen': { PushScreen: ({ children }) => children, usePushBack: () => null },
    '@/lib/share-review': { shareReview() {} },
    '@/lib/use-review-posts': { useReviewPosts: () => ({ likes: {}, comments: {}, toggleLike() {} }) },
    '@/lib/zoom-transition': { beginZoom: async () => {}, measureView: async () => null, nextFrame: async () => {}, useZoomSource() {} },
    '@/lib/ratings': { getReviewsByAuthor: async () => { if (failRead) throw new Error('Network failed'); return []; } },
    '@/lib/controllers/usePatioDetailController': { demoReviewsByAuthor: () => [], demoPeople: () => [] },
    '@/lib/demo-community': { DEMO_ME: { id: 'demo-dev1-me', name: 'Valeria M.' }, isDemoProfileId: () => false, isDemoFollowing: () => false, setDemoFollow() {}, demoFollowList: () => [], demoListsOf: () => [], demoList: () => null },
    '@/lib/patios': { getPatioById: () => null, fetchPublicFonditas: async () => [], knownPublicPlaces: () => null },
    // Sus lugares (24 dic 2026): tienen su prueba en explore-sheet.
    '@/lib/person-places': { getReviewedPlaceIds: async () => [], personPlaceIds: () => [], placesByGiro: () => [], placesOnPatio: () => 0, rememberPersonOnMap() {} },
    '@/lib/open-map': { useOpenMap: () => () => {} },
    '@/lib/navigation': { useOpenTab: () => () => {}, goBack() {} },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) },
    '@expo/vector-icons': { Ionicons: 'Icon' },
    '@/components/place-icon': { PlaceIcon: 'Icon' },
    'expo-router': { useLocalSearchParams: () => ({ id }), useFocusEffect: (callback) => { focus = callback; }, Stack: { Screen: 'Screen' }, router: { push: (route) => routes.push(route), canGoBack: () => false, replace: (route) => routes.push(route) } },
    '@/lib/supabase': { supabase },
    '@/lib/analytics': { track() {} },
    'expo-haptics': { impactAsync: async () => {}, ImpactFeedbackStyle: { Light: 'light' } },
    // Guardar lista y abrirla con su código (12 dic 2026): lib/saved-lists tiene su prueba.
    '@/lib/saved-lists': {
      openSharedList: async (ref) => {
        if (failRead) throw new Error('Network failed');
        return missing ? null : { id, ref: 'Ab3dE6gH9k', link: 'patio://coleccion-publica/Ab3dE6gH9k', title: 'Lista local', description: '', ownerId: own ? 'current-user' : 'author-id', ownerName: 'Vecino', places: [], saved: false, saves: own ? 24 : null, asked: ref };
      },
      isListSaved: async () => false, refreshSavedList: async () => {}, forgetSavedList: async (ref) => { writes.push(['forget', ref]); },
      setListSaved: async (list, saved) => { writes.push(['saved_list', list.ref, saved]); if (failWrite) throw new Error('Disk full'); },
      savesLine: (count) => (count ? `${count} personas la guardaron` : null),
    },
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme }) },
    ...pieces,
    '@/lib/typography': { noWidow: (value) => value, headline: (value) => value },
    '@/components/content-safety-menu': { ContentSafetyMenu: 'ContentSafetyMenu' },
    // Listas como índice de revista y gente que sigues (16 dic 2026): tienen su prueba.
    '@/components/list-editorial': { ListEditorial: 'ListEditorial' },
    // La nota larga con «… más» (25 dic 2026): tiene su prueba en interface-system.
    '@/components/clamped-note': { ClampedNote: 'ClampedNote' },
    // Tus listas abren su página (25 dic 2026): se buscan entre las del teléfono.
    '@/lib/collections': { getCollections: async () => [] },
    '@/components/friend-faces': { FriendsLine: 'FriendsLine' },
    // El aviso de abajo al guardar (22 dic 2026), la pieza de todos.
    '@/components/toast': { Toast: 'Toast' },
    '@/lib/friends-by-place': { friendsAcross: () => [], friendsNames: () => '', refreshFriendsByPlace: async () => {}, useFriendsByPlace: () => ({}) },
    // Seguir pasa por lib/profile-privacy (perfil privado y solicitudes).
    '@/lib/profile-privacy': {
      getProfileStats: async () => { if (failRead) throw new Error('Network failed'); return { reviews: 0, likes: 0, followers: 0, following: 0 }; },
      getFollowStatus: async () => 'none',
      getFollowsMe: async () => new Set(),
      getTopPlaces: async () => [],
      followProfile: async (target) => { writes.push(['profile_follows', { followed_id: target }]); if (failWrite) throw new Error('Offline'); return 'accepted'; },
      unfollowProfile: async () => { writes.push(['profile_follows', 'delete']); if (failWrite) throw new Error('Offline'); },
    },
  };
  const filename = path.resolve(__dirname, '../../app', kind === 'profile' ? 'foodie/[id].tsx' : 'coleccion-publica/[id].tsx');
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)((id) => {
    if (!Object.hasOwn(mocks, id)) throw new Error(`Unexpected import ${id}`);
    return mocks[id];
  }, module, module.exports);
  // La pantalla del perfil devuelve <ProfileView …/> (2 dic 2026): se pinta ese componente
  // con sus props, como lo haría React.
  const render = () => {
    cursor = 0;
    // Se pintan los componentes hasta llegar a la pantalla (PushScreen → ProfileView …).
    let out = module.exports.default();
    while (out && typeof out.type === 'function') out = out.type(out.props);
    subject = out;
    return subject;
  };
  const nodes = (node = subject) => {
    if (Array.isArray(node)) return node.flatMap((child) => nodes(child));
    if (!node || typeof node !== 'object') return [];
    return [node, ...inner(node).flatMap((child) => nodes(child ?? null))];
  };
  const text = (node = subject) => {
    if (Array.isArray(node)) return node.map((child) => text(child)).join(' ');
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    return node?.props ? [node.props.title, node.props.sub, ...inner(node).map((child) => text(child ?? null))].filter(Boolean).join(' ') : '';
  };
  return {
    alerts, routes, writes, render, nodes, text,
    async mount() { render(); focus(); await new Promise(setImmediate); render(); },
    // «Seguir» es la pieza de todos (components/follow-button); guardar, el botón compacto.
    action() { return nodes().find((node) => node.type === 'FollowButton' || (node.type === 'CompactButton' && node.props.selected !== undefined)); },
  };
}

for (const kind of ['profile', 'collection']) {
  test(`${kind}: failed reads expose retry and hide follow/save controls`, async () => {
    const screen = screenFixture(kind, { failRead: true });
    await screen.mount();
    assert.match(screen.text(), /No pudimos cargar/);
    const failure = screen.nodes().find((node) => node.type === 'LoadError');
    assert.equal(typeof failure.props.onRetry, 'function', 'the failure offers «Reintentar»');
    assert.equal(screen.action(), undefined);
  });

  test(`${kind}: unavailable content has a useful empty state and no safety/save controls`, async () => {
    const screen = screenFixture(kind, { missing: true });
    await screen.mount();
    assert.match(screen.text(), /no está disponible/);
    assert.equal(screen.action(), undefined);
    assert.ok(!screen.nodes().some((node) => node.type === 'ContentSafetyMenu'));
  });

  if (kind === 'profile') test(`${kind}: failed follow/save never displays success`, async () => {
    const screen = screenFixture(kind, { failWrite: true });
    await screen.mount();
    await screen.action().props.onPress();
    screen.render();
    assert.equal(screen.writes.length, 1);
    assert.equal(screen.action().props.status, 'none');
    assert.equal(screen.alerts.length, 1);
  });

  if (kind === 'profile') test(`${kind}: signed-out action opens login with the exact return route`, async () => {
    const screen = screenFixture(kind, { signedIn: false });
    await screen.mount();
    await screen.action().props.onPress();
    assert.equal(screen.writes.length, 0);
    assert.deepEqual(screen.routes[0], { pathname: '/comunidad-acceso', params: { returnTo: `/${kind === 'profile' ? 'foodie' : 'coleccion-publica'}/target-id` } });
  });

  test(`${kind}: confirmed blocking immediately clears displayed content`, async () => {
    const screen = screenFixture(kind);
    await screen.mount();
    const control = screen.nodes().find((node) => node.type === 'ContentSafetyMenu');
    assert.equal(control.props.targetType, kind);
    control.props.onBlocked();
    screen.render();
    assert.match(screen.text(), /no está disponible/);
    assert.equal(screen.action(), undefined);
  });
}

test('a list is built exactly with the system: title, the author with a small circle, the entry, and the places in a box', () => {
  const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
  const list = read('app/coleccion-publica/[id].tsx');
  assert.doesNotMatch(list, /CompactButton|followProfile|Seguir a/, '«Seguir» lives on the profile');
  assert.doesNotMatch(list, /lista · |chevron|s\.rule|Type\.section|ListPlace/);
  assert.match(list, /<AvatarCircle name=\{ownerName \|\| '\?'\} avatarUrl=\{ownerAvatar\} size=\{IconSize\.control\}/);
  assert.match(list, /<Group style=\{s\.places\}>/);
  assert.match(list, /<PlaceRow key=\{place\.id\} patio=\{place\.patio\} note=\{place\.note\} inList actions=\{placeActions\}/);
  assert.match(list, /\{placeActions\.element\}/, 'holding a place opens its menu');
  // La nota de la lista se lee como página (Parco, 25 dic 2026): 17 en regular, sus párrafos a 12 y
  // «… más» a los seis renglones (components/clamped-note).
  assert.match(list, /desc: \{ \.\.\.Type\.headline, fontWeight: '400' \},\n  descBox: \{ marginTop: 8 \},\n  places: \{ marginTop: 24 \}/);
  assert.match(list, /<ClampedNote text=\{item\.description\} lines=\{6\} style=\{\[s\.desc, \{ color: theme\.text \}\]\} containerStyle=\{s\.descBox\} \/>/);
  assert.match(read('app/coleccion/[id].tsx'), /note=\{item\.notes\?\.\[patio\.id\]\} inList/, 'your list and theirs: the same row');
  assert.match(read('components/place-list.tsx'), /\{inList \? <>\n\s+<PlaceName name=\{patio\.name\} verified=\{getPatioCardInfo\(patio\)\.verified\} \/>\n\s+<PatioMetaLine patio=\{patio\} area=\{area\} style=\{styles\.meta\} \/>/, 'no price column, no closing time');
});

test('collection: the list offers no follow button', async () => {
  const screen = screenFixture('collection');
  await screen.mount();
  assert.equal(screen.action(), undefined);
});

test('collection: someone’s list is saved with its code, says so, and taking it out is the same button', async () => {
  const screen = screenFixture('collection');
  await screen.mount();
  // Arriba, junto a compartir (16 dic 2026): el círculo de vidrio, lleno en acento al guardar.
  const button = () => screen.nodes().find((node) => node.type === 'GlassIcon' && /bookmark/.test(node.props.name));
  assert.equal(button().props.label, 'Guardar lista');
  assert.equal(button().props.name, 'bookmark-outline');
  await button().props.onPress();
  screen.render();
  assert.equal(button().props.label, 'Quitar de tus listas guardadas');
  assert.equal(button().props.name, 'bookmark');
  assert.equal(button().props.color, 'orange');
  // Dice a dónde fue (Parco, 22 dic 2026: «¿se guarda en…?»), con el aviso de cuando sigues un lugar.
  const toast = () => screen.nodes().find((node) => node.type === 'Toast');
  assert.equal(toast().props.text, 'Guardada en tus listas');
  assert.equal(toast().props.icon, 'bookmark-outline');
  await button().props.onPress();
  screen.render();
  assert.equal(toast(), undefined, 'taking it out says nothing');
  assert.deepEqual(screen.writes, [['saved_list', 'Ab3dE6gH9k', true], ['saved_list', 'Ab3dE6gH9k', false]]);
  assert.deepEqual(screen.routes, [], 'saving never asks for an account');
});

test('collection: a list that could not be saved goes back to «Guardar lista» and says it', async () => {
  const screen = screenFixture('collection', { failWrite: true });
  await screen.mount();
  const button = () => screen.nodes().find((node) => node.type === 'GlassIcon' && /bookmark/.test(node.props.name));
  await button().props.onPress();
  await new Promise(setImmediate);
  screen.render();
  assert.equal(button().props.label, 'Guardar lista');
  assert.equal(screen.alerts.length, 1);
});

test('collection: your own list shows how many saved it, never who, and no save button', async () => {
  const screen = screenFixture('collection', { own: true });
  await screen.mount();
  assert.match(screen.text(), /24 personas la guardaron/);
  assert.equal(screen.nodes().find((node) => node.type === 'GlassIcon' && /bookmark/.test(node.props.name)), undefined);
});

test('collection: a list that is gone leaves your saved lists', async () => {
  const screen = screenFixture('collection', { missing: true });
  await screen.mount();
  assert.deepEqual(screen.writes, [['forget', 'target-id']]);
});
