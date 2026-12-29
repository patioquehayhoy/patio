"""Planes · tres formas (29 dic 2026, después de que Parco contó cómo nació Patio). A, con todo el contexto: Pro llega
con la gente y vende alcance. B, desde cero (agente limpio, docs/research/planes-desde-cero-2026-12-29.md): todo
gratis y después herramientas que ahorran trabajo. C, la mezcla: la colonia abre Pro y antes se gana publicando e
invitando. Abajo de cada una, lo que dijo Jev (docs/research/jev-planes-tres-2026-12-29.json). Solo Montreal."""
import re
import subprocess

import planes_tarjetas as pt
import planes_alcance as pa
from planes_tarjetas import T, ic, button

OUT = pt.ROOT / 'docs/design/planes-tres-2026-12-29.png'
WIDTH = 1420
S = T['sec']


def tree(lines, cls=''):
    return f'<div class="tree{cls}">' + ''.join(f'<div class="ln"><i></i><span>{x}</span></div>' for x in lines) + '</div>'


def label(text):
    return f'<div class="gl">{text}</div>'


def rows(items):
    """La caja con filas de la app: recuadro de 44, nombre en seminegrita y el segundo renglón en 13/18."""
    body = ''.join(f'<div class="rw"><span class="bx">{ic(i, 22, T["text"])}</span><span class="rt"><b>{n}</b>'
                   f'<span>{d}</span></span></div>' for i, n, d in items)
    return f'<div class="grp">{body}</div>'


def prog(have, need, note):
    pct = int(round(have / need * 100))
    return f'<div class="prog"><i style="width:{pct}%"></i></div><div class="pn2">{note}</div>'


def phone_a():
    return pa.phone(pa.plan(near='12,480'))


def phone_b():
    inner = ('<div class="title">Publica tu menú en&nbsp;un&nbsp;minuto y&nbsp;mándalo con un&nbsp;solo&nbsp;enlace.</div>'
             + '<div class="card3"><div class="ch3">' + ic('ribbon-outline', 20, T['accent']) + '<b>Fundador</b></div>'
             + '<div class="d3">Publica 3 días por semana este&nbsp;mes.</div>'
             + prog(2, 3, '2 de 3 esta semana') + '</div>'
             + '<div class="card3"><div class="ch3">' + ic('search-outline', 20, T['text']) + '<b>Antojos cerca</b></div>'
             + '<div class="d3"><span class="num">128 personas</span> buscaron chiles en nogada esta&nbsp;semana.</div></div>'
             + label('Lo de pago, cuando tu colonia ya&nbsp;funcione')
             + tree(['Programar la semana', 'Repetir menús', 'Varios puestos', 'Tu historial', 'Tarjeta de visitas'], ' t2'))
    return pa.phone((inner, pa.bar('Todo lo de hoy es&nbsp;gratis.', 'Compartir mi menú', links=False)))


def phone_c():
    inner = (f'<div class="title">{pa.PROMESA}</div>'
             + '<div class="card2" style="margin-top:16px">' + pa.mapa()
             + '<div class="gt"><div class="big"><b>140 de 300</b> <span>personas ya usan Patio cerca de tu&nbsp;negocio</span></div>'
             + prog(140, 300, 'Pro se abre al llegar a 300. Cada cliente que te sigue&nbsp;suma.')
             + tree(['Te ve quien come cerca y&nbsp;no te&nbsp;sigue', 'Programas tu&nbsp;semana', 'Tarjeta de sellos para quien&nbsp;vuelve'])
             + '</div></div>'
             + label('Gánalo antes')
             + rows([('ribbon-outline', 'Fundador', 'Publica 3 días por semana este mes · llevas&nbsp;2'),
                     ('people-outline', 'Invita al negocio de al&nbsp;lado', 'Un mes de Pro para los&nbsp;dos')]))
    return pa.phone((inner, pa.bar('Mientras, todo es&nbsp;gratis.', 'Compartir mi menú', links=False)))


