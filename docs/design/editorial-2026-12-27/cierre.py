#!/usr/bin/env python3
"""27 dic 2026: el último cuadro del Reel, centrado (Parco: «sí, al centro los de Google Play… velo por ti mismo»).
Tres maneras, en grande, para elegir; mismas piezas que editorial.py. Uso: python3 cierre.py"""
import subprocess
import editorial as E
from editorial import BONE, INK, SOFT, nm, lockup, nw, redes

CHROME = E.CHROME


def stores_c(y, h=40):
    return redes.stores(y, h)


def a():  # claro, todo al centro de la zona segura (90–416)
    return (f'<div class="full" style="background:{BONE}"></div><div class="lkrow ctr" style="top:186px">{lockup(False, 30, 35)}</div>'
            f'<div class="ctr" style="position:absolute;top:234px">{nm("Descubre qué comer cerca de ti.", 17, 22, 400, SOFT, "text-align:center")}</div>'
            f'<div class="ctr" style="position:absolute;top:300px">{nm("Búscanos como Patio", 13, 18, 600, INK, "text-align:center")}</div>' + stores_c(326))


def b():  # foto arriba, la firma y las insignias abajo en claro
    return (f'<div class="full" style="background:{BONE}"></div><div class="band" style="{redes.bg(redes.JAMAICA, "center 40%")};height:250px"></div>'
            f'<div class="lkrow ctr" style="top:286px">{lockup(False, 30, 35)}</div>'
            f'<div class="ctr" style="position:absolute;top:330px">{nm("Búscanos como Patio", 13, 18, 600, SOFT, "text-align:center")}</div>' + stores_c(360))


def c():  # oscuro, solo la firma grande; las insignias en su tira clara al pie
    return (f'<div class="full" style="background:{INK}"></div><div class="lkrow ctr" style="top:190px">{lockup(True, 44, 50)}</div>'
            f'<div class="ctr" style="position:absolute;top:258px">{nm("Descubre qué comer cerca de ti.", 17, 22, 400, "rgba(255,255,255,.8)", "text-align:center")}</div>'
            f'<div style="position:absolute;left:0;right:0;top:318px;height:98px;background:{BONE}"></div>'
            f'<div class="ctr" style="position:absolute;top:330px">{nm("Búscanos como Patio", 13, 18, 600, INK, "text-align:center")}</div>' + stores_c(356))


def main():
    import re
    art = redes.art
    cells = ''.join(f'<div class="pc"><div class="flat">{art(f(), 360, 640, 300)}</div><div class="cp">{t}</div></div>'
                    for f, t in ((a, 'A · Claro, todo al centro'), (b, 'B · La foto arriba, la firma abajo')))
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{redes.CSS}{E.EXTRA}</style></head><body><div class="wrap">'
            f'<div class="title">El último cuadro, al centro</div><div class="row3">{cells}</div></div></body></html>')
    out = E.HERE / 'cierre.html'
    out.write_text(html)
    png = E.HERE.parent / 'cierre-reel-2026-12-27.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={png}', '--window-size=740,700', '--virtual-time-budget=4000', f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
