const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');

// Personas y listas entran desde la derecha y regresan deslizando desde la orilla, como
// Instagram e iOS; la ficha sube desde abajo encima del mapa, como Apple Maps (Parco, 3 dic 2026).
test('profiles, followers and lists enter from the right and go back from the edge', () => {
  const layout = read('app/_layout.tsx');
  for (const route of ['foodie/[id]', 'foodie/seguidores', 'coleccion-publica/[id]']) {
    const line = layout.split('\n').find((row) => row.includes(`name="${route}"`));
    assert.match(line, /presentation: 'transparentModal', animation: 'none', contentStyle: \{ backgroundColor: 'transparent' \}/, route);
  }
  assert.match(layout, /name="patio\/\[id\]" options=\{\{[^}]*animation: 'slide_from_bottom'/, 'the ficha still rises over the map');
  for (const file of ['app/foodie/[id].tsx', 'app/foodie/seguidores.tsx', 'app/coleccion-publica/[id].tsx']) {
    const screen = read(file);
    assert.match(screen, /<PushScreen>/, file);
    assert.match(screen, /const pushBack = usePushBack\(\);/, `${file}: «‹» slides back`);
    assert.match(screen, /if \(pushBack\) pushBack\(\);/, file);
  }
  const piece = read('components/push-screen.tsx');
  assert.match(piece, /Animated\.spring\(progress, \{ toValue: 1, \.\.\.ZOOM_SPRING \}\)/, "Apple's default spring");
  assert.match(piece, /isReduceMotionEnabled/, 'Reduce Motion fades instead');
  assert.match(piece, /hardwareBackPress/, 'Android back slides out too');
  assert.match(piece, /gesture\.x0 <= EDGE_BACK\.edge/, 'only from the left edge');
  assert.match(read('app/foodie/publicaciones.tsx'), /EDGE_BACK\.distance/, 'the same edge numbers as the zoom');
});

test('in development the real fonts load from the dev server; never in a build', () => {
  const dev = read('lib/dev-fonts.ts');
  assert.match(dev, /if \(!__DEV__\) return;/);
  assert.match(dev, /assets\/fonts\/prueba\//);
  assert.doesNotMatch(dev, /require\(['"][^'"]*\.otf['"]\)/, 'never bundled: they are not ours to ship');
  const layout = read('app/_layout.tsx');
  assert.match(layout, /loadDevFonts\(\)\.catch\(\(\) => \{\}\)\.finally\(\(\) => setDevFontsTried\(true\)\)/);
  assert.match(layout, /\|\| !devFontsTried\) return null;/, 'before the first text');
});
