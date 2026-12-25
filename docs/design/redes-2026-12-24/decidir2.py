#!/usr/bin/env python3
"""Las respuestas de Parco a las cinco decisiones (24 dic 2026, noche) y lo que pidió después, una imagen por tema para
verla en el celular: 6 la voz B+C, 7 el subtítulo (Jev, tercera vuelta), 8 la firma del cartel con la P sin cuadro,
9 el número del carrusel con la P a la derecha, 10 las vistas previas (la lista con su autor, el perfil con aire y el
círculo con rebase), 11 los tips y las novedades en la app (referencia de Parco: la tarjeta de Claude, IMG_0087) y
12 la lista como estaba, más el círculo de quien la armó (Parco, 25 dic: «solo era añadir el circulito»).
Jev: docs/research/jev-subtitulo-firma-2026-12-24.json (36 comensales y 24 negocios).
Uso: python3 decidir2.py [n=alto …] && zsh render.sh <ruta completa>/decidir-n.html ../decidir-2026-12-24/n.png"""
import importlib.util
import sys
from pathlib import Path

import compartir
import numero
import voz2
from comun import ACCENT, INK, LOGO_K, MUTE, SOFT, css, ion, nw
from redes import P_K, art, print_poster

HERE = Path(__file__).parent
HEIGHTS = {n: 2600 for n in range(6, 17)}
HEIGHTS[16] = 3900
WIDTHS = {16: 1000}
HEIGHTS[17] = 3700
HEIGHTS[18] = 3000
HEIGHTS[15] = 4400
for arg in sys.argv[1:]:
    k, v = arg.split('=')
    HEIGHTS[int(k)] = int(v)

spec = importlib.util.spec_from_file_location('pm', HERE.parent / 'panoramico-2026-12-24/perfil-mapa.py')
pm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pm)

CARD = f"""
.wrap{{padding:28px 32px}}.k{{width:480px}}
.kt{{font-size:28px;line-height:34px;font-weight:700;color:#292929}}.ks{{font-size:16px;line-height:22px;color:#5a5a55;margin:6px 0 18px}}
.ko{{background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);margin-bottom:14px}}
.ko.rec{{box-shadow:inset 0 0 0 2px {ACCENT}}}
.kh{{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}}.kh b{{font-size:21px;line-height:26px;color:{INK}}}
.kl{{font-size:18px;line-height:25px;color:{INK};margin-bottom:10px}}
.kl i{{display:block;font-style:normal;font-size:13px;line-height:18px;font-weight:700;color:{MUTE}}}
.kn{{font-size:16px;line-height:23px;color:{SOFT};padding-top:10px}}.kn b{{color:{INK}}}
.kf{{font-size:17px;line-height:24px;color:{SOFT};margin-top:4px}}.kf b{{color:{INK}}}
.tg{{font-size:13px;line-height:18px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px;white-space:nowrap}}.tg.on{{background:{ACCENT}}}
.vr{{margin-top:16px}}.vw{{font-size:13px;line-height:18px;font-weight:700;color:{MUTE}}}
.vt{{font-size:15px;line-height:20px;color:{MUTE};margin-top:2px}}.vt b{{font-weight:700}}
.vn{{font-size:18px;line-height:25px;color:{INK};margin-top:4px}}.vx{{font-size:14px;line-height:19px;color:{SOFT};margin-top:4px}}
.sgr{{display:flex;gap:14px;align-items:flex-start}}
.sg{{display:flex;align-items:center;gap:14px;height:84px;padding:0 18px;background:#F8F8F5;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);margin-bottom:10px}}
.sgw{{height:30px}}
.two{{display:flex;gap:16px}}.lab{{font-size:13px;line-height:18px;font-weight:700;color:{MUTE};margin:14px 0 6px}}
.opt{{display:flex;gap:16px;align-items:flex-start}}.ot{{flex:1;min-width:0}}
.ot p{{margin:0 0 10px;font-size:15px;line-height:21px;color:{SOFT}}}.ot p b{{color:{INK}}}"""

JEV = 'Jev, tercera vuelta: 36&nbsp;comensales y 24&nbsp;negocios, 24&nbsp;dic.'


def tag(text, on=False):
    return f'<span class="tg{" on" if on else ""}">{nw(text)}</span>'


def head(text, badge=''):
    return f'<div class="kh"><b>{text}</b>{badge}</div>'


def box(inner, rec=False):
    return f'<div class="ko{" rec" if rec else ""}">{inner}</div>'


def page(n, title, sub, body, css_, foot=''):
    body = (body + (f'<div class="kf">{foot}</div>' if foot else '')).replace(' %', '\u00a0%')
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{css_}{CARD}</style></head><body data-size="{WIDTHS.get(n, 480)}x{HEIGHTS[n]}">'
            f'<div class="wrap"><div class="k" style="width:{WIDTHS.get(n, 480)}px"><div class="kt">{nw(title)}</div><div class="ks">{nw(sub)}</div>{body}</div></div></body></html>')


