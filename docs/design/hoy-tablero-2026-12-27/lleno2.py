"""«Qué tan lleno» copiando a @divan_raj (Parco, 27 dic 2026: «mejor copia a Divan en diseño»).
A · Su «Workout consistency»: la semana entera en círculos, días por horas, de menos a más lleno,
    con «Menos ··· Más» y dos datos al lado. Se ve todo sin elegir nada.
B · Su «Sleep tracking»: el día con «‹ Sábado ›» arriba a la derecha, barras delgadas en tonos
    de un solo color y la hora de abrir y cerrar en los extremos.
Sin números de personas: sigue siendo relativo, como Google."""
import re
import subprocess

import tablero as T
from tablero import ic, nw

OUT = T.ROOT / 'docs/design/que-tan-lleno-divan-2026-12-27.png'
HOURS = list(range(9, 19))
DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
WEEK = [
    [5, 10, 20, 50, 70, 75, 50, 25, 12, 6],
    [4, 8, 15, 40, 60, 62, 40, 20, 10, 5],
    [5, 9, 18, 45, 66, 70, 46, 22, 11, 5],
    [6, 10, 22, 52, 72, 78, 52, 26, 13, 6],
    [6, 10, 22, 48, 80, 88, 60, 34, 18, 8],
    [8, 14, 30, 62, 92, 100, 78, 44, 26, 12],
    None,  # domingo cierra
]
FEW = {1, 3}


def tint(t, a):
    return f'rgba({"242,97,47" if t is T.LIGHT else "255,106,61"},{a})'


def level(v):
    return 0 if v < 12 else 1 if v < 30 else 2 if v < 55 else 3 if v < 80 else 4


def heat(t, few=False):
    alphas = [0, 0.22, 0.45, 0.72, 1]
    size, gap = 22, 6
    rows = []
    for d, day in enumerate(DAYS):
        values = WEEK[d]
        cells = []
        for h in range(len(HOURS)):
            if values is None or (few and d in FEW):
                style = f'box-shadow:inset 0 0 0 1px {t["line"]}' if values is None else f'background:{t["fill"]};opacity:0.5'
            else:
                lv = level(values[h])
                style = f'background:{tint(t, alphas[lv]) if lv else t["fill"]}'
                if d == 5 and h == 4:
                    style += f';box-shadow:0 0 0 2px {t["surface"]},0 0 0 3.5px {t["text"]}'
            cells.append(f'<i style="width:{size}px;height:{size}px;{style}"></i>')
        label = f'<span class="hd" style="color:{t["mute"] if values is None else t["sec"]}">{day}</span>'
        rows.append(f'<div class="hr">{label}{"".join(cells)}</div>')
    axis = ''.join(f'<span style="color:{t["mute"]};width:{size + gap}px">{h}</span>' if h in (9, 12, 15, 18) else f'<span style="width:{size + gap}px"></span>' for h in HOURS)
    legend = ''.join(f'<i style="background:{tint(t, a) if a else t["fill"]}"></i>' for a in alphas)
    facts = [('Para comer con lugar', 'Mar 12:00'), ('Más lleno', 'Sáb 14:00')]
    side = ''.join(f'<div><div class="fl" style="color:{t["sec"]}">{a}</div><div class="fv" style="color:{t["text"]}">{b}</div></div>' for a, b in facts)
    return (f'<div class="heat">{"".join(rows)}<div class="hax"><span class="hd"></span>{axis}</div></div>'
            f'<div class="leg2" style="color:{t["mute"]}">Menos{legend}Más<span class="mla">{"Gris: pocas visitas" if few else "El domingo cierra"}</span></div>'
            f'<div class="facts2">{side}</div>')


def stepper(t, label):
    return (f'<div class="step" style="box-shadow:inset 0 0 0 1px {t["line"]};color:{t["text"]}">'
            f'{ic("chevron-back", 16, t["sec"])}<span>{label}</span>{ic("chevron-forward", 16, t["sec"])}</div>')


