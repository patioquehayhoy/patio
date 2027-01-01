// Del cartel al menú: la cámara encuentra el cartel, lee cada renglón, lo vuelve letras y Patio lo acomoda en su hoja.
// Los marcos son los que devuelve la lectura de texto de Apple (Vision) sobre esta misma foto, ajustados a la tinta.
(() => {
  const el = document.querySelector('.lectura'); if (!el) return;
  const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)];
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const paso = (x, a, b) => { const t = lim((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const sale = (x, a, b) => 1 - Math.pow(1 - lim((x - a) / (b - a)), 4);
  const mezcla = (a, b, t) => a + (b - a) * t;
  // Medidas en la foto original, de 5456 × 3632.
  const GRANDE = { x: 0, ancho: 4638, alto: 3632 }, CHICA = { x: 2500, ancho: 2138, alto: 3632 }, C = { x: 2860, y: 910, ancho: 1300, alto: 1620 };
  const MARCO = [[132, 86], [1130, 78], [1172, 1414], [212, 1502]], CENTRO = [3511, 1680];
  const CARTULINA = [[133, 89], [560, 83], [1128, 80], [1126, 400], [1127, 640], [1134, 880], [1145, 1150], [1150, 1330], [1171, 1408], [700, 1461], [213, 1501], [197, 1200], [181, 900], [161, 620], [146, 360]];
  // Lo otro con letras en la calle: la cámara lo mira y lo deja pasar.
  const OTROS = [[[3118, 490], [3240, 490], [3240, 790], [3118, 790]], [[3118, 792], [3236, 792], [3236, 990], [3118, 990]]];
  // Cada renglón, con la inclinación de quien lo escribió: de dónde a dónde va, por el centro, y qué tan alto es.
  const RENGLONES = [
    ['Antojitos', [182, 170], [912, 156], 122, 0], ['mexicanos', [372, 305], [1076, 292], 120, 0],
    ['Pambazos', [282, 468], [984, 474], 112, 1], ['Quesadillas', [284, 608], [1096, 567], 96, 1], ['Gorditas', [290, 734], [902, 700], 102, 1],
    ['Flautas', [274, 864], [844, 838], 104, 1], ['Tostadas', [292, 988], [804, 966], 104, 1], ['Refrescos', [276, 1099], [828, 1070], 88, 1],
    ['¡Buen provecho!', [250, 1216], [1054, 1146], 104, 2], ['Pase al fondo, junto a', [256, 1348], [1018, 1281], 72, 2], ['la reja negra. Núm. 5', [278, 1430], [1012, 1360], 64, 2],
  ].map(([texto, a, b, alto, tipo], i) => {
    const giro = Math.atan2(b[1] - a[1], b[0] - a[0]), largo = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-Math.sin(giro) * alto) / 2, ny = (Math.cos(giro) * alto) / 2;
    return { texto, tipo, i, giro, largo, alto, centro: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q: [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]] };
  });

  const lienzo = $('.ojo'), k = lienzo.getContext('2d'), calle = $('.calle'), cartel = $('.cartel');
  const hoja = $('.hoja'), filas = $$('.hoja li'), claras = $('.leidas'), oscuras = claras.cloneNode(true), f1 = $('.frase-1'), f2 = $('.frase-2');
  oscuras.classList.add('sobre-papel'); claras.after(oscuras);
  const voces = RENGLONES.map((r) => [claras, oscuras].map((c) => { const e = document.createElement('span'); e.className = r.tipo === 2 ? 'leida tenue' : 'leida'; e.textContent = r.texto; c.append(e); return e; }));
  const entran = [...$$('.hoja .entra')], revisas = $('.revisas'), l2 = $$('.frase-2 .linea > span');

  let W = 0, H = 0, dpr = 1, chico = false, foto = GRANDE, cam = [], destino = [], salida = [], rh = null;
  const camara = (z, x, y) => ({ z, x, y });                       // zoom y dónde queda el centro del cartel
  const pon = (c) => ({ z: c.z, tx: c.x - CENTRO[0] * c.z, ty: c.y - CENTRO[1] * c.z });
  const punto = (v, [x, y]) => [(x + C.x) * v.z + v.tx, (y + C.y) * v.z + v.ty];
  function mide(w, h, ch) {
    W = w; H = h; chico = ch; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = W * dpr; lienzo.height = H * dpr;
    foto = chico ? CHICA : GRANDE;
    const z0 = Math.max(W / foto.ancho, H / foto.alto), x0 = lim((chico ? 0.5 : 0.66) * W - (CENTRO[0] - foto.x) * z0, W - foto.ancho * z0, 0), y0 = lim((chico ? 0.56 : 0.55) * H - CENTRO[1] * z0, H - foto.alto * z0, 0);
    const z1 = chico ? Math.min(W * 0.86 / 1040, H * 0.6 / 1424) : Math.min(H * 0.8 / 1424, W * 0.4 / 1040);
    cam = [camara(z0, (CENTRO[0] - foto.x) * z0 + x0, CENTRO[1] * z0 + y0), camara(z1, W * (chico ? 0.5 : 0.45), H * (chico ? 0.56 : 0.535)), camara(z1 * (chico ? 0.96 : 0.8), W * (chico ? 0.5 : 0.48), H * (chico ? 0.5 : 0.52))];
    // Dónde se lee cada renglón junto al cartel y a qué fila de la hoja va.
    hoja.style.transform = 'none'; rh = hoja.getBoundingClientRect(); const base = el.firstElementChild.getBoundingClientRect(); rh = { x: rh.left - base.left, y: rh.top - base.top, w: rh.width, h: rh.height };
    destino = filas.map((li) => { const r = li.firstElementChild.getBoundingClientRect(); return [r.left - base.left, r.top - base.top]; });
    const v1 = pon(cam[1]), alto = voces[0][0].offsetHeight, col = Math.max(punto(v1, [1172, 0])[0] + 40, rh.x + rh.w * 28 / 360);
    salida = RENGLONES.map((r) => { const a = punto(v1, r.q[1]), b = punto(v1, r.q[2]); return chico ? [punto(v1, r.q[0])[0], (a[1] + b[1]) / 2 - alto / 2] : [col, (a[1] + b[1]) / 2 - alto / 2]; });
  }

  const PASO = 0.024, LETRAS = 'PAMBAZOSQUESADILLASGORDITASFLAUTASTOSTADASREFRESCOS';
  const traza = (q) => { k.beginPath(); q.forEach(([x, y], i) => { if (i) k.lineTo(x, y); else k.moveTo(x, y); }); k.closePath(); };
  // El mismo papel, apagado: lo que la cámara todavía no lee.
  let apagado = null;
  function apaga() {
    const o = document.createElement('canvas'); o.width = C.ancho; o.height = C.alto; const c = o.getContext('2d', { willReadFrequently: true }); c.drawImage(cartel, 0, 0, C.ancho, C.alto);
    const luz = c.getImageData(0, 0, C.ancho, C.alto), d = luz.data;
    for (let i = 0; i < d.length; i += 4) { const g = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; for (let j = 0; j < 3; j++) d[i + j] = (g + (d[i + j] - g) * 0.26) * 0.48 + 5; }
    c.putImageData(luz, 0, 0); enciende(); apagado = o;
  }
  // La luz de cada renglón, con la orilla suave: la natural del papel y, mientras la cámara lo reconoce, una de color
  // multiplicada (se pinta el papel y la tinta se queda).
  const LADO = 44, NITIDO = 0.6; let luces = null;
  function enciende() {
    luces = RENGLONES.map((r) => {
      const w = r.largo + LADO * 2, h = r.alto + LADO * 2, lona = () => { const o = document.createElement('canvas'); o.width = w * NITIDO; o.height = h * NITIDO; const c = o.getContext('2d'); c.scale(NITIDO, NITIDO); return [o, c]; };
      const [m, a] = lona(); a.shadowColor = '#fff'; a.shadowBlur = 20; a.shadowOffsetX = 3000 * NITIDO; a.fillStyle = '#fff'; a.beginPath(); if (a.roundRect) a.roundRect(LADO - 3000, LADO + 4, r.largo, r.alto - 8, 26); else a.rect(LADO - 3000, LADO + 4, r.largo, r.alto - 8); a.fill();
      return ['#D6D1C7', '#FF8A5C'].map((color) => {
        const [o, c] = lona(); c.save(); c.translate(w / 2, h / 2); c.rotate(-r.giro); c.translate(-r.centro[0], -r.centro[1]); c.drawImage(cartel, 0, 0, C.ancho, C.alto); c.restore();
        c.globalCompositeOperation = 'multiply'; c.fillStyle = color; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0, w, h); return o;
      });
    });
  }
  const prepara = () => { if (!apagado && cartel.naturalWidth) (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(() => { if (!apagado) apaga(); }); };
  cartel.addEventListener('load', prepara); if (cartel.complete) prepara();

  // Cuatro esquinas, como las de la cámara.
  function esquinas(q, largo, grueso, color, alfa) {
    if (alfa <= 0.01) return; k.globalAlpha = alfa; k.strokeStyle = color; k.lineWidth = grueso; k.lineJoin = 'round'; k.lineCap = 'round'; k.beginPath();
    for (let i = 0; i < 4; i++) {
      const p = q[i], a = q[(i + 3) % 4], b = q[(i + 1) % 4], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), ta = Math.min(largo, la * 0.36) / la, tb = Math.min(largo, lb * 0.36) / lb;
      k.moveTo(p[0] + (a[0] - p[0]) * ta, p[1] + (a[1] - p[1]) * ta); k.lineTo(p[0], p[1]); k.lineTo(p[0] + (b[0] - p[0]) * tb, p[1] + (b[1] - p[1]) * tb);
    }
    k.stroke(); k.globalAlpha = 1;
  }
  const abre = (q, s) => { const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2; return q.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s]); };
  const aire = (q, d) => { const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2; return q.map(([x, y]) => [x + Math.sign(x - cx) * d, y + Math.sign(y - cy) * d]); };
  const revuelto = (texto, n, ms) => [...texto].map((c, i) => (i < n || c === ' ' ? c : LETRAS[(i * 7 + Math.floor(ms / 55) * 13) % LETRAS.length])).join('');

  function cuadro(p, ms, m) {
    if (m.W !== W || m.H !== H) mide(m.W, m.H, m.chico);
    if (m.quieto) p = 1;
    // Cámara: de la calle al cartel y del cartel a la izquierda.
    const t1 = paso(p, 0.1, 0.3), t2 = paso(p, 0.64, 0.8), va = [cam[0], cam[1], cam[2]];
    const c1 = { z: va[0].z * Math.pow(va[1].z / va[0].z, t1), x: mezcla(va[0].x, va[1].x, t1), y: mezcla(va[0].y, va[1].y, t1) }, c = { z: mezcla(c1.z, va[2].z, t2), x: mezcla(c1.x, va[2].x, t2) + m.sx * -12 * t1, y: mezcla(c1.y, va[2].y, t2) + m.sy * -8 * t1 }, v = pon(c);
    k.setTransform(dpr, 0, 0, dpr, 0, 0); k.globalAlpha = 1; k.fillStyle = '#0A0B0D'; k.fillRect(0, 0, W, H);
    const sombra = mezcla(0.1, 0.86, t1) + 0.14 * paso(p, 0.5, 0.66);
    if (calle.complete && calle.naturalWidth && sombra < 0.999) {
      const x = foto.x * v.z + v.tx, y = v.ty, w = foto.ancho * v.z, h = foto.alto * v.z; k.drawImage(calle, x, y, w, h);
      k.globalAlpha = sombra; k.fillRect(0, 0, W, H); k.globalAlpha = 1;
      // Donde se acaba la foto, se acaba en negro.
      const orilla = paso(p, 0.1, 0.13); if (x + w < W + 2 && orilla > 0) { const g = k.createLinearGradient(x + w - W * 0.3, 0, x + w, 0); for (let i = 0; i <= 8; i++) { const u = i / 8; g.addColorStop(u, `rgba(10,11,13,${u * u * u * (u * (u * 6 - 15) + 10)})`); } k.globalAlpha = orilla; k.fillStyle = g; k.fillRect(x + w - W * 0.3, 0, W * 0.3 + 2, H); k.globalAlpha = 1; }
      if (y + h < H + 2) { k.fillStyle = '#0A0B0D'; k.fillRect(0, y + h - 1, W, H); }
    }
    // La sombra de arriba acompaña a la frase y se recoge con ella.
    if (sombra < 0.999) { const hs = mezcla(H * (chico ? 0.5 : 0.62), 150, t1), g = k.createLinearGradient(0, 0, 0, hs); for (let i = 0; i <= 8; i++) { const u = 1 - i / 8; g.addColorStop(i / 8, `rgba(10,11,13,${mezcla(chico ? 0.74 : 0.56, 0.5, t1) * u * u * u * (u * (u * 6 - 15) + 10)})`); } k.fillStyle = g; k.fillRect(0, 0, W, hs); }
    const lee = paso(p, 0.27, 0.33) , queda = chico ? 1 - paso(p, 0.66, 0.74) : 1, q = (quad) => quad.map((e) => punto(v, e));
    if (cartel.complete && cartel.naturalWidth) {
      k.save(); k.translate(C.x * v.z + v.tx, C.y * v.z + v.ty); k.scale(v.z, v.z); traza(CARTULINA); k.clip();
      k.globalAlpha = queda; k.drawImage(cartel, 0, 0, C.ancho, C.alto);
      if (apagado && lee > 0.01) { k.globalAlpha = lee * queda; k.drawImage(apagado, 0, 0, C.ancho, C.alto); }
      // Cada renglón se enciende cuando la cámara lo encuadra.
      if (luces) for (const r of RENGLONES) {
        const de = 0.3 + r.i * PASO, a = paso(p, de, de + 0.03) * lee, ve = a * (1 - paso(p, de + PASO * 1.1, de + PASO * 2.6)); if (a < 0.01) continue;
        const w = r.largo + LADO * 2, h = r.alto + LADO * 2; k.save(); k.translate(...r.centro); k.rotate(r.giro);
        k.globalAlpha = a * queda * 0.85; k.drawImage(luces[r.i][0], -w / 2, -h / 2, w, h); if (ve > 0.01) { k.globalAlpha = ve * queda; k.drawImage(luces[r.i][1], -w / 2, -h / 2, w, h); } k.restore();
      }
      k.restore(); k.globalAlpha = 1;
    }
    // El marco: de toda la pantalla al cartel. Lo demás que tiene letras parpadea y se suelta.
    const cae = sale(p, 0.025, 0.1), fuera = -60, visor = [[fuera, fuera], [W - fuera, fuera], [W - fuera, H - fuera], [fuera, H - fuera]], meta = aire(q(MARCO), chico ? 8 : 12);
    const marco = visor.map((e, i) => [mezcla(e[0], meta[i][0], cae), mezcla(e[1], meta[i][1], cae)]);
    OTROS.forEach((o, i) => { const a = paso(p, 0.03 + i * 0.012, 0.045 + i * 0.012) * (1 - paso(p, 0.09, 0.115)); esquinas(aire(o.map(([x, y]) => [x * v.z + v.tx, y * v.z + v.ty]), 5), 10, 1.5, '#fff', a * 0.9); });
    esquinas(marco, mezcla(40, 30, cae), chico ? 2.5 : 3, '#fff', (1 - paso(p, 0.58, 0.66)));
    for (const r of RENGLONES) {
      const de = 0.3 + r.i * PASO, t = sale(p, de, de + 0.03), a = lim((p - de) / 0.008) * (1 - paso(p, 0.62 + r.i * 0.004, 0.66 + r.i * 0.004));
      const caja = abre(aire(q(r.q), chico ? 2 : 4), mezcla(1.22, 1, t)); esquinas(caja, chico ? 8 : 13, chico ? 1.5 : 2, p < de + PASO * 1.2 ? '#FF6A3D' : '#fff', a);
      if (!chico && salida[r.i]) {
        const s = salida[r.i], x0 = (caja[1][0] + caja[2][0]) / 2 + 10, y0 = (caja[1][1] + caja[2][1]) / 2, x1 = s[0] - 14, y1 = s[1] + voces[0][0].offsetHeight / 2;
        if (x1 > x0) { k.globalAlpha = a * 0.5; k.strokeStyle = '#fff'; k.lineWidth = 1; k.beginPath(); k.moveTo(x0, y0); k.lineTo(mezcla(x0, x1, t), mezcla(y0, y1, t)); k.stroke(); k.globalAlpha = 1; }
      }
    }
    // La hoja sube; lo que toca pasa de hueso a tinta.
    const sube = paso(p, 0.66, 0.79), yh = (1 - sube) * (H - rh.y + 40); hoja.style.transform = `translate3d(0, ${yh}px, 0)`; hoja.style.visibility = sube > 0 ? 'visible' : 'hidden';
    oscuras.style.clipPath = sube > 0 ? `inset(${Math.max(0, rh.y + yh)}px ${W - rh.x - rh.w}px ${Math.max(0, H - rh.y - yh - rh.h)}px ${rh.x}px)` : 'inset(0 0 100% 0)';
    claras.style.clipPath = sube > 0 ? `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${rh.x}px ${rh.y + yh}px, ${rh.x}px ${rh.y + yh + rh.h}px, ${rh.x + rh.w}px ${rh.y + yh + rh.h}px, ${rh.x + rh.w}px ${rh.y + yh}px, ${rh.x}px ${rh.y + yh}px)` : '';
    RENGLONES.forEach((r, i) => {
      const de = 0.305 + r.i * PASO, ve = lim((p - de) / 0.01), lista = r.tipo === 1, n = i - 2, t = lista ? paso(p, 0.7 + n * 0.012, 0.8 + n * 0.012) : 0, s = salida[i], f = lista ? destino[n] : null;
      const a = lista ? (chico ? paso(p, 0.69 + n * 0.012, 0.72 + n * 0.012) : ve) : chico ? 0 : ve * (1 - paso(p, 0.64, 0.69)), x = f ? mezcla(s[0], f[0], t) : s[0], y = f ? mezcla(s[1], f[1], t) : s[1];
      const texto = p < de + 0.035 ? revuelto(r.texto, Math.floor(((p - de) / 0.03) * r.texto.length), ms) : r.texto, ya = lista && t >= 1;
      if (lista) filas[n].firstElementChild.style.opacity = ya ? 1 : 0;
      voces[i].forEach((e) => { if (e.textContent !== texto) e.textContent = texto; e.style.opacity = ya ? 0 : a; e.style.transform = `translate3d(${x}px, ${y}px, 0)`; });
    });
    entran.forEach((e, i) => { const t = paso(p, 0.76 + i * 0.01, 0.84 + i * 0.01); e.style.opacity = t; e.style.transform = `translateY(${(1 - t) * 14}px)`; });
    // Las dos frases.
    const va1 = paso(p, 0.1, 0.2); f1.style.transform = `translate3d(${m.sx * -8}px, ${-va1 * H * 0.16}px, 0)`; f1.style.opacity = 1 - paso(p, 0.1, 0.16);
    l2.forEach((l, i) => { l.style.transform = `translateY(${(1 - sale(p, 0.78 + i * 0.02, 0.9 + i * 0.02)) * 126}%)`; }); f2.style.visibility = p > 0.77 ? 'visible' : 'hidden'; revisas.style.opacity = paso(p, 0.88, 0.94);
  }
  document.fonts?.load?.('600 20px "Neue Montreal"');
  (window.PATIO_ESCENAS ||= []).push({ el, cuadro });
})();
