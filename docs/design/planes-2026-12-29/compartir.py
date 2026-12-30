"""Compartir · de punta a punta (29 dic 2026, noche). Parco, al ver los planes con los casos de uso: «no entiendo la
de enlace de su fonda… ¿cómo va a tener botón si no es la plataforma sino un mensaje o una imagen?», «no entiendo lo que
le llega», «estoy entendiendo los tipos de invitaciones pero no cómo se representa en las pantallas», «un mensaje puede
llegar por WhatsApp y el link no», «piensa de forma panorámica la parte de compartir y extendernos viralmente» y, al ser
Fundador, «una animación de felicidades… verificar automático… que ese icono se muestre en su ficha».

Cada fila sigue los mismos cinco pasos: lo manda, le llega por WhatsApp, sin Patio (la página), con Patio (la app) y
cuenta para quien lo mandó. El botón vive en la página que abre el enlace. Lo de fondo ya estaba investigado y sin
construir: docs/LISTAS_VIRALES_2026-12-06.md §7 y §8 y docs/CRECIMIENTO_2026-12-16.md; las apps grandes, en
docs/research/compartir-auditoria-2026-12-29.md; Jev, en docs/research/jev-compartir-2026-12-29.json. Piezas copiadas de
la app: la ficha (app/patio/[id].tsx), su menú de Compartir, Ajustes del negocio (app/perfil.tsx), «Código de invitación»
(app/codigo.tsx), Notificaciones (app/avisos.tsx), el aviso del menú («¡Ya hay menú! Hoy toca…») y la hoja del menú
(components/menu-poster-card.tsx) como tarjeta. Solo Montreal; Editorial en el nombre del lugar y en la celebración,
como en la app. Dos imágenes."""
import re
import subprocess

import planes_tarjetas as pt
import planes_alcance as pa
import planes_mezcla as pm
import planes_casos as pc
from planes_tarjetas import T, ic, button

OUTS = [pt.ROOT / 'docs/design/compartir-1-2026-12-29.png', pt.ROOT / 'docs/design/compartir-2-2026-12-29.png']
WIDTH = 2222
SCALE = 1.45
S, M = T['sec'], T['mute']
ICON = pa.P
WORD_W = f"file://{pt.ROOT / 'assets/images/logo-blanco.png'}"
WORD_K = f"file://{pt.ROOT / 'assets/images/logo-negro.png'}"
HERO = f"file://{pt.ROOT / 'assets/hero/botanica-2.jpg'}"
BRAND = f"file://{pt.ROOT / 'assets/hero/botanica-6.jpg'}"
MARK_W = f"file://{pt.ROOT / 'artifacts/img/p-blanco.png'}"
WA = dict(bg='#0B141A', inb='#202C33', outb='#005C4B', card='#1D282F', text='#E9EDEF', sec='#8696A0',
          link='#53BDEB', green='#21C063', field='#1F2C34')
PAPER = dict(bg='#F8F8F5', ink='#111214', soft='#4A4A47', mute='#6F6F6A', rule='rgba(17,18,20,0.12)')
LINK_MENU = 'https://patiosabe.com/l/DMRY'
LINK_INVITA = 'https://patiosabe.com/invita/K7M2QX'


# ── Piezas del teléfono ──
def sbar(color='#F8F8F5', clock=True):
    left = '<span>9:41</span>' if clock else '<span></span>'
    return (f'<div class="sb" style="color:{color}">{left}<span>' + ic('cellular', 15, color) + ic('wifi', 15, color, 'margin-left:5px')
            + ic('battery-full', 18, color, 'margin-left:5px') + '</span></div>')


def shell(inner, bg='#0A0B0D'):
    return f'<div class="ph" style="background:{bg}">{inner}<i class="home"></i></div>'


def navbar(title=''):
    return f'<div class="nb">{ic("chevron-back", 20, T["text"])}<b>{title}</b><span></span></div>'


def screen(title, inner, fixed=''):
    """Una pantalla de la app con su barra de arriba: el título va al centro, como NavBar."""
    return shell(sbar() + navbar(title) + f'<div class="vp"><div class="sc">{inner}</div></div>{fixed}')


def glass(name):
    return f'<span class="gls">{ic(name, 20, "#FFFFFF")}</span>'


def donde(colonia='Ampliación Granada', year='2027'):
    """La colonia y el año del sello, con la última palabra pegada al año: nunca queda «· 2027» solo."""
    head, _, last = colonia.rpartition(' ')
    head = re.sub(r'\b(de|del|la|las|los|el|y) ', r'\1&nbsp;', head + ' ') if head else ''
    return f'{head}{last}&nbsp;·&nbsp;{year}'


def lit_row(icon, title, sub):
    return pc.srow(icon, title, sub, pc.chev()).replace('<div class="rw">', '<div class="rw lit">', 1)


# ── La ficha ──
MENU = ('<div class="mrow"><b>Comida corrida</b><span>$95</span></div>'
        '<div class="msec">Sopa</div><div class="mi"><b>Sopa de fideo</b></div><div class="mi"><b>Consomé de pollo</b></div>'
        '<div class="msec">Guisado</div><div class="mi"><b>Mole poblano con pollo</b><span>Con arroz rojo y&nbsp;frijoles</span></div>'
        '<div class="mi"><b>Milanesa con papas</b></div>')


def ficha(own=False, seal=False, extra='', colonia='Ampliación Granada'):
    left = glass('arrow-redo-outline') if own else glass('chevron-back')
    right = (glass('notifications-outline') + glass('settings-outline')) if own else (
        glass('ellipsis-horizontal') + glass('bookmark-outline') + glass('arrow-redo-outline'))
    pill = '<span class="pill clear">Editar perfil</span>' if own else '<span class="pill">Seguir</span>'
    facts = '<b>240</b> seguidores · $95' if own else '<b>240</b> seguidores · 450&nbsp;m · $95'
    hero = (f'<div class="hero"><img src="{HERO}"><i class="scr"></i><i class="scb"></i>'
            f'<div class="hid"><div class="hname">Fonda Doña&nbsp;Mary</div><div class="hmeta"><span>{facts}</span>{pill}</div></div></div>'
            f'<div class="hnav"><span>{left}</span><span class="g2">{right}</span></div>')
    sealrow = (f'<div class="seal-row">{ic("ribbon-outline", 18, T["text"])}<span><b>Fundador</b> · {donde(colonia)}</span></div>'
               if seal else '')
    return shell(sbar('#FFFFFF') + hero + f'<div class="fcard">{sealrow}{MENU}</div>' + extra)


def action_menu(rows):
    """El menú de Compartir de la ficha (components/action-sheet): 240 de ancho, esquina 18, ícono a la derecha."""
    body = ''.join(f'<div class="am{" on" if on else ""}"><div class="amt"><b>{label}</b>{f"<i>{desc}</i>" if desc else ""}</div>'
                   f'{ic(icon, 20, T["text"])}</div>' for label, desc, icon, on in rows)
    return f'<div class="amenu">{body}</div>'