def thin(t, values, now=None):
    plot, width = 96, 308
    bars = []
    count = len(values) * 3
    slot = width / count
    for i in range(count):
        a, b = values[i // 3], values[min(len(values) - 1, i // 3 + 1)]
        v = a + (b - a) * (i % 3) / 3
        lv = level(v)
        color = tint(t, [0.18, 0.3, 0.5, 0.75, 1][lv])
        if now is not None and i // 3 == now:
            color = t['text']
        bars.append(f'<div class="tb" style="left:{i * slot + slot * 0.2}px;width:{slot * 0.6}px;height:{max(4, v / 100 * plot)}px;background:{color}"></div>')
    ends = (f'<div class="ends"><span style="color:{t["text"]}">{ic("sunny-outline", 14, t["accent"])} 9:00 abre</span>'
            f'<span style="color:{t["text"]}">cierra 19:00 {ic("moon-outline", 14, t["sec"])}</span></div>')
    axis = ''.join(f'<span class="ax" style="left:{(h - 9) * 3 * slot - 20}px;width:40px;color:{t["mute"]}">{h}:00</span>' for h in (12, 15))
    return (ends + f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{t["line"]}">{"".join(bars)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>')


def card(t, head, title, sub, inner):
    return (f'<div class="glabel" style="color:{t["sec"]}">Qué tan lleno</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="chead"><div><div class="ct" style="color:{t["text"]}">{title}</div><div class="cs" style="color:{t["sec"]}">{sub}</div></div>{head}</div>{inner}</div>')


def block(t, cap, note, body):
    return (f'<div class="blk"><div class="cap"><b>{cap}</b><span>{nw(note)}</span></div>'
            f'<div class="screen" style="background:{t["bg"]}">{body}</div></div>')


L, D = T.LIGHT, T.DARK
BLOCKS = [
    (L, 'A · La semana en círculos', 'Su «Workout consistency»: toda la semana de un vistazo, sin elegir nada. El aro es ahora.',
     card(L, '', 'Hoy, con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', heat(L))),
    (D, 'A · oscuro', 'Lo mismo en oscuro.',
     card(D, '', 'Hoy, con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', heat(D))),
    (L, 'A · pocas visitas', 'Martes y jueves todavía sin visitas suficientes.',
     card(L, '', 'Hoy, con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', heat(L, few=True))),
    (L, 'B · Un día con ‹ ›', 'Su «Sleep tracking»: el día arriba a la derecha, barras delgadas en tonos y abre y cierra en los extremos.',
     card(L, stepper(L, 'Sáb'), 'Con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', thin(L, WEEK[5], now=4))),
    (D, 'B · oscuro', 'Lo mismo en oscuro.',
     card(D, stepper(D, 'Sáb'), 'Con lugar antes de las <b>13:00</b>', 'Se llena de 13:00 a 15:00', thin(D, WEEK[5], now=4))),
]

CSS = T.CSS + """
body{padding:32px 24px;width:438px}
h1{font-size:26px;line-height:32px}
.intro{font-size:15px;line-height:20px;max-width:390px}
.blk{margin-top:32px}
.cap{height:auto;margin-bottom:8px}
.screen{width:390px;padding:4px 16px 24px;border-radius:24px;box-shadow:0 0 0 1px rgba(0,0,0,0.08)}
.chead{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.heat{margin-top:16px}
.hr{display:flex;align-items:center;gap:6px;margin-bottom:6px}
.hr i{border-radius:50%;flex:none;display:block}
.hd{width:30px;font-size:12px;line-height:16px;flex:none}
.hax{display:flex;font-size:11px;line-height:14px;margin-top:2px}
.hax span{flex:none;text-align:left}
.hax .hd{width:36px}
.leg2{display:flex;align-items:center;gap:4px;margin-top:12px;font-size:12px;line-height:16px}
.leg2 i{width:10px;height:10px;border-radius:50%;display:inline-block}
.mla{margin-left:auto}
.facts2{display:flex;gap:32px;margin-top:16px}
.fl{font-size:12px;line-height:16px}
.fv{font-size:21px;line-height:26px;margin-top:2px}
.step{display:flex;align-items:center;gap:8px;height:36px;padding:0 8px;border-radius:9px;font-size:15px;line-height:20px;flex:none}
.ends{display:flex;justify-content:space-between;margin-top:16px;font-size:13px;line-height:18px}
.ends span{display:flex;align-items:center;gap:4px}
.tb{position:absolute;bottom:0;border-radius:2px 2px 0 0}
"""


def build():
    body = ''.join(block(t, cap, note, inner) for t, cap, note, inner in BLOCKS)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Qué tan lleno · como Divan</h1><div class="intro">{nw("Dos de sus tableros llevados a la ficha. Sin números de personas.")}</div>'
            f'{body}<script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.body.scrollHeight}})</script></body></html>')
    page = T.HERE / 'lleno2.html'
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
