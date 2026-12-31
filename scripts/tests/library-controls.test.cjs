/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { tokens, pieces, drawnButton } = require('./interface-mocks.cjs');

function pureModule(file) {
  const filename = path.resolve(__dirname, '../..', file);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)((id) => (id === 'react-native' ? { StyleSheet: { hairlineWidth: 0.5 } } : pureModule(path.resolve(path.dirname(filename), `${id}.ts`))), module, module.exports);
  return module.exports;
}
const layoutMetrics = pureModule('lib/layout-metrics.ts');
const surfaceStyles = pureModule('lib/surface-styles.ts');

// Exercise the actual component handlers; native views and modal completion
// are boundaries, not a claim of physical-device rendering coverage.
function fixture(file, overrides = {}) {
  const slots = [];
  const effects = [];
  let cursor = 0;
  let deferUpdates = false;
  const deferredUpdates = [];
  const react = {
    useState(initial) {
      const index = cursor++;
      if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial;
      return [slots[index], (value) => {
        const apply = () => { slots[index] = typeof value === 'function' ? value(slots[index]) : value; };
        if (deferUpdates) deferredUpdates.push(apply);
        else apply();
      }];
    },
    useRef(initial) {
      const index = cursor++;
      if (!(index in slots)) slots[index] = { current: initial };
      return slots[index];
    },
    useCallback: (fn) => fn,
    useMemo: (fn) => fn(),
    useEffect(fn, deps) {
      const index = cursor++;
      if (!slots[index] || deps.some((item, i) => !Object.is(item, slots[index].deps[i]))) {
        effects.push(() => { slots[index]?.cleanup?.(); slots[index] = { deps, cleanup: fn() }; });
      }
    },
  };
  // Se dibujan la fila de lista, el renglón de menú y el botón: lo que se toca.
  const jsx = (type, props) => type?.name === 'LibraryListRow' || type?.name === 'MenuRow' || type === drawnButton ? type(props) : ({ type, props: props ?? {} });
  const animate = () => ({ start: (callback) => callback?.({ finished: true }) });
  const native = Object.fromEntries(['ActivityIndicator', 'Modal', 'View', 'Text', 'TextInput', 'ScrollView', 'TouchableOpacity', 'TouchableWithoutFeedback', 'KeyboardAvoidingView', 'Pressable'].map((name) => [name, name]));
  const mockNow = { dia: 2, minutos: 600 };
  const mocks = {
    react,
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'Fragment' },
    '@/lib/analytics': { track() {}, setAnalyticsZone() {}, setAnalyticsRole() {} },
    'react-native': {
      ...native, Platform: { OS: 'ios' },
      useWindowDimensions: () => ({ width: 320, height: 568, fontScale: 1 }),
      Dimensions: { get: () => ({ width: 320, height: 568 }) },
      StyleSheet: { create: (value) => value, hairlineWidth: 0.5, absoluteFillObject: {}, absoluteFill: {} },
      Keyboard: { dismiss() {}, addListener: () => ({ remove() {} }) },
      Alert: { alert() {}, prompt() {} },
      Share: { share: async () => {} },
      PanResponder: { create: () => ({ panHandlers: {} }) },
      Animated: { Value: class { setValue() {} interpolate() { return 1; } }, View: 'Animated.View', timing: animate, spring: animate, parallel: animate, multiply: () => 1 },
    },
    // Reducir movimiento apagado: las hojas se deslizan como siempre.
    '@/lib/use-reduce-motion': { useReduceMotion: () => false },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }) },
    '@react-native-community/datetimepicker': { __esModule: true, default: 'DateTimePicker' },
    '@expo/vector-icons': { Ionicons: 'Icon', MaterialCommunityIcons: 'MaterialIcon' },
    'expo-symbols': { SymbolView: 'SymbolView' },
    '@/components/pin-icon': { PinIcon: 'PinIcon' },
    '@/components/place-icon': { PlaceIcon: 'Icon' },
    '@/components/payment-icon': { PaymentIcon: 'PaymentIcon' },
    '@/components/tint-icon': { TintIcon: 'TintIcon', ANDROID_ICONS: { pin: 'pin.png', pinOff: 'pin-off.png' } },
    'expo-blur': { BlurView: 'BlurView' },
    '@/components/bottom-content-fade': { BottomContentFade: 'BottomContentFade' },
    'expo-linear-gradient': { LinearGradient: 'LinearGradient' },
    'expo-location': { getForegroundPermissionsAsync: async () => ({ granted: false }) },
    'expo-haptics': {
      selectionAsync: async () => {}, impactAsync: async () => {}, notificationAsync: async () => {},
      ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' }, NotificationFeedbackType: { Success: 'success' },
    },
    '@/lib/collections': {},
    'expo-router': { router: { push() {} }, useFocusEffect() {} },
    '@/components/make-list-private': { confirmMakePrivate: (run) => run() },
    '@/components/saved-lists-group': { SavedListsGroup: ({ empty }) => empty ?? null, useSavedLists: () => [] },
    '@/lib/saved-lists': { savedListFilterId: (id) => `guardada:${id}`, savedListPlaces: async () => [], setListSaved: async () => {}, savedListFilters: () => [] },
    '@/lib/horario': {
      ahoraCDMX: () => mockNow,
      DIA_CORTO: { 1: 'Lun', 2: 'Mar', 3: 'Mié', 4: 'Jue', 5: 'Vie', 6: 'Sáb', 7: 'Dom' },
      DIAS_ORDEN_LUNES: [1, 2, 3, 4, 5, 6, 7],
      estaAbiertoAhora: (weeklyHours) => weeklyHours?.open === true,
      atHour: (minutes) => `a las ${Math.floor(minutes / 60)}`,
      hhmmToDate: () => new Date(2026, 8, 16, 10, 0),
      minutosAHHMM: (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
    },
    '@/lib/sheet-motion': {
      isVerticalSheetDrag: (dx, dy) => dy > 8 && Math.abs(dy) > Math.abs(dx),
      SHEET_DISMISS_MS: 190,
      SHEET_DRAG_ACTIVATION: 8,
      SHEET_SPRING: { stiffness: 320, damping: 30, mass: 0.75, useNativeDriver: true },
      shouldDismissSheet: (dy, vy) => dy > 70 || vy > 0.9,
    },
    '@/lib/use-sheet-keyboard': { useSheetKeyboard: () => ({ keyboardInset: 0, keyboardVisible: false, viewportHeight: 568 }) },
    '@/lib/layout-metrics': layoutMetrics,
    '@/lib/surface-styles': surfaceStyles,
    ...pieces,
    '@/components/button': { Button: drawnButton },
    // Los gestos se encadenan; cada uno guarda lo que le pusieron para llamarlo en la prueba.
    'react-native-gesture-handler': { GestureHandlerRootView: 'GestureHandlerRootView', GestureDetector: 'GestureDetector',
      Gesture: (() => {
        const chain = () => { const handlers = {}; const gesture = new Proxy({ handlers }, { get: (target, key) => key in target ? target[key] : (value) => { handlers[key] = value; return gesture; } }); return gesture; };
        return { Pan: chain, Native: chain, Simultaneous: (...gestures) => ({ gestures }) };
      })() },
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { isDark: false, text: '#111', bg: '#fff', border: '#eee', accent: '#f60', danger: '#FF3B30' } }) },
    '@/lib/tab-bar-visibility': { useTabBarScroll: () => ({ onScroll() {}, reveal() {} }), useHideTabBarWhile: () => {} },
    '@/lib/recent-patios': { recordRecentPatio: async () => {} },
    '@/lib/patio-sort': { patioTypicalPrice: () => null, sortPatiosByMetric: (items) => [...items] },
    '@/lib/place-map': pureModule('lib/place-map.ts'),
    '@/lib/dish-diet': { hasVegetarian: () => false },
    '@/components/toggle-switch': { ToggleSwitch: () => null },
    '@/components/patio-status-indicator': { PatioStatusIndicator: 'PatioStatusIndicator' },
    '@/components/patio-identity-icon': { PatioIdentityIcon: 'PatioIdentityIcon' },
    '@/lib/patio-card-info': { patioCardAccessibilityLabel: (patio) => `Abrir ${patio.name}`, getPatioCardInfo: () => ({ verified: false, publicRatingValue: null }) },
    '@/lib/prices': { publicCurrency: (price) => (price ? (String(price).startsWith('$') ? price : `$${price}`) : '') },
    '@/lib/geo': { distanceKm: () => 0, formatDistance: () => '0 m' },
    '@/lib/typography': { noWidow: (value) => value, headline: (value) => value },
    '@/components/search-field': { SearchField: 'SearchField' },
    '@/components/action-sheet': { menuWidthFor: () => 240, ActionSheet: 'ActionSheet', MenuRow: 'MenuRow' },
    '@/components/library-sheet': { LibrarySheet: function LibrarySheet() {} },
    '@/components/library-list-row': { LibraryListRow: (props) => ({ type: 'TouchableOpacity', props: { ...props, accessibilityRole: 'checkbox', accessibilityLabel: `${props.title}, ${props.count} ${props.count === 1 ? props.unit : props.unit === 'lugar' ? 'lugares' : 'menús'}`, accessibilityState: { checked: props.checked }, children: [] } }) },
    '@/components/rename-dialog': { RenameDialog: 'RenameDialog' },
    '@/lib/use-scroll-edges': { useScrollEdges: () => ({ top: false, bottom: false, onScroll() {}, onLayout() {}, onContentSizeChange() {} }) },
    '@/lib/use-pull-refresh': { usePullRefresh: () => ({ refreshing: false, onRefresh() {} }) },
    '@/lib/use-known-location': { useKnownLocation: () => [null, () => {}] },
    '@/components/selection-actions': { SelectionActions: 'SelectionActions' },
    '@/components/selection-header': { SelectionHeader: 'SelectionHeader' },
    '@/components/friend-faces': { FriendFaces: 'FriendFaces' },
    '@/lib/friends-by-place': { friendsSpoken: () => '', refreshFriendsByPlace: async () => {}, useFriendsAt: () => [], useFriendsByPlace: () => ({}) },
    '@/components/patio-card-info': { PatioCardInfo: 'PatioCardInfo', PatioCardPrice: 'PatioCardPrice', PatioMetaLine: 'PatioMetaLine' },
    '@/components/back-light': { BackLight: ({ children }) => children, useBackLight: () => false },
    '@/components/top-content-fade': { FadeScrollView: 'ScrollView', TopContentFade: 'TopContentFade' },
    ...overrides,
  };
  // Una lista sin nombre se llama «Lista nueva» en todos lados (25 dic 2026): la regla es de
  // lib/collections y cada prueba trae solo lo que cambia.
  mocks['@/lib/collections'] = { collectionTitle: (collection) => collection.title.trim() || 'Lista nueva', ...mocks['@/lib/collections'] };
  const output = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)((id) => {
    if (!Object.hasOwn(mocks, id)) throw new Error(`Unexpected import: ${id}`);
    return mocks[id];
  }, module, module.exports);
  return {
    exports: module.exports,
    native: mocks['react-native'],
    deferStateUpdates() { deferUpdates = true; },
    flushStateUpdates() {
      deferUpdates = false;
      deferredUpdates.splice(0).forEach((apply) => apply());
    },
    render(component, props) {
      cursor = 0;
      const result = component(props);
      effects.splice(0).forEach((effect) => effect());
      return result;
    },
  };
}