# ── WhatsApp, en el teléfono de quien recibe ──
OG_SECS = [('Sopa', ['Sopa de fideo', 'Consomé de pollo']), ('Guisado', ['Mole poblano con pollo', 'Milanesa con papas']),
           ('Agua', ['Jamaica'])]


OG_STEPS = ['', ' s1', ' s2']   # el nombre baja de 23 a 18 y a 15, como la portada de la hoja (44 → 32 → 26)


def og_menu(name='Fonda Doña&nbsp;Mary', where='Ampliación Granada · 13:00 – 17:00', price='$95', secs=None, step=0, more=0):
    """La tarjeta del enlace, acostada a 1200 × 630: a la izquierda la portada de la hoja del menú (fecha, nombre, colonia y
    horario, la raya y el precio) y a la derecha su primera hoja, con sus secciones (components/menu-poster-card). El precio
    vive en la portada, lejos de la orilla; lo que no cabe entero termina en «y N más»."""
    right = ''.join(f'<span class="ogsec">{sec}</span>' + ''.join(f'<span class="ogit">{x}</span>' for x in items)
                    for sec, items in (secs or OG_SECS))
    right += f'<span class="ogsec">y {more} más</span>' if more else ''
    return ('<div class="og paper"><div class="ogl"><span class="ogd">Martes, 26 de enero</span>'
            f'<span class="ogn{OG_STEPS[step]}">{name}</span><span class="ogc">{where}</span><i class="ogrl"></i>'
            f'<span class="ogp"><b>Comida corrida</b><span>{price}</span></span>'
            f'<span class="ogs"><img src="{WORD_K}"><i></i>Descubre qué comer cerca de&nbsp;ti.</span></div>'
            f'<div class="ogr">{right}</div></div>')


def og_invita():
    return (f'<div class="og dark"><img class="ogi" src="{ICON}"><span class="ogn w">Fonda Doña Mary te invita a&nbsp;Patio</span>'
            '<span class="ogc w">Publica tu menú del día gratis y te encuentra la gente de la&nbsp;colonia.</span>'
            f'<img class="ogw" src="{WORD_W}"></div>')


def wa_in(text, time, preview=None):
    card = ''
    if preview:
        image, title, desc = preview
        card = f'<div class="wap">{image}<div class="wpt"><b>{title}</b><span>{desc}</span><i>patiosabe.com</i></div></div>'
    return f'<div class="wb in">{card}<div class="wx">{text}</div><span class="wt">{time}</span></div>'


def wa_out(text, time):
    return (f'<div class="wb out"><div class="wx">{text}</div><span class="wt">{time} '
            f'{ic("checkmark-done", 15, WA["link"], "vertical-align:-3px")}</span></div>')


def chat(name, initial, bubbles):
    head = (f'<div class="wah">{ic("chevron-back", 26, WA["green"])}<span class="av">{initial}</span>'
            f'<span class="whn"><b>{name}</b><span>toca aquí para ver la info del&nbsp;contacto</span></span>'
            f'{ic("videocam-outline", 24, WA["green"])}{ic("call-outline", 21, WA["green"], "margin-left:18px")}</div>')
    bar = (f'<div class="wai">{ic("add", 28, WA["green"])}<span class="wf"></span>{ic("camera-outline", 24, WA["green"])}'
           f'{ic("mic-outline", 24, WA["green"])}</div>')
    return shell(sbar() + head + f'<div class="wac"><div class="day">Hoy</div>{"".join(bubbles)}</div>' + bar, WA['bg'])


def og_cases():
    """La tarjeta con un nombre corto, uno típico y uno largo (CONTENT_STRESS_CASES): el nombre baja de tamaño en pasos, la hora
    baja de renglón sin el punto y lo que no cabe entero termina en «y N más». Nada se corta a la mitad."""
    long_secs = [('Sopas y caldos', ['Caldo tlalpeño con chipotle y&nbsp;aguacate', 'Sopa de&nbsp;fideo']),
                 ('Guisados', ['Chiles en nogada con arroz y frijoles de la&nbsp;olla'])]
    cases = [('Corto', 'Tacos Lalo · Roma Norte', og_menu('Tacos&nbsp;Lalo', 'Roma Norte · 8:00 – 15:00', '$85')),
             ('Típico', 'Fonda Doña Mary · Ampliación Granada', og_menu()),
             ('Largo', 'Cocina Económica Doña Guadalupe de San Ángel · Jardines del Pedregal de San Ángel · $1,250',
              og_menu('Cocina Económica Doña Guadalupe de San&nbsp;Ángel', 'Jardines del Pedregal de San&nbsp;Ángel<br>13:00 – 17:00',
                      '$1,250', long_secs, step=2, more=3))]
    cells = ''.join(f'<div class="ogk"><div class="ogkt"><b>{a}</b>{b}</div><div class="ogkc">{h}</div></div>' for a, b, h in cases)
    return (f'<div class="ogrow"><div class="ogcap"><b>La tarjeta, con nombres de todos los largos</b>El nombre baja de tamaño en pasos, '
            f'como en la hoja; la hora baja de renglón y lo que no cabe entero termina en «y N más». Nada se corta a la&nbsp;mitad.</div>{cells}</div>')


def lnk(url):
    return f'<span class="lnk">{url}</span>'


# ── Safari, sin Patio ──
def logo_button(verb):
    """El botón de la página: el de la app (50, esquina 12.5, acento) con el logo de Patio en blanco después del verbo,
    como «Disponible en el App Store». El logo mide 16, lo recomendado en pantalla por el libro (mínimo 10)."""
    return (f'<div class="btn lbtn" style="background:{T["accent"]};color:#FFFFFF">{verb}'
            f'<img src="{WORD_W}" alt="Patio"></div>')


def safari(content, cta, line):
    banner = (f'<div class="sab">{ic("close", 16, "#8E8E93")}<img src="{ICON}"><span class="sat"><b>Patio</b>'
              '<span>Abrir en la App&nbsp;Store</span></span><span class="ver">Ver</span></div>')
    bar = f'<div class="wcta">{logo_button(cta)}<div class="bl">{line}</div></div>'
    url = (f'<div class="sbb"><div class="sf"><span class="aa">aA</span><span class="su">{ic("lock-closed", 12, "#F8F8F5")}patiosabe.com</span>'
           f'{ic("refresh", 16, "#F8F8F5")}</div></div>')
    return shell(sbar() + banner + f'<div class="web">{content}</div>' + bar + url)


def web_menu():
    """La ficha en la web, con las piezas de la app: la foto, el nombre en Editorial, la hoja de esquina 26 encima y el menú
    de hoy con su hora. Lo único que cambia es la barra de abajo."""
    hero = (f'<div class="whero"><img src="{HERO}"><i class="scb"></i><div class="hid">'
            '<div class="hname">Fonda Doña&nbsp;Mary</div><div class="hmeta"><span><b>240</b> seguidores · Ampliación&nbsp;Granada</span></div>'
            '</div></div>')
    sheet = ('<div class="wsheet"><div class="wtoday"><i class="dotg"></i><span><b>Menú de hoy</b> · abierto de 13:00 a&nbsp;17:00</span></div>'
             + MENU + '</div>')
    return safari(hero + sheet, 'Seguir en', 'Te llega su menú cada día. Patio es&nbsp;gratis.')


