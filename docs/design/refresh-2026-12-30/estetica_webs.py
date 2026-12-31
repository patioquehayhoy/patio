"""La estética de mirra.co y askstudio.ai sobre las pantallas reales de Patio (Parco, 30 dic 2026: «a la pura estética,
no al esqueleto»). Mismas pantallas, mismas piezas y mismos datos: cambia solo la luz y el material.

Las capturas son la app de verdad en el navegador (scripts/design/capturas.mjs, 393 × 852, con la muesca) y la capa de
estilo es estetica_webs.tpl.js, que se corre encima con PATIO_JS (HOY = como está, A, B). El mapa del navegador es una caja
gris: se pinta igual en todas las columnas con unas calles lisas, para que el vidrio tenga algo detrás.

  PATIO_MEDIR=1 BROWSER=none npx expo start --web --port 8099 --clear < /dev/null
  for v in HOY A B; do sed "s/__V__/$v/" estetica_webs.tpl.js > est-$v.js; done
  PATIO_TELEFONO=1 PATIO_JS=est-A.js node scripts/design/capturas.mjs <capturas>/osc-A mapa=/explorar ficha=/patio/demo-dev-1 hoy=/hoy
  (PATIO_CLARO=1 para claro, carpetas cla-…)
  python3 docs/design/refresh-2026-12-30/estetica_webs.py <capturas>"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/private/tmp/claude-501/s/594130025509/scratchpad/est/shots')
OUT = ROOT / 'docs/design/estetica-webs-2026-12-30'
FONTS = ROOT / 'assets/fonts/prueba'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def nw(text):
    head, _, last = text.rpartition(' ')
    return f'{head}&nbsp;{last}' if head else text


A_CAP = ('Lo que flota cambia el contorno de 1 pt por el filo de vidrio de askstudio: luz de 1 px arriba a la izquierda y '
         'abajo a la derecha, y un desenfoque más hondo. El botón que destaca lleva la misma luz y un brillo arriba.')
B_CAP = ('Lo de A, y las cajas sin contorno: en oscuro, un velo blanco al 4.5 % con luz en la esquina, como mirra; en claro, '
         'papel con sombra suave, como askstudio. El botón que destaca, encendido. Arriba, un brillo naranja tenue.')
HOY_CAP = 'La app de hoy, en el navegador. Mismos datos en las tres.'

# (x, y, ancho, alto) en píxeles de la captura (786 × 1704): lo que se ve de cerca bajo cada teléfono.
SCREENS = {
    'mapa': dict(title='Mapa', cols=[('Como está', HOY_CAP, 'HOY'), ('A y B · Filo de luz', A_CAP.split(' El botón')[0] + ' El mapa no tiene cajas: B se ve igual.', 'A')],
                 crops=[('El buscador y los filtros', (0, 110, 520, 250)), ('La barra de abajo', (120, 1506, 552, 150))]),
    'hoy': dict(title='Hoy del negocio', cols=[('Como está', HOY_CAP, 'HOY'), ('A · Filo de luz', A_CAP, 'A'), ('B · Velo y brillo', B_CAP, 'B')],
                crops=[('La caja de Tu menú', (0, 314, 560, 300)), ('La barra de abajo y Crear', (110, 1506, 570, 150))]),
    'ficha': dict(title='Ficha del lugar', cols=[('Como está', HOY_CAP, 'HOY'), ('A · Filo de luz', A_CAP, 'A'), ('B · Velo y brillo', B_CAP, 'B')],
                  crops=[('Los círculos sobre la foto', (470, 100, 316, 150)), ('Seguir', (440, 430, 346, 170))]),
}
REOPENS = {
    'mapa': 'Reabre el contorno de lo que flota (Edge y floatingEdge, 1 pt).',
    'hoy': 'A reabre el contorno de lo que flota. B reabre además el contorno de 1 pt en las cajas (29 nov), las cajas sin sombra (10 oct) y «sin gradiente visible».',
    'ficha': 'A reabre el contorno de lo que flota. B reabre además el contorno de 1 pt en las cajas y «sin gradiente visible».',
}
TAKEN = ('Se toma la luz y el material de mirra y askstudio: el filo de vidrio, el velo en lugar de la caja, el brillo y la sombra '
         'suave. Se queda lo de Patio: pantallas, piezas, medidas, letra y naranja. No entran sus etiquetas en mayúsculas, '
         'su lima ni su azul, ni el interletraje apretado: chocan con las reglas de Patio.')

CSS = f"""
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Regular.otf');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Semibold.otf');font-weight:700}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E6E4DE;font-family:NM;padding:48px;width:max-content}}
h1{{font-size:34px;line-height:40px;font-weight:700;color:#141310}}
.intro{{font-size:17px;line-height:24px;color:#4A4843;max-width:1259px;margin-top:8px}}
.reopen{{font-size:15px;line-height:20px;color:#4A4843;max-width:1259px;margin-top:8px}}
h2{{font-size:21px;line-height:26px;color:#141310;margin-top:48px}}
.grid{{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px;align-items:start}}
.cap{{min-height:112px;font-size:15px;line-height:20px;color:#4A4843}}.cap b{{display:block;font-size:17px;line-height:22px;color:#141310;margin-bottom:2px}}
.shot{{width:393px;height:852px;border-radius:44px;display:block}}
.zl{{font-size:13px;line-height:18px;color:#4A4843;margin:24px 0 8px}}
.zoom{{width:393px;border-radius:18px;background-repeat:no-repeat}}
"""


def column(name, cap, sub, shot, crops):
    img = SHOTS / shot / f'{name}.png'
    out = [f'<div><div class="cap"><b>{cap}</b>{nw(sub)}</div><img class="shot" src="file://{img}">']
    for label, (x, y, w, h) in crops:
        s = 393 / w
        out.append(f'<div class="zl">{label}, de cerca</div><div class="zoom" style="height:{h * s:.0f}px;background-image:url(file://{img});'
                   f'background-size:{786 * s:.1f}px auto;background-position:{-x * s:.1f}px {-y * s:.1f}px"></div>')
    return ''.join(out) + '</div>'


def board(name):
    spec = SCREENS[name]
    rows = []
    for theme, folder in (('Oscuro', 'osc'), ('Claro', 'cla')):
        cols = ''.join(column(name, cap, sub, f'{folder}-{v}', spec['crops']) for cap, sub, v in spec['cols'])
        rows.append(f'<h2>{theme}</h2><div class="grid">{cols}</div>')
    return (f'<h1>{spec["title"]} con la luz de las webs</h1><div class="intro">{nw(TAKEN)}</div>'
            f'<div class="reopen">{nw(REOPENS[name])}</div>{"".join(rows)}')


def shoot(body, out):
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = OUT / (out.stem + '.html')
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 40 * 2
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={out}', f'--window-size={width},{height}',
                    '--virtual-time-budget=5000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', out)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for i, name in enumerate(('hoy', 'ficha', 'mapa'), 1):
        shoot(board(name), OUT / f'{i}-{name}.png')
