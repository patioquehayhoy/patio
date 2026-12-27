#!/usr/bin/env python3
"""27 dic 2026: sin escribir el nombre (Parco: «escribir el nombre no tiene sentido, y puede ser también la pura P»).
El cierre B (foto arriba) con: la P y «sabe.»; la P sola; el logo solo. Uso: python3 firma3.py"""
import subprocess
import editorial as E
from editorial import INK, VEC_K, RATIO, nw, redes
import firma2 as F

P_K = E.HERE.parent / 'redes-2026-12-24/logo/p-ink.png'
P_RATIO = 1464 / 668


def p_mark(h, y, x=None):
    w = h * P_RATIO
    left = (360 - w) / 2 if x is None else x
    return f'<img src="file://{P_K}" style="position:absolute;left:{left:.1f}px;top:{y}px;height:{h}px">'


def a():  # la P y «sabe.»: la P dice Patio
    return F.base(f'<div class="lkrow ctr" style="top:262px"><span class="lks" style="gap:10px"><img src="file://{P_K}" style="height:34px">'
                  f'<span class="edi" style="font-size:40px;line-height:40px;color:{INK}">sabe.</span></span></div>', 370)


def b():  # la P sola, como en el avatar
    return F.base(p_mark(44, 262), 370)


def c():  # el logo solo
    return F.base(F.logo(30, y=270), 370)


def main():
    art = redes.art
    opts = ((a, 'A · La P y «sabe.»'), (b, 'B · La P sola'), (c, 'C · El logo solo; «Patio sabe.» vive en el nombre del perfil'))
    cells = ''.join(f'<div class="pc"><div class="flat">{art(f(), 360, 640, 280)}</div><div class="cp" style="max-width:280px">{nw(t)}</div></div>' for f, t in opts)
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{redes.CSS}{E.EXTRA}</style></head><body><div class="wrap">'
            f'<div class="title">Sin escribir el nombre</div><div class="row3">{cells}</div></div></body></html>')
    out = E.HERE / 'firma3.html'
    out.write_text(html)
    png = E.HERE.parent / 'firma-sin-nombre-2026-12-27.png'
    subprocess.run([E.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={png}', '--window-size=980,640', '--virtual-time-budget=4000', f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
