#!/usr/bin/env python3
"""Still del 24 dic 2026: ¿Patio completo o solo la P? Parco: «hay que definir cuándo usar Patio y cuándo únicamente la P…
tenemos Patio en vector y siento que es muy débil de grosor a veces con la tipografía bold». Tres reglas en las mismas piezas.
Logos: el vector y la P salen de Patio Logo.ai y P Logo.ai (Patio Identidad/Logos), sin fondo con logo/mask.cjs; el gis es el
de la app (assets/images/logo-*.png); «más peso» es un boceto (el vector engrosado 9 px a 3000): el trazo lo dibuja Parco.
Uso: python3 logo.py && zsh render.sh <ruta completa>/logo.html ../logo-uso-2026-12-24.png"""
from pathlib import Path

from comun import ACCENT, BONE, INK, LOGO_K, LOGO_W, MUTE, QR, ROOT, SOFT, css, nw

HERE = Path(__file__).parent
L = HERE / 'logo'
POR = ROOT / 'design-source/portadas-2026-11-28'
JAMAICA, CAFE = POR / '2-fonda-jamaica.jpg', POR / '4-cafeteria-flor-de-cafe.jpg'
PAIR = ('¿Qué hay hoy?', 'Saaaaaaabes.')

# Blanco y tinta de cada versión, y cuánto mide de ancho por cada punto de alto.
MARKS = {
    'vector': ((L / 'vector-white.png', L / 'vector-ink.png'), 2425 / 430),
    'gis': ((LOGO_W, LOGO_K), 880 / 161),
    'heavy': ((L / 'heavy-white.png', L / 'heavy-ink.png'), 2443 / 448),
    'p': ((L / 'p-white.png', L / 'p-ink.png'), 1464 / 668),
}


def mark(kind, white, x, y, h, center=False):
    (w_img, k_img), aspect = MARKS[kind]
    left = x - h * aspect / 2 if center else x
    return f'<img class="wm" src="file://{w_img if white else k_img}" style="left:{left:.1f}px;top:{y}px;height:{h}px">'


def low(img, drop):
    return f"background:#000 url('file://{img}') center {drop}px/100% auto no-repeat"


def bg(img, pos='center'):
    return f"background:#000 url('file://{img}') {pos}/cover no-repeat"


def art(inner, w, h, show_w):
    k = show_w / w
    return (f'<div class="artbox" style="width:{show_w:.1f}px;height:{h * k:.1f}px"><div class="art" style="width:{w}px;height:{h}px;'
            f'transform:scale({k:.5f})">{inner}</div></div>')


def at(x, y, w, cls, text, color):
    return f'<div class="{cls}" style="left:{x}px;top:{y}px;width:{w}px;color:{color}">{nw(text)}</div>'


# ── Las piezas (1 unidad = 3 px), con la firma y el nombre que dice cada regla ─────────────────────────
def reel(o):  # 360 × 640
    return (f'<div class="full" style="{low(JAMAICA, 240)}"></div>{mark(o["sign"], True, 22, 96, o["sign_h"])}'
            + at(22, 135, 300, 'kick', 'Martes 13 de enero · Narvarte', 'rgba(255,255,255,.75)')
            + at(22, 159, 300, 'd34', 'Cocina Doña Mary', '#fff')
            + at(22, 253, 268, 'dek', 'Mole de olla, enchiladas verdes y agua de jamaica. Comida corrida, $95.', 'rgba(255,255,255,.88)'))


def post(o):  # 360 × 480
    return (f'<div class="full" style="{low(CAFE, 130)}"></div>{mark(o["sign"], True, 22, 22, o["sign_h"])}'
            f'<div class="stk" style="top:62px"><div class="d30">{nw("5 cafés para trabajar en Polanco")}</div>'
            f'<div class="sm" style="margin-top:8px;color:rgba(255,255,255,.88)">Lista de Fer G. · 5 lugares</div></div>')


def og(o):  # 400 × 210
    return (f'<div class="full" style="background:#000 url(\'file://{JAMAICA}\') right -40px top 46% / 62% auto no-repeat"></div>'
            + mark(o['name'], True, 20, 20, o['og_h'])
            + f'<div class="o26" style="left:20px;top:{36 + o["og_h"]}px;width:210px;color:#fff">{nw("Cocina Doña Mary")}</div>'
            + f'<div class="o14" style="left:20px;top:{112 + o["og_h"]}px;width:210px;color:rgba(255,255,255,.85)">{nw("Menú de hoy · comida corrida, $95")}</div>')