# 6 · La voz: B con lo mejor de C ────────────────────────────────────────────────────────────────────────
def vrow(where, new, today=None, note=''):
    t = f'<div class="vt"><b>Hoy:</b> «{nw(today)}»</div>' if today else ''
    x = f'<div class="vx">{nw(note)}</div>' if note else ''
    return f'<div class="vr"><div class="vw">{where}</div>{t}<div class="vn">«{nw(new)}»</div>{x}</div>'


C6 = (box(head('Para invitar · B+C', tag('Nueva', True))
          + vrow('Bienvenida · Sigue tus lugares', 'Te avisamos en cuanto suben su menú o sacan promo, antes de que se acabe.',
                 'Te avisamos en cuanto suben su menú o tienen promo. Tú decides de quién.')
          + vrow('Bienvenida · Tus lugares de siempre', 'Guárdalos por ocasión —la cruda, la cita, el lunes— y pásaselos a quien quieras.',
                 'Guárdalos por ocasión y pásaselos a quien quieras.')
          + vrow('Permisos', 'Dos cosas y arrancamos.', 'Patio necesita un par de cosas antes de empezar.')
          + vrow('Crear cuenta', 'Para seguir lugares, reseñar y que no se te pierda ninguno.',
                 'Para seguir lugares, reseñar y no perder tus favoritos.')
          + vrow('Aviso al seguir', 'Listo: te avisamos en cuanto suba su menú.', 'Te avisaremos cuando publique')
          + vrow('Sin resultados', 'Uy, por aquí no hay chilaquiles. Dale una vuelta al mapa o échate otro antojo.',
                 note='Ya está así desde el 5 dic.')
          + vrow('Post', 'Fonda Lupita, Narvarte: comida corrida de $95 con agua del día. Sazón de la buena.',
                 note='El nombre, la colonia y el precio van derechos; la chispa, al final.'), True)
      + box(head('El dato · como hoy (A)')
            + '<div class="vn">Comida corrida · $95</div><div class="vn">Abierto hasta las 17:00</div>'
            + f'<div class="vx">{nw("Platillos, precios y horarios, tal cual: a A le creen el 70 % y a C el 4 %.")}</div>'))
F6 = 'Si alguna no te convence, dime cuál y la cambio. Con tu sí va a la app, al sistema (Marca 09) y al agente de&nbsp;contenido.'


# 7 · El subtítulo ──────────────────────────────────────────────────────────────────────────────────────
def store(letter, sub, nums, badge='', rec=False):
    return box(head(letter, badge) + voz2.store_row(sub) + f'<div class="kn">{nums}</div>', rec)


C7 = (store('E · nueva', 'Dónde comer hoy, cerca de ti', 'Comensales <b>46 %</b> · negocios <b>32 %</b> · clara <b>3.2</b>&nbsp;de&nbsp;4',
            tag('Recomendada', True), True)
      + store('A', 'Menús del día cerca de ti', 'Comensales <b>36 %</b> · negocios <b>51 %</b> · clara <b>3.0</b>&nbsp;de&nbsp;4')
      + store('F · nueva', 'Encuentra dónde comer hoy', 'Comensales <b>10 %</b> · negocios <b>11 %</b> · clara <b>3.1</b>&nbsp;de&nbsp;4')
      + store('C · la tuya', 'Elige dónde comer hoy', 'Comensales <b>8 %</b> · negocios <b>7 %</b> · clara <b>2.9</b>&nbsp;de&nbsp;4'))
F7 = ('Tu ley se cumple: <b>sin un verbo que pida algo, solo lo que hay</b>. E es la más clara y la que más eligen los comensales; '
      'los negocios prefieren A. «Elige» quedó al último. Ninguna se lee más amplia (2.0 a 2.2 de 4) ni pesa más (1.5 de 4 en '
      '«te pone a&nbsp;pensar»).')


# 8 · La firma del cartel ───────────────────────────────────────────────────────────────────────────────
def poster_bare():
    """El cartel firmado con la P sola, sin cuadro, del mismo alto que la palabra."""
    word = f'<img class="wm" src="file://{LOGO_K}" style="left:22px;top:360px;height:14px">'
    out = print_poster('patio')
    assert word in out
    return out.replace(word, f'<img class="wm" src="file://{P_K}" style="left:22px;top:360px;height:14px">')


def sign(letter, name, poster, mark, nums, badge='', rec=False):
    return box(head(f'{letter} · {name}', badge) + f'<div class="sgr">{art(poster, 306, 396, 150)}'
               f'<div style="flex:1;min-width:0"><div class="sg">{mark}</div><div class="kn" style="padding-top:0">{nums}</div></div></div>', rec)


C8 = (sign('A', 'P sola, sin cuadro', poster_bare(), f'<img src="file://{P_K}" style="height:30px">',
           'Saben qué buscar <b>1 %</b><br>Luego reconocen la P <b>74 %</b><br>Negocios <b>1 %</b>')
      + sign('B', 'Patio, como está', print_poster('patio'), f'<img class="sgw" src="file://{LOGO_K}">',
             'Saben qué buscar <b>94 %</b><br>Luego reconocen la P <b>7 %</b><br>Negocios <b>76 %</b>', tag('Recomendada', True), True))
