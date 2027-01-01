/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { tokens, pieces } = require('./interface-mocks.cjs');

// Execute the actual hook/screen. Native animations deliberately finish later
// (even after cancellation), so a stale completion can expose a UI race.
function fixture(overrides = {}) {
  const slots = []; const effects = []; const animations = [];
  let cursor = 0; let dirty = false; let unmounted = false; let writesAfterUnmount = 0;
  const changed = (a, b) => !a || !b || a.length !== b.length || b.some((value, i) => !Object.is(value, a[i]));
  const react = {
    useState(initial) {
      const i = cursor++;
      slots[i] ??= { value: typeof initial === 'function' ? initial() : initial };
      return [slots[i].value, (update) => {
        if (unmounted) { writesAfterUnmount++; return; }
        const next = typeof update === 'function' ? update(slots[i].value) : update;
        if (!Object.is(next, slots[i].value)) { slots[i].value = next; dirty = true; }
      }];
    },
    useRef(initial) { const i = cursor++; slots[i] ??= { current: initial }; return slots[i]; },
    useMemo(fn, deps) { const i = cursor++; if (changed(slots[i]?.deps, deps)) slots[i] = { value: fn(), deps }; return slots[i].value; },
    useCallback(fn, deps) { return react.useMemo(() => fn, deps); },
    useEffect(fn, deps) {
      const i = cursor++;
      if (changed(slots[i]?.deps, deps)) {
        const previous = slots[i];
        slots[i] = { deps, cleanup: previous?.cleanup };
        effects.push(() => { previous?.cleanup?.(); slots[i].cleanup = fn(); });
      }
    },
  };
  react.useLayoutEffect = react.useEffect;
  class Value {
    constructor(value) { this.value = value; this.driver = null; this.active = null; }
    setValue(value) { this.value = value; }
    interpolate() { return this; }
    stopAnimation() { this.active?.stop(); }
  }
  const animate = (kind) => (value, config) => {
    if (value.driver !== null) assert.equal(config.useNativeDriver, value.driver, 'An animated value must keep its driver');
    value.driver = config.useNativeDriver;
    const animation = {
      kind, value, config, stopped: false,
      start(callback) { this.callback = callback; value.active = this; animations.push(this); },
      stop() { this.stopped = true; },
      finish(finished = true) { if (finished) value.value = config.toValue; this.callback?.({ finished }); },
    };
    return animation;
  };
  const jsx = (type, props) => ({ type, props: props ?? {} });
  const mocks = {
    react,
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'Fragment' },
    'react-native': {
      Animated: { Value, timing: animate('timing'), spring: animate('spring'), add: () => 0, View: 'Animated.View', loop: () => ({ start() {}, stop() {} }) },
      PanResponder: { create: (handlers) => ({ panHandlers: handlers }) },
      Keyboard: { dismiss() {} }, Easing: { quad: (v) => v, out: (v) => v }, Platform: { OS: 'ios' },
      StyleSheet: { create: (v) => v, hairlineWidth: 0.5, absoluteFillObject: {} },
      useWindowDimensions: () => ({ height: 844, width: 390, fontScale: 1 }),
      View: 'View', Text: 'Text', ScrollView: 'ScrollView', TouchableOpacity: 'TouchableOpacity',
    },
    'expo-haptics': { impactAsync: async () => {}, selectionAsync: async () => {}, ImpactFeedbackStyle: { Light: 'light' } },
    // lib/theme.tsx trae el tema completo; el panel solo usa el tiempo de la app.
    '@/lib/theme': { Motion: { ms: 200, wait: 500 } },
    // Reducir movimiento apagado salvo que la prueba lo encienda.
    '@/lib/use-reduce-motion': { useReduceMotion: () => false },
    ...overrides,
  };
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const module = { exports: {} }; cache.set(file, module);
    const output = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    new Function('require', 'module', 'exports', '__DEV__', 'requestAnimationFrame', 'cancelAnimationFrame', output)((id) => {
      if (Object.hasOwn(mocks, id)) return mocks[id];
      if (id.startsWith('@/')) return load(`${id.slice(2)}.ts`);
      if (id.startsWith('./')) return load(path.posix.join(path.posix.dirname(file), `${id}.ts`));
      throw new Error(`Unexpected dependency: ${id}`);
    }, module, module.exports, false, callback => { callback(); return 1; }, () => {});
    return module.exports;
  }
  return {
    load, animations,
    render(component, props) {
      let result; let passes = 0;
      do {
        assert.ok(++passes < 20, 'Effects must settle without a render loop');
        dirty = false; cursor = 0; result = component(props);
        effects.splice(0).forEach((effect) => effect());
      } while (dirty);
      return result;
    },
    unmount() { unmounted = true; slots.forEach((slot) => slot?.cleanup?.()); },
    get writesAfterUnmount() { return writesAfterUnmount; },
  };
}

function sheetFixture() {
  let closes = 0; let reveals = 0;
  const f = fixture();
  const hook = f.load('lib/use-explore-sheet.ts').useExploreSheet;
  const options = {
    isFiltering: true, sheetMode: null, searchActive: true, keyboardVisible: false,
    windowHeight: 844, mediumGap: 400, emptyResults: false,
    closeSheet: () => { closes++; options.sheetMode = null; options.searchActive = false; },
    revealNavigation: () => { reveals++; },
  };
  return { ...f, options, render: () => f.render(hook, options), get closes() { return closes; }, get reveals() { return reveals; }, get writesAfterUnmount() { return f.writesAfterUnmount; } };
}

function swipe(sheet, dy = 100, vy = 1) {
  const handler = sheet.sheetPanResponder.panHandlers;
  handler.onPanResponderGrant();
  handler.onPanResponderMove(null, { dx: 0, dy, vy });
  handler.onPanResponderRelease(null, { dx: 0, dy, vy });
}

