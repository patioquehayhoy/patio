#!/usr/bin/env python3
"""28 dic 2026 · El póster del menú en tres opciones, copiado de components/menu-poster-card.tsx (360 de ancho).
Parco: «¿la podemos mejorar en cuanto a los pesos… precios y firma, Patio o el logo de la fondita?».
A: como está. B: los pesos de la marca (precios en Montreal Regular, como decidió para los números; secciones en tinta;
el naranja solo en la fecha). C: B con el logo del negocio arriba y su enlace en la firma.
Uso: python3 poster_opciones.py"""
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'docs/design/poster-pesos-2026-12-28.png'
WORK = Path('/private/tmp/claude-501/s/594130025509/scratchpad')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FP = ROOT / 'assets/fonts/prueba'
LOGO = ROOT / 'assets/images/logo-negro.png'
ORANGE, INK, SOFT, MUTE = '#F2612F', '#111214', '#4A4A47', '#6F6F6A'

MENU = [
    ('Comida corrida', '85', [('Sopa de fideo', 'Caldillo de jitomate', ''), ('Arroz rojo', '', ''), ('Mole con pollo', 'Pierna o muslo, con tortillas', ''),
                              ('Chiles rellenos', 'De queso, en caldillo de jitomate', ''), ('Pollo a la mexicana', 'Jitomate, cebolla y chile serrano', '')]),
    ('A la carta', '', [('Bistec con papas', 'Con ensalada, frijoles y tortillas', '120'), ('Chilaquiles rojos con pollo', 'Con aguacate, crema y queso', '95'),
                        ('Arrachera', 'Con nopal asado, guacamole y frijoles', '155')]),
    ('Aguas', '25', [('Jamaica', 'Vaso de medio litro', ''), ('Horchata', 'Vaso de medio litro', '')]),
]


def nw(text):
    i = text.rfind(' ')
    return text if i < 0 else text[:i] + '&nbsp;' + text[i + 1:]


def poster(option):
    brand = option != 'A'
    sec = f'font:600 13px/18px NMS;color:{INK if brand else ORANGE}'
    price = f'font:{"400 15px/20px NM" if brand else "600 15px/20px NMS"};color:{INK};font-variant-numeric:tabular-nums'
    body = ''
    for k, (name, p, dishes) in enumerate(MENU):
        rows = ''.join(
            f'<div style="display:flex;gap:12px;justify-content:space-between;padding:4px 0"><div style="flex:1">'
            f'<div style="font:600 15px/20px NMS;color:{INK}">{d}</div>' + (f'<div style="font:400 13px/18px NM;color:{SOFT}">{nw(x)}</div>' if x else '')
            + '</div>' + (f'<div style="{price}">${v}</div>' if v else '') + '</div>' for d, x, v in dishes)
        head = (f'<div style="display:flex;gap:8px;margin-bottom:4px"><div style="flex:1;{sec}">{name}</div>'
                + (f'<div style="{sec};{"font-family:NM;font-weight:400;font-size:15px;line-height:18px;font-variant-numeric:tabular-nums" if brand else ""}">${p}</div>' if p else '') + '</div>')
        body += f'<div style="{"margin-top:16px" if k else ""}">{head}{rows}</div>'
    logo = ('<div style="width:44px;height:44px;border-radius:11px;background:#7A2E1F;color:#F8F8F5;font:400 21px/44px ED;text-align:center;'
            'margin-bottom:12px">DR</div>') if option == 'C' else ''
    link = f'<div style="font:400 12px/16px NM;color:{MUTE}">patiosabe.com/fonda-dona-rosa</div>' if option == 'C' else ''
    return (f'<div style="width:360px;border-radius:26px;background:#F8F8F5;overflow:hidden;box-shadow:0 24px 34px rgba(0,0,0,.24)">'
            f'<div style="padding:24px 28px 16px">{logo}<div style="font:600 13px/18px NMS;color:{ORANGE};margin-bottom:4px">Lunes, 28 de diciembre</div>'
            f'<div style="font:400 32px/40px ED;color:{INK}">Fonda Doña&nbsp;Rosa</div></div>'
            f'<div style="margin:0 16px;padding:12px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)">{body}</div>'
            f'<div style="padding:16px 28px;display:flex;flex-direction:column;align-items:center;gap:8px">'
            f'<img src="file://{LOGO}" style="height:16px">{link}<div style="font:400 12px/16px NM;color:{MUTE}">¿Qué hay hoy? Saaaaaaabes.</div></div></div>')


OPTIONS = [
    ('A', 'Como está', 'Nombres y precios en seminegrita; las secciones y sus precios en naranja.'),
    ('B', 'Pesos de la marca', 'Precios en Montreal Regular, como decidiste para los números; secciones en tinta; el naranja solo en la fecha.'),
    ('C', 'B con su logo', 'Su logo arriba, si lo subió, y su enlace en la firma; Patio sigue abajo para quien no lo conoce.'),
]


def main():
    cells = ''.join(f'<div><div style="font:600 17px/22px NMS">{o} · {t}</div><div style="font:400 15px/21px NM;color:#5A5852;margin:3px 0 20px;width:360px">{nw(d)}</div>{poster(o)}</div>'
                    for o, t, d in OPTIONS)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>@font-face{{font-family:ED;src:url("file://{FP / "EditorialNew-Regular.ttf"}")}}'
            f'@font-face{{font-family:NM;src:url("file://{FP / "NeueMontreal-Regular.otf"}")}}@font-face{{font-family:NMS;src:url("file://{FP / "NeueMontreal-Semibold.otf"}")}}'
            '*{margin:0;padding:0;box-sizing:border-box}body{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal}</style></head>'
            f'<body><div style="font:600 32px/39px NMS;margin-bottom:28px">El póster del menú: pesos, precios y firma</div><div style="display:flex;gap:48px;align-items:flex-start">{cells}</div>'
            '<script>window.onload=()=>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight;document.body.dataset.w=document.body.scrollWidth})</script></body></html>')
    page = WORK / 'poster-opciones.html'
    page.write_text(html)
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=5000',
                          '--window-size=1400,1000', f'file://{page}'], capture_output=True, text=True).stdout
    h, w = (int(re.search(rf'data-{k}="(\d+)"', dom).group(1)) for k in 'hw')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=5000', f'file://{page}'], check=True, capture_output=True)
    print(w, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
