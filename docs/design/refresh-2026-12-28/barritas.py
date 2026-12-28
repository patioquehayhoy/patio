"""Las barritas de «Cuándo te buscan» (Parco, 28 dic 2026: «por hora creo que funcionaría pero me gustaría verla; si no,
cada 30, que es más precisa»). Hoy las tres barritas de cada hora repiten el mismo número. Tres opciones con los mismos
datos, en oscuro y a 393: A una barra por hora · B dos por hora (cada 30 min) · C tres por hora (cada 20 min, con su
número de verdad). Arriba como se ve; abajo con el dedo en una barra."""
import re
import subprocess

import despues as D
from despues import T, ink

OUT = D.ROOT / 'docs/design/barritas-2026-12-28.png'
t, sec, mute, acc = T['text'], T['sec'], T['mute'], T['accent']
USUAL_BAR = D.USUAL_BAR
# Personas cada 10 minutos, de 9:00 a 19:00 (hoy hasta las 13:20) y un lunes normal.
TODAY10 = [1, 1, 0, 1, 2, 1, 2, 1, 3, 2, 2, 2, 3, 4, 3, 5, 6, 5, 8, 9, 7, 6, 8, 7, 10, 12, 0]
USUAL10 = [1, 1, 1, 1, 1, 2, 2, 2, 3, 2, 3, 3, 4, 5, 5, 6, 6, 5, 9, 10, 11, 13, 12, 10, 9, 8, 7, 7, 6, 5, 4, 4, 3, 3, 2, 3,
           2, 2, 2, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
NOW10 = 25  # 13:10–13:20


def buckets(series, per_hour):
    step = 6 // per_hour
    return [sum(series[i:i + step]) for i in range(0, 60, step)] if len(series) >= 60 else \
        [sum(series[i:i + step]) for i in range(0, len(series), step)]


def chart(per_hour, finger=None):
    plot, width = 120, 312
    today = buckets(TODAY10 + [0] * (60 - len(TODAY10)), per_hour)
    usual = buckets(USUAL10, per_hour)
    now = NOW10 // (6 // per_hour)
    n = len(usual)
    top = max(max(usual), max(today)) * 1.1
    slot = width / n
    w = slot * (0.6 if per_hour > 1 else 0.5)
    out = []
    for i in range(n):
        x = i * slot + (slot - w) / 2
        out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{max(3, usual[i] / top * plot)}px;background:{USUAL_BAR}"></div>')
        if i <= now and today[i]:
            share = today[i] / top
            color = acc if i == now else ink(0.26 if share < 0.3 else 0.4 if share < 0.5 else 0.58)
            out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{today[i] / top * plot}px;background:{color}"></div>')
    cx = now * slot + slot / 2
    head = D.two('Un lunes te buscan más de', '12:00&nbsp;a&nbsp;13:00')
    if finger is None:
        out.append(f'<div class="nowlab" style="left:{cx - 30}px;bottom:{today[now] / top * plot + 8}px;color:{acc}">ahora</div>')
    else:
        i = finger
        fx = i * slot + slot / 2
        minutes = 60 // per_hour
        start = 9 * 60 + i * minutes
        label = f'{start // 60}:{start % 60:02d} a {(start + minutes) // 60}:{(start + minutes) % 60:02d}'
        out.append(f'<div class="ind" style="left:{fx - 0.5}px;background:{mute}"></div>')
        tip_x = min(max(fx - 92, 0), width - 184)
        out.append(f'<div class="tip" style="left:{tip_x}px;background:#2C2C30"><div style="color:{sec}">{label}</div>'
                   f'<div style="color:{t}"><b>{today[i]}</b> personas · normal {usual[i]}</div></div>')
    axis = ''.join(f'<span class="ax" style="left:{(h * per_hour) * slot - 20}px;color:{mute}">{9 + h}:00</span>' for h in (0, 3, 6, 9))
    legend = (f'<div class="leg" style="color:{sec}"><span><i style="background:{ink(0.58)}"></i>Hoy</span>'
              f'<span><i style="background:{acc}"></i>Ahora</span><span><i style="background:{USUAL_BAR}"></i>Un lunes normal</span></div>')
    return (head + f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{T["line"]}">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>{legend}')


def phone(per_hour, finger):
    group = lambda inner: f'<div class="g" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'
    lab = lambda s: f'<div class="gl" style="color:{t}">{s}</div>'
    return (f'<div class="ph" style="background:{T["bg"]}"><div style="height:54px"></div><div class="c">'
            f'{lab("Cuándo te buscan")}{group(chart(per_hour))}'
            f'{lab("Con el dedo en una barra")}{group(chart(per_hour, finger))}</div></div>')


CSS = D.CSS + """
.grid{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px;align-items:start}
.ph{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden}
.c{padding:0 16px}.g{border-radius:18px;padding:12px}
.gl{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}
.ind{position:absolute;top:0;bottom:0;width:1px}
.tip{position:absolute;top:-6px;width:184px;white-space:nowrap;border-radius:9px;padding:6px 8px;font-size:12px;line-height:16px;z-index:2}
.tip b{font-weight:700}
.ax{width:40px;text-align:center}
.lab{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}.lab b{display:block;font-size:17px;line-height:22px;color:#141310}
"""


def build():
    cells = [
        (phone(1, 4), '<b>A · Una barra por hora.</b> Diez barras: se lee de un vistazo y el dedo dice cuántos en esa hora.'),
        (phone(2, 8), '<b>B · Cada 30 minutos.</b> Dos por hora: se ve si llegan a las 13:00 o a las 13:30. El dedo dice esa media hora.'),
        (phone(3, 12), '<b>C · Cada 20 minutos.</b> Las tres barritas de hoy, pero cada una con su número de verdad.'),
    ]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Las barritas de «Cuándo te buscan»</h1>'
            f'<div class="intro">Los mismos datos en las tres. Hoy, las tres barritas de cada hora repiten el mismo número.</div>'
            f'<div class="grid">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'barritas.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 80 + 20
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=4000', f'--window-size={width},1300', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=4000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', OUT)


if __name__ == '__main__':
    build()