test('swiping mole results restores navigation, preserves search and runs exactly one exit', () => {
  const f = sheetFixture(); let sheet = f.render();
  assert.equal(sheet.showNavigation, false);
  sheet.sheetVisibleHeightRef.current = 320;
  const before = f.animations.length;
  swipe(sheet); sheet = f.render();
  assert.equal(sheet.showSheet, false);
  assert.equal(sheet.showNavigation, true);
  assert.equal(sheet.sheetView.mounted, true, 'Native removal waits for the exit');
  assert.equal(f.closes, 0, 'Hiding results must not clear the controller query or pins');
  assert.ok(f.reveals > 0);
  const exits = f.animations.slice(before).filter((a) => a.kind === 'timing');
  assert.equal(exits.length, 1);
  assert.equal(exits[0].config.toValue, 320);
  exits[0].finish(); sheet = f.render();
  assert.equal(sheet.sheetView.mounted, false);
  assert.equal(sheet.showNavigation, true);
  assert.equal(f.animations.slice(before).filter((a) => a.kind === 'timing').length, 1);
});

test('reopening the same search rejects an old exit completion and restores results', () => {
  const f = sheetFixture(); let sheet = f.render();
  swipe(sheet); sheet = f.render();
  const exit = f.animations.findLast((a) => a.kind === 'timing');
  sheet.reopenSheet(); sheet = f.render();
  assert.equal(exit.stopped, true);
  assert.equal(sheet.showSheet, true);
  assert.equal(sheet.showNavigation, false);
  exit.finish(true); sheet = f.render();
  assert.equal(sheet.sheetView.mounted, true, 'Delayed old completion cannot remove a reopened list');
  assert.equal(f.closes, 0);
});

test('a swipe and immediate resubmit before React renders cannot leave the list hidden', () => {
  const f = sheetFixture(); let sheet = f.render();
  swipe(sheet);
  sheet.reopenSheet(); sheet = f.render();
  assert.equal(sheet.showSheet, true);
  assert.equal(sheet.showNavigation, false);
  assert.equal(sheet.sheetView.mounted, true);
  assert.equal(f.animations.filter((a) => a.kind === 'timing').length, 0);
});

test('stable gesture handlers use the current search mode and current detent geometry', () => {
  const f = sheetFixture();
  f.options.isFiltering = false; f.options.sheetMode = 'nearby'; f.options.searchActive = false;
  const first = f.render();
  f.options.isFiltering = true; f.options.sheetMode = null; f.options.searchActive = true; f.options.mediumGap = 500;
  let sheet = f.render();
  assert.equal(sheet.sheetPanResponder, first.sheetPanResponder);
  swipe(first); sheet = f.render();
  assert.equal(sheet.showSheet, false);
  assert.equal(sheet.showNavigation, true);
  assert.equal(f.closes, 0, 'The responder must use the new search, not its original nearby mode');
});

test('navigation hides behind any open sheet of cards, not only search results', () => {
  const f = sheetFixture();
  f.options.isFiltering = false; f.options.sheetMode = 'nearby'; f.options.searchActive = false;
  let sheet = f.render();
  assert.equal(sheet.showSheet, true);
  assert.equal(sheet.showNavigation, false, 'Cards from the bottom must not show tabs behind them');
  f.options.sheetMode = null; sheet = f.render();
  assert.equal(sheet.showNavigation, true);
});

test('an expanded sheet survives geometry updates; closing prevents further resize animation', () => {
  const f = sheetFixture(); let sheet = f.render();
  sheet.activateSheetHandle(); sheet = f.render();
  assert.equal(sheet.sheetDetent, 'large');
  f.options.mediumGap = 450; sheet = f.render();
  assert.equal(sheet.sheetDetent, 'large');
  assert.equal(f.animations.findLast((a) => a.value === sheet.sheetTopExtra).config.toValue, 0);
  sheet.dismissSheet(); sheet = f.render();
  const count = f.animations.length;
  f.options.mediumGap = 470; f.render();
  assert.equal(f.animations.length, count, 'Hidden results must not restart their layout animation');
});

test('unmounting during dismissal cancels animations and ignores late native completions', () => {
  const f = sheetFixture(); let sheet = f.render();
  sheet.dismissSheet(); sheet = f.render();
  const exit = f.animations.findLast((a) => a.kind === 'timing');
  f.unmount();
  assert.equal(exit.stopped, true);
  exit.finish(true);
  assert.equal(f.writesAfterUnmount, 0);
});

// Una búsqueda abre completa (QA de Parco, 22 dic 2026): antes subía alta con «Sin resultados»,
// bajaba a una fila y crecía a tres.
test('a first search waits for its answer, then rises once; no tabs in between', () => {
  const f = sheetFixture();
  f.options.isFiltering = false; f.options.searchActive = true;
  let sheet = f.render();
  assert.equal(sheet.showSheet, false);
  f.options.isFiltering = true; f.options.waiting = true;
  sheet = f.render();
  assert.equal(sheet.showSheet, false, 'nothing rises before the answer');
  assert.equal(sheet.showNavigation, false, 'the tabs do not flash while the keyboard goes down');
  assert.equal(sheet.sheetView.mounted, false);
  const before = f.animations.length;
  f.options.waiting = false;
  sheet = f.render();
  assert.equal(sheet.showSheet, true);
  const rises = f.animations.slice(before).filter((a) => a.value === sheet.sheetTranslateY && a.kind === 'spring');
  assert.equal(rises.length, 1, 'it rises once');
  assert.equal(sheet.sheetTopExtra.value, 400, 'straight at the medium detent');
  f.unmount();
});

