// El primer día de un negocio en Patio, cuadro por cuadro. Todo sale de un solo reloj: cuadro(t) dibuja el segundo t.
const Q = new URLSearchParams(location.search), CLARO = Q.has('claro'), DPR = Math.max(2, devicePixelRatio || 2);
const L = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const S = (t, a, b) => { const u = L((t - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
const O = (t, a, b) => 1 - Math.pow(1 - L((t - a) / (b - a)), 4);
const M = (a, b, t) => a + (b - a) * t;
const tel = document.getElementById('tel'); if (CLARO) { document.documentElement.classList.add('claro'); tel.classList.add('claro'); }
const ICO = { hoy: 0xf5e3, libro: 0xf1a6, mas: 0xf103, der: 0xf23b, izq: 0xf229, camara: 0xf1dc, cerrar: 0xf24a, flash: 0xf318, fotos: 0xf392, mandar: 0xf13d, cubiertos: 0xf536, reloj: 0xf5de, sube: 0xf145, puntos: 0xf2ce };
const io = (k, e = '') => `<i class="io" style="${e}">${String.fromCodePoint(ICO[k])}</i>`;
const pg = (c) => `<i class="pg">${String.fromCodePoint(c)}</i>`;
const nb = (s) => s.replace(/ (\S+)$/, '\u00a0$1');
const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstElementChild; tel.append(n); return n; };
const ver = (n, o) => { n.style.opacity = o; n.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };

const NEGOCIO = 'Antojitos Doña Chela';
const MENU = [['Pambazos', 45], ['Quesadillas', 30], ['Gorditas', 35], ['Flautas', 60], ['Tostadas', 30], ['Refrescos', 22]];
const RESUMEN = 'Pambazos, quesadillas y 4\u00a0más', DATOS = 'Antojitos · Centro · Abre a las\u00a010:00';

// ── Piezas ──
const luz = el('<div class="luz"></div>');
const fecha = el('<div class="grupo t13 b" style="top:80px;height:18px;overflow:hidden;width:240px"><div class="dias"><div>Viernes, 1 de enero</div><div>Sábado, 2 de enero</div></div></div>');

// 1. Nuevo: la foto y dos botones.
const nuevo = el(`<div class="capa"><div style="position:absolute;left:16px;right:16px;top:627px" class="acciones"><div class="boton a">Tomar foto del menú</div><div class="texto" style="margin-top:4px">Escribirlo</div></div></div>`);

// 4. Ya publicado: tu punto en el mapa y tu menú, en una sola caja.
const caja = el(`<div class="caja" style="left:16px;top:135px;width:361px;height:248px;position:absolute"><div class="fila" style="position:absolute;left:0;right:0;bottom:0"><div class="ico"><i class="pg" style="font-size:22px">${String.fromCodePoint(0xe007)}</i></div><div class="txt"><div class="t16">${NEGOCIO}</div><div class="t13 soft">${DATOS}</div></div><div class="ch">${io('der')}</div></div></div>`);
const mandar = el(`<div class="capa"><div class="grupo t13 b" style="top:407px">Lo de hoy</div><div class="caja" style="position:absolute;left:16px;right:16px;top:433px"><div class="fila"><div class="ico">${io('mandar')}</div><div class="txt"><div class="t16">Comparte tu menú</div><div class="t13 soft">Mándalo por WhatsApp o\u00a0Instagram</div></div><div class="ch">${io('der')}</div></div></div></div>`);

// 5. Mañana: la hoja de ayer.
const manana = el(`<div class="capa"><div class="t21" style="position:absolute;left:28px;right:28px;top:127px">¿Hoy lo mismo?<br><span class="mute">Toca lo que no haya.</span></div><div class="cuerpo" style="position:absolute;left:16px;right:16px;top:191px"></div></div>`);
function hoja(caso) {
  const filas = caso.grupos.map((g) => g.map((d) => `<div class="pl" data-no="${d[2] ? 1 : ''}"><div class="nom"><span>${nb(d[0])}</span></div><div class="pre">${d[1] ? '$' + d[1] : ''}</div></div>`).join('')).join('<div class="sep"></div>');
  manana.querySelector('.cuerpo').innerHTML = `<div class="hoja"><div class="cab"><div class="n">${nb(caso.nombre)}</div>${caso.precio ? `<div class="p">${caso.precio}</div>` : ''}</div>${filas}</div><div class="par" style="display:flex;gap:8px;margin-top:12px"><div class="boton n" style="width:120px">Cambiar</div><div class="boton a" style="flex:1">Publicar</div></div><div style="display:flex;justify-content:center;gap:28px;margin-top:4px"><div class="texto">Fijar menú</div><div class="texto">Hoy no abro</div></div>`;
}
const CASOS = {
  historia: { nombre: 'Menú del día', precio: '', grupos: [MENU.map(([n, p]) => [n, p])] },
  fonda: { nombre: 'Menú del día', precio: '$85', grupos: [[['Sopa de fideo'], ['Arroz rojo']], [['Mole con pollo', 0, 1], ['Enchiladas verdes'], ['Pollo a la mexicana'], ['Milanesa con papas']], [['Arroz con leche'], ['Agua de jamaica']]] },
  largo: { nombre: 'Menú de la casa de los domingos', precio: '$150–$1,250', grupos: [[['Caldo tlalpeño con garbanzo y chipotle'], ['Arroz blanco con plátano macho']], [['Chiles en nogada con granada y nuez de Castilla', '1,250', 1], ['Pechuga a las finas hierbas', 185], ['Cochinita']], [['Flan']]] },
  doce: { nombre: 'Menú del día', precio: '$95', grupos: [[['Consomé de pollo'], ['Sopa de tortilla'], ['Arroz a la mexicana']], [['Mole con pollo'], ['Enchiladas verdes', 0, 1], ['Tinga de res'], ['Milanesa de pollo'], ['Chile relleno']], [['Gelatina'], ['Arroz con leche']], [['Agua de limón'], ['Agua de jamaica']]] },
};
hoja(CASOS[Q.get('caso') || 'historia']);

// 6. Con gente: el número de siempre.
const gente = el(`<div class="capa"><div style="position:absolute;left:28px;top:113px;display:flex;align-items:flex-end;gap:8px"><div class="t56 num">18</div><div class="t21 mute" style="padding-bottom:8px">personas</div></div><div class="t16" style="position:absolute;left:28px;top:177px">abrieron tu ficha hoy</div><div style="position:absolute;left:28px;right:28px;top:222px;display:flex;gap:12px">${[['Seguidores', 3], ['Me gusta', 5], ['Reseñas', 0]].map(([a, b]) => `<div style="flex:1"><div class="t13 soft">${a}</div><div class="t26" style="margin-top:2px">${b}</div></div>`).join('')}</div><div class="caja" style="position:absolute;left:16px;right:16px;top:298px"><div class="fila"><div class="ico">${io('cubiertos')}</div><div class="txt"><div class="t16">Menú del día</div><div class="t13 soft">Pambazos, quesadillas y 3\u00a0más</div></div><div class="ch">${io('der')}</div></div></div></div>`);

const FIJO = {
  fijo: { n: 42, menu: ['Tu menú', 'Siempre puesto, 42 platillos'], hoy: [['mas', '¿Algo especial hoy?', 'Sale arriba de tu menú, solo hoy'], ['cubiertos', 'Ponle foto a «Ribeye con papas»', 'Es lo que más gustó esta semana']] },
  cafe: { n: 18, menu: ['Tu menú', 'Siempre puesto, 16 platillos'], esp: ['Hoy: rol de guayaba', '$48, sale arriba de tu menú'], hoy: [['mandar', 'Comparte tu rol de guayaba', 'Mándalo por WhatsApp o Instagram']] },
}[Q.get('fijo')];
const fila = (i, a, b) => `<div class="fila"><div class="ico">${io(i)}</div><div class="txt"><div class="t16">${a}</div><div class="t13 soft">${nb(b)}</div></div><div class="ch">${io('der')}</div></div>`;

// El editor de siempre, con lo que se leyó.
const editor = el(`<div class="capa" style="background:var(--bg)"><div class="red" style="left:14px;top:69px">${io('izq')}</div><div class="red" style="left:83px;top:69px;font-size:18px">${io('puntos', 'font-size:20px')}</div><div class="comp" style="left:135px;top:73px;width:124px;background:var(--fill)">${io('reloj', 'font-size:16px')}Programar</div><div class="comp pub" style="left:267px;top:73px;width:112px;background:var(--accent);color:#fff">Publicar</div><div class="grupo t13 b" style="left:16px;top:128px">Nombre del menú (opcional)</div><div class="t21 b" style="position:absolute;left:16px;top:152px">Menú del día</div><div class="t21 b" style="position:absolute;left:16px;top:218px">ANTOJITOS MEXICANOS</div><div class="t17 mute" style="position:absolute;right:16px;top:221px">$</div>${MENU.map(([n, p], i) => `<div class="ren" style="position:absolute;left:16px;right:16px;top:${252 + i * 68}px;height:68px"><div style="position:absolute;left:0;top:12px;width:44px;height:44px;border-radius:11px;background:var(--ico);display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--mute)">${io('camara')}</div><div class="t13 mute" style="position:absolute;left:56px;top:35px">Descripción</div><div class="t16 b pre" style="position:absolute;right:0;top:12px">$${p}</div></div>`).join('')}<div class="t15 soft" style="position:absolute;left:72px;top:672px">Platillo</div><div class="io soft" style="position:absolute;left:28px;top:672px;font-size:20px">${String.fromCodePoint(ICO.mas)}</div></div>`);
const nombres = MENU.map(([n]) => el(`<div class="t16 b" style="left:0;top:0;white-space:nowrap;transform-origin:0 50%;z-index:12">${n}</div>`));

// ── El mapa ──
const mapa = el(`<canvas style="left:0;top:0;width:393px;height:852px"></canvas>`); mapa.width = 393 * DPR; mapa.height = 852 * DPR;
const km = mapa.getContext('2d'), C = window.CALLES, pG = new Path2D(C.g), pM = new Path2D(C.m), pC = new Path2D(C.c), pP = new Path2D(C.p);
const rotulo = el(`<div style="left:0;right:0;text-align:center;top:0"><div class="t17 b">${NEGOCIO}</div><div class="t13 soft res" style="margin-top:2px">${DATOS}</div></div>`);
const orilla = el('<div style="left:16px;top:135px;width:361px;height:248px;border:1px solid var(--line);border-radius:18px"></div>');
const estas = el(`<div class="ed" style="left:0;right:0;top:584px;text-align:center;font-size:44px;line-height:54px">${['Ya estás', 'en el mapa.'].map((l) => `<div style="overflow:hidden;height:58px;margin-bottom:-4px"><div class="li">${l}</div></div>`).join('')}</div>`);
const fin = el(`<div style="left:16px;right:16px;top:686px"><div class="boton a sin">Compartir menú</div><div class="texto listo" style="margin-top:4px">Listo</div></div>`);

// ── El ojo: la foto, los marcos y las letras ──
const ojo = el(`<canvas style="left:0;top:0;width:393px;height:852px"></canvas>`); ojo.width = 393 * DPR; ojo.height = 852 * DPR;
const k = ojo.getContext('2d');
const filo = el('<div style="left:16px;top:135px;width:361px;height:480px;border:1px solid var(--line);border-radius:18px"></div>');
const camUI = el(`<div class="capa"><div class="vid" style="left:16px;top:75px">${io('cerrar')}</div><div class="vid" style="right:16px;top:75px">${io('flash')}</div><div style="position:absolute;left:158.5px;top:720px;width:76px;height:76px;border-radius:38px;border:3px solid #fff"></div><div class="obt" style="position:absolute;left:165.5px;top:727px;width:62px;height:62px;border-radius:31px;background:#fff"></div><div style="position:absolute;left:24px;top:726px;width:76px;text-align:center;color:#fff"><div style="width:44px;height:44px;border-radius:22px;background:rgba(0,0,0,.42);margin:0 auto 4px;display:flex;align-items:center;justify-content:center;font-size:22px">${io('fotos')}</div><div style="font-size:12px;line-height:16px">Fotos</div></div></div>`);
const destello = el('<div class="capa" style="background:#fff;opacity:0"></div>');
const leyendo = el(`<div class="capa" style="text-align:center"><div class="t21 b" style="position:absolute;left:0;right:0;top:640px;color:#F3F3F0">Leyendo tu menú…</div><div class="t15 pal" style="position:absolute;left:0;right:0;top:674px;color:rgba(243,243,240,.7)"></div><div class="texto" style="position:absolute;left:0;right:0;top:744px;color:rgba(243,243,240,.7)">Cancelar</div></div>`);

const piso = el('<div class="piso"></div>');
const barra = el(`<div class="barra"><div class="pill"><div class="tab on"><i class="io">${String.fromCodePoint(ICO.hoy)}</i>Hoy</div><div class="tab"><i class="io">${String.fromCodePoint(ICO.libro)}</i>Menús</div><div class="tab">${pg(0xe007).replace('class="pg"', 'class="pg"')}Mi Patio</div></div><div class="mas">${io('mas')}</div></div>`);
const estado = el(`<div class="estado"><span>9:41</span><span><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.3C13.3 1.6 10.8.5 8 .5S2.7 1.6.8 3.4L2 4.7c1.6-1.5 3.7-2.4 6-2.4zm0 3.6c1.3 0 2.5.5 3.5 1.3l1.2-1.3C11.4 4.8 9.8 4.1 8 4.1s-3.4.7-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3zm0 3.6c.5 0 .9.2 1.2.5L8 11.5 6.8 10c.3-.3.7-.5 1.2-.5z"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".4"/></svg></span></div>`);
const inicio = el('<div class="inicio"></div>');
const toque = el('<div class="toque"></div>');
// El desvanecido de abajo lleva la misma luz, como en la app.
(() => { const h = 110, n = 110; let s = ''; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = u * u * u * (u * (u * 6 - 15) + 10); s += `<div style="position:absolute;left:0;right:0;top:${i}px;height:1px;opacity:${a.toFixed(3)};overflow:hidden;background:var(--bg)"><div class="luz" style="position:absolute;inset:auto;left:0;top:${-(852 - h + i)}px;width:393px;height:852px"></div></div>`; } piso.innerHTML = s; })();

[[mapa, 5], [caja, 4], [orilla, 6], [rotulo, 7], [estas, 7], [fin, 7], [mandar, 4], [manana, 8], [editor, 9], [ojo, 10], [filo, 11], [camUI, 12], [leyendo, 12], [destello, 13]].forEach(([n, z]) => { n.style.zIndex = z; }); nombres.forEach((n) => { n.style.zIndex = 12; });
if (FIJO) { const c = FIJO; el(`<div class="capa fijo" style="z-index:20;background:var(--bg)"><div class="luz"></div><div class="grupo t13 b" style="top:80px">Sábado, 2 de enero</div><div style="position:absolute;left:28px;top:113px;display:flex;align-items:flex-end;gap:8px"><div class="t56" style="font-variant-numeric:normal;font-feature-settings:normal">${c.n}</div><div class="t21 mute" style="padding-bottom:8px">personas</div></div><div class="t16" style="position:absolute;left:28px;top:177px">abrieron tu ficha hoy</div><div style="position:absolute;left:16px;right:16px;top:225px"><div class="caja">${c.esp ? fila('reloj', ...c.esp) : ''}${fila('cubiertos', ...c.menu)}</div><div class="t13 b" style="margin:24px 12px 8px;color:var(--soft)">Lo de hoy</div><div class="caja">${c.hoy.map((x) => fila(...x)).join('')}</div></div></div>`); barra.style.zIndex = estado.style.zIndex = inicio.style.zIndex = 30; }
const TACHE = `<div style="position:absolute;right:16px;top:67px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:24px;color:var(--soft)">${io('cerrar')}</div>`;
manana.insertAdjacentHTML('beforeend', TACHE); fin.querySelector('.listo').remove(); fin.style.top = '734px';
const mapaX = el(`<div class="capa" style="z-index:8">${TACHE}</div>`);
const BARRAS = [6, 12, 20, 34, 58, 100, 74, 40, 22];
const MOMENTO = {
  vieron: { arriba: `<div style="display:flex;align-items:flex-end;justify-content:center;gap:16px;height:150px">${BARRAS.map((h, i) => `<div style="width:14px;height:${h * 1.4}px;border-radius:4px 4px 0 0;background:${i === 5 ? 'var(--accent)' : 'var(--text)'};opacity:${i === 5 ? 1 : 0.2 + h / 220}"></div>`).join('')}</div>`, t: ['18 personas', 'ya te vieron.'], d: 'Tu mejor hora: 13:00 a\u00a014:00', a: 'Ver mis números' },
  fijo: { papel: 1, t: ['Tu menú', 'quedó fijo.'], d: 'Cámbialo cuando quieras en\u00a0Menús', a: 'Agregar algo de hoy' },
}[Q.get('momento')];
if (MOMENTO) { const c = MOMENTO; el(`<div class="capa" style="z-index:20;background:var(--bg)"><div style="position:absolute;left:0;right:0;top:${c.papel ? 110 : 250}px">${c.papel ? `<div class="papel" style="width:361px;margin:0 auto;zoom:.74"></div>` : c.arriba}</div><div class="ed" style="position:absolute;left:0;right:0;top:${c.papel ? 520 : 440}px;text-align:center;font-size:44px;line-height:54px">${c.t.join('<br>')}</div><div class="t15 soft" style="position:absolute;left:0;right:0;top:${c.papel ? 640 : 560}px;text-align:center">${c.d}</div>${TACHE}<div style="position:absolute;left:16px;right:16px;top:734px"><div class="boton a sin">${c.a}</div></div></div>`); if (c.papel) tel.querySelector('.papel').append(manana.querySelector('.hoja').cloneNode(true)); estado.style.zIndex = inicio.style.zIndex = 30; }
if (Q.has('completa')) [barra, piso, luz].forEach((n) => { n.style.display = 'none'; });

// Coordenadas de la foto original (5456 × 3632).
const CA = { x: 2860, y: 910, w: 1300, h: 1620 }, FO = { x: 2500, y: 0, w: 2138, h: 3632 }, CE = [3511, 1712];
const MARCO = [[132, 86], [1130, 78], [1172, 1414], [212, 1502]], ADENTRO = [[172, 96], [1086, 92], [1126, 1384], [248, 1456]];
const CARTULINA = [[133, 89], [560, 83], [1128, 80], [1126, 400], [1127, 640], [1134, 880], [1145, 1150], [1150, 1330], [1171, 1408], [700, 1461], [213, 1501], [197, 1200], [181, 900], [161, 620], [146, 360]];
const REN = [
  ['Antojitos', [182, 170], [912, 156], 122, 0], ['mexicanos', [372, 305], [1076, 292], 120, 0],
  ['Pambazos', [282, 468], [984, 474], 112, 1], ['Quesadillas', [284, 608], [1096, 567], 96, 1], ['Gorditas', [290, 734], [902, 700], 102, 1],
  ['Flautas', [274, 864], [844, 838], 104, 1], ['Tostadas', [292, 988], [804, 966], 104, 1], ['Refrescos', [276, 1099], [828, 1070], 88, 1],
  ['¡Buen provecho!', [250, 1216], [1054, 1146], 104, 2], ['Pase al fondo, junto a', [256, 1348], [1018, 1281], 72, 2], ['la reja negra. Núm. 5', [278, 1430], [1012, 1360], 64, 2],
].map(([texto, a, b, h, tipo], i) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]), w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -Math.sin(g) * h / 2, ny = Math.cos(g) * h / 2; return { texto, tipo, i, g, w, h, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q: [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]] }; });
const PLATOS = REN.filter((r) => r.tipo === 1);
const carga = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; });
let lejos, cartel, apagada, letras, celdas;
const dentro = (x, y, q) => { let si = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si; } return si; };
const aire = (q, d) => { const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2; return q.map(([x, y]) => [x + Math.sign(x - cx) * d, y + Math.sign(y - cy) * d]); };
const traza = (c, q) => { c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const GORDO = +(Q.get('gordo') || 3.5), RELLENO = +(Q.get('relleno') || 0.34), CORTE = +(Q.get('corte') || 120), COL = +(Q.get('col') || 78), FIL = Math.round(COL * 1.02), cw = CA.w / COL, ch = CA.h / FIL, ABC = 'PAMBAZOSQUESADILLASGORDITASFLAUTASTOSTADASREFRESCOS', NARANJA = Q.has('naranja');
function letra(c, e, l, a) {
  const n = e.tinta, x = (e.x + 0.5) * cw, y = (e.y + 0.54) * ch;
  if (n < 0.9) { c.font = `400 ${ch * 0.86}px NM`; c.globalAlpha = a * (NARANJA ? 0.62 : 0.2) * (1 - n) * e.orilla; c.fillStyle = NARANJA ? '#FF6A3D' : '#F3F3F0'; c.fillText(l, x, y); }
  if (n > 0.12) { c.globalAlpha = a * n * 0.4; c.fillStyle = '#F3F3F0'; c.fillRect(e.x * cw, e.y * ch, cw + 0.5, ch + 0.5); c.font = `600 ${ch * 1.04}px NM`; c.globalAlpha = a * Math.min(1, n * 1.15); c.fillStyle = '#F3F3F0'; c.fillText(l, x, y); }
}
const luces = [];
const mira = (n, t) => { const de = T.barre + n * 0.3; return S(t, de - 0.06, de + 0.1) * (1 - S(t, de + 0.3, de + 0.75)); };
function haceLuces() {
  REN.forEach((r) => {
    const E = 0.5, lona = () => { const o = document.createElement('canvas'); o.width = CA.w * E; o.height = CA.h * E; const c = o.getContext('2d'); c.scale(E, E); return [o, c]; };
    const [m, a] = lona(); a.shadowColor = '#fff'; a.shadowBlur = 16; a.shadowOffsetX = 2000; a.translate(r.c[0] - 2000 / E, r.c[1]); a.rotate(r.g); a.fillStyle = '#fff'; a.beginPath(); a.roundRect(-r.w / 2 + 2, -r.h / 2 + 6, r.w - 4, r.h - 12, 26); a.fill();
    const hace = (color) => { const [o, c] = lona(); c.drawImage(cartel, 0, 0, CA.w, CA.h); c.globalCompositeOperation = 'multiply'; c.fillStyle = color; c.fillRect(0, 0, CA.w, CA.h); c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0, CA.w, CA.h); return o; };
    luces[r.i] = [hace('#CFCAC0'), hace('#FF8A5C')];
  });
}
function haceApagada() { haceLuces(); apagada = document.createElement('canvas'); apagada.width = CA.w; apagada.height = CA.h; const c = apagada.getContext('2d'); c.filter = 'saturate(.26) brightness(.5) contrast(.96)'; c.drawImage(cartel, 0, 0); }
function haceLetras() {
  // La tinta de verdad, a todo detalle: las letras encendidas se ven sólo donde hubo plumón.
  const m = document.createElement('canvas'); m.width = CA.w; m.height = CA.h; const c = m.getContext('2d', { willReadFrequently: true }); c.filter = 'blur(1.2px)'; c.drawImage(cartel, 0, 0); c.filter = 'none';
  const im = c.getImageData(0, 0, CA.w, CA.h), d = im.data, tinta = new Uint8ClampedArray(CA.w * CA.h);
  for (let i = 0, n = 0; i < d.length; i += 4, n++) { const r = d[i], l = r * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; tinta[n] = 255 * L((CORTE - l) / 44); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = tinta[n]; }
  c.putImageData(im, 0, 0);
  const gorda = document.createElement('canvas'); gorda.width = CA.w; gorda.height = CA.h; const g = gorda.getContext('2d'); g.save(); traza(g, ADENTRO); g.clip(); for (const [a, b] of [[0, 0], [-GORDO, 0], [GORDO, 0], [0, -GORDO], [0, GORDO], [-GORDO * 0.7, -GORDO * 0.7], [GORDO * 0.7, GORDO * 0.7], [GORDO * 0.7, -GORDO * 0.7], [-GORDO * 0.7, GORDO * 0.7]]) g.drawImage(m, a, b); g.restore();
  celdas = [];
  for (let y = 0; y < FIL; y++) for (let x = 0; x < COL; x++) { const px = (x + 0.5) * cw, py = (y + 0.5) * ch; if (!dentro(px, py, CARTULINA)) continue; const r = REN.find((q) => dentro(px, py, aire(q.q, 8))), p = r ? r.texto.toUpperCase().replace(/[^A-ZÚ]/g, '') : ABC; celdas.push({ x, y, tinta: tinta[Math.floor(py) * CA.w + Math.floor(px)] / 255, l: p[(x + y * 7) % p.length] }); }
  const E = 1.5, hoja = () => { const o = document.createElement('canvas'); o.width = CA.w * E; o.height = CA.h * E; const t = o.getContext('2d'); t.scale(E, E); t.textAlign = 'center'; t.textBaseline = 'middle'; return [o, t]; };
  const [claras, a] = hoja(); a.fillStyle = `rgba(243,243,240,${RELLENO})`; a.fillRect(0, 0, CA.w, CA.h); a.font = `600 ${ch * 1.06}px NM`; a.fillStyle = '#F3F3F0'; for (const e of celdas) a.fillText(e.l, (e.x + 0.5) * cw, (e.y + 0.54) * ch); a.globalCompositeOperation = 'destination-in'; a.drawImage(gorda, 0, 0);
  const [todas, b] = hoja(); b.font = `400 ${ch * 0.9}px NM`; b.fillStyle = NARANJA ? 'rgba(255,106,61,.6)' : 'rgba(243,243,240,.2)'; for (const e of celdas) b.fillText(e.l, (e.x + 0.5) * cw, (e.y + 0.54) * ch); b.globalCompositeOperation = 'destination-out'; b.drawImage(gorda, 0, 0); b.globalCompositeOperation = 'source-over'; b.drawImage(claras, 0, 0, CA.w, CA.h);
  letras = todas;
}
// Cuatro esquinas redondeadas, las de la cámara de la app.
function esquinas(q, largo, grueso, alfa, radio, color = '#fff') {
  if (alfa <= 0.01) return; k.globalAlpha = alfa; k.strokeStyle = color; k.lineWidth = grueso; k.lineJoin = 'round'; k.lineCap = 'round'; k.beginPath();
  for (let i = 0; i < 4; i++) {
    const p = q[i], a = q[(i + 3) % 4], b = q[(i + 1) % 4], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), A = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], B = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb], ga = Math.min(largo, la * 0.36), gb = Math.min(largo, lb * 0.36), r = Math.min(radio, ga * 0.8, gb * 0.8);
    k.moveTo(p[0] + A[0] * ga, p[1] + A[1] * ga); k.lineTo(p[0] + A[0] * r, p[1] + A[1] * r); k.quadraticCurveTo(p[0], p[1], p[0] + B[0] * r, p[1] + B[1] * r); k.lineTo(p[0] + B[0] * gb, p[1] + B[1] * gb);
  }
  k.stroke(); k.globalAlpha = 1;
}
const caminoR = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const revuelto = (texto, n, t) => [...texto].map((c, i) => (i < n || c === ' ' ? c : ABC[(i * 7 + Math.floor(t * 18) * 13) % ABC.length].toLowerCase())).join('');

