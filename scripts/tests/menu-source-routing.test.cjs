/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { tokens, pieces } = require('./interface-mocks.cjs');

// Run the real route handlers and components; UIKit dismissal is an explicit
// boundary so a picker cannot be presented over a still-visible native modal.
function fixture(file, overrides = {}) {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
    },
    useRef(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = { current: initial };
      return slots[i];
    },
    useCallback: fn => fn,
    useMemo(fn) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = fn();
      return slots[i];
    },
    useEffect(fn, deps) {
      const i = cursor++;
      if (!slots[i] || deps.some((v, j) => !Object.is(v, slots[i][j]))) {
        slots[i] = deps;
        effects.push(fn);
      }
    },
  };
  const jsx = (type, props) => ({ type, props: props ?? {} });
  const animation = () => ({ start: fn => fn?.({ finished: true }) });
  const routes = [];
  const tabBar = [];
  const mocks = {
    react,
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'react-native': {
      ...Object.fromEntries(['View', 'Text', 'TouchableOpacity', 'Modal', 'ActivityIndicator', 'Image'].map(x => [x, x])),
      Alert: { alert() {} },
      Platform: { OS: 'ios' },
      InteractionManager: { runAfterInteractions: fn => { fn(); return { cancel() {} }; } },
      StyleSheet: { create: x => x, absoluteFillObject: {}, hairlineWidth: 0.5 },
      Animated: { Value: class { setValue() {} interpolate() { return 1; } }, View: 'Animated.View', spring: animation, timing: animation },
    },
    'expo-router': { router: { push: x => routes.push(x), replace: x => routes.push(x) }, Stack: { Screen: 'Screen' }, useLocalSearchParams: () => ({}) },
    '@expo/vector-icons': { Ionicons: 'Icon' },
    'expo-blur': { BlurView: 'BlurView' },
    'expo-camera': { CameraView: 'CameraView' },
    'react-native-gesture-handler': {
      GestureDetector: 'GestureDetector',
      Gesture: { Pinch: () => { const g = { runOnJS: () => g, onStart: () => g, onUpdate: () => g }; return g; } },
    },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 34 }), SafeAreaView: 'SafeAreaView' },
    '@/lib/theme': { ...tokens, useTheme: () => ({ theme: { isDark: false } }) },
    ...pieces,
    '@/lib/fondero-palette': { fonderoPalette: () => ({ text: '#111', textSecondary: '#555' }) },
    '@/lib/sheet-motion': { SHEET_DISMISS_MS: 190, SHEET_SPRING: {} },
    '@/lib/tab-bar-visibility': { useTabBarScroll: () => ({ hide: () => { tabBar.push('hide'); }, reveal: () => { tabBar.push('reveal'); } }) },
    '@/lib/typography': { noWidow: x => x, headline: x => x },
    'expo-image-picker': { launchImageLibraryAsync: async () => ({ canceled: true }) },
    '@/components/menu-composer': { MenuComposer: 'MenuComposer' },
    // «Crear» del negocio lee si tiene Pro para ofrecer el aviso especial.
    '@/lib/business-pro': { getProStatus: async () => null },
    '@/lib/menu-store': { getFonditaId: () => null },
    '@/lib/plans': { PLANS: { pro: { specialNotices: 8 } } },
    // Salir sin apilar (lib/navigation): regresa, o va a su respaldo si no hay a dónde.
    '@/lib/navigation': { goBack: (fallback) => routes.push({ back: fallback }), useOpenTab: () => (tab, params) => routes.push(params ? { pathname: tab, params } : tab) },
    ...overrides,
  };
  const source = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', source)(id => {
    if (!(id in mocks)) throw new Error(`Missing mock ${id}`);
    return mocks[id];
  }, module, module.exports);
  const Component = module.exports.default ?? module.exports.NewMenuSheet;
  return { routes, tabBar, render(props) {
    cursor = 0; effects = [];
    const tree = Component(props);
    effects.forEach(fn => fn());
    return tree;
  } };
}
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  return [tree, ...[tree.props?.children].flat(Infinity).flatMap(nodes)];
}

