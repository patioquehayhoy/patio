"""Planes · la mezcla (29 dic 2026, sexta ronda, después de auditarla). Parco: todo en una imagen, mensual de un lado
y anual del otro y después las variaciones; fuera «3 días»; el cobro abajo del botón; el Fundador que se gana con su
barrita y la fila de invitar al negocio de al lado. Auditoría (docs/research/jev-mezcla-2026-12-29.json y
docs/research/cdf-planes-2026-12-29.md): el ahorro va dentro del recuadro de Pro (Jev, 55 %); Pro hace una sola cosa,
que te conozca quien usa Patio cerca (CDF: Jobs, enfoque); fuera los sellos, que no existen (CDF: Musk, quitar la
parte); se dice solo lo que se cuenta («usan Patio», no «comen»); una sola regla para abrir: 300 personas que usan
Patio a 1 km de tu negocio; el Fundador dice cuánto dura (3 días por semana, 4 semanas). Sexta ronda: abajo del botón,
la fecha del aviso antes del cobro (Jev, docs/research/jev-aviso-2026-12-29.json: 74 %, y le creen 2.26 contra 1.81; la
LFPC 76 Bis pide avisar 5 días antes); la barrita del Fundador mide las 4 semanas en las dos pantallas; cada precio y cada
límite dice de dónde sale. Solo Montreal."""
import re
import subprocess

import planes_tarjetas as pt
import planes_alcance as pa
from planes_tarjetas import T, ic, button

OUT = pt.ROOT / 'docs/design/planes-mezcla-2026-12-29.png'
WIDTH = 2222
S = T['sec']
LINKS = '<div class="lk"><span>Restaurar compras</span><span>Condiciones</span><span>Privacidad</span></div>'


def bar(label, line, links=False):
    """El botón arriba y, abajo de él, lo que se cobra y cuándo; al final, los enlaces de la tienda."""
    return f'<div class="bar">{button(label)}<div class="bl">{line}</div>{LINKS if links else ""}</div>'


def switch(annual):
    """«Mensual» y «Anual» solos: el segmento de la app llega a 1.3× y «Anual · ahorras $178» ya no cabe."""
    return ('<div class="seg">'
            + f'<span class="sg{"" if annual else " on"}">Mensual</span><span class="sg{" on" if annual else ""}">Anual</span></div>')


def tiles(annual, pick='pro'):
    """El ahorro, dentro del recuadro de Pro y abajo del total (Jev: 55 %; arriba del interruptor, 17 %). El total
    del año es lo más grande, como pide Apple; el renglón de abajo se reserva para que nada brinque al cambiar."""
    pro = ('$890', 'al año · $74 al mes<br>ahorras $178') if annual else ('$89', 'al mes')
    return ('<div class="tiles t2">' + pa.tile('Gratis', '$0', 'siempre', pick == 'free') + pa.tile('Pro', *pro, on=pick == 'pro')
            + '</div>')


def tree(lines):
    return '<div class="tree">' + ''.join(f'<div class="ln"><i></i><span>{x}</span></div>' for x in lines) + '</div>'


def goal(have=140, need=300, note='Cada cliente que se une&nbsp;suma.'):
    pct = int(round(have / need * 100))
    return ('<div class="card2" style="margin-top:16px">' + pa.mapa()
            + f'<div class="gt"><div class="big"><b>{have} de {need}</b> <span>personas ya usan Patio cerca de tu&nbsp;negocio</span></div>'
            + f'<div class="prog"><i style="width:{pct}%"></i></div><div class="pn2">{note}</div></div></div>')


def fundador(weeks=1 + 2 / 3, line='Publica 3 días por semana durante 4&nbsp;semanas.', note='Semana 2 de 4 · llevas 2 de 3&nbsp;días'):
    """La tarjeta que le gustó a Parco: el listón, el nombre, la condición y la barrita, que mide las 4 semanas."""
    pct = int(round(weeks / 4 * 100))
    return (f'<div class="card3"><div class="ch3">{ic("ribbon-outline", 20, T["accent"])}<b>Fundador</b></div>'
            f'<div class="d3">{line}</div><div class="prog"><i style="width:{pct}%"></i></div><div class="pn2">{note}</div></div>')


def invita():
    """La fila que le gustó: recuadro de 44, el nombre en seminegrita y el segundo renglón."""
    return (f'<div class="grp"><div class="rw"><span class="bx">{ic("people-outline", 22, T["text"])}</span><span class="rt">'
            '<b>Invita al negocio de al&nbsp;lado</b><span>Un mes de Pro para los&nbsp;dos</span></span></div></div>')


