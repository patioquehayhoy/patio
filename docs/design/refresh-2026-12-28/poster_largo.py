#!/usr/bin/env python3
"""28 dic 2026 · El menú enorme de Fondita Dev (lib/demo.ts) en el póster, con los pesos de la opción B, y cómo cabe en una
historia o un estado de 9:16. Parco: «¿cómo se vería un menú enorme, digamos de Fondita Dev, compartido en póster?».
Uso: python3 poster_largo.py"""
import importlib.util
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('po', HERE / 'poster_opciones.py'); po = importlib.util.module_from_spec(spec); spec.loader.exec_module(po)
OUT = po.ROOT / 'docs/design/poster-menu-enorme-2026-12-28.png'
SRC = (po.ROOT / 'lib/demo.ts').read_text()
block = SRC[SRC.index("name: 'Fondita Dev'"):]
block = block[:block.index('demoMenuDate') if 'demoMenuDate' in block[:6000] else 6000]
STR = r"'((?:[^'\\]|\\.)*)'"


def calls(text, name):
    """Las llamadas name(...) de primer nivel, con sus paréntesis balanceados."""
    out, i = [], 0
    while (i := text.find(name + '(', i)) >= 0:
        depth, j = 0, i + len(name)
        for j in range(i + len(name), len(text)):
            depth += {'(': 1, '[': 1, ')': -1, ']': -1}.get(text[j], 0)
            if depth == 0:
                break
        out.append(text[i + len(name) + 1:j]); i = j
    return out


def args(text):
    """Los argumentos de primer nivel: textos sin comillas, «undefined» vacío."""
    parts, depth, cur, quote = [], 0, '', False
    for ch in text:
        if ch == "'" and not cur.endswith('\\'):
            quote = not quote
        if not quote:
            depth += {'(': 1, '[': 1, ')': -1, ']': -1}.get(ch, 0)
            if ch == ',' and depth == 0:
                parts.append(cur.strip()); cur = ''; continue
        cur += ch
    parts.append(cur.strip())
    return [x[1:-1].replace("\\'", "'") if x.startswith("'") else '' for x in parts]


def sections(text):
    out = []
    for call in calls(text, 'section'):
        a = args(call)
        dishes = [(d[0], d[2] if len(d) > 2 else '', (d[1] if len(d) > 1 else '').lstrip('$')) for d in (args(c) for c in calls(call, 'item'))]
        out.append((a[0].capitalize(), (a[2] if len(a) > 2 else '').lstrip('$'), dishes))
    return out


menu_txt = block[block.index('menu: ['):]
menu_txt = menu_txt[:menu_txt.index('\n      ],\n')]
carta_txt = block[block.index('carta: ['):block.index('rating:')]
MENU, CARTA = sections(menu_txt), sections(carta_txt)
PRICES = re.findall(r"\{ label: '([^']+)', price: '\$([^']+)' \}", block[:block.index('carta: [')])


def row(d, x, v, price):
    return (f'<div style="display:flex;gap:12px;justify-content:space-between;padding:4px 0"><div style="flex:1">'
            f'<div style="font:600 15px/20px NMS;color:{po.INK}">{po.nw(d)}</div>' + (f'<div style="font:400 13px/18px NM;color:{po.SOFT}">{po.nw(x)}</div>' if x else '')
            + '</div>' + (f'<div style="{price}">${v}</div>' if v else '') + '</div>')