// ── Tiempos (segundos) ──
const T = { ve: 0.3, lee0: 0.95, toca1: 3.0, abre: 3.25, foto: 5.05, baja: 5.3, lee: 5.95, barre: 7.5, barreF: 9.5, vuela: 9.75, editor: 10.3, toca2: 11.7, mapa: 11.95, cae: 13.75, dice: 14.1, toca3: 17.6, cierra: 17.8, otro: 20.6, toca4: 22.4, toca5: 23.6, dobla: 23.8, FIN: 27 };
window.T = T;

function dibujaOjo(t) {
  const queda = 1 - S(t, T.vuela + 0.05, T.vuela + 0.5); ver(ojo, queda); if (queda <= 0.001) return;
  const abre = S(t, T.abre, T.abre + 0.62), baja = S(t, T.baja, T.baja + 0.7), pulso = Math.sin(t * 1.7) * 1.2 * abre * (1 - baja), pulsoY = Math.cos(t * 1.3) * 1.4 * abre * (1 - baja);
  const V0 = { z: 0.278, x: 196.5, y: 375 }, V1 = { z: 0.247, x: 196.5 + pulso, y: 392 + pulsoY }, V2 = { z: 0.318, x: 196.5, y: 352 };
  const v = { z: M(M(V0.z, V1.z, abre), V2.z, baja), x: M(M(V0.x, V1.x, abre), V2.x, baja), y: M(M(V0.y, V1.y, abre), V2.y, baja) };
  const tx = v.x - CE[0] * v.z, ty = v.y - CE[1] * v.z, P = ([x, y]) => [(x + CA.x) * v.z + tx, (y + CA.y) * v.z + ty], q = (a) => a.map(P);
  const R = [M(16, 0, abre), M(135, 0, abre), M(361, 393, abre), M(480, 852, abre), M(18, 55, abre)];
  k.setTransform(DPR, 0, 0, DPR, 0, 0); k.clearRect(0, 0, 393, 852); k.save(); caminoR(k, ...R); k.clip(); k.fillStyle = '#0A0B0D'; k.fillRect(0, 0, 393, 852);
  const fuera = S(t, T.barreF + 0.05, T.vuela + 0.15);
  // La calle: enfocada en el cartel, apagada mientras lee.
  const lee = S(t, T.baja, T.baja + 0.6), enciende = S(t, T.ve, T.ve + 0.6), vivo = S(t, T.abre, T.abre + 0.5) * (1 - lee);
  const velo = M(M(0.62, 0.1, vivo), 0.93, lee) + 0.07 * S(t, T.barre, T.barreF);
  const X = FO.x * v.z + tx, Y = ty, W = FO.w * v.z, H = FO.h * v.z;
  k.drawImage(lejos, X, Y, W, H); k.globalAlpha = L(velo) * M(0.5, 1, enciende); k.fillStyle = '#0A0B0D'; k.fillRect(0, 0, 393, 852); k.globalAlpha = 1;
  const barre = L((t - T.barre) / (T.barreF - T.barre)), yb = M(30, 1545, barre), veloC = M(M(1, 0, vivo), 1, lee) * M(0.35, 1, enciende);
  k.save(); k.translate(CA.x * v.z + tx, CA.y * v.z + ty); k.scale(v.z, v.z); traza(k, CARTULINA); k.clip();
  if (true) {
    k.drawImage(cartel, 0, 0, CA.w, CA.h); k.globalAlpha = veloC; k.drawImage(apagada, 0, 0, CA.w, CA.h); k.globalAlpha = 1;
    REN.forEach((r) => { const a = encendido(r, t); if (a > 0.01) { k.globalAlpha = a * 0.8; k.drawImage(luces[r.i][0], 0, 0, CA.w, CA.h); k.globalAlpha = 1; } });
  }
  PLATOS.forEach((r, n) => { const a = mira(n, t) * (1 - fuera); if (a > 0.01) { k.globalAlpha = a; k.drawImage(luces[r.i][1], 0, 0, CA.w, CA.h); k.globalAlpha = 1; } });
  k.restore(); k.globalAlpha = 1;
  if (false) { const a = P([M(132, 212, (yb - 86) / 1416), yb]), b = P([M(1130, 1172, (yb - 78) / 1336), yb]), g = k.createLinearGradient(0, a[1] - 46, 0, a[1]); g.addColorStop(0, 'rgba(255,106,61,0)'); g.addColorStop(1, 'rgba(255,106,61,.34)'); k.fillStyle = g; k.fillRect(a[0], a[1] - 46, b[0] - a[0], 46); k.fillStyle = '#FF6A3D'; caminoR(k, a[0] - 10, a[1] - 1.25, b[0] - a[0] + 20, 2.5, 1.25); k.fill(); }
  // Las esquinas: buscan, encuentran y se quedan.
  const guia = [[37.5, 151], [355.5, 151], [355.5, 630], [37.5, 630]], tarjeta = [[30, 149], [363, 149], [363, 601], [30, 601]], meta = aire(q(MARCO), M(9, 8, abre));
  const halla = O(t, T.ve, T.ve + 0.62), suelta = S(t, T.abre + 0.05, T.abre + 0.6), vuelve = O(t, T.abre + 0.95, T.abre + 1.4);
  const esq = meta.map((e, i) => { const c0 = [M(tarjeta[i][0], e[0], halla), M(tarjeta[i][1], e[1], halla)], c1 = [M(c0[0], guia[i][0], suelta), M(c0[1], guia[i][1], suelta)]; return [M(c1[0], e[0], vuelve), M(c1[1], e[1], vuelve)]; });
  esquinas(esq, M(26, 28, abre), 2.5, (1 - S(t, T.barreF - 0.3, T.barreF + 0.1)), 9);
  REN.forEach((r) => { const a = marcado(r, t); if (a[0] <= 0.01) return; const c = q(r.q), cx = (c[0][0] + c[2][0]) / 2, cy = (c[0][1] + c[2][1]) / 2, s = M(1.16, 1, a[1]), y0 = (r.q[0][1] + r.q[2][1]) / 2; esquinas(aire(c.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s]), 3.5), 7, 1.5, a[0], 2.5, r.tipo === 1 && t >= T.barre + (r.i - 2) * 0.3 && t < T.barre + (r.i - 1) * 0.3 ? '#FF6A3D' : '#fff'); });
  k.restore();
}
// En la tarjeta, sólo los platillos; al leer, todo y luego los platillos.
function encendido(r, t) {
  const n = r.i - 2; let a = 0;
  if (t < T.abre + 0.3) a = r.tipo === 1 ? S(t, T.lee0 + n * 0.09, T.lee0 + 0.25 + n * 0.09) * (1 - S(t, T.abre, T.abre + 0.3)) : 0;
  else if (t > T.lee - 0.1) { const de = T.lee + r.i * 0.11; a = S(t, de, de + 0.16) * (r.tipo === 1 ? 1 : M(0.8, 0, S(t, de + 0.3, de + 0.7))); }
  return a;
}
function marcado(r, t) {
  const n = r.i - 2;
  if (t < T.abre + 0.3) return r.tipo === 1 ? [L((t - T.lee0 - n * 0.09) / 0.06) * (1 - S(t, T.abre, T.abre + 0.25)), O(t, T.lee0 + n * 0.09, T.lee0 + 0.35 + n * 0.09)] : [0, 0];
  if (t > T.lee - 0.1) { const de = T.lee + r.i * 0.11; return [L((t - de) / 0.05) * (r.tipo === 1 ? 1 : 1 - S(t, de + 0.3, de + 0.7)), O(t, de, de + 0.3)]; }
  return [0, 0];
}

