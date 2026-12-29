#!/usr/bin/env python3
"""28 dic 2026 · La app entera con la letra combinada: Editorial New en lo que se cuenta (el nombre del lugar, el de una lista,
el titular de la bienvenida y el par) y Neue Montreal en lo que se usa (datos, menús, botones, números y títulos de pantalla).
Parco: «¿puedes mostrarme ya cómo se vería la totalidad de la app con esa combinación?».
Junta capturas reales de la app (scripts/design/capturas.mjs, web a 393 × 852) en oscuro y en claro.
Uso: python3 combinada_app.py   (lee PATIO_CAPTURAS y PATIO_CAPTURAS_CLARO; por defecto, las del scratchpad)"""
import os
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / 'docs/design/combinada-app-2026-12-28.png'
SCRATCH = Path('/private/tmp/claude-501/s/594130025509/scratchpad')
DARK = Path(os.environ.get('PATIO_CAPTURAS', SCRATCH / 'cap3'))
LIGHT = Path(os.environ.get('PATIO_CAPTURAS_CLARO', SCRATCH / 'cap3claro'))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FP = ROOT / 'assets/fonts/prueba'

W = 300  # ancho de cada pantalla en el tablero (393 → 300)
COLS = 8
WIDTH = 64 * 2 + COLS * W + (COLS - 1) * 24

COME = [
    ('entrada', 'Entrada', 'El par en Editorial; el botón y las ligas en Montreal. Abajo, los botones de desarrollo.'),
    ('onboarding', 'Bienvenida', 'El titular en Editorial; la explicación y «Siguiente» en Montreal.'),
    ('patios', 'Patios', 'Todo en Montreal: es una lista para usar, con lo de hoy en cada lugar.'),
    ('ficha', 'Ficha', 'El nombre del lugar en Editorial, sobre su foto; datos, aviso y botones en Montreal.'),
    ('ficha-menu', 'Su menú', 'Platillos, secciones y precios en Montreal; los números en regular.'),
    ('lista', 'Una lista', 'El nombre de la lista en Editorial, como titular; la nota y los lugares en Montreal.'),
    ('perfil', 'Perfil', 'Montreal: nombre, números, sus lugares y pestañas.'),
    ('manifiesto', 'Manifiesto', 'El texto en Montreal y, al final, el par en Editorial.'),
]
COCINA = [
    ('hoy', 'Hoy', 'El número grande en Montreal Regular; los titulares a dos tonos.'),
    ('mipatio', 'Mi Patio', 'El nombre del negocio en Editorial, como lo ve la gente.'),
    ('mipatio-menu', 'Tu menú', 'Montreal, con los «me gusta» bajo cada corazón.'),
    ('menus', 'Menús', 'Fechas y nombres en Montreal.'),
    ('crear', 'Crear', 'El título de la pantalla en Montreal: es para hacer algo.'),
    ('preview', 'Póster', 'El nombre en Editorial y la fecha con mayúscula inicial. En desarrollo dice «Tu Patio».'),
    ('actividad', 'Actividad', 'Montreal: quién, qué y cuándo.'),
    ('plan', 'Tu plan', 'El precio en Montreal Regular.'),
]
CLARO = [
    ('ficha', 'Ficha'), ('ficha-larga', 'El nombre más largo', 'En el navegador se queda en 32; en el iPhone baja a 26 en dos renglones.'),
    ('lista', 'Una lista'), ('patios', 'Patios'), ('hoy', 'Hoy'), ('mipatio', 'Mi Patio'), ('mipatio-menu', 'Tu menú'), ('preview', 'Póster'),
]


def nw(text):
    """Cero viudas: el último espacio pasa a ser duro."""
    i = text.rfind(' ')
    return text if i < 0 else text[:i] + '&nbsp;' + text[i + 1:]


def screen(folder, name, title, sub=''):
    src = folder / f'{name}.png'
    if not src.exists():
        raise SystemExit(f'Falta la captura {src}')
    cap = f'<div class="ct">{title}</div>' + (f'<div class="cs">{nw(sub)}</div>' if sub else '')
    return f'<div class="sc"><img src="file://{src}"><div class="cap">{cap}</div></div>'


CSS = f"""
@font-face{{font-family:NM;src:url('file://{FP / 'NeueMontreal-Regular.otf'}')}}
@font-face{{font-family:NMS;src:url('file://{FP / 'NeueMontreal-Semibold.otf'}')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E8E6E1;font-family:NM;color:#141310;padding:56px 64px 64px;width:{WIDTH}px;-webkit-font-smoothing:antialiased}}
h1{{font-family:NMS;font-size:44px;line-height:52px}}
.lead{{font-size:19px;line-height:28px;color:#4A4843;max-width:1560px;margin-top:10px}}
.note{{font-size:15px;line-height:21px;color:#8A877F;margin-top:14px;max-width:1560px}}
h2{{font-family:NMS;font-size:28px;line-height:34px;margin-top:60px}}
.h2s{{font-size:17px;line-height:24px;color:#4A4843;margin-top:4px}}
.grid{{display:grid;grid-template-columns:repeat({COLS},{W}px);gap:24px;margin-top:24px;align-items:start}}
.sc img{{width:{W}px;display:block;border-radius:34px;box-shadow:0 0 0 1px rgba(20,19,16,.10)}}
.cap{{margin-top:12px}}.ct{{font-family:NMS;font-size:17px;line-height:22px}}
.cs{{font-size:15px;line-height:21px;color:#5A5852;margin-top:3px}}
"""


def main():
    head = ('<h1>La app entera, con la letra combinada</h1>'
            '<div class="lead">Editorial New en lo que se cuenta: el nombre del lugar, el de una lista, el titular de la bienvenida y el par. '
            'Neue Montreal en lo que se usa: datos, menús, botones, números y títulos de pantalla. Son capturas de la app de verdad, en oscuro y en&nbsp;claro.</div>'
            '<div class="note">Es el navegador, no el iPhone: el mapa es una caja gris y un nombre largo no baja de tamaño (en el iPhone pasa de 32 a 26 '
            'y cabe en dos renglones). Los lugares, menús y personas son los de ejemplo de la&nbsp;app.</div>')
    come = ('<h2>Quien come</h2><div class="h2s">De la entrada a la ficha, la lista y el perfil.</div>'
            '<div class="grid">' + ''.join(screen(DARK, *x) for x in COME) + '</div>')
    cocina = ('<h2>Quien cocina</h2><div class="h2s">Hoy, su ficha, sus menús, el póster y lo demás.</div>'
              '<div class="grid">' + ''.join(screen(DARK, *x) for x in COCINA) + '</div>')
    claro = ('<h2>En claro</h2><div class="h2s">Cambian los tonos; la letra y las medidas son las mismas.</div>'
             '<div class="grid">' + ''.join(screen(LIGHT, *x) for x in CLARO) + '</div>')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{head}{come}{cocina}{claro}'
            '<script>window.onload=()=>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script>'
            '</body></html>')
    page = SCRATCH / 'tablero-app.html'
    page.write_text(html)
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=6000',
                          f'--window-size={WIDTH},1200', f'file://{page}'], capture_output=True, text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1))
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={WIDTH},{h}', '--virtual-time-budget=8000', f'file://{page}'], check=True, capture_output=True)
    print('tablero', WIDTH, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
