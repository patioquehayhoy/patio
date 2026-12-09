/* global __dirname */
// Dónde queda el dibujo de cada ícono dentro de su caja (7 dic 2026). Lo usan
// scripts/design/icon-optics.mjs (escribe lib/icon-optics.ts) y el guardia de
// scripts/tests/interface-system.test.cjs. Lee las fuentes sin paquetes.
//
// Cómo lo pinta iOS (React Native 0.81, RCTTextLayoutManager): un ícono es una letra. Su caja
// mide el avance de ancho y el ascenso más el descenso de `hhea` de alto (TextKit con
// usesFontLeading = NO, sin el lineGap), redondeados hacia arriba al píxel; la línea base va a la
// altura del ascenso. CoreText pone el contorno donde dice el lsb de `hmtx` (el punto fantasma),
// aunque el dibujo empiece en otro x. Medido el 6 dic con CoreText y TextKit en macOS y con la
// fuente en Chrome: las cajas de tinta coinciden a 1/512.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const VECTOR = 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons';
const TABLE = 'lib/icon-optics.ts';

function readFont(rel) {
  const b = fs.readFileSync(path.join(ROOT, rel));
  const at = {};
  for (let i = 0, n = b.readUInt16BE(4); i < n; i++) at[b.toString('ascii', 12 + 16 * i, 16 + 16 * i)] = b.readUInt32BE(20 + 16 * i);
  const longLoca = b.readInt16BE(at.head + 50) === 1;
  const metrics = b.readUInt16BE(at.hhea + 34);
  const loca = (g) => (longLoca ? b.readUInt32BE(at.loca + 4 * g) : b.readUInt16BE(at.loca + 2 * g) * 2);
  const cmap = new Map();
  for (let i = 0, n = b.readUInt16BE(at.cmap + 2); i < n; i++) {
    const t = at.cmap + b.readUInt32BE(at.cmap + 8 + 8 * i);
    if (b.readUInt16BE(t) === 12) {
      for (let k = 0, groups = b.readUInt32BE(t + 12); k < groups; k++) {
        const [start, end, glyph] = [0, 4, 8].map((o) => b.readUInt32BE(t + 16 + 12 * k + o));
        for (let c = start; c <= end; c++) if (!cmap.has(c)) cmap.set(c, glyph + c - start);
      }
    } else if (b.readUInt16BE(t) === 4) {
      const segments = b.readUInt16BE(t + 6) / 2;
      const ends = t + 14, starts = ends + 2 * segments + 2, deltas = starts + 2 * segments, ranges = deltas + 2 * segments;
      for (let k = 0; k < segments; k++) {
        const end = b.readUInt16BE(ends + 2 * k), start = b.readUInt16BE(starts + 2 * k), delta = b.readInt16BE(deltas + 2 * k), range = b.readUInt16BE(ranges + 2 * k);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let glyph = range ? b.readUInt16BE(ranges + 2 * k + range + 2 * (c - start)) : c;
          if (glyph) glyph = (glyph + delta) & 0xffff;
          if (!cmap.has(c)) cmap.set(c, glyph);
        }
      }
    }
  }
  // Contornos de TrueType: puntos sobre la curva y de control (cuadráticas); los compuestos, sumados.
  function contours(g) {
    const start = loca(g);
    if (loca(g + 1) <= start) return [];
    const o = at.glyf + start;
    const count = b.readInt16BE(o);
    if (count < 0) {
      const all = [];
      for (let p = o + 10, more = true; more;) {
        const flags = b.readUInt16BE(p), part = b.readUInt16BE(p + 2);
        p += 4;
        const words = flags & 1;
        const dx = words ? b.readInt16BE(p) : b.readInt8(p), dy = words ? b.readInt16BE(p + 2) : b.readInt8(p + 1);
        p += words ? 4 : 2;
        const f2 = (q) => b.readInt16BE(q) / 16384;
        let [xx, yx, xy, yy] = [1, 0, 0, 1];
        if (flags & 8) { xx = yy = f2(p); p += 2; } else if (flags & 0x40) { xx = f2(p); yy = f2(p + 2); p += 4; } else if (flags & 0x80) { [xx, yx, xy, yy] = [f2(p), f2(p + 2), f2(p + 4), f2(p + 6)]; p += 8; }
        if (!(flags & 2)) throw new Error(`glifo ${g}: piezas ancladas por puntos`);
        for (const c of contours(part)) all.push(c.map((pt) => ({ x: xx * pt.x + xy * pt.y + dx, y: yx * pt.x + yy * pt.y + dy, on: pt.on })));
        more = !!(flags & 0x20);
      }
      return all;
    }
    const ends = Array.from({ length: count }, (_, i) => b.readUInt16BE(o + 10 + 2 * i));
    const total = count ? ends[count - 1] + 1 : 0;
    let p = o + 10 + 2 * count;
    p += 2 + b.readUInt16BE(p);
    const flags = [];
    while (flags.length < total) {
      const f = b[p++];
      flags.push(f);
      if (f & 8) for (let r = b[p++]; r > 0; r--) flags.push(f);
    }
    const read = (short, same) => {
      let v = 0;
      return flags.map((f) => {
        if (f & short) { const d = b[p++]; v += f & same ? d : -d; } else if (!(f & same)) { v += b.readInt16BE(p); p += 2; }
        return v;
      });
    };
    const xs = read(2, 16), ys = read(4, 32);
    return ends.map((end, i) => {
      const first = i ? ends[i - 1] + 1 : 0;
      return xs.slice(first, end + 1).map((x, k) => ({ x, y: ys[first + k], on: !!(flags[first + k] & 1) }));
    });
  }
  return {
    upm: b.readUInt16BE(at.head + 18),
    ascender: b.readInt16BE(at.hhea + 4),
    descender: b.readInt16BE(at.hhea + 6),
    typoAscender: b.readInt16BE(at['OS/2'] + 68),
    typoDescender: b.readInt16BE(at['OS/2'] + 70),
    glyph: (code) => cmap.get(code),
    advance: (g) => b.readUInt16BE(at.hmtx + 4 * Math.min(g, metrics - 1)),
    lsb: (g) => (g < metrics ? b.readInt16BE(at.hmtx + 4 * g + 2) : b.readInt16BE(at.hmtx + 4 * metrics + 2 * (g - metrics))),
    headerXMin: (g) => b.readInt16BE(at.glyf + loca(g) + 2),
    contours,
  };
}