function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== 'object') return [];
  return [node, ...nodes(node.props?.children)];
}

test('one rating star acknowledges a valid personal vote while retaining the public average', () => {
  const f = fixture('components/patio-card-info.tsx', { '@/lib/patio-card-info': pureModule('lib/patio-card-info.ts') });
  const props = { patio: { name: 'Cocina con un nombre muy largo', area: 'Centro', menu: [], rating: '4.7', ratingCount: 213, isVerifiedBusiness: true }, personalRating: 2, showPersonalRating: true, variant: 'grid', showPrice: false };
  let tree = f.render(f.exports.PatioCardInfo, props);
  const star = (value) => nodes(value).filter((node) => node.type === 'Icon' && node.props.name === 'star');
  assert.equal(star(tree).length, 1);
  assert.equal(star(tree)[0].props.color, '#f60');
  assert.ok(nodes(tree).some((node) => node.props?.children === '4.7 (213)'));
  assert.ok(nodes(tree).some((node) => /Calificación pública, 4.7.*213 reseñas.*Tu calificación, 2.0/.test(node.props?.accessibilityLabel ?? '')));
  // 2026-11-08 (ley de casos de largo): el nombre baja de renglón, nunca se corta.
  // 6 dic 2026: el sello va pegado al nombre y VoiceOver lo dice en el nombre mismo.
  const nameNode = nodes(tree).find((node) => node.props?.accessibilityLabel === `${props.patio.name}, negocio verificado`);
  assert.equal(nameNode.props.numberOfLines, undefined);
  assert.equal(nameNode.props.ellipsizeMode, undefined);
  for (const personalRating of [null, 0, 6, NaN]) {
    tree = f.render(f.exports.PatioCardInfo, { ...props, personalRating, variant: 'list' });
    assert.equal(star(tree).length, 1);
    assert.notEqual(star(tree)[0].props.color, '#f60');
    assert.ok(nodes(tree).some((node) => node.props?.children === '4.7 (213)'));
  }
});

test('location uses a middle dot only between real area and distance and speaks the full values', () => {
  const f = fixture('components/patio-card-info.tsx');
  const area = 'San Miguel Chapultepec Primera Sección';
  const render = (props) => f.render(f.exports.PatioCardLocation, props);
  // 2026-11-08: la colonia nunca se corta (hasta dos renglones) y la distancia
  // va pegada con espacios que no se parten, para no quedar sola.
  const text = (tree) => nodes(tree).filter((node) => typeof node.props?.children === 'string').map((node) => node.props.children).join('');
  let tree = render({ area, distanceLabel: '12.5 km', variant: 'detail' });
  assert.equal(tree.props.accessibilityLabel, `${area}. Distancia, 12.5 km`);
  assert.equal((text(tree).match(/·/g) ?? []).length, 1);
  assert.match(text(tree), /\u00A0·\u00A012\.5\u00A0km$/);
  assert.equal(nodes(tree).filter((node) => node.type === 'Icon').length, 0);
  assert.ok(!nodes(tree).some((node) => node.props?.ellipsizeMode), 'the area is never cut with an ellipsis');
  assert.equal((text(render({ area, distanceLabel: null })).match(/·/g) ?? []).length, 0);
  tree = render({ area: ' ', distanceLabel: '750 m' });
  assert.equal(tree.props.accessibilityLabel, 'Distancia, 750 m');
  assert.equal((text(tree).match(/·/g) ?? []).length, 0);
  assert.equal(render({ area: '', distanceLabel: null }), null);
});

test('card prices are never cut or hidden: a long range splits after its dash', () => {
  // 2026-11-08 (ley de casos de largo): sin «Ver precios» ni «…»; el rango
  // completo baja a dos renglones si no cabe en su columna.
  const f = fixture('components/patio-card-info.tsx', { '@/lib/patio-card-info': pureModule('lib/patio-card-info.ts') });
  const patio = { menu: [], price: '$12,500–25,000' };
  let tree = f.render(f.exports.PatioCardPrice, { patio });
  const text = nodes(tree).find((node) => node.type === 'Text');
  assert.equal(text.props.children, '$12,500–\u200B25,000');
  assert.equal(text.props.numberOfLines, undefined);
  assert.equal(text.props.ellipsizeMode, undefined);
  assert.match(text.props.accessibilityLabel, /12,500.*25,000/);
  tree = f.render(f.exports.PatioCardPrice, { patio: { ...patio, price: '$95' } });
  assert.equal(nodes(tree).find((node) => node.type === 'Text').props.children, '$95');
  tree = f.render(f.exports.PatioCardPrice, { patio: { menu: [], price: null } });
  assert.equal(nodes(tree).find((node) => node.type === 'Text').props.children.replace(/\u00A0/g, ' '), 'Sin precio');
});

test('sheet geometry respects the available viewport instead of forcing a minimum behind the keyboard', () => {
  const { librarySheetHeight, libraryFooterMaxHeight } = layoutMetrics;
  const base = { preferred: 340, natural: 900, header: 68, footer: 150, safeBottom: 34, fontScale: 2 };
  const roomy = librarySheetHeight({ ...base, available: 680 });
  assert.ok(roomy >= base.header + base.footer + base.safeBottom + 52 * base.fontScale);
  for (const available of [0, 88, 160, 300]) {
    const height = librarySheetHeight({ ...base, available });
    assert.ok(height >= 0 && height <= available);
    const footer = libraryFooterMaxHeight(height, base.header, base.safeBottom, base.fontScale);
    assert.ok(footer >= 0);
    if (height > base.header + base.safeBottom) {
      assert.ok(base.header + base.safeBottom + footer < height, 'Scrolling content retains visible space');
    }
  }
});

test('list editor and action footer remain scrollable as the keyboard reduces the available frame', () => {
  let keyboard = { keyboardInset: 0, keyboardVisible: false, viewportHeight: 568 };
  const f = fixture('components/library-sheet.tsx', {
    '@/lib/use-sheet-keyboard': { useSheetKeyboard: () => keyboard },
  });
  const props = { visible: true, onClose() {}, title: 'Listas', hideTitle: true, preferredHeight: 340,
    theme: {}, editing: true, editor: { type: 'TextInput', props: { accessibilityLabel: 'Nombre de la lista' } },
    children: 'List choices', footer: { type: 'TouchableOpacity', props: { accessibilityLabel: 'Mover lugares' } } };
  let tree = f.render(f.exports.LibrarySheet, props);
  const scrolls = () => nodes(tree).filter((node) => node.type === 'ScrollView');
  scrolls()[0].props.onContentSizeChange(320, 480);
  scrolls()[1].props.onContentSizeChange(320, 152);
  keyboard = { keyboardInset: 348, keyboardVisible: true, viewportHeight: 220 };
  tree = f.render(f.exports.LibrarySheet, props);
  assert.equal(scrolls().length, 2);
  assert.ok(nodes(scrolls()[0]).some((node) => node.props?.accessibilityLabel === 'Nombre de la lista'));
  assert.ok(nodes(scrolls()[1]).some((node) => node.props?.accessibilityLabel === 'Mover lugares'));
  const frame = nodes(tree).find((node) => node.type === 'Animated.View' && node.props.accessibilityViewIsModal).props.style[1];
  assert.ok(frame.height - keyboard.keyboardInset <= keyboard.viewportHeight - 44 - 16);
  assert.ok(scrolls()[1].props.style.maxHeight > 0 && scrolls()[1].props.style.maxHeight < 152);
});

test('map and library expose Filters and Your lists directly and clear each scope independently', () => {
  const f = fixture('components/foodie-filter-bar.tsx');
  const { FoodieFilterBar, EMPTY_FOODIE_FILTERS, matchesFoodieFilters } = f.exports;
  let legacyCleared = false;
  const props = {
    filters: { ...EMPTY_FOODIE_FILTERS }, categories: ['Tacos'],
    collections: [{ id: 'a', title: 'Cerca', patioIds: ['one'] }, { id: 'b', title: 'Comida', patioIds: ['two'] }],
    onChange: (next) => { props.filters = next; },
    additionalFilter: { label: 'Tacos guardados', onClear: () => { legacyCleared = true; } },
  };
  let tree = f.render(FoodieFilterBar, props);
  const scopeButtons = () => nodes(tree).filter((node) => node.type === 'TouchableOpacity' && (/^Filtros/.test(node.props.accessibilityLabel ?? '') || /^Tus listas/.test(node.props.accessibilityLabel ?? '')));
  assert.deepEqual(scopeButtons().map((button) => button.props.accessibilityLabel), ['Filtros, 1 activos', 'Tus listas']);
  const panelOf = (value) => nodes(value).find((node) => typeof node.type === 'function' && node.type.name === 'LibrarySheet');
  assert.equal(panelOf(tree).props.visible, false);
  scopeButtons()[0].props.onPress();
  tree = f.render(FoodieFilterBar, props);
  const panelType = panelOf(tree).type;
  assert.equal(panelOf(tree).props.visible, true);
  assert.equal(panelOf(tree).props.title, 'Filtros');
  assert.equal(panelOf(tree).props.hideTitle, false);
  assert.equal(nodes(tree).find((node) => node.props?.accessibilityLabel === 'Menú de hoy'), undefined);

  // Availability is an independent time picker, not a checkbox inside Filters.
  const openControl = () => nodes(tree).find((node) => node.type === 'TouchableOpacity' && node.props?.accessibilityLabel?.startsWith('Abierto'));
  openControl().props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.deepEqual(props.filters.openAt, { ahora: true });
  assert.equal(openControl().props.accessibilityState.expanded, false);
  openControl().props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.equal(props.filters.openAt, null);
  openControl().props.onLongPress();
  tree = f.render(FoodieFilterBar, props);
  tree = f.render(FoodieFilterBar, props);
  assert.equal(openControl().props.accessibilityState.expanded, true);
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Mié').props.onPress();
  tree = f.render(FoodieFilterBar, props);
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Cerrar selector de horario').props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.deepEqual(props.filters.openAt, { dia: 3, minutos: 600 });

  scopeButtons()[1].props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.equal(panelOf(tree).type, panelType);
  assert.equal(panelOf(tree).props.title, 'Listas');
  assert.equal(panelOf(tree).props.hideTitle, false);
  for (const label of ['Cerca', 'Comida']) {
    nodes(tree).find((node) => node.props?.accessibilityRole === 'checkbox' && node.props?.accessibilityLabel?.startsWith(`${label},`)).props.onPress();
    tree = f.render(FoodieFilterBar, props);
  }
  for (const patioId of ['one', 'two']) {
    assert.equal(matchesFoodieFilters(props.filters, { patioId, weeklyHours: { open: true }, categories: [], payments: [], collections: props.collections }), true);
    assert.equal(matchesFoodieFilters(props.filters, { patioId, weeklyHours: { open: false }, categories: [], payments: [], collections: props.collections }), false);
  }
  scopeButtons()[0].props.onPress();
  tree = f.render(FoodieFilterBar, props);
  panelOf(tree).props.onClear();
  assert.deepEqual(props.filters, { ...EMPTY_FOODIE_FILTERS, openAt: { dia: 3, minutos: 600 }, collectionIds: ['a', 'b'] });
  assert.equal(legacyCleared, true);
  tree = f.render(FoodieFilterBar, props);
  scopeButtons()[1].props.onPress();
  tree = f.render(FoodieFilterBar, props);
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Todos los lugares').props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.deepEqual(props.filters, { ...EMPTY_FOODIE_FILTERS, openAt: { dia: 3, minutos: 600 } });
  openControl().props.onPress();
  assert.deepEqual(props.filters, EMPTY_FOODIE_FILTERS);
});

