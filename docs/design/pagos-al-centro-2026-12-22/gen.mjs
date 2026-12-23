// Still (22 dic 2026): el renglón de datos de la ficha y su centro. Copia de app/patio/[id].tsx
// (`facts*`) y de lib/facts-row.ts; la letra de desarrollo (Neue Montreal) y Ionicons. Las medidas
// se toman en la página, como la copia invisible de la app.
// Uso: node docs/design/pagos-al-centro-2026-12-22/gen.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../../../', import.meta.url).pathname;
const HERE = new URL('./', import.meta.url).pathname;
const GLYPHS = JSON.parse(readFileSync(ROOT + 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json', 'utf8'));
const glyph = (name) => String.fromCodePoint(GLYPHS[name]);
const D = { bg: '#0A0B0D', surface: '#1B1C20', text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', mute: 'rgba(248,248,245,0.5)', accent: '#FF6A3D', line: 'rgba(255,255,255,0.12)' };

const CASES = [
  { name: 'Solo efectivo', why: 'con el año', hours: '13:00 – 23:00', pay: 'Solo efectivo', account: false, year: 'Abrió en 2004' },
  { name: 'Solo efectivo', why: 'sin el año', hours: '13:00 – 23:00', pay: 'Solo efectivo', account: false, year: null },
  { name: 'Transferencia ⌄', why: 'con su cuenta', hours: '13:00 – 23:00', pay: 'Transferencia', account: true, year: 'Abrió en 2014' },
  { name: 'Lo más largo', why: 'tarjeta, cuenta y año', hours: '10:30 – 23:30', pay: 'Tarjeta y transferencia', account: true, year: 'Abrió en 2014' },
];

const css = `
@font-face{font-family:N;src:url("file://${ROOT}assets/fonts/prueba/NeueMontreal-Regular.otf")}
@font-face{font-family:NS;src:url("file://${ROOT}assets/fonts/prueba/NeueMontreal-Semibold.otf")}
@font-face{font-family:Ion;src:url("file://${ROOT}node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf")}
*{box-sizing:border-box;margin:0}
body{background:#F2F2EF;font-family:N;color:#111214;padding:40px;display:inline-block}
.top{font:600 26px/32px NS;color:#111214}.topsub{font:400 15px/20px N;color:#55554F;margin:6px 0 28px;max-width:860px}
.grid{display:grid;grid-template-columns:200px 393px 393px;gap:20px 24px;align-items:start}
.colcap{font:600 17px/22px NS}.colsub{font:400 13px/18px N;color:#55554F;margin-top:4px}
.rowcap{font:600 15px/20px NS;padding-top:28px}.rowcap span{display:block;font:400 13px/18px N;color:#55554F}
.cell{position:relative;width:393px;height:150px;border-radius:28px;overflow:hidden;background:${D.bg}}
.note{font:400 13px/18px N;color:#55554F;margin-top:8px}.note b{font:600 13px/18px NS;color:#111214}
.ion{font-family:Ion;font-style:normal;line-height:1;display:inline-block}
.row{position:absolute;left:16px;width:361px;top:24px;height:48px}
.item{position:absolute;top:0;height:48px;display:flex;align-items:center;gap:4px;white-space:nowrap;font:400 12px/16px N;color:${D.mute}}
.measure{position:absolute;left:-9999px;top:0;display:flex;align-items:center;gap:4px;white-space:nowrap;font:400 12px/16px N}
.card{position:absolute;left:16px;right:16px;top:88px;height:120px;border-radius:18px;background:${D.surface};box-shadow:inset 0 0 0 1px ${D.line};padding:16px 12px}
.h1{font:400 16px/21px N;color:${D.text}}.h1 b{font-family:N;font-weight:400;color:${D.accent}}.h2{font:400 13px/18px N;color:${D.sec};margin-top:2px}
.guide{position:absolute;top:0;bottom:0;left:196px;width:1px;background:#FF2D78}
.tag{position:absolute;top:6px;left:200px;font:600 11px/14px NS;color:#FF2D78}
`;

const icon = (name, size) => `<i class="ion" style="font-size:${size}px;width:${size}px">${glyph(name)}</i>`;
const hoursHtml = (c) => `${icon('time-outline', 14)}<span>${c.hours}</span>${icon('chevron-down', 12)}`;
const yearHtml = (c) => `${icon('calendar-outline', 14)}<span>${c.year}</span>`;

const cell = (c, mode, id) => `<div><div class="cell" id="${id}" data-mode="${mode}" data-case='${JSON.stringify(c)}'>
<div class="row"></div>
<div class="card"><p class="h1"><b>En vivo:</b> menos lleno que de costumbre</p><p class="h2">Se llena de 14:00 a 15:00</p></div>
<i class="guide"></i><span class="tag">centro</span></div><p class="note" id="${id}-note"></p></div>`;

const script = `<script>
const ROW = 361;
const CENTER_GAP = 8;
// lib/facts-row.ts, tal cual.
function factsLayout({ row, hours, payments, year }) {
  const center = payments > 0 ? payments + CENTER_GAP * 2 : 0;
  if (hours + center + year > row) return { mode: 'stack' };
  let middle = Math.max(row / 3, center);
  let left = (row - middle) / 2;
  let right = left;
  if (left < hours) { right -= hours - left; left = hours; }
  if (right < year) { const fromLeft = Math.min(left - hours, year - right); left -= fromLeft; right += fromLeft; }
  if (right < year) { const fromMiddle = Math.min(middle - center, year - right); middle -= fromMiddle; right += fromMiddle; }
  return { mode: 'row', hours: left, payments: middle, year: row - left - middle };
}
const GLYPH = ${JSON.stringify({ time: glyph('time-outline'), down: glyph('chevron-down'), cal: glyph('calendar-outline') })};
const ic = (g, size) => '<i class="ion" style="font-size:' + size + 'px;width:' + size + 'px">' + g + '</i>';
function measure(html) {
  const el = document.createElement('div'); el.className = 'measure'; el.innerHTML = html; document.body.appendChild(el);
  const w = el.getBoundingClientRect().width; el.remove(); return w;
}
const nice = (x) => Math.abs(x) < 0.75 ? 'en el centro' : Math.round(Math.abs(x)) + ' a la ' + (x < 0 ? 'izquierda' : 'derecha') + ' del centro';
document.fonts.ready.then(() => {
  for (const el of document.querySelectorAll('.cell')) {
    const c = JSON.parse(el.dataset.case);
    const row = el.querySelector('.row');
    const H = ic(GLYPH.time, 14) + '<span>' + c.hours + '</span>' + ic(GLYPH.down, 12);
    const P = '<span class="w">' + c.pay + '</span>' + (c.account ? ic(GLYPH.down, 12) : '');
    const Y = c.year ? ic(GLYPH.cal, 14) + '<span>' + c.year + '</span>' : '';
    // Como la app: ancho natural, hacia arriba y un punto de holgura.
    const nat = (html) => html ? Math.ceil(measure(html)) + 1 : 0;
    const hours = nat(H), payments = nat(P), year = nat(Y);
    const word = measure('<span>' + c.pay + '</span>');
    const chev = c.account ? 16 : 0;
    let wordLeft, html = '';
    if (el.dataset.mode === 'actual') {
      const f = factsLayout({ row: ROW, hours, payments, year });
      if (f.mode !== 'row') throw new Error('stack');
      html += '<div class="item" style="left:0;width:' + f.hours + 'px">' + H + '</div>';
      // Los pagos al centro de su columna, con su flecha, a 8 de los lados.
      const unit = word + chev;
      wordLeft = f.hours + 8 + (f.payments - 16 - unit) / 2;
      html += '<div class="item" style="left:' + wordLeft + 'px">' + P + '</div>';
      if (Y) html += '<div class="item" style="right:0;justify-content:flex-end">' + Y + '</div>';
    } else {
      // La palabra en el centro de la pantalla; la flecha cuelga a su derecha.
      wordLeft = ROW / 2 - word / 2;
      const fits = hours <= wordLeft - CENTER_GAP && year <= ROW - (wordLeft + word + chev) - CENTER_GAP;
      if (!fits) throw new Error('no cabe: ' + c.pay);
      html += '<div class="item" style="left:0">' + H + '</div>';
      html += '<div class="item" style="left:' + wordLeft + 'px">' + P + '</div>';
      if (Y) html += '<div class="item" style="right:0;justify-content:flex-end">' + Y + '</div>';
    }
    row.innerHTML = html;
    const off = (16 + wordLeft + word / 2) - 393 / 2;
    document.getElementById(el.id + '-note').innerHTML = 'La palabra: <b>' + nice(off) + '</b>';
  }
  document.body.dataset.size = Math.ceil(document.body.scrollWidth) + 'x' + Math.ceil(document.body.scrollHeight);
});
</script>`;

const rows = CASES.map((c, i) => `<div class="rowcap">${c.name}<span>${c.why}</span></div>${cell(c, 'actual', `a${i}`)}${cell(c, 'centro', `b${i}`)}`).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="top">Los pagos al centro de la ficha</div>
<div class="topsub">Oscuro y a 393, como tu iPhone. La raya rosa es el centro de la pantalla (no es parte de la app).</div>
<div class="grid"><div></div>
<div><p class="colcap">Como está</p><p class="colsub">Se centra la palabra junto con su flecha.</p></div>
<div><p class="colcap">Propuesta · la palabra al centro exacto</p><p class="colsub">La flecha cuelga a su derecha. Si con letra grande no cabe, cada dato va en su renglón, como&nbsp;hoy.</p></div>
${rows}</div>${script}</body></html>`;
writeFileSync(HERE + 'still.html', html);
console.log('ok');
