"""Vacíos de toda la app (Parco, 28 dic 2026): el vacío a dos tonos de la ficha (el que le gustó «a puro texto») como
la pieza de todos. Antes (captura real del primer día, oscuro) y dos formas de la misma pieza:
A, arriba y a la izquierda, como la ficha y como Divan; B, al centro, como hoy."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/refresh-vacios-2026-12-28.png'
SHOTS = D.HERE / 'antes/vacios'
H = 760

SCREENS = [
    dict(name='Menús · negocio', shot='negocio/historial-dark.png', icon='book-outline', head='',
         a='Aquí se juntan tus menús.', b='Todavía no hay ninguno.',
         sub='Tómale foto al pizarrón o escríbelo a mano. Cada uno se queda para usarlo otro día.', act='Crear menú', one='Todavía no tienes menús.'),
    dict(name='Actividad · negocio', shot='negocio/resenas-dark.png', icon='heart-outline', head='Actividad',
         a='Aquí te llega lo que dicen de ti.', b='Todavía nada.',
         sub='Reseñas, comentarios y me gusta salen aquí en cuanto pasan.', act='Compartir tu ficha', one='Todavía no te llega nada.'),
    dict(name='Patios · comensal', shot='comensal/favoritos-dark.png', icon='storefront-outline', head='',
         a='Aquí salen los lugares que sigues.', b='Todavía no sigues ninguno.',
         sub='Síguelos desde su ficha y te dicen qué hay hoy.', act='Buscar algo rico', one='Todavía no sigues ningún lugar.'),
    dict(name='Perfil · comensal, Reseñas', shot='comensal/cuenta-dark.png', icon='star-outline', head='profile',
         a='Aquí salen tus reseñas.', b='Todavía no escribes ninguna.',
         sub='Cuenta qué comiste y dónde: le sirve a quien busca.', act='Buscar un lugar', one='Todavía no escribes reseñas.'),
]


def header(kind):
    if kind == 'profile':
        tabs = ''.join(f'<div class="tab{" on" if i == 0 else ""}">{ic(n, 22, T["text"] if i == 0 else T["mute"])}</div>'
                       for i, n in enumerate(['star', 'grid-outline', 'list-outline']))
        return (f'<div class="ptop"><div class="user">vale.come</div><div class="prow"><i class="av">V</i>'
                f'<div><div class="pn">Valeria M.</div><div class="nums"><span><b>0</b>reseñas</span><span><b>0</b>seguidores</span>'
                f'<span><b>0</b>seguidos</span></div></div></div><div class="ebtn">Editar perfil</div><div class="tabs">{tabs}</div></div>')
    if kind:
        return f'<div class="nav">{ic("chevron-back", 24, T["text"])}<span>{kind}</span><i></i></div>'
    return '<div class="nav"></div>'


def empty(sc, centered, short=False):
    cls = 'ev c' if centered else 'ev'
    if short:
        return (f'<div class="{cls}">{ic(sc["icon"], 32, T["mute"])}'
                f'<div class="et" style="color:{T["text"]}">{nw(sc["one"])}</div>'
                f'<div class="ea" style="color:{T["accent"]}">{sc["act"]}</div></div>')
    return (f'<div class="{cls}">{ic(sc["icon"], 32, T["mute"])}'
            f'<div class="et" style="color:{T["text"]}">{nw(sc["a"])}</div>'
            f'<div class="et" style="color:{T["mute"]}">{nw(sc["b"])}</div>'
            f'<div class="es" style="color:{T["sec"]}">{nw(sc["sub"])}</div>'
            f'<div class="ea" style="color:{T["accent"]}">{sc["act"]}</div></div>')


def after(sc, centered, short=False):
    fill = 'grow' if centered else ''
    return (f'<div class="ph" style="background:{T["bg"]}">{header(sc["head"])}'
            f'<div class="body {fill}">{empty(sc, centered, short)}</div></div>')


def before(sc):
    return f'<div class="ph" style="background:{T["bg"]} url(\'file://{SHOTS / sc["shot"]}\') top/393px auto no-repeat"></div>'


ROWS = [
    ('Antes', 'El primer día, como sale hoy: cuatro pantallas, cuatro formas (título de marca, cuadro con ícono, botón naranja o '
              'un renglón suelto).', before),
    ('A · Arriba y a la izquierda (recomendada)', 'La pieza de la ficha: ícono delgado, lo que va aquí en tinta, lo que falta en '
     'gris, una frase y la acción en texto. Empieza donde empieza el texto de todo (28).', lambda sc: after(sc, False)),
    ('B · Al centro', 'La misma pieza, al centro de la pantalla, como hoy.', lambda sc: after(sc, True)),
]

import sys
if '--corto' in sys.argv:
    OUT = D.ROOT / 'docs/design/refresh-vacios-2-2026-12-28.png'
    ROWS = [
        ('A · Arriba y a la izquierda', 'Un renglón y la acción (lo que ganó en Jev), donde empezaría la lista, en 28 como el texto '
         'de todo.', lambda sc: after(sc, False, True)),
        ('B · Al centro', 'Lo mismo al centro de la pantalla (Jev: 85 % entiende más rápido y 88 % la ve más cuidada).',
         lambda sc: after(sc, True, True)),
    ]

CSS = D.CSS + f"""
.grid{{grid-template-columns:repeat(4,393px)}}
.ph{{width:393px;height:{H}px;border-radius:44px;overflow:hidden;position:relative;display:flex;flex-direction:column}}
.nav{{height:64px;display:flex;align-items:center;justify-content:space-between;padding:20px 16px 0;color:{T['text']};font-size:17px;font-weight:700}}
.nav i{{width:24px}}
.body{{padding:0 16px}}.body.grow{{flex:1;display:flex;align-items:center;justify-content:center;padding-bottom:64px}}
.ev{{padding:24px 12px 0;display:flex;flex-direction:column;align-items:flex-start}}
.ev .ic{{margin-bottom:16px}}
.ev.c{{align-items:center;text-align:center;padding:0 28px}}
.et{{font-size:21px;line-height:26px}}
.es{{font-size:15px;line-height:20px;margin-top:8px}}
.ea{{font-size:16px;line-height:21px;font-weight:700;margin-top:12px}}
.row{{margin-top:40px}}
.ptop{{padding:20px 16px 0;color:{T['text']}}}
.user{{text-align:center;font-size:17px;font-weight:700;height:44px;line-height:44px}}
.prow{{display:flex;gap:16px;align-items:center;margin-top:4px}}
.av{{width:80px;height:80px;border-radius:40px;background:#2A2B30;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:32px;font-weight:700}}
.pn{{font-size:17px;line-height:22px;font-weight:700}}
.nums{{display:flex;gap:24px;margin-top:6px}}.nums span{{font-size:15px;line-height:20px;color:{T['sec']}}}.nums b{{display:block;font-size:17px;color:{T['text']}}}
.ebtn{{height:36px;border-radius:9px;background:{T['fill']};margin-top:16px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700}}
.tabs{{display:flex;margin:16px -16px 0;border-bottom:1px solid {T['line']}}}.tab{{flex:1;height:44px;display:flex;align-items:center;justify-content:center}}
.tab.on{{box-shadow:inset 0 -2px 0 {T['text']}}}
"""


TITLE = ' · un renglón' if '--corto' in sys.argv else ''


def build():
    rows = []
    for title, note, fn in ROWS:
        cells = ''.join(f'<div><div class="cap"><b>{sc["name"]}</b></div>{fn(sc)}</div>' for sc in SCREENS)
        rows.append(f'<div class="row"><h2>{title}</h2><div class="intro">{nw(note)}</div><div class="grid">{cells}</div></div>')
    intro = ('La forma de la ficha, que se lee a puro texto, para todos los vacíos de la app, en los dos papeles. Los textos son '
             'propuesta: tú les das la voz.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>Vacíos de toda la app{" · un renglón" if "--corto" in sys.argv else ""}</h1>'
            f'<div class="intro">{nw(intro)}</div>{"".join(rows)}'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'vacios.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 4 + 40 * 3
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},3000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', OUT)


if __name__ == '__main__':
    build()