test('library keeps the two shared scope controls beside contextual view and ordering', () => {
  const f = fixture('components/foodie-filter-bar.tsx');
  const props = { filters: f.exports.EMPTY_FOODIE_FILTERS, onChange() {}, categories: [], collections: [], viewMode: 'list', onViewModeChange() {}, organizationOptions: [{ label: 'Alfabético A–Z', icon: 'text-outline', sectionLabel: 'Orden', selected: true, onPress() {} }] };
  let tree = f.render(f.exports.FoodieFilterBar, props);
  const buttons = nodes(tree).filter((node) => node.type === 'TouchableOpacity' && ['Filtros', 'Tus listas', 'Organizar Patios'].includes(node.props.accessibilityLabel));
  assert.deepEqual(buttons.map((button) => button.props.accessibilityLabel), ['Filtros', 'Tus listas', 'Organizar Patios']);
  buttons[2].props.onPress();
  tree = f.render(f.exports.FoodieFilterBar, props);
  const organizeMenu = nodes(tree).find((node) => node.type === 'ActionSheet');
  assert.deepEqual(organizeMenu.props.options.map((option) => option.label), ['Alfabético A–Z', 'Cuadrícula', 'Lista']);
  assert.deepEqual(organizeMenu.props.options.map((option) => option.sectionLabel).filter(Boolean), ['Orden', 'Vista']);
});

test('map location uses the shared trailing control slot and exposes pending feedback', () => {
  const f = fixture('components/foodie-filter-bar.tsx');
  let centered = 0;
  const props = { filters: f.exports.EMPTY_FOODIE_FILTERS, onChange() {}, categories: [], collections: [],
    locationAction: { onPress: () => { centered += 1; }, busy: false } };
  const findLocation = (tree) => nodes(tree).find((node) => node.props?.accessibilityLabel === 'Centrar en mi ubicación');
  let tree = f.render(f.exports.FoodieFilterBar, props);
  const location = findLocation(tree);
  assert.equal(location.type, 'TouchableOpacity');
  assert.equal(Object.assign({}, ...location.props.style).width, 40);
  assert.deepEqual(location.props.accessibilityState, { busy: false, disabled: false });
  assert.ok(nodes(location).some((node) => node.props?.name === 'navigate-outline'));
  location.props.onPress();
  assert.equal(centered, 1);
  props.locationAction.busy = true;
  tree = f.render(f.exports.FoodieFilterBar, props);
  assert.equal(findLocation(tree).props.disabled, true);
  assert.deepEqual(findLocation(tree).props.accessibilityState, { busy: true, disabled: true });
  // La rueda en el lugar de la flecha y de su tamaño (components/busy, 22 dic 2026).
  assert.ok(nodes(findLocation(tree)).some((node) => node.type === 'BusySwap' && node.props.busy === true));

  tree = f.render(f.exports.FoodieFilterBar, { ...props, viewMode: 'list', onViewModeChange() {} });
  assert.equal(findLocation(tree), undefined);
  const organize = nodes(tree).find((node) => node.props?.accessibilityLabel === 'Organizar Patios');
  assert.equal(Object.assign({}, ...organize.props.style).width, 40);
});

// Como los menús de iOS (Parco, 16 nov: «copia a Apple al pie de la letra»):
// el texto a la izquierda y el símbolo a la derecha; la palomita, si el menú
// elige algo, en su columna a la izquierda. (Antes el símbolo iba primero y
// dejaba un hueco a la derecha.)
test('menu labels lead and symbols trail like iOS, and selection marks keep a leading slot', () => {
  const source = fs.readFileSync(path.resolve(__dirname, '../..', 'components/action-sheet.tsx'), 'utf8');
  const icon = source.indexOf('<Ionicons name={icon}');
  const label = source.indexOf('<Text style={[rowStyles.text');
  assert.ok(label > 0 && icon > label);
  assert.match(source, /\{mark && <View style=\{rowStyles\.mark\}>\{selected && /);
  // Lo que borra va en rojo (texto y símbolo) con el token del tema, el mismo
  // para Foodie y Fondero; nunca el naranja de marca.
  assert.match(source, /destructive \? theme\.danger/);
  assert.doesNotMatch(source, /fonderoPalette/);
  assert.doesNotMatch(source, /destructive \? theme\.accent/);
});

test('iOS opens a subsequent panel only after actual native menu dismissal, once', () => {
  const f = fixture('components/action-sheet.tsx');
  let opened = 0;
  const props = {
    visible: true, anchorRef: { current: { measureInWindow: (done) => done(240, 90, 60, 44) } },
    options: Array.from({ length: 12 }, (_, i) => ({ label: `Option ${i}`, sectionLabel: i === 0 ? 'Vista' : undefined, icon: 'list-outline', afterDismiss: true, onPress: () => { opened++; } })),
    onDismiss: () => { props.visible = false; },
  };
  f.render(f.exports.ActionSheet, props);
  let tree = f.render(f.exports.ActionSheet, props);
  const menu = nodes(tree).find((node) => node.type === 'Animated.View');
  const layout = menu.props.style[1];
  assert.ok(layout.top + layout.maxHeight <= 568 - 34);
  assert.ok(layout.left >= 8 && layout.left + layout.width <= 320 - 8);
  assert.ok(nodes(tree).some((node) => node.type === 'ScrollView'));
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Option 0').props.onPress();
  assert.equal(opened, 0);
  tree = f.render(f.exports.ActionSheet, props);
  assert.equal(tree.props.visible, false);
  tree.props.onDismiss();
  tree.props.onDismiss();
  assert.equal(opened, 1);
});

test('alphabetical sections preserve all records and fold Ñ into N like the iOS index', () => {
  const { alphabeticalSections, libraryInitial } = fixture('lib/library-index.ts').exports;
  const places = [{ name: 'Ñoño' }, { name: 'Árbol' }, { name: 'Nopal' }, { name: 'ábaco' }, { name: '3 tacos' }, { name: 'Órale' }, { name: '' }, { name: 'A\u0301rbol' }];
  const original = [...places];
  const sections = alphabeticalSections(places);
  assert.deepEqual(sections.map((section) => section.letter), ['A', 'N', 'O', '#']);
  assert.deepEqual(sections[0].items.map((item) => item.name), ['ábaco', 'Árbol', 'A\u0301rbol']);
  assert.equal(sections.flatMap((section) => section.items).length, places.length);
  assert.deepEqual(places, original);
  assert.equal(libraryInitial('  n\u0303andú'), 'N');
});

test('index dragging clamps to real sections even beyond rail edges', () => {
  const { indexAtPosition } = fixture('lib/library-index.ts').exports;
  assert.equal(indexAtPosition(-20, 120, 6), 0);
  assert.equal(indexAtPosition(50, 120, 6), 2);
  assert.equal(indexAtPosition(200, 120, 6), 5);
  assert.equal(indexAtPosition(0, 0, 0), 0);
});

// Lo que Patios comparte con Menús: filas que se deslizan, grupos y el menú de la fila.
const patiosMocks = {
  '@/components/swipe-row': { SwipeRow: 'SwipeRow', closeOpenSwipeRow() {}, closeSwipeRowOnTouch() {} },
  '@/components/business-category-icon': { PatioGiros: 'PatioGiros' },
  '@/lib/menu-tile': { tileSize: () => 44 },
  '@/lib/place-groups': pureModule('lib/place-groups.ts'),
  '@/lib/profile-privacy': { getFollowingActivity: async () => [] },
  '@/lib/share-patio': { sharePatio: async () => {} },
  '@/lib/use-now': { useNow: () => new Date('2026-11-28T13:05:00-06:00') }, // hora de la Ciudad de México, corra donde corra
};
const rowMenu = (tree) => nodes(tree).find((node) => node.type === 'ActionSheet' && node.props.visible)?.props;

test('Patios groups what is open first, and a row swipes, opens its menu and stops following in both places', async () => {
  const week = (over) => Array.from({ length: 7 }, (_, dia) => ({ dia, abre: '08:00', cierra: '18:00', cerrado: false, ...over }));
  const place = (id, name, weeklyHours, over = {}) => ({ id, name, weeklyHours, menu: [], ...over, categories: [], payments: [], area: 'Centro', rating: 'Nuevo', latitude: 0, longitude: 0 });
  const today = { hasTodayMenu: true, menu: [{ section: 'Comida', items: [{ name: 'Sopa' }] }] };
  const places = [place('elotes', 'Elotes', null), place('zafran', 'Zafrán', week({}), today), place('cafe', 'Café', week({ cerrado: true })), place('arbol', 'Árbol', week({}), today)];
  const alerts = []; const removed = []; const unfollowed = []; const shared = []; const routes = [];
  const f = fixture('app/favoritos.tsx', {
    '@react-native-async-storage/async-storage': { getItem: async () => null, setItem: async () => {} },
    'expo-router': { Stack: { Screen: 'Screen' }, router: { push: (route) => routes.push(route), replace() {} }, useFocusEffect: () => {} },
    '@/components/alphabet-index': { AlphabetIndex: 'AlphabetIndex' },
    '@/components/bottom-tab-bar': { BottomTabBar: 'BottomTabBar' },
    '@/components/save-to-list-sheet': { SaveToListSheet: 'SaveToListSheet' },
    '@/components/foodie-filter-bar': { FoodieFilterBar: 'FoodieFilterBar', matchesFoodieFilters: () => true },
    '@/components/following-rows': { FollowingActivityRow: 'FollowingActivityRow' },
    ...patiosMocks,
    '@/lib/share-patio': { sharePatio: async (patio) => { shared.push(patio.id); } },
    '@/lib/controllers/useFavoritePatiosController': { useFavoritePatiosController: () => ({ patios: places, metaById: {}, removeLocally(ids) { removed.push(ids); } }) },
    '@/lib/foodie-filters-context': { useFoodieFilters: () => ({ filters: { collectionIds: [] }, setFilters() {} }) },
    '@/lib/collections': { getCollections: async () => [] },
    // Dejar de seguir pasa por lib/favorites.ts, que también lo quita en el servidor (lib/sync-outbox.ts).
    '@/lib/favorites': { removeFavoritePatios: async (ids) => { unfollowed.push(ids); return []; } },
    '@/lib/horario': {}, '@/lib/library-index': fixture('lib/library-index.ts').exports,
    '@/lib/library-selection': fixture('lib/library-selection.ts').exports,
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: {} }) },
  });
  f.native.Alert.alert = (...args) => alerts.push(args);
  let tree = f.render(f.exports.default);
  const labels = () => nodes(tree).filter((node) => node.type === 'GroupLabel').map((node) => node.props.accessibilityLabel);
  assert.deepEqual(labels(), ['Con menú hoy, 2 lugares', 'Todavía sin publicar, 1 lugar', 'Hoy no abren, 1 lugar']);
  const rows = () => nodes(tree).filter((node) => node.type === 'SwipeRow');
  const names = () => rows().map((row) => nodes(row).find((node) => node.props?.onLongPress).props.accessibilityLabel);
  assert.deepEqual(names(), ['Abrir Árbol', 'Abrir Zafrán', 'Abrir Elotes', 'Abrir Café']);
  // Swiping a row: the same two actions as Menús, and the last one is said whole.
  const actions = rows()[0].props.actions;
  assert.deepEqual(actions.map((action) => action.accessibilityLabel), ['Más acciones de Árbol', 'Dejar de seguir Árbol']);
  actions[0].onPress();
  tree = f.render(f.exports.default);
  assert.deepEqual(rowMenu(tree).options.map((option) => option.label), ['Agregar a una lista', 'Compartir', 'Seleccionar varios', 'Dejar de seguir']);
  assert.equal(rowMenu(tree).options.at(-1).destructive, true, 'what removes goes last and in red');
  rowMenu(tree).options[1].onPress();
  assert.deepEqual(shared, ['arbol']);
  rowMenu(tree).options[0].onPress();
  tree = f.render(f.exports.default);
  const sheet = nodes(tree).find((node) => node.type === 'SaveToListSheet').props;
  assert.deepEqual([sheet.visible, sheet.patioIds, sheet.patioName], [true, ['arbol'], 'Árbol']);
  // Nothing is removed until the person confirms; then it also stops its notifications.
  actions[1].onPress();
  assert.equal(alerts.at(-1)[1], 'Dejarás de seguir Árbol.');
  assert.deepEqual(removed, []);
  await alerts.at(-1)[2].find((button) => button.style === 'destructive').onPress();
  assert.deepEqual(removed, [['arbol']]);
  assert.deepEqual(unfollowed, [['arbol']], 'only that place, on the server too');
  // With VoiceOver, the same two actions.
  const cell = nodes(rows()[1]).find((node) => node.props?.onLongPress).props;
  assert.deepEqual(cell.accessibilityActions.map((action) => action.label), ['Más acciones', 'Dejar de seguir']);
  cell.onAccessibilityAction({ nativeEvent: { actionName: 'unfollow' } });
  assert.equal(alerts.at(-1)[1], 'Dejarás de seguir Zafrán.');
  cell.onPress();
  assert.deepEqual(routes, ['/patio/zafran']);
});

