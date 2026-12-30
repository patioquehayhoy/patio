"""Parte 8 del libro del sistema, «Crecer» (29 dic 2026, noche). Parco: «dibuja un esquema… de cómo se atraen los clientes, por
email, redes, web… categorízalo», «¿lo de quién trajo a quién es una especie de tag o tracking?» y «verlo en el brand book».
Fuentes: docs/research/canales-y-atribucion-2026-12-29.md (Traction y su Bullseye, Reforge, Paul Graham, SparkToro, Apple,
Google) y los datos de compartir.py (Jev y las apps grandes, ya verificados). Las pantallas son las de compartir.py, exportadas
por libro_pantallas.py a artifacts/img/compartir. Sigue la retícula del libro (Parco, 29 dic): encabezado en 120 y 72, lo de la
página desde 236, la columna de reglas en 1216; la portada va sin el número naranja.
Uso: python3 libro_crecer.py — escribe la parte en artifacts/patio-sistema.html (entre sus marcas, se puede correr otra vez) y
saca una imagen por página en docs/design/libro-crecer-2026-12-29-N.png."""
import re
import subprocess

import planes_tarjetas as pt
import compartir as c

BOOK = pt.ROOT / 'artifacts/patio-sistema.html'
START, END = '<!-- Parte 8 · Crecer -->', '<!-- /Parte 8 -->'
CSS_START, CSS_END = '/* Parte 8 · Crecer */', '/* /Parte 8 */'

CSS = """
  .cr-fig{position:absolute;margin:0}
  .cr-svg{display:block;color:var(--ink);font-family:var(--ui)}
  .cr-svg .h{font-size:13px;font-weight:600;fill:var(--mute)}
  .cr-svg .t{font-size:15px;font-weight:600;fill:var(--ink)}
  .cr-svg .s{font-size:13px;font-weight:400;fill:var(--soft)}
  .cr-svg .b{font-size:13px;font-weight:600;fill:var(--ink)}
  .cr-svg .k{font-size:17px;font-weight:600;fill:var(--ink)}
  .cr-svg .u{font-size:13px;font-weight:400;fill:var(--ink)}
  .cr-shot{width:290px;height:628px;display:block;object-fit:cover}
  .cr-link{position:absolute;font:400 44px/54px var(--ui);color:var(--ink);letter-spacing:-.2px;white-space:nowrap}
  .cr-link span{color:var(--mute)}
  .cr-parts{position:absolute;display:grid;grid-template-columns:200px 1fr;gap:12px 24px;font:400 15px/22px var(--ui);color:var(--soft)}
  .cr-parts b{font-weight:600;color:var(--ink)}
  .cr-lv{position:absolute;display:grid;grid-template-columns:repeat(4,1fr);gap:0 24px}
  .cr-lv div{padding-top:14px;font:400 15px/22px var(--ui);color:var(--soft)}
  .cr-lv b{display:block;color:var(--ink);font-weight:600;margin-bottom:2px}
  .cr-lv .l1,.cr-lv .l2{border-top:2px solid var(--ink)}
  .cr-lv .l3{border-top:2px dashed var(--ink)}
  .cr-lv .l4{border-top:2px dotted var(--mute)}
  .cr-sub{position:absolute;font:600 15px/20px var(--ui);color:var(--mute)}
  .cr-big{position:absolute;display:grid;grid-template-columns:150px 1fr;gap:14px 20px;font:400 13px/18px var(--ui);color:var(--soft)}
  .cr-big b{font:600 15px/18px var(--ui);color:var(--ink)}
  .toc .r{padding:10px 0 12px} /* el sumario ya cuenta ocho partes: cada renglón, 4 más justo */
"""


