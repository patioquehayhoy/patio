"""Tercera vuelta (QA de Parco en el cel, 27 dic 2026):
1. «A qué hora te abren» con las barritas de la ficha: hoy en tonos de acento, un día normal tenue
   detrás y ahora en tinta; al presionar, una etiqueta flota sobre la barra y el titular no cambia.
2. «Lo que más gustó» con su barra de proporción (la B de la primera vuelta), en lugar del renglón
   de me gusta de «Lo de hoy», que decía lo mismo.
3. «Qué tan lleno» que deja ver cuándo cierra: las horas cerradas como puntitos y «cierra 18:00».
La línea de la semana (still de la segunda vuelta) pide react-native-svg y un build."""
import re
import subprocess

import tablero as T
from tablero import ic, nw

OUT = T.ROOT / 'docs/design/hoy-vuelta3-2026-12-27.png'
TODAY = [12, 20, 30, 60, 104, 76, 40, 22, 15, 0]
USUAL = [10, 16, 24, 45, 58, 52, 34, 20, 12, 6]
NOW = 8


def tint(t, a):
    return f'rgba({"242,97,47" if t is T.LIGHT else "255,106,61"},{a})'


def hour_bars(t, pressed=None):
    plot, width = 120, 308
    slot = width / len(USUAL)
    thin = slot / 3
    top = max(TODAY + USUAL)
    out = []
    for i in range(len(USUAL)):
        for part in range(3):
            x = i * slot + part * thin + thin * 0.2
            w = thin * 0.6
            u = USUAL[i] / top * plot
            out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{max(3, u)}px;background:{t["fill"]}"></div>')
            if i <= NOW and TODAY[i]:
                v = TODAY[i] / top * plot
                share = TODAY[i] / top
                color = t['text'] if i == NOW else tint(t, 0.35 if share < 0.3 else 0.6 if share < 0.7 else 1)
                out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{max(3, v)}px;background:{color}"></div>')
    if pressed is not None:
        cx = pressed * slot + slot / 2
        out.append(f'<div class="rule" style="left:{cx}px;background:{t["mute"]}"></div>')
        out.append(f'<div class="tip" style="left:{cx}px;background:{t["text"]};color:{t["bg"]}"><b>{TODAY[pressed]}</b> personas · {9 + pressed}:00</div>')
    axis = ''.join(f'<span class="ax" style="left:{i * slot}px;width:{slot}px;color:{t["mute"]}">{9 + i}:00</span>' for i in (0, 3, 6, 9))
    legend = (f'<div class="leg" style="color:{t["sec"]}"><span><i style="background:{tint(t, 1)}"></i>Hoy</span>'
              f'<span><i style="background:{t["text"]}"></i>Ahora</span><span><i style="background:{t["fill"]}"></i>Un domingo normal</span></div>')
    return (f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{t["line"]}">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>{legend}')


def hour_card(t, pressed=None):
    return (f'<div class="glabel" style="color:{t["sec"]}">A qué hora te abren</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="ct" style="color:{t["text"]}">Hoy tu hora pico fue de <b>13:00&nbsp;a&nbsp;14:00</b></div>'
            f'<div class="cs" style="color:{t["sec"]}">104 personas · un domingo normal, 58</div>{hour_bars(t, pressed)}</div>')


def liked(t):
    dishes = [('Mole con pollo', 21), ('Chiles rellenos', 15), ('Enchiladas verdes', 10)]
    total = sum(v for _, v in dishes)
    colors = [tint(t, 1), tint(t, 0.6), tint(t, 0.3)]
    segs = ''.join(f'<div style="flex:{v};background:{colors[i]}"></div>' for i, (_, v) in enumerate(dishes))
    rows = ''.join(f'<div class="pr"><i style="background:{colors[i]}"></i><span class="prn" style="color:{t["text"]}">{n}</span>'
                   f'<span class="prv" style="color:{t["text"]}">{v}<span style="color:{t["mute"]}">{round(v / total * 100)}&nbsp;%</span></span></div>'
                   for i, (n, v) in enumerate(dishes))
    return (f'<div class="glabel" style="color:{t["sec"]}">Lo que más gustó hoy</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="ct" style="color:{t["text"]}"><b>46</b> me gusta en tus platillos</div>'
            f'<div class="prop">{segs}</div><div class="prs">{rows}</div></div>')


def busy(t):
    hours = list(range(9, 24))
    levels = [8, 14, 30, 62, 92, 100, 78, 44, 26] + [None] * 6  # cierra a las 18:00
    plot, width = 72, 308
    slot = width / len(hours)
    thin = slot / 3
    out = []
    for i, lv in enumerate(levels):
        for part in range(3):
            x = i * slot + part * thin + thin * 0.2
            if lv is None:
                out.append(f'<div class="tb" style="left:{x + thin * 0.1}px;width:{thin * 0.4}px;height:{thin * 0.4}px;border-radius:50%;background:{t["fill"]}"></div>')
            else:
                nxt = levels[i + 1] if i + 1 < len(levels) and levels[i + 1] is not None else lv
                v = lv + (nxt - lv) * part / 3
                share = v / 100
                color = t['text'] if i == 5 else tint(t, 0.2 if share < 0.2 else 0.35 if share < 0.45 else 0.6 if share < 0.75 else 1)
                out.append(f'<div class="tb" style="left:{x}px;width:{thin * 0.6}px;height:{max(3, v / 100 * plot)}px;background:{color}"></div>')
    close_x = 9 * slot
    out.append(f'<div class="closed" style="left:{close_x}px;color:{t["mute"]}">cerrado</div>')
    axis = ''.join(f'<span class="ax" style="left:{(h - 9) * slot - 20}px;width:40px;color:{t["mute"]}">{h}:00</span>' for h in (12, 15, 18, 21))
    legend = (f'<div class="leg" style="color:{t["sec"]}"><span>Menos {"".join(f"<i style=background:{tint(t, a)}></i>" for a in (0.2, 0.35, 0.6, 1))} Más lleno</span>'
              f'<span><i style="background:{t["text"]}"></i>Ahora</span></div>')
    stepper = (f'<div class="step" style="background:{t["fill"]};color:{t["text"]}">{ic("chevron-back", 16, t["sec"])}<span>Hoy</span>{ic("chevron-forward", 16, t["sec"])}</div>')
    return (f'<div class="glabel" style="color:{t["sec"]}">Qué tan lleno · en la ficha</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="chead"><div><div class="ct" style="color:{t["text"]}">Suele estar lleno hasta las <b>15:00</b></div>'
            f'<div class="cs" style="color:{t["sec"]}">Abre 9:00 · cierra 18:00</div></div>{stepper}</div>'
            f'<div class="plot" style="height:{plot}px;width:{width}px;margin-top:16px;border-color:{t["line"]}">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>{legend}</div>')


def block(t, cap, note, body):
    return (f'<div class="blk"><div class="cap"><b>{cap}</b><span>{nw(note)}</span></div>'
            f'<div class="screen" style="background:{t["bg"]}">{body}</div></div>')


L, D = T.LIGHT, T.DARK
BLOCKS = [
    (D, '1 · A qué hora te abren, oscuro', 'Las barritas de la ficha: hoy en naranja, un día normal tenue detrás, ahora en blanco.', hour_card(D)),
    (D, '1 · Al presionar una hora', 'Una etiqueta flota sobre la barra, como Bolsa; el titular se queda quieto.', hour_card(D, pressed=4)),
    (L, '1 · En claro', 'Lo mismo en claro.', hour_card(L)),
    (L, '2 · Lo que más gustó', 'La barra de proporción; sustituye el renglón «46 me gusta…» de «Lo de hoy», que decía lo mismo.', liked(L)),
    (D, '2 · oscuro', 'Lo mismo en oscuro.', liked(D)),
    (D, '3 · Qué tan lleno con su cierre', 'Las horas cerradas como puntitos y «cerrado»; abre y cierra en el detalle aunque no haya sol y luna.', busy(D)),
]

CSS = T.CSS + """
body{padding:32px 24px;width:438px}
h1{font-size:26px;line-height:32px}
.intro{font-size:15px;line-height:20px;max-width:390px}
.blk{margin-top:32px}
.cap{height:auto;margin-bottom:8px}
.screen{width:390px;padding:4px 16px 24px;border-radius:24px;box-shadow:0 0 0 1px rgba(0,0,0,0.08)}
.tb{position:absolute;bottom:0;border-radius:2px 2px 0 0}
.rule{position:absolute;top:0;bottom:0;width:1px}
.tip{position:absolute;top:-6px;transform:translateX(-50%);white-space:nowrap;font-size:13px;line-height:18px;padding:4px 8px;border-radius:6px}
.closed{position:absolute;bottom:10px;font-size:12px;line-height:16px;padding-left:4px}
.chead{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.step{display:flex;align-items:center;gap:8px;height:36px;padding:0 8px;border-radius:9px;font-size:15px;line-height:20px;flex:none}
.prop{display:flex;gap:2px;height:8px;border-radius:4px;overflow:hidden;margin-top:16px}
.prs{margin-top:8px}
.pr{display:flex;align-items:baseline;gap:8px;padding:6px 0;font-size:15px;line-height:20px}
.pr i{width:8px;height:8px;border-radius:2px;display:inline-block;flex:none}
.prn{flex:1}
.prv span{margin-left:6px}
.leg span{gap:4px}
"""


def build():
    body = ''.join(block(t, cap, note, inner) for t, cap, note, inner in BLOCKS)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Hoy · tercera vuelta</h1><div class="intro">{nw("Lo de tu QA: barritas como en la ficha, una etiqueta al presionar, lo que más gustó y cuándo cierra.")}</div>'
            f'{body}<script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.body.scrollHeight}})</script></body></html>')
    page = T.HERE / 'vuelta3.html'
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