test('a slow search rises after half a second with the shape of its rows', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const f = sheetFixture();
  f.options.isFiltering = true; f.options.waiting = true;
  let sheet = f.render();
  assert.equal(sheet.showSheet, false);
  assert.equal(sheet.late, false);
  t.mock.timers.tick(499); sheet = f.render();
  assert.equal(sheet.showSheet, false);
  t.mock.timers.tick(1); sheet = f.render();
  assert.equal(sheet.late, true, 'the screen draws the shape');
  assert.equal(sheet.showSheet, true);
  f.options.waiting = false; sheet = f.render();
  assert.equal(sheet.late, false);
  assert.equal(sheet.showSheet, true);
  f.unmount();
});

test('a new search keeps the sheet that is already up: no second rise, no wait', () => {
  const f = sheetFixture(); let sheet = f.render();
  assert.equal(sheet.showSheet, true);
  const before = f.animations.length;
  sheet.reopenSheet(); sheet = f.render();
  f.options.waiting = true; sheet = f.render();
  assert.equal(sheet.showSheet, true, 'it stays with what it had');
  assert.equal(f.animations.slice(before).filter((a) => a.value === sheet.sheetTranslateY).length, 0, 'it does not rise again');
  f.unmount();
});

test('the medium sheet follows the keyboard in its own time, not with a spring of its own', () => {
  const f = sheetFixture(); let sheet = f.render();
  f.options.keyboardVisible = true; f.options.mediumGap = 64; sheet = f.render();
  const move = f.animations.findLast((a) => a.value === sheet.sheetTopExtra);
  assert.equal(move.kind, 'timing');
  assert.equal(move.config.duration, 250);
  assert.equal(move.config.toValue, 64);
  f.options.mediumGap = 80; sheet = f.render();
  assert.equal(f.animations.findLast((a) => a.value === sheet.sheetTopExtra).kind, 'spring', 'rows measured: its usual spring');
  f.unmount();
});

function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== 'object') return [];
  return [node, ...nodes(node.props?.children)];
}