HEADS = [
    ('A · Con todo el contexto', 'Pro llega con la gente', 'Se cobra el alcance cuando tu colonia ya tiene&nbsp;gente.'),
    ('B · Desde cero', 'Herramientas cuando la red&nbsp;funciona', 'Todo gratis; después, herramientas que ahorran&nbsp;trabajo.'),
    ('C · La mezcla', 'Pro se gana antes de&nbsp;venderse', 'La colonia lo abre; antes, se gana publicando e&nbsp;invitando.'),
]
INFO = [
    [('Gratis siempre', 'Tu menú, la imagen para WhatsApp, el aviso a tus seguidores, reseñas y cuánta gente te&nbsp;vio.'),
     ('Cuándo se paga', 'Con 300 personas a 1 km. Antes, Pro no se&nbsp;vende.'),
     ('Pro', 'Te ve quien come cerca y no te sigue, y sabes de dónde llegó. $89 al mes o $890 al año; 3 días por&nbsp;$49.'),
     ('Fundador', 'Los primeros 10, con alta en persona y 6 meses de&nbsp;Pro.')],
    [('Gratis siempre', 'Tu menú, «ya se acabó», enlace y cartel con QR, vistas de&nbsp;la&nbsp;semana y los antojos de&nbsp;cerca.'),
     ('Cuándo se paga', 'Cuando 30 negocios publican 3 días por semana, 8 semanas&nbsp;seguidas.'),
     ('Lo de pago', 'Herramientas: programar la semana, repetir menús, varios puestos, historial y tarjeta de visitas. Sin precio&nbsp;todavía.'),
     ('Fundador', 'Quien publica 3 días por semana su primer mes: lo de pago, gratis 12 meses después del&nbsp;cobro.')],
    [('Gratis siempre', 'Lo de A, más los antojos de&nbsp;cerca.'),
     ('Cuándo se paga', 'Con 300 personas a 1 km. Todos ven la meta y&nbsp;cada cliente&nbsp;suma.'),
     ('Pro', 'Te ve quien come cerca y no te sigue, programas la semana y&nbsp;das sellos. $89 al&nbsp;mes.'),
     ('Se gana', 'Fundador si publicas 3 días por semana tu primer mes: Pro gratis 12 meses después de que se abra. Invitar a un negocio: un mes para los&nbsp;dos.')],
]
# Jev: elige, y de 0 a 4 claro, publicar a diario, invitar y pagar
JEV = [('18 %', '2.9', '2.9', '2.3', '2.2'), ('26 %', '2.5', '2.6', '1.8', '1.8'), ('56 %', '2.6', '2.9', '2.2', '2.1')]


def page():
    heads = ''.join(f'<div class="hd"><span class="k">{k}</span><b>{n}</b><span>{d}</span></div>' for k, n, d in HEADS)
    phones = phone_a() + phone_b() + phone_c()
    info = ''.join('<div class="inf">' + ''.join(f'<div class="ir"><b>{a}</b><span>{b}</span></div>' for a, b in col) + '</div>'
                   for col in INFO)
    jev = ''.join(f'<div class="jv{" win" if i == 2 else ""}"><div class="jl">Jev: lo elige el <b>{e}</b></div>'
                  f'<div class="js"><span>Claro {c}</span><span>Publicar a diario {d}</span><span>Invitar {v}</span><span>Pagar {p}</span></div></div>'
                  for i, (e, c, d, v, p) in enumerate(JEV))
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{pa.CSS}{CSS}</style></head><body>
<h1>Planes · tres formas</h1>
<p class="intro">Desde tu historia: Patio vende saber qué hay y decidir viendo todas las opciones. En las tres, el comensal nunca paga y al negocio se le cobra solo cuando su colonia ya tiene&nbsp;gente.</p>
<div class="g3">{heads}{phones}{info}{jev}</div>
<p class="note">Jev: ocho negocios (fonda, callejón, cocina económica, venta en casa, taquero, tortas, cafetería y restaurante), de 0 a 4, y la elección tres veces con el orden revuelto. C gana en los ocho; A se entiende mejor (2.9 contra&nbsp;2.6).</p>
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.g3{{display:grid;grid-template-columns:repeat(3,393px);gap:24px 72px;margin-top:32px;align-items:end}}
.hd{{display:flex;flex-direction:column;gap:4px;color:#141310}}.hd .k{{font-size:13px;line-height:18px;font-weight:700;color:#7A7770}}
.hd b{{font-size:21px;line-height:26px}}.hd span:last-child{{font-size:15px;line-height:20px;color:#4A4843}}
.inf{{align-self:start;display:flex;flex-direction:column;gap:12px}}
.ir{{display:flex;flex-direction:column;gap:2px;font-size:15px;line-height:20px;color:#4A4843}}.ir b{{color:#141310;font-size:15px}}
.jv{{align-self:start;padding:12px 16px;border-radius:18px;background:#F3F1EC;border:1px solid rgba(0,0,0,.08)}}
.jv.win{{border-color:#F2612F}}.jl{{font-size:17px;line-height:22px;color:#141310}}.jl b{{font-weight:700}}
.jv.win .jl b{{color:#D9531F}}
.js{{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;line-height:18px;color:#4A4843}}
.note{{margin-top:24px;font-size:15px;line-height:20px;color:#4A4843;max-width:1300px}}
.card3{{margin-top:16px;padding:12px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']}}}
.ch3{{display:flex;align-items:center;gap:8px}}.ch3 b{{font-size:17px;line-height:22px;font-weight:700}}
.d3{{margin-top:4px;font-size:15px;line-height:20px;color:{S}}}.d3 .num{{color:{T['text']};font-weight:700}}
.pn2{{margin-top:6px;font-size:13px;line-height:18px;color:{S}}}
.gl{{margin:24px 0 8px 12px;font-size:13px;line-height:18px;font-weight:700;color:{S}}}
.tree.t2{{margin:0 12px}}
.grp{{border-radius:18px;background:{T['surface']};border:1px solid {T['line']}}}
.rw{{display:flex;gap:12px;align-items:center;padding:12px}}
.bx{{width:44px;height:44px;border-radius:11px;background:{T['fill']};display:flex;align-items:center;justify-content:center;flex:none}}
.rt{{display:flex;flex-direction:column}}.rt b{{font-size:17px;line-height:22px;font-weight:700}}
.rt span{{font-size:13px;line-height:18px;color:{S}}}
"""

if __name__ == '__main__':
    html = pt.HERE / 'planes_tres.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 1800
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height)
