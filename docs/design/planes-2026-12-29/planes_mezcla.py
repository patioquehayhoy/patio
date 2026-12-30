"""Planes · la mezcla (29 dic 2026, cuarta ronda). Parco: todo en una imagen, mensual de un lado y anual del otro y
después las variaciones; fuera «3 días»; el texto del cobro va abajo del botón; le gustaron el Fundador que se gana
con su barrita y la fila de invitar al negocio de al lado. Junta A rehecha con el contexto de la app (Pro hace tres
trabajos: que te conozcan, que vuelvan y que sepas), B desde cero (lo gratis se queda gratis, antojos cerca) y C,
la que eligió Jev (la colonia abre Pro y antes se gana). Solo Montreal."""
import re
import subprocess

import planes_tarjetas as pt
import planes_alcance as pa
from planes_tarjetas import T, ic, button

OUT = pt.ROOT / 'docs/design/planes-mezcla-2026-12-29.png'
WIDTH = 1840
S = T['sec']
LINKS = '<div class="lk"><span>Restaurar compras</span><span>Condiciones</span><span>Privacidad</span></div>'


def bar(label, line, links=False):
    """El botón arriba y, abajo de él, lo que se cobra y cuándo; al final, los enlaces de la tienda."""
    return f'<div class="bar">{button(label)}<div class="bl">{line}</div>{LINKS if links else ""}</div>'


def switch(annual):
    """«Mensual» y «Anual» solos: el segmento de la app llega a 1.3× y «Anual · ahorras $178» ya no cabe. Lo que
    ahorras va justo arriba de «Anual», en los dos estados."""
    return ('<div class="svr"><span></span><span>Ahorras $178</span></div><div class="seg">'
            + f'<span class="sg{"" if annual else " on"}">Mensual</span><span class="sg{" on" if annual else ""}">Anual</span></div>')


def tiles(annual):
    pro = ('$890', 'al año · $74 al mes') if annual else ('$89', 'al mes')
    return ('<div class="tiles t2">' + pa.tile('Gratis', '$0', 'siempre') + pa.tile('Pro', *pro, on=True) + '</div>')


def tree(lines):
    return '<div class="tree">' + ''.join(f'<div class="ln"><i></i><span>{x}</span></div>' for x in lines) + '</div>'


def goal(have=140, need=300, note='Cada cliente que te sigue&nbsp;suma.'):
    pct = int(round(have / need * 100))
    return ('<div class="card2" style="margin-top:16px">' + pa.mapa()
            + f'<div class="gt"><div class="big"><b>{have} de {need}</b> <span>personas ya usan Patio cerca de tu&nbsp;negocio</span></div>'
            + f'<div class="prog"><i style="width:{pct}%"></i></div><div class="pn2">{note}</div></div></div>')


def fundador(done=2, need=3, line='Publica 3 días por semana este&nbsp;mes.', note='2 de 3 esta semana'):
    """La tarjeta que le gustó a Parco: el listón, el nombre, la condición y la barrita."""
    pct = int(round(done / need * 100))
    return (f'<div class="card3"><div class="ch3">{ic("ribbon-outline", 20, T["accent"])}<b>Fundador</b></div>'
            f'<div class="d3">{line}</div><div class="prog"><i style="width:{pct}%"></i></div><div class="pn2">{note}</div></div>')


def invita():
    """La fila que le gustó: recuadro de 44, el nombre en seminegrita y el segundo renglón."""
    return (f'<div class="grp"><div class="rw"><span class="bx">{ic("people-outline", 22, T["text"])}</span><span class="rt">'
            '<b>Invita al negocio de al&nbsp;lado</b><span>Un mes de Pro para los&nbsp;dos</span></span></div></div>')


def abierto(annual, near='1,240'):
    cobro = '$890 al año' if annual else '$89 al mes'
    inner = (f'<div class="title">{pa.PROMESA}</div><div style="height:12px"></div>' + switch(annual) + tiles(annual)
             + '<div class="card2">' + pa.mapa()
             + f'<div class="gt"><div class="big"><b>{near} personas</b> <span>comen cerca y todavía no te&nbsp;siguen</span></div>'
             + tree(['Te ven cada día que&nbsp;publicas', 'Sabes cuántos te vieron y de dónde&nbsp;llegaron',
                     'Tarjeta de sellos para quien&nbsp;vuelve']) + '</div></div>'
             + '<div style="height:16px"></div>' + invita())
    return pa.phone((inner, bar('Probar 30 días gratis', f'Gratis hasta el 28 de enero; luego {cobro}. Cancela cuando&nbsp;quieras.', True)))


def antes():
    inner = ('<div class="title">Pro se abre aquí cuando 300&nbsp;personas cerca usen&nbsp;Patio.</div>'
             + goal(note='Pro se abre al llegar a 300. Cada cliente que te sigue&nbsp;suma.')
             + '<div class="gl">Gánalo antes</div>' + fundador() + '<div style="height:8px"></div>' + invita())
    return pa.phone((inner, bar('Compartir mi menú', 'Mientras, todo es&nbsp;gratis.')))


def ganado():
    inner = ('<div class="title">Ya eres Fundador.</div>'
             + '<div class="sub">Cuando Pro se abra en tu colonia, lo tienes 12&nbsp;meses sin&nbsp;pagar.</div>'
             + '<div style="height:4px"></div>'
             + fundador(3, 3, 'Publicaste 3 días por semana todo&nbsp;enero.', '4 de 4 semanas · tu sello ya sale en tu&nbsp;ficha')
             + goal(212, 300)
             + '<div style="height:16px"></div>' + invita())
    return pa.phone((inner, bar('Compartir mi menú', 'Mientras, todo es&nbsp;gratis.')))


