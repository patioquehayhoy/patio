#!/usr/bin/env python3
"""25 dic 2026: la firma de Patio sin «¿Qué hay hoy?» (lo tiene una app de Colima). Parco: «ahora sin pensar en el
sabes… si creamos otro o la pura salida sin tagline de sabes, ya más crudo, ¿sería lo mismo? Y la tipo ponla en
combinado y muéstrame carteles, cómo se ve en firma y demás». Luego: «la tipo ponla Montreal».
Tres firmas, solo con texto que ya existe (las frases nuevas las escribe Parco):
A · Patio + «Saaaabes.» (4 «a», su propuesta) · B · Patio solo, crudo · C · Patio + «Dónde comer hoy, cerca de ti»
(el subtítulo aprobado para la tienda). Mismas piezas que el still de redes del 24 dic (docs/design/redes-2026-12-24/):
el cartel de la puerta, el último cuadro de un Reel, el pie del póster de Compartir y el perfil. Dos letras:
combinada (Monument Condensed Black en la marca, le gustó a Parco el 25 dic, y Neue Montreal en lo demás) y toda en
Neue Montreal (la marca en Semibold, mismos tamaños, como la B de docs/design/tipo-2026-12-25/). Abajo, el nombre más
largo de docs/design/CONTENT_STRESS_CASES.md, porque Montreal ocupa 40 % más que Condensed.
Uso: python3 firma.py (hace las dos)"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'redes-2026-12-24'))
import redes  # noqa: E402
from comun import ACCENT, BONE, FONTS, INK, LOGO_K, LOGO_W, QR, SOFT, APPICON, nw  # noqa: E402

ROOT = HERE.parents[2]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
COND = ROOT / 'design-source/fuentes-prueba/PPMonumentCondensed-Black.otf'
DOMAIN = 'patiohoy.com'
J = json.loads((ROOT / 'docs/research/jev-firma-2026-12-25.json').read_text())['resumen']
KEY = {'A': 'saaaabes', 'B': 'cruda', 'C': 'describe'}
NOMBRE, LARGO = 'Cocina Doña Mary', 'Mariscos y Cocteles Dev Cinco'
# Ancho a 26 px, medido en Chrome el 25 dic 2026: el cartel le da 262 al nombre y el Reel 296 a la firma.
ANCHO26 = {'combinada': {NOMBRE: 150, LARGO: 254, 'Dónde comer hoy, cerca de ti': 245, 'Saaaabes.': 84},
           'montreal': {NOMBRE: 215, LARGO: 360, 'Dónde comer hoy, cerca de ti': 338, 'Saaaabes.': 123}}
NB = '\u00a0'

LETRAS = {
    'combinada': (COND, 'firma-carteles-2026-12-25.png', 'firma.html', 'letra combinada',
                  'Las mismas piezas de redes del 24 dic, ahora con la letra combinada: Monument Condensed en la marca y Neue '
                  'Montreal en lo demás. Solo cambia la firma; las tres usan texto que ya existe.',
                  'En Condensed cabe en un renglón en el cartel; en el póster baja a dos.'),
    'montreal': (FONTS / 'NeueMontreal-Semibold.otf', 'firma-carteles-montreal-2026-12-25.png', 'firma-montreal.html',
                 'toda en Neue Montreal',
                 'Las mismas piezas, ahora toda la letra en Neue Montreal: la marca en Semibold y los mismos tamaños; una sola '
                 'familia y el peso hace la jerarquía. Solo cambia la firma.',
                 'Montreal ocupa 40 % más que Condensed: en el cartel baja a dos renglones y la foto le cede el lugar; en el '
                 'póster, @POSTER@.'),
}


def jev(o):
    k = KEY[o]
    p = lambda g, q: round(J[g]['elegir'][q][k][0] * 100)
    rows = [('Ganas de escanear', p('COMENSAL', 'escanear'), p('NEGOCIO', 'escanear')),
            ('Se entiende qué es', p('COMENSAL', 'entender'), p('NEGOCIO', 'entender')),
            ('Personalidad', p('COMENSAL', 'personalidad'), p('NEGOCIO', 'personalidad')),
            ('Tono justo', p('COMENSAL', 'tono'), p('NEGOCIO', 'tono')),
            ('La pondría en su puerta', None, p('NEGOCIO', 'puerta'))]
    tr = ''.join(f'<tr><td>{nw(a)}</td><td>{"" if c is None else f"{c} %"}</td><td>{n} %</td></tr>' for a, c, n in rows)
    return f'<table class="jv2"><tr><th>Jev</th><th>comen.</th><th>neg.</th></tr>{tr}</table>'


OPTS = [
    ('A', 'A · Patio + «Saaaabes.»', 'Con firma: tu propuesta de 4 «a». Redes en @patiosaaaabes y la dirección en patiohoy.com.',
     'Saaaabes.', 'patiosaaaabes'),
    ('B', 'B · Patio, crudo', 'Sin frase: el nombre solo, como Uber o Rappi. Redes y dirección en patiohoy.',
     '', 'patiohoy'),
    ('C', 'C · Patio + lo que hace', 'La línea que ya describe la app en la tienda, como firma. Redes y dirección en patiohoy.',
     'Dónde comer hoy, cerca de ti', 'patiohoy'),
]


def slug(name):
    plain = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', plain.lower()).strip('-')


def url_slug(name):
    """La dirección parte en los guiones, pero el último pedazo nunca queda solo («dev‑cinco»)."""
    head, sep, tail = slug(name).rpartition('-')
    return f'{head}\u2011{tail}' if sep else tail


def frase(line):
    """Si la firma no cabe en un renglón, parte en la coma: «Dónde comer hoy, / cerca de ti»."""
    head, sep, tail = line.rpartition(', ')
    return f'{head}, {tail.replace(" ", NB)}' if sep else nw(line)


def cartel(line, anchos, name=NOMBRE):
    """El cartel de la puerta (carta, 306 × 396), el de redes.print_poster: la foto ya sin el par encima y la firma abajo.
    Si el nombre no cabe en un renglón, baja a dos y la foto le cede esos 32."""
    at = redes.at
    lift = 32 if anchos[name] > 262 else 0
    firma = f'<img class="wm" src="file://{LOGO_K}" style="left:22px;top:346px;height:16px">'
    if line:
        firma += at(22, 368, 262, 'f16', line, INK)
    return (f'<div class="full" style="background:{BONE}"></div>'
            f'<div class="band" style="{redes.bg(redes.JAMAICA, "center 46%")};height:{150 - lift}px"></div>'
            + at(22, 170 - lift, 262, 'd26', name, INK)
            + f'<img class="qr" src="file://{QR}" style="left:16px;top:208px;width:122px;height:122px">'
            + at(146, 220, 140, 'pr13', 'Escanea: menú de hoy, horario y cómo llegar', SOFT)
            + at(146, 286, 140, 'pr12', f'{DOMAIN}/<wbr><var>{url_slug(name)}</var>', INK) + firma)


def cierre(line, anchos):
    """El último cuadro del Reel (360 × 640): Patio grande, la firma, «Búscanos como Patio» y las insignias, al centro
    de la zona segura (90 a 416)."""
    lines = 0 if not line else (2 if anchos[line] > 296 else 1)
    block = 40 + (36 + 32 * lines if lines else 0) + 36 + 20 + 16 + 40
    y = round(253 - block / 2)
    out = f'<div class="full" style="background:{INK}"></div>' + redes.big(True, y)
    dek = y + 76
    if line:
        out += f'<div class="d26 ctr" style="top:{y + 76}px;color:#fff;padding:0 32px">{frase(line)}</div>'
        dek = y + 76 + 32 * lines + 36
    return out + f'<div class="dek ctr" style="top:{dek}px;color:rgba(255,255,255,.88)">{nw("Búscanos como Patio")}</div>' + redes.stores(dek + 36)


def poster(line, name=NOMBRE):
    """El póster de Compartir (components/menu-poster-card.tsx) con su pie: Patio en tinta y, debajo, la firma."""
    html = redes.poster()
    old = f'<img src="file://{LOGO_K}" class="pwm">{nw("¿Qué hay hoy? Saaaaaaabes.")}'
    title = f'<div class="b32">{nw(NOMBRE)}</div>'
    assert old in html and title in html
    return (html.replace(old, f'<img src="file://{LOGO_K}" class="pwm">{nw(line) if line else ""}')
            .replace(title, f'<div class="b32">{nw(name)}</div>'))


def perfil(handle, line):
    bio = 'Dónde comer hoy, cerca de ti.' + (f' {line}' if line and line != 'Dónde comer hoy, cerca de ti' else '')
    return (f'<div class="igc"><div class="igr"><div class="iga"><img src="file://{APPICON}"></div>'
            f'<div><div class="igh">@{handle}</div><div class="ign">Patio</div></div></div>'
            f'<div class="igb">{nw(bio)}</div><div class="igl">{DOMAIN}</div></div>')


def render(html, png):
    """Mide el alto de la página y la fotografía entera, sin aire de sobra abajo."""
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1360,400',
                          '--virtual-time-budget=4000', '--dump-dom', f'file://{html}'], check=True, capture_output=True, text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1))
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={png}', f'--window-size=1360,{h}', f'file://{html}'],
                   check=True, capture_output=True)


def main(letra):
    font, png_name, html_name, short, sub, largo = LETRAS[letra]
    art = redes.art
    anchos = ANCHO26[letra]
    rows = ''
    for o, title, desc, line, handle in OPTS:
        poster_html = f'<div class="pz">{poster(line)}</div>'
        rows += (f'<div class="row2"><div class="lab2"><b>{nw(title)}</b><span>{nw(desc)}</span>{jev(o)}</div>'
                 f'<div class="pc"><div class="flat">{art(cartel(line, anchos), 306, 396, 250)}</div><div class="cp">El cartel de la puerta</div></div>'
                 f'<div class="pc"><div class="flat">{art(cierre(line, anchos), 360, 640, 200)}</div><div class="cp">El último cuadro de un Reel</div></div>'
                 f'<div class="pc">{poster_html}<div class="cp">El póster de Compartir</div></div>'
                 f'<div class="pc">{perfil(handle, line)}<div class="cp">El perfil</div></div></div>')
    c_line = OPTS[2][3]
    largo = largo.replace('@POSTER@', 'también')
    rows += (f'<div class="row2"><div class="lab2"><b>{nw("El nombre más largo")}</b>'
             f'<span>{nw(f"«{LARGO}» (29 caracteres), con la firma C. {largo}")}</span></div>'
             f'<div class="pc"><div class="flat">{art(cartel(c_line, anchos, LARGO), 306, 396, 250)}</div><div class="cp">El cartel de la puerta</div></div>'
             f'<div class="pc"><div class="pz">{poster(c_line, LARGO)}</div><div class="cp">El póster de Compartir</div></div></div>')
    css = (redes.CSS.replace(f"{FONTS}/Monument-Black.otf", str(font))
           + f""".row2{{display:flex;gap:22px;align-items:flex-start;margin-bottom:34px}}.lab2{{width:220px;flex:none}}.lab2 b{{display:block;font-size:21px;line-height:26px;color:#292929}}
.lab2 span{{display:block;font-size:14px;line-height:20px;color:#5a5a55;margin-top:6px}}.pc{{flex:none}}.cp{{font-size:13px;line-height:18px;font-weight:700;color:#5a5a55;margin-top:8px}}
.jv2{{width:100%;margin-top:14px;font-size:13px;line-height:18px;border-collapse:collapse;color:#3a3a36}}.jv2 th{{text-align:left;color:#8a8a85;font-weight:700}}.jv2 th+th,.jv2 td+td{{text-align:right;white-space:nowrap;padding-left:6px}}.jv2 td{{padding:2px 0}}
.f16{{position:absolute;font-family:Monument;font-size:16px;line-height:20px}}.pr12 var{{display:inline-block;font-style:normal}}
.pz{{width:230px;overflow:hidden;border-radius:15px;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}.pz .poster{{zoom:.6928}}
.igc{{width:300px;background:#fff;border-radius:18px;padding:16px;box-sizing:border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}.igr{{display:flex;gap:12px;align-items:center}}
.iga{{width:64px;height:64px;border-radius:32px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.1)}}.iga img{{width:100%}}.igh{{font-size:17px;line-height:22px;font-weight:700}}
.ign{{font-size:15px;color:#4a4a47}}.igb{{font-size:15px;line-height:20px;margin-top:10px}}.igl{{font-size:15px;color:#2d5bd7;margin-top:4px}}""")
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="wrap">'
            f'<div class="title">{nw(f"La firma de Patio, sin «¿Qué hay hoy?» · {short}")}</div>'
            f'<div class="sub">{nw(sub)}</div>{rows}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.documentElement.scrollHeight})</script>'
            '</body></html>')
    out = HERE / html_name
    out.write_text(html)
    png = HERE.parent / png_name
    render(out, png)
    print(png)


if __name__ == '__main__':
    for letra in LETRAS:
        main(letra)
