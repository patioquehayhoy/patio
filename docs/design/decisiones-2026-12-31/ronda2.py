"""Segunda ronda de las decisiones del 31 dic 2026, con lo que dijo Parco: el alta con la cuenta a la vista (una lectura sin cuenta en
la C), los puntitos del mapa en oscuro a pantalla completa, el menú de la bienvenida más editorial y el semáforo con lo que dijo Jev
(docs/research/jev-semaforo-horario-*-2026-12-31.json) y cómo se ve con daltonismo. Usa las piezas de `decisiones.py`."""
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import decisiones as d  # noqa: E402

bv, ic, nw = d.bv, d.ic, d.nw
TXT, SEC, MUTE, ACC = d.TXT, d.SEC, d.MUTE, d.ACC
LOGO = d.ROOT / 'assets/images/logo-negro.png'


# ─────────────────────────────── 5 · El alta, con la cuenta ───────────────────────────────
def alta():
    a, b, _ = d.alta_phones()
    c = d.phone(bv.status() + d.nav('chevron-back', 'Antes de publicar')
                + '<div class="page"><div class="sts" style="margin-top:0">Así te encuentran en el mapa.</div>'
                + '<div class="box" style="margin-top:24px"><div class="fld"><div class="fl2">Tu correo</div><div class="fv">fonda.rosa@ejemplo.mx</div></div>'
                + '<div class="fld" style="padding-top:4px"><div class="fl2">Nombre del negocio</div><div class="fv">Fonda Doña Rosa</div></div></div>'
                + f'<div class="box" style="margin-top:12px"><div class="pr"><div class="it">{ic("navigate-outline", 22, TXT)}</div>'
                + f'<div class="pt"><b>Usar mi ubicación actual</b><span>{nw("La forma más rápida de aparecer en el mapa.")}</span></div>{ic("chevron-forward", 16, MUTE)}</div></div>'
                + '<div class="b50 acc" style="margin-top:24px">Publicar</div>'
                + f'<div class="sts" style="font-size:13px;line-height:18px;margin-top:12px">{nw("Te mandamos un código para confirmar tu correo.")}</div></div>')
    cols = [
        ('A · Como está', 'Primero su correo y el código; luego seis preguntas antes de que Patio lea su menú.',
         d.pills([('Tu correo', ''), ('Nombre', ''), ('Tipo', ''), ('Ubicación', ''), ('Horario', ''), ('Pagos', ''), ('Foto', ''), ('Tu menú', 'menu')])
         + '<div class="count">7 pasos antes del primer menú.</div>', a, False),
        ('B · Cuenta, nombre y dónde, luego tu menú', 'Su correo, el nombre y dónde; después, la foto del menú. Lo demás queda en Hoy como '
         'pendientes. El tipo lo propone Patio al leer el menú (hay que construirlo).',
         d.pills([('Tu correo', ''), ('Nombre', ''), ('Ubicación', ''), ('Tu menú', 'menu'), ('Horario, pagos y foto, en Hoy', 'later')])
         + '<div class="count">3 pasos antes del primer menú.</div>', b, False),
        ('C · Primero tu menú, una vez sin cuenta', 'Tu idea: la foto de una vez y Patio la lee sin pedir nada, una sola vez por teléfono. '
         'Para publicar, su correo, el nombre y dónde. Sin cuenta no se publica ni se vuelve a leer. Hay que construir la lectura sin '
         'cuenta y su tope en el servidor. Recomendada.',
         d.pills([('Tu menú, 1 vez sin cuenta', 'menu'), ('Correo, nombre y dónde al publicar', ''), ('Lo demás, en Hoy', 'later')])
         + '<div class="count">0 pasos antes; 3 datos al publicar.</div>', c, True),
    ]
    d.render('decision-5-alta-2-2026-12-31', '5 · El alta del negocio, con la cuenta',
             'Corrección: hoy la cuenta va primero y sin ella Patio no lee ningún menú, porque el servidor cuenta cada lectura en esa '
             'cuenta. Nadie lee gratis sin registrarse. En la C, con tu idea, lee una vez sin cuenta y la pide para publicar.', cols)


# ─────────────────────────────── 8 · Los puntitos en oscuro ───────────────────────────────
def spread():
    rnd = random.Random(31)
    dots = []
    for row in range(11):
        for col in range(5):
            x = 34 + col * 80 + rnd.uniform(-26, 26) + (40 if row % 2 else 0)
            y = 190 + row * 52 + rnd.uniform(-18, 18)
            if 20 < x < 373 and rnd.random() < 0.78:
                dots.append((round(x), round(y)))
    return dots


DOTS = spread()
FOLLOWED = {3, 11, 19, 27}


