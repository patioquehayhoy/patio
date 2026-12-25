const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');

// Personas y listas entran desde la derecha y regresan deslizando desde la orilla, como
// Instagram e iOS; la ficha sube desde abajo encima del mapa, como Apple Maps (Parco, 3 dic 2026).
test('profiles, followers and lists enter from the right and go back from the edge', () => {
  const layout = read('app/_layout.tsx');
  for (const route of ['foodie/[id]', 'foodie/seguidores', 'coleccion-publica/[id]', 'coleccion/[id]']) {
    const line = layout.split('\n').find((row) => row.includes(`name="${route}"`));
    assert.match(line, /presentation: 'transparentModal', animation: 'none', contentStyle: \{ backgroundColor: 'transparent' \}/, route);
  }
  assert.match(layout, /name="patio\/\[id\]" options=\{\{[^}]*animation: 'slide_from_bottom'/, 'the ficha still rises over the map');
  for (const file of ['app/foodie/[id].tsx', 'app/foodie/seguidores.tsx', 'app/coleccion-publica/[id].tsx', 'app/coleccion/[id].tsx']) {
    const screen = read(file);
    assert.match(screen, /<PushScreen( fromLeft=\{params\.regreso === '1'\})?>/, file);
    assert.match(screen, /const pushBack = usePushBack\(\);/, `${file}: «‹» slides back`);
    assert.match(screen, /if \(pushBack\) pushBack\(\);/, file);
  }
  const piece = read('components/push-screen.tsx');
  // Desde la «‹» del Mapa con alguien, su perfil entra desde la izquierda, como la pantalla a la
  // que regresas en iOS; ya en su lugar, se va hacia la derecha como todas (Parco, 25 dic 2026).
  assert.match(piece, /outputRange: \[entering \? -width : width, 0\]/);
  assert.match(piece, /Animated\.spring\(progress, \{ toValue: 1, \.\.\.ZOOM_SPRING, \.\.\.rest \}\)/, "Apple's default spring");
  assert.match(piece, /isReduceMotionEnabled/, 'Reduce Motion fades instead');
  assert.match(piece, /hardwareBackPress/, 'Android back slides out too');
  assert.match(piece, /gesture\.x0 <= EDGE_BACK\.edge/, 'only from the left edge');
  // Mientras se mueve lleva las esquinas del teléfono y el contorno de lo que flota, como el panel
  // de Claude; quieta, vuelve a ser recta (Parco, 25 dic 2026, opción B de
  // docs/design/deslizar-de-lado-2026-12-25.png).
  assert.match(piece, /\{moving && <Animated\.View pointerEvents="none" style=\{\[StyleSheet\.absoluteFill, \{ opacity: contour \}\]\}><Edge radius=\{Radius\.phone\} \/><\/Animated\.View>\}/, 'the contour while it moves');
  // Y se desvanece al llegar; el resorte termina a menos de un punto y al soltar sigue al dedo
  // (QA de Parco, 25 dic 2026: el contorno se quedaba en la orilla y luego se quitaba).
  assert.match(piece, /inputRange: \[0, 0\.9, 1\], outputRange: \[1, 1, 0\]/, 'the contour fades as it arrives');
  assert.match(piece, /restDisplacementThreshold: 1 \/ width, restSpeedThreshold: 20 \/ width/, 'done within a point');
  assert.match(piece, /const velocity = -\(gesture\.vx \* 1000\) \/ width;/, 'it keeps the finger speed');
  assert.match(piece, /corners: \{ borderRadius: Radius\.phone, borderCurve: 'continuous' \}/, 'the corners of the phone');
  assert.match(piece, /if \(finished\) setMoving\(false\)/, 'square again once it settles');
  assert.match(read('app/foodie/publicaciones.tsx'), /EDGE_BACK\.distance/, 'the same edge numbers as the zoom');
});

// Con el desvanecido de las pestañas, al tocar el engrane se veían Ajustes y el perfil a la vez
// (QA de Parco, 22 dic 2026): lo que abre con «‹» entra desde la derecha, el push del sistema.
test('screens with «‹» push from the right; tabs keep their fade', () => {
  const layout = read('app/_layout.tsx');
  assert.match(layout, /const PUSHED_OPTIONS = \{ headerShown: false, animation: 'slide_from_right' \} as const;/);
  assert.match(layout, /\{PUSHED\.map\(\(name\) => <Stack\.Screen key=\{name\} name=\{name\} options=\{PUSHED_OPTIONS\} \/>\)\}/);
  const pushed = layout.slice(layout.indexOf('const PUSHED = ['), layout.indexOf('] as const;'));
  // Aviso, Promoción y los dos accesos también se cierran con «‹» (revisión general, 25 dic 2026:
  // entraban con el desvanecido de las pestañas).
  for (const route of ['ajustes', 'perfil', 'resenas', 'notificaciones', 'tu-cuenta', 'equipo', 'plan', 'avisos', 'perfil-editar', 'avisar', 'aviso-especial', 'comunidad-acceso', 'fondero-acceso']) {
    assert.ok(pushed.includes(`'${route}'`), route);
    assert.ok(!layout.includes(`<Stack.Screen name="${route}"`), `${route} is declared once, with the push`);
  }
  for (const tab of ['explorar', 'hoy', 'favoritos', 'cuenta', 'historial', 'mi-patio']) assert.ok(!pushed.includes(`'${tab}'`), `${tab} is a tab`);
  assert.match(layout, /animation: 'fade',\n {10}animationDuration: 160,/, 'tabs switch with a fade');
});

// Una pestaña se abre como si la tocaras abajo (lib/navigation.ts): `push` la apilaba encima de
// otra (dos barras, dos pestañas en la pila) y `dismissTo` sin ella abajo la ponía en lugar de la
// pantalla de arriba, como el Mapa enmarcado encima de la ficha (QA de Parco y revisión general,
// 25 dic 2026).
test('a tab opens like tapping it below; signing in returns to who asked; switching roles leaves one root', () => {
  const root = path.resolve(__dirname, '../..');
  const sources = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) sources.push(rel);
    }
  })('app');
  for (const dir of ['components', 'lib']) {
    (function walk(sub) {
      for (const entry of fs.readdirSync(path.join(root, sub), { withFileTypes: true })) {
        const rel = `${sub}/${entry.name}`;
        if (entry.isDirectory()) walk(rel);
        else if (/\.tsx?$/.test(entry.name)) sources.push(rel);
      }
    })(dir);
  }
  const stacked = /router\.(push|navigate)\((\{ ?pathname: )?'\/(explorar|favoritos|cuenta|hoy|historial|mi-patio)'/g;
  // Tu ficha es la pestaña Mi Patio: el Mapa de tus sucursales entra encima (components/CLAUDE.md, «Sucursales»).
  const allowed = { 'app/patio/[id].tsx': 1 };
  for (const rel of sources) {
    if (rel === 'lib/navigation.ts') continue;
    const text = read(rel);
    assert.equal((text.match(stacked) ?? []).length, allowed[rel] ?? 0, `${rel} stacks a tab`);
    assert.doesNotMatch(text, /router\.dismissTo\(/, `${rel}: dismissTo only through lib/navigation`);
  }
  const navigation = read('lib/navigation.ts');
  assert.match(navigation, /if \(routes\.some\(\(route\) => route\.name === name\)\) \{\n\s*router\.dismissTo\(href\);/);
  assert.match(navigation, /if \(routes\.length > 1\) router\.dismissAll\(\);\n\s*router\.replace\(href\);/);
  assert.match(navigation, /export function resetTo\(href: Href\) \{\n\s*if \(router\.canDismiss\(\)\) router\.dismissAll\(\);\n\s*router\.replace\(href\);/);
  // Publicar lleva a Menús y «Ver en tu ficha» a Mi Patio, como si las tocaras abajo.
  const draft = read('lib/controllers/useFonderoMenuDraftController.ts');
  assert.match(draft, /if \(schedule\) openTab\('\/historial', \{ publicado: 'programado', at: schedule\.publishAt \}\);\n\s*else openTab\('\/historial', \{ publicado: live \? 'actualizado' : 'hoy' \}\);/);
  for (const rel of ['app/avisar.tsx', 'app/aviso-especial.tsx']) assert.match(read(rel), /<Button label="Ver en tu ficha" onPress=\{\(\) => openTab\('\/mi-patio'\)\} \/>/, rel);
  // Al entrar con la cuenta se regresa a la pantalla que lo pidió (con `replace` quedaban dos fichas
  // o un Mapa nuevo encima de Cuenta); el negocio que entra a la mitad de publicar, a su menú.
  const access = read('lib/after-access.ts');
  assert.match(access, /if \(volver === '1' && router\.canGoBack\(\)\) router\.back\(\);\n\s*else openTab\('\/hoy'\);/);
  assert.match(access, /if \(router\.canGoBack\(\)\) router\.back\(\);\n\s*else router\.replace\(destination as never\);/);
  for (const rel of ['components/email-code-form.tsx', 'components/social-sign-in.tsx']) {
    assert.match(read(rel), /finishAccess\(destination\)/, rel);
    assert.doesNotMatch(read(rel), /router\.replace\(destination/, rel);
  }
  for (const rel of ['lib/controllers/useFonderoMenuDraftController.ts', 'lib/controllers/useFotoMenuController.ts']) {
    assert.match(read(rel), /router\.push\(\{ pathname: '\/fondero-acceso', params: \{ volver: '1' \} \}\)/, rel);
  }
  assert.match(read('app/perfil-comunidad.tsx'), /if \(router\.canGoBack\(\)\) router\.back\(\); else router\.replace\(safeReturnTo\(returnTo\) as never\);/);
  // Seguidores se entera de que entraste al volver.
  assert.match(read('app/foodie/seguidores.tsx'), /if \(active && loadedMe\.current !== undefined && now !== loadedMe\.current\) setAttempt\(\(n\) => n \+ 1\);/);
  // Cambiar de papel o salir de la cuenta deja una sola raíz.
  assert.match(read('lib/business-door.ts'), /if \(next === '\/hoy'\) resetTo\('\/hoy'\);\n\s*else router\.push\(next\);/);
  const settings = read('components/account-settings.tsx');
  assert.match(settings, /await signOutAccount\(\);\n(\s*\/\/.*\n)?\s*resetTo\('\/'\);/);
  assert.match(settings, /resetTo\('\/explorar'\);/);
  const smart = read('app/patio-smart.tsx');
  assert.match(smart, /onPress=\{\(\) => \{ openTab\('\/hoy'\); router\.push\(\{ pathname: '\/foto-menu', params: \{ source: 'camera' \} \}\); \}\}/);
  assert.match(smart, /onPress=\{\(\) => openTab\('\/hoy'\)\}/);
  assert.match(read('app/fondero-acceso.tsx'), /await completeOnboarding\('foodie'\);\n\s*openTab\('\/explorar'\);/);
  // Salir del editor o de la cámara regresa a donde estabas; sin pantalla abajo, a Menús.
  assert.match(read('app/menu-editar.tsx'), /onBack=\{\(\) => goBack\('\/historial'\)\}/);
  assert.match(read('app/foto-menu.tsx'), /onExit: \(\) => goBack\('\/historial'\)/);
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