# ── El esquema: siete caminos, una sola puerta ──
ROWS = [  # (camino, ejemplos, quién lo mueve: Patio, Negocio, Comensal, Creador · a quién trae · cómo se sabe · el centro)
    ('La visita', 'El equipo da de alta a la fonda en su local', (1, 0, 0, 0), 'Negocios', 'solo', True),
    ('WhatsApp', 'El menú del día, grupos y amigos de amigos', (0, 1, 1, 0), 'Los dos', 'solo', True),
    ('En la calle', 'El cartel con QR, la ventana y la mesa', (1, 1, 0, 0), 'Comensales', 'solo', True),
    ('Redes', 'Instagram, TikTok, Facebook y creadores', (1, 1, 1, 1), 'Comensales', 'solo', False),
    ('Correo y trabajo', 'Outlook, Gmail, Teams y LinkedIn', (1, 0, 1, 0), 'Comensales', 'solo', False),
    ('Búsqueda', 'Google, Maps, App Store y Google Play', (0, 0, 1, 0), 'Comensales', 'pregunta', False),
    ('De boca en boca', 'En el mostrador, entre vecinos, capturas', (0, 1, 1, 0), 'Los dos', 'pregunta', False),
]
WHO = [('Patio', 352), ('Negocio', 416), ('Comensal', 480), ('Creador', 544)]
STYLE = {'solo': 'stroke="currentColor" stroke-width="1.5"',
         'pregunta': 'stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"'}
HUB_X, HUB_Y, HUB_W, HUB_H = 740, 140, 204, 164


def bullseye(cx, cy):
    return (f'<circle cx="{cx}" cy="{cy}" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/>'
            f'<circle cx="{cx}" cy="{cy}" r="2.4" fill="currentColor"/>')


def arrow(x1, y1, x2, y2):
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="currentColor" stroke-width="1.5" '
            'marker-end="url(#cr-ah)"/>')


def box(x, y, w, h, lines, accent=False):
    """Una caja del esquema: líneas (clase, texto, cuánto baja) apiladas desde arriba, con 16 de aire a la izquierda."""
    stroke = 'stroke="var(--accent)" stroke-width="2"' if accent else 'stroke="rgba(17,18,20,.16)" stroke-width="1"'
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="#FFFFFF" {stroke}/>']
    ty = y
    for cls, text, dy in lines:
        ty += dy
        if cls == 'rule':
            out.append(f'<line x1="{x + 16}" y1="{ty}" x2="{x + w - 16}" y2="{ty}" stroke="rgba(17,18,20,.12)"/>')
        else:
            out.append(f'<text class="{cls}" x="{x + 16}" y="{ty}">{text}</text>')
    return ''.join(out)


