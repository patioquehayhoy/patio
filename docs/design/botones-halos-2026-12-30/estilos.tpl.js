// Botón naranja y halo, copiados de sitios de frontera (30 dic 2026), sobre la pantalla real.
// __V__: HOY (como está), A (relieve de Raycast + halo de Raycast Pro), B (plano de Linear + ambiente de
// Reflect), C (luz interior de Reflect + resplandor alrededor del botón, de Raycast). En claro, sin halo.
(() => {
  const V = '__V__';
  const dark = getComputedStyle(document.body).backgroundColor !== 'rgb(248, 248, 245)' && !document.documentElement.innerHTML.includes('rgb(248, 248, 245)') ? true : matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = [...document.querySelectorAll('div')].slice(0, 40).some((d) => getComputedStyle(d).backgroundColor === 'rgb(10, 11, 13)');
  const accent = [...document.querySelectorAll('div,button')].filter((d) => ['rgb(255, 106, 61)', 'rgb(242, 97, 47)'].includes(getComputedStyle(d).backgroundColor) && d.getBoundingClientRect().height >= 32);
  const A = isDark ? '255,106,61' : '242,97,47';
  for (const b of accent) {
    if (V === 'A') b.style.boxShadow = isDark
      ? `0 0 0 2px rgba(0,0,0,.5), 0 0 14px rgba(${A},.19), inset 0 -1px .4px rgba(0,0,0,.2), inset 0 1px .4px rgba(255,255,255,.35)`
      : 'inset 0 -1px .4px rgba(0,0,0,.2), inset 0 1px .4px rgba(255,255,255,.35)';
    if (V === 'B') b.style.transform = 'scale(1)';
    if (V === 'C') b.style.boxShadow = isDark
      ? `inset 0 0 12px rgba(255,255,255,.28), 0 0 16px rgba(${A},.14), 0 0 48px 6px rgba(${A},.12)`
      : 'inset 0 0 12px rgba(255,255,255,.28)';
  }
  if (isDark && V !== 'HOY') {
    const halo = document.createElement('div');
    halo.id = 'patio-halo';
    const r = accent[0]?.getBoundingClientRect();
    const bg = V === 'A' ? `radial-gradient(60% 40% at 30% 18%, rgba(${A},.25), rgba(${A},0) 75%)`
      : V === 'B' ? `radial-gradient(37.74% 81.78% at 50% 0%, rgba(${A},.10), rgba(${A},0))`
      : r ? `radial-gradient(180px 90px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px, rgba(${A},.10), rgba(${A},0))` : 'none';
    halo.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:9999;mix-blend-mode:screen;background:${bg};${V === 'A' ? 'filter:blur(40px);' : ''}`;
    document.body.appendChild(halo);
  }
  return `ok ${V} ${isDark ? 'oscuro' : 'claro'} botones=${accent.length}`;
})();