def web_invita():
    """La invitación en la web: arriba la marca, como la bienvenida (la botánica, el logo y su frase); en la hoja, quién
    invita, qué ganan los dos en su caja y el código con Copiar."""
    top = (f'<div class="whero brand"><img src="{BRAND}"><i class="scb"></i><div class="hid">'
           f'<img class="wword" src="{WORD_W}" alt="Patio"><div class="wbio">Descubre qué comer cerca de&nbsp;ti.</div></div></div>')
    who = (f'<div class="winv"><span class="wtile"><img src="{HERO}"></span><span class="wwho"><b>Fonda Doña&nbsp;Mary</b>'
           '<i>Ampliación&nbsp;Granada</i></span></div>')
    gift = ('<div class="grp">' + pc.srow('gift-outline', 'Un mes de Pro para los&nbsp;dos', 'Cuando publiques tu menú tres días&nbsp;distintos')
            + '</div>')
    sheet = ('<div class="wsheet">' + who + '<div class="wttl">Te invitó a&nbsp;Patio.</div>'
             '<div class="wsub">Publica tu menú del día gratis: la gente de la colonia ve lo que hay hoy y te&nbsp;sigue.</div>' + gift
             + '<div class="gl">Tu código</div><div class="code"><b>K7M2QX</b><span>' + ic('copy-outline', 18, T['sec']) + 'Copiar</span></div>'
             '<div class="fby">Si Patio te lo pide al entrar, lo&nbsp;pegas.</div></div>')
    return safari(top + sheet, 'Bajar', 'Gratis, en iPhone y&nbsp;Android.')


# ── Pantallas de la app ──
def ajustes_compartir():
    inner = (pc.group([pc.srow('people-outline', 'Equipo', 'Quién más publica en tu&nbsp;negocio', pc.chev()),
                       pc.srow('rocket-outline', 'Plan', 'Patio Gratis', pc.chev())], 'Negocio')
             + '<div class="gl">Invitaciones</div><div class="grp">'
             + lit_row('person-add-outline', 'Invita a otro&nbsp;negocio', 'Un mes de Pro para los dos cuando publique tres&nbsp;días') + '</div>')
    apps = ''.join(f'<span class="app"><i style="background:{bg}">{ic(n, 30, "#FFFFFF")}</i>{label}</span>'
                   for n, bg, label in [('logo-whatsapp', '#25D366', 'WhatsApp'), ('chatbubble', '#34C759', 'Mensajes'),
                                        ('mail', '#0A84FF', 'Correo'), ('ellipsis-horizontal', '#3A3A3C', 'Más')])
    sheet = (f'<div class="shs"><div class="shh"><img src="{ICON}"><span><b>Fonda Doña Mary te invita a&nbsp;Patio</b>'
             f'<i>patiosabe.com</i></span>{ic("close-circle", 30, "#5A5A5E")}</div><div class="apps">{apps}</div>'
             f'<div class="sha"><span>Copiar</span>{ic("copy-outline", 22, "#F8F8F5")}</div></div>')
    return screen('Ajustes', inner, '<i class="dim"></i>' + sheet)


def codigo():
    inner = ('<div class="title">Código de invitación</div><div class="sub">Si otro negocio te invitó, escribe aquí su&nbsp;código.</div>'
             '<div class="grp pad"><div class="flab">Código</div><div class="fld">K7M2QX</div></div>'
             '<div class="fby">Te invitó Fonda Doña&nbsp;Mary.</div>')
    return screen('', inner, f'<div class="bar">{button("Usar código")}</div>')


def avisos():
    inner = ('<div class="title">Notificaciones</div>'
             + pc.group([pc.srow('document-text-outline', 'Menú de hoy', 'Cuando los lugares que sigues&nbsp;publican', pc.toggle()),
                         pc.srow('options-outline', 'Elegir lugares', 'Todas, Personalizadas o Ninguna, lugar por&nbsp;lugar', pc.chev()),
                         pc.srow('megaphone-outline', 'Promociones', 'De los lugares que&nbsp;sigues', pc.toggle()),
                         pc.srow('navigate-outline', 'Promociones cerca', 'De lugares que no sigues: una al día como&nbsp;mucho', pc.toggle())],
                        'Tus lugares')
             + pc.group([pc.srow('chatbubble-ellipses-outline', 'Comentarios y seguidores',
                                 'Cuando comentan tus reseñas, te siguen o guardan tus&nbsp;listas', pc.toggle())], 'Tu comunidad'))
    return screen('', inner)


# ── Pantalla de bloqueo ──
def lock(notes, date='martes, 26 de enero', clock='12:41'):
    cards = ''.join(f'<div class="nf">{icon}<span class="nt2"><span class="nh"><b>{title}</b><i>{when}</i></span><span>{body}</span></span></div>'
                    for icon, title, body, when in notes)
    corners = f'<span class="lk1">{ic("flashlight", 22, "#FFFFFF")}</span><span class="lk2">{ic("camera", 22, "#FFFFFF")}</span>'
    return shell(sbar(clock=False) + f'<div class="ld">{date}</div><div class="lt2">{clock}</div><div class="nfs">{cards}</div>{corners}',
                 'linear-gradient(170deg,#2B2C35 0%,#15161B 55%,#0A0B0D 100%)')


APP_ICON = f'<img class="ni" src="{ICON}">'
MAIL_ICON = f'<span class="ni mail">{ic("mail", 22, "#FFFFFF")}</span>'


# ── Fundador ──
def seal(size=112, icon=48, color='#F8F8F5'):
    return f'<span class="seal" style="width:{size}px;height:{size}px;border-color:{color}">{ic("ribbon-outline", icon, color)}</span>'


def celebra(colonia='Ampliación Granada'):
    """El centro geométrico es del sello y su nombre (la ley de las celebraciones); abajo, una primaria y una
    secundaria. Jev: con la pantalla que ya lo da, 76 % lo compartiría; con «Reclamar mi sello», 21 %."""
    inner = (sbar() + f'<div class="cclose">{glass("close")}</div>' + '<div class="cel"><div class="cfel">¡Felicidades!</div>' + seal()
             + '<div class="cname">Fundador</div><div class="cwhere">' + donde(colonia) + '</div></div>'
             '<div class="cbot"><div class="ctxt">Publicaste cada día que abriste, 4 semanas. Pro es tuyo 12 meses y tu sello ya sale en tu&nbsp;ficha.</div>'
             + button('Compartir') + button('Guardar imagen', 'neutral') + '</div>')
    return shell(inner)