F8 = ('Tienes razón: <b>la P es la contracción de Patio</b> y juntas son «oríllese a la orilla». Pero el cartel es el primer '
      'contacto y con la P sola 1 % sabría qué buscar. La P se aprende donde el nombre ya va a su lado: en Instagram tu círculo '
      'va junto a «patio» y en el celular el ícono lleva «Patio» abajo. Así Netflix: su N para la app y las redes desde 2016, '
      'y la palabra en sus&nbsp;anuncios.')


# 9 · El número del carrusel ────────────────────────────────────────────────────────────────────────────
def slide_r(n, name, note, credit, img, pos):
    """A con la P a la derecha, en el renglón del número; los dos cuelgan del margen de arriba."""
    return (f'<div class="sl"><div class="hd"><div class="num">{n}</div><img class="pmr" src="file://{P_K}"></div>'
            f'<div class="nm">{nw(name)}</div><div class="nt">{nw(note)}</div>'
            f'<div class="ph" style="background:#000 url(\'file://{img}\') {pos}/cover no-repeat"></div><div class="cr">{nw(credit)}</div></div>')


def slide_f(n, name, note, credit, img, pos):
    """A con la P al pie, a la derecha del crédito, como firma."""
    return (f'<div class="sl"><div class="num" style="margin-top:-9px">{n}</div><div class="nm">{nw(name)}</div><div class="nt">{nw(note)}</div>'
            f'<div class="ph" style="background:#000 url(\'file://{img}\') {pos}/cover no-repeat"></div>'
            f'<div class="crr"><div class="cr">{nw(credit)}</div><img class="pmf" src="file://{P_K}"></div></div>')


def num_opt(make, letter, name, badge='', rec=False):
    slides = ''.join(f'<div>{art(make(*c), 360, 480, 216)}</div>' for c in (numero.CASES[1], numero.CASES[2]))
    return box(head(f'{letter} · {name}', badge) + f'<div class="two">{slides}</div>', rec)


C9 = (num_opt(lambda *c: numero.slide('a', *c), 'A', 'Como está')
      + num_opt(slide_r, 'A2', 'La P a la derecha', tag('Recomendada', True), True)
      + num_opt(slide_f, 'A3', 'La P al pie'))
F9 = ('En A2 el número abre la lectura y la P firma en su mismo renglón, como el nombre de la revista junto al número de página. '
      'Iría igual en la portada del carrusel. Del NYT no pude abrir sus listas: bloquea a las herramientas de&nbsp;IA.')
CSS9 = numero.CSS + """
.hd{display:flex;justify-content:space-between;align-items:flex-start;margin-top:-9px}.hd .num{margin-top:0}.pmr{height:16px;margin-top:9px}
.crr{display:flex;align-items:flex-end;gap:16px;margin-top:12px}.crr .cr{flex:1;margin-top:0}.pmf{height:14px;flex:none;margin-bottom:1px}"""


LONG_LIST = 'Las 12 fondas para comer bien en la Narvarte y la Doctores'  # 58 de las 60 letras de app/coleccion


# 10 · Las vistas previas ───────────────────────────────────────────────────────────────────────────────
OG = 448


def og(inner):
    return f'<div class="flat">{compartir.og(inner, OG)}</div>'


C10 = (box(head('Lista', tag('Nueva', True)) + og(compartir.og_list())
           + '<div class="lab">Caso largo</div>'
           + og(compartir.og_list(LONG_LIST, 'Fernanda Sánchez de la Vega', compartir.CARO))
           + f'<div class="kn">{nw("Quién la armó, con su círculo y su nombre, como en la lista dentro de la app.")}</div>', True)
       + box(head('Perfil', tag('Nueva', True)) + og(compartir.og_profile())
             + '<div class="lab">Caso largo</div>'
             + og(compartir.og_profile('Fernanda Sánchez de la Vega', '1,248 reseñas · 12,480 seguidores'))
             + f'<div class="kn">{nw("El círculo baja al renglón donde empieza el título en Lugar y Lista, y se alinea con Patio saliéndose 1 de 50 por lado.")}</div>', True)
       + box(head('Lugar · como está') + og(compartir.og_place())
             + '<div class="lab">Caso largo</div>'
             + og(compartir.og_place('Panadería y Cafetería La Esperanza de San Ángel', 'Menú de hoy · desayunos de $150–$1,250'))
             + f'<div class="kn">{nw("Sin el logo del negocio: la foto y el nombre bastan, y no compiten logos.")}</div>'))
F10 = ('Tu regla se llama <b>overshoot</b> (rebase): la O se sale un poquito de la línea para verse del mismo alto que la H. '
       'Con el círculo pasa igual: alineado justo, se ve&nbsp;metido.')


# 12 · La lista: como estaba, más el círculo ───────────────────────────────────────────────────────────
def og_list_before():
    """La lista como la aprobó Parco el 24 dic, sin el círculo."""
    return (f'<div class="full" style="background:#000 url(\'file://{compartir.CAFE}\') right -30px top 40% / 62% auto no-repeat"></div>'
            f'<img class="wm" src="file://{compartir.LOGO_W}" style="left:20px;top:20px;height:17px">'
            f'<div class="o22" style="left:20px;top:60px;width:220px;color:#fff">{nw("5 cafés para trabajar en Polanco")}</div>'
            f'<div class="o14" style="left:20px;top:154px;width:220px;color:rgba(255,255,255,.85)">Lista de Fer G.</div>')