test('the map opens with the places, the followed and the filters it already knew; it asks once per visit', () => {
  const controller = fs.readFileSync(path.resolve(__dirname, '../../lib/controllers/useFoodieExploreController.ts'), 'utf8');
  assert.match(controller, /useState<Patio\[\]>\(\(\) => knownPublicPlaces\(\) \?\? \[\]\)/);
  assert.match(controller, /const \[initialLoading, setInitialLoading\] = useState\(\(\) => !knownPublicPlaces\(\)\)/);
  assert.match(controller, /useState<string\[\]>\(\(\) => peekFavoritePatioIds\(\) \?\? \[\]\)/);
  assert.match(controller, /useState<string\[\]>\(\(\) => peekSavedMapCategories\(\) \?\? \[\]\)/);
  assert.equal(controller.match(/fetchPublicFonditas\(/g).length, 1, 'one request per visit: before, the mount and the focus both asked');
  // Un error no vacía la lista (solo marca que falló) y solo se avisa si no hay ninguno (28 dic 2026).
  assert.match(controller, /\.catch\(\(\) => \{ if \(alive\.current\) setLoadFailed\(true\); \}\)/, 'a failed request keeps the places it had');
  assert.match(controller, /placesFailed: loadFailed && allPatios\.length === 0/);
  const explore = fs.readFileSync(path.resolve(__dirname, '../../app/explorar.tsx'), 'utf8');
  assert.match(explore, /<Toast persistent icon="cloud-offline-outline" text="No pudimos cargar los lugares\."/);
});

test('the real map screen restores its tabs after swipe and reopens results on submit/focus', () => {
  const patios = [{ id: 'mole-place', name: 'Cocina del Barrio', categories: ['Fondita'], menu: [], latitude: 19.4, longitude: -99.2 }, { id: 'other', name: 'Elotes', categories: ['Elotes'], menu: [], latitude: 19.4, longitude: -99.2 }];
  const initialRegion = { latitude: 19.4, longitude: -99.2, latitudeDelta: 0.012, longitudeDelta: 0.012 };
  const controller = {
    activeSavedCategories: [], aiMode: false, aiNote: '', allPatios: patios, savedIds: [], mapFilteredPatios: patios,
    searchActive: true, query: 'mole', isFiltering: true, searchPending: false, initialLoading: false,
    sheetMode: null, topMatchPerPatio: [{ patio: patios[0], item: { name: 'Mole' } }], visiblePatios: patios, idleMode: false, searchInputRef: { current: null },
    closeSheet() { throw new Error('Search swipe must preserve mole'); }, closeSearch() {}, clearSavedMapFilter() {},
    here: null, searchFrom: initialRegion, submittedQuery: 'mole', handleQueryChange(text) { controller.query = text; }, handleSubmitSearch() {}, searchFor() {}, openSearch() {}, setAiMode() {}, setVisibleRegion() {}, markMapMoved() {},
    person: null, personGiro: null, showPerson() {}, removePerson() {}, removePersonGiro() {}, clearSearch() {},
  };
  const filters = {}; const filterContext = { filters, setFilters() {} };
  const tabScroll = { onScroll() {}, reveal() {} };
  const components = Object.fromEntries(['PatioIdentityIcon', 'PatioCardInfo', 'BottomTabBar', 'SearchField'].map((name) => [name, name]));
  const f = fixture({
    'expo-router': { router: { push() {} }, Stack: { Screen: 'Stack.Screen' }, useLocalSearchParams: () => ({}) },
    'react-native-maps': { __esModule: true, default: 'MapView', Marker: 'Marker' },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 44, bottom: 34 }) },
    'expo-blur': { BlurView: 'BlurView' }, 'expo-linear-gradient': { LinearGradient: 'LinearGradient' }, '@expo/vector-icons': { Ionicons: 'Icon' },
    '@/components/place-icon': { PlaceIcon: 'Icon' },
    '@/components/business-category-icon': { BusinessCategoryIcon: 'BusinessCategoryIcon' },
    '@/components/place-marks': { PlaceDrop: 'PlaceDrop', SpotMark: 'SpotMark' },
    '@/lib/controllers/useFoodieExploreController': { FOODIE_INITIAL_REGION: initialRegion, useFoodieExploreController: () => controller },
    ...pieces,
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { accent: '#F2612F', isDark: false, bg: '#F8F8F5', textMute: 'rgba(17,18,20,0.5)' } }) },
    '@/lib/map-style': { MAP_STYLE_DARK: [], MAP_STYLE_LIGHT: [] },
    // Listo el mapa, se quita la pantalla de arranque (lib/launch).
    '@/lib/launch': { launchReady() {} },
    '@/components/patio-identity-icon': components, '@/components/patio-card-info': components,
    '@/components/bottom-tab-bar': components, '@/components/search-field': components,
    '@/components/dish-peek': { DishPeek: 'DishPeek' },
    '@/components/toast': { Toast: 'Toast' },
    '@/components/foodie-filter-bar': { FoodieFilterBar: 'FoodieFilterBar', matchesFoodieFilters: () => true },
    '@/lib/foodie-filters-context': { useFoodieFilters: () => filterContext },
    '@/lib/tab-bar-visibility': { useTabBarScroll: () => tabScroll, useHideTabBarWhile: () => {} },
    '@/lib/use-sheet-keyboard': { useSheetKeyboard: () => ({ keyboardInset: 0, keyboardVisible: false }) },
    '@/lib/use-known-location': { setKnownLocation() {} },
    '@/lib/use-map-location': { useMapLocation: () => ({ centerOnLocation() {}, cancelLocation() {}, locating: false, location: null }) },
    '@/lib/use-scroll-edges': { useScrollEdges: () => ({ onLayout() {}, onContentSizeChange() {}, onScroll() {} }) },
    '@/lib/recent-patios': { recordRecentPatio: async () => {} },
    '@/lib/patio-card-info': { patioCardAccessibilityLabel: (patio) => `Abrir ${patio.name}` },
    // Tus listas al día cuando cambian en su página (25 dic 2026).
    '@/lib/collections': { getCollections: async () => [], subscribeCollections: () => () => {} },
    '@/lib/dev-new-foodie': { isNewFoodieDemo: () => false },
    '@/lib/typography': { noWidow: (v) => v, headline: (v) => v },
    '@/lib/person-places': { peekPersonOnMap: () => null, loadPersonOnMap: async () => null },
    '@/components/saved-lists-group': { useSavedLists: () => [] },
    '@/lib/saved-lists': { savedListFilters: () => [] },
  });
  const screen = f.load('app/explorar.tsx').default;
  let tree = f.render(screen); let items = nodes(tree);
  assert.ok(!items.some((n) => n.type === 'BottomTabBar'));
  const header = items.find((n) => n.props.accessibilityLabel === 'Expandir resultados');
  swipe({ sheetPanResponder: { panHandlers: header.props } }, 600);
  tree = f.render(screen); items = nodes(tree);
  assert.equal(controller.query, 'mole');
  assert.equal(controller.isFiltering, true);
  assert.ok(items.some((n) => n.type === 'BottomTabBar'));
  const closingLayer = items.find((n) => n.type === 'Animated.View' && n.props.style?.transform);
  assert.equal(closingLayer.props.pointerEvents, 'none', 'The closing overlay must not swallow navigation touches');
  // El buscador en reposo es la misma pieza (`onOpen`, 22 dic 2026); este es el de escribir.
  const typing = () => items.find((n) => n.type === 'SearchField' && !n.props.onOpen);
  typing().props.onSubmitEditing();
  tree = f.render(screen); items = nodes(tree);
  assert.ok(!items.some((n) => n.type === 'BottomTabBar'));
  assert.ok(items.some((n) => n.props.accessibilityLabel === 'Expandir resultados'));
  items.find((n) => n.props.accessibilityLabel === 'Expandir resultados').props.onAccessibilityEscape();
  f.render(screen);
  typing().props.onFocus();
  tree = f.render(screen);
  assert.ok(!nodes(tree).some((n) => n.type === 'BottomTabBar'));
  const zoom = (delta) => {
    nodes(tree).find(n => n.type === 'MapView').props.onRegionChangeComplete({ ...initialRegion, latitudeDelta: delta, longitudeDelta: delta });
    tree = f.render(screen);
    return nodes(tree);
  };
  let markers = zoom(0.012).filter(n => n.type === 'Marker' && n.props.opacity === 1);
  assert.equal(markers.length, 1, 'Medium zoom only shows the matching place');
  assert.equal(nodes(markers[0]).some(n => n.type === 'PlaceDrop'), false);
  markers = zoom(0.004).filter(n => n.type === 'Marker' && n.props.opacity === 1);
  assert.equal(nodes(markers[0]).find(n => n.type === 'PlaceDrop').props.category, 'Fondita');
  markers = zoom(0.05).filter(n => n.type === 'Marker' && n.props.opacity === 1);
  assert.equal(markers.length, 1);
  assert.equal(markers[0].props.accessibilityLabel, '1 lugar, acercar mapa', 'Far clusters exclude nonmatching businesses');
  assert.equal(nodes(markers[0]).some(n => n.type === 'PlaceDrop'), false);
  assert.equal(controller.query, 'mole', 'Zoom never clears the search');
  controller.isFiltering = false;
  tree = f.render(screen);
  markers = nodes(tree).filter(n => n.type === 'Marker' && n.props.opacity === 1);
  assert.equal(markers[0].props.accessibilityLabel, '2 lugares, acercar mapa');
  assert.equal(nodes(markers[0]).some(n => n.type === 'Text'), false, 'Far grouped points have no visible numbers');
  f.unmount();
});

