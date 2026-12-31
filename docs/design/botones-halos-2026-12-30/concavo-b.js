// Botón cóncavo (como un plato: sombra adentro arriba, luz en la orilla de abajo) y halo solo en el fondo (30 dic 2026).
(() => {
  const divs = [...document.querySelectorAll('div')];
  const isDark = divs.slice(0, 40).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  const A = isDark ? '255,106,61' : '242,97,47';
  const accent = [...document.querySelectorAll('div,button')].filter((d) => ['rgb(255, 106, 61)', 'rgb(242, 97, 47)'].includes(getComputedStyle(d).backgroundColor) && d.getBoundingClientRect().height >= 32);
  // Sombra del color del botón (Comeau: el mismo tono, más oscuro; nunca negro sobre naranja), una sola luz arriba.
  const deep = isDark ? 'hsla(14,85%,30%,.70)' : 'hsla(14,85%,30%,.55)';
  const lit = isDark ? 'hsla(22,100%,80%,.75)' : 'hsla(22,100%,82%,.85)';
  for (const b of accent) {
    b.style.boxShadow = `inset 0 2px 5px ${deep}, inset 0 -1px 0 ${lit}`;
    b.style.backgroundImage = `radial-gradient(70% 90% at 50% 115%, hsla(22,100%,72%,.55), hsla(22,100%,72%,0) 70%)`;
  }
  if (isDark) {
    const halo = `radial-gradient(120% 55% at 50% 0%, rgba(${A},.26), rgba(${A},0) 70%)`;
    for (const d of divs) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = halo; }
    document.body.style.backgroundImage = halo;
  }
  return `ok ${isDark ? 'oscuro' : 'claro'} botones=${accent.length}`;
})();
