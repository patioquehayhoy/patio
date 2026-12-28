/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');

// Runs the real framing code of app/explorar.tsx (from `const fitBottom` to the end of its
// effect) render after render, and records every time it moves the camera.
function framing() {
  const source = read('app/explorar.tsx');
  const start = source.indexOf('  const fitBottom = filteringSheetBottom + mediumSheetHeight;');
  const endMark = '}, [matchedResultIdsKey, isFiltering, searchPending, fitBottom]);';
  const end = source.indexOf(endMark);
  assert.ok(start > 0 && end > start, 'the framing code is where the test expects it');
  const body = source.slice(start, end + endMark.length);
  const js = ts.transpileModule(`return (function render(props) {
    const { filteredMatches, matchWhere, matchedResultIdsKey, isFiltering, searchPending, filteringSheetBottom, mediumSheetHeight } = props;
    ${body}
    return { frameNextSearch };
  });`, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;

  const slots = [];
  let cursor = 0;
  const moves = [];
  const framed = [];
  const mapRef = { current: {
    fitToCoordinates: (points, options) => { framed.push(points); moves.push({ kind: 'fit', bottom: options.edgePadding.bottom }); },
    animateToRegion: () => moves.push({ kind: 'region' }),
  } };
  const manualMapPosition = { current: false };
  const useRef = (initial) => { const i = cursor++; slots[i] ??= { current: initial }; return slots[i]; };
  const useEffect = (fn, deps) => {
    const i = cursor++;
    const last = slots[i];
    if (!last || deps.some((value, n) => !Object.is(value, last[n]))) { slots[i] = deps; fn(); }
  };
  const render = new Function('useRef', 'useEffect', 'mapRef', 'manualMapPosition', 'insets', 'reduce', js)(useRef, useEffect, mapRef, manualMapPosition, { top: 47 }, false);
  // Each business with its main address far away: the row, and the camera, go to the branch.
  const place = (id, n) => ({ patio: { id, latitude: 25, longitude: -100 }, where: { key: 'b', latitude: 19 + n, longitude: -99.1 } });
  const results = { 'a|b': [place('a', 1), place('b', 2)], 'c|d': [place('c', 3), place('d', 4)] };
  let state = { key: 'a|b', isFiltering: true, searchPending: true, keyboard: 0, sheet: 300 };
  let api;
  const show = (next = {}) => {
    state = { ...state, ...next };
    cursor = 0;
    api = render({
      filteredMatches: results[state.key] ?? [],
      matchWhere: new Map((results[state.key] ?? []).map(({ patio, where }) => [patio.id, where])),
      matchedResultIdsKey: state.key,
      isFiltering: state.isFiltering,
      searchPending: state.searchPending,
      filteringSheetBottom: state.keyboard,
      mediumSheetHeight: state.sheet,
    });
  };
  return { show, moves, framed, manualMapPosition, frameNextSearch: () => api.frameNextSearch() };
}

test('the map frames a search once, and once more when the panel measures its rows', () => {
  const map = framing();
  map.show();
  assert.equal(map.moves.length, 0, 'nothing while searching');
  map.show({ searchPending: false });
  assert.deepEqual(map.moves, [{ kind: 'fit', bottom: 300 }]);
  map.show({ sheet: 324 });
  assert.deepEqual(map.moves.at(-1), { kind: 'fit', bottom: 324 }, 'the rows measured: frame with the real panel');
  assert.deepEqual(map.framed.at(-1), [{ latitude: 20, longitude: -99.1 }, { latitude: 21, longitude: -99.1 }], 'the branch of each row, not the main address');
  // The rows can change height later (faces that arrive, a longer line). Before, each change
  // framed again, and the camera never stopped.
  for (const sheet of [300, 340, 324, 300]) map.show({ sheet });
  assert.equal(map.moves.length, 2, 'the camera stops');
});

test('coming back from a ficha reloads the places and searches again without moving the map', () => {
  const map = framing();
  map.show({ searchPending: false });
  map.show({ searchPending: true });
  map.show({ searchPending: false });
  assert.equal(map.moves.length, 1);
});

test('after the person moves the map, only a new search moves the camera', () => {
  const map = framing();
  map.show({ searchPending: false });
  map.manualMapPosition.current = true;
  map.show({ key: 'c|d' });
  assert.equal(map.moves.length, 1, 'the person moved it: it stays');
  map.frameNextSearch();
  map.show({ searchPending: true });
  map.show({ searchPending: false, key: 'a|b' });
  assert.equal(map.moves.length, 2, 'a new search frames, even with the same places');
  map.show({ isFiltering: false });
  map.show({ isFiltering: true });
  assert.equal(map.moves.length, 3, 'closing the search and searching again frames again');
});

test('the explore screen runs no endless animation and the dev fonts use public APIs', () => {
  const explore = read('app/explorar.tsx');
  assert.doesNotMatch(explore, /Animated\.loop|shimmerAnim/, 'the unused shimmer ran forever under the map');
  assert.match(explore, /if \(isFiltering\) \{ manualMapPosition\.current = true;/);
  assert.match(explore, /onSubmitEditing=\{\(\) => \{ cancelLocation\(\); frameNextSearch\(\);/);
  const dev = read('lib/dev-fonts.ts');
  assert.doesNotMatch(dev, /react-native\/Libraries/, 'deep imports print a warning on every reload');
  assert.match(dev, /TurboModuleRegistry\.get<SourceCode>\('SourceCode'\)/);
  assert.match(read('app/_layout.tsx'), /LogBox\.ignoreLogs\(\['Sending `onAnimatedValueUpdate` with no listeners registered\.'\]\)/);
});

test('only Android redraws the pins: Apple Maps has no «redraw» and asking for it showed the red screen', () => {
  const explore = read('app/explorar.tsx');
  assert.match(explore, /const REDRAWS_MARKERS = Platform\.OS === 'android';/);
  const calls = explore.match(/(marker|\?)\.redraw\(\)/g) ?? [];
  const guarded = explore.match(/if \(!REDRAWS_MARKERS\) return;\n    const frame = requestAnimationFrame\(\(\) => \{\n[^\n]*\.redraw\(\)/g) ?? [];
  assert.equal(calls.length, 2);
  assert.equal(guarded.length, calls.length, 'every redraw waits for Android');
});