test('Patios index scrolls without filtering and hides for search, grid and selection', async () => {
  const indexing = fixture('lib/library-index.ts').exports;
  const places = Array.from({ length: 24 }, (_, i) => ({ id: String(i), name: `${['Árbol', 'Ñoño', 'Tacos', 'Órale'][i % 4]} ${i}`, categories: [], payments: [], menu: [], weeklyHours: null, area: 'Centro', rating: 'Nuevo' }));
  const delayedReads = [];
  const persisted = [];
  const scrolls = [];
  const f = fixture('app/favoritos.tsx', {
    '@react-native-async-storage/async-storage': { getItem: () => new Promise((resolve) => delayedReads.push(resolve)), setItem: async (key, value) => { persisted.push([key, value]); } },
    'expo-router': { Stack: { Screen: 'Screen' }, router: { push() {}, replace() {} }, useFocusEffect: (callback) => callback() },
    '@/components/alphabet-index': { AlphabetIndex: 'AlphabetIndex' },
    '@/components/bottom-tab-bar': { BottomTabBar: 'BottomTabBar' },
    '@/components/save-to-list-sheet': { SaveToListSheet: 'SaveToListSheet' },
    '@/components/selection-actions': { SelectionActions: 'SelectionActions' },
    '@/components/selection-header': { SelectionHeader: 'SelectionHeader' },
    '@/components/foodie-filter-bar': { FoodieFilterBar: 'FoodieFilterBar', matchesFoodieFilters: () => true },
    '@/components/following-rows': { FollowingActivityRow: 'FollowingActivityRow' },
    ...patiosMocks,
    '@/lib/controllers/useFavoritePatiosController': { useFavoritePatiosController: () => ({ patios: places, metaById: {}, removeLocally() {} }), todayDish: () => null },
    '@/lib/foodie-filters-context': { useFoodieFilters: () => ({ filters: { collectionIds: [] }, setFilters() { throw new Error('Index must never change filters'); } }) },
    '@/lib/collections': { getCollections: async () => [] },
    '@/lib/favorites': {}, '@/lib/horario': {}, '@/lib/library-index': indexing,
    '@/lib/library-selection': fixture('lib/library-selection.ts').exports,
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: {} }) },
  });
  let tree = f.render(f.exports.default);
  const bar = () => nodes(tree).find((node) => node.type === 'FoodieFilterBar');
  assert.equal(bar().props.organizationOptions.find((option) => option.selected).label, 'Con menú primero', 'places that published today come first by default');
  bar().props.organizationOptions.find((option) => option.label === 'Alfabético A–Z').onPress();
  tree = f.render(f.exports.default);
  // A late disk read must not override a choice made since opening the screen.
  delayedReads[0]('list'); delayedReads[1]('recent');
  await new Promise(setImmediate);
  tree = f.render(f.exports.default);
  assert.equal(bar().props.organizationOptions.find((option) => option.selected).label, 'Alfabético A–Z');
  let rail = nodes(tree).find((node) => node.type === 'AlphabetIndex');
  assert.deepEqual(rail.props.letters, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'], 'every letter shows, like the iOS index');
  const sections = nodes(tree).filter((node) => node.props?.onLayout && node.type === 'View');
  sections.forEach((section, i) => section.props.onLayout({ nativeEvent: { layout: { y: i * 400 } } }));
  nodes(tree).find((node) => node.type === 'ScrollView').props.ref.current = { scrollTo: (position) => scrolls.push(position) };
  rail.props.onSelect('N');
  assert.deepEqual(scrolls.at(-1), { y: 400, animated: false });
  rail.props.onSelect('B');
  assert.deepEqual(scrolls.at(-1), { y: 400, animated: false }, 'a letter without places goes to the next one that has');
  rail.props.onSelect('Z');
  assert.deepEqual(scrolls.at(-1), { y: 1200, animated: false }, 'past the last letter, the last section');
  assert.equal(nodes(tree).filter((node) => node.props?.accessibilityLabel?.startsWith('Abrir ')).length, 24);
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Buscar en Patios').props.onChangeText('Ñoño 5');
  tree = f.render(f.exports.default);
  assert.equal(nodes(tree).some((node) => node.type === 'AlphabetIndex'), false);
  assert.equal(nodes(tree).filter((node) => node.props?.accessibilityLabel?.startsWith('Abrir ')).length, 1);
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Buscar en Patios').props.onChangeText('');
  tree = f.render(f.exports.default);
  assert.ok(nodes(tree).some((node) => node.type === 'AlphabetIndex'));
  bar().props.onViewModeChange('grid');
  tree = f.render(f.exports.default);
  assert.equal(nodes(tree).some((node) => node.type === 'AlphabetIndex'), false);
  bar().props.onViewModeChange('list');
  tree = f.render(f.exports.default);
  assert.ok(nodes(tree).some((node) => node.type === 'AlphabetIndex'));
  // Holding a row opens its menu, like iOS and like Menús; choosing several is in it.
  nodes(tree).find((node) => node.props?.onLongPress).props.onLongPress();
  tree = f.render(f.exports.default);
  assert.equal(nodes(tree).some((node) => node.type === 'SelectionActions'), false);
  rowMenu(tree).options.find((option) => option.label === 'Seleccionar varios').onPress();
  tree = f.render(f.exports.default);
  assert.equal(nodes(tree).some((node) => node.type === 'AlphabetIndex'), false);
  assert.ok(nodes(tree).some((node) => node.type === 'SelectionActions'));
  assert.equal(nodes(tree).filter((node) => node.props?.accessibilityState?.checked).length, 1, 'the held row is already chosen');
  assert.ok(nodes(tree).filter((node) => node.type === 'SwipeRow').every((node) => node.props.enabled === false), 'rows do not swipe while choosing');
  // The last row must clear the measured action bar, including large text.
  const actionContainer = nodes(tree).find((node) => node.type === 'View' && node.props.onLayout
    && nodes(node.props.children).some((child) => child.type === 'SelectionActions'));
  actionContainer.props.onLayout({ nativeEvent: { layout: { height: 152 } } });
  tree = f.render(f.exports.default);
  const contentPadding = nodes(tree).find((node) => node.type === 'ScrollView').props.contentContainerStyle.paddingBottom;
  assert.ok(contentPadding >= 34 + 8 + 152 + 16);
  await new Promise(setImmediate);
  assert.equal(persisted.find(([key]) => key === '@patio_favorites_sort')[1], 'az');
});

test('selected categories remain removable across screens and combine alternatives within each filter group', () => {
  const f = fixture('components/foodie-filter-bar.tsx');
  const { FoodieFilterBar, EMPTY_FOODIE_FILTERS, matchesFoodieFilters } = f.exports;
  const props = {
    filters: { ...EMPTY_FOODIE_FILTERS, openAt: { dia: 2, minutos: 600 }, categories: ['Guisados'], collectionIds: ['a'] },
    categories: ['Tacos'],
    collections: [{ id: 'a', title: 'Cerca', patioIds: ['one'] }],
    onChange: (next) => { props.filters = next; },
  };
  let tree = f.render(FoodieFilterBar, props);
  nodes(tree).find((node) => node.props?.accessibilityLabel?.startsWith('Filtros')).props.onPress();
  tree = f.render(FoodieFilterBar, props);
  const checkbox = (label) => nodes(tree).find((node) => node.props?.accessibilityRole === 'checkbox' && node.props.accessibilityLabel === label);
  const openGroup = (label) => {
    nodes(tree).find((node) => node.props?.accessibilityLabel === label).props.onPress();
    tree = f.render(FoodieFilterBar, props);
  };
  const goBack = () => {
    nodes(tree).find((node) => typeof node.type === 'function' && node.type.name === 'LibrarySheet').props.onBack();
    tree = f.render(FoodieFilterBar, props);
  };
  assert.equal(checkbox('Guisados'), undefined);
  openGroup('Tipo de lugar');
  assert.equal(checkbox('Guisados').props.accessibilityState.checked, true);
  checkbox('Tacos').props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.equal(checkbox('Tacos').props.accessibilityState.checked, true);
  goBack();
  openGroup('Pago');
  assert.equal(checkbox('Efectivo'), undefined, 'no cash filter: everyone takes cash (17 dic 2026)');
  for (const label of ['Tarjeta', 'Transferencia']) {
    checkbox(label).props.onPress();
    tree = f.render(FoodieFilterBar, props);
    assert.equal(checkbox(label).props.accessibilityState.checked, true);
  }
  const place = { patioId: 'one', weeklyHours: { open: true }, categories: ['Tacos'], payments: ['Tarjeta'], collections: props.collections };
  for (const category of ['Guisados', 'Tacos']) {
    for (const payment of ['Tarjeta', 'Transferencia']) {
      assert.equal(matchesFoodieFilters(props.filters, { ...place, categories: [category], payments: [payment] }), true);
    }
  }
  for (const mismatch of [
    { categories: ['Panadería'] }, { payments: ['Efectivo'] },
    { weeklyHours: { open: false } }, { patioId: 'outside-list' },
  ]) {
    assert.equal(matchesFoodieFilters(props.filters, { ...place, ...mismatch }), false);
  }
  goBack();
  openGroup('Tipo de lugar');
  checkbox('Guisados').props.onPress();
  tree = f.render(FoodieFilterBar, props);
  assert.deepEqual(props.filters.categories, ['Tacos']);
  assert.equal(checkbox('Guisados'), undefined);
  assert.equal(matchesFoodieFilters(props.filters, { ...place, categories: ['Guisados'] }), false);
  assert.equal(matchesFoodieFilters(props.filters, place), true);
});

