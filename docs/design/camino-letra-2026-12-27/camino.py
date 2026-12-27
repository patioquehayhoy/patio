#!/usr/bin/env python3
"""27 dic 2026: la letra de Patio, ya sin Monument. Parco: «ya desecharemos Monument; solo sería hacer Montreal con
pesos y Montreal más Editorial… ¿me sigues?». Dos caminos, puestos en la app y en las campañas de @patiosabe:
1 · Solo Neue Montreal: la jerarquía la hacen los pesos (Semibold en marca y títulos, Regular en lo que describe).
2 · Neue Montreal + Editorial New (Pangram): la serif solo en la voz de marca. Falta la fuente: Parco baja la prueba a
design-source/fuentes-prueba/paquetes/ y se agrega a CAMINOS.
Reúsa las pantallas de docs/design/tipo-2026-12-25/ (ficha y Hoy) y las piezas de docs/design/estilo-2026-12-26/.
Uso: python3 camino.py"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'redes-2026-12-24'))
sys.path.insert(0, str(HERE.parent / 'tipo-2026-12-25'))
sys.path.insert(0, str(HERE.parent / 'estilo-2026-12-26'))
import estilo  # noqa: E402  (también deja listos redes.closing y redes.tile_pair con «Patio sabe.»)
import redes  # noqa: E402
import tipo  # noqa: E402
from comun import DARK, LIGHT, FONTS, css, nw, phone  # noqa: E402

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
CAMINOS = [
    ('1', 'Camino 1 · Solo Neue Montreal',
     'Una sola familia; la jerarquía la hacen los pesos: Semibold en la marca y los títulos, Regular en lo que describe, '
     'Semibold chico en los @ y las instrucciones. Limpia y de app.',
     FONTS / 'NeueMontreal-Semibold.otf'),
]


def main():
    art = redes.art
    faces = ''.join(f"@font-face{{font-family:Brand{k};src:url('file://{f}')}}" for k, *_, f in CAMINOS)
    scoped = ''.join(f'.r{k} :is({",".join("." + c for c in estilo.BRAND)}){{font-family:Brand{k}}}' for k, *_ in CAMINOS)
    cell = lambda inner, cap: f'<div class="pc">{inner}<div class="cp">{nw(cap)}</div></div>'
    flat = lambda inner, w, h, show: f'<div class="flat">{art(inner, w, h, show)}</div>'
    tipo.K = 0.62
    blocks = ''
    for k, title, desc, _ in CAMINOS:
        b = f'font-family:Brand{k}'
        app = (cell(tipo.phone(tipo.ficha(LIGHT, b)), 'La ficha, con el nombre más largo')
               + cell(tipo.phone(tipo.hoy(DARK, b)), 'Hoy del negocio, en oscuro'))
        camp = (cell(phone(estilo.profile(), .5), 'El perfil de @patiosabe')
                + cell(flat(redes.reel_cover(), 360, 640, 160), 'Portada de Reel')
                + cell(flat(redes.reel_end(), 360, 640, 160), 'Su último cuadro')
                + cell(flat(redes.car_cover(), 360, 480, 160), 'Carrusel')
                + cell(flat(redes.tile_number(), 360, 480, 160), 'Cuadro de número')
                + cell(flat(estilo.cartel(estilo.LARGO, 'mariscos-y-cocteles-dev‑cinco', 32), 306, 396, 180), 'Cartel, nombre más largo'))
        blocks += (f'<div class="r{k}" style="margin-bottom:40px"><div class="oh">{nw(title)}</div><div class="os">{nw(desc)}</div>'
                   f'<div class="sect2">En la app</div><div class="row3" style="font-family:NM,-apple-system,sans-serif">{app}</div>'
                   f'<div class="sect2">En las campañas</div><div class="row3">{camp}</div></div>')
    style = (redes.CSS + faces + scoped
             + ".gl{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center}"
             ".oh{font-size:22px;line-height:28px;font-weight:700;color:#111214}.os{font-size:14px;line-height:20px;color:#5a5a55;margin:4px 0 6px;max-width:900px}"
             ".sect2{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:18px 0 10px}.row3{display:flex;gap:18px;align-items:flex-start}"
             ".pc{flex:none}.cp{font-size:13px;line-height:18px;font-weight:700;color:#5a5a55;margin-top:8px;max-width:180px}"
             ".lkrow{position:absolute;display:flex;justify-content:center}.lks{display:inline-flex;align-items:baseline;gap:.28em}"
             ".lks img{display:block;align-self:flex-end}.lk{display:block}.pr12 var{display:inline-block;font-style:normal}")
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{style}</style></head><body><div class="wrap">'
            f'<div class="title">{nw("La letra de Patio sin Monument, en la app y en las campañas")}</div>'
            f'<div class="sub">{nw("Mismas pantallas y piezas, mismos tamaños. El camino 2, Neue Montreal con Editorial New, se suma aquí abajo en cuanto esté la fuente.")}</div>'
            f'{blocks}</div><script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.documentElement.scrollHeight}})</script></body></html>')
    out = HERE / 'camino.html'
    out.write_text(html)
    png = HERE.parent / 'letra-caminos-2026-12-27.png'
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1500,400',
                          '--virtual-time-budget=4000', '--dump-dom', f'file://{out}'], check=True, capture_output=True, text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1))
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={png}', f'--window-size=1500,{h}', f'file://{out}'],
                   check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
