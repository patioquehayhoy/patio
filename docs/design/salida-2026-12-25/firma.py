#!/usr/bin/env python3
"""25 dic 2026: la firma de Patio sin «¿Qué hay hoy?» (lo tiene una app de Colima). Parco: «ahora sin pensar en el
sabes… si creamos otro o la pura salida sin tagline de sabes, ya más crudo, ¿sería lo mismo? Y la tipo ponla en
combinado y muéstrame carteles, cómo se ve en firma y demás».
Tres firmas, solo con texto que ya existe (las frases nuevas las escribe Parco):
A · Patio + «Saaaabes.» (4 «a», su propuesta) · B · Patio solo, crudo · C · Patio + «Dónde comer hoy, cerca de ti»
(el subtítulo aprobado para la tienda). Mismas piezas que el still de redes del 24 dic (docs/design/redes-2026-12-24/):
el cartel de la puerta, el último cuadro de un Reel, el pie del póster de Compartir y el perfil. Letra combinada:
Monument Condensed Black en la marca (le gustó a Parco el 25 dic) y Neue Montreal en lo demás.
Uso: python3 firma.py"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'redes-2026-12-24'))
import redes  # noqa: E402
from comun import ACCENT, BONE, FONTS, INK, LOGO_K, LOGO_W, QR, SOFT, APPICON, nw  # noqa: E402

ROOT = HERE.parents[2]
COND = ROOT / 'design-source/fuentes-prueba/PPMonumentCondensed-Black.otf'
DOMAIN = 'patiohoy.com'
J = json.loads((ROOT / 'docs/research/jev-firma-2026-12-25.json').read_text())['resumen']
KEY = {'A': 'saaaabes', 'B': 'cruda', 'C': 'describe'}


def jev(o):
    k = KEY[o]
    p = lambda g, q: round(J[g]['elegir'][q][k][0] * 100)
    rows = [('Ganas de escanear', p('COMENSAL', 'escanear'), p('NEGOCIO', 'escanear')),
            ('Se entiende qué es', p('COMENSAL', 'entender'), p('NEGOCIO', 'entender')),
            ('Personalidad', p('COMENSAL', 'personalidad'), p('NEGOCIO', 'personalidad')),
            ('Tono justo', p('COMENSAL', 'tono'), p('NEGOCIO', 'tono')),
            ('La pondría en su puerta', None, p('NEGOCIO', 'puerta'))]
    tr = ''.join(f'<tr><td>{a}</td><td>{"" if c is None else f"{c} %"}</td><td>{n} %</td></tr>' for a, c, n in rows)
    return f'<table class="jv2"><tr><th>Jev</th><th>comen.</th><th>neg.</th></tr>{tr}</table>'


OPTS = [
    ('A', 'A · Patio + «Saaaabes.»', 'Con firma: tu propuesta de 4 «a». Redes en @patiosaaaabes y la dirección en patiohoy.com.',
     'Saaaabes.', 'patiosaaaabes'),
    ('B', 'B · Patio, crudo', 'Sin frase: el nombre solo, como Uber o Rappi. Redes y dirección en patiohoy.',
     '', 'patiohoy'),
    ('C', 'C · Patio + lo que hace', 'La línea que ya describe la app en la tienda, como firma. Redes y dirección en patiohoy.',
     'Dónde comer hoy, cerca de ti', 'patiohoy'),
]


def cartel(line):
    """El cartel de la puerta (carta, 306 × 396), el de redes.print_poster: la foto ya sin el par encima y la firma abajo."""
    at = redes.at
    firma = f'<img class="wm" src="file://{LOGO_K}" style="left:22px;top:346px;height:16px">'
    if line:
        firma += at(22, 368, 262, 'f16', line, INK)
    return (f'<div class="full" style="background:{BONE}"></div><div class="band" style="{redes.bg(redes.JAMAICA, "center 46%")}"></div>'
            + at(22, 170, 262, 'd26', 'Cocina Doña Mary', INK)
            + f'<img class="qr" src="file://{QR}" style="left:16px;top:208px;width:122px;height:122px">'
            + at(146, 220, 140, 'pr13', 'Escanea: menú de hoy, horario y cómo llegar', SOFT)
            + at(146, 286, 140, 'pr12', f'{DOMAIN}/<wbr>cocina‑dona‑mary', INK) + firma)


def cierre(line):
    """El último cuadro del Reel (360 × 640): Patio grande, la firma, «Búscanos como Patio» y las insignias, al centro
    de la zona segura (90 a 416)."""
    lines = 0 if not line else (2 if len(line) > 16 else 1)
    block = 40 + (36 + 32 * lines if lines else 0) + 36 + 20 + 16 + 40
    y = round(253 - block / 2)
    out = f'<div class="full" style="background:{INK}"></div>' + redes.big(True, y)
    dek = y + 76
    if line:
        out += f'<div class="d26 ctr" style="top:{y + 76}px;color:#fff;padding:0 32px">{nw(line)}</div>'
        dek = y + 76 + 32 * lines + 36
    return out + f'<div class="dek ctr" style="top:{dek}px;color:rgba(255,255,255,.88)">{nw("Búscanos como Patio")}</div>' + redes.stores(dek + 36)


def poster(line):
    """El póster de Compartir (components/menu-poster-card.tsx) con su pie: Patio en tinta y, debajo, la firma."""
    html = redes.poster()
    old = f'<img src="file://{LOGO_K}" class="pwm">{nw("¿Qué hay hoy? Saaaaaaabes.")}'
    assert old in html
    return html.replace(old, f'<img src="file://{LOGO_K}" class="pwm">{nw(line) if line else ""}')


def perfil(handle, line):
    bio = 'Dónde comer hoy, cerca de ti.' + (f' {line}' if line and line != 'Dónde comer hoy, cerca de ti' else '')
    return (f'<div class="igc"><div class="igr"><div class="iga"><img src="file://{APPICON}"></div>'
            f'<div><div class="igh">@{handle}</div><div class="ign">Patio</div></div></div>'
            f'<div class="igb">{nw(bio)}</div><div class="igl">{DOMAIN}</div></div>')


def main():
    art = redes.art
    rows = ''
    for o, title, sub, line, handle in OPTS:
        poster_html = f'<div class="pz">{poster(line)}</div>'
        rows += (f'<div class="row2"><div class="lab2"><b>{nw(title)}</b><span>{nw(sub)}</span>{jev(o)}</div>'
                 f'<div class="pc"><div class="flat">{art(cartel(line), 306, 396, 250)}</div><div class="cp">El cartel de la puerta</div></div>'
                 f'<div class="pc"><div class="flat">{art(cierre(line), 360, 640, 200)}</div><div class="cp">El último cuadro de un Reel</div></div>'
                 f'<div class="pc">{poster_html}<div class="cp">El póster de Compartir</div></div>'
                 f'<div class="pc">{perfil(handle, line)}<div class="cp">El perfil</div></div></div>')
    css = (redes.CSS.replace(f"{FONTS}/Monument-Black.otf", str(COND))
           + f""".row2{{display:flex;gap:22px;align-items:flex-start;margin-bottom:34px}}.lab2{{width:220px;flex:none}}.lab2 b{{display:block;font-size:21px;line-height:26px;color:#292929}}
.lab2 span{{display:block;font-size:14px;line-height:20px;color:#5a5a55;margin-top:6px}}.pc{{flex:none}}.cp{{font-size:13px;line-height:18px;font-weight:700;color:#5a5a55;margin-top:8px}}
.jv2{{width:100%;margin-top:14px;font-size:13px;line-height:18px;border-collapse:collapse;color:#3a3a36}}.jv2 th{{text-align:left;color:#8a8a85;font-weight:700}}.jv2 th+th,.jv2 td+td{{text-align:right;white-space:nowrap;padding-left:6px}}.jv2 td{{padding:2px 0}}
.f16{{position:absolute;font-family:Monument;font-size:16px;line-height:20px}}
.pz{{width:230px;overflow:hidden;border-radius:15px;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}.pz .poster{{zoom:.6928}}
.igc{{width:300px;background:#fff;border-radius:18px;padding:16px;box-sizing:border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}.igr{{display:flex;gap:12px;align-items:center}}
.iga{{width:64px;height:64px;border-radius:32px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.1)}}.iga img{{width:100%}}.igh{{font-size:17px;line-height:22px;font-weight:700}}
.ign{{font-size:15px;color:#4a4a47}}.igb{{font-size:15px;line-height:20px;margin-top:10px}}.igl{{font-size:15px;color:#2d5bd7;margin-top:4px}}""")
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="wrap">'
            f'<div class="title">La firma de Patio, sin «¿Qué hay hoy?»</div>'
            f'<div class="sub">{nw("Las mismas piezas de redes del 24 dic, ahora con la letra combinada: Monument Condensed en la marca y Neue Montreal en lo demás. Solo cambia la firma; las tres usan texto que ya existe.")}</div>'
            f'{rows}</div></body></html>')
    out = HERE / 'firma.html'
    out.write_text(html)
    png = HERE.parent / 'firma-carteles-2026-12-25.png'
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
                    '--allow-file-access-from-files', '--force-device-scale-factor=2', f'--screenshot={png}', '--window-size=1360,1370',
                    f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