PRO = ['Tu menú y tus promociones les&nbsp;llegan', 'Sabes cuántos llegaron y de&nbsp;dónde', '30 lecturas con foto al&nbsp;día']
GRATIS = ['Tu ficha y tu menú del&nbsp;día', 'La hoja de tu menú para&nbsp;WhatsApp', 'Avisas a tus seguidores al&nbsp;publicar',
          'Reseñas y las listas donde&nbsp;sales', 'Cuánta gente te vio y qué se antoja&nbsp;cerca']


def abierto(annual, near='1,240'):
    cobro = '$890 al año' if annual else '$89 al mes'
    inner = (f'<div class="title">{pa.PROMESA}</div><div style="height:16px"></div>' + switch(annual) + tiles(annual)
             + '<div class="card2">' + pa.mapa()
             + f'<div class="gt"><div class="big"><b>{near} personas</b> <span>usan Patio cerca y todavía no te&nbsp;siguen</span></div>'
             + tree(PRO) + '</div></div>'
             + '<div style="height:16px"></div>' + invita())
    return pa.phone((inner, bar('Probar 30 días gratis', f'Gratis hasta el 28 de enero. El 23 te avisamos, antes de cobrar {cobro.replace(' ', '&nbsp;')}. Cancela cuando&nbsp;quieras.', True)))


def gratis():
    inner = (f'<div class="title">{pa.PROMESA}</div><div style="height:16px"></div>' + switch(True) + tiles(True, 'free')
             + '<div class="card3">' + tree(GRATIS) + '</div>'
             + '<div style="height:16px"></div>' + invita())
    return pa.phone((inner, bar('Seguir con Gratis', 'Sin cobro, siempre. Pasas a Pro cuando&nbsp;quieras.', True)))


def antes():
    inner = ('<div class="title">Pro se abre aquí cuando 300&nbsp;personas cerca usen&nbsp;Patio.</div>'
             + goal(note='Pro se abre al llegar a 300. Cada cliente que se une&nbsp;suma.')
             + '<div class="gl">Gánalo antes</div>' + fundador() + '<div style="height:8px"></div>' + invita())
    return pa.phone((inner, bar('Compartir mi menú', 'Mientras, todo es&nbsp;gratis.')))


def ganado():
    inner = ('<div class="title">Ya eres Fundador.</div>'
             + '<div class="sub">Cuando Pro se abra aquí, lo tienes 12&nbsp;meses sin&nbsp;pagar.</div>'
             + '<div style="height:4px"></div>'
             + fundador(4, 'Publicaste 3 días por semana, 4&nbsp;semanas.', '4 de 4 semanas · tu sello ya sale en tu&nbsp;ficha')
             + goal(212, 300)
             + '<div style="height:16px"></div>' + invita())
    return pa.phone((inner, bar('Compartir mi menú', 'Mientras, todo es&nbsp;gratis.')))


CAPS = [
    ('Mensual', 'Pro ya está abierto para tu negocio. Abajo del botón, cuándo te avisamos y cuándo se&nbsp;cobra.'),
    ('Anual · así abre la pantalla', 'El total del año va más grande; abajo, cuánto sale al mes y cuánto ahorras. Con un número&nbsp;largo.'),
    ('Gratis elegido', 'Se ve todo lo que incluye, sin cobro y para&nbsp;siempre.'),
    ('Antes de que se abra', 'Se ve cuánta gente falta y cómo ganarte Pro sin&nbsp;pagar.'),
    ('Fundador ganado', 'La barrita llena, tu sello en la ficha y la meta a la&nbsp;vista.'),
]
QUEDA = [
    ('Gratis siempre', 'Tu ficha, tu menú del día con foto, la hoja para WhatsApp, el aviso a tus seguidores, reseñas, las listas donde sales, cuánta gente te vio y qué se antoja&nbsp;cerca.'),
    ('Pro · $89 al mes o $890 al año', 'Que te conozcan: tu menú y tus promociones llegan a quien usa Patio cerca y no te sigue, y sabes cuántos llegaron y de dónde. Además, 30 lecturas con foto al día. 30 días gratis, y te avisamos 5 días antes de&nbsp;cobrar.'),
    ('Se gana sin pagar', 'Solo antes de que se abra. Fundador: 3 días por semana durante 4 semanas y Pro es tuyo 12 meses desde que se abra. Invitar a un negocio que publique en 3 días distintos: un&nbsp;mes para los dos; si aún no se abre, se&nbsp;guarda.'),
    ('Cuándo se abre', 'Para cada negocio, cuando 300 personas usan Patio a 1 km (activas en los últimos 30 días). La cuenta: si va 1 de cada&nbsp;100, son 3 clientes más al mes y con lo que dejan se paga Pro (supuesto; se ajusta con los Fundadores). Ya abierto, no se cierra. El comensal y el creador nunca&nbsp;pagan.'),
    ('Lo que cambia de lo decidido', 'Fundador: eran los primeros 10, por invitación, con 6 meses (Jev: 16 % contra 49 %). Pro baja de $99 a $89: a la fonda le parece bien de $57 a $111 (Jev). El platillo destacado y el día y hora pasan a&nbsp;Gratis.'),
]
FUENTE = [
    ('A · con el contexto de la app', 'Pro para que te conozcan, y las listas de tu colonia donde sales, para darte a conocer sin pagar&nbsp;influencers.'),
    ('B · desde cero', 'Lo que hoy es gratis se queda gratis. «Antojos cerca»: cuánta gente cerca buscó lo que&nbsp;cocinas.'),
    ('Jev', 'La mezcla gana: 52 %, contra 33 % de C y 16 % de A, y se entiende casi como A (2.8 contra 2.9). El ahorro en el recuadro, 55 %. Fundador de 12 meses, 49 %. El aviso con fecha, 74 %, y le creen más (2.3 contra&nbsp;1.8).'),
    ('CDF', 'Pro se enfoca en que te conozcan (Jobs: «Focusing is about saying no»). Fuera lo que no existe, como los sellos (Musk: «delete the part»). Solo lo que se&nbsp;cuenta.'),
    ('Tú', 'El Fundador con su barrita, invitar al de al lado, mensual y anual lado a lado, sin «3 días», el cobro abajo del botón y el ahorro junto al&nbsp;precio.'),
]