C12 = (box(head('Antes') + og(og_list_before()))
       + box(head('Ahora', tag('Con el círculo', True)) + og(compartir.og_list())
             + '<div class="lab">Caso límite: 58 de 60 letras y un nombre largo</div>'
             + og(compartir.og_list(LONG_LIST, 'Fernanda Sánchez de la Vega', compartir.CARO))
             + f'<div class="kn">{nw("Lo demás queda igual: la foto, Patio, el título y «Lista de Fer G.». Si el título es muy largo, baja a 17 para no pisar la foto.")}</div>', True)
       + box(head('Lugar · también como estaba') + og(compartir.og_place())
             + '<div class="lab">Caso largo</div>'
             + og(compartir.og_place('Panadería y Cafetería La Esperanza de San Ángel', 'Menú de hoy · desayunos de $150–$1,250'))))


# 13 · La orilla de la foto ────────────────────────────────────────────────────────────────────────────
C13 = (box(head('Lista') + '<div class="lab" style="margin-top:0">Sin degradado, como la original</div>' + og(compartir.og_list())
           + '<div class="lab">Con un desvanecido corto en la orilla</div>' + og(compartir.og_list(fade=True)))
       + box(head('Lugar') + '<div class="lab" style="margin-top:0">Sin degradado, como la original</div>' + og(compartir.og_place())
             + '<div class="lab">Con un desvanecido corto en la orilla</div>' + og(compartir.og_place(fade=True))))
F13 = ('El desvanecido empieza donde empieza la foto y mide 32 de 400: solo oscurece su orilla y no toca el texto. '
       'Lo recomiendo porque esconde la línea recta de abajo y la hoja cortada de la&nbsp;lista.')


# 14 · La pleca: las tres versiones ────────────────────────────────────────────────────────────────────
def three(fn):
    return ''.join(f'<div class="lab"{" style=\'margin-top:0\'" if i == 0 else ""}>{lab}</div>' + og(fn(fade))
                   for i, (lab, fade) in enumerate((('A · Como la primera: se nota la pleca', False),
                                                    ('B · Degradado largo, como la 10', 'long'),
                                                    ('C · Desvanecido corto', True))))


C14 = (box(head('Lista') + three(lambda f: compartir.og_list(fade=f)))
       + box(head('Lugar') + three(lambda f: compartir.og_place(fade=f))))
F14 = ('<b>B</b> se come más de la foto: en la lista, la hoja de abajo y las flores de la izquierda. <b>C</b> borra la pleca con lo mínimo; '
       'es la que&nbsp;recomiendo.')


# 15 · La A con todos sus casos ────────────────────────────────────────────────────────────────────────
FACES = [compartir.IMG / f'cara-{i}.jpg' for i in range(1, 6)]
LIMIT_TITLE = 'Las 12 fonditas para comer bien en la Narvarte y la Doctores'  # 60 justas
LIMIT_NAME = 'María Guadalupe del Socorro Josefina H.'  # 40 y su inicial (CONTENT_STRESS_CASES)


def og_place_v1(name, sub, src):
    """Como estaba hasta hoy (12-lista.png): la foto desde 192 y la columna de 210; aquí con una foto real."""
    return (f'<div class="full" style="background:#000"></div>'
            f'<div class="ogph" style="left:192px;background:#000 url(\'file://{src}\') center / cover no-repeat"></div>'
            f'<img class="wm" src="file://{compartir.LOGO_W}" style="left:20px;top:20px;height:17px">'
            f'<div class="ogcol" style="top:62px;width:210px"><div class="o26" style="color:#fff">{nw(name)}</div>'
            f'<div class="o14" style="margin-top:12px;color:rgba(255,255,255,.85)">{nw(sub)}</div></div>')


def og_list_v1(title, by, img):
    """Como estaba hasta hoy: con más de 34 letras, el título a 17 en una columna de 150, sin más pasos."""
    return (f'<div class="full" style="background:#000 url(\'file://{compartir.CAFE}\') right -30px top 40% / 62% auto no-repeat"></div>'
            f'<img class="wm" src="file://{compartir.LOGO_W}" style="left:20px;top:20px;height:17px">'
            f'<div class="ogcol" style="top:60px;width:150px"><div class="o17n" style="color:#fff">{nw(title)}</div>'
            f'<div class="ogby"><div class="ogta" style="background-image:url(\'file://{img}\')"></div>'
            f'<span>{nw("Lista de " + by)}</span></div></div>')


def case(i, label, inner, first=False, bad=False):
    style = ' style="margin-top:0' + (';color:#C2410C' if bad else '') + '"' if first else (' style="color:#C2410C"' if bad else '')
    return (f'<div class="lab"{style}>{label}<span class="fitnote"></span></div>'
            f'<div class="flat" id="c{i}">{compartir.og(inner, OG)}</div>')