// Los lugares de alguien en el Mapa (Parco, 24 dic 2026; `docs/design/mapa-de-alguien-2026-12-24.png`):
// la persona va dentro del buscador como token (Apple, Search fields) y filtra todo lo demás.
function exploreController(searched) {
  const patios = [
    { id: 'a', name: 'La Clandestina', categories: ['Bar'], latitude: 19.41, longitude: -99.16, km: 0.35 },
    { id: 'b', name: 'Tacos Beto', categories: ['Tacos'], latitude: 19.42, longitude: -99.17, km: 0.2 },
    { id: 'c', name: 'Fonda Margarita', categories: ['Fondita'], latitude: 19.39, longitude: -99.17, km: 2.1 },
  ];
  const f = fixture({
    'react-native': { Keyboard: { dismiss() {} }, Alert: { alert() {} }, Share: { share() {} } },
    '@react-navigation/native': { useFocusEffect() {} },
    '@/lib/typography': { noWidow: (v) => v, headline: (v) => v },
    '@/lib/aiSearch': { fetchAiSearchIntent: async () => null },
    '@/lib/flags': { isFlagOn: () => false },
    '@/lib/review-search': { localReviewTerms: () => [], searchReviews: async () => new Map() },
    '@/lib/favorites': { getFavoritePatioIds: async () => [], peekFavoritePatioIds: () => [], toggleFavoritePatio: async () => [] },
    '@/lib/first-save-offer': { offerLunchReminderOnce: async () => {} },
    '@/lib/horario': { estaAbiertoAhora: () => true },
    // Hay tacos en a y en b; c es una fonda.
    '@/lib/menu': { searchLiveMenus: async (term, all) => { searched.push(term); return all.filter((patio) => patio.id !== 'c').map((patio) => ({ patio, section: 'TACOS', item: { name: 'Tacos', price: '20' }, score: 80 })); } },
    '@/lib/patios': { fetchPublicFonditas: async () => patios, knownPublicPlaces: () => patios },
    '@/lib/menu-store': { getFonditaId: () => null },
    '@/lib/visits': { rememberVisitPlaces: async () => {} },
    '@/lib/saved-map-filters': { getSavedMapCategories: async () => [], peekSavedMapCategories: () => [], setSavedMapCategories: async () => {} },
    '@/lib/geo': { distanceKm: () => 0 },
    '@/lib/place-map': { inRegion: () => true, placeAreas: () => '', placeWhere: (patio) => ({ ...patio, key: patio.id }), searchOrigin: (_here, region) => region },
    '@/lib/use-known-location': { useKnownLocation: () => [null] },
    '@/lib/analytics': { setAnalyticsZone() {}, track() {} },
  });
  const hook = f.load('lib/controllers/useFoodieExploreController.ts').useFoodieExploreController;
  return { ...f, render: () => f.render(hook) };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
const ids = (map) => map.topMatchPerPatio.map((match) => match.patio.id);

test('someone in the search field: all their places, what you type only inside them, and every way out takes them away', async () => {
  const searched = [];
  const f = exploreController(searched);
  let map = f.render();
  assert.equal(map.isFiltering, false);
  const arturo = { id: 'arturo', name: 'Arturo M.', placeIds: ['c', 'a', 'cerrado'] };
  map.showPerson(arturo); map = f.render();
  assert.equal(map.isFiltering, true);
  assert.equal(map.searchActive, true, 'the search field shows their name');
  assert.equal(map.searchAutoFocus, false, 'from the profile the keyboard stays down');
  assert.equal(map.query, '');
  assert.equal(map.searchPending, false, 'their places are known: nothing to wait for');
  assert.deepEqual(ids(map), ['a', 'c'], 'all their places, the nearest first; one no longer on Patio is left out');
  assert.ok(map.topMatchPerPatio.every((match) => match.section === 'LUGAR'), 'each one with its usual row');
  assert.deepEqual(searched, [], 'showing their places searches nothing');

  map.handleQueryChange('tacos'); map = f.render();
  map.handleSubmitSearch(); map = f.render();
  await settle(); map = f.render();
  assert.deepEqual(ids(map), ['a'], 'b has tacos but is not theirs');
  map.handleQueryChange(''); map = f.render();
  assert.deepEqual(ids(map), ['a', 'c'], 'clearing the text goes back to all their places');

  map.handleQueryChange('tacos'); map = f.render();
  map.handleSubmitSearch(); map = f.render();
  await settle(); map = f.render();
  map.removePerson(); map = f.render();
  assert.equal(map.person, null);
  assert.equal(map.query, 'tacos', 'removing them keeps what you typed, like a token in Mail');
  assert.deepEqual(ids(map), ['b', 'a'], 'and searches the whole map');

  for (const way of ['clearSearch', 'closeSearch', 'openNearby', 'openSaved', 'closeSheet']) {
    map.showPerson(arturo); map = f.render();
    assert.equal(map.person, arturo);
    map[way](); map = f.render();
    assert.equal(map.person, null, `${way} takes them away`);
  }
  map.showPerson(arturo); map = f.render();
  map.clearSearch(); map = f.render();
  assert.equal(map.isFiltering, false, 'the ✕ clears their name and the text, like iOS');
  // Desde el aro de un giro: sus lugares de ese giro, en su propio token; quitarlo deja todos.
  map.showPerson(arturo, 'Fondita'); map = f.render();
  assert.equal(map.personGiro, 'Fondita');
  assert.deepEqual(ids(map), ['c'], 'only their fonditas');
  map.removePersonGiro(); map = f.render();
  assert.equal(map.person, arturo, 'removing the giro keeps them');
  assert.deepEqual(ids(map), ['a', 'c'], 'and shows all their places');
  map.showPerson(arturo, 'Fondita'); map = f.render();
  map.removePerson(); map = f.render();
  assert.equal(map.personGiro, null, 'removing them removes their giro too');
  map.showPerson(arturo); map = f.render();
  map.searchFor('Tacos Beto'); map = f.render();
  assert.equal(map.person, null, 'a search asked from elsewhere (the branches store) is a new search');
  await settle();
  f.unmount();
});

test('the search field carries the person as a token: no placeholder, the ✕ and backspace take it away', () => {
  const f = fixture({
    'react-native': {
      StyleSheet: { create: (v) => v, absoluteFillObject: {} }, useWindowDimensions: () => ({ fontScale: 1 }),
      View: 'View', Text: 'Text', TextInput: 'TextInput', TouchableOpacity: 'TouchableOpacity', Pressable: 'Pressable',
    },
    '@expo/vector-icons': { Ionicons: 'Icon' }, 'expo-blur': { BlurView: 'BlurView' },
    ...pieces,
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { isDark: false, glass: 'glass', fill: 'fill', surface: 'surface', text: 'text', textSecondary: 'sec', accent: 'accent' } }) },
    '@/lib/typography': { noWidow: (v) => v, headline: (v) => v },
  });
  const { SearchField, TOKEN } = f.load('components/search-field.tsx');
  let removed = 0; let cleared = 0;
  const field = (props) => nodes(f.render(SearchField, { value: '', placeholder: '¿Qué se te antoja?', onCancel() {}, onClear: () => { cleared++; }, ...props }));
  const token = { label: 'María Fernanda G.', onRemove: () => { removed++; } };
  let items = field({});
  assert.equal(items.find((n) => n.type === 'TextInput').props.placeholder, '¿Qué se te antoja?');
  assert.ok(!items.some((n) => n.props.accessibilityLabel === 'Borrar búsqueda'), 'nothing to clear in an empty field');

  items = field({ token });
  const input = items.find((n) => n.type === 'TextInput');
  assert.equal(input.props.placeholder, undefined, 'with a token there is no placeholder, like iOS');
  const chip = items.find((n) => n.type === 'Pressable');
  assert.equal(chip.props.accessibilityLabel, 'Lugares de María Fernanda G.');
  assert.equal(chip.props.style[0].minHeight, TOKEN.height);
  assert.equal(chip.props.style[0].borderRadius, TOKEN.height / 4, 'its corner is its height ÷ 4');
  const name = nodes(chip).find((n) => n.type === 'Text');
  assert.equal(name.props.numberOfLines, 1, 'a name never wraps');
  assert.equal(name.props.adjustsFontSizeToFit, true, 'a long name gets smaller instead');
  assert.equal(Math.round(15 * name.props.minimumFontScale), 11, 'down to 11 at the most');
  assert.equal(nodes(chip).find((n) => n.type === 'AvatarCircle').props.size, TOKEN.avatar);
  chip.props.onAccessibilityAction({ nativeEvent: { actionName: 'remove' } });
  assert.equal(removed, 1, 'VoiceOver removes it with its action');
  input.props.onKeyPress({ nativeEvent: { key: 'Backspace' } });
  assert.equal(removed, 2, 'backspace in the empty field removes it');
  items.find((n) => n.props.accessibilityLabel === 'Borrar búsqueda').props.onPress();
  assert.equal(cleared, 1, 'the ✕ shows with only the token and clears everything');

  items = field({ token, value: 'tacos' });
  items.find((n) => n.type === 'TextInput').props.onKeyPress({ nativeEvent: { key: 'Backspace' } });
  assert.equal(removed, 2, 'backspace with text deletes the text, never the token');
  f.unmount();
});