def mapa():
    top, rh = 40, 52
    out = ['<defs><marker id="cr-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
           '<path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>']
    out.append('<text class="h" x="28" y="14">Por dónde llega</text>')
    out += [f'<text class="h" x="{x}" y="14" text-anchor="middle">{n}</text>' for n, x in WHO]
    out.append('<text class="h" x="592" y="14">Trae</text>')
    out.append(f'<text class="h" x="{HUB_X + 16}" y="14">La puerta</text>')
    out.append('<text class="h" x="988" y="14">Dónde abre</text>')
    out.append('<text class="h" x="1192" y="14">Cuándo cuenta</text>')
    out.append('<line x1="0" y1="26" x2="672" y2="26" stroke="rgba(17,18,20,.16)" stroke-width="1"/>')
    for i, (name, ex, who, brings, how, center) in enumerate(ROWS):
        y = top + rh * i
        cy = y + 26
        if i:
            out.append(f'<line x1="28" y1="{y}" x2="672" y2="{y}" stroke="rgba(17,18,20,.08)" stroke-width="1"/>')
        if center:
            out.append(bullseye(9, cy))
        out.append(f'<text class="t" x="28" y="{y + 22}">{name}</text><text class="s" x="28" y="{y + 41}">{ex}</text>')
        out += [f'<circle cx="{x}" cy="{cy}" r="5" fill="currentColor"/>' for (n, x), on in zip(WHO, who) if on]
        out.append(f'<text class="{"s" if brings == "Comensales" else "b"}" x="592" y="{cy + 5}">{brings}</text>')
        end_y = HUB_Y + HUB_H / 2 + (i - 3) * 18
        out.append(f'<path d="M680,{cy} C712,{cy} 712,{end_y} {HUB_X},{end_y}" fill="none" {STYLE[how]}/>')
    out.append(box(HUB_X, HUB_Y, HUB_W, HUB_H, [('k', 'El enlace', 34), ('u', 'patiosabe.com/l/DMRY', 22), ('rule', '', 18),
                                                ('s', 'El QR lleva el mismo', 24), ('s', 'El código, si se escribe', 20),
                                                ('s', 'También /lista/ e /invita/', 20)], accent=True))
    for y, a, b, d in [(140, 'Sin Patio', 'La página y su botón', 'a la tienda'), (232, 'Con Patio', 'La app, en la', 'pantalla exacta')]:
        out.append(box(972, y, 176, 72, [('t', a, 26), ('s', b, 19), ('s', d, 17)]))
        out.append(arrow(HUB_X + HUB_W, y + 36, 970, y + 36))
    out.append(arrow(1148, 176, 1174, 212))
    out.append(arrow(1148, 268, 1174, 232))
    out.append(box(1176, 140, 184, 164, [('t', 'Sigue a la fonda', 36), ('s', 'quien come', 19), ('rule', '', 22),
                                         ('t', 'Publica tres días', 34), ('s', 'el negocio', 19)]))
    legend = [(STYLE['solo'], 'Se cuenta solo: el enlace o el QR dicen quién y de dónde'),
              (STYLE['pregunta'], 'Se pregunta una vez: «¿Cómo conociste Patio?»')]
    for k, (st, text) in enumerate(legend):
        y = 344 + k * 24
        out.append(f'<line x1="{HUB_X}" y1="{y - 4}" x2="{HUB_X + 32}" y2="{y - 4}" {st}/>')
        out.append(f'<text class="s" x="{HUB_X + 44}" y="{y}">{text}</text>')
    out.append(bullseye(HUB_X + 16, 344 + 48 - 4))
    out.append(f'<text class="s" x="{HUB_X + 44}" y="{344 + 48}">El centro del Bullseye: por dónde empezar</text>')
    out.append(f'<circle cx="{HUB_X + 16}" cy="{344 + 72 - 4}" r="5" fill="currentColor"/>')
    out.append(f'<text class="s" x="{HUB_X + 44}" y="{344 + 72}">Quién lo mueve</text>')
    out.append('<path d="M1268,304 V444 H168 V418" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#cr-ah)"/>')
    out.append('<text class="s" x="718" y="470" text-anchor="middle">Y vuelve a empezar: a quien sigue le llega el menú cada día '
               'y lo reenvía; el negocio gana Pro y comparte más.</text>')
    label = ('Cómo llega la gente a Patio. Siete caminos, con quién mueve cada uno y a quién trae; todos llegan al mismo enlace. '
             'Sin Patio abre la página y su botón a la tienda; con Patio, la app en la pantalla exacta. Cuenta cuando quien come '
             'sigue a la fonda o cuando el negocio publica tres días, y el ciclo vuelve a empezar.')
    return (f'<svg class="cr-svg" viewBox="0 0 1360 480" width="1360" height="480" role="img" aria-label="{label}">'
            + ''.join(out) + '</svg>')


# ── Piezas de página, con la retícula del libro ──
def head(word, rest):
    return f'<div class="head"><p class="ey"></p><h2 class="hl"><b>{word}</b> {rest}</h2></div>'


