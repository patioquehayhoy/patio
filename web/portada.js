// La portada se mueve con el dedo: cada escena recibe qué tanto va (0 a 1) y se acomoda. Sin librerías.
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const paso = (x, a, b) => { const t = lim((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mezcla = (a, b, t) => a + (b - a) * t;
  const color = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mezcla(v, b[i], t)))})`;
  let W = innerWidth, H = innerHeight, chico = W <= 800, mx = 0, my = 0, sx = 0, sy = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; } }, { passive: true });

  // La fecha de hoy, como en la primera plana.
  const fecha = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City' }).replace(',', '');
  $$('.hoy').forEach((e) => { e.textContent = fecha[0].toUpperCase() + fecha.slice(1); });
  $$('.hoy-corto').forEach((e) => { e.textContent = (fecha[0].toUpperCase() + fecha.slice(1)).replace(/ de \d{4}$/, '').replace(' ', ', '); });

  // Las horas: hebras de luz que se pierden hacia abajo. Al pasar por una, arriba se lee qué dice; al salir, vuelve a la de ahora.
  function grafica(g, datos, desde, cada, lee) {
    const tope = Math.max(...datos, 1), barras = document.createElement('div'), horas = document.createElement('div'), [dice, cuando] = ['span', 'span'].map((t) => document.createElement(t)), linea = document.createElement('p');
    barras.className = 'barras'; horas.className = 'horas'; linea.className = 'dice'; linea.append(dice, cuando); g.append(linea, barras, horas);
    const palos = datos.map((n, k) => {
      const d = document.createElement('div'), i = document.createElement('i'), h = document.createElement('span');
      i.style.height = `${Math.max(5, (n / tope) * 100)}%`; d.append(i); barras.append(d); h.textContent = (desde + k) % cada ? '' : `${desde + k}:00`; horas.append(h); return d;
    });
    let ya = -1, toca = -1;
    const pinta = () => {
      const cual = toca >= 0 ? toca : ya; palos.forEach((d, i) => { d.classList.toggle('ya', i === ya); d.classList.toggle('ve', i === toca); }); barras.classList.toggle('mira', toca >= 0);
      const [a, b] = lee(cual, desde + cual); dice.textContent = a; cuando.textContent = b; linea.classList.toggle('ya', cual === ya && ya >= 0);
    };
    const mira = (e) => { const r = barras.getBoundingClientRect(), i = Math.floor(lim((e.clientX - r.left) / r.width, 0, 0.999) * datos.length); if (i !== toca) { toca = i; pinta(); } };
    barras.addEventListener('pointermove', mira); barras.addEventListener('pointerdown', mira);
    for (const t of ['pointerleave', 'pointercancel']) barras.addEventListener(t, () => { toca = -1; pinta(); });
    pinta(); return (i) => { if (i !== ya) { ya = i; pinta(); } };
  }
  $$('.grafica-chica').forEach((g) => {
    const datos = g.dataset.n.split(',').map(Number), desde = +g.dataset.desde, tope = Math.max(...datos), hora = +new Date().toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Mexico_City' });
    const como = (n) => (n / tope >= 0.75 ? 'Lleno' : n / tope >= 0.4 ? 'Algo lleno' : 'Hay lugar');
    grafica(g, datos, desde, 4, (i, h) => (i < 0 ? ['Qué tan lleno', ''] : [como(datos[i]), `${h}:00`]))(hora >= desde && hora < desde + datos.length ? hora - desde : -1);
  });

  // ── Guía y tapa ──
  const guia = $('.guia'), edicion = $('.edicion'), flor = $('.flor'), titular = $('.titular'), pie = $('.tapa-pie'), cabeza = $('.cabeza');
  const tinta = guia.cloneNode(true); tinta.classList.add('tinta'); tinta.setAttribute('aria-hidden', 'true'); tinta.inert = true; guia.after(tinta);
  const tonos = $$('[data-tono]');
  // Lo que pasa por debajo de la guía se pierde en el color de su sección; en la tapa no pasa nada.
  const velos = new Map(tonos.filter((e) => e.matches('section:not(.tapa)')).map((e) => { const v = document.createElement('div'); v.className = 'velo'; v.setAttribute('aria-hidden', 'true'); v.append(document.createElement('i')); e.append(v); return [e, v]; }));
  // La copia en tinta es la que se ve sobre papel: sus ligas también se tocan.
  tinta.inert = false; $$('a', tinta).forEach((a) => { a.tabIndex = -1; });
  let arranque = quieto ? 1 : 0;
  const lineas = $$('.linea > span');
  tapa.y = scrollY;
  function tapa(y, ms) {
    // Se guarda al bajar y vuelve al subir; arriba de todo, siempre está.
    const d = y - tapa.y; if (Math.abs(d) > 6) { document.body.classList.toggle('guardada', d > 0 && y > H * 0.3); document.body.classList.toggle('subiendo', d < 0 && y > H * 0.3); tapa.y = y; }
    if (y > H * 1.6) return;
    titular.style.transform = `translate3d(${sx * -10}px, ${-y * 0.14}px, 0)`; pie.style.transform = `translate3d(0, ${(1 - arranque) * 20 - y * 0.14}px, 0)`;
    lineas.forEach((l, i) => { l.style.transform = `translateY(${(1 - lim(arranque * 1.25 - i * 0.1)) * 124}%)`; });
    const vaiven = quieto ? 0 : Math.sin(ms / 3400) * 0.7;
    flor.style.transform = `translate3d(${sx * 26 + y * 0.05}px, ${(1 - arranque) * H * 0.34 + sy * 16 - y * 0.42}px, 0) rotate(${vaiven + sx * 1.6 + y * 0.008}deg) scale(${mezcla(0.94, 1, arranque) + y * 0.0002})`;
  }
  // Cada copia de la guía se recorta en la orilla de la sección que pasa por debajo.
  function tono() {
    const alto = chico ? 60 : 72; let a = 'oscuro', b = 'oscuro', orilla = 0;
    for (const e of tonos) { const r = e.getBoundingClientRect(); if (r.top <= 0 && r.bottom > 0) a = e.dataset.tono; if (r.top < alto && r.bottom >= alto) { b = e.dataset.tono; orilla = Math.max(0, r.top); } }
    const A = a !== 'oscuro', B = b !== 'oscuro', corte = (desde, hasta) => `inset(${desde}px 0 ${hasta}px 0)`;
    const nada = 'inset(0 0 100% 0)', todo = corte(-40, -900);
    const de = (mio) => (A === mio && B === mio ? todo : A === mio ? corte(-40, alto - orilla) : B === mio ? corte(orilla, -900) : nada);
    const claro = de(false), oscuro = de(true);
    if (tono.a !== claro) { tono.a = claro; guia.style.clipPath = claro; guia.style.zIndex = B ? 29 : 30; }
    if (tono.b !== oscuro) { tono.b = oscuro; tinta.style.clipPath = oscuro; }
  }

  // ── Mapa a cada hora ──
  const mapa = $('.mapa'), cCalles = $('.calles'), cPuntos = $('.puntos'), lienzo = cPuntos.getContext('2d');
  const rotulos = $('.rotulos'), hora = $('.hora'), min = $('.min'), tablero = $('.tablero');
  const DESDE = 8, HASTA = 22;
  let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  // Cuándo abre cada giro: jugos y pan temprano, fondas a la hora de la comida, elotes en la tarde, tacos de noche.
  const GIROS = [[7, 15, 9], [7.5, 20, 9], [8, 12, 8], [12.5, 17.6, 30], [13, 18.2, 20], [11, 19, 9], [16.5, 22.5, 10], [18.4, 27, 17], [17, 24, 8], [13.5, 23, 6]];
  const bolsa = GIROS.flatMap((g) => Array(g[2]).fill(g));
  const puntos = (window.ESQUINAS || []).map(([x, y]) => { const g = bolsa[Math.floor(azar() * bolsa.length)]; return { x, y, a: g[0] + (azar() - 0.5) * 1.3, c: g[1] + (azar() - 0.5) * 1.5, mio: azar() < 0.11, f: azar() * 6.28, v: 0 }; });
  const abierto = (p, h) => h >= p.a && h < p.c;
  const cuantos = Array.from({ length: HASTA - DESDE + 1 }, (_, i) => puntos.filter((p) => abierto(p, DESDE + i + 0.5)).length);
  // Lo que se antoja a cada hora.
  const ANTOJO = ['Jugos', 'Pan dulce', 'Chilaquiles', 'Tortas', 'Antojitos', 'Sopa', 'Comida corrida', 'Pozole', 'Café', 'Elotes', 'Esquites', 'Tamales', 'Quesadillas', 'Tacos', 'Tacos al pastor'];
  const marca = grafica($('.mapa .grafica'), cuantos, DESDE, 4, (i, h) => (i < 0 ? ['', ''] : [ANTOJO[i], `${h}:00`]));
  // Nombre, lo que tiene, de qué hora a qué hora se lee y en qué parte de la pantalla (escritorio y celular).
  const LUGARES = [
    ['Jugos El Sol', 'Jugo verde, $35', 7, 10.4, [0.6, 0.3], [0.2, 0.34]], ['Pastelería La Nube', 'Concha con nata, $28', 8.2, 11.2, [0.76, 0.56], [0.12, 0.52]],
    ['Taquería La Esquina', 'Campechanos, $24', 10.8, 13, [0.57, 0.46], [0.16, 0.4]],
    ['Fonda Doña Rosa', 'Comida corrida, $85', 12.8, 16.6, [0.55, 0.3], [0.14, 0.31]], ['Cocina Carmelita', 'Enchiladas verdes, $90', 13.3, 16.9, [0.79, 0.42], [0.44, 0.44]], ['Pozolería Jalisco', 'Pozole rojo grande, $120', 13.8, 17.2, [0.64, 0.6], [0.1, 0.54]],
    ['Elotes Doña Lupita', 'Esquite con tuétano, $65', 17, 20, [0.7, 0.34], [0.26, 0.36]], ['Antojitos Doña Chela', 'Taco de suadero, $22', 18.8, 23, [0.56, 0.5], [0.3, 0.5]], ['Jugos y tortas Lucha', 'Torta de pierna, $60', 20.2, 23, [0.66, 0.26], [0.14, 0.34]],
  ].map(([n, d, a, c, e, m]) => { const r = document.createElement('div'); r.className = 'rotulo'; r.innerHTML = '<b></b><span></span>'; r.firstChild.textContent = n; r.lastChild.textContent = d; rotulos.append(r); return { r, a, c, e, m, p: null, v: 0, w: 0 }; });
  let esc = 1, ox = 0, oy = 0, dpr = 1;
  function trazaMapa() {
    const C = window.CALLES; if (!C) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of [cCalles, cPuntos]) { c.width = W * dpr; c.height = H * dpr; }
    esc = Math.max(W / C.w, H / C.h) * (chico ? 1.5 : 1.16); ox = W / 2 - (chico ? 1180 : 1230) * esc; oy = H / 2 - 1030 * esc;
    const k = cCalles.getContext('2d'); k.setTransform(esc * dpr, 0, 0, esc * dpr, ox * dpr, oy * dpr); k.lineCap = k.lineJoin = 'round';
    k.fillStyle = '#141a1b'; k.fill(new Path2D(C.p));
    for (const [d, color, g] of [[C.c, '#1f2328', 1.5], [C.m, '#2b3037', 3], [C.g, '#3a4049', 5.4]]) { k.strokeStyle = color; k.lineWidth = Math.max(g, 0.7 / esc); k.stroke(new Path2D(d)); }
    const libres = new Set(puntos); LUGARES.forEach((l) => {
      const [fx, fy] = chico ? l.m : l.e; let mejor = null, d0 = 1e9;
      for (const p of libres) { const d = Math.hypot(p.x * esc + ox - fx * W, p.y * esc + oy - fy * H); if (d < d0) { d0 = d; mejor = p; } }
      libres.delete(mejor); l.p = mejor; mejor.mio = true; mejor.a = l.a - 0.2; mejor.c = l.c + 0.4;
      // Si no cabe a la derecha de su punto, el nombre se lee del otro lado.
      const w = l.r.offsetWidth, x = mejor.x * esc + ox; l.izq = x + 18 + w > W - 20; l.w = w; l.r.classList.toggle('izq', l.izq);
    });
  }
  let hAnt = -1;
  function escenaMapa(p, ms) {
    const abre = paso(p, 0, 0.12), h = quieto ? 14 : mezcla(DESDE, HASTA + 0.25, lim((p - 0.1) / 0.84));
    cCalles.style.clipPath = abre < 1 ? `circle(${abre * 120}% at 62% 46%)` : '';
    const m5 = Math.floor(h * 12) * 5;
    if (m5 !== hAnt) {
      hAnt = m5; hora.textContent = Math.floor(m5 / 60); min.textContent = String(m5 % 60).padStart(2, '0');
      marca(Math.min(HASTA - DESDE, Math.floor(h) - DESDE));
    }
    tablero.style.transform = `translateY(${(1 - abre) * 60}px)`; tablero.style.opacity = abre;
    const k = lienzo; k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, W, H);
    for (const q of puntos) {
      q.v += ((abierto(q, h) ? 1 : 0) - q.v) * (quieto ? 1 : 0.13);
      const x = q.x * esc + ox, y = q.y * esc + oy; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      const orilla = paso(y, H * 0.05, H * 0.26) * (1 - paso(y, H * 0.74, H * 0.95)) * abre;
      if (q.mio && q.v > 0.02) {
        const late = quieto ? 0.5 : (Math.sin(ms / 900 + q.f) + 1) / 2;
        k.globalAlpha = q.v * orilla * mezcla(0.1, 0.2, late); k.fillStyle = '#FF6A3D'; k.beginPath(); k.arc(x, y, mezcla(13, 22, late) * q.v, 0, 6.3); k.fill();
      }
      k.globalAlpha = orilla * mezcla(0.2, 1, q.v); k.fillStyle = q.mio && q.v > 0.3 ? '#FF6A3D' : '#B9B9B4'; k.beginPath(); k.arc(x, y, mezcla(2.2, q.mio ? 6.5 : 4.4, q.v), 0, 6.3); k.fill();
    }
    k.globalAlpha = 1;
    for (const l of LUGARES) {
      l.v += ((h >= l.a && h < l.c && p > 0.06 ? 1 : 0) - l.v) * (quieto ? 1 : 0.12); if (!l.p) continue;
      l.r.style.opacity = l.v; l.r.style.transform = `translate3d(${l.p.x * esc + ox + (l.izq ? -18 - l.w : 18)}px, ${l.p.y * esc + oy - 15 + (1 - l.v) * 10}px, 0)`;
    }
  }

  // ── Índice ──
  const filas = $$('.indice li'), marco = $('.indice-foto'); let activa = -1, encima = -1, pila = 1;
  const fotos = filas.map((li) => { const i = new Image(); i.alt = ''; i.loading = 'lazy'; i.src = `/img/foto/${li.dataset.foto}.webp`; i.style.clipPath = 'inset(100% 0 0 0)'; marco.append(i); return i; });
  filas.forEach((li, i) => { li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encima = i; }); li.addEventListener('pointerleave', () => { encima = -1; }); });
  function indice() {
    let cual = encima;
    if (cual < 0) { let d0 = 1e9; const linea = chico ? H * 0.7 : H * 0.5; filas.forEach((li, i) => { const r = li.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - linea); if (d < d0) { d0 = d; cual = i; } }); }
    if (cual === activa) return;
    const baja = cual > activa; activa = cual; filas.forEach((li, i) => li.classList.toggle('on', i === cual));
    const f = fotos[cual]; f.style.zIndex = ++pila;
    if (quieto || !f.animate) { f.style.clipPath = 'none'; return; }
    f.animate([{ clipPath: baja ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', transform: `scale(1.14) translateY(${baja ? 5 : -5}%)` }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  }

  // ── Voz, listas, manifiesto y cierre ──
  const lectura = $('.lectura'), voz = $('.voz'), maiz = $('.maiz'), listas = $('.listas'), carril = $('.carril'), cierre = $('.cierre'), nopal = $('.nopal'), remate = $('.despedida');
  const texto = $('.a-tinta');
  [...texto.childNodes].forEach((n) => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((t) => { if (!t.trim()) { f.append(t); return; } const s = document.createElement('span'); s.className = 'pal'; s.textContent = t; f.append(s); }); n.replaceWith(f); });
  const palabras = $$('.pal, .mini', texto);
  function lectura1() { const r = texto.getBoundingClientRect(), p = lim((H * 0.82 - r.top) / (r.height + H * 0.34)); palabras.forEach((e, i) => { e.style.opacity = quieto ? 1 : mezcla(0.16, 1, paso(p * (palabras.length + 7), i, i + 7)); }); }

  // ── Un solo cuadro para todo ──
  const escenas = [[mapa, escenaMapa, true]].concat((window.PATIO_ESCENAS || []).map((e) => [e.el, e.cuadro, true]));
  const cerca = (e) => { const r = e.getBoundingClientRect(); return r.bottom > -80 && r.top < H + 80 ? r : null; };
  const avance = (r) => lim(-r.top / Math.max(1, r.height - H));
  function cuadro(ms) {
    if (arranque < 1) { if (!cuadro.t0) cuadro.t0 = ms; const t = lim((ms - cuadro.t0 - 120) / 1500); arranque = 1 - Math.pow(1 - t, 4); }
    sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06;
    const y = scrollY; tapa(y, ms); tono();
    for (const [el, f] of escenas) { const r = cerca(el); if (r) f(avance(r), ms, { W, H, chico, sx, sy, quieto }); }
    // Sobre la foto de la calle no hace falta: trae su propia sombra.
    if (lectura && cerca(lectura)) velos.get(lectura).style.opacity = quieto ? 1 : paso(avance(lectura.getBoundingClientRect()), 0.6, 0.7);
    if (cerca(filas[0].parentNode.parentNode)) indice();
    let r = cerca(voz); if (r && !quieto) { const p = (H - r.top) / (H + r.height); maiz.style.transform = `translate3d(${sx * -14}px, ${(0.5 - p) * 90}px, 0) rotate(${(p - 0.5) * 5 + sx * 1.4}deg)`; }
    r = cerca(listas); if (r && !chico && !quieto) { const p = paso(avance(r), 0.04, 0.96), x = p * Math.max(0, carril.scrollWidth - W); carril.style.transform = `translate3d(${-x}px, 0, 0)`; } else if (r) carril.style.transform = '';
    if (cerca(texto)) lectura1();
    r = cerca(cierre); if (r && !quieto) { const p = lim((H - r.top) / r.height); nopal.style.transform = `translate3d(${sx * 20}px, ${(1 - p) * 40}vh, 0) rotate(${sx * 1.2}deg)`; remate.style.transform = `translateY(${mezcla(-12, -1, p)}vh)`; }
    requestAnimationFrame(cuadro);
  }
  const mide = () => { W = innerWidth; H = innerHeight; chico = W <= 800; trazaMapa(); };
  let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) mide(); }, 120); });
  mide(); requestAnimationFrame(cuadro);
})();
