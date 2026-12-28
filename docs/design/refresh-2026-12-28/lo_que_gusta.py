"""«Lo que más gustó hoy» solo cuenta los me gusta dados hoy; un me gusta es uno por persona y platillo, para siempre.
Propuesta: lo que más gusta de tu menú de hoy, con todos sus me gusta, y los de hoy aparte."""
import re, subprocess
import despues as D
from despues import T, ink
OUT = D.ROOT / 'docs/design/lo-que-gusta-2026-12-28.png'
t, sec, mute, acc, line, surf = T['text'], T['sec'], T['mute'], T['accent'], T['line'], T['surface']
colors = [acc, ink(0.45), ink(0.22)]

def block(title_n, title_rest, dishes, sub=None, extra=None):
    total = sum(v for _, v, _ in dishes)
    segs = ''.join(f'<div style="flex:{v};background:{colors[i]}"></div>' for i, (_, v, _) in enumerate(dishes))
    rows = ''.join(f'<div class="pr"><i style="background:{colors[i]}"></i><span class="prn" style="color:{t}">{n}</span>'
                   + (f'<span class="new" style="color:{mute}">{ic_up}{new}&nbsp;hoy</span>' if new and extra else '')
                   + f'<span style="color:{t}">{v}</span><span class="pct" style="color:{mute}">{round(v/total*100)}&nbsp;%</span></div>'
                   for i, (n, v, new) in enumerate(dishes))
    subl = f'<div class="sub" style="color:{mute}">{sub}</div>' if sub else ''
    return (f'<div class="gl" style="color:{t}">{title_rest[0]}</div><div class="g">'
            f'<div class="ct"><span style="color:{t}">{title_n}</span> <span style="color:{sec}">{title_rest[1]}</span></div>{subl}'
            f'<div class="prop">{segs}</div>{rows}</div>')

ic_up = f'<span style="color:{acc}">↑&nbsp;</span>'
now = block('3', ('Lo que más gustó hoy', 'me gusta en tus platillos'), [('Mole con pollo', 2, 0), ('Enchiladas verdes', 1, 0)])
prop = block('248', ('Lo que más gusta de tu menú', 'me gusta en lo que sirves hoy'),
             [('Mole con pollo', 112, 2), ('Enchiladas verdes', 86, 1), ('Chiles en nogada de temporada con granada', 50, 0)],
             sub='De quienes lo han probado, no solo hoy', extra=True)

def phone(inner):
    return f'<div class="ph"><div class="c">{inner}</div></div>'

CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(2,393px);gap:40px;margin-top:24px}}
.ph{{width:393px;border-radius:44px;background:{T['bg']};overflow:hidden;padding:24px 0 32px}}
.c{{padding:0 16px}}.gl{{font-size:13px;line-height:18px;font-weight:700;margin:0 0 8px 12px}}
.g{{border-radius:18px;background:{surf};border:1px solid {line};padding:12px}}
.ct{{font-size:21px;line-height:26px}}.sub{{font-size:13px;line-height:18px;margin-top:2px}}
.prop{{display:flex;gap:2px;height:8px;margin:16px 0 8px;border-radius:4px;overflow:hidden}}
.pr{{display:flex;align-items:center;gap:8px;padding:6px 0;font-size:15px;line-height:20px}}.pr i{{width:8px;height:8px;border-radius:4px;flex:none}}
.prn{{flex:1}}.new{{font-size:13px;margin-right:4px}}.pct{{width:44px;text-align:right}}
.lab{{margin-top:16px;font-size:15px;line-height:20px;color:#4A4843;width:393px}}.lab b{{display:block;color:#141310;font-size:17px;line-height:22px}}
"""
cells = [(phone(now), '<b>Ahora · solo los de hoy</b> Un me gusta es uno por persona y platillo, para siempre. Quien ya le dio me gusta al mole y vuelve hoy no cuenta: casi siempre sale bajito o no sale.'),
         (phone(prop), '<b>Propuesta · lo que más gusta de lo que sirves hoy</b> Todos los me gusta de cada platillo de tu menú de hoy, como los cuenta tu ficha. Los nuevos de hoy, aparte y en gris («↑ 2 hoy»).')]
body = ''.join(f'<div>{p}<div class="lab">{c}</div></div>' for p, c in cells)
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>Lo que más gusta</h1><div class="grid">{body}</div><script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.body.scrollHeight}})</script></body></html>'
page = D.HERE / 'gusta.html'; page.write_text(html)
width = 48*2 + 393*2 + 40 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
