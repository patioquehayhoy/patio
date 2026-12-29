"""Planes, segunda ronda (29 dic 2026): solo Montreal, de la C (filas, «antes de elegir», la tira), interruptor
Mensual/Anual con el anual de entrada, el total del año como número grande (Apple y Google), barra fija con el
botón (Krea, ChatGPT), línea de tiempo del cobro (Blinkist) y la oferta de temporada. Base:
docs/research/precios-movil-2026-12-29/ANALISIS.md. Usa las piezas de planes_tarjetas.py."""
import re
import subprocess

import planes_tarjetas as pt
from planes_tarjetas import T, ic, badge, button, strip, founders, legal

OUT = pt.ROOT / 'docs/design/planes-movil-2026-12-29.png'
WIDTH = 1788
S = T['sec']


def switch(annual=True):
    m = '<span class="sg{}">Mensual</span>'.format('' if annual else ' on')
    a = '<span class="sg{}">Anual <em>ahorras $178</em></span>'.format(' on' if annual else '')
    return f'<div class="seg">{m}{a}</div>'


def row(name, detail, price, sub='', on=False, badge_html=''):
    color = T['accent'] if on else T['text']
    check = ic('checkmark', 20, T['accent']) if on else ''
    sub_html = f'<div class="ps">{sub}</div>' if sub else ''
    return (f'<div class="opt{" lit" if on else ""}"><div class="ob"><div class="on1"><span style="color:{color}">{name}</span>{badge_html}'
            f'</div><div class="od">{detail}</div></div><div class="pc"><div class="op" style="color:{color}">{price}</div>{sub_html}</div>'
            f'<div class="ock">{check}</div></div>')


def rows(annual=True, pick='pro'):
    pro_price, pro_sub = ('$890 al año', 'unos $74 al mes') if annual else ('$89 al mes', '')
    return ('<div class="box">'
            + row('Gratis', '1 promoción al mes, a quien te sigue', '$0', on=pick == 'free')
            + row('Pro', '8 al mes, también a quien come cerca', pro_price, pro_sub, pick == 'pro', badge('Recomendado'))
            + row('3 promociones', 'Sin mensualidad, cuando las necesites', '$49', 'una vez', pick == 'pack') + '</div>')


def reach(follow, near):
    return (f'<div class="two"><span style="color:{S}">Con Pro, tu promoción llega a</span> {follow}&nbsp;personas que te siguen'
            f' <span style="color:{S}">y a</span> {near}&nbsp;que comen cerca.</div>')


def timeline(items):
    dots = ''.join(f'<div class="tm"><div class="td"><i></i></div><div><b>{a}</b><span>{b}</span></div></div>' for a, b in items)
    return f'<div class="glabel">Cómo se cobra</div><div class="box pad tml">{dots}</div>'


def before():
    return ('<div class="glabel">Antes de elegir</div><div class="box pad">'
            + f'<div class="tl">{ic("shield-checkmark-outline", 20, S)}<span>Si cancelas, tu menú, tus seguidores y tus reseñas se&nbsp;quedan.</span></div>'
            + f'<div class="tl">{ic("checkmark-circle-outline", 20, S)}<span>Si mandas una promoción al mes, con Gratis te&nbsp;alcanza.</span></div>'
            + '</div>')


def bar(line, label):
    return f'<div class="bar"><div class="bl">{line}</div>{button(label)}</div>'


def season():
    return ('<div class="ssn"><div><b>Año Nuevo</b><span>Tu primer año de Pro a $690, hasta el 6 de&nbsp;enero.</span></div>'
            '<span class="sw">$890</span></div>')


TL_YEAR = [('Hoy', 'Empiezas gratis, con todo Pro.'), ('23 de enero', 'Te avisamos que viene el cobro.'),
           ('28 de enero', 'Primer cobro: $890 por el año.')]
TL_MONTH = [('Hoy', 'Empiezas gratis, con todo Pro.'), ('23 de enero', 'Te avisamos que viene el cobro.'),
            ('28 de enero', 'Primer cobro: $89; luego, cada mes.')]
TL_SEASON = [('Hoy', 'Pagas $690 por tu primer año.'), ('24 de diciembre', 'Te avisamos que se renueva.'),
             ('29 de diciembre', 'Se renueva a $890 por el año.')]


