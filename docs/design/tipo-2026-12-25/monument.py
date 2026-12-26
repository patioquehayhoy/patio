#!/usr/bin/env python3
"""25 dic 2026: la familia Monument completa (archivos de prueba en design-source/fuentes-prueba) con lo que la app
escribe en marca: el nombre más largo de la ficha, la sección del menú, el título y el número de Hoy, junto al logo.
Parco: «era con Monument font». Neue Montreal sigue en todo lo de 19 o menos.
Uso: python3 monument.py"""
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
F = ROOT / 'design-source/fuentes-prueba'
LOGO = ROOT / 'assets/images/logo-negro.png'
CUTS = [('Normal Black', 'PPMonumentNormal-Black', 'Lo de hoy en la app'),
        ('Normal Regular', 'PPMonumentNormal-Regular', 'El mismo dibujo, sin peso'),
        ('Narrow Black', 'PPMonumentNarrow-Black', 'Un poco más angosta'),
        ('Condensed Black', 'PPMonumentCondensed-Black', 'La más cercana al título nuevo de YouTube'),
        ('Extended Black', 'PPMonumentExtended-Black', 'Más ancha: el logo de Pangram'),
        ('Wide Regular', 'PPMonumentWide-Regular', 'Ancha y ligera')]
faces = ''.join(f"@font-face{{font-family:'{f}';src:url('file://{F}/{f}.otf')}}" for _, f, _ in CUTS)
faces += f"@font-face{{font-family:NM;src:url('file://{F}/PPNeueMontreal-Regular.otf')}}@font-face{{font-family:NMs;src:url('file://{F}/PPNeueMontreal-Semibold.otf')}}"
rows = ''
for name, f, note in CUTS:
    b = f"font-family:'{f}'"
    rows += (f'<div class="row"><div class="meta"><b>{name}</b><span>{note}</span></div>'
             f'<div class="card"><img src="file://{LOGO}" class="logo"><div style="{b};font-size:32px;line-height:39px">¿Qué hay hoy?</div>'
             f'<div class="nm">Saaaaaaabes.</div></div>'
             f'<div class="card"><div style="{b};font-size:26px;line-height:32px">Cocina Económica Doña Mary de Jardines del&nbsp;Pedregal</div>'
             f'<div class="nm" style="margin-top:8px"><b class="s">12,480</b> seguidores · 450 m</div></div>'
             f'<div class="card"><div style="display:flex;gap:8px;align-items:center"><span style="{b};font-size:21px;line-height:26px">MENÚ DEL DÍA</span>'
             f'<span class="s" style="font-size:17px">$110</span></div><div class="s" style="font-size:16px;line-height:21px;margin-top:12px">Enchiladas suizas</div>'
             f'<div class="nm" style="font-size:13px;line-height:18px;color:#6b6b66">Con arroz y frijoles de la olla</div></div>'
             f'<div class="card"><div style="{b};font-size:32px;line-height:39px">Hoy</div><div style="display:flex;gap:8px;align-items:baseline">'
             f'<span style="{b};font-size:32px;line-height:39px">1,286</span><span class="s" style="font-size:17px;color:#6b6b66">personas</span></div></div></div>')
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{faces}body{{margin:0;background:#ecebe6;font-family:NM;color:#111214}}'
        '.w{padding:32px}.t{font-family:NMs;font-size:24px}.st{font-size:15px;color:#5a5a55;margin:6px 0 24px}'
        '.row{display:grid;grid-template-columns:170px 300px 330px 300px 210px;gap:14px;margin-bottom:14px;align-items:stretch}'
        '.meta b{display:block;font-family:NMs;font-size:17px}.meta span{font-size:13px;color:#6b6b66}'
        '.card{background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}'
        '.logo{height:28px;display:block;margin-bottom:12px}.nm{font-size:15px;line-height:20px}.s{font-family:NMs}</style></head><body><div class="w">'
        '<div class="t">Monument, toda la familia, con lo que Patio escribe en marca</div>'
        '<div class="st">Mismos tamaños de la app (32, 26 y 21); lo chico sigue en Neue Montreal. Archivos de prueba de Pangram.</div>'
        f'{rows}</div></body></html>')
out = HERE / 'monument.html'
out.write_text(html)
png = HERE.parent / 'tipo-monument-familia-2026-12-25.png'
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
                '--allow-file-access-from-files', '--force-device-scale-factor=2', f'--screenshot={png}', '--window-size=1460,1330', f'file://{out}'],
               check=True, capture_output=True)
print(png)
