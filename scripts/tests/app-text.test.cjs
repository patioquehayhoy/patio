const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

// La letra de la interfaz (components/app-text): con los archivos de la fuente, cada peso
// usa su archivo; sin ellos, la letra del sistema CON su peso. Sin eso, en el teléfono todo
// salía en regular y se perdía la jerarquía (Parco, 3 dic 2026).
function load(loadedFamilies) {
  const code = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../../components/app-text.tsx'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const flatten = (style) => (Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : style ?? {});
  const element = (type, props) => ({ type, props });
  const mocks = {
    'expo-font': { isLoaded: (family) => loadedFamilies.includes(family) },
    'react-native': { StyleSheet: { flatten }, Text: 'Text', TextInput: 'TextInput' },
    '@/lib/theme': { Fonts: { editorial: 'EditorialNew-Regular', editorialItalic: 'EditorialNew-Italic', text: 'NeueMontreal-Regular', textSemibold: 'NeueMontreal-Semibold' } },
    'react/jsx-runtime': { jsx: element, jsxs: element },
  };
  const module = { exports: {} };
  new Function('module', 'exports', 'require', code)(module, module.exports, (id) => mocks[id]);
  return { ...module.exports, flatten };
}

test('without the font files, text keeps its weight in the system font', () => {
  const { withAppFont, flatten } = load([]);
  const name = flatten(withAppFont({ fontSize: 17, fontWeight: '700' }));
  assert.equal(name.fontWeight, '600', 'a name stays semibold, the cut the font has');
  assert.equal(flatten(withAppFont({ fontSize: 15, fontWeight: '500' })).fontWeight, '400', 'below 600, regular, like the font');
  assert.equal(name.fontFamily, undefined);
  // Editorial New (lo que se cuenta, 28 dic 2026) cae en la del sistema, en regular, y la
  // itálica sigue inclinada.
  const story = flatten(withAppFont({ fontFamily: 'EditorialNew-Regular', fontSize: 32 }));
  assert.equal(story.fontFamily, undefined, 'Editorial falls back to the system');
  assert.equal(story.fontWeight, '400', 'regular, as it is drawn');
  const italic = flatten(withAppFont({ fontFamily: 'EditorialNew-Italic', fontSize: 21 }));
  assert.equal(italic.fontStyle, 'italic', 'the italic stays italic');
  const semibold = flatten(withAppFont({ fontFamily: 'NeueMontreal-Semibold', fontSize: 17 }));
  assert.equal(semibold.fontWeight, '600');
});

test('with the font files, each weight uses its file', () => {
  const { withAppFont, flatten } = load(['NeueMontreal-Regular', 'NeueMontreal-Semibold', 'EditorialNew-Regular']);
  assert.deepEqual(flatten(withAppFont({ fontWeight: '700' })), { fontFamily: 'NeueMontreal-Semibold', fontWeight: 'normal' });
  assert.deepEqual(flatten(withAppFont({ fontSize: 15 })), { fontSize: 15, fontFamily: 'NeueMontreal-Regular', fontWeight: 'normal' });
  assert.deepEqual(flatten(withAppFont({ fontFamily: 'EditorialNew-Regular' })), { fontFamily: 'EditorialNew-Regular' });
});

// Cero viudas también en lo que cambia (Parco, 5 dic 2026): iOS empuja una palabra al último
// renglón (`push-out`, como sus etiquetas) y, en Android, los títulos se reparten parejos.
test('no word is left alone on the last line, unless a screen asks for something else', () => {
  const { Text } = load([]);
  const body = Text({ children: 'Tacos de guisado' }).props;
  assert.equal(body.lineBreakStrategyIOS, 'push-out');
  assert.equal(body.textBreakStrategy, undefined, 'body text keeps the Android default');
  assert.equal(Text({ accessibilityRole: 'header', children: 'Cocina Doña Mary' }).props.textBreakStrategy, 'balanced');
  assert.equal(Text({ role: 'heading', children: 'Cocina Doña Mary' }).props.textBreakStrategy, 'balanced');
  assert.equal(Text({ lineBreakStrategyIOS: 'none', children: 'x' }).props.lineBreakStrategyIOS, 'none');
});