test('their places: what they reviewed first, then their profile lists; a private profile you do not follow shows nothing', async () => {
  const rows = { user_profiles: null, collections: [], reviews: [] };
  let follow = 'none'; let me = 'yo';
  const query = (table) => {
    const chain = { select: () => chain, eq: () => chain, order: () => chain, limit: () => chain,
      maybeSingle: async () => ({ data: rows[table], error: null }),
      then: (resolve) => resolve({ data: rows[table], error: null }) };
    return chain;
  };
  const f = fixture({
    '@/lib/supabase': { supabase: { from: query, auth: { getUser: async () => ({ data: { user: { id: me } } }) } } },
    '@/lib/profile-privacy': { getFollowStatus: async () => follow },
  });
  const places = f.load('lib/person-places.ts');
  assert.deepEqual(places.personPlaceIds(['a', 'b'], [{ placeIds: ['b', 'c'] }, { placeIds: ['a', 'd'] }]), ['a', 'b', 'c', 'd']);
  assert.equal(places.placesOnPatio(['a', 'b', 'gone'], new Set(['a', 'b', 'x'])), 2, 'only the places on Patio count');

  assert.equal(await places.loadPersonOnMap('arturo'), null, 'someone who does not exist, or blocked you');
  rows.user_profiles = { user_id: 'arturo', display_name: 'Arturo M.', avatar_url: 'cara.jpg', visibility: 'private' };
  rows.reviews = [{ negocio_id: 'a' }, { negocio_id: 'b' }, { negocio_id: 'a' }];
  rows.collections = [{ id: 'l', collection_places: [{ negocio_id: 'c', sort_order: 2 }, { negocio_id: 'b', sort_order: 1 }] }];
  assert.equal(await places.loadPersonOnMap('arturo'), null, 'a private profile you do not follow');
  follow = 'accepted';
  const arturo = await places.loadPersonOnMap('arturo');
  assert.deepEqual(arturo, { id: 'arturo', name: 'Arturo M.', avatarUrl: 'cara.jpg', placeIds: ['a', 'b', 'c'] });
  assert.equal(places.peekPersonOnMap('arturo'), arturo, 'remembered for the map');
  follow = 'none'; me = 'arturo';
  assert.ok(await places.loadPersonOnMap('arturo'), 'your own, even private');
});