def section(sid, inner):
    return (f'<section class="pg" id="{sid}" data-part="8">\n'
            '  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            f'  {inner}\n  <span class="pn"></span>\n</section>\n')


def rules(items, top=236):
    lis = ''.join(f'<li><b>{a}</b>{b}</li>' for a, b in items)
    return f'<ul class="a rl" style="left:1216px;top:{top}px;width:264px">{lis}</ul>'


def phones(items):
    cells = ''.join(f'<div class="z8"><div class="phone"><div class="screen"><img class="cr-shot" src="img/compartir/{key}.jpg" alt="{alt}">'
                    f'</div></div><p class="cap2"><b>{title}</b> · {detail}</p></div>' for key, alt, title, detail in items)
    return f'<div class="prow2" style="left:120px;top:236px;gap:24px">{cells}</div>'


def pages():
    cover = ('<section class="pg dk" id="p-cr" data-part="8">\n'
             '  <div class="photo" style="background-image:url(\'../assets/hero/botanica-4.jpg\')"></div>\n'
             '  <span class="rt r1">Parte 8</span><span class="rt r2">Patio · Sistema</span>\n'
             '  <p class="ch-t">Crecer</p>\n'
             '  <p class="ch-l">Cómo llega la gente a Patio, cómo se comparte de punta a punta y cómo se sabe quién trajo a quién. '
             'Compartir quedó aprobado el 29&nbsp;dic&nbsp;2026; se construye después de los&nbsp;planes.</p>\n'
             '  <span class="pn"></span>\n</section>\n')

    p1 = section('p-cr01', head('Cómo llega la gente.', 'Siete caminos y una sola puerta: el enlace de Patio, que dice quién lo&nbsp;trajo.')
                 + f'<figure class="cr-fig" style="left:120px;top:236px">{mapa()}</figure>'
                 + '<ul class="a rl" style="left:120px;top:732px;width:1360px;display:grid;grid-template-columns:repeat(4,1fr);gap:0 40px">'
                 + ''.join(f'<li><b>{a}</b>{b}</li>' for a, b in [
                     ('Siete caminos', 'Los 19 canales de <i>Traction</i> (Weinberg y Mares, 2014) caben en siete. De cada uno: quién lo mueve y a quién&nbsp;trae.'),
                     ('Una sola puerta', 'Venga por WhatsApp, un cartel o un correo, todo llega al mismo enlace de patiosabe.com y se cuenta&nbsp;igual.'),
                     ('El centro', 'La visita, WhatsApp y la calle, donde ya está la fonda. Primero lo que no escala: «recruit users manually» (Paul Graham,&nbsp;2013).'),
                     ('Un ciclo', 'Quien llega trae la siguiente llegada (Reforge, 2018). El lado difícil es el negocio: llega por la visita y por&nbsp;WhatsApp.')])
                 + '</ul>')

    parts = [('patiosabe.com', 'La puerta: si tiene Patio abre la app; si no, la&nbsp;página.'),
             ('/l/', 'Qué es: un lugar. También /lista/ para una lista e /invita/ para invitar a otro&nbsp;negocio.'),
             ('DMRY', 'De quién: Fonda Doña Mary. Le cuenta a ella aunque el enlace se&nbsp;reenvíe.'),
             ('?o=cartel', 'De dónde salió: el cartel, un correo, un creador. Lo mismo que hacen las etiquetas&nbsp;UTM.')]
    levels = [('l1', 'El enlace lo dice', 'De quién y de dónde viajan en el enlace, con Patio y sin&nbsp;Patio.'),
              ('l2', 'La tienda lo pasa', 'En Android, Google Play guarda el enlace 90 días. En iPhone cuenta el primer lugar que sigue quien llega nuevo, o el&nbsp;código.'),
              ('l3', 'Se pregunta', 'Una vez, al entrar: «¿Cómo conociste Patio?». Es una señal: la memoria falla (SparkToro,&nbsp;2023).'),
              ('l4', 'No se ve', 'Las analíticas cuentan lo que llega por WhatsApp como «directo»: el 100 % en la prueba de SparkToro (2023). Por eso el código va en el&nbsp;enlace.')]
    p2 = section('p-cr02', head('Quién trajo a quién.', 'Sí, es una etiqueta: el&nbsp;enlace dice quién lo mandó y de&nbsp;dónde.')
                 + '<p class="cr-link" style="left:120px;top:236px">patiosabe.com<span>/l/</span>DMRY<span>?o=cartel</span></p>'
                 + '<div class="cr-parts" style="left:120px;top:322px;width:1040px">'
                 + ''.join(f'<b>{a}</b><span>{b}</span>' for a, b in parts) + '</div>'
                 + '<p class="cr-sub" style="left:120px;top:540px">Cómo se sabe, de lo seguro a lo que no se&nbsp;ve</p>'
                 + '<div class="cr-lv" style="left:120px;top:572px;width:1040px">'
                 + ''.join(f'<div class="{k}"><b>{a}</b>{b}</div>' for k, a, b in levels) + '</div>'
                 + rules([('¿Es rastreo?', 'Para Apple, rastrear es cruzar datos con los de otras empresas para anuncios. Esto se queda en Patio: va en el aviso de privacidad, sin el permiso de rastreo. Es nuestra lectura, sin dictamen&nbsp;legal.'),
                          ('Nunca adivinar', 'Apple prohíbe reconocer el teléfono por sus datos. Sin enlace ni código, se&nbsp;pregunta.'),
                          ('Lo de frontera', 'Google retiró la API de atribución de Privacy Sandbox el 17&nbsp;oct&nbsp;2025 y Firebase Dynamic Links se apaga el 11&nbsp;ene&nbsp;2027. Queda lo propio: el enlace, la tienda y&nbsp;preguntar.'),
                          ('Qué se cuenta', 'Por colonia y por camino: negocios que publican tres días y comensales que&nbsp;regresan.')]))

    p3 = section('p-cr03', head('Compartir el menú.', 'En el mensaje se toca el&nbsp;enlace; el botón vive en la página que&nbsp;abre.')
                 + phones([('ficha-compartir', 'La ficha propia con Compartir abierto: Enlace a tu ficha e Imagen del menú', 'La fonda comparte', 'el enlace va&nbsp;primero'),
                           ('wa-menu', 'El chat de WhatsApp con la tarjeta del menú de hoy', 'Su cliente lo recibe', 'la tarjeta es su menú de&nbsp;hoy'),
                           ('web-menu', 'La ficha en la web, en Safari, con el botón Seguir en Patio', 'No tiene Patio', 'su ficha en la web y un&nbsp;botón'),
                           ('lock-seguidor', 'La pantalla bloqueada con el aviso de un seguidor nuevo', 'A la fonda le llega', 'suma para su&nbsp;clientela')])
                 + rules([('Un enlace para todo', 'patiosabe.com: /l/ para el menú y el lugar, /lista/ para una lista, /invita/ para invitar. Sirve con Patio y sin&nbsp;Patio.'),
                          ('La tarjeta', 'La pone la página: la portada y la primera hoja del menú de hoy, 1200 × 630, con dirección nueva cada&nbsp;día.'),
                          ('Con Patio', 'El mismo enlace abre su ficha en la app: un toque en Seguir y le llega su menú cada&nbsp;día.'),
                          ('El aviso', 'Con porra, el tono que eligió Jev: «¡Ya te sigue gracias a tu enlace!», 56 %; el seco, 3&nbsp;%.')]))

    p4 = section('p-cr04', head('Invita a otro negocio.', 'Viaja por WhatsApp a cualquier colonia y dice quién invita y qué ganan los&nbsp;dos.')
                 + phones([('wa-invita', 'El chat de WhatsApp con la tarjeta de la invitación', 'El otro negocio lo recibe', 'dice quién&nbsp;invita'),
                           ('web-invita', 'La página de la invitación con el premio, el código y Copiar', 'No tiene Patio', 'el premio y el&nbsp;código'),
                           ('codigo', 'Código de invitación con el código ya puesto', 'Ya tiene Patio', 'el código ya&nbsp;puesto'),
                           ('lock-invitado', 'La pantalla bloqueada con el aviso y el correo de quien invitó', 'A quien invitó le llega', 'el aviso y el&nbsp;correo')])
                 + rules([('Desde Ajustes', 'En Invitaciones, «Invita a otro negocio». Solo el dueño principal: el mes de Pro va a su&nbsp;plan.'),
                          ('El código en el enlace', 'patiosabe.com/invita/K7M2QX. Jev: con la tarjeta y un solo enlace lo entiende 77 %; con los de las tiendas,&nbsp;13&nbsp;%.'),
                          ('El premio', 'Cuando el otro negocio publica su menú tres días distintos, un mes de Pro para los&nbsp;dos.'),
                          ('El aviso', '«¡Ya está en Patio gracias a ti!»: Jev, 45 %, y se entiende más que el de&nbsp;barrio.')]))

    p5 = section('p-cr05', head('Fundador.', 'Se gana solo: Patio cuenta los días y lo celebra el día que&nbsp;cumple.')
                 + phones([('lock-fundador', 'La pantalla bloqueada con el recordatorio del último día', 'El último día', 'el recordatorio, con su&nbsp;porra'),
                           ('celebra', 'La celebración con el sello al centro, Compartir y Guardar imagen', 'Al publicar ese día', 'Compartir o Guardar&nbsp;imagen'),
                           ('ficha-sello', 'La ficha con el sello Fundador abajo de la foto', 'En su ficha', 'abajo de la foto, en&nbsp;tinta'),
                           ('historia', 'La imagen del sello en un estado de WhatsApp', 'Para presumirlo', 'en su estado, con su&nbsp;enlace')])
                 + rules([('Los días que abre', 'Salen de su horario. Cuenta el día que publica su menú antes de cerrar; puede fallar uno por&nbsp;semana.'),
                          ('Al cumplir 4 semanas', 'Pro es suyo 12 meses y el sello se queda en su ficha y en su tarjeta del mapa. Solo el primer año de Patio en su&nbsp;colonia.'),
                          ('La imagen', 'Compartir la manda; Guardar imagen la deja en Fotos. En su ficha, tocar el sello la abre otra&nbsp;vez.'),
                          ('Jev', 'Con la pantalla que ya lo da, lo compartiría 76 %; con «Reclamar mi sello», 21&nbsp;%.')]))

    p6 = section('p-cr06', head('Avisos a quien come.', 'De sus lugares, el&nbsp;menú; de otros, una promoción al día como&nbsp;mucho.')
                 + phones([('lock-comensal', 'La pantalla bloqueada con el menú de su fonda y una promoción cerca', 'Lo que le llega', 'lo suyo y una&nbsp;promoción'),
                           ('avisos', 'Notificaciones con la fila Promociones cerca', 'Dónde lo apaga', '«Promociones&nbsp;cerca»')])
                 + '<p class="cr-sub" style="left:676px;top:236px">Cómo lo hacen las&nbsp;grandes</p>'
                 + '<div class="cr-big" style="left:676px;top:272px;width:500px">'
                 + ''.join(f'<b>{a}</b><span>{b}</span>' for a, b in c.GRANDES) + '</div>'
                 + rules([('De sus lugares', 'Su menú cuando publican: «¡Ya hay menú! Hoy toca…». Es gratis para el&nbsp;negocio.'),
                          ('De otros', 'Una promoción al día como mucho, de lugares cerca que no sigue: eso es lo que paga&nbsp;Pro.'),
                          ('Se apaga', 'En Notificaciones, «Promociones cerca». Es la única fila nueva; lo demás ya&nbsp;existe.'),
                          ('El orden', 'Nadie paga por aparecer más arriba en el mapa ni en las listas,&nbsp;nunca.')]))
    # ningún número se separa de su signo de por ciento
    return [re.sub(r'(\d) %', r'\1&nbsp;%', s) for s in (cover, p1, p2, p3, p4, p5, p6)]


# ── Al libro ──
SCRIPT = [  # (lo que había, lo que queda): el índice y la barra de partes ya cuentan la octava
    ("['p-pl', 'Planes']];", "['p-pl', 'Planes'], ['p-cr', 'Crecer']];"),
    ("7: 'Planes' };", "7: 'Planes', 8: 'Crecer' };"),
    ("7: 'Qué es gratis y qué se paga' };", "7: 'Qué es gratis y qué se paga', 8: 'Cómo llega la gente' };"),
    ("p.querySelector('.ch-num').textContent = part;",
     "const num = p.querySelector('.ch-num'); if (num) num.textContent = part;"),  # las portadas nuevas van sin el número
    ('<b>Siete partes.</b> De la marca a lo que se&nbsp;paga.', '<b>Ocho partes.</b> De la marca a cómo&nbsp;crece.'),
    ("['Menú', 'Página web del lugar', 'falta']", "['Menú', 'Página web del lugar', 'dis']"),
    # fuera de la parte 8, lo que ya cambió: la fila de Ajustes (6158cb9) y la portada de Planes, que se tocó con los planes
    ('<span>Invita al negocio de al lado</span>', '<span>Invita a otro negocio</span>'),
    ('Patio · Sistema</span>\n  <p class="ch-num">7</p><p class="ch-t">Planes</p>', 'Patio · Sistema</span>\n  <p class="ch-t">Planes</p>'),
]


def write_book(sections):
    html = BOOK.read_text(encoding='utf-8')
    block = START + '\n' + ''.join(s + '\n' for s in sections) + END + '\n'
    if START in html:
        html = re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\n', lambda m: block, html, flags=re.S)
    else:
        anchor = '</div></main>'
        assert html.count(anchor) == 1
        html = html.replace(anchor, block + anchor)
    css = CSS_START + CSS + '  ' + CSS_END + '\n'
    if CSS_START in html:
        html = re.sub(re.escape(CSS_START) + r'.*?' + re.escape(CSS_END) + r'\n', lambda m: css, html, flags=re.S)
    else:
        assert html.count('</style>') == 1
        html = html.replace('</style>', '  ' + css + '</style>')
    for old, new in SCRIPT:
        if new not in html:
            assert html.count(old) == 1, old
            html = html.replace(old, new)
    BOOK.write_text(html, encoding='utf-8')


def shoot(ids, name):
    """Las páginas del libro tal como están, una por imagen de 1600 × 900, con lo que su guion les pone: la parte, su número
    y el de la página. Sirve para la parte 8 y para la 7 (python3 libro_crecer.py planes)."""
    html = BOOK.read_text(encoding='utf-8')
    style = re.search(r'<style>(.*?)</style>', html, re.S).group(1)
    names = {int(k): v for k, v in re.findall(r"(\d+): '([^']+)'", re.search(r'const PART_NAMES = \{(.*?)\};', html).group(1))}
    secs = re.findall(r'<section class="pg[^"]*" id="[^"]+".*?</section>', html, re.S)
    counters, done = {}, {}
    for k, sec in enumerate(secs):
        sid = re.search(r'id="([^"]+)"', sec).group(1)
        part = int(re.search(r'data-part="(\d+)"', sec).group(1))
        if part and 'class="ch-t"' in sec:
            sec = re.sub(r'<span class="rt r1">[^<]*</span>', f'<span class="rt r1">Parte {part}</span>', sec)
        elif part:
            counters[part] = counters.get(part, 0) + 1
            sec = re.sub(r'<span class="rt r1">[^<]*</span>', f'<span class="rt r1">{names[part]}</span>', sec)
            sec = re.sub(r'<p class="ey">.*?</p>', f'<p class="ey">{names[part]}<em>{counters[part]:02d}</em></p>', sec)
        done[sid] = re.sub(r'<span class="pn">[^<]*</span>', f'<span class="pn">{k + 1}</span>', sec)
    for n, sid in enumerate(ids, 1):
        page = pt.HERE / f'_{name}_{n}.html'
        page.write_text('<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="file://' + str(pt.ROOT / 'artifacts') + '/">'
                        f'<style>{style} html,body{{width:1600px;height:900px;overflow:hidden}} .pg{{display:block!important;'
                        f'position:relative!important;width:1600px;height:900px}}</style></head><body>{done[sid]}</body></html>', encoding='utf-8')
        out = pt.ROOT / f'docs/design/{name}-{n}.png'
        subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1.5',
                        '--virtual-time-budget=8000', '--window-size=1600,900', f'--screenshot={out}', f'file://{page}'],
                       capture_output=True, check=True)
        page.unlink()
        print(out.relative_to(pt.ROOT))


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['planes']:
        shoot(['p-pl', 'p-pl01', 'p-pl02', 'p-pl03', 'p-pl04', 'p-pl05', 'p-p08'], 'libro-planes-2026-12-29')
    else:
        secs = pages()
        write_book(secs)
        shoot([re.search(r'id="([^"]+)"', s).group(1) for s in secs], 'libro-crecer-2026-12-29')