def poster(o):  # carta: 306 × 396
    return (f'<div class="full" style="background:{BONE}"></div><div class="band" style="{bg(JAMAICA, "center 46%")}"><div class="full" style="background:rgba(0,0,0,.35)"></div>'
            f'<div class="d22" style="left:22px;top:92px;color:#fff">{PAIR[0]}</div><div class="d14" style="left:22px;top:120px;color:#fff">{PAIR[1]}</div></div>'
            + at(22, 170, 262, 'd26', 'Cocina Doña Mary', INK)
            + f'<img class="qr" src="file://{QR}" style="left:16px;top:214px;width:122px;height:122px">'
            + at(146, 236, 140, 'pr13', 'Apunta la cámara de tu celular', SOFT)
            + at(146, 286, 140, 'pr12', 'quehayhoy.mx/<wbr>cocina‑dona‑mary', INK)
            + mark(o['name'], False, 22, 396 - 22 - o['poster_h'], o['poster_h']))


def end(o):  # 360 × 480
    h = o['end_h']
    return (f'<div class="full" style="background:{INK}"></div>{mark(o["name"], True, 180, 196 - h, h, center=True)}'
            f'<div class="d30 ctr" style="top:226px;color:#fff">{PAIR[0]}</div><div class="d20 ctr" style="top:264px;color:#fff">{PAIR[1]}</div>'
            f'<div class="sm ctr" style="top:430px;color:rgba(255,255,255,.7)">{nw("Gratis en App Store y Google Play")}</div>')


OPTIONS = [
    dict(key='A', title='Patio firma todo', tag='Lo de hoy', sign='gis', sign_h=15, name='gis', og_h=13, poster_h=10, end_h=28,
         rule='La palabra Patio, en gis, firma cada pieza, chica y arriba a la izquierda. La P solo donde no cabe: la foto de perfil y el ícono (Marca 01 del sistema).'),
    dict(key='B', title='La P firma, Patio presenta', tag='Recomendada', sign='p', sign_h=16, name='gis', og_h=17, poster_h=14, end_h=40,
         rule='La P firma lo que publica la cuenta, que ya dice «patio» arriba de cada post. Patio completo, grande y solo, donde alguien que no nos conoce tiene que leer el nombre: el cierre, la vista previa de un enlace, el póster y la entrada de la app. Reabre Marca 01.'),
    dict(key='C', title='Patio con más peso', tag='Boceto', sign='heavy', sign_h=15, name='heavy', og_h=13, poster_h=10, end_h=28,
         rule='La regla de hoy, con la palabra redibujada más gruesa para que aguante junto a la Monument negra. Aquí es el vector engrosado; el trazo bueno lo dibuja Parco.'),
]
COLUMNS = [('Portada de reel', reel, 360, 640, 190), ('Portada de post (3:4)', post, 360, 480, 190), ('Vista previa de un enlace', og, 400, 210, 320),
           ('Póster impreso', poster, 306, 396, 190), ('Cierre de carrusel', end, 360, 480, 190)]
GAP = 24


def strip():
    cells = [
        ('vector', 'Patio · vector', 'Patio Logo.ai. Limpia; junto a la Monument negra se ve delgada.'),
        ('gis', 'Patio · gis', 'La de la app. Con más cuerpo; chica, el gis se vuelve ruido.'),
        ('heavy', 'Patio · con más peso', 'Boceto: el mismo vector, engrosado.'),
        ('p', 'P', 'P Logo.ai. Compacta: aguanta chica.'),
    ]
    out = ''
    for kind, name, note in cells:
        out += (f'<div class="cell"><div class="lt">{name}</div><div class="ln">{nw(note)}</div>'
                f'<div class="demo"><div style="position:relative;height:34px">{mark(kind, False, 0, 0, 30)}</div>'
                f'<div class="dm">Cocina Doña Mary</div></div></div>')
    return f'<div class="strip">{out}</div>'


def row(o):
    pieces = ''.join(f'<div class="col">{art(fn(o), w, h, show)}</div>' for _, fn, w, h, show in COLUMNS)
    tag_color = ACCENT if o['tag'] == 'Recomendada' else MUTE
    return (f'<div class="opt"><div class="oh"><span class="ok">{o["key"]}</span><span class="ot">{o["title"]}</span>'
            f'<span class="otag" style="color:{tag_color}">{o["tag"]}</span></div><div class="orule">{nw(o["rule"])}</div>'
            f'<div class="pieces">{pieces}</div></div>')