/** La caja de la tinta: los puntos sobre la curva y lo más lejos que llega cada cuadrática. */
function inkBox(contourList) {
  const box = { xMin: Infinity, yMin: Infinity, xMax: -Infinity, yMax: -Infinity };
  const add = (x, y) => { box.xMin = Math.min(box.xMin, x); box.xMax = Math.max(box.xMax, x); box.yMin = Math.min(box.yMin, y); box.yMax = Math.max(box.yMax, y); };
  for (const pts of contourList) {
    if (!pts.length) continue;
    const first = pts.findIndex((pt) => pt.on);
    const seq = first < 0
      ? [{ x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2, on: true }, ...pts.slice(1), pts[0]]
      : [...pts.slice(first), ...pts.slice(0, first)];
    seq.push(seq[0]);
    let from = seq[0], control = null;
    add(from.x, from.y);
    const curve = (a, c, z) => {
      add(z.x, z.y);
      for (const k of ['x', 'y']) {
        const den = a[k] - 2 * c[k] + z[k];
        const t = den ? (a[k] - c[k]) / den : -1;
        if (t > 0 && t < 1) add((1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * z.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * z.y);
      }
    };
    for (const pt of seq.slice(1)) {
      if (pt.on) { if (control) curve(from, control, pt); else add(pt.x, pt.y); from = pt; control = null; } else if (control) {
        const mid = { x: (control.x + pt.x) / 2, y: (control.y + pt.y) / 2 };
        curve(from, control, mid);
        from = mid;
        control = pt;
      } else control = pt;
    }
  }
  return box;
}

let cache = null;
function fonts() {
  if (cache) return cache;
  const ionicons = readFont(`${VECTOR}/Fonts/Ionicons.ttf`);
  const giros = readFont('assets/fonts/PatioGiros.ttf');
  const codepoints = JSON.parse(fs.readFileSync(path.join(ROOT, 'design-source/patio-giros/codepoints.json'), 'utf8'));
  const names = new Map();
  for (const [name, code] of Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, VECTOR, 'glyphmaps/Ionicons.json'), 'utf8')))) names.set(name, { font: ionicons, family: 'Ionicons', code });
  for (const [name, code] of Object.entries(codepoints)) names.set(`patio-${name}`, { font: giros, family: 'PatioGiros', code });
  // El centro del dibujo: la retícula de 512 de Ionicons, con la línea base a 448 de arriba
  // (OS/2 448/−64). Los giros se dibujan en la misma (scripts/design/build-patio-giros-font.py).
  const center = { y: (ionicons.typoAscender + ionicons.typoDescender) / 2 };
  return (cache = { names, center });
}