def historia(colonia='Ampliación Granada'):
    """La imagen para su estado de WhatsApp o su historia: la hoja de Patio en vertical, con su enlace escrito."""
    img = ('<div class="story"><img class="stw" src="' + WORD_K + '">' + seal(104, 44, PAPER['ink'])
           + '<div class="cname k">Fundador</div><div class="cwhere k">' + donde(colonia) + '</div>'
           '<div class="stn">Fonda Doña&nbsp;Mary</div><div class="sty">Sígueme en Patio y te llega mi menú cada&nbsp;día.</div>'
           '<div class="stl">patiosabe.com/l/DMRY</div>'
           f'<span class="ogs st"><img src="{WORD_K}"><i></i>Descubre qué comer cerca de&nbsp;ti.</span></div>')
    head = ('<div class="stbar"><i></i></div><div class="sth"><span class="av sm">F</span><span><b>Fonda Doña Mary</b><i>hace 2&nbsp;min</i></span>'
            f'{ic("ellipsis-horizontal", 22, "#FFFFFF")}</div>')
    reply = f'<div class="strep"><span>Responder</span>{ic("heart-outline", 24, "#FFFFFF")}</div>'
    return shell(sbar() + head + img + reply, '#000000')


def como_cuenta():
    lines = [('Los días que abres', 'Salen de tu horario. Cuenta el día que publicas tu menú antes de&nbsp;cerrar.'),
             ('Un día de gracia', 'Puedes fallar uno por semana. Nadie lo revisa a mano: Patio lo cuenta&nbsp;solo.'),
             ('Al cumplir 4 semanas', 'Pro es tuyo 12 meses y el sello se queda en tu ficha y en tu tarjeta del&nbsp;mapa.'),
             ('Solo el primer año', 'De Patio en tu colonia: por eso dice la colonia y el&nbsp;año.'),
             ('Compartir', 'Cuenta para «Trae a tu clientela», no para Fundador: así cada premio pide una sola&nbsp;cosa.')]
    body = ''.join(f'<div class="cc"><b>{a}</b><span>{b}</span></div>' for a, b in lines)
    return f'<div class="ccbox"><div class="cct">Cómo lo cuenta Patio</div>{body}</div>'


# ── Lo de las apps grandes ──
GRANDES = [
    ('Instagram', '«Seguir e invitar a amigos», en el menú del perfil. Su enlace abre la app o, sin ella, una página con el&nbsp;perfil.'),
    ('WhatsApp', '«Invitar a un amigo», en Ajustes. La tarjeta dice quién&nbsp;invita.'),
    ('Uber y DiDi Food', 'La invitación cuenta al primer viaje o al primer pedido. DiDi la llama «Comparte y&nbsp;gana».'),
    ('Spotify', 'La canción se ve y se oye en la página sin la app; un botón abre la&nbsp;app.'),
    ('Local Guides', 'Los puntos se suman solos; la insignia sale en el perfil desde el nivel&nbsp;4.'),
    ('Duolingo y Strava', 'Celebran el logro en el momento, con animación, y dan una imagen para&nbsp;historias.'),
    ('Yelp Elite', 'La insignia la da un consejo a mano, cada enero. Patio la cuenta&nbsp;solo.'),
    ('Airbnb', 'Cerró su programa de invitaciones; los cupones ya enviados valen hasta&nbsp;vencer.'),
]


def tabla(items):
    return '<div class="gtab">' + ''.join(f'<div class="gr"><b>{a}</b><span>{b}</span></div>' for a, b in items) + '</div>'


def grandes():
    """Junto a lo que le llega a quien come: lo que hacen las apps grandes y lo que Patio ya tiene."""
    return (f'<div class="gbox">{tabla(GRANDES)}<div class="gsub">Lo que ya existe en Patio</div>{tabla(EXISTE)}</div>')


GRANDES_CAP = ('Cómo lo hacen las grandes', 'Cada dato con su página en docs/research/compartir-auditoria-2026-12-29.md; revisado en la web, '
                                            'no en un&nbsp;teléfono.')


# ── Las dos imágenes ──
PASOS = [
    ('1 · Lo manda', 'Desde Compartir en su ficha o desde Invitaciones en Ajustes. Siempre sale un enlace de patiosabe.com, el mismo para menú, lugar, lista e&nbsp;invitación.'),
    ('2 · Le llega por WhatsApp', 'WhatsApp arma la tarjeta con la imagen, el título y el texto que pone la página. Lo que se toca es el&nbsp;enlace.'),
    ('3 · Sin Patio, la página', 'Abre en el navegador con lo mismo que la app y un solo botón naranja. El botón vive en la&nbsp;página.'),
    ('4 · Con Patio, la app', 'El mismo enlace abre la pantalla exacta: la ficha, la lista o el código ya&nbsp;puesto.'),
    ('5 · Cuenta para quien lo mandó', 'El enlace lleva quién lo mandó. En Android sobrevive a la instalación; en iPhone cuenta quien llega nuevo y la sigue primero, o el&nbsp;código.'),
]
CAPS1 = [
    ('La fonda toca Compartir', 'En su ficha. El enlace va primero: es el que&nbsp;cuenta.'),
    ('Su cliente lo recibe', 'La tarjeta es la portada y la primera hoja de su menú de hoy. Responde a lo que pidió: «¿qué tiene&nbsp;hoy?».'),
    ('No tiene Patio', 'Su ficha en la web, con las piezas de la app. El botón lleva el logo y lo lleva a la&nbsp;tienda.'),
    ('Ya tiene Patio', 'Abre su ficha. Un toque en Seguir y le llega su menú cada&nbsp;día.'),
    ('A la fonda le llega', 'Quien la sigue con su enlace suma para «Trae a tu clientela». El tono, el que eligió&nbsp;Jev.'),
]
CAPS2 = [
    ('Invita a otro negocio', 'La fila de Ajustes abre la hoja del teléfono; casi siempre va por&nbsp;WhatsApp.'),
    ('El otro negocio lo recibe', 'La tarjeta dice quién invita; el código ya va en el enlace (Jev: lo entiende 77 %, contra 13 % con las&nbsp;tiendas).'),
    ('No tiene Patio', 'Arriba la marca, como la bienvenida; en la hoja, quién invita, qué ganan los dos y el código con&nbsp;Copiar.'),
    ('Ya tiene Patio', '«Código de invitación», la pantalla que ya existe, con el código puesto: un&nbsp;toque.'),
    ('A quien invitó le llega', 'El aviso, nuevo, y el correo que ya existe. Con tres días publicados, el mes de Pro para los&nbsp;dos.'),
]
CAPS3 = [
    ('El último día', 'El recordatorio de siempre, «Menú de hoy», con su porra: hoy&nbsp;cumple.'),
    ('Al publicar ese día', 'El sello cae con un resorte y una vibración de éxito. Compartir manda la imagen; «Guardar imagen» la deja en&nbsp;Fotos.'),
    ('En su ficha', 'Abajo de la foto, en tinta. En la suya, tocarlo abre su imagen para guardarla o compartirla&nbsp;otra&nbsp;vez.'),
    ('Para presumirlo', 'La imagen, en su estado o su historia, con su enlace escrito: trae más clientela. Guardada, se imprime o se manda&nbsp;después.'),
    ('Sin revisar a mano', 'Como los puntos de Local Guides: la regla se cuenta, así que el sello llega&nbsp;solo.'),
]
CAPS4 = [
    ('Lo que le llega', 'De los lugares que sigue, su menú: gratis para el negocio. De uno que no sigue, una promoción al día como mucho: eso es&nbsp;Pro.'),
    ('Dónde lo apaga', 'En Notificaciones, «Promociones cerca», junto a lo que ya existe; lo nuevo es esa&nbsp;fila.'),
]
EXISTE = [
    ('Invitaciones', 'A otro negocio, a tu fonda y a tus amigos, con código de seis y «Tengo un código» (16 dic). El enlace patio://invita/ ya abre el código&nbsp;puesto.'),
    ('Compartir la ficha', '«Imagen del menú» y «Enlace a tu ficha». El enlace hoy es patio://, que WhatsApp no deja&nbsp;tocar.'),
    ('Correos', 'Quién se unió con tu invitación, el mes de Pro ganado y «Que tus clientes te sigan». Sus botones irán a la web en cuanto exista; hoy, en prueba: falta Resend con su&nbsp;dominio.'),
    ('Avisos', '«¡Ya hay menú! Hoy toca…» y tus promociones, a quien te sigue. Lo nuevo es «Promociones&nbsp;cerca».'),
    ('El dominio', 'patiosabe.com y patiosabe.mx ya son tuyos. La web no está publicada&nbsp;todavía.'),
]
FALTA = [
    ('1 · La página', 'patiosabe.com con /l/, /lista/ e /invita/: lo de hoy y un solo botón. En Cloudflare Pages, sin&nbsp;costo.'),
    ('2 · La tarjeta', 'La portada y la primera hoja del menú de hoy en 1200 × 630, de menos de 600 KB, con dirección nueva cada día para que no salga la de&nbsp;ayer.'),
    ('3 · Que abra la app', 'Dos archivos en el dominio y un build nuevo con el dominio puesto, para iPhone y&nbsp;Android.'),
    ('4 · Quién trajo a quién', 'Android: Install Referrer, sin pagar. iPhone: el primer lugar que sigue quien llega nuevo, y el código. Firebase Dynamic Links se apaga el 11 de enero: no se&nbsp;usa.'),
    ('5 · Lo nuevo en la app', 'El enlace en lugar de patio://, la celebración y el sello, «Promociones cerca» y los avisos de quién&nbsp;llegó.'),
]
FUENTE = [
    ('Jev · el mensaje', 'Con la tarjeta y un solo enlace: confía 42 %, igual que con las tiendas (43 %); lo entiende 77 % contra 13 % y publicaría esta semana 84 % contra 5 %. El 16 dic, sin tarjeta, convencía al 2–4&nbsp;%.'),
    ('Jev · Fundador', 'La pantalla que ya lo da: lo compartiría 76 %; con «Reclamar mi sello», 21 %. «Reclamar» se siente un poco más ganado: 48 % contra&nbsp;41 %.'),
    ('Jev · en iPhone', 'Tras bajar Patio desde la página: buscarla por su nombre, 3.1 de 4; pegar el enlace, 3.0; volver a tocarlo, 2.3. Abrir sola, 3.0: no hace falta&nbsp;pagar.'),
    ('Jev · el tono', 'Más entusiasta: «¡Ya te sigue gracias a tu enlace!», 56 % (el seco, 3 %); «¡Ya está en Patio gracias a ti!», 45 % y se entiende más que el de barrio; «¡Último jalón!», 47 % y el menos forzado, 1.7 de&nbsp;4.'),
    ('Tú', '«¿Cómo va a tener botón si es un mensaje?», el Fundador contado solo y su sello en la ficha, la imagen para descargar, avisos menos secos, la tarjeta y una página con&nbsp;jerarquía.'),
]