WIDTH = 64 + sum(show for *_, show in COLUMNS) + GAP * (len(COLUMNS) - 1)
heads = ''.join(f'<div class="chead" style="width:{show}px">{name}</div>' for name, _, _, _, show in COLUMNS)
HEIGHT = 32 + 34 + 44 + 24 + 150 + 32 + 22 + len(OPTIONS) * (24 + 26 + 44 + 12 + 338) - 32
CSS = css() + f"""
body{{margin:0;background:{BONE};font-family:NM, -apple-system, sans-serif;color:{INK}}}
.wrap{{padding:32px}}.title{{font-family:Monument;font-size:26px;line-height:32px}}.sub{{font-size:15px;line-height:20px;color:{SOFT};margin-top:8px;max-width:900px}}
.strip{{display:flex;gap:{GAP}px;margin-top:24px}}.cell{{flex:1;background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}
.lt{{font-size:13px;line-height:18px;font-weight:700}}.ln{{font-size:12px;line-height:16px;color:{SOFT};margin-top:2px;min-height:32px}}
.demo{{margin-top:12px}}.dm{{font-family:Monument;font-size:22px;line-height:27px;margin-top:8px;white-space:nowrap}}
.wm{{position:absolute}}.heads{{display:flex;gap:{GAP}px;margin-top:32px}}.chead{{font-size:12px;line-height:16px;font-weight:700;color:{SOFT}}}
.opt{{margin-top:24px}}.oh{{display:flex;align-items:baseline;gap:10px}}.ok{{font-family:Monument;font-size:21px;line-height:26px}}
.ot{{font-size:17px;line-height:22px;font-weight:700}}.otag{{font-size:13px;line-height:18px;font-weight:700}}
.orule{{font-size:13px;line-height:18px;color:{SOFT};margin-top:4px;max-width:1000px;min-height:36px}}
.pieces{{display:flex;gap:{GAP}px;align-items:flex-start;margin-top:12px}}.col{{flex:none}}
.artbox{{position:relative;overflow:hidden;flex:none;border-radius:6px}}.art{{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden}}
.full{{position:absolute;inset:0}}.stk{{position:absolute;left:22px;width:316px;color:#fff}}
.kick,.d34,.d30,.d26,.d22,.d14,.d20,.dek,.sm,.pr13,.pr12,.o26,.o14{{position:absolute}}
.kick{{font-size:12px;line-height:16px;font-weight:700}}.d34{{font-family:Monument;font-size:34px;line-height:41px}}.d30{{font-family:Monument;font-size:30px;line-height:37px}}
.stk .d30,.stk .sm{{position:static}}.d26{{font-family:Monument;font-size:26px;line-height:32px}}.d22{{font-family:Monument;font-size:22px;line-height:27px}}
.d20{{font-family:Monument;font-size:20px;line-height:25px}}.d14{{font-family:Monument;font-size:14px;line-height:18px}}
.dek{{font-size:15px;line-height:20px}}.sm{{font-size:12px;line-height:16px}}.pr13{{font-size:13px;line-height:18px}}.pr12{{font-size:12px;line-height:16px;font-weight:700}}
.o26{{font-family:Monument;font-size:26px;line-height:32px}}.o14{{font-size:14px;line-height:18px}}
.ctr{{left:0;right:0;text-align:center}}.band{{position:absolute;left:0;top:0;right:0;height:150px}}.qr{{position:absolute;image-rendering:pixelated}}
"""
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="{WIDTH}x{HEIGHT}"><div class="wrap">'
        f'<div class="title">{nw("¿Patio completo o solo la P? Tres reglas en las mismas piezas")}</div>'
        f'<div class="sub">{nw("Arriba, las versiones que tenemos junto a la letra de los títulos. Abajo, cada regla en cinco piezas que sí vamos a usar. Fotos: las portadas aprobadas; textos de ejemplo.")}</div>'
        f'{strip()}<div class="heads">{heads}</div>{"".join(row(o) for o in OPTIONS)}</div></body></html>')
out = HERE / 'logo.html'
out.write_text(html)
print(out, WIDTH, HEIGHT)
