// Todos los botones como Higgsfield (higgsfield.ai, estilo computado, 30 dic 2026), con lo de Patio, y el halo solo en el fondo.
// Naranja: luz que sube desde abajo + labio de 3 del mismo tono; sombra más sutil que la de ellos (pedido de Parco).
// Gris: su segundo botón («Precios»): luz fina adentro arriba + filo de 1.
(() => {
  const all = [...document.querySelectorAll('div,button,a')];
  const isDark = all.slice(0, 60).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  const base = isDark ? '255,106,61' : '242,97,47';
  const vivo = isDark ? '255,146,74' : '250,132,58';
  const labio = isDark ? '158,66,38' : '150,60,29';
  const bgOf = (d) => getComputedStyle(d).backgroundColor;
  let n = 0, g = 0;
  for (const b of all) {
    const r = b.getBoundingClientRect(); if (r.height < 28 || r.height > 60 || r.width < 64) continue; // ni interruptores ni recuadros de ícono
    const c = bgOf(b);
    if (c === 'rgb(255, 106, 61)' || c === 'rgb(242, 97, 47)') {
      b.style.backgroundImage = `linear-gradient(rgba(${vivo},0) 0%, rgb(${vivo}) 100%)`;
      b.style.boxShadow = `rgb(${labio}) 0px -3px 0px 0px inset, rgba(0,0,0,${isDark ? .22 : .12}) 0px 2px 2px 0px, rgba(0,0,0,${isDark ? .12 : .06}) 0px 10px 12px 0px`;
      for (const t of b.querySelectorAll('div')) if (t.innerText && !t.querySelector('div')) t.style.transform = 'translateY(-1.5px)';
      n++;
    } else if (c === 'rgba(118, 118, 128, 0.12)' || c === 'rgba(118, 118, 128, 0.24)') {
      // Solo lo que se toca: tiene texto corto o un ícono, y no es una fila larga.
      if ((r.width > 380 && r.height > 52) || Math.abs(r.width - r.height) < 4) continue;
      b.style.boxShadow = isDark
        ? 'rgba(255,255,255,.06) 0px 2px 3px 0px inset, rgba(255,255,255,.10) 0px 0px 0px 1px inset'
        : 'rgba(255,255,255,.7) 0px 1px 0px 0px inset, rgba(0,0,0,.06) 0px 0px 0px 1px inset, rgba(0,0,0,.05) 0px -2px 0px 0px inset';
      g++;
    }
  }
  if (isDark) {
    const halo = `radial-gradient(120% 55% at 50% 0%, rgba(${base},.26), rgba(${base},0) 70%)`;
    for (const d of all) { const r = d.getBoundingClientRect(); if (bgOf(d) === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = halo; }
  }
  return `ok ${isDark ? 'oscuro' : 'claro'} naranja=${n} gris=${g}`;
})();
