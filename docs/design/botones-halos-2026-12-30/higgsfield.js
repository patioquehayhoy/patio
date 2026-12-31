// El botón de Higgsfield (higgsfield.ai, leído del estilo computado, 30 dic 2026) con el naranja y la letra de Patio.
// Higgsfield: fondo #D1FE17 + degradado de transparente arriba a un amarillo más vivo abajo; labio de 3 abajo del mismo
// tono a 62 %; sombra 0 6 4 negro 25 % y 0 32 24 negro 15 %; el texto 1 más arriba (padding 8 arriba, 10 abajo).
(() => {
  const divs = [...document.querySelectorAll('div')];
  const isDark = divs.slice(0, 40).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  const base = isDark ? '255,106,61' : '242,97,47';        // ACCENT oscuro / claro
  const vivo = isDark ? '255,146,74' : '250,132,58';       // el mismo naranja, más amarillo y más claro
  const labio = isDark ? '158,66,38' : '150,60,29';        // base × 0.62, como Higgsfield
  const accent = [...document.querySelectorAll('div,button')].filter((d) => ['rgb(255, 106, 61)', 'rgb(242, 97, 47)'].includes(getComputedStyle(d).backgroundColor) && d.getBoundingClientRect().height >= 32);
  for (const b of accent) {
    b.style.backgroundImage = `linear-gradient(rgba(${vivo},0) 0%, rgb(${vivo}) 100%)`;
    b.style.boxShadow = `rgb(${labio}) 0px -3px 0px 0px inset, rgba(0,0,0,.25) 0px 6px 4px 0px, rgba(0,0,0,.15) 0px 32px 24px 0px`;
    for (const t of b.querySelectorAll('div')) if (t.innerText && !t.querySelector('div')) t.style.transform = 'translateY(-1.5px)'; // el texto, 1.5 arriba: el labio le quita 3 abajo
  }
  if (isDark) {
    const halo = `radial-gradient(120% 55% at 50% 0%, rgba(${base},.26), rgba(${base},0) 70%)`;
    for (const d of divs) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = halo; }
  }
  return `ok ${isDark ? 'oscuro' : 'claro'} botones=${accent.length}`;
})();
