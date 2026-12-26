#!/usr/bin/env python3
"""26 dic 2026: la letra y el estilo para salir en redes como @patiosabe («Patio sabe.», decidido por Parco con Codex).
Parco: «lo que queremos que nos enfoquemos contigo sea las tipos y estilo». Las mismas piezas del still de redes del
24 dic (docs/design/redes-2026-12-24/) con la firma nueva, en tres letras para la marca (lo demás, Neue Montreal):
A · Monument Condensed Black · B · toda Neue Montreal (Semibold) · C · Monument Black, la que usa hoy la app.
«Patio sabe.» se arma con el logo y «sabe.» en la letra de la marca. Abajo, el nombre más largo de los casos de prueba.
Uso: python3 estilo.py"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'redes-2026-12-24'))
import redes  # noqa: E402
from comun import BONE, FONTS, INK, LOGO_K, LOGO_W, QR, SOFT, nw, phone  # noqa: E402

ROOT = HERE.parents[2]
LIB = ROOT / 'design-source/fuentes-prueba'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
DOMAIN, HANDLE = 'patiosabe.com', 'patiosabe'
RATIO = 880 / 161
LARGO = 'Mariscos y Cocteles Dev Cinco'
ROWS = [
    ('A', 'A\u00a0·\u00a0Condensed', 'Monument Condensed Black. Angosta y negra: grita como cartel de lucha o de mercado y acomoda los nombres largos.',
     LIB / 'PPMonumentCondensed-Black.otf'),
    ('B', 'B\u00a0·\u00a0Neue Montreal', 'Toda la letra en Neue Montreal: una sola familia y el peso hace la jerarquía. Se lee más tranquila, como app; ocupa 40 % más.',
     FONTS / 'NeueMontreal-Semibold.otf'),
    ('C', 'C\u00a0·\u00a0Monument', 'Monument Black, la que ya usan los títulos de la app. Ancha y pesada: la más de marca y la que menos cabe.',
     FONTS / 'Monument-Black.otf'),
]
BRAND = ['d34', 'd30', 'd26', 'd22', 'd20', 'd14', 'd200', 'b32', 'b26', 'b21', 'lk']


def lockup(white, h, size):
    """«Patio sabe.»: el logo y «sabe.» en la letra de la marca, en un renglón, sobre la misma base."""
    logo = LOGO_W if white else LOGO_K
    return (f'<span class="lks"><img src="file://{logo}" style="height:{h}px"><span class="lk" style="font-size:{size}px;'
            f'line-height:{size}px;color:{"#fff" if white else INK}">sabe.</span></span>')


def closing(y):
    return (f'<div class="ctr lkrow" style="top:{y + 70}px">{lockup(True, 40, 34)}</div>'
            f'<div class="dek ctr" style="top:{y + 150}px;color:rgba(255,255,255,.88)">{nw("Búscanos como Patio")}</div>' + redes.stores(y + 186))


def tile_pair():
    return f'<div class="full" style="background:{INK}"></div><div class="ctr lkrow" style="top:218px">{lockup(True, 40, 34)}</div>'


def cartel(name='Cocina Doña Mary', slug='cocina‑dona‑mary', lift=0, cls='d26'):
    at = redes.at
    return (f'<div class="full" style="background:{BONE}"></div>'
            f'<div class="band" style="{redes.bg(redes.JAMAICA, "center 46%")};height:{150 - lift}px"></div>'
            + at(22, 170 - lift, 262, cls, name, INK)
            + f'<img class="qr" src="file://{QR}" style="left:16px;top:208px;width:122px;height:122px">'
            + at(146, 220, 140, 'pr13', 'Escanea: menú de hoy, horario y cómo llegar', SOFT)
            + at(146, 286, 140, 'pr12', f'{DOMAIN}/<wbr><var>{slug}</var>', INK)
            + f'<div class="lkrow" style="left:22px;top:350px">{lockup(False, 16, 15)}</div>')


def profile():
    html = redes.ig_profile()
    html = html.replace('<b>patio</b>', f'<b>{HANDLE}</b>').replace('quehayhoy.mx', DOMAIN)
    old = f'<b>Patio</b><br>{redes.PAIR[0]}<br>{redes.PAIR[1]}<br>'
    assert old in html
    return html.replace(old, '<b>Patio</b><br>Dónde comer hoy, cerca de ti.<br>Patio sabe.<br>')


redes.closing, redes.tile_pair = closing, tile_pair


def main():
    art = redes.art
    faces = ''.join(f"@font-face{{font-family:Brand{k};src:url('file://{f}')}}" for k, *_, f in ROWS)
    scoped = ''.join(f'.r{k} :is({",".join("." + c for c in BRAND)}){{font-family:Brand{k}}}' for k, *_ in ROWS)
    rows = ''
    cell = lambda inner, cap: f'<div class="pc">{inner}<div class="cp">{cap}</div></div>'
    flat = lambda inner, w, h, show: f'<div class="flat">{art(inner, w, h, show)}</div>'
    for k, title, desc, _ in ROWS:
        rows += (f'<div class="row2 r{k}"><div class="lab2"><b>{nw(title)}</b><span>{nw(desc)}</span></div>'
                 + cell(phone(profile(), .5), 'El perfil')
                 + cell(flat(redes.reel_cover(), 360, 640, 170), 'Portada de Reel')
                 + cell(flat(redes.reel_end(), 360, 640, 170), 'Su último cuadro')
                 + cell(flat(redes.car_cover(), 360, 480, 170), 'Carrusel')
                 + cell(flat(redes.tile_number(), 360, 480, 170), 'Cuadro de número')
                 + '<div class="stackc">'
                 + cell(flat(cartel(), 306, 396, 170), 'Cartel de la puerta')
                 + cell(flat(cartel(LARGO, 'mariscos-y-cocteles-dev‑cinco', 32 if k in 'BC' else 0, 'd22' if k == 'C' else 'd26'), 306, 396, 170), 'Con el nombre más largo')
                 + '</div></div>')
    css = (redes.CSS + faces + scoped
           + """.row2{display:flex;gap:18px;align-items:flex-start;margin-bottom:34px}.lab2{width:200px;flex:none}