def dark_map(rest):
    dots = ''.join(f'<div class="dot" style="left:{x - 5}px;top:{y - 5}px;background:{ACC if i in FOLLOWED else rest}"></div>'
                   for i, (x, y) in enumerate(DOTS))
    return d.phone(bv.map_svg() + dots + bv.status() + bv.search_top() + d.foodie_tabs('Mapa'), light=False)


def puntitos():
    cols = [
        ('A · Como está', 'Tinta llena, casi blanca. Los que sigues, en naranja.', '', dark_map(TXT), False),
        ('B · Gris tenue', 'La tinta al 50 %: se ven (4.4 a 1 contra el mapa) y los naranjas resaltan solos. Recomendada.', '', dark_map(MUTE), True),
    ]
    d.render('decision-8-puntitos-oscuro-2026-12-31', '8 · Los puntitos del mapa, en oscuro',
             'El Mapa alejado a pantalla completa, como se ve en tu teléfono en oscuro.', cols)


# ─────────────────────────────── 9 · El menú de la bienvenida, más editorial ───────────────────────────────
DISHES = [('Caldo de pollo', 'Con arroz y verduras'), ('Mole con arroz', 'Pierna o muslo'), ('Agua de jamaica', '')]


def dish_lines(color_sec, size=16, line=21):
    return ''.join(f'<div style="padding:5px 0"><div style="font-size:{size}px;line-height:{line}px;font-weight:700">{n}</div>'
                   + (f'<div style="font-size:13px;line-height:18px;color:{color_sec};margin-top:1px">{dd}</div>' if dd else '') + '</div>'
                   for n, dd in DISHES)


def card_editorial():
    return (f'<div class="float" style="top:416px;padding:12px">'
            f'<div class="ed" style="font-size:26px;line-height:33px">Fonda Doña Rosa</div>'
            f'<div style="font-size:13px;line-height:18px;color:{SEC};margin-top:2px">{nw("Jardines del Pedregal de San Ángel · 350 m")}</div>'
            '<div style="height:1px;background:rgba(255,255,255,0.12);margin:8px 0"></div>'
            '<div style="display:flex;justify-content:space-between;font-size:13px;line-height:18px;font-weight:700"><span>Menú del día</span><span>$85</span></div>'
            f'<div style="margin-top:2px">{dish_lines(SEC)}</div></div>')


def sheet():
    gray = '#6B6B66'
    inner = ('<div style="width:360px;height:640px;background:#F8F8F5;color:#111214;padding:40px 32px;box-sizing:border-box;position:relative">'
             f'<div style="font-size:13px;line-height:18px;color:{gray}">Jueves, 31 de diciembre</div>'
             '<div class="ed" style="font-size:32px;line-height:40px;margin-top:4px">Fonda Doña Rosa</div>'
             f'<div style="font-size:15px;line-height:20px;color:{gray};margin-top:12px">Jardines del Pedregal de San Ángel<br>8:00 – 18:00</div>'
             '<div style="height:1px;background:rgba(0,0,0,0.12);margin:16px 0 14px"></div>'
             '<div style="display:flex;justify-content:space-between;font-size:13px;line-height:18px;font-weight:700"><span>Menú del día</span><span>$85</span></div>'
             f'<div style="margin-top:4px">{dish_lines(gray, 17, 22)}</div>'
             f'<div style="position:absolute;left:32px;bottom:32px;display:flex;align-items:center;gap:6px;font-size:11px;line-height:14px;color:{gray}">'
             f'<img src="file://{LOGO}" style="height:10px"><span style="color:rgba(0,0,0,0.2)">|</span>Descubre qué comer cerca de ti.</div></div>')
    return (f'<div style="position:absolute;left:{(393 - 360 * 0.62) / 2}px;top:258px;width:{360 * 0.62}px;height:{640 * 0.62}px;'
            'box-shadow:0 12px 32px rgba(0,0,0,0.45);z-index:6;overflow:hidden">'
            f'<div style="transform:scale(0.62);transform-origin:0 0">{inner}</div></div>')


def bienvenida():
    cols = [
        ('A · Así va', 'La tarjeta del menú como la viste: el menú arriba y el lugar abajo, en gris.', '', d.welcome(0, d.menu_card()), False),
        ('B · Como la ficha', 'El nombre en Editorial, como «El domingo» en la tercera; la colonia debajo y el menú como en la hoja: la '
         'sección con su precio y los platillos. Las tres pantallas quedan de la misma familia. Recomendada.', '', d.welcome(0, card_editorial()), True),
        ('C · La hoja del menú', 'La hoja que el negocio manda por WhatsApp, en papel, sobre el mapa: la fecha, el nombre, la colonia, el '
         'horario, el menú y la firma.', '', d.welcome(0, sheet()), False),
    ]
    d.render('decision-9-menu-editorial-2026-12-31', '9 · El menú de la bienvenida, más editorial',
             'Solo cambia la tarjeta del menú de la primera pantalla; los avisos y la lista se quedan como te gustaron.', cols)


