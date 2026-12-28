"""Hoy / Semana: la pieza de 44 (formulario a lo ancho) contra una compacta de 32, como el control de iOS en una barra."""
import re, subprocess
import despues as D
from despues import T
OUT = D.ROOT / 'docs/design/switch-hoy-2026-12-28.png'
t, sec, fill, line, surf = T['text'], T['sec'], T['fill'], T['line'], T['surface']

def seg(h, r, size, w):
    inner = h - 4
    return (f'<div style="display:flex;padding:2px;border-radius:{r}px;background:{fill}">'
            f'<span style="min-width:{w}px;height:{inner}px;line-height:{inner}px;text-align:center;border-radius:{r-2}px;background:#636366;color:{t};font-weight:700;font-size:{size}px">Hoy</span>'
            f'<span style="min-width:{w}px;height:{inner}px;line-height:{inner}px;text-align:center;color:{sec};font-weight:700;font-size:{size}px">Semana</span></div>')

def phone(control):
    return (f'<div class="ph"><div style="height:54px"></div><div class="c"><div class="hd"><div class="tt">Hoy</div>{control}</div>'
            f'<div class="big">86 <span style="color:{sec};font-size:21px">personas</span></div>'
            f'<div style="color:{sec};font-size:13px;line-height:18px">abrieron tu ficha hoy · contra 64 de un domingo normal</div>'
            f'<div class="g"></div></div></div>')

CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(2,393px);gap:40px;margin-top:24px}}
.ph{{width:393px;height:520px;border-radius:44px;background:{T['bg']};overflow:hidden}}
.c{{padding:8px 16px}}.hd{{display:flex;align-items:center;justify-content:space-between;height:44px}}
.tt{{font-family:MO;font-size:32px;line-height:39px;color:{t}}}
.big{{font-size:56px;line-height:64px;color:{t};margin-top:24px}}
.g{{height:200px;border-radius:18px;background:{surf};border:1px solid {line};margin-top:24px}}
.lab{{margin-top:16px;font-size:15px;line-height:20px;color:#4A4843;width:393px}}.lab b{{display:block;color:#141310;font-size:17px;line-height:22px}}
"""
cells = [(phone(seg(44, 11, 13, 72)), '<b>Ahora · 44 de alto</b> La medida de un formulario a lo ancho (Equipo). Junto al título se ve grande: casi tan alto como «Hoy».'),
         (phone(seg(32, 8, 13, 64)), '<b>Propuesta · 32 de alto</b> El control de iOS en una barra: misma pieza, misma letra y mismos grises, esquina 8 (32 ÷ 4). Se toca en 44.')]
body = ''.join(f'<div>{p}<div class="lab">{c}</div></div>' for p, c in cells)
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>Hoy / Semana</h1><div class="grid">{body}</div><script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.body.scrollHeight}})</script></body></html>'
page = D.HERE / 'switch.html'; page.write_text(html)
width = 48*2 + 393*2 + 40 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
