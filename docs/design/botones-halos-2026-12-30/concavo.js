// Botón cóncavo (como un plato: sombra adentro arriba, luz en la orilla de abajo) y halo solo en el fondo (30 dic 2026).
(() => {
  const divs = [...document.querySelectorAll('div')];
  const isDark = divs.slice(0, 40).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  const A = isDark ? '255,106,61' : '242,97,47';
  const accent = [...document.querySelectorAll('div,button')].filter((d) => ['rgb(255, 106, 61)', 'rgb(242, 97, 47)'].includes(getComputedStyle(d).backgroundColor) && d.getBoundingClientRect().height >= 32);
  for (const b of accent) {
    b.style.backgroundImage = isDark
      ? 'linear-gradient(180deg, rgba(0,0,0,.22) 0%, rgba(0,0,0,0) 45%, rgba(255,255,255,0) 60%, rgba(255,255,255,.16) 100%)'
      : 'linear-gradient(180deg, rgba(0,0,0,.14) 0%, rgba(0,0,0,0) 45%, rgba(255,255,255,0) 60%, rgba(255,255,255,.18) 100%)';
    b.style.boxShadow = isDark
      ? 'inset 0 3px 6px rgba(0,0,0,.40), inset 0 -1px 0 rgba(255,255,255,.45), 0 1px 0 rgba(255,255,255,.08)'
      : 'inset 0 3px 6px rgba(0,0,0,.25), inset 0 -1px 0 rgba(255,255,255,.55), 0 1px 0 rgba(255,255,255,.9)';
  }
  if (isDark) {
    const halo = `radial-gradient(120% 55% at 50% 0%, rgba(${A},.26), rgba(${A},0) 70%)`;
    for (const d of divs) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = halo; }
    document.body.style.backgroundImage = halo;
  }
  return `ok ${isDark ? 'oscuro' : 'claro'} botones=${accent.length}`;
})();
