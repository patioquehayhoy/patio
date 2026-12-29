"""Auditoría 28 dic 2026: las dos mejoras de más impacto. (1) La fila de un lugar dice qué hay hoy (la promesa de Patio:
«¿Qué hay hoy?»), en Patios y en los resultados del Mapa. (2) En Hoy del negocio, sin publicar, «Tu menú» va antes de los
números (el número sigue en 56)."""
import re, subprocess
import despues as D
from despues import T, ic, nw
OUT = D.ROOT / 'docs/design/que-hay-hoy-2026-12-28.png'
t, sec, mute, acc, line, surf, fill = T['text'], T['sec'], T['mute'], T['accent'], T['line'], T['surface'], T['fill']

PLACES = [
    ('Fondita Doña Lupe', 'Jardines del Pedregal de San Ángel', '350 m', '4.8', '$85', 'hoy', 'Sopa de fideo, mole con pollo y 3 más', 'Cierra 18:00'),
    ('Tacos El Güero de la Portales', 'Portales Norte', '1.2 km', '4.6', '', 'hoy', 'Pastor, suadero, campechanos de longaniza con queso y 6 más', ''),
    ('Café Avellaneda', 'Coyoacán', '2.4 km', '4.9', '', 'carta', 'Carta · café de olla, conchas y chilaquiles', ''),
    ('Cocina Económica Mary', 'Narvarte Poniente', '600 m', '4.5', '', 'none', 'Todavía no publica hoy', ''),
    ('Pozolería La Jefa', 'Del Valle Centro', '900 m', '4.7', '', 'closed', 'Hoy no abre', ''),
]

def tile(name):
    return f'<div class="tile" style="background:{fill};color:{sec}">{name[0]}</div>'

def row(p, today):
    name, area, km, stars, price, kind, dishes, closing = p
    extra = ''
    if today:
        color = t if kind == 'hoy' else sec if kind == 'carta' else mute
        dot = f'<i class="dot" style="background:{T["open"] if "open" in T else "#34C759"}"></i>' if kind == 'hoy' else ''
        extra = f'<div class="today" style="color:{color}">{dot}{nw(dishes)}</div>'
    clos = f'<span style="color:{sec}">{closing}</span>' if closing else ''
    return (f'<div class="row">{tile(name)}<div class="copy"><div class="hd"><span class="nm" style="color:{t}">{nw(name)}</span>'
            f'<span class="prc" style="color:{t}">{price}</span></div>'
            f'<div class="ar" style="color:{sec}">{area}&nbsp;·&nbsp;{km.replace(' ', '&nbsp;')}</div>{extra}'
            f'<div class="facts" style="color:{sec}"><span>{ic("star", 12, sec)} {stars}</span>{clos}</div></div></div>')

def patios(today):
    order = PLACES if not today else [PLACES[0], PLACES[1], PLACES[2], PLACES[3], PLACES[4]]
    if today:
        groups = [('Con menú hoy', order[:2]), ('Con carta', order[2:3]), ('Todavía sin publicar', order[3:4])]
    else:
        groups = [('Abiertos ahora', [PLACES[2], PLACES[3], PLACES[0], PLACES[4], PLACES[1]])]
    body = ''.join(f'<div class="gl" style="color:{t}">{label}</div><div class="g">' + ''.join(row(p, today) for p in items) + '</div>' for label, items in groups)
    return (f'<div class="ph"><div style="height:54px"></div><div class="c"><div class="tt" style="color:{t}">Patios</div>{body}</div></div>')

def hoy(first):
    menu = (f'<div class="gl" style="color:{t}">Tu menú</div><div class="g p"><div class="ct"><span style="color:{t}">Hoy todavía</span> '
            f'<span style="color:{sec}">no publicas.</span></div><div class="det" style="color:{sec}">La última vez · domingo 27</div>'
            f'<div class="det" style="color:{t};margin-top:8px">Sopa de fideo, arroz rojo y 3 más</div>'
            f'<div class="acts"><span style="color:{acc};font-weight:700">Usar el último menú</span><span style="color:{sec}">Hoy no abro</span></div></div>')
    nums = (f'<div class="kick" style="color:{sec}">Lunes 28 de diciembre</div>'
            f'<div class="big" style="color:{t}">86 <span style="color:{mute};font-size:21px">personas</span></div>'
            f'<div class="lead" style="color:{t}">abrieron tu ficha hoy</div>'
            f'<div class="cmp"><span class="pill" style="background:{fill};color:{t}"><span style="color:{acc}">↑</span> 34 %</span>'
            f'<span style="color:{sec}">contra 64 de un lunes normal</span></div>'
            f'<div class="stats">' + ''.join(f'<div><div class="sl" style="color:{sec}">{l}</div><div class="sv" style="color:{t}">{v}</div></div>' for l, v in (('Seguidores', '312'), ('Me gusta', '46'), ('Reseñas', '3'))) + '</div>')
    head = f'<div class="kick" style="color:{sec}">Lunes 28 de diciembre</div>'
    if first:
        nums2 = nums.replace(head, '')
        inner = head + menu + f'<div class="gl" style="color:{t}">Tus números</div>' + nums2
    else:
        inner = nums + menu
    return f'<div class="ph"><div style="height:54px"></div><div class="c">{inner}</div></div>'

CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(2,393px);gap:40px;margin-top:24px}}
.ph{{width:393px;height:852px;border-radius:44px;background:{T['bg']};overflow:hidden}}
.c{{padding:8px 16px 0}}.tt{{font-family:MO;font-size:32px;line-height:39px;margin:8px 0 0}}
.gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}
.g{{border-radius:18px;background:{surf};border:1px solid {line};overflow:hidden}}.g.p{{padding:12px}}
.row{{display:flex;gap:12px;padding:12px}}.tile{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none;font-weight:700}}
.copy{{flex:1;min-width:0}}.hd{{display:flex;gap:8px}}.nm{{flex:1;font-size:17px;line-height:21px;font-weight:700}}.prc{{font-size:15px;line-height:21px;font-weight:700;flex:none}}
.ar{{font-size:13px;line-height:18px;margin-top:2px}}.today{{font-size:15px;line-height:20px;margin-top:4px}}
.dot{{display:inline-block;width:6px;height:6px;border-radius:3px;margin:0 6px 2px 0}}
.facts{{display:flex;justify-content:space-between;font-size:12px;line-height:16px;margin-top:4px}}
.ct{{font-size:21px;line-height:26px}}.det{{font-size:13px;line-height:18px}}.acts{{display:flex;gap:24px;font-size:15px;line-height:20px;margin-top:12px}}
.kick{{font-size:13px;line-height:18px;font-weight:700;height:44px;display:flex;align-items:center;padding-left:12px}}
.big{{font-size:56px;line-height:64px;padding-left:12px}}.lead{{font-size:16px;line-height:21px;padding-left:12px}}
.cmp{{display:flex;gap:8px;align-items:center;padding-left:12px;margin-top:6px;font-size:15px}}.pill{{height:24px;padding:0 8px;border-radius:6px;display:flex;align-items:center;font-size:13px;font-weight:700}}
.stats{{display:flex;justify-content:space-between;padding:0 12px;margin-top:24px}}.sl{{font-size:13px;line-height:18px}}.sv{{font-size:26px;line-height:32px}}
.lab{{margin-top:16px;font-size:15px;line-height:20px;color:#4A4843;width:393px}}.lab b{{display:block;color:#141310;font-size:17px;line-height:22px}}
h2{{margin-top:48px}}
"""
c1 = [(patios(False), '<b>Ahora · Patios</b> El nombre, la colonia, las estrellas y si está abierto. Para saber qué hay hoy hay que abrir cada ficha, una por una.'),
      (patios(True), '<b>Propuesta · lo de hoy en la fila</b> Un renglón con lo que sirve hoy (la frase de «Lo de hoy»). Primero quien ya publicó; luego la carta, quien no ha publicado y quien hoy no abre. Lo mismo en los resultados del Mapa.')]
c2 = [(hoy(False), '<b>Ahora · Hoy sin publicar</b> Los números primero; lo que falta hacer queda abajo.'),
      (hoy(True), '<b>Propuesta · «Tu menú» primero</b> Sin publicar, lo que te hace visible va arriba y los números después, con el mismo número de 56. Publicado, el orden de siempre.')]
grid = lambda cells: '<div class="grid">' + ''.join(f'<div>{p}<div class="lab">{c}</div></div>' for p, c in cells) + '</div>'
html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>¿Qué hay hoy?, a la vista</h1>'
        f'<h2>Comensal · la fila de un lugar</h2>{grid(c1)}<h2>Negocio · Hoy sin publicar</h2>{grid(c2)}'
        '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
page = D.HERE / 'qhh.html'; page.write_text(html)
width = 48*2 + 393*2 + 40 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
