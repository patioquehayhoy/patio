// Halo sin orilla (30 dic 2026). Como lo hacen los estudios:
// 1) degradado «con curva» (easing gradients, Andreas Larsen): 16 pasos que bajan en S, sin el corte de un degradado de 2 colores;
// 2) varias manchas suaves que se mezclan (mesh, como Stripe) en vez de una sola luz con pico;
// 3) grano fino encima (dither) para que el oscuro no haga escalones.
// __MODO__: ARRIBA (una luz arriba) o ABAJO (líquido abajo). __TX__: inclinación del teléfono, -1 a 1.
(() => {
  const all = [...document.querySelectorAll('div')];
  const isDark = all.slice(0, 60).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  if (!isDark) return 'claro: sin halo';
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const blob = (w, h, x, y, rgb, peak) => {
    const st = []; for (let i = 0; i <= 16; i++) { const t = i / 16; st.push(`rgba(${rgb},${(peak * (1 - ease(t))).toFixed(4)}) ${(t * 100).toFixed(1)}%`); }
    return `radial-gradient(${w}% ${h}% at ${x}% ${y}%, ${st.join(', ')})`;
  };
  const tx = __TX__;
  const layers = '__MODO__' === 'ARRIBA'
    ? [blob(110, 60, 30, -5, '255,106,61', .20), blob(80, 45, 75, 5, '255,140,80', .10)]
    : [blob(90, 45, 25 + tx * 18, 105, '255,106,61', .22), blob(80, 40, 70 + tx * 22, 110, '255,150,90', .14), blob(70, 35, 50 - tx * 14, 100, '214,60,60', .10)];
  const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
  for (const d of all) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = [grain, ...layers].join(', '); }
  let n = 0;
  for (const d of all) {
    const c = getComputedStyle(d).backgroundColor, r = d.getBoundingClientRect();
    if (r.width < 300 || r.height < 60) continue;
    if (c === 'rgb(27, 28, 32)') { d.style.backgroundColor = 'rgba(27,28,32,.55)'; d.style.backdropFilter = 'blur(30px) saturate(1.4)'; d.style.boxShadow = 'inset 0 0 0 1px rgba(255,255,255,.12)'; n++; }
  }
  return `ok ${'__MODO__'} ${tx} vidrio=${n}`;
})();