def caps(items):
    return ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in items)


def head_row():
    return '<div class="pasos">' + ''.join(f'<div class="paso"><b>{t}</b><span>{d}</span></div>' for t, d in PASOS) + '</div>'


def screens():
    """Cada teléfono con su nombre: los usan las dos imágenes y el libro del sistema (libro_pantallas.py)."""
    menu = action_menu([('Enlace a tu ficha', 'Cada cliente que te sigue con él&nbsp;cuenta', 'link-outline', True),
                        ('Imagen del menú', '', 'image-outline', False)])
    return {
        'ficha-compartir': ficha(own=True, extra=menu),
        'wa-menu': chat('Fonda Doña Mary', 'F', [wa_out('Buenas, ¿qué tiene de comida&nbsp;hoy?', '12:38'),
                                                 wa_in('Ya está el menú de hoy. Sígueme en Patio y te llega cada&nbsp;día:<br>' + lnk(LINK_MENU), '12:41',
                                                       (og_menu(), 'Fonda Doña Mary · menú de&nbsp;hoy',
                                                        'Comida corrida $95: sopa de fideo, mole poblano o&nbsp;milanesa'))]),
        'web-menu': web_menu(),
        'ficha': ficha(),
        'lock-seguidor': lock([(APP_ICON, 'Ana R.', '¡Ya te sigue gracias a tu enlace! Vas 8 de 10: con 2 más, el mes de Pro es&nbsp;tuyo.', 'ahora')]),
        'ajustes-invita': ajustes_compartir(),
        'wa-invita': chat('Fonda Doña Mary', 'F', [wa_in('Publico mi menú del día en Patio y la gente de la colonia lo ve. Entra con mi invitación: '
                                                         'cuando publiques tu menú tres días, los dos ganamos un mes de Patio&nbsp;Pro.<br>' + lnk(LINK_INVITA)
                                                         + '<br><br>— Fonda Doña&nbsp;Mary', '16:05',
                                                         (og_invita(), 'Fonda Doña Mary te invita a&nbsp;Patio',
                                                          'Publica tu menú del día gratis. Con tres días, un mes de Pro para los&nbsp;dos.'))]),
        'web-invita': web_invita(),
        'codigo': codigo(),
        'lock-invitado': lock([(APP_ICON, 'Tacos El Güero',
                                '¡Ya está en Patio gracias a ti! En cuanto publique su menú tres días, los dos se llevan un mes de&nbsp;Pro.', 'ahora'),
                               (MAIL_ICON, 'Patio', '<b>Tacos El Güero se unió a Patio con tu invitación</b><br>Cuando publique su menú tres días, '
                                                    'ganan un mes de&nbsp;Pro.', 'ahora')], clock='16:12'),
        'lock-fundador': lock([(APP_ICON, 'Menú de hoy', '¡Último jalón! Publica hoy tu menú y el sello de Fundador de Ampliación Granada es&nbsp;tuyo.',
                                '12:00')], clock='12:02'),
        'celebra': celebra(),
        'ficha-sello': ficha(seal=True),
        'historia': historia(),
        'lock-comensal': lock([(APP_ICON, 'Fonda Doña Mary', '¡Ya hay menú! Hoy toca mole poblano con pollo y milanesa con&nbsp;papas.', '12:41'),
                               (APP_ICON, 'Tacos El Güero · a 400&nbsp;m', '2×1 en tacos al pastor, hoy hasta las&nbsp;6.', '12:20')], clock='12:45'),
        'avisos': avisos(),
    }


