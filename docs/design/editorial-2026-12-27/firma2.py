#!/usr/bin/env python3
"""27 dic 2026: «Patio sabe.» sin pegar «sabe.» al logo (Parco: «no me convence el sabe pegadito al logo, como si fuera
el logo»). Tres maneras en el cierre B (foto arriba) y en el cartel. Uso: python3 firma2.py"""
import subprocess
import editorial as E
from editorial import BONE, INK, SOFT, QR, VEC_K, RATIO, nm, ed, nw, redes

CHROME = E.CHROME


def logo(h, x=None, y=0):
    w = h * RATIO
    left = f'left:{(360 - w) / 2:.1f}px' if x is None else f'left:{x}px'
    return f'<img src="file://{VEC_K}" style="position:absolute;{left};top:{y}px;height:{h}px">'


def frase(text, size, y, italic=True):
    cls = 'edi' if italic else 'ed'
    return f'<div class="ctr {cls}" style="position:absolute;top:{y}px;font-size:{size}px;line-height:{round(size * 1.22)}px;color:{INK};text-align:center">{text}</div>'


def base(inner, stores_y):
    return (f'<div class="full" style="background:{BONE}"></div><div class="band" style="{redes.bg(redes.JAMAICA, "center 40%")};height:230px"></div>'
            + inner + f'<div class="ctr" style="position:absolute;top:{stores_y - 26}px">{nm("Búscanos como Patio", 13, 18, 600, SOFT, "text-align:center")}</div>'
            + redes.stores(stores_y))


def a():  # el logo solo y, debajo, la frase como frase
    return base(logo(30, y=258) + frase('Patio sabe.', 30, 300), 380)


def b():  # la frase es el titular; el logo, firma chica al pie
    return base(frase('Patio sabe.', 52, 254, italic=False) + logo(16, y=328), 384)


def c():  # la frase grande en itálica y sin logo; el logo ya está en el avatar y en la P
    return base(frase('Patio sabe.', 52, 262), 370)


def d():  # en un renglón, pero con su espacio y «sabe.» a la altura de las minúsculas del logo
    return base(f'<div class="lkrow ctr" style="top:268px"><span class="lks" style="gap:14px"><img src="file://{VEC_K}" style="height:30px">'
                f'<span class="edi" style="font-size:30px;line-height:30px;color:{INK}">sabe.</span></span></div>', 370)


def main():
    art = redes.art
    opts = ((a, 'A · El logo y, debajo, «Patio sabe.» en itálica'), (b, 'B · «Patio sabe.» de titular, el logo chico al pie'),
            (c, 'C · Solo «Patio sabe.», sin logo'), (d, 'D · En un renglón, con espacio y más chico'))
    cells = ''.join(f'<div class="pc"><div class="flat">{art(f(), 360, 640, 280)}</div><div class="cp" style="max-width:280px">{nw(t)}</div></div>' for f, t in opts)
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{redes.CSS}{E.EXTRA}</style></head><body><div class="wrap">'
            f'<div class="title">«Patio sabe.» sin pegarlo al logo</div><div class="row3">{cells}</div></div></body></html>')
    out = E.HERE / 'firma2.html'
    out.write_text(html)
    png = E.HERE.parent / 'firma-sin-pegar-2026-12-27.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={png}', '--window-size=1280,640', '--virtual-time-budget=4000', f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
