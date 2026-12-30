"""Parte 2 del libro (Fundamentos), una idea por página: texto que afirma a la izquierda y, a la
derecha, la pieza recreada con su anatomía. Reemplaza las secciones viejas en artifacts/patio-sistema.html."""
import re, pathlib
BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts/patio-sistema.html'
s = BOOK.read_text(encoding='utf-8')

def sec(sid):
    i = s.index(f'<section class="pg" id="{sid}"'); j = s.index('</section>', i) + len('</section>')
    return i, j, s[i:j]

def grab(html, start, end='</div>\n'):
    """El bloque que empieza en `start` (hasta su fin de línea)."""
    i = html.index(start); j = html.index('\n', i)
    return html[i:j]

def lee(intro, rules):
    li = ''.join(f'<li><b>{b}</b>{t}</li>' for b, t in rules)
    return f'<div class="lee"><p class="in">{intro}</p><ul class="rl">{li}</ul></div>'

def page(pid, b, rest, intro, rules, fig, extra=''):
    return (f'<section class="pg" id="{pid}" data-part="2">\n  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            f'  <div class="head"><p class="ey"></p><h2 class="hl"><b>{b}</b> {rest}</h2></div>\n  {lee(intro, rules)}\n  {fig}\n{extra}  <span class="pn"></span>\n</section>')

def anat(stage, w, h, pts, left=540, top=236, lw=260):
    """La pieza en grande sobre su fondo (stage) y una línea de cada parte a su definición."""
    n = len(pts); gap = h / n
    lines, labels = [], []
    for k, (x, y, bt, tt) in enumerate(pts):
        ly = gap * k + gap / 2
        lines.append(f'<line x1="{x}" y1="{y}" x2="{w + 28}" y2="{ly}"/><circle cx="{x}" cy="{y}" r="4"/>')
        labels.append(f'<p class="co" style="top:{ly - 10}px;left:{w + 40}px;width:{lw}px"><b>{bt}</b>{tt}</p>')
    svg = f'<svg width="{w + 40}" height="{h}">' + ''.join(lines) + '</svg>'
    return f'<div class="an" style="left:{left}px;top:{top}px;width:{w + 40 + lw}px;height:{h}px"><div class="st" style="width:{w}px;height:{h}px">{stage}</div>{svg}{"".join(labels)}</div>'

def phone(img, cap, ring=None):
    r = f'<i class="ring" style="left:{ring[0]}px;top:{ring[1]}px;width:{ring[2]}px;height:{ring[2]}px"></i>' if ring else ''
    return (f'<div class="where"><div class="z8"><div class="phone"><div class="screen" style="position:relative"><img src="img/tel/{img}" alt="" '
            f'style="width:290px;height:628px;display:block;object-fit:cover">{r}</div></div><p class="cap2">{cap}</p></div></div>')

old = {k: sec(k)[2] for k in ['p-f01', 'p-f04', 'p-f03', 'n-mat', 'n-mov', 'n-acc', 'n-esc']}

# Retícula
f01 = old['p-f01']
hd2 = grab(f01, '<div class="hd2"'); rul = f01[f01.index('<div class="a" style="left:120px;top:268px">'):f01.index('<div class="a" style="left:762.8px')]
vd = grab(f01, '<div class="a" style="left:762.8px')
R1 = page('p-f01', 'Retícula.', 'El texto de toda fila empieza en&nbsp;84.',
  'Toda fila se arma con las mismas medidas, en las dos cuentas y en todas las&nbsp;pantallas.',
  [('El margen es 16.', 'De la orilla de la pantalla a la&nbsp;caja.'),
   ('Adentro, 12.', 'El título del grupo y el recuadro empiezan en&nbsp;28.'),
   ('El recuadro mide 44, con 12 de aire.', 'Por eso el texto empieza en&nbsp;84.')],
  hd2.replace('left:120px;top:244px', 'left:851px;top:236px') + '\n  ' + rul.replace('left:120px;top:268px', 'left:851px;top:260px'))
R2 = page('p-f01b', 'Retícula.', 'Una fila mide 68; entre grupos hay&nbsp;24.',
  'Dentro de un grupo las filas se separan con aire, sin&nbsp;líneas.',
  [('Una fila mide 68.', 'Sin recuadro, 52, y el texto en&nbsp;28.'),
   ('La etiqueta va a 8 de su caja y a 24 de lo de&nbsp;arriba.', 'Con mayúscula inicial, nunca toda en&nbsp;mayúsculas.'),
   ('La pantalla termina con 32.', 'Con letra grande, el recuadro crece hasta 57 y la columna con&nbsp;él.')],
  rul.replace('left:120px;top:268px', 'left:700px;top:236px') + '\n  ' + vd.replace('left:762.8px;top:268px', 'left:1343px;top:236px'))

# Esquinas y contorno
f04 = old['p-f04']
esq = grab(f04, '<div class="a esq"'); air = grab(f04, '<div class="a" style="left:120px;top:452px">'); ctr = grab(f04, '<div class="a" style="left:700px;top:452px;width:340px">')
E1 = page('p-f04', 'Esquinas.', 'Lo que se toca lleva la cuarta parte de su&nbsp;alto.',
  'Un botón de 50 lleva una esquina de 12.5; uno de 36, de&nbsp;9.',
  [('La curva es continua, la de&nbsp;Apple.', 'En todo lo que tiene&nbsp;esquina.'),
   ('Lo redondo es para lo que no es un&nbsp;botón.', 'Personas, círculo de elegir, interruptor, mapa, vidrio y&nbsp;avisos.')],
  esq.replace('class="a esq" style="left:120px;top:224px"', 'class="a esq e3" style="left:896px;top:236px"'))
E2 = page('p-f04b', 'Contorno.', 'Un punto alrededor de lo que&nbsp;contiene.',
  'La caja, el campo, el buscador y los filtros llevan una línea de 1&nbsp;pt. Las filas, ninguna.',
  [('La línea es la de Apple.', '12&nbsp;% de negro en claro, de blanco en&nbsp;oscuro.'),
   ('Lo que flota lleva un filo de 20&nbsp;%.', 'Hojas, menús y la barra de&nbsp;abajo.'),
   ('Lo iluminado usa un solo gris.', 'Fila tocada o elegida, segundo botón, riel y botón&nbsp;apagado.')],
  air.replace('left:120px;top:452px', 'left:560px;top:236px') + '\n  ' + ctr.replace('left:700px;top:452px;width:340px', 'left:1140px;top:236px;width:340px'))

# Recuadros e íconos
f03 = old['p-f03']
tl = grab(f03, '<div class="a tl"'); ic = grab(f03, '<div class="a ic"')
I1 = page('p-f03', 'Recuadros.', 'Cada fila empieza con uno de&nbsp;44.',
  'El recuadro dice de quién o de qué es la fila antes de&nbsp;leerla.',
  [('El lugar muestra su logo.', 'Si no tiene, su foto; si no, el dibujo de su&nbsp;giro.'),
   ('La fecha de hoy va en acento.', 'Las demás, en&nbsp;tinta.'),
   ('La esquina es 11.', 'El filo de un logo o una foto va encima de la&nbsp;imagen.')],
  tl.replace('class="a tl" style="left:120px;top:250px;width:1360px"', 'class="a tl t4" style="left:560px;top:236px;width:920px"'))
I2 = page('p-f03b', 'Íconos.', 'Seis tamaños, uno por&nbsp;lugar.',
  'El tamaño del ícono sale de dónde está, nunca del gusto de la&nbsp;pantalla.',
  [('22 en el recuadro de una fila.', '20 en la barra y los&nbsp;controles.'),
   ('16 en la flecha del final.', '14 y 12 junto a un&nbsp;dato.'),
   ('32 en un vacío, en gris.', 'Siempre de Ionicons, en su versión de&nbsp;línea.')],
  ic.replace('class="a ic" style="left:120px;top:508px;width:1360px"', 'class="a ic i3" style="left:560px;top:236px;width:920px"'))

# Materiales
glass = ('<div class="ph" style="background-image:url(\'img/fotos/1599974579688-8dbdd335c77f.jpg\')"></div>'
         '<span class="gc" style="left:64px;top:184px"><i class="ion">&#xf1a9;</i></span>')
M1 = page('n-mat', 'Materiales.', 'El vidrio es para&nbsp;navegar.',
  'Lo que flota sobre una foto va en vidrio&nbsp;claro.',
  [('El vidrio va solo en lo que&nbsp;flota.', 'Buscador, filtros, barra de abajo y círculos de la&nbsp;ficha.'),
   ('Sobre una foto, el ícono va en&nbsp;blanco.', 'Igual en claro y en&nbsp;oscuro.'),
   ('Un velo de 35&nbsp;% oscurece la foto&nbsp;detrás.', 'El vidrio se lee aunque la foto sea&nbsp;clara.')],
  anat(glass, 260, 500, [(130, 190, 'Vidrio claro', 'Blanco al 10&nbsp;%, desenfoca lo de&nbsp;atrás.'),
                         (194, 232, 'Contorno', '1&nbsp;pt, blanco al 38&nbsp;%.'),
                         (150, 252, 'Ícono', '20&nbsp;pt, en&nbsp;blanco.'),
                         (130, 316, 'Círculo', '44&nbsp;pt, lo que mide el&nbsp;dedo.')], lw=240)
  + '\n  ' + phone('ficha.jpg', '<b>Dónde vive</b> · arriba de la&nbsp;foto', (202, 45, 40)))
bar = ('<div class="ph lt" style="background-image:url(\'img/tel/favoritos.jpg\');background-position:center 58%;background-size:590px auto"></div>'
       '<div class="tb"><span class="on"><i class="ion">&#xf443;</i><em>Mapa</em></span><span><i class="ion">&#xf5e4;</i><em>Hoy</em></span>'
       '<span><i class="ion">&#xf5a8;</i><em>Patios</em></span><span><i class="ion">&#xf4ac;</i><em>Perfil</em></span></div>')
M2 = page('n-mat2', 'Materiales.', 'El contenido va sobre&nbsp;papel.',
  'Filas, cajas y fotos van sobre una superficie lisa, y lo que flota se distingue&nbsp;encima.',
  [('Lo que se lee nunca se&nbsp;desenfoca.', 'Sin vidrio en el&nbsp;contenido.'),
   ('La sombra es solo para lo que se&nbsp;separa.', 'Controles y menús; las hojas y las tarjetas no&nbsp;llevan.'),
   ('Sobre el mapa y las fotos, un velo de&nbsp;abajo.', 'Hasta 18&nbsp;% de negro, que se desvanece sin&nbsp;orilla.')],
  anat(bar, 440, 500, [(330, 210, 'Vidrio normal', 'Desenfoque de 20 en claro, 16 en&nbsp;oscuro.'),
                       (396, 240, 'Filo', '1&nbsp;pt al 20&nbsp;%, encima del&nbsp;vidrio.'),
                       (372, 294, 'Sombra', '8&nbsp;% en claro, 14&nbsp;% en oscuro; radio 12, 4 hacia&nbsp;abajo.'),
                       (74, 272, 'Pestaña elegida', 'Cápsula gris a 4 de la orilla, ícono y nombre en&nbsp;acento.'),
                       (210, 282, 'Alto 56', 'Redonda, flota sobre la&nbsp;lista.')], left=560, lw=300))

# Movimiento
mv = old['n-mov']; demos = re.findall(r'    <div><div class="mv">.*', mv)
btn = grab(mv, '<button class="a gbtn"'); pz = grab(mv, '<p class="pz">', '</p>')
def mvfig(a, b): return f'<div class="a mvg m2" style="left:560px;top:236px;width:920px">\n{a}\n{b}\n  </div>'
V1 = page('n-mov', 'Movimiento.', 'Lo que sigue al dedo lleva&nbsp;resorte.',
  'Lo que respondes con el dedo se mueve con él; lo demás aparece en 200&nbsp;ms.',
  [('Todo cambia en 200&nbsp;ms.', 'Aparecer, iluminar y cambiar de&nbsp;estado.'),
   ('Lo que sigue al dedo no rebota.', 'Arranca con su velocidad y se&nbsp;asienta.')],
  mvfig(demos[0], demos[1]), '  ' + btn + '\n')
V2 = page('n-mov2', 'Movimiento.', 'Mantener y crecer, con los tiempos de&nbsp;iOS.',
  'Mantener presionado y abrir una foto duran medio segundo, como en el&nbsp;iPhone.',
  [('Con Reducir movimiento, nada se&nbsp;desliza.', 'Todo cambia de una vez o se&nbsp;funde.'),
   ('Solo dos cosas se van&nbsp;solas.', 'El aviso de abajo a los 4&nbsp;s y «Deshacer» a los 6&nbsp;s.')],
  mvfig(demos[2], demos[3]), '  ' + pz + '\n')

# Accesibilidad
ac = old['n-acc']; tiles = re.findall(r'<div><div class="ac-t">.*?</div>\s*<h4>', ac, re.S)
def acfig(t): return '<div class="a ac1" style="left:760px;top:236px;width:720px">' + t[len('<div>'):-len('<h4>')].rstrip() + '</div>'
A1 = page('n-acc', 'Accesibilidad.', 'La letra crece y nada se&nbsp;corta.',
  'Cuando el teléfono pide letra más grande, la app crece con él: el texto, el recuadro y la&nbsp;fila.',
  [('Si no cabe, baja a otro&nbsp;renglón.', 'Un dato nunca se corta para que&nbsp;quepa.'),
   ('El texto sobre una foto lleva&nbsp;velo.', 'El gris tenue, solo en&nbsp;datos.')], acfig(tiles[0]))
A2 = page('n-acc2', 'Accesibilidad.', 'VoiceOver lo dice&nbsp;completo.',
  'Cada pieza trae su frase desde que se construye: quién es, dónde está y&nbsp;cuánto.',
  [('Deslizar y mantener son acciones de&nbsp;VoiceOver.', 'Quien no ve la pantalla hace lo mismo que los&nbsp;demás.'),
   ('El contorno lo dibuja el&nbsp;sistema.', 'iOS elige su color; la app no lo&nbsp;cambia.')], acfig(tiles[1]))
A3 = page('n-acc3', 'Accesibilidad.', 'Todo se toca en 44 ×&nbsp;44.',
  'Lo que se dibuja más chico recibe el dedo en 44 puntos; la línea punteada es esa&nbsp;área.',
  [('Lo elegido no depende del&nbsp;color.', 'Lleva también palomita o&nbsp;peso.'),
   ('Lo que borra lo dice.', '«Eliminar», en el rojo de&nbsp;iOS.')], acfig(tiles[2]))

# Escritura
es = old['n-esc']; pairs = re.findall(r'    <div><h4>.*', es)
def wrfig(ps): return '<div class="a wr w3" style="left:560px;top:236px;width:920px">\n' + '\n'.join(ps) + '\n  </div>'
W1 = page('n-esc', 'Escritura.', 'Afirma y habla de&nbsp;barrio.',
  'Patio dice lo que hay, con las palabras de la colonia, y firma con el nombre de quien&nbsp;escribe.',
  [('Se afirma lo que Patio&nbsp;es.', 'Nunca «no es X, es&nbsp;Y».'),
   ('Para invitar, de barrio y con&nbsp;mesura.', '«Tienen promo», nunca «sacan&nbsp;promo».'),
   ('Lo propio lleva tu&nbsp;nombre.', 'Nunca «Tú» como&nbsp;autor.')], wrfig(pairs[0:3]))
W2 = page('n-esc2', 'Escritura.', 'Nunca deja una palabra&nbsp;sola.',
  'Precio, horario, botones y etiquetas se dicen tal cual, y ningún renglón termina con una palabra&nbsp;suelta.',
  [('Mayúscula inicial, nunca todo en&nbsp;mayúsculas.', 'En títulos de grupo, etiquetas y&nbsp;botones.'),
   ('El botón dice qué&nbsp;falta.', 'Di lo que hay o lo que obtienes; sin hacer&nbsp;pensar.')], wrfig(pairs[3:6]))

new = {'p-f01': R1 + '\n' + R2, 'p-f04': E1 + '\n' + E2, 'p-f03': I1 + '\n' + I2, 'n-mat': M1 + '\n' + M2,
       'n-mov': V1 + '\n' + V2, 'n-acc': A1 + '\n' + A2 + '\n' + A3, 'n-esc': W1 + '\n' + W2}
for k, v in new.items():
    i, j, _ = sec(k); s = s[:i] + v + s[j:]

CSS = '''
  /* Una idea por página (30 dic 2026): texto que afirma a la izquierda, la pieza con su anatomía a la derecha. */
  .lee{position:absolute;left:120px;top:236px;width:360px}
  .lee .in{font:400 21px/28px var(--ui);color:var(--ink);margin:0 0 32px}
  .lee .rl li{padding:16px 0;color:var(--soft)}
  .an{position:absolute} .an .st{position:absolute;left:0;top:0;border-radius:18px;overflow:hidden;background:var(--bg)}
  .an svg{position:absolute;left:0;top:0;overflow:visible} .an svg line{stroke:var(--ink);stroke-width:1}
  .an svg circle{fill:#fff;stroke:var(--ink);stroke-width:1.5}
  .an .co{position:absolute;font:400 15px/21px var(--ui);color:var(--soft)} .an .co b{display:block;font-weight:600;color:var(--ink)}
  .an .ph{position:absolute;inset:0;background-size:cover;background-position:center}
  .an .ph:not(.lt):before{content:"";position:absolute;inset:0;background:rgba(0,0,0,.35)}
  .an .gc{position:absolute;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.10);backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);box-shadow:inset 0 0 0 3px rgba(255,255,255,.38);display:grid;place-items:center;color:#fff;font-size:60px}
  .an .tb{position:absolute;left:24px;top:198px;height:84px;padding:6px;border-radius:42px;display:flex;gap:4px;background:rgba(255,255,255,.62);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1.5px rgba(17,18,20,.2),0 6px 18px rgba(0,0,0,.08)}
  .an .tb span{width:87px;border-radius:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#6B6B66}
  .an .tb span.on{background:rgba(17,18,20,.06);color:var(--accent)} .an .tb i{font-size:33px} .an .tb em{font:600 15px/18px var(--ui);font-style:normal}
  .where{position:absolute;right:120px;top:236px}
  .where .ring{position:absolute;border-radius:50%;box-shadow:0 0 0 2px var(--accent)}
  .esq.e3{display:grid;grid-template-columns:repeat(3,176px);gap:32px 28px;align-items:end}
  .tl.t4{grid-template-columns:repeat(4,1fr);gap:40px 24px}
  .ic.i3{grid-template-columns:repeat(3,1fr);gap:40px 24px;border-top:0;padding-top:0}
  .mvg.m2{grid-template-columns:repeat(2,1fr)} .mvg.m2 .mv{height:360px}
  .ac1 .ac-t{height:420px} .ac1 .ac-t>*{zoom:1.25}
  .wr.w3{grid-template-columns:repeat(3,1fr);gap:24px} .wr.w3 h4{font:600 17px/22px var(--ui)}
'''
s = s.replace('</style>', CSS + '</style>', 1)
BOOK.write_text(s, encoding='utf-8')
print('ok')