// ── Mapa ──
let semilla = 11; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
const YO = (window.ESQUINAS || []).find(([x, y]) => x === 1289 && y === 929) || [1289, 929];
const OTROS = (window.ESQUINAS || []).filter(([x, y]) => Math.hypot(x - YO[0], y - YO[1]) > 60).filter(() => azar() < 0.16);
function dibujaMapa(t) {
  const on = t >= T.mapa - 0.05 && t < T.otro + 0.5; mapa.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
  const llega = S(t, T.mapa, T.mapa + 2.1), cierra = S(t, T.cierra, T.cierra + 0.75), esc = 0.36 * Math.pow(1.02 / 0.36, llega) * M(1, 0.82, cierra), cx = 196.5, cy = M(M(426, 388, 1), 225, cierra);
  const R = [M(0, 16, cierra), M(0, 135, cierra), M(393, 361, cierra), M(852, 180, cierra), M(55, 18, cierra)];
  km.setTransform(DPR, 0, 0, DPR, 0, 0); km.clearRect(0, 0, 393, 852); km.save(); km.beginPath(); if (cierra < 1) km.roundRect(...R); else km.roundRect(R[0], R[1], R[2], R[3], [18, 18, 0, 0]); km.clip();
  const c = CLARO ? { tierra: '#ECEBE4', parque: '#DFE2D6', a: '#F6F5F1', b: '#FFFFFF', c: '#FFFFFF', otro: '#8E8E89' } : { tierra: '#121316', parque: '#171B1A', a: '#1F2126', b: '#282B31', c: '#343840', otro: '#7F7F7F' };
  km.fillStyle = c.tierra; km.fillRect(0, 0, 393, 852); km.save(); km.translate(cx - YO[0] * esc, cy - YO[1] * esc); km.scale(esc, esc); km.lineCap = km.lineJoin = 'round'; km.fillStyle = c.parque; km.fill(pP);
  const g = (a, b) => M(a, b, llega) / esc; for (const [p, col, w] of [[pC, c.a, g(0.9, 4)], [pM, c.b, g(1.6, 7)], [pG, c.c, g(2.8, 11)]]) { km.strokeStyle = col; km.lineWidth = w; km.stroke(p); } km.restore();
  const X = ([x, y]) => [cx + (x - YO[0]) * esc, cy + (y - YO[1]) * esc];
  km.fillStyle = c.otro; for (const o of OTROS) { const [x, y] = X(o); if (x < -9 || x > 402 || y < -9 || y > 861) continue; km.globalAlpha = 0.9; km.beginPath(); km.arc(x, y, M(2.4, 5, llega), 0, 6.3); km.fill(); } km.globalAlpha = 1;
  // El piso de la celebración: la ciudad se va a negro con curva, para que se lea.
  const noche = CLARO ? '248,248,245' : '10,11,13', baja = (y0, y1, a) => { const gr = km.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 12; i++) { const u = i / 12, e = u * u * u * (u * (u * 6 - 15) + 10); gr.addColorStop(u, `rgba(${noche},${(e * a).toFixed(3)})`); } km.fillStyle = gr; km.fillRect(0, Math.min(y0, y1), 393, 852); };
  const f = 1 - cierra; if (f > 0.01) { baja(430, 640, 0.97 * f); const gr = km.createLinearGradient(0, 110, 0, 0); for (let i = 0; i <= 8; i++) { const u = i / 8; gr.addColorStop(u, `rgba(${noche},${(0.7 * f * u * u * (3 - 2 * u)).toFixed(3)})`); } km.fillStyle = gr; km.fillRect(0, 0, 393, 110); }
  // Mi punto.
  const cae = O(t, T.cae, T.cae + 0.5), ac = CLARO ? '242,97,47' : '255,106,61'; if (cae > 0) {
    for (let i = 0; i < 2; i++) { const u = ((t - T.cae) / 2.4 + i * 0.5) % 1, viva = t > T.cae + i * 1.2 ? 1 : 0, r = M(10, M(104, 62, cierra), 1 - Math.pow(1 - u, 2.2)); km.globalAlpha = viva * 0.3 * Math.pow(1 - u, 1.5); km.fillStyle = `rgb(${ac})`; km.beginPath(); km.arc(cx, cy, r, 0, 6.3); km.fill(); }
    km.globalAlpha = 0.2 * cae; km.beginPath(); km.fillStyle = `rgb(${ac})`; km.arc(cx, cy, 22 * cae, 0, 6.3); km.fill(); km.globalAlpha = 1;
    km.fillStyle = CLARO ? '#fff' : '#0A0B0D'; km.beginPath(); km.arc(cx, cy, 12 * M(2.2, 1, cae) * M(1, 0.84, cierra), 0, 6.3); km.globalAlpha = cae; km.fill(); km.fillStyle = `rgb(${ac})`; km.beginPath(); km.arc(cx, cy, 9 * M(2.2, 1, cae) * M(1, 0.84, cierra), 0, 6.3); km.fill(); km.globalAlpha = 1;
  }
  km.restore();
}