LIST_CASES = [
    ('Corto · «Tacos» · Leo', 'Tacos', 'Leo', FACES[0], False),
    ('Típico · 32 letras · Fer G.', '5 cafés para trabajar en Polanco', 'Fer G.', FACES[3], False),
    ('Largo · 42 letras · María Guadalupe H. · foto real', 'Fondas con comida corrida de menos de $100', 'María Guadalupe H.', FACES[2], True),
    ('Límite · 60 letras · 40 y su inicial', LIMIT_TITLE, LIMIT_NAME, FACES[4], False),
]
PLACE_CASES = [
    ('Corto · Lupita · $25 · foto real', 'Lupita', 'Menú de hoy · $25', True),
    ('Típico · Cocina Doña Mary · $95', 'Cocina Doña Mary', 'Menú de hoy · comida corrida, $95', False),
    ('Típico · dos palabras · Fonda Poblana', 'Fonda Poblana', 'Menú de hoy · comida corrida, $95', False),
    ('Largo · 26 letras · $280', 'Cocina Económica Doña Mary', 'Menú de hoy · Especialidades de la casa, $280', False),
    ('Límite · 30 letras · su precio con el nombre más largo', 'Antojitos Mexicanos La Güerita',
     'Menú de hoy · Tacos de guisado, canasta y dorados, $1,250–$2,950', False),
    ('Sin menú hoy · su giro y su colonia', 'Taquería Orinoco', 'Taquería · Jardines del Pedregal de San Ángel', False),
]
C15 = (box(head('Dónde se rompe la A')
           + case(1, 'Con una foto clara, el nombre y el precio entran a la foto y no se leen',
                  og_place_v1('Fonda Poblana', 'Menú de hoy · comida corrida, $95', compartir.REAL), True, True)
           + case(2, 'En el límite, el nombre de quien la armó se corta abajo', og_list_v1(LIMIT_TITLE, LIMIT_NAME, FACES[4]), bad=True)
           + case(3, 'Si el texto no toca la foto, le quedan 150: un nombre de dos palabras ya no cabe a 26',
                  compartir.og_place('Fonda Poblana', 'Menú de hoy · comida corrida, $95'), bad=True))
       + box(head('Otro acomodo: la foto en 4:5', tag('Cabe todo', True))
             + f'<div class="kn" style="padding-top:0">{nw("La misma A, con la foto en 4:5 como las de las reseñas, pegada a la derecha. El texto tiene 200 y nunca la toca: los nombres de dos palabras caben a 26 y solo lo largo baja de tamaño.")}</div>'
             + '<div class="lab" style="font-size:15px;color:#292929;margin-top:16px">Lista</div>'
             + ''.join(case(10 + i, lab, compartir.og_list(t, by, face, compartir.REAL if real else compartir.CAFE, real, layout=compartir.TALL), i == 0)
                       for i, (lab, t, by, face, real) in enumerate(LIST_CASES))
             + '<div class="lab" style="font-size:15px;color:#292929;margin-top:24px">Lugar</div>'
             + ''.join(case(20 + i, lab, compartir.og_place(n, sub, compartir.REAL if real else compartir.JAMAICA, real, layout=compartir.TALL), i == 0)
                       for i, (lab, n, sub, real) in enumerate(PLACE_CASES)), True)
       + '<pre id="fitlog" style="display:none"></pre>' + compartir.FIT_JS)
F15 = 'Es una imagen: no cambia con la letra grande ni con el modo oscuro. Abajo de ella, WhatsApp pone el título y la&nbsp;descripción.'


COMP_NAMES = {'tira': ('A · La tira', 'La foto arriba a lo ancho; abajo, una tira negra con el texto y Patio a la derecha.'),
              'pleca': ('B · La pleca', 'La foto completa; abajo a la izquierda, una pleca negra del ancho de su texto, con Patio arriba.'),
              'marco': ('C · El marco', 'La foto con un marco negro; abajo, la tira con el texto y Patio a la derecha.'),
              'tira-foto': ('D · Patio sobre la foto', 'La tira abajo lleva solo el texto; Patio va arriba a la izquierda, sobre la foto.')}
C16_CASES = [
    ('Corto · Lupita · foto real', lambda c: compartir.comp_place(c, 'Lupita', 'Menú de hoy · comida corrida', compartir.REAL, True)),
    ('Límite · 30 letras y su menú más largo', lambda c: compartir.comp_place(c, 'Antojitos Mexicanos La Güerita', 'Menú de hoy · Tacos de guisado, canasta y dorados')),
    ('Sin menú hoy · su giro y su colonia', lambda c: compartir.comp_place(c, 'Taquería Orinoco', 'Taquería · Jardines del Pedregal de San Ángel')),
    ('Lista límite · 60 letras · 40 y su inicial', lambda c: compartir.comp_list(c, LIMIT_TITLE, LIMIT_NAME, FACES[4])),
]


