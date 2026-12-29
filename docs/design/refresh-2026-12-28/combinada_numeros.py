"""28 dic 2026: Parco se queda con la combinada (Editorial New + Neue Montreal) pero con los números en Neue Montreal.
Cuadro de número con el 3 en Montreal Regular, Semibold y, para comparar, en Editorial; un post con el precio grande;
la ficha y Hoy con sus números. Las palabras grandes siguen en Editorial.
Uso: python3 combinada_numeros.py"""
import re, subprocess
import marca_ny as M
from marca_ny import dis, nw, CSS, INK, BONE, ACC, LOGO_K, LOGO_W, JAMAICA, CACAO, BG, SEC, LINE

OUT = M.ROOT / 'docs/design/combinada-numeros-2026-12-28.png'
EXTRA = """.nr{font-family:NM;line-height:1;letter-spacing:-0.03em}.ns{font-family:NMs;line-height:1;letter-spacing:-0.03em}
.wrap{display:flex;gap:28px;align-items:flex-start;margin-top:24px}.note{font-size:13px;line-height:18px;color:#4A4843;width:432px;margin-top:4px}"""

def numero(kind):
    big = {'r': f'<div class="nr" style="font-size:220px;color:{ACC}">3</div>',
           's': f'<div class="ns" style="font-size:220px;color:{ACC}">3</div>',
           'e': f'<div class="c-dis" style="font-size:220px;line-height:1;color:{ACC}">3</div>'}[kind]
    return (f'<div class="pz" style="width:432px;height:540px;background:{BONE};color:{INK}">'
            f'<img class="wm" src="file://{LOGO_K}" style="position:absolute;left:28px;top:28px">'
            f'<div class="in" style="top:88px">{big}<div class="rule" style="background:rgba(0,0,0,.15);margin-top:20px"></div>'
            + dis('c', 40, 'fondas con mole los&nbsp;miércoles', INK) +
            '<div style="font-size:15px;line-height:21px;margin-top:12px;color:#4A4843">Lista de Fer G. · 3&nbsp;lugares</div></div></div>')

def precio():
    return (f'<div class="pz" style="width:432px;height:540px"><div class="full" style="background-image:url(file://{CACAO})"></div><div class="veil"></div>'
            f'<img class="wm" src="file://{LOGO_W}" style="position:absolute;left:28px;top:28px">'
            f'<div class="in" style="bottom:32px"><div class="eyb" style="color:rgba(255,255,255,.8)">Comida corrida · Narvarte</div>'
            f'<div class="rule" style="background:rgba(255,255,255,.35)"></div>'
            f'<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px">' + dis('c', 44, 'Cocina Doña&nbsp;Mary') +
            f'<div class="nr" style="font-size:44px;color:#fff">$95</div></div>'
            f'<div style="font-size:15px;line-height:21px;margin-top:12px">Sopa de fideo, mole de olla y agua de&nbsp;jamaica.</div></div></div>')

def hoy():
    stats = ''.join(f'<div><div class="small">{l}</div><div style="font-family:NM;font-size:26px;line-height:32px">{v}</div></div>'
                    for l, v in (('Seguidores', '12,480'), ('Me gusta', '1.3k'), ('Reseñas', '214')))
    return (f'<div class="ph"><div style="height:98px"></div><div class="pc">'
            f'<div style="font-family:NMs;font-size:32px;line-height:39px">Hoy</div><div class="eyb" style="margin-top:12px">Lunes 28 de diciembre</div>'
            f'<div style="display:flex;align-items:baseline;gap:8px;margin-top:8px"><span style="font-family:NM;font-size:56px;line-height:64px">1,286</span>'
            f'<span style="font-size:21px;color:{SEC}">personas</span></div><div class="body">abrieron tu ficha hoy</div>'
            f'<div style="display:flex;justify-content:space-between;margin-top:24px">{stats}</div>'
            f'<div class="eyb" style="margin-top:32px;color:#fff">Tu menú</div><div style="background:#1B1C1F;border:1px solid {LINE};border-radius:18px;padding:12px;margin-top:8px">'
            f'<div style="font-size:21px;line-height:26px">Ya lo ven. <span style="color:{SEC}">Menú del día · $85</span></div>'
            f'<div class="small" style="color:#fff;margin-top:8px">Sopa de fideo, mole con pollo y 3&nbsp;más</div></div></div></div>')

cells = [(numero('r'), 'A · el 3 en Montreal Regular', 'Como el número de Hoy: delgado y grande, revista.'),
         (numero('s'), 'B · el 3 en Montreal Semibold', 'Más pesado: se lee de lejos, más cartel.'),
         (numero('e'), 'Antes · el 3 en Editorial', 'Para comparar: la serif en número se siente antigua.'),
         (precio(), 'Precio grande en Montreal', 'El nombre en Editorial y el precio en Montreal Regular, a su altura.'),
         (M.ficha('c'), 'La ficha', 'Seguidores, distancia y $110 en Montreal; el nombre en Editorial.'),
         (hoy(), 'Hoy', 'Todos los números en Montreal Regular, como ya están.')]
row = '<div class="wrap">' + ''.join(f'<div>{c}<div class="cap">{t}</div><div class="note">{n}</div></div>' for c, t, n in cells) + '</div>'
html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}{EXTRA}</style></head><body>'
        '<h1>Combinada, con los números en Neue Montreal</h1>'
        '<div class="lead">Editorial New en las palabras que cuentan (nombres, titulares, historia); Neue Montreal en todo número: precios, cifras, '
        'el número grande de un cuadro y los de Hoy. En lo grande, un poco más apretados (−3 %), como se ve un número de revista.</div>'
        f'{row}<script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.body.scrollHeight}})</script></body></html>')
page = M.HERE / 'combinada-numeros.html'; page.write_text(html)
width = 48*2 + 432*4 + 393*2 + 28*5 + 20
dom = subprocess.run([M.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=4000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([M.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=4000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