/** Si el nombre es de un ícono de Ionicons o de PatioGiros. */
const isIcon = (name) => fonts().names.has(name);

/**
 * El dibujo de un ícono, en unidades de su fuente (512 por em; y hacia arriba desde la línea
 * base): su caja de tinta tal como la pinta CoreText y cuánto moverlo (`shift`, + derecha, +
 * abajo) para que su centro caiga en el centro de su em de dibujo.
 */
function measure(name) {
  const entry = fonts().names.get(name);
  if (!entry) throw new Error(`«${name}» no es un ícono de Ionicons ni de PatioGiros`);
  const { font } = entry;
  const g = font.glyph(entry.code);
  const box = inkBox(font.contours(g));
  const lsbShift = font.lsb(g) - font.headerXMin(g);
  const ink = { xMin: box.xMin + lsbShift, xMax: box.xMax + lsbShift, yMin: box.yMin, yMax: box.yMax };
  const advance = font.advance(g);
  const cx = (ink.xMin + ink.xMax) / 2, cy = (ink.yMin + ink.yMax) / 2;
  return { family: entry.family, font, advance, ink, lsbShift, shift: [advance / 2 - cx, cy - fonts().center.y] };
}

/**
 * Cuánto se aparta el centro de la tinta del centro de la caja de la letra, en puntos, a `size` y con
 * la pantalla de `scale` (+ derecha, + abajo). `shift`: la corrección aplicada (unidades de la fuente),
 * que la app redondea al píxel como `iconCentering`. El sobrante del redondeo de la caja al píxel queda
 * abajo: la caja crece hacia abajo desde la línea base.
 */
function offsetAt(name, size, shift = [0, 0], scale = 3) {
  const m = measure(name);
  const unit = size / m.font.upm;
  const width = Math.ceil(m.advance * unit * scale) / scale;
  const height = Math.ceil((m.font.ascender - m.font.descender) * unit * scale) / scale;
  const baseline = m.font.ascender * unit;
  const [x, y] = shift.map((v) => Math.round(v * unit * scale) / scale);
  return {
    dx: ((m.ink.xMin + m.ink.xMax) / 2) * unit + x - width / 2,
    dy: baseline - ((m.ink.yMin + m.ink.yMax) / 2) * unit + y - height / 2,
  };
}

/** Las pantallas de iPhone: @2x y @3x. */
const SCALES = [2, 3];
/** Desde cuánto se ve corrido un ícono: medio punto. */
const VISIBLE = 0.5;

/**
 * La corrección que guarda la tabla, en unidades enteras de la fuente (+ derecha, + abajo). Cada
 * eje se corrige solo si sin corregir el dibujo queda a medio punto o más del centro de su caja en
 * algún tamaño del sistema (`IconSize`), en @2x o @3x; lo demás no se mueve.
 */
function correction(name) {
  const sizes = Object.values(iconSizes());
  const exact = measure(name).shift.map((v) => Math.round(v) + 0);
  return ['dx', 'dy'].map((axis, i) => (sizes.some((size) => SCALES.some((scale) => Math.abs(offsetAt(name, size, [0, 0], scale)[axis]) >= VISIBLE)) ? exact[i] : 0));
}

// ─── Qué íconos dibuja la app ─────────────────────────────────────────────────────
// Un nombre de Ionicons o de PatioGiros cuenta si está escrito donde va un ícono: en
// `icon`, `iconOn`, `selectedIcon`… (propiedad, atributo, variable o función con «icon» o
// «glyph» en su nombre), en `name` de un ícono, o con guion en cualquier lado
// («checkmark-circle-outline» solo puede ser un ícono).
const ICON_WORD = /icon|glyph/i;
const ICON_TAG = /^(Ionicons|PatioGiros|GirosFont|PlaceIcon|GlassIcon|BusinessCategoryIcon)$/;

function sourceFiles() {
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') && rel !== TABLE) files.push(rel);
    }
  };
  for (const dir of ['app', 'components', 'lib']) walk(dir);
  return files;
}