def opcion_1(annual=True, name='Fonda Poblana', follow='312', near='1,240', seasonal=False):
    """Filas: la tira, a cuántos llega, el interruptor (solo cambia la fila de Pro), tres filas, la línea de tiempo y
    «antes de elegir». El botón vive en la barra fija y dice lo elegido."""
    body = ('<div class="title">Elige tu plan</div>' + (season() if seasonal else '')
            + strip(name, 'Hoy el café va gratis con la comida') + reach(follow, near)
            + '<div style="height:16px"></div>' + switch(annual) + '<div style="height:8px"></div>' + rows(annual)
            + timeline(TL_SEASON if seasonal else (TL_YEAR if annual else TL_MONTH)) + before() + founders() + legal()
            + '<div style="height:120px"></div>')
    if seasonal:
        line = 'Pro · <s>$890</s> $690 el primer año'
        label = 'Empezar por $690'
    else:
        line = 'Pro · $890 al año · hoy no pagas nada' if annual else 'Pro · $89 al mes · hoy no pagas nada'
        label = 'Probar 30 días gratis'
    return body, bar(line, label)


def tile(name, price, sub, on=False):
    return (f'<div class="tile{" on" if on else ""}"><b>{name}</b><span class="tp">{price}</span><span class="ts">{sub}</span></div>')


def opcion_2(annual=True):
    """Mosaicos (Higgsfield): los tres planes en una fila; abajo, solo el elegido, con tu anuncio como llegaría con
    ese plan. La tira deja de ser adorno: es la diferencia entre planes."""
    pro = ('$890', 'al año') if annual else ('$89', 'al mes')
    body = ('<div class="title">Elige tu plan</div><div style="height:16px"></div>' + switch(annual)
            + '<div class="tiles">' + tile('Gratis', '$0', 'siempre') + tile('Pro', *pro, on=True) + tile('3 promos', '$49', 'una vez')
            + '</div><div class="card" style="border-color:' + T['accent'] + '"><div class="ch"><span class="pn">Pro</span>'
            + badge('Recomendado') + '</div><div class="tag">Para que vuelvan y te conozca la&nbsp;colonia.</div>'
            + ('<div class="pr"><span class="price">$890</span><span class="unit">al año · unos $74 al mes</span></div>' if annual else
               '<div class="pr"><span class="price">$89</span><span class="unit">al mes</span></div>')
            + strip('Fonda Poblana', 'Hoy el café va gratis con la comida')
            + f'<div class="rch"><div><b>312</b><span>te siguen</span></div><div><b>1,240</b><span>comen cerca</span></div>'
              f'<div><b>8</b><span>al mes</span></div></div>'
            + '<div class="lead">Todo lo de Gratis, más:</div><div class="bfs">'
            + ''.join(f'<div class="bf">{ic("checkmark", 20, T["accent"])}<span>{x}</span></div>' for x in
                      ('Un platillo recomendado en tu ficha', '10 lecturas con foto al día'))
            + '</div></div>' + timeline(TL_YEAR if annual else TL_MONTH) + before() + legal() + '<div style="height:120px"></div>')
    return body, bar('Pro · $890 al año · hoy no pagas nada' if annual else 'Pro · $89 al mes · hoy no pagas nada',
                     'Probar 30 días gratis')


def phone(parts, offset=0):
    body, fixed = parts
    html = pt.phone(body, offset)
    return html[:-len('</div>')] + fixed + '</div>'


CAPS1 = [
    ('1 · Filas, en anual', 'Llega en anual, el de en medio ya elegido. Lo grande es el total, $890; los $74 al mes van chicos, como piden Apple y Google. El botón vive abajo y no se pierde al bajar.'),
    ('1 · Filas, en mensual', 'Un toque en «Mensual» y solo cambia la fila de Pro y la barra. Las otras dos filas se quedan quietas.'),
    ('2 · Mosaicos, como Higgsfield', 'Los tres planes en una fila y, abajo, el elegido con tu anuncio y a cuántos llega. Al tocar otro mosaico, cambia la tarjeta.'),
    ('1 · En temporada, con nombre largo', 'La oferta va arriba, con fecha y sin reloj, y el tachado es el precio que sí se cobra. En App Store es la oferta de introducción: ocupa el lugar de los 30 días gratis.'),
]
CAPS2 = [
    ('Al bajar', '«Cómo se cobra»: hoy, el aviso 5 días antes y el cobro con su fecha y monto. Ninguna página web de las 20 lo pone; Blinkist sí, dentro de su app.'),
    ('Al bajar', 'La misma línea de tiempo dice $89 y «luego, cada mes». Después, «antes de elegir».'),
    ('Al bajar', 'Lo demás que trae Pro, la línea de tiempo y «antes de elegir».'),
    ('Al bajar', 'La línea de tiempo dice cuándo se renueva y a cuánto.'),
]