test('Crear is a full screen (no bottom sheet, no camera until asked): photo first, then Fotos, a mano and notices', async () => {
  const routes = [];
  let opened = 0;
  const f = fixture('app/crear.tsx', {
    'expo-router': { router: { push: x => routes.push(x), replace: x => routes.push(x), canGoBack: () => true, back() { routes.push('back'); } }, Stack: { Screen: 'Screen' } },
    'expo-image-picker': { launchImageLibraryAsync: async (options) => { opened++; assert.equal(options.allowsMultipleSelection, true); return { canceled: false, assets: [{ uri: 'file:///1.jpg', width: 1200, height: 1600 }, { uri: 'file:///2.jpg', width: 1200, height: 1600 }] }; } },
    'react': { useState: (v) => [v, () => {}], useEffect() {}, useMemo: (fn) => fn() },
    'react-native': { View: 'View', Text: 'Text', TouchableOpacity: 'TouchableOpacity', ScrollView: 'ScrollView', Alert: { alert() {} }, StyleSheet: { create: x => x, hairlineWidth: 0.5 } },
    '@/components/glass-icon': { GlassIcon: 'GlassIcon' },
    '@/lib/controllers/useFotoMenuController': { MAX_PAGES: 6 },
    '@/lib/controllers/useMenuHistoryController': { latestMenuSeed: () => null, loadMenuHistory: async () => [] },
    '@/lib/fondero-palette': { fonderoPalette: () => ({}) },
  });
  const tree = nodes(f.render());
  assert.equal(tree.some(n => n.type === 'Modal' || n.type === 'CameraView'), false, 'no sheet and no live camera');
  for (const label of ['Tomar foto del menú', 'Elegir de Fotos', 'Escribir a mano', 'Cerrar']) {
    assert.ok(tree.some(n => (n.props.accessibilityLabel ?? n.props.label) === label), label);
  }
  tree.find(n => n.props.accessibilityLabel === 'Tomar foto del menú').props.onPress();
  tree.find(n => n.props.accessibilityLabel === 'Escribir a mano').props.onPress();
  await tree.find(n => n.props.accessibilityLabel === 'Elegir de Fotos').props.onPress();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(opened, 1);
  assert.deepEqual(routes.slice(0, 2), [{ pathname: '/foto-menu', params: { source: 'camera' } }, '/menu-editar']);
  assert.equal(routes[2].pathname, '/foto-menu');
  assert.equal(JSON.parse(routes[2].params.hojas).length, 2, 'several pages chosen in Fotos travel together');
});

test('A photo chosen in Nuevo menú is read directly, without reopening Photos or showing camera', () => {
  let picked = 0;
  const analyzed = [];
  const controller = { choosePhoto: async () => { picked++; }, prepareCamera: async () => {}, analyzePhoto: async (...a) => { analyzed.push(a); }, state: 'idle', cameraAllowed: true, cancelRead() {} };
  const f = fixture('app/foto-menu.tsx', {
    'expo-router': { router: {}, Stack: { Screen: 'Screen' }, useLocalSearchParams: () => ({ source: 'library', uri: 'file:///menu.jpg', width: '1200', height: '1600' }) },
    '@/lib/controllers/useFotoMenuController': { useFotoMenuController: () => controller },
  });
  const tree = f.render();
  assert.equal(picked, 0);
  assert.deepEqual(analyzed, [['file:///menu.jpg', 1200, 1600]]);
  assert.equal(nodes(tree).some(n => n.type === 'CameraView'), false);
  assert.equal(nodes(tree).some(n => n.type === 'Busy'), true, 'enters straight into reading, with the system spinner');
});

test('Photos entry opens the library and never renders camera controls, even with camera permission already granted', () => {
  let picked = 0;
  let prepared = 0;
  const controller = { choosePhoto: async () => { picked++; }, prepareCamera: async () => { prepared++; }, state: 'idle', cameraAllowed: true, cancelRead() {} };
  const f = fixture('app/foto-menu.tsx', {
    'expo-router': { router: {}, Stack: { Screen: 'Screen' }, useLocalSearchParams: () => ({ source: 'library' }) },
    '@/lib/controllers/useFotoMenuController': { useFotoMenuController: () => controller },
  });
  const tree = f.render();
  assert.equal(picked, 1);
  assert.equal(prepared, 0);
  assert.equal(nodes(tree).some(n => n.type === 'CameraView'), false);
  assert.equal(nodes(tree).some(n => n.props.accessibilityLabel === 'Tomar foto'), false);
  controller.state = 'review';
  const review = f.render();
  review.props.onRetake();
  assert.equal(picked, 2);
  assert.equal(prepared, 0);
});

test('Missing source never opens the camera: only an explicit camera choice mounts it', () => {
  let picked = 0;
  let prepared = 0;
  const controller = { choosePhoto: async () => { picked++; }, prepareCamera: async () => { prepared++; }, state: 'idle', cameraAllowed: true, cancelRead() {} };
  const route = params => fixture('app/foto-menu.tsx', {
    'expo-router': { router: {}, Stack: { Screen: 'Screen' }, useLocalSearchParams: () => params },
    '@/lib/controllers/useFotoMenuController': { useFotoMenuController: () => controller },
  });
  const missing = route({}).render();
  assert.equal(picked, 1);
  assert.equal(prepared, 0);
  assert.equal(nodes(missing).some(n => n.type === 'CameraView'), false);
  const camera = route({ source: 'camera' }).render();
  assert.equal(prepared, 1);
  const view = nodes(camera).find(n => n.type === 'CameraView');
  assert.equal(view.props.zoom, 0, 'camera starts unzoomed and accepts pinch zoom');
  assert.equal(camera.type, 'GestureDetector');
});