// «Sus lugares» en su perfil (Parco, 24 dic 2026, opción A de docs/design/sus-lugares-escala-2026-12-24.png):
// bajo «Seguir», su mapa y un círculo por giro, como las historias destacadas de Instagram.
test('their places on their profile: their map, then one circle per giro from most to least, each opening the map with that giro', () => {
  const categories = fixture().load('lib/patio-categories.ts');
  assert.equal(categories.categoryCountWord('Fondita', 1), 'fondita');
  assert.equal(categories.categoryCountWord('Fondita', 820), 'fonditas');
  assert.equal(categories.categoryCountWord('Café', 2), 'cafés');
  assert.equal(categories.categoryCountWord('Venta en casa', 3), 'ventas en casa');
  assert.equal(categories.categoryCountWord('Otro', 2), null, 'what someone wrote is not pluralized by guessing');
  assert.equal(categories.categoryCountWord('constructor', 2), null);

  const f = fixture({
    '@/lib/supabase': { supabase: {} },
    '@/lib/profile-privacy': { getFollowStatus: async () => 'none' },
  });
  const { placesByGiro } = f.load('lib/person-places.ts');
  const places = new Map([
    ['a', { categories: ['Fondita'] }], ['b', { categories: ['Café', 'Postres'] }], ['c', { categories: ['Fondita', 'Fondita'] }],
    ['d', { categories: ['Café'] }], ['e', { categories: ['Otro'] }], ['f', { categories: ['Tacos'] }], ['g', { categories: ['Postres'] }],
  ]);
  assert.deepEqual(placesByGiro(['a', 'b', 'c', 'd', 'e', 'f', 'gone', 'a'], places), [
    { category: 'Fondita', count: 2 }, { category: 'Café', count: 2 }, { category: 'Tacos', count: 1 }, { category: 'Postres', count: 1 },
  ], 'most first, ties in the taxonomy order; a place with two giros counts in both, like the map filter; each place once');
  assert.deepEqual(placesByGiro([], places), []);

  const g = fixture({
    '@/components/business-category-icon': { BusinessCategoryIcon: 'BusinessCategoryIcon' },
    '@/lib/map-style': { MAP_TINT: { light: { land: 'land', park: 'park', road: 'road' }, dark: { land: 'night', park: 'park', road: 'road' } } },
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { isDark: false, fill: 'fill', line: 'line', text: 'text', textSecondary: 'sec', accent: 'accent' } }) },
  });
  const { ProfilePlaces, placeStep } = g.load('components/profile-places.tsx');
  assert.deepEqual([placeStep(31.6), placeStep(68.3), placeStep(77.8), placeStep(120.2)], [76, 77, 86, 129], 'the widest name + 8, never under 76');
  const opened = [];
  const draw = (props) => nodes(g.render(ProfilePlaces, { name: 'Fer G.', total: 1248, giros: [{ category: 'Fondita', count: 820 }, { category: 'Café', count: 1 }], onOpen: (giro) => opened.push(giro ?? 'todos'), ...props }));
  // Los componentes de adentro se pintan como React: hasta llegar a lo nativo.
  const deep = (node) => {
    if (Array.isArray(node)) return node.flatMap(deep);
    if (!node || typeof node !== 'object') return [];
    if (typeof node.type === 'function') return deep(node.type(node.props));
    return [node, ...deep(node.props?.children)];
  };
  const items = deep(g.render(ProfilePlaces, { name: 'Fer G.', total: 1248, giros: [{ category: 'Fondita', count: 820 }, { category: 'Café', count: 1 }], onOpen: (giro) => opened.push(giro ?? 'todos') }));
  const buttons = items.filter((n) => n.props.accessibilityRole === 'button');
  assert.deepEqual(buttons.map((n) => n.props.accessibilityLabel), ['Todos, 1,248 lugares de Fer G.', '820 fonditas de Fer G.', '1 café de Fer G.'], 'its map first, then its giros, said whole');
  assert.ok(buttons.every((n) => n.props.accessibilityHint === 'Ver en el mapa' && n.props.activeOpacity === 0.7));
  const texts = items.filter((n) => n.type === 'Text');
  const shown = texts.filter((n) => n.props.numberOfLines === 1);
  assert.deepEqual(shown.map((n) => n.props.children), ['Todos', 'Fonditas', 'Cafés'], 'like highlights, a name under each ring: how many, the map and VoiceOver say it');
  const measured = texts.filter((n) => n.props.onLayout);
  assert.deepEqual(measured.map((n) => n.props.children), ['Todos', 'Fonditas', 'Cafés'], 'each name is measured whole, so none gets cut');
  assert.equal(shown.length + measured.length, texts.length);
  assert.equal(items.filter((n) => n.props.style?.[1]?.backgroundColor === 'accent').length, 5, 'its map, with a dot per place up to five');
  assert.ok(items.some((n) => n.type === 'BusinessCategoryIcon' && n.props.category === 'Fondita' && n.props.size === 24));
  buttons.forEach((button) => button.props.onPress());
  assert.deepEqual(opened, ['todos', 'Fondita', 'Café']);
  // Desde la orilla, deslizar regresa: la fila no se queda con el dedo.
  assert.ok(items.some((n) => n.props.style?.[1]?.width === 16 && n.props.style?.[0]?.left === 0));
  assert.equal(draw({ total: 0 }).length, 0, 'without places on Patio there is no row');
  const one = deep(g.render(ProfilePlaces, { name: 'Fer G.', total: 1, giros: [], onOpen() {} }));
  assert.equal(one.filter((n) => n.props.style?.[1]?.backgroundColor === 'accent').length, 1, 'one place, one dot');
  assert.equal(one.find((n) => n.props.accessibilityRole === 'button').props.accessibilityLabel, 'Todos, 1 lugar de Fer G.');
  // La fila espera su paso y no brinca; medida, un paso para todos y el primer aro en 16.
  const props = { name: 'Fer G.', total: 1248, giros: [{ category: 'Venta en casa', count: 3 }, { category: 'Café', count: 1 }], onOpen() {} };
  const fresh = fixture({
    '@/components/business-category-icon': { BusinessCategoryIcon: 'BusinessCategoryIcon' },
    '@/lib/map-style': { MAP_TINT: { light: { land: 'land', park: 'park', road: 'road' }, dark: { land: 'night', park: 'park', road: 'road' } } },
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { isDark: false, fill: 'fill', line: 'line', text: 'text', textSecondary: 'sec', accent: 'accent' } }) },
  });
  const Fresh = fresh.load('components/profile-places.tsx').ProfilePlaces;
  const waiting = deep(fresh.render(Fresh, props));
  assert.deepEqual(waiting.find((n) => n.type === 'ScrollView').props.style, { opacity: 0 }, 'not seen until it knows its step');
  waiting.filter((n) => n.type === 'Text' && n.props.onLayout).forEach((n) => n.props.onLayout({ nativeEvent: { layout: { width: { Todos: 31.6, 'Ventas en casa': 120.2, Cafés: 30 }[n.props.children] } } }));
  const ready = deep(fresh.render(Fresh, props));
  const row = ready.find((n) => n.type === 'ScrollView');
  assert.equal(row.props.style, false);
  const columns = ready.filter((n) => n.props.accessibilityRole === 'button');
  assert.ok(columns.every((n) => n.props.style[1].width === 129), 'one step for all, from the widest name');
  assert.equal(columns[0].props.style[1].marginLeft, 16 - (129 - 60) / 2, 'large text: the first ring stays at 16');
  assert.deepEqual(row.props.contentContainerStyle, { paddingHorizontal: 0 });

  // El Mapa: con alguien y un giro, ese giro en Filtros; con su mapa, todos.
  const explore = fs.readFileSync(path.resolve(__dirname, '../../app/explorar.tsx'), 'utf8');
  // El giro va en su propio token, junto a la persona; tus Filtros se quedan sin giro (Parco, 25
  // dic 2026, opción B de docs/design/sus-lugares-token-2026-12-25.png).
  assert.match(explore, /setFilters\(\(current\) => \(\{ \.\.\.current, categories: \[\] \}\)\);\n\s+showPerson\(found, giro \|\| undefined\);/);
  assert.match(explore, /filterToken=\{person && personGiro \? \{ label: categoryPluralName\(personGiro\), onRemove: removePersonGiro \} : undefined\}/);
  assert.match(explore, /if \(person\) router\.push\(\{ pathname: '\/foodie\/\[id\]', params: \{ id: person\.id, name: person\.name, regreso: '1' \} \}\);\n\s+else closeSearch\(\);/, 'with someone, ‹ goes back to their profile');
  const profile = fs.readFileSync(path.resolve(__dirname, '../../app/foodie/[id].tsx'), 'utf8');
  assert.match(profile, /rememberPersonOnMap\(\{ id: profile\.user_id, name: author\.name, avatarUrl: profile\.avatar_url, placeIds \}\);/, 'the map takes them without asking again');
  assert.match(profile, /if \(root\) router\.replace\(\{ pathname: '\/explorar', params \}\);\n\s+else openMap\(params\);/, 'your tab moves to the map; someone else’s goes back to the map below');
  // Con otra pestaña abajo (Patios, Hoy), `dismissTo` ponía un Mapa enmarcado encima de la ficha
  // (QA de Parco, 25 dic 2026): sin Mapa abajo se cierran las hojas y la pestaña pasa a ser el Mapa.
  const openMap = fs.readFileSync(path.resolve(__dirname, '../../lib/open-map.ts'), 'utf8');
  assert.match(openMap, /openTab\('\/explorar', params\)/);
  // Ir a una pestaña, igual en toda la app (lib/navigation): con ella abajo, `dismissTo`; sin
  // ella, se cierra todo y pasa a ser la raíz.
  const navigation = fs.readFileSync(path.resolve(__dirname, '../../lib/navigation.ts'), 'utf8');
  assert.match(navigation, /if \(routes\.some\(\(route\) => route\.name === name\)\) \{\n\s+router\.dismissTo\(href\);/);
  assert.match(navigation, /if \(routes\.length > 1\) router\.dismissAll\(\);\n\s+router\.replace\(href\);/);
  const ficha = fs.readFileSync(path.resolve(__dirname, '../../app/patio/[id].tsx'), 'utf8');
  assert.match(ficha, /if \(own\) router\.push\(\{ pathname: '\/explorar', params \}\);\n\s+else openMap\(params\);/, 'the branches go back to the map the same way');
  assert.match(profile, /<ProfilePlaces style=\{s\.places\} name=\{author\.name\} total=\{placesTotal\} giros=\{giros\} onOpen=\{openPlaces\} \/>\n\s+\{\/\* Un ícono por sección/, 'under «Seguir», above the tabs, and only when you can see the profile');
});

test('no results with someone in the search field talks about their places', () => {
  const copy = fixture().load('lib/search-copy.ts');
  assert.equal(copy.noResultsTitle('Chilaquiles'), 'Uy, por aquí no hay chilaquiles');
  assert.equal(copy.noResultsInPerson('Tacos', false), 'Uy, en sus lugares no hay tacos');
  assert.equal(copy.noResultsInPerson('algo barato para desayunar cerca', false), 'Uy, en sus lugares no hay nada así');
  assert.equal(copy.noResultsInPerson('', true), 'Uy, con estos filtros no queda ninguno de sus lugares');
  assert.equal(copy.noResultsInPerson('', false), 'Uy, sus lugares todavía no salen en Patio');
  assert.equal(copy.noResultsInPersonHint('', true, 'Arturo M.'), 'Quita un filtro para ver todos sus lugares.');
  assert.equal(copy.noResultsInPersonHint('tacos', true, 'Arturo M.'), 'Quita a Arturo M. del buscador para buscar en todo el mapa.');
});