def comp_box(k, comp):
    name, desc = COMP_NAMES[comp]
    cells = ''.join(f'<div>{case(100 * k + i, lab, fn(comp), True)}</div>' for i, (lab, fn) in enumerate(C16_CASES))
    return box(head(name, '<span class="okfit"></span>') + f'<div class="kn" style="padding-top:0">{nw(desc)}</div>'
               + f'<div style="display:grid;grid-template-columns:448px 448px;gap:16px 40px;margin-top:12px">{cells}</div>', comp == 'tira')


C16 = (''.join(comp_box(k + 1, c) for k, c in enumerate(compartir.COMPS))
       + '<pre id="fitlog" style="display:none"></pre>' + compartir.FIT_JS)
F16 = 'Sin precio en la imagen: va en el texto que WhatsApp pone abajo. En las listas, el círculo de quien la armó. Todo sobre negro sólido, sin&nbsp;degradado.'


A_PLACES = [
    ('Corto · Lupita · foto real', 'Lupita', 'Menú de hoy · comida corrida', True),
    ('Típico · Cocina Doña Mary', 'Cocina Doña Mary', 'Menú de hoy · comida corrida', False),
    ('Típico · dos palabras · Fonda Poblana', 'Fonda Poblana', 'Menú de hoy · comida corrida', False),
    ('Largo · 26 letras', 'Cocina Económica Doña Mary', 'Menú de hoy · Especialidades de la casa', False),
    ('Límite · 30 letras y su menú más largo', 'Antojitos Mexicanos La Güerita', 'Menú de hoy · Tacos de guisado, canasta y dorados', False),
    ('Sin menú hoy · su giro y su colonia', 'Taquería Orinoco', 'Taquería · Jardines del Pedregal de San Ángel', False),
]
C17 = (box(head('Lugar') + ''.join(case(300 + i, lab, compartir.comp_place('tira', n, sub, compartir.REAL if real else compartir.JAMAICA, real), i == 0)
                                    for i, (lab, n, sub, real) in enumerate(A_PLACES)), True)
       + box(head('Lista') + ''.join(case(400 + i, lab, compartir.comp_list('tira', t, by, face, compartir.REAL if real else compartir.CAFE, real), i == 0)
                                     for i, (lab, t, by, face, real) in enumerate(LIST_CASES)), True)
       + '<pre id="fitlog" style="display:none"></pre>' + compartir.FIT_JS)


FOTO = [('foto-ai', 'A · Arriba a la izquierda', 'Donde Instagram y WhatsApp ponen la marca. Con el velo de la ficha: 35&nbsp;% arriba, para que se lea en una foto clara.'),
        ('foto-ad', 'B · Arriba a la derecha', 'Con el mismo velo. Arriba a la izquierda queda libre para la foto.'),
        ('foto-bd', 'C · Abajo a la derecha, sobre la foto', 'Pegada a la tira, como firma de fotógrafo. El velo sube desde la tira.')]
F_CASES = [('Foto clara · Lupita', lambda c: compartir.comp_place(c, 'Lupita', 'Menú de hoy · comida corrida', compartir.REAL, True)),
           ('Portada · el nombre más largo', lambda c: compartir.comp_place(c, 'Antojitos Mexicanos La Güerita', 'Menú de hoy · Tacos de guisado, canasta y dorados')),
           ('Lista límite', lambda c: compartir.comp_list(c, LIMIT_TITLE, LIMIT_NAME, FACES[4]))]
C18 = (''.join(box(head(t) + f'<div class="kn" style="padding-top:0">{d}</div>'
                   + ''.join(case(500 + 10 * k + i, lab, fn(c), i == 0) for i, (lab, fn) in enumerate(F_CASES)), k == 0)
               for k, (c, t, d) in enumerate(FOTO))
       + '<pre id="fitlog" style="display:none"></pre>' + compartir.FIT_JS)


# 11 · Tips y novedades ─────────────────────────────────────────────────────────────────────────────────
T = pm.DARK
K11 = 200 / pm.W


def frame(overlay, rows=True):
    pins = ''.join(pm.drop(T, x, y, g, h) for x, y, g, h in pm.HIS)
    places = [pm.place_row(T, pm.L1, 'Cocina Doña Mary', f'Narvarte · {pm.STAR} 4.7 · 350 m', 'open'),
              pm.place_row(T, pm.L3, 'Fonda Margarita', f'Del Valle · {pm.STAR} 4.6 · 2.1 km', 'closed')]
    sheet = pm.sheet(T, places, pm.H - 34 - 16 - 68 * len(places) - 20) if rows else ''
    inner = (f'<div class="ph">{pm.mapbg(T)}{pins}{pm.status(T)}{pm.field(T, pm.search_closed(T))}{pm.chips(T)}{sheet}'
             f'{overlay}</div>')
    return (f'<div style="width:200px;height:{pm.H * K11:.1f}px;position:relative;flex:none">'
            f'<div style="position:absolute;left:0;top:0;transform:scale({K11:.5f});transform-origin:0 0">{inner}</div></div>')


def glass_x(x, y):
    return (f'<div class="gx" style="left:{x}px;top:{y}px;background:{T["glass"]};box-shadow:inset 0 0 0 1px {T["edge"]}">'
            f'{ion("close", 22, T["text"])}</div>')


