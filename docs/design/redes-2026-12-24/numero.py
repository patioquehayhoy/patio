#!/usr/bin/env python3
"""Still del 24 dic 2026: el número de «Cada lugar» en el carrusel. Parco: «me encanta… solo que no sé si el número lo
dejaría así en grande o como capitular». A: grande, como está. B: capitular, el número cae junto al nombre y la nota.
Casos de largo: un número y un nombre cortos, un nombre y una colonia largos, y dos cifras.
Uso: python3 numero.py && zsh render.sh <ruta completa>/numero.html ../carrusel-numero-2026-12-24.png"""
from pathlib import Path
from comun import ACCENT, BONE, INK, SOFT, css, nw
from redes import CACAO, CAFE, JAMAICA, P_K, art

CASES = [
    ('1', 'Café Andrómaco', 'Enchufes en la barra, wifi que sí aguanta y un americano de $45.',
     'Granada · abre a las 8:00 · nota de Fer G.', CAFE, 'center 22%'),
    ('7', 'Panadería y Cafetería La Esperanza de San Ángel',
     'Conchas recién salidas a las 8:00, mesas al fondo con enchufe y un café de olla de $38.',
     'Jardines del Pedregal de San Ángel · abre a las 7:30 · nota de Fer G.', CACAO, 'center 40%'),
    ('10', 'Café La Ruta', 'Mesas largas, buena luz en la mañana y un flat white de $55.',
     'Polanco · abre a las 7:00 · nota de Fer G.', JAMAICA, 'center 55%'),
]


def slide(kind, n, name, note, credit, img, pos):
    if kind == 'a':
        head = f'<div class="num">{n}</div><div class="nm">{nw(name)}</div><div class="nt">{nw(note)}</div>'
    else:
        head = f'<div class="capw"><div class="dc">{n}</div><div class="nm">{nw(name)}</div><div class="nt">{nw(note)}</div></div>'
    return (f'<div class="sl"><img class="pmk" src="file://{P_K}">{head}'
            f'<div class="ph" style="background:#000 url(\'file://{img}\') {pos}/cover no-repeat"></div><div class="cr">{nw(credit)}</div></div>')


SHOW = 300
row = lambda kind: ''.join(f'<div>{art(slide(kind, *c), 360, 480, SHOW)}</div>' for c in CASES)
CSS = css() + f"""
.artbox{{position:relative;overflow:hidden;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}.art{{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden}}
.sl{{position:absolute;inset:0;background:{BONE};padding:22px;box-sizing:border-box;display:flex;flex-direction:column}}
.pmk{{height:16px;align-self:flex-start}}
.num{{font-family:Monument;font-size:34px;line-height:41px;color:{ACCENT};margin-top:18px}}
.nm{{font-family:Monument;font-size:26px;line-height:32px;color:{INK};margin-top:4px}}
.nt{{font-size:15px;line-height:20px;color:{SOFT};margin-top:8px}}
.capw{{margin-top:18px}}.capw .nm{{margin-top:0}}.capw::after{{content:'';display:block;clear:both}}
.dc{{float:left;font-family:Monument;font-size:92px;line-height:74px;height:72px;color:{ACCENT};margin:2px 12px 4px -3px}}
.ph{{flex:1;min-height:100px;margin-top:16px}}.cr{{font-size:12px;line-height:16px;color:{SOFT};margin-top:12px}}
.opt{{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:26px 0 12px}}.opt span{{font-weight:400;color:#5a5a55}}
.grid{{display:flex;gap:24px}}"""
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="1012x964"><div class="wrap">'
        f'<div class="title">El número de cada lugar: grande o capitular</div>'
        f'<div class="sub">{nw("Lo demás no cambia: la P, el nombre, la nota, la foto de su reseña y el crédito. Con un nombre corto, uno largo con su colonia y un número de dos cifras.")}</div>'
        f'<div class="opt">A · Grande, como está <span>· el número arriba, solo en su renglón</span></div><div class="grid">{row("a")}</div>'
        f'<div class="opt">B · Capitular <span>· el número cae junto al nombre y la nota, como letra capital de revista</span></div><div class="grid">{row("b")}</div>'
        f'</div></body></html>')
out = Path(__file__).with_name('numero.html')
out.write_text(html)
print(out)