function cuadro(t) {
  const enHoy1 = 1 - S(t, T.abre, T.abre + 0.25), publicado = S(t, T.cierra + 0.35, T.cierra + 0.9), otro = S(t, T.otro, T.otro + 0.4);
  // Hoy, nuevo
  ver(nuevo, enHoy1); nuevo.querySelector('.boton').style.transform = `scale(${1 - 0.03 * toca(t, T.toca1)})`; nuevo.querySelector('.boton').style.opacity = 1 - 0.15 * toca(t, T.toca1);
  dibujaOjo(t); dibujaMapa(t); ver(filo, 1 - S(t, T.abre, T.abre + 0.1));
  // Cámara
  const ui = S(t, T.abre + 0.4, T.abre + 0.75) * (1 - S(t, T.foto + 0.05, T.foto + 0.3)); ver(camUI, ui); camUI.querySelector('.obt').style.transform = `scale(${1 - 0.14 * toca(t, T.foto - 0.05)})`;
  ver(destello, 0.9 * L((t - T.foto) / 0.05) * (1 - S(t, T.foto + 0.06, T.foto + 0.34)));
  // Leyendo
  const ly = S(t, T.baja + 0.3, T.baja + 0.7) * (1 - S(t, T.barreF, T.barreF + 0.25)); ver(leyendo, ly); const pal = leyendo.querySelector('.pal'); { const n = L(Math.floor((t - T.lee) / 0.11), -1, REN.length - 1); let r = REN[n], de = T.lee + n * 0.11; if (t > T.barre) { const j = L(Math.floor((t - T.barre) / 0.3), 0, PLATOS.length - 1); r = PLATOS[j]; de = T.barre + j * 0.3; } pal.textContent = n < 0 ? '' : revuelto(r.texto, Math.floor(((t - de) / 0.16) * r.texto.length), t); }
  // Editor: cada palabra viaja del cartel a su renglón
  const envia = Math.pow(L((t - T.mapa) / 0.5), 2.4), ed = t < T.mapa + 0.6 ? S(t, T.vuela + 0.1, T.editor + 0.15) : 0; ver(editor, ed); editor.style.transform = `translateY(${-900 * envia}px)`; editor.querySelectorAll('.ren').forEach((r, i) => { const a = S(t, T.vuela + 0.35 + i * 0.05, T.vuela + 0.7 + i * 0.05); r.style.opacity = a; }); const pub = editor.querySelector('.pub'); pub.style.transform = `scale(${1 - 0.04 * toca(t, T.toca2)})`; pub.style.opacity = 1 - 0.15 * toca(t, T.toca2);
  nombres.forEach((n, i) => { const r = PLATOS[i], z = 0.318, tx = 196.5 - CE[0] * z, ty = 352 - CE[1] * z, a = [((r.q[0][0] + r.q[3][0]) / 2 + 8 + CA.x) * z + tx, ((r.q[0][1] + r.q[3][1]) / 2 + CA.y) * z + ty], b = [72, 274.5 + i * 68], u = S(t, T.vuela + 0.02 + i * 0.05, T.vuela + 0.62 + i * 0.05), e0 = ((r.w - 20) * z) / (n.ancho ||= n.offsetWidth), sube = M(0, -900, envia); n.style.transform = `translate(${M(a[0], b[0], u)}px,${M(a[1], b[1], u) - 10.5 + sube}px) rotate(${M(r.g, 0, u)}rad) scale(${Math.exp(M(Math.log(e0), 0, u))})`; ver(n, S(t, T.barreF + 0.02 + i * 0.03, T.barreF + 0.2 + i * 0.03) * (t < T.mapa + 0.6 ? 1 : 0)); });
  // Ya estás en el mapa
  const cierra = S(t, T.cierra, T.cierra + 0.75), sale = 1 - S(t, T.cierra, T.cierra + 0.25);
  const rt = S(t, T.cae + 0.25, T.cae + 0.7); ver(rotulo, rt * (1 - S(t, T.otro, T.otro + 0.3))); rotulo.style.transform = `translateY(${M(388, 225, cierra) + M(24, 16, cierra) + (1 - rt) * 8}px)`; rotulo.firstElementChild.style.fontSize = `${M(17, 15, cierra)}px`; rotulo.querySelector('.res').style.opacity = 1 - S(t, T.cierra, T.cierra + 0.3);
  ver(estas, t > T.dice ? sale : 0); estas.querySelectorAll('.li').forEach((l, i) => { l.style.transform = `translateY(${(1 - O(t, T.dice + i * 0.1, T.dice + 0.75 + i * 0.1)) * 110}%)`; });
  const f = S(t, T.dice + 0.6, T.dice + 1); ver(fin, f * sale); fin.style.transform = `translateY(${(1 - f) * 10}px)`; ver(mapaX, f * sale);
  // Hoy, ya publicado
  ver(caja, publicado * (1 - otro)); caja.querySelector('.fila').style.opacity = S(t, T.cierra + 0.5, T.cierra + 0.9); ver(orilla, publicado * (1 - otro)); ver(mandar, S(t, T.cierra + 0.65, T.cierra + 1.1) * (1 - otro)); mandar.style.transform = `translateY(${(1 - S(t, T.cierra + 0.65, T.cierra + 1.1)) * 12}px)`;
  const dia = S(t, T.otro, T.otro + 0.45); fecha.querySelector('.dias').style.transform = `translateY(${-18 * dia}px)`; ver(fecha, Math.max(enHoy1, S(t, T.cierra + 0.4, T.cierra + 0.8)));
  // Mañana
  const hj = manana.querySelector('.hoja'), cu = manana.querySelector('.cuerpo'); ver(manana, t > T.otro + 0.1 && t < T.dobla + 0.55 ? 1 : 0); cu.style.transform = `translateY(${(1 - O(t, T.otro + 0.15, T.otro + 1)) * 640 - 820 * Math.pow(L((t - T.dobla) / 0.5), 2.4)}px)`; manana.firstElementChild.style.opacity = S(t, T.otro + 0.25, T.otro + 0.7) * (1 - S(t, T.dobla, T.dobla + 0.2)); manana.querySelector('.par').style.opacity = manana.querySelector('.par + div').style.opacity = 1 - S(t, T.dobla, T.dobla + 0.18);
  manana.querySelectorAll('.pl').forEach((p, i) => { const mio = Q.get('caso') ? !!p.dataset.no : i === 2, u = mio ? (Q.get('caso') ? 1 : S(t, T.toca4 + 0.05, T.toca4 + 0.3)) : 0; p.querySelector('span').style.backgroundSize = `${u * 100}% 1.5px`; p.querySelector('.nom').style.color = `rgba(17,18,20,${M(1, 0.42, u)})`; const pr = p.querySelector('.pre'); pr.dataset.v ??= pr.textContent; const no = u > 0.5; if (pr.textContent !== (no ? 'Hoy no' : pr.dataset.v)) pr.textContent = no ? 'Hoy no' : pr.dataset.v; pr.style.color = no ? '#6F6F6A' : ''; pr.style.opacity = mio ? Math.abs(u * 2 - 1) : 1; });
  const bp = manana.querySelector('.boton.a'); bp.style.transform = `scale(${1 - 0.03 * toca(t, T.toca5)})`; bp.style.opacity = 1 - 0.15 * toca(t, T.toca5);
  
  // Con gente
  const ge = S(t, T.dobla + 0.35, T.dobla + 0.8); ver(gente, ge); gente.style.transform = `translateY(${(1 - ge) * 14}px)`; const hora = t < T.otro + 0.25 ? '9:41' : t < T.dobla + 0.7 ? '8:05' : '14:20'; if (estado.firstElementChild.textContent !== hora) estado.firstElementChild.textContent = hora; { const n = Math.round(M(0, 18, O(t, T.dobla + 0.5, T.dobla + 2))); gente.querySelector('.num').textContent = n; }
  // Barra, piso, estado
  const conBarra = Math.max(1 - S(t, T.abre, T.abre + 0.35), S(t, T.cierra + 0.35, T.cierra + 0.85)); ver(barra, conBarra); ver(piso, conBarra); ver(luz, conBarra);
  const sobreFoto = t > T.abre + 0.3 && t < T.editor; estado.style.color = sobreFoto ? '#fff' : ''; inicio.style.color = sobreFoto ? '#fff' : '';
  // El dedo
  const dedo = [[T.toca1, 196, 652], [T.foto - 0.05, 196.5, 758], [T.toca2, 323, 91], [T.toca3, 196, 762], [T.toca4, 92, 191 + 62 + 2 * 44 + 24], [T.toca5, 250, 0]].map(([a, x, y]) => [a, x, y || 191 + hj.offsetHeight + 12 + 25]); let d = 0; if (!Q.has('sindedo')) for (const [a, x, y] of dedo) { const u = S(t, a - 0.28, a - 0.06) * (1 - S(t, a + 0.16, a + 0.38)); if (u > d) { d = u; toque.style.left = `${x}px`; toque.style.top = `${y}px`; toque.style.transform = `scale(${M(1.35, 1, S(t, a - 0.28, a - 0.02)) - 0.14 * toca(t, a)})`; } } toque.style.opacity = d;
}
const toca = (t, a) => S(t, a - 0.05, a + 0.04) * (1 - S(t, a + 0.1, a + 0.26));
window.listo = (async () => { [lejos, cartel] = await Promise.all([carga('cam-lejos.jpg'), carga('cartel.jpg')]); haceApagada(); await Promise.all(['400 16px NM', '600 16px NM', '44px EN', '22px IO', '22px PG'].map((f) => document.fonts.load(f))); haceLetras(); cuadro(+(Q.get('t') || 0)); return 'listo'; })();
window.cuadro = cuadro;
