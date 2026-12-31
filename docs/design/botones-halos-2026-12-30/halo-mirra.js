// El halo de Mirra (mirra.co/evan, estilo computado, 30 dic 2026) con el naranja de Patio.
// Su truco: el punto más fuerte de la luz queda FUERA de lo que se ve (at 50% 118%, o -7 % arriba), así nunca se ve el pico,
// solo la luz que entra; y baja en 4 pasos (.62 → .34 → .10 → 0 en 0/34/62/82 %). Las cajas en vidrio llevan su luz de abajo:
// inset -1 -1 .7 -1 blanco 35 % e inset 0 -4 25 -10 blanco 40 %.
(() => {
  const all = [...document.querySelectorAll('div')];
  const isDark = all.slice(0, 60).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  if (!isDark) return 'claro: sin halo';
  const bg = 'radial-gradient(120% 60% at 50% 112%, rgba(255,106,61,.50) 0%, rgba(232,72,40,.26) 34%, rgba(232,72,40,.08) 62%, rgba(232,72,40,0) 82%), radial-gradient(90% 40% at 15% -12%, rgba(255,140,80,.22) 0%, rgba(255,140,80,.10) 40%, rgba(255,140,80,0) 80%)';
  for (const d of all) { const r = d.getBoundingClientRect(); if (getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)' && r.height > 500 && r.top < 60) d.style.backgroundImage = bg; }
  let n = 0;
  for (const d of all) {
    const c = getComputedStyle(d).backgroundColor, r = d.getBoundingClientRect();
    if (r.width < 300 || r.height < 60) continue;
    if (c === 'rgb(27, 28, 32)') {
      d.style.backgroundColor = 'rgba(27,28,32,.50)'; d.style.backdropFilter = 'blur(28px) saturate(1.4)';
      d.style.boxShadow = 'rgba(255,255,255,.35) -1px -1px .7px -1px inset, rgba(255,255,255,.10) 0px -4px 25px -10px inset, rgba(255,255,255,.10) 0 0 0 1px inset'; n++;
    }
  }
  // El botón naranja, con la luz de Mirra por dentro: nace abajo, afuera del botón.
  for (const b of document.querySelectorAll('div,button')) {
    const c = getComputedStyle(b).backgroundColor, r = b.getBoundingClientRect();
    if ((c === 'rgb(255, 106, 61)') && r.height >= 32 && r.width > 64) {
      b.style.backgroundImage = 'radial-gradient(120% 90% at 50% 118%, rgba(255,190,120,.62) 0%, rgba(255,150,90,.34) 34%, rgba(255,150,90,.10) 62%, rgba(255,150,90,0) 82%)';
      b.style.boxShadow = 'rgba(255,255,255,.5) -1px -1px 1px -1px inset, rgba(255,255,255,.4) 0px -4px 25px -10px inset';
    }
  }
  return `ok mirra vidrio=${n}`;
})();