def poster():
    sec = f'font:600 13px/18px NMS;color:{po.INK}'
    price = f'font:400 15px/20px NM;color:{po.INK};font-variant-numeric:tabular-nums'
    head = lambda name, p: (f'<div style="display:flex;gap:8px;margin-bottom:4px"><div style="flex:1;{sec}">{name}</div>'
                            + (f'<div style="{price};line-height:18px">${p}</div>' if p else '') + '</div>')
    body = head('Precios', '') + ''.join(row(n, '', p, price) for n, p in PRICES)
    body += ''.join(f'<div style="margin-top:16px">{head(n, p)}{"".join(row(*d, price) for d in ds)}</div>' for n, p, ds in MENU)
    body += '<div style="margin-top:16px;padding-top:16px;border-top:1px solid rgba(0,0,0,.12)">' + head('La carta', '') + '</div>'
    body += ''.join(f'<div style="margin-top:{16 if k else 0}px">{head(n, p)}{"".join(row(*d, price) for d in ds)}</div>' for k, (n, p, ds) in enumerate(CARTA))
    main = PRICES[0]
    return (f'<div class="poster" style="width:360px;border-radius:26px;background:#F8F8F5;overflow:hidden;box-shadow:0 24px 34px rgba(0,0,0,.24)">'
            f'<div style="padding:24px 28px 16px"><div style="font:600 13px/18px NMS;color:{po.ORANGE};margin-bottom:4px">Lunes, 28 de diciembre</div>'
            f'<div style="font:400 32px/40px ED;color:{po.INK}">Fondita&nbsp;Dev</div>'
            f'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:8px"><div style="font:400 15px/20px NM;color:{po.SOFT}">{main[0]}</div>'
            f'<div style="font:400 21px/26px NM;color:{po.INK};font-variant-numeric:tabular-nums">${main[1]}</div></div></div>'
            f'<div style="margin:0 16px;padding:12px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)">{body}</div>'
            f'<div style="padding:16px 28px;display:flex;flex-direction:column;align-items:center;gap:8px"><img src="file://{po.LOGO}" style="height:16px">'
            f'<div style="font:400 12px/16px NM;color:{po.MUTE}">¿Qué hay hoy? Saaaaaaabes.</div></div></div>')


def main():
    n = sum(len(ds) for _, _, ds in MENU + CARTA)
    p = poster()
    frame = (f'<div><div style="font:600 17px/22px NMS">En una historia o un estado</div><div style="font:400 15px/21px NM;color:#5A5852;margin:3px 0 20px;width:360px">'
             f'{po.nw("El póster entero cabe a lo alto, pero la letra queda de unos 5 puntos: nadie lo lee sin abrirlo y acercar.")}</div>'
             f'<div id="f" style="width:360px;height:640px;border-radius:34px;background:#1D1D1F;overflow:hidden;display:flex;justify-content:center;align-items:center">'
             f'<div id="z">{p}</div></div></div>')
    whole = (f'<div><div style="font:600 17px/22px NMS">El póster completo</div><div style="font:400 15px/21px NM;color:#5A5852;margin:3px 0 20px;width:360px">'
             f'{po.nw(f"{len(PRICES)} precios, {len(MENU)} secciones de hoy, la carta y {n} platillos. Con los pesos de la opción B.")}</div>{p}</div>')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>@font-face{{font-family:ED;src:url("file://{po.FP / "EditorialNew-Regular.ttf"}")}}'
            f'@font-face{{font-family:NM;src:url("file://{po.FP / "NeueMontreal-Regular.otf"}")}}@font-face{{font-family:NMS;src:url("file://{po.FP / "NeueMontreal-Semibold.otf"}")}}'
            '*{margin:0;padding:0;box-sizing:border-box}body{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal}</style></head>'
            f'<body><div style="font:600 32px/39px NMS;margin-bottom:28px">Un menú enorme en el póster: Fondita Dev</div><div style="display:flex;gap:48px;align-items:flex-start">{whole}{frame}</div>'
            '<script>window.onload=()=>document.fonts.ready.then(()=>{const z=document.getElementById("z"),p=z.firstChild;z.style.zoom=640/p.offsetHeight;'
            'p.style.boxShadow="none";document.body.dataset.h=document.body.scrollHeight;document.body.dataset.w=document.body.scrollWidth})</script></body></html>')
    page = po.WORK / 'poster-largo.html'
    page.write_text(html)
    dom = subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=5000',
                          '--window-size=1000,1000', f'file://{page}'], capture_output=True, text=True).stdout
    h, w = (int(re.search(rf'data-{k}="(\d+)"', dom).group(1)) for k in 'hw')
    subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=5000', f'file://{page}'], check=True, capture_output=True)
    print(len(PRICES), 'precios ·', len(MENU), 'secciones ·', n, 'platillos ·', w, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
