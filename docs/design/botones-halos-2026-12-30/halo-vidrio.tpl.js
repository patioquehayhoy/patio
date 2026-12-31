// Halo que sale de una esquina y se mueve despacio, con las tarjetas en vidrio para que se vea a través (30 dic 2026).
// __X__ / __Y__: dónde está la luz en ese cuadro (en %). Solo oscuro.
(() => {
  const all = [...document.querySelectorAll('div')];
  const isDark = all.slice(0, 60).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  if (!isDark) return 'claro: sin halo';
  const A = '255,106,61';
  const halo = `radial-gradient(70% 45% at __X__% __Y__%, rgba(${A},.42), rgba(${A},0) 72%), radial-gradient(60% 40% at calc(100% - __X__%) 100%, rgba(${A},.14), rgba(${A},0) 70%)`;
  for (const d of all) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = halo; }
  let n = 0;
  for (const d of all) {
    const c = getComputedStyle(d).backgroundColor, r = d.getBoundingClientRect();
    if (r.width < 300 || r.height < 60) continue;
    // Las cajas (superficie #1B1C20) y la de Fundadores, en vidrio: 55 % y desenfoque de 30.
    if (c === 'rgb(27, 28, 32)') { d.style.backgroundColor = 'rgba(27,28,32,.55)'; d.style.backdropFilter = 'blur(30px) saturate(1.4)'; d.style.boxShadow = 'inset 0 0 0 1px rgba(255,255,255,.12)'; n++; }
    else if (/^rgb\((5\d|6\d), (2\d|3\d), (2\d|3\d)\)$/.test(c)) { d.style.backgroundColor = c.replace('rgb', 'rgba').replace(')', ', .55)'); d.style.backdropFilter = 'blur(30px) saturate(1.4)'; d.style.boxShadow = 'inset 0 0 0 1px rgba(255,255,255,.12)'; n++; }
  }
  return `ok vidrio=${n}`;
})();