def page(n):
    sc = screens()
    row = lambda *keys: ''.join(sc[k] for k in keys)  # noqa: E731
    if n == 1:
        body = (head_row()
                + f'<div class="sl">La fonda comparte su menú</div><div class="g5">{caps(CAPS1)}'
                + row('ficha-compartir', 'wa-menu', 'web-menu', 'ficha', 'lock-seguidor') + '</div>'
                + og_cases()
                + '<div class="sl">Invita a otro negocio · a tu fonda y a tus amigos va igual: cambia quién firma y qué gana cada&nbsp;quien</div>'
                + f'<div class="g5">{caps(CAPS2)}' + row('ajustes-invita', 'wa-invita', 'web-invita', 'codigo', 'lock-invitado') + '</div>')
        title = 'Compartir · de punta a punta (1 de 2)'
        intro = ('El botón vive en la página que abre el enlace. Un solo enlace para todo: en WhatsApp se ve con su tarjeta; sin Patio abre la '
                 'página con lo mismo; con Patio abre la app; y recuerda quién lo&nbsp;mandó.')
    else:
        body = (f'<div class="sl">Ya eres Fundador</div><div class="g5">{caps(CAPS3)}'
                + row('lock-fundador', 'celebra', 'ficha-sello', 'historia') + como_cuenta() + '</div>'
                + '<div class="sl">Lo que le llega a quien come</div>'
                + f'<div class="g5 g4">{caps(CAPS4 + [GRANDES_CAP]).replace("<div class=\"cap\"><b>Cómo", "<div class=\"cap span3\"><b>Cómo")}'
                + row('lock-comensal', 'avisos') + f'{grandes()}</div>'
                + pm.block('Lo que falta, en orden', FALTA) + pm.block('De dónde sale', FUENTE))
        title = 'Compartir · de punta a punta (2 de 2)'
        intro = ('El Fundador se gana solo: Patio cuenta los días, lo celebra el día que cumple, el sello va a su ficha y se comparte con su enlace. '
                 'A quien come le llega lo de sus lugares y, de otros, una promoción al día como&nbsp;mucho.')
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{pa.CSS}{pm.CSS}{pc.CSS}{CSS}</style></head><body>
<h1>{title}</h1><p class="intro">{intro}</p>{body}
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
body{{width:{WIDTH}px}}
.intro{{max-width:1500px}}
.pasos{{display:grid;grid-template-columns:repeat(5,393px);gap:0 40px;margin-top:32px}}
.paso{{display:flex;flex-direction:column;gap:4px;padding-top:12px;border-top:2px solid #141310;font-size:15px;line-height:20px;color:#4A4843}}
.paso b{{font-size:17px;line-height:22px;color:#141310}}
.sl{{margin-top:48px;padding-bottom:8px;border-bottom:1px solid rgba(0,0,0,.16);font-size:15px;line-height:20px;font-weight:700;color:#141310}}
.g5{{margin-top:16px}}.g5 .cap{{min-height:66px}}
.g4 .span3{{grid-column:span 3}}
.ph .home{{position:absolute;left:50%;bottom:8px;width:134px;height:5px;margin-left:-67px;border-radius:3px;background:rgba(255,255,255,.7);z-index:20}}
.sb{{position:relative;z-index:6}}
.nb{{height:52px;padding:0 14px;display:grid;grid-template-columns:44px 1fr 44px;align-items:center}}.nb .ic{{text-align:center;width:44px}}
.nb b{{text-align:center;font-size:17px;line-height:22px}}
.rw.lit{{position:relative}}.rw.lit:before{{content:"";position:absolute;inset:6px;border-radius:12px;background:{T['fill']}}}.rw.lit>*{{position:relative}}
.dim{{position:absolute;inset:0;background:rgba(0,0,0,.4);z-index:3}}
.hero{{position:absolute;top:0;left:0;right:0;height:320px;overflow:hidden;background:#2A2A24}}
.hero img{{width:100%;height:100%;object-fit:cover}}
.scr{{position:absolute;left:0;right:0;top:0;height:130px;background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.30) 25%,rgba(0,0,0,.17) 50%,rgba(0,0,0,.05) 75%,rgba(0,0,0,0))}}
.scb{{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 30%,rgba(0,0,0,.06) 47%,rgba(0,0,0,.24) 65%,rgba(0,0,0,.42) 83%,rgba(0,0,0,.48))}}
.hid{{position:absolute;left:16px;right:16px;bottom:44px;color:#fff}}
.hname{{font-family:ED;font-size:32px;line-height:40px;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.25)}}
.hmeta{{margin-top:4px;min-height:36px;display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:15px;line-height:20px;color:rgba(255,255,255,.86)}}
.hmeta b{{color:#fff}}
.pill{{flex:none;width:112px;height:36px;border-radius:9px;background:{T['accent']};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700}}
.pill.clear{{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.38)}}
.hnav{{position:absolute;top:62px;left:16px;right:16px;display:flex;justify-content:space-between;z-index:5}}.hnav .g2{{display:flex;gap:8px}}
.gls{{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.38);display:flex;align-items:center;justify-content:center}}
.fcard{{position:absolute;top:294px;left:0;right:0;bottom:0;background:{T['bg']};border-radius:26px 26px 0 0;padding:24px 16px 0}}
.seal-row{{display:flex;align-items:flex-start;gap:8px;margin-bottom:24px;font-size:15px;line-height:20px}}.seal-row .ic{{margin-top:1px}}
.mrow{{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}}.mrow b{{font-size:16px;line-height:21px}}
.mrow span{{font-size:17px;line-height:22px}}
.msec{{margin:12px 0 12px;font-size:21px;line-height:26px;font-weight:700}}
.mi{{margin-bottom:12px;display:flex;flex-direction:column}}.mi b{{font-size:16px;line-height:21px}}
.mi span{{margin-top:2px;font-size:13px;line-height:18px;color:{S}}}
.amenu{{position:absolute;top:114px;left:16px;width:240px;padding:5px 0;border-radius:18px;background:#28292E;border:1px solid rgba(255,255,255,.2);
box-shadow:0 4px 12px rgba(0,0,0,.3);z-index:8}}
.am{{position:relative;min-height:46px;padding:0 16px;display:flex;align-items:center;gap:12px}}
.am.on:before{{content:"";position:absolute;left:6px;right:6px;top:1px;bottom:1px;border-radius:12px;background:{T['fill']}}}.am>*{{position:relative}}
.amt{{flex:1;min-width:0;display:flex;flex-direction:column;padding:8px 0}}.am b{{font-size:15px;line-height:20px;font-weight:400}}
.am i{{font-style:normal;margin-top:2px;font-size:13px;line-height:18px;color:{S}}}
.wah{{height:56px;display:flex;align-items:center;gap:8px;padding:0 16px 0 6px;border-bottom:0.5px solid rgba(255,255,255,.08)}}
.av{{width:36px;height:36px;border-radius:50%;background:#7A5A40;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;color:#fff;flex:none}}
.av.sm{{width:32px;height:32px;font-size:13px}}
.whn{{flex:1;min-width:0;display:flex;flex-direction:column}}.whn b{{font-size:17px;line-height:22px;color:{WA['text']}}}
.whn span{{font-size:12px;line-height:16px;color:{WA['sec']};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.wac{{position:absolute;top:110px;left:0;right:0;bottom:84px;padding:12px 10px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;background:{WA['bg']}}}
.day{{align-self:center;padding:4px 10px;border-radius:8px;background:#182229;font-size:12px;line-height:16px;color:{WA['sec']}}}
.wb{{position:relative;max-width:314px;border-radius:12px;padding:3px 3px 22px;color:{WA['text']};font-size:16px;line-height:21px}}
.wb.in{{align-self:flex-start;background:{WA['inb']};border-top-left-radius:2px}}
.wb.out{{align-self:flex-end;background:{WA['outb']};border-top-right-radius:2px;padding-right:66px;padding-bottom:3px}}
.wap{{border-radius:9px;overflow:hidden;background:{WA['card']};margin-bottom:2px}}
.wpt{{padding:8px 10px;display:flex;flex-direction:column;gap:2px}}.wpt b{{font-size:15px;line-height:20px}}
.wpt span{{font-size:13px;line-height:17px;color:{WA['sec']}}}.wpt i{{font-style:normal;font-size:12px;line-height:16px;color:{WA['sec']}}}
.wx{{padding:5px 8px 0}}.lnk{{color:{WA['link']};text-decoration:underline;overflow-wrap:anywhere}}
.wt{{position:absolute;right:9px;bottom:4px;font-size:11px;line-height:14px;color:rgba(233,237,239,.6)}}
.wai{{position:absolute;left:0;right:0;bottom:0;height:84px;padding:8px 12px 34px;display:flex;align-items:center;gap:14px;background:{WA['bg']};
border-top:0.5px solid rgba(255,255,255,.08)}}
.wf{{flex:1;height:36px;border-radius:18px;background:{WA['field']}}}
.og{{position:relative;width:308px;height:161px;overflow:hidden}}
.og.paper{{background:{PAPER['bg']};color:{PAPER['ink']};display:grid;grid-template-columns:1fr 1px 112px;gap:0 16px;padding:16px 18px 12px}}
.og.paper:before{{content:"";grid-column:2;grid-row:1;background:{PAPER['rule']}}}
.ogl{{grid-column:1;grid-row:1;display:flex;flex-direction:column}}
.ogr{{grid-column:3;grid-row:1;display:flex;flex-direction:column;font-size:9px;line-height:12px;font-weight:700}}
.ogsec{{margin:7px 0 2px;font-size:7.5px;line-height:10px;font-weight:700;color:{PAPER['soft']}}}.ogsec:first-child{{margin-top:1px}}
.ogit{{margin-bottom:2px}}
.ogrl{{display:block;height:1px;margin:7px 0 6px;background:{PAPER['rule']}}}
.ogp{{display:flex;justify-content:space-between;font-size:9px;line-height:12px}}.ogp b{{font-weight:700}}
.ogrow{{margin-top:40px;display:grid;grid-template-columns:393px repeat(3,393px);gap:0 40px;align-items:start}}
.ogcap{{font-size:15px;line-height:20px;color:#4A4843}}.ogcap b{{display:block;font-size:17px;line-height:22px;color:#141310;margin-bottom:4px}}
.ogkt{{font-size:13px;line-height:18px;color:#4A4843;margin-bottom:8px}}.ogkt b{{color:#141310;margin-right:6px}}
.ogkc{{width:308px;border-radius:9px;overflow:hidden;box-shadow:0 0 0 .5px rgba(17,18,20,.14)}}
.ogd{{font-size:8px;line-height:10px;color:{PAPER['mute']}}}
.ogn{{margin-top:3px;font-family:ED;font-size:23px;line-height:26px}}.ogn.s1{{font-size:18px;line-height:21px}}.ogn.s2{{font-size:15px;line-height:18px}}.ogn.w{{color:#fff;font-size:21px;line-height:25px;margin-top:10px;max-width:250px}}
.ogc{{margin-top:3px;font-size:8.5px;line-height:11px;color:{PAPER['soft']}}}.ogc.w{{color:{S};font-size:10px;line-height:13px;max-width:240px}}
.ogs{{margin-top:auto;display:flex;align-items:center;gap:5px;font-size:6.5px;line-height:8px;color:{PAPER['mute']};white-space:nowrap}}
.ogs img{{height:7px}}.ogs i{{width:1px;height:7px;background:rgba(17,18,20,.28)}}
.og.dark{{background:#0A0B0D;padding:14px 16px;display:flex;flex-direction:column}}.ogi{{width:30px;height:30px;border-radius:7px}}
.ogw{{position:absolute;right:14px;bottom:12px;height:9px}}
.sab{{position:relative;z-index:6;height:76px;display:flex;align-items:center;gap:10px;padding:0 16px 0 12px;background:#1C1C1E;border-bottom:0.5px solid rgba(255,255,255,.12)}}
.sab img{{width:50px;height:50px;border-radius:11px}}
.sat{{flex:1;display:flex;flex-direction:column}}.sat b{{font-size:15px;line-height:20px}}.sat span{{font-size:13px;line-height:18px;color:#8E8E93}}
.ver{{font-size:16px;line-height:21px;font-weight:700;color:#0A84FF}}
.web{{position:absolute;top:130px;left:0;right:0;bottom:92px;overflow:hidden}}
.whero{{position:relative;height:236px;overflow:hidden;background:#2A2A24}}.whero>img{{width:100%;height:100%;object-fit:cover}}
.whero .hid{{bottom:40px}}.whero.brand{{height:168px}}
.wsheet{{position:relative;margin-top:-26px;border-radius:26px 26px 0 0;background:{T['bg']};padding:24px 16px 120px}}
.wtoday{{display:flex;align-items:center;gap:8px;margin-bottom:20px;font-size:15px;line-height:20px;color:{S}}}.wtoday b{{color:{T['text']};font-weight:700}}
.dotg{{flex:none;width:8px;height:8px;border-radius:50%;background:#30D158}}
.wword{{height:30px;display:block}}.wbio{{margin-top:8px;font-size:15px;line-height:20px;color:rgba(255,255,255,.86)}}
.winv{{display:flex;align-items:center;gap:12px}}.wtile{{width:44px;height:44px;border-radius:11px;overflow:hidden;flex:none}}
.wtile img{{width:100%;height:100%;object-fit:cover}}.wwho{{display:flex;flex-direction:column}}.wwho b{{font-size:17px;line-height:22px}}
.wwho i{{font-style:normal;font-size:13px;line-height:18px;color:{S}}}
.wttl{{margin-top:16px;font-size:26px;line-height:32px;font-weight:700}}.wsub{{margin:6px 0 20px;font-size:15px;line-height:20px;color:{S}}}
.lbtn{{display:flex;align-items:center;justify-content:center;gap:8px}}.lbtn img{{height:16px;margin-top:2px}}
.cclose{{position:absolute;top:58px;right:16px;z-index:5}}
.wpad{{padding:12px 16px 0}}.wpad.top{{padding-top:20px}}
.wmeta{{font-size:15px;line-height:20px;color:{S}}}.wmenu{{margin-top:16px}}
.wicon{{width:44px;height:44px;border-radius:10px;margin-bottom:16px}}
.wcta{{position:absolute;left:0;right:0;bottom:92px;padding:12px 16px 12px;background:rgba(10,11,13,.94);border-top:0.5px solid {T['line']};z-index:5}}
.wcta .btn{{margin-top:0}}.wcta .bl{{margin-top:8px}}
.sbb{{position:absolute;left:0;right:0;bottom:0;height:92px;padding:8px 12px 0;background:#1C1C1E;border-top:0.5px solid rgba(255,255,255,.12);z-index:6}}
.sf{{height:44px;border-radius:12px;background:#2C2C2E;display:flex;align-items:center;justify-content:space-between;padding:0 14px;font-size:15px}}
.su{{display:flex;align-items:center;gap:5px}}.aa{{font-size:15px;font-weight:700}}
.code{{height:50px;border-radius:12.5px;border:1px solid {T['line']};display:flex;align-items:center;justify-content:space-between;padding:0 16px;
font-size:17px;line-height:22px}}.code span{{display:flex;align-items:center;gap:6px;font-size:15px;font-weight:400;color:{S}}}
.fby{{margin:8px 12px 0;font-size:13px;line-height:18px;color:{S}}}
.grp.pad{{padding:12px}}
.flab{{font-size:13px;line-height:18px;font-weight:700;color:{S}}}
.fld{{margin-top:6px;height:50px;border-radius:12.5px;background:{T['fill']};display:flex;align-items:center;padding:0 16px;font-size:17px}}
.vp .title+.sub{{margin-bottom:16px}}
.shs{{position:absolute;left:0;right:0;bottom:0;border-radius:26px 26px 0 0;background:#1C1C1E;padding:16px 16px 42px;z-index:7}}
.shh{{display:flex;align-items:center;gap:12px;padding-bottom:16px;border-bottom:0.5px solid rgba(255,255,255,.12)}}
.shh img{{width:44px;height:44px;border-radius:10px}}.shh>span{{flex:1;display:flex;flex-direction:column}}.shh b{{font-size:15px;line-height:20px}}
.shh i{{font-style:normal;font-size:13px;line-height:18px;color:#8E8E93}}
.apps{{display:flex;justify-content:space-between;padding:20px 6px}}.app{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;line-height:16px;width:72px}}
.app i{{width:60px;height:60px;border-radius:15px;display:flex;align-items:center;justify-content:center}}
.sha{{height:50px;border-radius:12.5px;background:#2C2C2E;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:17px}}
.ld{{margin-top:22px;text-align:center;font-size:20px;line-height:25px;font-weight:700;color:rgba(255,255,255,.88)}}
.lt2{{text-align:center;font-size:92px;line-height:100px;font-weight:700;color:rgba(255,255,255,.92)}}
.nfs{{position:absolute;left:10px;right:10px;bottom:112px;display:flex;flex-direction:column;gap:8px}}
.nf{{display:flex;gap:10px;padding:12px 14px;border-radius:22px;background:rgba(58,58,66,.72);border:0.5px solid rgba(255,255,255,.08)}}
.ni{{width:38px;height:38px;border-radius:9px;flex:none}}.ni.mail{{background:#1D7CF2;display:flex;align-items:center;justify-content:center}}
.nt2{{flex:1;min-width:0;display:flex;flex-direction:column;font-size:15px;line-height:20px}}
.nh{{display:flex;justify-content:space-between;gap:8px}}.nh b{{font-weight:700}}.nh i{{flex:none;font-style:normal;font-size:13px;color:rgba(248,248,245,.6)}}
.lk1,.lk2{{position:absolute;bottom:44px;width:50px;height:50px;border-radius:50%;background:rgba(58,58,66,.72);display:flex;align-items:center;justify-content:center}}
.lk1{{left:46px}}.lk2{{right:46px}}
.seal{{display:flex;align-items:center;justify-content:center;border-radius:50%;border:1.5px solid}}
.cel{{position:absolute;left:0;right:0;top:0;height:852px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center}}
.cfel{{position:absolute;top:278px;left:28px;right:28px;font-size:17px;line-height:22px;font-weight:700;color:{S}}}
.cname{{margin-top:16px;font-family:ED;font-size:44px;line-height:54px}}.cname.k{{color:{PAPER['ink']}}}
.cwhere{{margin-top:2px;font-size:15px;line-height:20px;color:{S}}}.cwhere.k{{color:{PAPER['soft']}}}
.cbot{{position:absolute;left:0;right:0;bottom:0;padding:0 16px 34px}}.cbot .btn{{margin-top:8px}}
.ctxt{{font-size:15px;line-height:20px;color:{S};text-align:center;padding:0 12px 16px}}
.stbar{{position:relative;z-index:3;margin:2px 8px 0;height:2px;border-radius:1px;background:rgba(255,255,255,.35)}}.stbar i{{display:block;width:40%;height:2px;background:#fff}}
.sth{{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:10px 12px}}.sth>span:nth-child(2){{flex:1;display:flex;gap:8px;align-items:baseline}}
.sth b{{font-size:15px}}.sth i{{font-style:normal;font-size:13px;color:{S}}}
.story{{position:absolute;left:0;right:0;top:118px;height:656px;border-radius:12px;background:{PAPER['bg']};color:{PAPER['ink']};
display:flex;flex-direction:column;align-items:center;text-align:center;padding:28px 28px 24px}}
.stw{{height:16px;margin-bottom:64px}}
.stn{{margin-top:48px;font-family:ED;font-size:26px;line-height:33px}}
.sty{{margin-top:6px;font-size:15px;line-height:20px;color:{PAPER['soft']}}}.stl{{margin-top:8px;font-size:15px;line-height:20px;font-weight:700}}
.ogs.st{{margin-top:auto;font-size:11px;line-height:14px}}.ogs.st img{{height:11px}}.ogs.st i{{height:11px}}
.strep{{position:absolute;left:12px;right:12px;bottom:34px;height:44px;display:flex;align-items:center;gap:12px}}
.strep>span:first-child{{flex:1;height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.5);display:flex;align-items:center;padding:0 16px;font-size:15px}}
.ccbox{{padding:20px 0 0;display:flex;flex-direction:column;gap:16px;border-top:2px solid #141310}}
.cct{{font-size:21px;line-height:26px;font-weight:700;color:#141310}}
.cc{{display:flex;flex-direction:column;gap:2px;font-size:15px;line-height:20px;color:#4A4843}}.cc b{{font-size:17px;line-height:22px;color:#141310}}
.gbox{{grid-column:span 3;display:flex;flex-direction:column}}
.gtab{{display:flex;flex-direction:column;gap:14px;padding-top:16px;border-top:2px solid #141310}}
.gsub{{margin:40px 0 12px;font-size:17px;line-height:22px;font-weight:700;color:#141310}}
.gr{{display:grid;grid-template-columns:200px 1fr;gap:0 24px;align-items:baseline}}
.gr b{{font-size:17px;line-height:22px;color:#141310}}.gr span{{font-size:15px;line-height:20px;color:#4A4843}}
"""


def render(n):
    html = pt.HERE / f'compartir_{n}.html'
    html.write_text(page(n), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 2400
    out = OUTS[n - 1]
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--force-device-scale-factor={SCALE}',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={out}', f'file://{html}'],
                   capture_output=True)
    print(out, height, int(height * SCALE))


if __name__ == '__main__':
    render(1)
    render(2)