test('compact filter overview summarizes selections and returns from each group without losing other criteria', () => {
  const f = fixture('components/foodie-filter-bar.tsx');
  const { FoodieFilterBar, EMPTY_FOODIE_FILTERS } = f.exports;
  let legacyCleared = 0;
  const openAt = { dia: 2, minutos: 600 };
  const props = {
    filters: { ...EMPTY_FOODIE_FILTERS, openAt, categories: ['Guisados'], payments: ['Tarjeta'], collectionIds: ['a'] },
    categories: ['Tacos'],
    collections: [{ id: 'a', title: 'Cerca', patioIds: ['one'] }],
    onChange: (next) => { props.filters = next; },
    additionalFilter: { label: 'Favoritos del mapa', onClear: () => { legacyCleared++; } },
  };
  let tree;
  const render = () => { tree = f.render(FoodieFilterBar, props); };
  const control = (label) => nodes(tree).find((node) => node.props?.accessibilityLabel === label);
  const panel = () => nodes(tree).find((node) => typeof node.type === 'function' && node.type.name === 'LibrarySheet');
  const press = (label) => { control(label).props.onPress(); render(); };
  const back = () => { panel().props.onBack(); render(); };
  render();
  nodes(tree).find((node) => node.props?.accessibilityLabel?.startsWith('Filtros')).props.onPress();
  render();
  const sheetType = panel().type;
  const assertSameSheet = () => {
    assert.equal(nodes(tree).filter((node) => typeof node.type === 'function' && node.type.name === 'LibrarySheet').length, 1);
    assert.equal(panel().type, sheetType);
    assert.equal(panel().props.visible, true);
  };
  assert.equal(panel().props.title, 'Filtros');
  assert.equal(panel().props.hideTitle, false);
  assert.deepEqual(nodes(panel().props.children).filter((node) => node.props?.accessibilityRole === 'checkbox').map((node) => node.props.accessibilityLabel), []);
  assert.equal(control('Menú de hoy'), undefined);
  assert.match(nodes(tree).find((node) => node.props?.accessibilityLabel?.startsWith('Abierto')).props.accessibilityLabel, /^Abierto hoy a las /);
  assert.equal(control('Tipo de lugar').props.accessibilityRole, 'button');
  assert.equal(control('Pago').props.accessibilityRole, 'button');
  assert.match(control('Tipo de lugar').props.accessibilityValue.text, /Guisados/);
  assert.match(control('Pago').props.accessibilityValue.text, /Tarjeta/);

  press('Tipo de lugar');
  assertSameSheet();
  assert.equal(panel().props.title, 'Tipo de lugar');
  assert.equal(panel().props.hideTitle, false);
  assert.equal(control('Menú de hoy'), undefined);
  assert.equal(control('Tarjeta'), undefined);
  assert.equal(control('Guisados').props.accessibilityState.checked, true);
  panel().props.onClear();
  render();
  assert.deepEqual(props.filters, { ...EMPTY_FOODIE_FILTERS, openAt, payments: ['Tarjeta'], collectionIds: ['a'] });
  assert.equal(legacyCleared, 0);
  assert.equal(panel().props.onClear, undefined);
  press('Tacos');
  const selected = props.filters;
  back();
  assertSameSheet();
  assert.equal(panel().props.title, 'Filtros');
  assert.equal(panel().props.hideTitle, false);
  assert.equal(props.filters, selected, 'Back changes navigation only');
  assert.match(control('Tipo de lugar').props.accessibilityValue.text, /Tacos/);
  assert.match(control('Pago').props.accessibilityValue.text, /Tarjeta/);

  press('Pago');
  assertSameSheet();
  assert.equal(control('Tacos'), undefined);
  assert.equal(control('Tarjeta').props.accessibilityState.checked, true);
  panel().props.onClear();
  render();
  assert.deepEqual(props.filters, { ...EMPTY_FOODIE_FILTERS, openAt, categories: ['Tacos'], collectionIds: ['a'] });
  assert.equal(legacyCleared, 0);
  back();
  assert.doesNotMatch(control('Pago').props.accessibilityValue.text, /Tarjeta/);
  assert.match(control('Tipo de lugar').props.accessibilityValue.text, /Tacos/);

  panel().props.onClose();
  render();
  assert.equal(panel().props.visible, false);
  nodes(tree).find((node) => node.props?.accessibilityLabel?.startsWith('Filtros')).props.onPress();
  render();
  assert.equal(panel().props.title, 'Filtros');
  assert.match(control('Tipo de lugar').props.accessibilityValue.text, /Tacos/);
  panel().props.onClear();
  render();
  assert.deepEqual(props.filters, { ...EMPTY_FOODIE_FILTERS, openAt, collectionIds: ['a'] });
  assert.equal(legacyCleared, 1);
});

// «+» abre la lista nueva como página (Parco, 25 dic 2026: «casi como Notion», concepto A): se
// crea en blanco, la hoja se cierra y la página abre escribiendo su nombre. Lo que filtrabas no
// cambia; la que dejas en blanco no se guarda (finishCollectionPage, con su prueba en data-sync).
test('«+» creates a blank list and opens its page, keeping the current results until you choose it', async () => {
  for (const activeListIds of [[], ['a']]) {
    const created = { id: 'new', title: '', patioIds: [] };
    const calls = [];
    const routes = [];
    const alerts = [];
    let fail = true;
    const f = fixture('components/foodie-filter-bar.tsx', {
      '@/lib/collections': { normalizeCollectionTitle: (title) => title.replace(/\s+/g, ' ').trim().slice(0, 60), createCollection: async (title) => { calls.push(title); if (fail) { fail = false; throw new Error('Offline'); } return created; } },
      'expo-haptics': { selectionAsync: async () => {}, notificationAsync: async () => {}, NotificationFeedbackType: { Success: 'success' } },
      'expo-router': { router: { push: (route) => routes.push(route) }, useFocusEffect() {} },
    });
    f.native.Alert.alert = (...args) => alerts.push(args);
    const { FoodieFilterBar, EMPTY_FOODIE_FILTERS, matchesFoodieFilters } = f.exports;
    const originalFilters = { ...EMPTY_FOODIE_FILTERS, openAt: { dia: 2, minutos: 600 }, collectionIds: activeListIds };
    const props = {
      filters: originalFilters, categories: [],
      collections: [{ id: 'a', title: 'Cerca', patioIds: ['one'] }],
      onChange: (next) => { props.filters = next; },
      onCollectionCreated: (collection) => { props.collections = [...props.collections, collection]; },
    };
    let tree = f.render(FoodieFilterBar, props);
    const control = (label) => nodes(tree).find((node) => node.props?.accessibilityLabel === label);
    const collectionControl = (label) => nodes(tree).find((node) => node.props?.accessibilityRole === 'checkbox' && node.props?.accessibilityLabel?.startsWith(`${label},`));
    const panel = () => nodes(tree).find((node) => typeof node.type === 'function' && node.type.name === 'LibrarySheet');
    f.native.Alert.prompt = () => { throw new Error('Creation must use the app theme, not a system prompt'); };
    nodes(tree).find((node) => node.props?.accessibilityLabel?.startsWith('Tus listas')).props.onPress();
    tree = f.render(FoodieFilterBar, props);
    assert.equal(panel().props.title, 'Listas');
    assert.equal(panel().props.hideTitle, false);
    assert.equal(typeof panel().props.onCreate, 'function');
    // Sin red: lo dice y la hoja se queda como estaba, sin una lista a medias.
    panel().props.onCreate();
    await new Promise(setImmediate);
    tree = f.render(FoodieFilterBar, props);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0][0], 'No pudimos crear la lista');
    assert.equal(panel().props.visible, true);
    assert.equal(panel().props.title, 'Listas', 'no naming step in the sheet');
    assert.deepEqual(routes, []);
    // Otra vez: se crea en blanco, la hoja se cierra y, ya cerrada, abre su página escribiendo el nombre.
    panel().props.onCreate();
    await new Promise(setImmediate);
    tree = f.render(FoodieFilterBar, props);
    assert.deepEqual(calls, ['', '']);
    assert.equal(panel().props.visible, false);
    assert.deepEqual(routes, [], 'iOS presents one at a time: the page waits for the sheet');
    const frame = globalThis.requestAnimationFrame;
    globalThis.requestAnimationFrame = (callback) => { callback(0); return 0; };
    try { panel().props.onClosed(); } finally { globalThis.requestAnimationFrame = frame; }
    assert.deepEqual(routes, [{ pathname: '/coleccion/[id]', params: { id: 'new', nueva: '1' } }]);
    // Lo que filtrabas sigue igual: la lista nueva no se elige sola.
    assert.equal(props.filters, originalFilters);
    nodes(tree).find((node) => node.props?.accessibilityLabel?.startsWith('Tus listas')).props.onPress();
    tree = f.render(FoodieFilterBar, props);
    assert.equal(collectionControl('Lista nueva').props.accessibilityState.checked, false, 'a list without a name is «Lista nueva»');
    assert.equal((activeListIds.length ? collectionControl('Cerca') : control('Todos los lugares')).props.accessibilityState.checked, true);
    const place = { patioId: 'one', weeklyHours: { open: true }, categories: [], payments: [], collections: props.collections };
    assert.equal(matchesFoodieFilters(props.filters, place), true);
    // Elegirla después sigue siendo posible y suma listas.
    collectionControl('Lista nueva').props.onPress();
    tree = f.render(FoodieFilterBar, props);
    assert.equal(collectionControl('Lista nueva').props.accessibilityState.checked, true);
    assert.equal(matchesFoodieFilters(props.filters, place), activeListIds.length > 0);
  }
});

