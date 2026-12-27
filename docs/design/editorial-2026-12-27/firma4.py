#!/usr/bin/env python3
"""27 dic 2026: Parco: «el logo completo y el sabe sería como el Just Do It de Nike, ¿no?». El lema aparte del logo,
con su propio lugar. A · dos cuadros: el lema solo y luego el logo. B · el logo y, abajo, el lema chico, como pie.
Uso: python3 firma4.py"""
import subprocess
import editorial as E
from editorial import BONE, INK, nw, nm, SOFT, redes
import firma2 as F


def lema(size, y, color=INK):
    return f'<div class="ctr edi" style="position:absolute;top:{y}px;font-size:{size}px;line-height:{round(size * 1.22)}px;color:{color};text-align:center">Patio sabe.</div>'


def a1():  # el lema solo, como el cuadro de «Just Do It.»
    return f'<div class="full" style="background:{INK}"></div>' + lema(56, 218, '#fff')


def a2():
    return F.base(F.logo(30, y=270), 370)


def b():
    return F.base(F.logo(30, y=258) + f'<div class="ctr" style="position:absolute;top:300px">{nm("Patio sabe.", 15, 20, 400, SOFT, "text-align:center")}</div>', 380)


def main():
    art = redes.art
    cell = lambda f, t: f'<div class="pc"><div class="flat">{art(f(), 360, 640, 250)}</div><div class="cp" style="max-width:250px">{nw(t)}</div></div>'
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{redes.CSS}{E.EXTRA}</style></head><body><div class="wrap">'
            f'<div class="title">El lema aparte, como «Just Do It.»</div><div class="row3">'
            + cell(a1, 'A1 · Penúltimo cuadro: el lema solo') + cell(a2, 'A2 · Último cuadro: el logo y dónde bajarla')
            + '<div style="width:40px"></div>' + cell(b, 'B · Un cuadro: el logo y el lema chico debajo')
            + '</div></div></body></html>')
    out = E.HERE / 'firma4.html'
    out.write_text(html)
    png = E.HERE.parent / 'firma-lema-2026-12-27.png'
    subprocess.run([E.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={png}', '--window-size=940,600', '--virtual-time-budget=4000', f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
