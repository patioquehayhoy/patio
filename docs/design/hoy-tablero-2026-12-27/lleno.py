"""«Qué tan lleno» en la ficha con lo que sí sirve del tablero (Parco, 27 dic 2026): elegir el día
(DayDots, como el horario) y la columna tenue detrás de cada barra. Sin números ni porcentajes:
sigue siendo relativo, como Google. Una columna para verse en el teléfono."""
import re
import subprocess

import tablero as T
from tablero import nw

OUT = T.ROOT / 'docs/design/que-tan-lleno-dias-2026-12-27.png'
HOURS = list(range(9, 19))
DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
SHAPES = {
    'S': [8, 14, 30, 62, 92, 100, 78, 44, 26, 12],
    'V': [6, 10, 22, 48, 80, 88, 60, 34, 18, 8],
}


def chart(t, levels, now_index=None, ghost=True):
    plot, width = 72, 310
    slot = width / len(levels)
    w = min(22, round(slot * 0.58))
    usual = '#A8A8A4' if t is T.LIGHT else '#5A5B60'
    out = []
    for i, level in enumerate(levels):
        x = i * slot + (slot - w) / 2
        if ghost:
            out.append(f'<div class="ghost" style="left:{x}px;width:{w}px;height:{plot}px;background:linear-gradient(to top,{t["ghost"]},transparent)"></div>')
        color = t['accent'] if i == now_index else usual
        out.append(f'<div class="bar" style="left:{x}px;width:{w}px;height:{max(3, level / 100 * plot)}px;background:{color}"></div>')
    axis = ''.join(f'<span class="ax" style="left:{i * slot}px;width:{slot}px;color:{t["mute"]}">{lab}</span>' for i, lab in ((3, '12:00'), (6, '15:00')))
    return (f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{t["line"]}">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>')


def days(t, selected, off=()):
    cells = []
    for i, d in enumerate(DAYS):
        on = i == selected
        if i in off:
            style = f'color:{t["mute"]};opacity:0.4;box-shadow:inset 0 0 0 1px {t["line"]}'
        elif on:
            style = f'background:{t["accent"]};color:#fff'
        else:
            style = f'color:{t["text"]};box-shadow:inset 0 0 0 1px {t["line"]}'
        cells.append(f'<div class="dd" style="{style}">{d}</div>')
    return f'<div class="dds">{"".join(cells)}</div>'


def card(t, title, sub, inner):
    return (f'<div class="glabel" style="color:{t["sec"]}">Qué tan lleno</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="ct" style="color:{t["text"]}">{title}</div><div class="cs" style="color:{t["sec"]}">{sub}</div>{inner}</div>')


def block(t, cap, note, body):
    return (f'<div class="blk"><div class="cap"><b>{cap}</b><span>{nw(note)}</span></div>'
            f'<div class="screen" style="background:{t["bg"]}">{body}</div></div>')


BLOCKS = [
    (T.LIGHT, 'Como está', 'Solo hoy, barras grises y la hora de ahora en naranja.',
     card(T.LIGHT, 'Con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', chart(T.LIGHT, SHAPES['S'], 4, ghost=False))),
    (T.LIGHT, 'Nuevo · hoy (sábado)', 'Abre en el día de hoy; la columna tenue detrás, como en Hoy del negocio.',
     card(T.LIGHT, 'Con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', days(T.LIGHT, 5) + chart(T.LIGHT, SHAPES['S'], 4))),
    (T.LIGHT, 'Nuevo · tocaste el viernes', 'El titular dice el día; sin «ahora» porque no es hoy.',
     card(T.LIGHT, 'Los viernes, con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', days(T.LIGHT, 4) + chart(T.LIGHT, SHAPES['V']))),
    (T.DARK, 'Nuevo · oscuro', 'Lo mismo en oscuro.',
     card(T.DARK, 'Con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', days(T.DARK, 5) + chart(T.DARK, SHAPES['S'], 4))),
    (T.LIGHT, 'Nuevo · pocas visitas', 'Los días sin visitas suficientes no se pueden elegir; el domingo cierra.',
     card(T.LIGHT, 'Con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', days(T.LIGHT, 5, off=(0, 1, 3, 6)) + chart(T.LIGHT, SHAPES['S'], 4))),
]

CSS = T.CSS + """
body{padding:32px 24px;width:438px}
h1{font-size:26px;line-height:32px}
.intro{font-size:15px;line-height:20px;max-width:390px}
.blk{margin-top:32px}
.cap{height:auto;margin-bottom:8px}
.screen{width:390px;padding:4px 16px 24px;border-radius:24px;box-shadow:0 0 0 1px rgba(0,0,0,0.08)}
.dds{display:flex;gap:4px;margin-top:16px}
.dd{flex:1;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:20px;font-weight:700}
"""


def build():
    body = ''.join(block(t, cap, note, inner) for t, cap, note, inner in BLOCKS)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Qué tan lleno · elegir el día</h1><div class="intro">{nw("Lo útil del tablero para quien va a comer: ver otro día y la columna tenue. Sin números ni porcentajes.")}</div>'
            f'{body}<script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.body.scrollHeight}})</script></body></html>')
    page = T.HERE / 'lleno.html'
    page.write_text(html)
    width = 486
    dom = subprocess.run([T.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 32
    subprocess.run([T.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    print('ok', OUT)


if __name__ == '__main__':
    build()
