// Su colección en el perfil de otra persona (Parco, 30 dic 2026: «entrar al perfil de tu amigo y ver que lleva más
// cafeterías y platillos probados, sin que sean fake»). Corre sobre la pantalla real (/foodie/demo-dev1-1) con
// PATIO_JS: cambia los números, y A, B o C agregan la pieza. Nada de esto vive en la app.
// __V__: A (en el renglón del nombre), B (franja arriba), C (pestaña «Probados»). __L__: tipico o largo.
(() => {
  const V = '__V__';
  const LONG = '__L__' === 'largo';
  const N = LONG
    ? { resenas: '1,204', seguidores: '12,480', seguidos: '1,032', lugares: '1,180', platillos: '3,480', comun: '1,032' }
    : { resenas: '48', seguidores: '312', seguidos: '180', lugares: '37', platillos: '112', comun: '8' };
  const all = [...document.querySelectorAll('div,button,section')];
  const text = (el) => (el.textContent || '').replace(/\u00a0/g, ' ');
  const leaf = (t) => all.find((d) => d.childElementCount === 0 && text(d) === t);
  const dark = getComputedStyle(leaf('reseñas')).color.startsWith('rgb(248');
  const C = dark
    ? { text: '#F8F8F5', sec: 'rgba(248,248,245,0.7)', surface: '#1B1C20', line: 'rgba(255,255,255,0.12)' }
    : { text: '#111214', sec: '#4A4A47', surface: '#FFFFFF', line: 'rgba(0,0,0,0.12)' };
  const REG = 'NeueMontreal-Regular', SEMI = 'NeueMontreal-Semibold';
  const el = (css, content = '') => { const d = document.createElement('div'); d.style.cssText = css; d.innerHTML = content; return d; };
  const t = (size, line, family, color, s, extra = '') => `<div style="font-family:${family};font-size:${size}px;line-height:${line}px;color:${color};${extra}">${s}</div>`;

  // Los números de siempre, con el caso de esta lámina.
  const stats = leaf('reseñas').parentElement.parentElement;
  [...stats.children].forEach((b, i) => { b.children[0].textContent = [N.resenas, N.seguidores, N.seguidos][i]; });
  const who = stats.parentElement;
  const head = leaf('Siguiendo').parentElement.parentElement;
  const scroll = head.parentElement;

  if (V === 'A') {
    // A · En el renglón de su nombre, como la categoría en Instagram: 13/18 en el gris.
    const sub = el('margin-top:2px;margin-bottom:6px', t(13, 18, REG, C.sec, `Probó ${N.lugares} lugares y ${N.platillos}&nbsp;platillos`));
    who.insertBefore(sub, stats);
  }

  if (V === 'B') {
    // B · Una franja arriba, con los dos números grandes (Montreal 32/39) y lo que tienen en común, como Facebook.
    const num = (n, w) => `<div style="flex:1;min-width:0">${t(32, 39, REG, C.text, n, 'white-space:nowrap')}${t(13, 18, REG, C.sec, w)}</div>`;
    const band = el(`margin:12px 16px 0;padding:12px;border:1px solid ${C.line};border-radius:18px;background:${C.surface}`,
      `${t(13, 18, SEMI, C.sec, 'Su colección')}<div style="display:flex;gap:12px;margin-top:4px">${num(N.lugares, 'lugares')}${num(N.platillos, 'platillos')}</div>`
      + t(13, 18, REG, C.sec, `${N.comun} lugares en&nbsp;común`, 'margin-top:8px'));
    scroll.insertBefore(band, head.nextSibling);
  }

  if (V === 'C') {
    // C · Una cuarta pestaña, «Probados», con su colección: los números y, por giro, cada lugar con sus platillos.
    const star = all.find((d) => d.childElementCount === 0 && text(d) === String.fromCodePoint(0xf595));
    // La fila de pestañas: el primer ancestro con tres o más hijos (cada pestaña, su ícono).
    let tab = star; while (tab.parentElement && tab.parentElement.childElementCount < 3) tab = tab.parentElement;
    const row = tab.parentElement;
    const list = [...row.children].filter((c) => text(c) === String.fromCodePoint(0xf3bf)).pop();
    const mine = list.cloneNode(true);
    const glyph = [...mine.querySelectorAll('div')].find((d) => d.childElementCount === 0 && d.textContent);
    glyph.textContent = String.fromCodePoint(0xf21e);
    glyph.style.color = C.text;
    row.insertBefore(mine, list.nextSibling);
    star.textContent = String.fromCodePoint(0xf599);
    star.style.color = C.sec;
    const bar = [...row.parentElement.querySelectorAll('div')].find((d) => getComputedStyle(d).position === 'absolute' && d.getBoundingClientRect().height === 2);
    const box = row.getBoundingClientRect(), r = mine.getBoundingClientRect();
    const width = r.width * 0.5;
    if (bar) { bar.style.width = width + 'px'; bar.style.left = (r.left - box.left + (r.width - width) / 2) + 'px'; bar.style.transform = 'none'; }
    const tabsBlock = row.parentElement.parentElement === scroll ? row.parentElement : row;
    let next = tabsBlock.nextSibling;
    while (next) { const n = next.nextSibling; if (next.style) next.style.display = 'none'; next = n; }
    const photos = [...document.images].map((i) => i.src).filter((s) => s.startsWith('http'));
    const pic = (k) => photos[k % Math.max(1, photos.length)] || '';
    const place = (name, line, k) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 16px">
      <div style="width:44px;height:44px;border-radius:11px;flex:none;background:${C.line} center/cover url('${pic(k)}')"></div>
      <div style="flex:1;min-width:0">${t(15, 20, SEMI, C.text, name)}${t(13, 18, REG, C.sec, line)}</div></div>`;
    const group = (label, count) => `<div style="display:flex;justify-content:space-between;padding:24px 28px 8px">${t(13, 18, SEMI, C.sec, label)}${t(13, 18, REG, C.sec, count)}</div>`;
    const num = (n, w) => `<div style="flex:1;min-width:0">${t(32, 39, REG, C.text, n, 'white-space:nowrap')}${t(13, 18, REG, C.sec, w)}</div>`;
    const caf = LONG
      ? [['Cafetería y Panadería Jardines del Pedregal de San Ángel', '12 platillos · Jardines del Pedregal'], ['Café Patio de Siempre', '3 platillos · Roma Norte']]
      : [['Café Patio de Siempre', '3 platillos · Roma Norte'], ['Cafetería Dev doce', '2 platillos · Condesa']];
    scroll.appendChild(el('padding-top:12px',
      `<div style="display:flex;gap:12px;padding:12px 16px 0">${num(N.lugares, 'lugares')}${num(N.platillos, 'platillos')}</div>`
      + group('Cafeterías', LONG ? '412' : '12') + caf.map(([a, b], k) => place(a, b, k)).join('')
      + group('Fonditas', LONG ? '386' : '9') + place('Fondita Dev', '5 platillos · Narvarte', 2)));
  }
  return `ok ${V} ${LONG ? 'largo' : 'tipico'} ${dark ? 'oscuro' : 'claro'}`;
})();