def page():
    a1, a2, b, c = opcion_1(), opcion_1(False), opcion_2(), opcion_1(name='Cocina Económica Doña Mary de San Pedro de los Pinos',
                                                                      follow='12,480', near='3,215', seasonal=True)
    cap = lambda caps: ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in caps)
    off = 560
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{CSS}</style></head><body>
<h1>Plan · segunda ronda</h1>
<p class="intro">Solo Montreal. De la C se quedan las filas, «antes de elegir» y la tira con tu anuncio. Se suman el interruptor Mensual/Anual, con el anual de entrada; la barra fija con el botón; cómo se cobra, con fechas, y la oferta de temporada. Los precios son los mismos que en la ronda anterior.</p>
<div class="grid">{cap(CAPS1)}{phone(a1)}{phone(a2)}{phone(b)}{phone(c)}</div>
<div class="grid" style="margin-top:40px">{cap(CAPS2)}{phone(a1, off)}{phone(a2, off)}{phone(b, 600)}{phone(c, off + 60)}</div>
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.seg{{height:32px;border-radius:8px;background:{T['fill']};display:flex;padding:2px;gap:2px}}
.sg{{flex:1;border-radius:7px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;line-height:20px;color:{T['text']}}}
.sg.on{{background:#636366}}.sg em{{font-style:normal;font-size:13px;line-height:18px;color:{T['accent']};font-weight:700}}
.sg.on em{{color:#FFB59E}}
.pc{{text-align:right}}.ps{{font-size:13px;line-height:18px;color:{S};white-space:nowrap}}
.tml{{padding:4px 12px}}.tm{{display:flex;gap:12px;padding:8px 0;font-size:15px;line-height:20px}}
.tm b{{display:block;font-weight:700}}.tm span{{color:{S}}}
.td{{width:20px;display:flex;justify-content:center;padding-top:6px}}.td i{{width:8px;height:8px;border-radius:4px;background:{T['accent']}}}
.tm+.tm .td i{{background:{T['mute']}}}
.bar{{position:absolute;left:0;right:0;bottom:0;padding:8px 16px 34px;background:rgba(10,11,13,.86);backdrop-filter:blur(16px);
border-top:0.5px solid {T['line']}}}.bar .btn{{margin-top:8px}}
.bl{{font-size:13px;line-height:18px;color:{S};text-align:center}}.bl s{{color:{T['mute']}}}
.ssn{{margin-top:16px;padding:12px;border-radius:18px;background:{T['soft']};display:flex;gap:12px;align-items:center}}
.ssn div{{flex:1}}.ssn b{{display:block;font-size:15px;line-height:20px;font-weight:700;color:{T['accent']}}}
.ssn span{{font-size:15px;line-height:20px}}.ssn .sw{{font-size:15px;line-height:20px;color:{T['mute']};text-decoration:line-through}}
.tiles{{margin-top:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.tile{{padding:12px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']};display:flex;flex-direction:column}}
.tile.on{{border-color:{T['accent']}}}.tile b{{font-size:15px;line-height:20px;font-weight:700}}.tile.on b{{color:{T['accent']}}}
.tp{{margin-top:8px;font-size:21px;line-height:26px}}.ts{{font-size:13px;line-height:18px;color:{S}}}
.card .strip{{background:{T['bg']}}}
.rch{{margin-top:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.rch div{{padding:8px 12px;border-radius:12px;background:{T['fill']}}}.rch b{{display:block;font-size:21px;line-height:26px;font-weight:400}}
.rch span{{font-size:13px;line-height:18px;color:{S}}}
"""

if __name__ == '__main__':
    html = pt.HERE / 'planes_movil.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 2200
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height)