TIP = (f'<div class="tar" style="left:255.5px;top:149px;border-bottom-color:{T["surface"]}"></div>'
       f'<div class="tip" style="background:{T["surface"]};box-shadow:inset 0 0 0 1px {T["edge"]},0 4px 12px rgba(0,0,0,.14)">'
       f'<div style="flex:1;min-width:0"><div class="tipt" style="color:{T["text"]}">{nw("Tus listas, en el mapa")}</div>'
       f'<div class="tipb" style="color:{T["sec"]}">{nw("Toca Listas para ver solo los lugares que guardaste.")}</div></div>'
       f'<div class="tipx">{ion("close", 20, T["sec"])}</div></div>')

CARDX = (f'<div class="dim"></div><div class="wn" style="background:{T["surface"]};box-shadow:inset 0 0 0 1px {T["edge"]}">'
         f'<div class="wni" style="background:{T["fill"]}">'
         f'<div class="wtabs"><span>Reseñas</span><span>Fotos</span><span class="on" style="color:{T["text"]};box-shadow:inset 0 -2px 0 {ACCENT}">Listas</span></div>'
         f'<div class="wrow"><div class="wtile" style="background-image:url(\'file://{pm.L2}\')"></div>'
         f'<div><div style="font-size:15px;line-height:20px;font-weight:600;color:{T["text"]}">5 cafés para trabajar</div>'
         f'<div style="font-size:13px;line-height:18px;color:{T["sec"]}">Lista · 5 lugares</div></div></div></div>'
         f'{glass_x(12, 12)}'
         f'<div class="wnt" style="color:{T["text"]}">{nw("Tus listas, en tu perfil")}</div>'
         f'<div class="wnb" style="color:{T["sec"]}">{nw("Desde el «···» de una lista, agrégala a tu perfil y la verá quien te sigue.")}</div>'
         f'<div class="wbtn">Continuar</div></div>')

NEW = [('bookmark', 'Tus listas, en tu perfil', 'Agrégalas desde su «···» y las ve quien te sigue.'),
       ('map', 'El mapa abre como lo dejaste', 'Los lugares que ya viste salen al instante.'),
       ('chatbubbles', 'Los perfiles abren en reseñas', 'Lo primero que ves es lo que opina la gente.')]
PANEL = (f'<div class="pnl" style="background:{T["bg"]}">{pm.status(T)}{glass_x(16, 52)}'
         f'<div class="pnt" style="color:{T["text"]}">{nw("Lo nuevo en Patio")}</div>'
         + ''.join(f'<div class="pr"><div class="pri" style="background:{T["fill"]}">{ion(i, 22, ACCENT)}</div>'
                   f'<div style="flex:1;min-width:0"><div class="prt" style="color:{T["text"]}">{nw(a)}</div>'
                   f'<div class="prs" style="color:{T["sec"]}">{nw(b)}</div></div></div>' for i, a, b in NEW)
         + '<div class="wbtn" style="position:absolute;left:16px;right:16px;bottom:42px;margin:0">Continuar</div></div>')


def tip_opt(letter, name, screen, lines, badge='', rec=False):
    text = ''.join(f'<p><b>{k}</b> {nw(v)}</p>' for k, v in lines)
    return box(head(f'{letter} · {name}', badge) + f'<div class="opt">{screen}<div class="ot">{text}</div></div>', rec)


C11 = (tip_opt('A', 'Tip junto a lo que explica', frame(TIP),
               [('Cuándo:', 'la primera vez que llegas ahí, si todavía no lo usas.'),
                ('Se va:', 'al usarlo o con ✕, y no vuelve. Uno al día como máximo.'),
                ('Apple:', 'cerca de lo que explica, de una o dos frases, y nunca a quien ya lo usó.')],
               tag('Primeras veces', True), True)
       + tip_opt('B', 'Tarjeta, como Claude', frame(CARDX),
                 [('Cuándo:', 'una vez, al abrir después de una actualización con algo nuevo que se ve.'),
                  ('Se va:', 'con «Continuar» o ✕.'),
                  ('Ojo:', 'reabre tu «nada de cards que suben desde abajo» del 3 dic.')])
       + tip_opt('C', 'Panel «Lo nuevo»', frame(PANEL, rows=False),
                 [('Cuándo:', 'una vez, después de un lanzamiento con dos o tres cosas.'),
                  ('Se va:', 'con «Continuar» o ✕, y queda en Ajustes por si lo quieres volver a ver.'),
                  ('Tu regla:', 'panel completo, como pediste el 3 dic.')],
                 tag('Lanzamientos', True), True))
F11 = ('Nada de promociones ni pasos de configuración en un tip (Apple lo pide así). Con tu sí armo las dos piezas en el sistema, '
       'con VoiceOver desde el&nbsp;principio.')