.lab2 b{display:block;font-size:21px;line-height:26px;color:#292929}.lab2 span{display:block;font-size:14px;line-height:20px;color:#5a5a55;margin-top:6px}
.pc{flex:none}.cp{font-size:13px;line-height:18px;font-weight:700;color:#5a5a55;margin-top:8px}.stackc{display:flex;flex-direction:column;gap:14px}
.lkrow{position:absolute;display:flex;justify-content:center}.lks{display:inline-flex;align-items:baseline;gap:.28em}
.lks img{display:block;align-self:flex-end}.lk{display:block}.pr12 var{display:inline-block;font-style:normal}""")
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="wrap">'
            f'<div class="title">{nw("@patiosabe en redes: tres letras para la marca")}</div>'
            f'<div class="sub">{nw("Las piezas del 24 dic con la firma nueva. «Patio sabe.» es el logo y «sabe.» en la letra de la marca. Solo cambia la letra de la marca; lo demás va en Neue Montreal, como en la app. Abajo de cada cartel, el nombre más largo de los casos de prueba.")}</div>'
            f'{rows}</div><script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.documentElement.scrollHeight}})</script></body></html>')
    out = HERE / 'estilo.html'
    out.write_text(html)
    png = HERE.parent / 'estilo-redes-patiosabe-2026-12-26.png'
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1520,400',
                          '--virtual-time-budget=4000', '--dump-dom', f'file://{out}'], check=True, capture_output=True, text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1))
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={png}', f'--window-size=1520,{h}', f'file://{out}'],
                   check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
