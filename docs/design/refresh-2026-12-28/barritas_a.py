"""La A de las barritas (Parco y Jev, 28 dic 2026): una barra por hora, en Hoy y en «Qué tan lleno» de la ficha, con las
horas de abajo centradas bajo su barra y sin la primera ni la última (el 9:00 ya no toca la orilla)."""
import re
import subprocess

import despues as D
from despues import T, ic, ink
import barritas as B

OUT = D.ROOT / 'docs/design/barritas-a-2026-12-28.png'
t, sec, mute, acc = T['text'], T['sec'], T['mute'], T['accent']
WIDTH = 335  # 393 − 16 − 16 − 12 − 12 − la columna de los números


def axis(n, slot):
    labels = [i for i in range(n) if (9 + i) % 3 == 0 and 0 < i < n - 1]
    return ''.join(f'<span class="ax2" style="left:{(i + 0.5) * slot - 24}px;color:{mute}">{9 + i}:00</span>' for i in labels)


def hoy(finger=None):
    plot, width = 120, 312
    today = B.buckets(B.TODAY10 + [0] * (60 - len(B.TODAY10)), 1)
    usual = B.buckets(B.USUAL10, 1)
    now = 4
    n = len(usual)
    top = 70
    slot = width / n
    w = slot * 0.5
    out = []
    for i in range(n):
        x = i * slot + (slot - w) / 2
        out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{max(3, usual[i] / top * plot)}px;background:{B.USUAL_BAR}"></div>')
        if i <= now and today[i]:
            share = today[i] / top
            color = acc if i == now else ink(0.26 if share < 0.3 else 0.4 if share < 0.5 else 0.58)
            out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{today[i] / top * plot}px;background:{color}"></div>')
    grid = ''.join(f'<div class="gr" style="bottom:{v / top * plot}px;width:{width}px;background:{T["line"]}"></div>'
                   f'<span class="gn" style="bottom:{v / top * plot - 7}px;left:{width + 8}px;color:{mute}">{v}</span>' for v in (20, 40, 60))
    if finger is None:
        cx = now * slot + slot / 2
        out.append(f'<div class="nowlab" style="left:{cx - 30}px;bottom:{today[now] / top * plot + 8}px;color:{acc}">ahora</div>')
    else:
        fx = finger * slot + slot / 2
        out.append(f'<div class="ind" style="left:{fx - 0.5}px;background:{mute}"></div>')
        tip_x = min(max(fx - 92, 0), width - 184)
        out.append(f'<div class="tip" style="left:{tip_x}px;background:#2C2C30"><div style="color:{sec}">{9 + finger}:00 a {10 + finger}:00</div>'
                   f'<div style="color:{t}"><b>{today[finger]}</b> personas · normal {usual[finger]}</div></div>')
    legend = (f'<div class="leg" style="color:{sec}"><span><i style="background:{ink(0.58)}"></i>Hoy</span>'
              f'<span><i style="background:{acc}"></i>Ahora</span><span><i style="background:{B.USUAL_BAR}"></i>Un lunes normal</span></div>')
    return (D.two('Un lunes te buscan más de', '12:00&nbsp;a&nbsp;13:00')
            + f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{T["line"]}">{grid}{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis(n, slot)}</div>{legend}')


def lleno():
    plot, width = 72, 335
    usual = [2, 4, 7, 12, 14, 11, 6, 4, 3, 2]
    now = 4
    n = len(usual)
    slot = width / n
    w = slot * 0.5
    out = []
    for i, v in enumerate(usual):
        x = i * slot + (slot - w) / 2
        color = acc if i == now else ink(0.22 if v < 5 else 0.36 if v < 9 else 0.5)
        out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{v / 14 * plot}px;background:{color}"></div>')
    cx = now * slot + slot / 2
    out.append(f'<div class="nowlab" style="left:{cx - 30}px;bottom:{plot + 6}px;color:{acc}">ahora</div>')
    days = f'<span class="days" style="background:{T["fill"]};color:{t}">‹&nbsp;&nbsp;Lun&nbsp;&nbsp;›</span>'
    ends = (f'<div class="ends" style="color:{mute}"><span>{ic("sunny-outline", 14, mute)} 9:00 abre</span>'
            f'<span>cierra 19:00 {ic("moon-outline", 14, mute)}</span></div>')
    return (f'<div class="lt"><div>{D.two("Se llena de", "12:00&nbsp;a&nbsp;14:00")}</div>{days}</div>'
            f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{T["line"]};margin-top:32px">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis(n, slot)}</div>{ends}')


def phone(inner):
    return f'<div class="ph" style="background:{T["bg"]}"><div style="height:54px"></div><div class="c">{inner}</div></div>'


def group(inner):
    return f'<div class="g" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'


lab = lambda s: f'<div class="gl" style="color:{t}">{s}</div>'

CSS = B.CSS + """
.ax2{position:absolute;width:48px;text-align:center;font-size:11px;line-height:14px}
.gr{position:absolute;left:0;height:1px}.gn{position:absolute;font-size:11px;line-height:14px}
.lt{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.days{border-radius:9px;padding:8px 12px;font-size:15px;line-height:20px;white-space:nowrap}
.ends{display:flex;justify-content:space-between;font-size:12px;line-height:16px;margin-top:8px}.ends span{display:flex;gap:4px;align-items:center}
"""


def build():
    cells = [
        (phone(lab('Cuándo te buscan') + group(hoy()) + lab('Con el dedo en una barra') + group(hoy(3))),
         '<b>Hoy · Cuándo te buscan.</b> Diez barras, una por hora. Abajo, 12:00 y 15:00 centradas bajo su barra: nada toca la orilla.'),
        (phone(lab('Qué tan lleno') + group(lleno())),
         '<b>La ficha · Qué tan lleno.</b> La misma barra por hora, sin números; el sol y la luna en las orillas.'),
    ]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Una barra por hora</h1><div class="grid" style="grid-template-columns:repeat(2,393px)">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'barritas_a.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 2 + 40 + 20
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
