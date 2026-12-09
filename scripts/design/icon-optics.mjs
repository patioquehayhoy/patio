// Escribe lib/icon-optics.ts: cuánto mover cada ícono que dibuja Patio para que su dibujo
// quede en el centro de su caja (7 dic 2026). Lee las fuentes (Ionicons y PatioGiros) y el
// código (qué íconos se usan) con scripts/design/glyph-geometry.cjs.
//   node scripts/design/icon-optics.mjs           escribe la tabla y muestra los desfases
//   node scripts/design/icon-optics.mjs --check   solo dice si la tabla está al día
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const geometry = require('./glyph-geometry.cjs');

const names = [...geometry.iconNames(ts).keys()].sort();
const rows = names.map((name) => ({ name, shift: geometry.correction(name) }));
const table = rows.map(({ name, shift }) => `  '${name}': [${shift[0]}, ${shift[1]}],`).join('\n');

const text = `// Generado por scripts/design/icon-optics.mjs (node scripts/design/icon-optics.mjs): no se edita a mano.
//
// Cuánto mover cada ícono que dibuja Patio para que el centro de su dibujo caiga en el centro de
// su caja (7 dic 2026). React Native centra un ícono por su caja de letra, y el dibujo de algunos
// va corrido dentro de ella: los giros de PatioGiros, a 22 pt hasta 3 pt a la izquierda (la fuente
// trae lsb 0 y iOS empieza cada dibujo en la orilla de su caja) y la olla, 1 pt abajo; de Ionicons,
// unos pocos, medio punto. Medido de las fuentes; lo cuida scripts/tests/interface-system.test.cjs.
import { PixelRatio, type TextStyle } from 'react-native';

/** Unidades por em de Ionicons y de PatioGiros. */
export const ICON_EM = 512;

/**
 * [a la derecha, hacia abajo], en unidades de la fuente: lo que hay que mover el dibujo para que su
 * centro caiga en el centro de su em. Solo en el eje donde sin moverlo se ve corrido (medio punto o
 * más en algún tamaño de \`IconSize\`, en @2x o @3x); en los demás, 0.
 */
export const ICON_OPTICS: Readonly<Record<string, readonly [number, number]>> = {
${table}
};

const styles = new Map<string, TextStyle | undefined>();

/**
 * El estilo que centra el dibujo de \`name\` a \`size\`: un \`transform\`, así no mueve nada
 * alrededor. Mueve píxeles enteros (una letra movida una fracción de píxel se ve borrosa).
 */
export function iconCentering(name: string, size: number): TextStyle | undefined {
  const key = \`\${name} \${size}\`;
  if (!styles.has(key)) {
    const [x, y] = (ICON_OPTICS[name] ?? [0, 0]).map((v) => PixelRatio.roundToNearestPixel((v * size) / ICON_EM));
    styles.set(key, x || y ? { transform: [{ translateX: x }, { translateY: y }] } : undefined);
  }
  return styles.get(key);
}
`;

const file = path.join(geometry.ROOT, geometry.TABLE);
if (process.argv.includes('--check')) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (current !== text) {
    console.error(`${geometry.TABLE} no está al día: corre node scripts/design/icon-optics.mjs`);
    process.exit(1);
  }
  console.log(`${geometry.TABLE} al día (${rows.length} íconos)`);
} else {
  fs.writeFileSync(file, text);
  // Desfase a 22 pt (el recuadro de 44) en la caja de iOS, antes y después; + derecha, + abajo.
  const fmt = (o) => `${o.dx >= 0 ? '+' : ''}${o.dx.toFixed(2)} ${o.dy >= 0 ? '+' : ''}${o.dy.toFixed(2)}`;
  const report = rows.map((row) => ({ ...row, before: geometry.offsetAt(row.name, 22), after: geometry.offsetAt(row.name, 22, row.shift) }));
  report.sort((a, b) => Math.hypot(b.before.dx, b.before.dy) - Math.hypot(a.before.dx, a.before.dy));
  console.log(`${geometry.TABLE}: ${rows.length} íconos, ${rows.filter((r) => r.shift[0] || r.shift[1]).length} con corrección`);
  console.log('a 22 pt, en puntos (+ derecha, + abajo)   antes          después');
  for (const r of report.filter((x) => Math.hypot(x.before.dx, x.before.dy) >= 0.25)) console.log(`  ${r.name.padEnd(36)} ${fmt(r.before).padEnd(14)} ${fmt(r.after)}`);
}