# ─────────────────────────────── 10 · El semáforo, con Jev ───────────────────────────────
def protan(hex_color):
    """Cómo lo ve alguien con protanopía (Machado, Oliveira y Fernandes 2009, severidad 1)."""
    rgb = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    m = [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]
    out = [max(0.0, min(1.0, sum(m[r][k] * lin[k] for k in range(3)))) for r in range(3)]
    srgb = [12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055 for c in out]
    return '#' + ''.join(f'{round(c * 255):02X}' for c in srgb)


PLACES = [('Fonda Poblana', 'Narvarte · 450 m · Abierto · cierra 18:00'), ('Tacos El Güero', 'Del Valle · 1.1 km · Cierra 15:30'),
          ('Cocina Económica Doña Mary', 'San Pedro de los Pinos · 2 km · Abre mañana 8:00')]
OPTIONS = {
    'A': (('#15803D', '#B88600', '#8E8E93'), ('#30D158', '#FFD60A', '#636366')),
    'B': (('#111214', '#F2612F', '#C7C7CC'), ('#F3F3F0', '#FF6A3D', '#636366')),
    'E': (('#15803D', '#F2612F', '#8E8E93'), ('#30D158', '#FF6A3D', '#636366')),
    'D': ((None, None, None), (None, None, None)),
}


def rows(colors, dark, sim=False):
    card, tile, ink, sub = ('#1C1C1E', '#2C2C2E', '#F3F3F0', 'rgba(243,243,240,.6)') if dark else ('#FFFFFF', '#EFEEEA', '#111214', 'rgba(17,18,20,.6)')
    out = []
    for (name, detail), color in zip(PLACES, colors):
        if color and sim:
            color = protan(color)
        dot = (f'<i style="position:absolute;top:-3px;right:-3px;width:9px;height:9px;border-radius:5px;background:{color};'
               f'box-shadow:0 0 0 2px {card}"></i>') if color else ''
        out.append(f'<div style="display:flex;gap:12px;padding:12px;align-items:center"><div style="position:relative;width:44px;height:44px;'
                   f'border-radius:11px;background:{tile};flex:none">{dot}</div><div style="min-width:0"><b style="display:block;font-size:16px;'
                   f'line-height:21px;font-weight:700;color:{ink}">{name}</b><span style="display:block;font-size:13px;line-height:18px;color:{sub}">'
                   f'{nw(detail)}</span></div></div>')
    frame = '#000' if dark else '#F7F6F2'
    return (f'<div style="background:{frame};padding:12px;border-radius:24px"><div style="background:{card};border-radius:18px">'
            f'{"".join(out)}</div></div>')


def semaforo_col(key):
    light, dark = OPTIONS[key]
    return (f'<div style="display:flex;flex-direction:column;gap:12px">{rows(light, False)}{rows(dark, True)}'
            f'<div class="mini" style="margin:4px 0 -4px">Con daltonismo (protanopía), en claro</div>{rows(light, False, True)}</div>')


def semaforo():
    cols = [
        ('A · Como está: verde, ámbar y gris', 'La que menos se confunde con otra cosa de la app (0.9&nbsp;de&nbsp;4). Con daltonismo el verde y el '
         'ámbar se separan poco, y lo escrito lo confirma. En Jev no gana ninguna pregunta. Recomendada.', '', semaforo_col('A'), True),
        ('B · Tinta, naranja y gris', 'La que más gusta a la vista (44&nbsp;% de comensales), pero el punto negro no dice qué es: sin explicación '
         'lo entiende el 16&nbsp;%. Su naranja se confunde con los lugares que sigues (1.8&nbsp;de&nbsp;4).', '', semaforo_col('B'), False),
        ('E · Verde, naranja y gris', 'La más rápida en Jev (46&nbsp;%) y con la que menos se equivocan (37&nbsp;%). Con daltonismo el verde y el '
         'naranja se ven casi iguales (abajo), y es la que más se confunde (2.0&nbsp;de&nbsp;4).', '', semaforo_col('E'), False),
        ('D · Sin punto', 'La que se entiende sin explicación (49&nbsp;%): lo dice el texto. De un vistazo es la más lenta (5&nbsp;%).', '', semaforo_col('D'), False),
    ]
    d.render('decision-10-semaforo-2026-12-31', '10 · El punto del horario, con Jev',
             'Jev: 36 comensales y 24 negocios, cada pregunta dos veces y sin decir qué cuesta cada una. Tu duda se sostiene: ningún punto se '
             'explica solo. El que no estorba y se distingue con daltonismo es el de hoy.', cols)


if __name__ == '__main__':
    for name in sys.argv[1:] or ['alta', 'puntitos', 'bienvenida', 'semaforo']:
        globals()[name]()
