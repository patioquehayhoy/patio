// Tinta sobre fondo claro → PNG transparente del color pedido, recortado a lo dibujado.
// Uso: node mask.cjs in.png out.png "#RRGGBB" [engrosar_px]
const fs = require('fs');
const { PNG } = require('/Users/parco/Patio/node_modules/pngjs');
const [,, input, output, hex, growArg] = process.argv;
const grow = Number(growArg || 0);
const src = PNG.sync.read(fs.readFileSync(input));
const { width: W, height: H, data } = src;
const lum = (i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
const bg = lum(0);
let ink = 255;
for (let i = 0; i < data.length; i += 4) ink = Math.min(ink, lum(i));
let alpha = new Float32Array(W * H);
for (let p = 0; p < W * H; p++) alpha[p] = Math.max(0, Math.min(1, (bg - lum(p * 4)) / (bg - ink)));
if (grow > 0) {
  // Más peso: cada punto toma lo más oscuro de un círculo de radio `grow` (con orilla suave).
  const out = new Float32Array(W * H);
  const r = Math.ceil(grow + 1);
  const kernel = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.hypot(dx, dy);
    const w = Math.max(0, Math.min(1, grow + 0.5 - d));
    if (w > 0) kernel.push([dx, dy, w]);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let m = 0;
    for (const [dx, dy, w] of kernel) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const a = alpha[yy * W + xx] * w;
      if (a > m) { m = a; if (m >= 1) break; }
    }
    out[y * W + x] = m;
  }
  alpha = out;
}
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (alpha[y * W + x] > 0.02) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
const pad = 2;
x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
const w = x1 - x0 + 1, h = y1 - y0 + 1;
const dst = new PNG({ width: w, height: h });
const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const o = (y * w + x) * 4;
  dst.data[o] = r; dst.data[o + 1] = g; dst.data[o + 2] = b;
  dst.data[o + 3] = Math.round(alpha[(y + y0) * W + (x + x0)] * 255);
}
fs.writeFileSync(output, PNG.sync.write(dst));
console.log(output, w, 'x', h);