CSS11 = css() + pm.css + "body{font-family:NM,-apple-system,sans-serif}" + f"""
.gx{{position:absolute;width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(12px)}}
.tar{{position:absolute;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:9px solid;z-index:3}}
.tip{{position:absolute;left:16px;right:16px;top:157px;border-radius:18px;padding:12px 8px 12px 16px;display:flex;gap:8px;align-items:flex-start;z-index:2}}
.tipt{{font-size:16px;line-height:21px;font-weight:600}}.tipb{{font-size:15px;line-height:20px;margin-top:2px}}
.tipx{{width:28px;height:28px;display:flex;align-items:center;justify-content:center;flex:none}}
.dim{{position:absolute;inset:0;background:rgba(0,0,0,.45)}}
.wn{{position:absolute;left:8px;right:8px;bottom:8px;border-radius:36px;overflow:hidden;padding-bottom:16px}}
.wni{{height:176px;display:flex;flex-direction:column;justify-content:flex-end;padding:0 24px 22px}}
.wtabs{{display:flex;justify-content:space-around;font-size:15px;line-height:20px;font-weight:600;color:{T["mute"]};margin-bottom:14px}}.wtabs span{{padding-bottom:8px}}
.wrow{{display:flex;gap:12px;align-items:center}}.wtile{{width:44px;height:44px;border-radius:11px;background-size:cover;background-position:center;flex:none}}
.wnt{{font-family:Monument;font-size:21px;line-height:26px;margin:20px 16px 0}}.wnb{{font-size:15px;line-height:20px;margin:6px 16px 0}}
.wbtn{{height:50px;border-radius:12.5px;background:{ACCENT};color:#fff;font-size:16px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:20px 16px 0}}
.pnl{{position:absolute;inset:0;z-index:5}}.pnt{{position:absolute;left:16px;top:116px;font-family:Monument;font-size:26px;line-height:32px}}
.pr{{display:flex;gap:12px;align-items:flex-start;padding:12px 16px;position:relative;top:172px}}
.pri{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}}
.prt{{font-size:16px;line-height:21px;font-weight:600;margin-top:2px}}.prs{{font-size:13px;line-height:18px;margin-top:2px}}"""

PAGES = [
    (6, 'Voz: B con lo mejor de C', 'Donde se invita: bienvenida, avisos, vacíos y redes. El dato sigue derecho.', C6, voz2.CSS, F6),
    (7, 'Subtítulo: la que solo dice lo que hay', f'«Dónde comer hoy, cerca de ti»: 28 de 30 letras. {JEV}', C7, voz2.CSS, F7),
    (8, 'Firma del cartel: Patio, como está', f'Jev midió la P sola, sin cuadro; con cuadro, 5&nbsp;%. {JEV}', C8, voz2.CSS, F8),
    (9, 'El número: A, con la P a la derecha', 'Instagram ya pone tu círculo con la P arriba a la izquierda de cada post: ahí, la del cuadro se repite.',
     C9, CSS9, F9),
    (10, 'Vistas previas: el autor y el aire', 'La lista con quien la armó y el perfil con el círculo despegado de Patio. Con sus casos largos.',
     C10, compartir.CSS, F10),
    (11, 'Tips y novedades, como Claude', 'Tu captura es una novedad tras actualizar. Recomiendo A para las primeras veces y C para los lanzamientos.',
     C11, CSS11, F11),
    (12, 'La lista: como estaba, más el círculo', 'Regresé la lista y el lugar a como los aprobaste. Lo único nuevo es el círculo de quien armó la lista.',
     C12, compartir.CSS, ''),
    (13, 'La orilla de la foto', 'Las dos van a lo ancho: el texto a la izquierda, sobre negro, y la foto a la derecha. La original no tiene degradado.',
     C13, compartir.CSS, F13),
    (14, 'La pleca: las tres versiones', 'Desde la primera, la foto va en su recuadro a la derecha y su orilla se nota abajo. La única sin esa pleca fue la del degradado largo, la que te mandé en la 10.',
     C14, compartir.CSS, F14),
    (15, 'La A con todos sus casos', 'Lo que cambia: el título de la lista (hasta 60 letras), quién la armó (hasta 40 y su inicial), el nombre del lugar (hasta 30), su menú de hoy o su colonia, y la foto: su portada o una foto real.',
     C15, compartir.CSS, F15),
    (16, 'La tira y la pleca: cuatro composiciones', 'Cada una con sus casos: el nombre corto, el más largo, sin menú y la lista en su límite. Lo largo baja de tamaño; nada se corta.',
     C16, compartir.CSS, F16),
    (17, 'A · La tira, con todos sus casos', 'La foto arriba a lo ancho y la tira negra abajo, con Patio a la derecha. Lo largo baja de tamaño; nada se corta.',
     C17, compartir.CSS, F16),
    (18, 'Patio en la foto: tres lugares', 'La tira abajo lleva solo el texto, a todo lo ancho, y Patio va en la foto.',
     C18, compartir.CSS, 'Sin precio en la imagen: va en el texto que WhatsApp pone abajo. En las listas, el círculo de quien la armó. El único velo es el de la ficha: negro al 35&nbsp;%, solo donde va&nbsp;Patio.'),
]
for n, title, sub, body, css_, foot in PAGES:
    (HERE / f'decidir-{n}.html').write_text(page(n, title, sub, body, css_, foot))
print('ok')