CAPS = [
    ('Mensual', 'Pro ya está abierto en tu colonia. Un toque cambia a&nbsp;anual.'),
    ('Anual · así abre la pantalla', 'El total del año va más grande y al lado, cuánto sale al mes. Aquí, con un número&nbsp;largo.'),
    ('Antes de que se abra', 'Se ve cuánta gente falta y cómo ganarte Pro sin&nbsp;pagar.'),
    ('Fundador ganado', 'La barrita llena, tu sello en la ficha y la meta de tu&nbsp;colonia.'),
]
QUEDA = [
    ('Gratis siempre', 'Tu ficha, tu menú del día con foto, la hoja para WhatsApp, el aviso a tus seguidores, reseñas, las listas de tu colonia donde sales, cuánta gente te vio y qué se antoja&nbsp;cerca.'),
    ('Pro · $89 al mes o $890 al año', 'Que te conozcan: tu menú y tus promociones llegan a quien come cerca y no te sigue. Que sepas: de dónde llegaron. Que vuelvan: tarjeta de sellos. 30 días&nbsp;gratis.'),
    ('Se gana sin pagar', 'Fundador: publica 3 días por semana tu primer mes y Pro es tuyo 12 meses desde que se abra. Invitar a un negocio: un mes para los dos; si Pro aún no se abre, se&nbsp;guarda.'),
    ('Cuándo se abre', 'En cada colonia, con 300 personas a 1 km. Antes nadie paga. El comensal y el creador nunca&nbsp;pagan.'),
]
FUENTE = [
    ('A · con el contexto de la app', 'Pro hace tres trabajos: que te conozcan, que sepas y que vuelvan. Las listas de tu colonia te dan a conocer sin pagar&nbsp;influencers.'),
    ('B · desde cero', 'Lo que hoy es gratis se queda gratis. «Antojos cerca»: cuánta gente cerca buscó lo que&nbsp;cocinas.'),
    ('Jev', 'Eligió C, la colonia que abre Pro, con el 56 %. Pagarían por llegar a gente nueva (71 %) y prefieren que Pro llegue cuando ya hay gente&nbsp;(84 %).'),
    ('Tú', 'El Fundador con su barrita, invitar al negocio de al lado, mensual y anual lado a lado, sin «3 días» y el cobro abajo del&nbsp;botón.'),
]


def block(title, items):
    cells = ''.join(f'<div class="qc"><b>{a}</b><span>{b}</span></div>' for a, b in items)
    return f'<h2>{title}</h2><div class="q4">{cells}</div>'


def page():
    caps = ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in CAPS)
    phones = abierto(False) + abierto(True, near='12,480') + antes() + ganado()
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{pa.CSS}{CSS}</style></head><body>
<h1>Planes · la mezcla</h1>
<p class="intro">Gratis todo lo que hace crecer la red. Pro se paga o se gana, y se abre en cada colonia cuando ya hay&nbsp;gente.</p>
<div class="grp4"><div class="span2">Pro abierto: mensual y anual</div><div class="span2">Variaciones</div></div>
<div class="g4">{caps}{phones}</div>
{block('Cómo queda', QUEDA)}
{block('De dónde sale', FUENTE)}
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.grp4{{display:grid;grid-template-columns:repeat(2,826px);gap:0 40px;margin-top:32px}}
.span2{{padding-bottom:8px;border-bottom:1px solid rgba(0,0,0,.16);font-size:15px;line-height:20px;font-weight:700;color:#141310}}
.g4{{display:grid;grid-template-columns:repeat(4,393px);gap:16px 40px;margin-top:16px;align-items:start}}.g4 .cap{{min-height:66px;align-self:start}}
.tiles.t2{{grid-template-columns:repeat(2,1fr)}}
.svr{{display:grid;grid-template-columns:1fr 1fr;margin-bottom:4px}}.svr span{{text-align:center;font-size:13px;line-height:18px;font-weight:700;color:{T['accent']}}}
.map{{height:80px}}
.bar{{padding:12px 16px 30px}}.bar .btn{{margin-top:0}}.bar .bl{{margin-top:8px}}
.sub{{margin-top:8px;font-size:17px;line-height:22px;color:{S}}}
.card3{{margin-top:16px;padding:12px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']}}}
.ch3{{display:flex;align-items:center;gap:8px}}.ch3 b{{font-size:17px;line-height:22px;font-weight:700}}
.d3{{margin-top:4px;font-size:15px;line-height:20px;color:{S}}}
.pn2{{margin-top:6px;font-size:13px;line-height:18px;color:{S}}}
.gl{{margin:24px 0 8px 12px;font-size:13px;line-height:18px;font-weight:700;color:{S}}}
.grp{{border-radius:18px;background:{T['surface']};border:1px solid {T['line']}}}
.rw{{display:flex;gap:12px;align-items:center;padding:12px}}
.bx{{width:44px;height:44px;border-radius:11px;background:{T['fill']};display:flex;align-items:center;justify-content:center;flex:none}}
.rt{{display:flex;flex-direction:column}}.rt b{{font-size:17px;line-height:22px;font-weight:700}}
.rt span{{font-size:13px;line-height:18px;color:{S}}}
.q4{{display:grid;grid-template-columns:repeat(4,393px);gap:0 40px;margin-top:12px}}
.qc{{display:flex;flex-direction:column;gap:4px;font-size:15px;line-height:20px;color:#4A4843}}.qc b{{color:#141310;font-size:17px;line-height:22px}}
"""

if __name__ == '__main__':
    html = pt.HERE / 'planes_mezcla.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 1800
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height)