// «Ver lista», lo primero del «···» de cada lista: abre su página cuando la hoja ya bajó.
test('«Ver lista» is the first thing in a list’s «···» and opens its page once the sheet is down', () => {
  const routes = [];
  const f = fixture('components/foodie-filter-bar.tsx', {
    'expo-router': { router: { push: (route) => routes.push(route) }, useFocusEffect() {} },
  });
  const props = { filters: f.exports.EMPTY_FOODIE_FILTERS, categories: [], collections: [{ id: 'a', title: 'Cerca', patioIds: ['one'] }], onChange() {} };
  let tree = f.render(f.exports.FoodieFilterBar, props);
  const panel = () => nodes(tree).find((node) => node.type?.name === 'LibrarySheet');
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Tus listas').props.onPress(); tree = f.render(f.exports.FoodieFilterBar, props);
  const row = nodes(panel().props.children).find((node) => node.props?.accessibilityLabel?.startsWith('Cerca,'));
  row.props.moreRef({ measureInWindow: (done) => done(260, 470, 44, 44) });
  row.props.onMore(); tree = f.render(f.exports.FoodieFilterBar, props);
  const options = nodes(panel().props.overlay).filter((node) => node.type === 'MenuRow');
  assert.equal(options[0].props.label, 'Ver lista');
  assert.equal(options[0].props.icon, 'list-outline');
  options[0].props.onPress(); tree = f.render(f.exports.FoodieFilterBar, props);
  assert.equal(panel().props.visible, false);
  assert.deepEqual(routes, []);
  const frame = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (callback) => { callback(0); return 0; };
  try { panel().props.onClosed(); } finally { globalThis.requestAnimationFrame = frame; }
  assert.deepEqual(routes, [{ pathname: '/coleccion/[id]', params: { id: 'a' } }]);
});

