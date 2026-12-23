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
  assert.match(controller, /\.catch\(\(\) => \{\}\)\n\s*\.finally\(\(\) => \{ if \(alive\.current\) setInitialLoading\(false\); \}\)/, 'a failed request keeps the places it had');
});

test('the real map screen restores its tabs after swipe and reopens results on submit/focus', () => {
  const patios = [{ id: 'mole-place', name: 'Cocina del Barrio', categories: ['Fondita'], latitude: 19.4, longitude: -99.2 }, { id: 'other', name: 'Elotes', categories: ['Elotes'], latitude: 19.4, longitude: -99.2 }];
  const initialRegion = { latitude: 19.4, longitude: -99.2, latitudeDelta: 0.012, longitudeDelta: 0.012 };
  const controller = {
    activeSavedCategories: [], aiMode: false, aiNote: '', allPatios: patios, savedIds: [], mapFilteredPatios: patios,
    searchActive: true, query: 'mole', isFiltering: true, searchPending: false, initialLoading: false,
    sheetMode: null, topMatchPerPatio: [{ patio: patios[0], item: { name: 'Mole' } }], visiblePatios: patios, idleMode: false, searchInputRef: { current: null },
    closeSheet() { throw new Error('Search swipe must preserve mole'); }, closeSearch() {}, clearSavedMapFilter() {},
    here: null, searchFrom: initialRegion, submittedQuery: 'mole', handleQueryChange(text) { controller.query = text; }, handleSubmitSearch() {}, searchFor() {}, openSearch() {}, setAiMode() {}, setVisibleRegion() {}, markMapMoved() {},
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
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { accent: '#F2612F', isDark: false } }) },
    '@/lib/map-style': { MAP_STYLE_DARK: [], MAP_STYLE_LIGHT: [] },
    // Listo el mapa, se quita la pantalla de arranque (lib/launch).
    '@/lib/launch': { launchReady() {} },
    '@/components/patio-identity-icon': components, '@/components/patio-card-info': components,
    '@/components/bottom-tab-bar': components, '@/components/search-field': components,
    '@/components/dish-peek': { DishPeek: 'DishPeek' },
    '@/components/foodie-filter-bar': { FoodieFilterBar: 'FoodieFilterBar', matchesFoodieFilters: () => true },
    '@/lib/foodie-filters-context': { useFoodieFilters: () => filterContext },
    '@/lib/tab-bar-visibility': { useTabBarScroll: () => tabScroll, useHideTabBarWhile: () => {} },
    '@/lib/use-sheet-keyboard': { useSheetKeyboard: () => ({ keyboardInset: 0, keyboardVisible: false }) },
    '@/lib/use-known-location': { setKnownLocation() {} },
    '@/lib/use-map-location': { useMapLocation: () => ({ centerOnLocation() {}, cancelLocation() {}, locating: false, location: null }) },
    '@/lib/use-scroll-edges': { useScrollEdges: () => ({ onLayout() {}, onContentSizeChange() {}, onScroll() {} }) },
    '@/lib/recent-patios': { recordRecentPatio: async () => {} },
    '@/lib/patio-card-info': { patioCardAccessibilityLabel: (patio) => `Abrir ${patio.name}` },
    '@/lib/collections': { getCollections: async () => [] },
    '@/lib/typography': { noWidow: (v) => v },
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