function parse(ts, rel) {
  return ts.createSourceFile(rel, fs.readFileSync(path.join(ROOT, rel), 'utf8'), ts.ScriptTarget.Latest, true, rel.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
}

/** Cada ícono que dibuja la app → dónde aparece (`archivo:línea`). */
function iconNames(ts) {
  const used = new Map();
  for (const rel of sourceFiles()) {
    const sf = parse(ts, rel);
    (function walk(node, inside) {
      let here = inside;
      const name = (n) => (n && (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isPrivateIdentifier(n)) ? n.text : '');
      if (ts.isJsxAttribute(node)) {
        const attr = node.name.getText(sf);
        const tag = node.parent.parent.tagName.getText(sf);
        here = here || ICON_WORD.test(attr) || (attr === 'name' && ICON_TAG.test(tag));
      } else if (ts.isPropertyAssignment(node) || ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node)) {
        here = here || ICON_WORD.test(name(node.name));
      } else if (ts.isCallExpression(node)) {
        const callee = ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : name(node.expression);
        here = here || ICON_WORD.test(callee);
      } else if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && isIcon(node.text) && (inside || node.text.includes('-'))) {
        const at = `${rel}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`;
        if (!used.has(node.text)) used.set(node.text, []);
        used.get(node.text).push(at);
      }
      ts.forEachChild(node, (child) => walk(child, here));
    })(sf, false);
  }
  return used;
}

/** El tamaño escrito de un ícono: un número o un `IconSize` de lib/theme. */
function iconSizes() {
  const theme = fs.readFileSync(path.join(ROOT, 'lib/theme.tsx'), 'utf8');
  const line = /export const IconSize = \{([^}]*)\}/.exec(theme);
  return Object.fromEntries([...(line ? line[1] : '').matchAll(/(\w+): ([\d.]+)/g)].map((m) => [m[1], Number(m[2])]));
}

/**
 * Cada `<Ionicons>` o `<GirosFont>` de `files`: sus nombres escritos, su tamaño si se sabe y si pasa
 * por `iconCentering` con su mismo nombre y su mismo tamaño (`centered`).
 */
function iconElements(ts, files = sourceFiles()) {
  const sizes = iconSizes();
  const out = [];
  for (const rel of files) {
    const sf = parse(ts, rel);
    // Lo escrito, sin llaves ni «as …» y con comillas sencillas: «"x"», «{'x'}» y «{x as Name}» son lo mismo.
    const written = (n) => {
      while (n && (ts.isJsxExpression(n) || ts.isAsExpression(n) || ts.isParenthesizedExpression(n) || ts.isNonNullExpression(n))) n = n.expression;
      return n ? n.getText(sf).replace(/"/g, "'") : '';
    };
    const centers = (style, name, size) => {
      let found = false;
      (function look(n) {
        if (ts.isCallExpression(n) && n.expression.getText(sf) === 'iconCentering' && n.arguments.length === 2) {
          found = found || (written(n.arguments[0]) === written(name) && written(n.arguments[1]) === (written(size) || '12'));
        }
        ts.forEachChild(n, look);
      })(style);
      return found;
    };
    (function walk(node) {
      if ((ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && /^(Ionicons|GirosFont)$/.test(node.tagName.getText(sf))) {
        const attrs = {};
        for (const a of node.attributes.properties) if (ts.isJsxAttribute(a) && a.initializer) attrs[a.name.getText(sf)] = a.initializer;
        const names = [];
        if (attrs.name) (function collect(n) { if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && isIcon(n.text)) names.push(n.text); ts.forEachChild(n, collect); })(attrs.name);
        const sizeText = written(attrs.size);
        const size = /^[\d.]+$/.test(sizeText) ? Number(sizeText) : /^IconSize\.(\w+)$/.test(sizeText) ? sizes[sizeText.slice(9)] ?? null : null;
        out.push({
          at: `${rel}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`,
          rel,
          tag: node.tagName.getText(sf),
          names,
          size,
          dynamic: !!attrs.name && !ts.isStringLiteral(attrs.name),
          centered: !!attrs.style && centers(attrs.style, attrs.name, attrs.size),
        });
      }
      ts.forEachChild(node, walk);
    })(sf);
  }
  return out;
}

/** La tabla escrita en lib/icon-optics.ts. */
function readTable() {
  const text = fs.readFileSync(path.join(ROOT, TABLE), 'utf8');
  return Object.fromEntries([...text.matchAll(/^ {2}'([a-z0-9-]+)': \[(-?\d+), (-?\d+)\],$/gm)].map((m) => [m[1], [Number(m[2]), Number(m[3])]]));
}

module.exports = { ROOT, TABLE, SCALES, VISIBLE, measure, correction, offsetAt, isIcon, iconNames, iconElements, iconSizes, readTable, sourceFiles };