// El still aprobado (docs/design/agregar-lugares-lista-2026-12-25.png): la lista más ligera y el
// selector A, como Spotify y Apple Music.
test('your list page and «Agregar lugares» are built as the approved still', () => {
  const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
  const page = read('app/coleccion/[id].tsx');
  // El nombre y la nota se escriben ahí mismo; recién creada, abre escribiendo el nombre.
  assert.match(page, /placeholder="Nombre de la lista"[\s\S]*?maxLength=\{LIST_TITLE_MAX\}[\s\S]*?autoFocus=\{fresh\}/);
  assert.match(page, /placeholder=\{noWidow\('Escribe de qué va: una frase o toda una nota'\)\}[\s\S]*?maxLength=\{LIST_NOTE_MAX\}/);
  // «Listo» en acento mientras está el teclado; lo escrito se guarda solo, sin «Guardar».
  assert.match(page, /right=\{keyboard\n\s+\? <TextButton label="Listo" tone="accent"/);
  assert.doesNotMatch(page, /label="Guardar"|RenameDialog|<Button /);
  assert.match(page, /<TextButton icon="add" tone="accent" label="Agregar lugares"/);
  assert.match(page, /router\.push\(\{ pathname: '\/agregar-lugares\/\[id\]', params: \{ id \} \}\)/);
  // Al irte se acomoda: en blanco se borra; sin nombre, «Lista nueva».
  assert.match(page, /finishCollectionPage\(id\)/);
  const picker = read('app/agregar-lugares/[id].tsx');
  assert.match(picker, /<NavBar title="Agregar lugares" style=\{s\.nav\} right=\{<TextButton label="Listo" tone="accent"/);
  assert.match(picker, /placeholder="Busca un lugar o una colonia"/);
  assert.match(picker, /<GroupLabel>vistos hace poco<\/GroupLabel>/);
  assert.match(picker, /<GroupLabel>los que sigues<\/GroupLabel>/);
  // Tocar agrega en ese momento: el marcador lleno en tinta, como en la ficha; tocar otra vez quita.
  assert.match(picker, /const mark = on \? 'bookmark' : 'bookmark-outline';/);
  assert.match(picker, /color=\{theme\.text\}/);
  assert.match(picker, /setPatiosInCollection\(id, \[patio\.id\], on\)/);
  assert.match(read('app/_layout.tsx'), /name="agregar-lugares\/\[id\]" options=\{\{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' \}\}/);
});

test('list selection keeps five action slots and moving waits for explicit destination confirmation', async () => {
  const moves = [];
  const overlays = [];
  let completeMove;
  const f = fixture('components/foodie-filter-bar.tsx', {
    '@/lib/collections': {
      movePatiosToCollection: (patioIds, sourceIds, destinationId) => {
        moves.push({ patioIds, sourceIds, destinationId });
        return new Promise((resolve) => { completeMove = resolve; });
      },
    },
  });
  const { FoodieFilterBar, EMPTY_FOODIE_FILTERS } = f.exports;
  const props = {
    filters: { ...EMPTY_FOODIE_FILTERS }, categories: [],
    collections: [
      { id: 'a', title: 'Cerca', patioIds: ['one'] },
      { id: 'b', title: 'Comida', patioIds: ['one', 'two'] },
      { id: 'empty', title: 'Fin de semana', patioIds: [] },
    ],
    onChange: (next) => { props.filters = next; },
    onCollectionUpdated: (updated) => { props.collections = props.collections.map((item) => item.id === updated.id ? updated : item); },
    onOverlayVisibilityChange: (visible) => overlays.push(visible),
  };
  let tree;
  const render = () => { tree = f.render(FoodieFilterBar, props); };
  const panel = () => nodes(tree).find((node) => typeof node.type === 'function' && node.type.name === 'LibrarySheet');
  const row = (title) => nodes(panel().props.children).find((node) => node.props?.accessibilityRole === 'checkbox' && node.props.accessibilityLabel.startsWith(`${title},`));
  const actions = () => nodes(panel().props.footer).find((node) => node.type === 'SelectionActions').props.actions;
  const confirm = () => nodes(panel().props.footer).find((node) => node.props?.accessibilityLabel === 'Mover lugares');
  const destination = () => nodes(panel().props.children).find((node) => node.props?.accessibilityLabel === 'Destino Comida');
  const expectedActions = ['Fijar', 'Compartir', 'Mover', 'Renombrar', 'Eliminar'];
  const assertSlots = () => assert.deepEqual(actions().map((action) => action.label), expectedActions);

  render();
  assert.equal(overlays.at(-1), false);
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Tus listas').props.onPress();
  render();
  assert.equal(overlays.at(-1), true);
  // Arriba solo «+ Nueva lista» (opción C, 25 dic 2026): organizar se abre desde el «···» de cada
  // lista, «Seleccionar varias», y esa lista entra elegida: los mismos toques que tenía «Organizar».
  assert.equal(panel().props.headerActions, undefined);
  assert.equal(panel().props.createTone, 'accent');
  row('Cerca').props.moreRef({ measureInWindow: (done) => done(260, 470, 44, 44) });
  row('Cerca').props.onMore();
  render();
  nodes(panel().props.overlay).find((node) => node.type === 'MenuRow' && node.props.label === 'Seleccionar varias').props.onPress();
  render();
  assert.ok(!panel().props.overlay || !nodes(panel().props.overlay).some((node) => node.type === 'MenuRow'), 'The list menu closes on entering selection');
  assert.ok(nodes(panel().props.headerActions).some((node) => node.props?.accessibilityLabel === 'Terminar de organizar listas'));
  assert.equal(panel().props.leadingAction, undefined);
  assert.equal(row('Cerca').props.accessibilityState.checked, true);
  assertSlots();
  assert.equal(actions().find((action) => action.label === 'Renombrar').disabled, false);
  assert.equal(panel().props.title, '1 lista seleccionada');
  assert.equal(nodes(panel().props.children).find((node) => node.props?.accessibilityLabel === 'Seleccionar todas las listas').props.accessibilityState.checked, 'mixed');
  assert.ok(!nodes(panel().props.children).some((node) => String(node.props?.children).startsWith('Elige las listas')));
  assert.equal(actions().find((action) => action.label === 'Fijar').icon, 'pin-outline');
  assert.deepEqual(props.filters.collectionIds, [], 'Selecting sources never changes active filters');

  row('Cerca').props.onPress();
  render();
  assertSlots();
  assert.ok(actions().every((action) => action.disabled), 'Zero selected keeps every slot disabled');
  assert.equal(panel().props.title, 'Organizar listas');
  assert.equal(panel().props.hideClose, true);
  row('Fin de semana').props.onPress();
  render();
  assertSlots();
  assert.equal(actions().find((action) => action.label === 'Mover').disabled, true, 'Empty lists cannot start an empty move');
  actions().find((action) => action.label === 'Mover').onPress();
  render();
  assert.equal(moves.length, 0, 'Empty lists never issue a move');
  assert.notEqual(panel().props.title, 'Destino');
  row('Cerca').props.onPress();
  render();
  assertSlots();
  assert.equal(actions().find((action) => action.label === 'Renombrar').disabled, true, 'Rename requires exactly one list');
  row('Fin de semana').props.onPress();
  render();

  actions().find((action) => action.label === 'Mover').onPress();
  render();
  assert.equal(panel().props.title, 'Destino');
  assert.equal(panel().props.createTone, 'neutral', 'Destino already has its action, «Mover»');
  assert.equal(nodes(panel().props.footer).some((node) => node.type === 'SelectionActions'), false);
  assert.equal(confirm().props.disabled, true);
  assert.equal(destination().props.accessibilityRole, 'radio');
  assert.equal(nodes(panel().props.children).some((node) => node.props?.accessibilityLabel === 'Destino Cerca'), false);
  destination().props.onPress();
  render();
  assert.equal(destination().props.accessibilityState.checked, true);
  assert.equal(confirm().props.disabled, false);
  assert.deepEqual(moves, [], 'Choosing a destination does not write membership');

  panel().props.onBack();
  render();
  assert.equal(row('Cerca').props.accessibilityState.checked, true);
  assertSlots();
  actions().find((action) => action.label === 'Mover').onPress();
  render();
  assert.equal(confirm().props.disabled, true, 'Returning starts with no stale destination');
  destination().props.onPress();
  render();
  const submit = confirm().props.onPress;
  submit();
  submit();
  render();
  assert.deepEqual(moves, [{ patioIds: ['one'], sourceIds: ['a'], destinationId: 'b' }]);
  assert.equal(confirm().props.accessibilityState.busy, true);
  completeMove(props.collections.map((item) => item.id === 'a' ? { ...item, patioIds: [] } : item));
  await new Promise(setImmediate);
  render();
  assert.equal(panel().props.title, 'Listas');
  assert.equal(panel().props.footer, undefined);
  panel().props.onClose();
  render();
  assert.equal(overlays.at(-1), false);
});


test('selection header keeps its title and one explicit cancel action without a duplicate close button', () => {
  const f = fixture('components/library-sheet.tsx');
  const props = { visible: true, onClose() {}, title: 'Seleccionar listas', preferredHeight: 340, hideClose: true,
    leadingAction: { type: 'TouchableOpacity', props: { accessibilityLabel: 'Cancelar selección' } }, theme: {}, children: 'Listas' };
  let tree = f.render(f.exports.LibrarySheet, props);
  assert.ok(nodes(tree).some((node) => node.props?.accessibilityRole === 'header' && node.props.children === 'Seleccionar listas'));
  assert.equal(nodes(tree).filter((node) => node.props?.accessibilityLabel === 'Cancelar selección').length, 1);
  assert.equal(nodes(tree).filter((node) => node.type === 'Icon' && node.props?.name === 'close').length, 0);
  tree = f.render(f.exports.LibrarySheet, { ...props, hideClose: false, leadingAction: undefined, title: 'Listas' });
  assert.equal(nodes(tree).filter((node) => node.type === 'Icon' && node.props?.name === 'close').length, 1);
});

// QA de Parco (22 dic 2026): al cerrar Filtros, el panel pasaba a Listas (otro título, otro
// contenido, otro alto) uno o dos cuadros mientras bajaba, y la lista volvía arriba.
test('closing keeps what the sheet showed: Filtros never turns into Listas on its way down', () => {
  const f = fixture('components/library-sheet.tsx');
  const open = { visible: true, onClose() {}, title: 'Filtros', viewKey: 'filters', preferredHeight: 300, theme: {}, children: 'Filter rows' };
  let tree = f.render(f.exports.LibrarySheet, open);
  const frame = () => nodes(tree).find((node) => node.type === 'Animated.View' && node.props.accessibilityViewIsModal).props.style[1].height;
  const openHeight = frame();
  tree = f.render(f.exports.LibrarySheet, { ...open, visible: false, title: 'Listas', viewKey: 'lists', preferredHeight: 500, children: 'List rows' });
  assert.ok(nodes(tree).some((node) => node.props?.accessibilityRole === 'header' && node.props.children === 'Filtros'), 'its own title on the way down');
  const body = nodes(tree).find((node) => node.type === 'ScrollView' && node.props.contentContainerStyle);
  assert.ok([body.props.children].flat().includes('Filter rows'), 'its own rows on the way down');
  assert.ok(![body.props.children].flat().includes('List rows'));
  assert.equal(frame(), openHeight, 'its own height on the way down');
  const source = fs.readFileSync(path.resolve(__dirname, '../../components/library-sheet.tsx'), 'utf8');
  assert.match(source, /const scrollKey = `\$\{openings\.current\}:\$\{viewKey\}`;/, 'each opening starts at the top; closing does not remount the list');
  assert.match(source, /<ScrollView key=\{scrollKey\}/);
});

// QA de Parco (31 dic 2026): Filtros y Listas solo bajaban agarrando la cabecera.
test('pulling the list down from its top closes the sheet; from the middle of the list it only scrolls', () => {
  const f = fixture('components/library-sheet.tsx');
  let closed = 0;
  const props = { visible: true, onClose() { closed++; }, title: 'Filtros', preferredHeight: 300, theme: {}, children: 'Rows' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const pull = (translationY, velocityY = 0) => {
    const { handlers } = nodes(tree).find((node) => node.type === 'GestureDetector').props.gesture.gestures[1];
    handlers.onStart(); handlers.onUpdate({ translationY }); handlers.onEnd({ translationY, velocityY });
  };
  const list = () => nodes(tree).find((node) => node.type === 'ScrollView' && node.props.contentContainerStyle);
  const scrollTo = (y) => {
    list().props.onScroll({ nativeEvent: { contentOffset: { y }, contentSize: { height: 900 }, layoutMeasurement: { height: 300 } } });
    tree = f.render(f.exports.LibrarySheet, props);
  };
  assert.equal(list().props.bounces, false, 'at the top the sheet moves, not the content');
  scrollTo(120);
  assert.equal(list().props.bounces, true);
  pull(200);
  assert.equal(closed, 0, 'started mid-list: it only scrolls');
  scrollTo(0);
  pull(40);
  assert.equal(closed, 0, 'short and slow: it goes back');
  pull(80);
  assert.equal(closed, 1);
});

test('pin and unpin use thumbtacks on native symbols and fallback, never a saved bookmark', () => {
  const f = fixture('components/pin-icon.tsx');
  for (const remove of [false, true]) {
    const tree = f.render(f.exports.PinIcon, { remove, size: 22, color: '#111214' });
    assert.equal(tree.props.name, remove ? 'pin.slash' : 'pin');
    // Android usa el mismo dibujo de chincheta, nunca un marcador de guardado.
    assert.equal(tree.props.fallback.props.source, remove ? 'pin-off.png' : 'pin.png');
    assert.equal(tree.props.fallback.type, 'TintIcon');
  }
});


test('sheet centers its heading between natural actions and gives long controls a separate title row', () => {
  const f = fixture('components/library-sheet.tsx');
  const props = { visible: true, onClose() {}, title: 'Listas', preferredHeight: 340, theme: {}, children: 'Content' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const groups = () => nodes(tree).filter((node) => node.type === 'View' && node.props.onLayout && Object.assign({}, ...[node.props.style].flat().filter(Boolean)).gap === 4);
  groups()[0].props.onLayout({ nativeEvent: { layout: { width: 44 } } });
  groups()[1].props.onLayout({ nativeEvent: { layout: { width: 80 } } });
  tree = f.render(f.exports.LibrarySheet, props);
  const titleSlot = nodes(tree).find((node) => node.type === 'View' && Array.isArray(node.props.style) && node.props.style[0]?.position === 'absolute' && node.props.style[1]?.left === 80);
  assert.deepEqual(titleSlot.props.style[1], { left: 80, right: 80 }, 'Asymmetric actions reserve symmetric title insets without constraining their own width');
  groups()[1].props.onLayout({ nativeEvent: { layout: { width: 140 } } });
  tree = f.render(f.exports.LibrarySheet, props);
  const titleRow = nodes(tree).find((node) => node.type === 'View' && node.props.style?.paddingBottom === 8 && node.props.style?.paddingTop === 4);
  assert.ok(titleRow, 'Constrained width moves the heading to its own row instead of clipping it');
  assert.equal(nodes(titleRow).find((node) => node.props.accessibilityRole === 'header').props.children, 'Listas');
});


test('short Listas title stays in one toolbar row at iPhone width with «+ Nueva lista»', () => {
  const f = fixture('components/library-sheet.tsx');
  f.native.useWindowDimensions = () => ({ width: 393, height: 852, fontScale: 1 });
  const props = { visible: true, onClose() {}, title: 'Listas', preferredHeight: 340, theme: {}, children: 'Content' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const groups = nodes(tree).filter((node) => node.type === 'View' && node.props.onLayout && Object.assign({}, ...[node.props.style].flat().filter(Boolean)).gap === 4);
  groups[0].props.onLayout({ nativeEvent: { layout: { width: 44 } } });
  groups[1].props.onLayout({ nativeEvent: { layout: { width: 126 } } });
  const probe = nodes(tree).find((node) => node.type === 'Text' && node.props.accessibilityElementsHidden);
  probe.props.onLayout({ nativeEvent: { layout: { width: 54 } } });
  tree = f.render(f.exports.LibrarySheet, props);
  assert.equal(nodes(tree).filter((node) => node.props?.accessibilityRole === 'header').length, 1);
  assert.ok(!nodes(tree).some((node) => node.type === 'View' && node.props.style?.paddingBottom === 8 && node.props.style?.paddingTop === 4));
  f.native.useWindowDimensions = () => ({ width: 393, height: 852, fontScale: 1.8 });
  tree = f.render(f.exports.LibrarySheet, props);
  assert.ok(nodes(tree).some((node) => node.type === 'View' && node.props.style?.paddingBottom === 8 && node.props.style?.paddingTop === 4));
});


// Opción C (Parco, 25 dic 2026; docs/design/organizar-listas-2026-12-25.png): crear a la vista y con su palabra,
// la misma pieza que «+ Agregar lugares». Un «+» gris junto a «Organizar» se leía como una sola cosa.
test('creating reads «+ Nueva lista», in accent where it is the expected action and neutral where it is not', () => {
  const f = fixture('components/library-sheet.tsx');
  const props = { visible: true, onClose() {}, title: 'Listas', preferredHeight: 340, theme: {}, children: 'Rows', onCreate() {} };
  let tree = f.render(f.exports.LibrarySheet, props);
  const create = () => nodes(tree).filter((node) => node.props?.accessibilityLabel === 'Nueva lista');
  assert.equal(create().length, 1);
  assert.equal(create()[0].props.label, 'Nueva lista');
  assert.equal(create()[0].props.icon, 'add');
  assert.equal(create()[0].props.tone, 'accent');
  assert.ok(!nodes(tree).some((node) => node.props?.label === 'Organizar' || node.props?.accessibilityLabel === 'Organizar listas'));
  tree = f.render(f.exports.LibrarySheet, { ...props, title: 'Destino', createTone: 'neutral' });
  assert.equal(create()[0].props.tone, 'neutral');
  tree = f.render(f.exports.LibrarySheet, { ...props, onCreate: undefined });
  assert.equal(create().length, 0);
});

test('action footer overlays a passive fade and reserves enough scroll clearance for the last row', () => {
  const f = fixture('components/library-sheet.tsx');
  const props = { visible: true, onClose() {}, title: 'Organizar listas', preferredHeight: 500, theme: { isDark: false }, children: 'Rows', footer: 'Actions' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const scrolls = nodes(tree).filter((node) => node.type === 'ScrollView');
  scrolls[1].props.onContentSizeChange(393, 60);
  tree = f.render(f.exports.LibrarySheet, props);
  const body = nodes(tree).find((node) => node.type === 'ScrollView' && node.props.contentContainerStyle);
  assert.equal(body.props.contentContainerStyle.paddingBottom, 76);
  const fade = nodes(tree).find((node) => node.type === 'BottomContentFade');
  assert.ok(fade.props.height > 60);
  const footer = nodes(tree).find((node) => node.type === 'View' && node.props.pointerEvents === 'box-none');
  assert.equal(footer.props.style.position, 'absolute');
  assert.equal(footer.props.style.bottom, 34);
});

test('renaming a place list stays in the themed sheet, retains failure and closes without leaving an overlay active', async () => {
  const overlays = [];
  let fail = true;
  const f = fixture('components/foodie-filter-bar.tsx', {
    '@/lib/collections': {
      normalizeCollectionTitle: (s) => s.trim(),
      renameCollection: async (id, title) => { if (fail) { fail = false; throw new Error('Offline'); } return { id, title, patioIds: ['one'] }; },
    },
  });
  const props = { filters: f.exports.EMPTY_FOODIE_FILTERS, categories: [], collections: [{ id: 'a', title: 'Cerca', patioIds: ['one'] }],
    onChange() {}, onCollectionUpdated: (item) => { props.collections = [item]; }, onOverlayVisibilityChange: (value) => overlays.push(value) };
  let tree;
  const render = () => { tree = f.render(f.exports.FoodieFilterBar, props); };
  const panel = () => nodes(tree).find((node) => node.type?.name === 'LibrarySheet');
  const editor = (label) => nodes(panel().props.editor).find((node) => node.props?.accessibilityLabel === label);
  render();
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Tus listas').props.onPress(); render();
  const cerca = nodes(panel().props.children).find((node) => node.props?.accessibilityLabel?.startsWith('Cerca,'));
  cerca.props.moreRef({ measureInWindow: (done) => done(260, 470, 44, 44) });
  cerca.props.onMore(); render();
  nodes(panel().props.overlay).find((node) => node.type === 'MenuRow' && node.props.label === 'Seleccionar varias').props.onPress(); render();
  nodes(panel().props.footer).find((node) => node.type === 'SelectionActions').props.actions.find((action) => action.label === 'Renombrar').onPress(); render();
  assert.equal(panel().props.title, 'Renombrar lista');
  editor('Nombre de la lista').props.onChangeText('Mi zona'); render();
  editor('Guardar nombre de la lista').props.onPress(); await new Promise(setImmediate); render();
  assert.equal(panel().props.title, 'Renombrar lista');
  assert.equal(editor('Nombre de la lista').props.value, 'Mi zona');
  editor('Guardar nombre de la lista').props.onPress(); await new Promise(setImmediate); render();
  assert.equal(props.collections[0].title, 'Mi zona');
  panel().props.onClose(); render();
  assert.equal(overlays.at(-1), false);
});

test('contextual list actions fit the viewport and isolate the sheet below from accessibility', () => {
  const f = fixture('components/foodie-filter-bar.tsx');
  const props = { filters: f.exports.EMPTY_FOODIE_FILTERS, categories: [], collections: [{ id: 'a', title: 'Cerca', patioIds: [] }], onChange() {} };
  let tree = f.render(f.exports.FoodieFilterBar, props);
  const panel = () => nodes(tree).find((node) => node.type?.name === 'LibrarySheet');
  nodes(tree).find((node) => node.props?.accessibilityLabel === 'Tus listas').props.onPress(); tree = f.render(f.exports.FoodieFilterBar, props);
  const row = nodes(panel().props.children).find((node) => node.props?.accessibilityLabel?.startsWith('Cerca,'));
  row.props.moreRef({ measureInWindow: (done) => done(260, 470, 44, 44) });
  row.props.onMore(); tree = f.render(f.exports.FoodieFilterBar, props);
  const menu = nodes(panel().props.overlay).find((node) => node.type === 'View' && node.props.accessibilityViewIsModal);
  const geometry = menu.props.style[1];
  assert.ok(geometry.left >= 8 && geometry.left + geometry.width <= 312);
  assert.ok(geometry.maxHeight > 0 && geometry.maxHeight <= 568 - 44 - 34 - 16);
  assert.ok(nodes(menu).some((node) => node.type === 'ScrollView'));
  const sheet = fixture('components/library-sheet.tsx');
  const rendered = sheet.render(sheet.exports.LibrarySheet, { visible: true, onClose() {}, title: 'Listas', preferredHeight: 400, theme: {}, children: 'Rows', overlay: panel().props.overlay });
  assert.ok(nodes(rendered).some((node) => node.type === 'Animated.View' && node.props.accessibilityElementsHidden === true));
});


test('renaming can resize temporarily without overwriting the organization height and Back dismisses a contextual menu first', () => {
  const f = fixture('components/library-sheet.tsx');
  const props = { visible: true, onClose() {}, title: 'Listas', viewKey: 'lists', preferredHeight: 400, theme: {}, children: 'Rows' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const frame = () => nodes(tree).find((node) => node.type === 'Animated.View' && node.props.accessibilityViewIsModal).props.style[1];
  const original = frame().height;
  tree = f.render(f.exports.LibrarySheet, { ...props, title: 'Renombrar lista', viewKey: 'rename', preferredHeight: 180, preserveBrowsingHeight: true });
  assert.ok(frame().height < original);
  tree = f.render(f.exports.LibrarySheet, { ...props, editing: true });
  assert.equal(frame().height, original);
  let dismissedMenu = 0;
  tree = f.render(f.exports.LibrarySheet, { ...props, overlay: 'Menu', onOverlayClose: () => { dismissedMenu++; } });
  nodes(tree).find((node) => node.type === 'Modal').props.onRequestClose();
  assert.equal(dismissedMenu, 1);
});


test('new list keeps the physical sheet height through mount and keyboard and does not reuse old toolbar measurements', () => {
  let keyboard = { keyboardInset: 0, keyboardVisible: false, viewportHeight: 568 };
  const f = fixture('components/library-sheet.tsx', { '@/lib/use-sheet-keyboard': { useSheetKeyboard: () => keyboard } });
  const props = { visible: true, onClose() {}, title: 'Listas', viewKey: 'lists', preferredHeight: 460, theme: {}, children: 'Rows' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const frame = () => nodes(tree).find((node) => node.type === 'Animated.View' && node.props.accessibilityViewIsModal).props.style[1];
  nodes(tree).find((node) => node.type === 'ScrollView').props.onContentSizeChange(320, 650);
  const groups = nodes(tree).filter((node) => node.type === 'View' && node.props.onLayout && Object.assign({}, ...[node.props.style].flat().filter(Boolean)).gap === 4);
  groups[1].props.onLayout({ nativeEvent: { layout: { width: 140 } } });
  tree = f.render(f.exports.LibrarySheet, props);
  const physicalHeight = frame().height;
  const naming = { ...props, title: 'Nueva lista', viewKey: 'lists-create', preferredHeight: 180, stabilizeEditor: true, children: 'Field' };
  tree = f.render(f.exports.LibrarySheet, naming);
  assert.equal(frame().height, physicalHeight, 'Mounting the field never flashes the large fallback then shrinks');
  assert.ok(!nodes(tree).some((node) => node.type === 'View' && node.props.style?.paddingBottom === 8 && node.props.style?.paddingTop === 4), 'Naming has fresh side measurements');
  nodes(tree).find((node) => node.type === 'ScrollView').props.onContentSizeChange(320, 130);
  tree = f.render(f.exports.LibrarySheet, naming);
  assert.equal(frame().height, physicalHeight, 'Measuring the field does not resize the sheet');
  keyboard = { keyboardInset: 300, keyboardVisible: true, viewportHeight: 268 };
  tree = f.render(f.exports.LibrarySheet, naming);
  assert.equal(frame().height, physicalHeight, 'Keyboard consumes internal space before moving the top edge');
  assert.ok(frame().height - keyboard.keyboardInset >= 180);
  keyboard = { keyboardInset: 0, keyboardVisible: false, viewportHeight: 568 };
  tree = f.render(f.exports.LibrarySheet, props);
  assert.equal(frame().height, physicalHeight, 'Returning reuses the measured list height');
});


test('shared bottom fade uses the current theme and never intercepts input or accessibility', () => {
  for (const bg of ['#F8F8F5', '#0A0B0D']) {
    const f = fixture('components/bottom-content-fade.tsx', { '@/lib/theme': { useTheme: () => ({ theme: { bg } }) }, '@/components/back-light': { lightSlice: () => '', useGlow: () => true } });
    f.native.useWindowDimensions = () => ({ width: 393, height: 852, fontScale: 1 });
    const tree = f.render(f.exports.BottomContentFade, { height: 100, bottom: -34, inset: 16 });
    assert.deepEqual(tree.props.colors, [`${bg}00`, bg, bg]);
    assert.equal(tree.props.pointerEvents, 'none');
    assert.equal(tree.props.accessibilityElementsHidden, true);
    assert.equal(tree.props.style.bottom, -34);
    assert.equal(tree.props.style.left, -16);
    assert.equal(tree.props.style.right, -16);
  }
});


test('opening lists keeps both header measurements after native layout events are released', () => {
  const f = fixture('components/library-sheet.tsx');
  f.native.useWindowDimensions = () => ({ width: 393, height: 852, fontScale: 1 });
  const props = { visible: true, onClose() {}, title: 'Listas', viewKey: 'lists', preferredHeight: 460, theme: {}, children: 'Rows' };
  let tree = f.render(f.exports.LibrarySheet, props);
  const groups = nodes(tree).filter((node) => node.type === 'View' && node.props.onLayout && Object.assign({}, ...[node.props.style].flat().filter(Boolean)).gap === 4);
  f.deferStateUpdates();
  for (const [index, width] of [44, 134].entries()) {
    const event = { nativeEvent: { layout: { width } } };
    groups[index].props.onLayout(event);
    // React Native releases the synthetic event before queued updates render.
    event.nativeEvent = null;
  }
  assert.doesNotThrow(() => f.flushStateUpdates());
  tree = f.render(f.exports.LibrarySheet, props);
  const titleSlot = nodes(tree).find((node) => node.type === 'View' && Array.isArray(node.props.style) && node.props.style[0]?.position === 'absolute');
  assert.equal(titleSlot.props.style[1].left, 134);
  assert.equal(titleSlot.props.style[1].right, 134);
  assert.equal(titleSlot.props.accessibilityElementsHidden, false);
});

test('«Tu calificación» orders what you rated first, then by the public stars shown on each place', () => {
  const library = require('node:fs').readFileSync(require('node:path').resolve(__dirname, '../../app/favoritos.tsx'), 'utf8');
  assert.match(library, /\(metaById\[b\.id\]\?\.rating \?\? -1\) - \(metaById\[a\.id\]\?\.rating \?\? -1\)\n\s+\|\| \(getPatioCardInfo\(b\)\.publicRatingValue \?\? 0\) - \(getPatioCardInfo\(a\)\.publicRatingValue \?\? 0\)/);
});

test('a chosen row lights 6 from its box, and chosen rows in a row make one block with round ends only', () => {
  const read = (f) => require('node:fs').readFileSync(require('node:path').resolve(__dirname, '../..', f), 'utf8');
  const group = read('components/group.tsx');
  // Lo de siempre: a 6 de la caja, esquina 12 (Parco, 3 dic 2026: de orilla a orilla, no).
  assert.match(group, /lit: \{ position: 'absolute', top: Layout\.lit, right: Layout\.lit, bottom: Layout\.lit, left: Layout\.lit, borderRadius: Radius\.row/);
  assert.doesNotMatch(group, /rowLit/);
  // Junto a otra elegida, el gris llega a la orilla de la fila y ahí no se redondea.
  assert.match(group, /<Lit on=\{pressed \|\| chosen\} style=\{chosen && \[slot\?\.litAbove && s\.joinAbove, slot\?\.litBelow && s\.joinBelow\]\} \/>/);
  assert.match(group, /joinAbove: \{ top: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 \}/);
  assert.match(group, /joinBelow: \{ bottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 \}/);
  // Cada caja le cuenta a sus filas cuáles de junto están elegidas; una fila que se va lo borra.
  assert.match(group, /const rows = useRowSlots\(children\);/);
  assert.match(group, /litAbove: index > 0 && !!lit\[index - 1\], litBelow: index < items\.length - 1 && !!lit\[index \+ 1\]/);
  assert.match(group, /report\(slotIndex, chosen\);\n    return \(\) => report\(slotIndex, false\);/);
  assert.match(read('app/favoritos.tsx'), /<RowSlots>\{section\.items\.map\(renderPatio\)\}<\/RowSlots>/, 'the letters of Patios too');
  assert.match(read('components/action-sheet.tsx'), /lit: \{ top: 1, bottom: 1 \}/, 'menus: 6 to the sides');
});