def block(title, items):
    cells = ''.join(f'<div class="qc"><b>{a}</b><span>{b}</span></div>' for a, b in items)
    return f'<h2>{title}</h2><div class="q5">{cells}</div>'


def page():
    caps = ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in CAPS)
    phones = abierto(False) + abierto(True, near='12,480') + gratis() + antes() + ganado()
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{pa.CSS}{CSS}</style></head><body>
<h1>Planes · la mezcla</h1>
<p class="intro">Gratis todo lo que hace crecer la red. Pro es para que te conozca quien usa Patio cerca; se paga o se gana, y se abre cuando ya hay&nbsp;gente.</p>
<div class="grp5"><div class="span">Pro abierto: mensual y anual</div><div class="span">Variaciones</div></div>
<div class="g5">{caps}{phones}</div>
{block('Cómo queda', QUEDA)}
{block('De dónde sale', FUENTE)}
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.grp5{{display:grid;grid-template-columns:826px 1259px;gap:0 40px;margin-top:32px}}
.span{{padding-bottom:8px;border-bottom:1px solid rgba(0,0,0,.16);font-size:15px;line-height:20px;font-weight:700;color:#141310}}
.g5{{display:grid;grid-template-columns:repeat(5,393px);gap:16px 40px;margin-top:16px;align-items:start}}.g5 .cap{{min-height:66px;align-self:start}}
.tiles.t2{{grid-template-columns:repeat(2,1fr)}}
.tiles.t2 .ts{{min-height:36px}}
.map{{height:80px}}
.bar{{padding:12px 16px 30px}}.bar .btn{{margin-top:0}}.bar .bl{{margin-top:8px}}
.sub{{margin-top:8px;font-size:17px;line-height:22px;color:{S}}}
.card3{{margin-top:16px;padding:12px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']}}}
.card3>.tree{{margin-top:0}}
.ch3{{display:flex;align-items:center;gap:8px}}.ch3 b{{font-size:17px;line-height:22px;font-weight:700}}
.d3{{margin-top:4px;font-size:15px;line-height:20px;color:{S}}}
.pn2{{margin-top:6px;font-size:13px;line-height:18px;color:{S}}}
.gl{{margin:24px 0 8px 12px;font-size:13px;line-height:18px;font-weight:700;color:{S}}}
.grp{{border-radius:18px;background:{T['surface']};border:1px solid {T['line']}}}
.rw{{display:flex;gap:12px;align-items:center;padding:12px}}
.bx{{width:44px;height:44px;border-radius:11px;background:{T['fill']};display:flex;align-items:center;justify-content:center;flex:none}}
.rt{{display:flex;flex-direction:column}}.rt b{{font-size:17px;line-height:22px;font-weight:700}}
.rt span{{font-size:13px;line-height:18px;color:{S}}}
.q5{{display:grid;grid-template-columns:repeat(5,393px);gap:0 40px;margin-top:12px}}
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
