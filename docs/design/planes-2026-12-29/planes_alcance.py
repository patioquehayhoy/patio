"""Plan · lo que vende Pro (29 dic 2026, tercera ronda). Contestaron las tres preguntas Jev
(docs/research/jev-pro-valor-2026-12-29.json) y un agente sin nuestro contexto: Pro vende llegar a quien come cerca y
todavía no te sigue; se abre en una colonia solo cuando ya hay gente; la promesa es la más clara para Jev. Mosaicos
como Higgsfield, solo Montreal, sin bajar: promesa, interruptor, planes, lo que te llevas y la barra con el cobro."""
import re
import subprocess

import planes_tarjetas as pt
from planes_tarjetas import T, ic, button

OUT = pt.ROOT / 'docs/design/planes-alcance-2026-12-29.png'
WIDTH = 1788
S = T['sec']
P = f'file://{pt.P_ICON}'
PROMESA = 'Llega a quien come cerca y&nbsp;todavía no te&nbsp;conoce.'


def switch(annual=True):
    return ('<div class="seg">' + f'<span class="sg{"" if annual else " on"}">Mensual</span>'
            + f'<span class="sg{" on" if annual else ""}">Anual · ahorras $178</span></div>')


def tile(name, price, sub, on=False):
    return f'<div class="tile{" on" if on else ""}"><b>{name}</b><span class="tp">{price}</span><span class="ts">{sub}</span></div>'


def tiles(pick, annual=True):
    pro = ('$890', 'al año') if annual else ('$89', 'al mes')
    return ('<div class="tiles">' + tile('Gratis', '$0', 'siempre', pick == 'free') + tile('Pro', *pro, on=pick == 'pro')
            + tile('3 días', '$49', 'una vez', pick == 'days') + '</div>')


def mapa(note='1 km a la redonda'):
    return (f'<div class="map"><div class="ring"></div><img class="pin" src="{P}"><span class="km">{note}</span></div>')


def gets(big, small, lines):
    rows = ''.join(f'<div class="ln"><i></i><span>{x}</span></div>' for x in lines)
    return f'<div class="gt"><div class="big"><b>{big}</b> <span>{small}</span></div><div class="tree">{rows}</div></div>'


def bar(line, label, links=True):
    foot = '<div class="lk"><span>Restaurar compras</span><span>Condiciones</span><span>Privacidad</span></div>' if links else ''
    return f'<div class="bar"><div class="bl">{line}</div>{button(label)}{foot}</div>'


def plan(pick='pro', annual=True, near='1,240'):
    if pick == 'pro':
        body = gets(f'{near} personas', 'comen cerca y todavía no te siguen',
                    ['Ven tu menú cada día que publicas', 'Les llegan tus promociones', 'Sabes cuántos te vieron y de dónde&nbsp;llegaron'])
        cobro = '$890 al año' if annual else '$89 al mes'
        fixed = bar(f'Gratis hasta el 28 de enero; luego {cobro}. Cancela cuando&nbsp;quieras.', 'Probar 30 días gratis')
    else:
        body = gets(f'{near} personas', 'comen cerca y todavía no te siguen',
                    ['Ven tu menú y tu promoción los 3 días que&nbsp;elijas', 'Sin mensualidad'])
        fixed = bar('$49, una vez. Los usas cuando quieras.', 'Comprar 3 días')
    inner = (f'<div class="title">{PROMESA}</div><div style="height:16px"></div>' + switch(annual) + tiles(pick, annual)
             + '<div class="card2">' + mapa() + body + '</div>')
    return inner, fixed


def pronto(have='140', need='300'):
    """Antes de que haya gente: Pro no se vende en una colonia vacía. Se ve cuánto falta y la acción es traer a tus
    clientes, el bucle del arranque en frío."""
    pct = int(round(int(have) / int(need) * 100))
    inner = (f'<div class="title">Pro se abre aquí cuando {need}&nbsp;personas cerca usen&nbsp;Patio.</div>'
             + '<div class="card2" style="margin-top:16px">' + mapa()
             + f'<div class="gt"><div class="big"><b>{have} de {need}</b> <span>personas ya usan Patio cerca de tu negocio</span></div>'
             + f'<div class="prog"><i style="width:{pct}%"></i></div></div></div>'
             + '<div class="tree solo"><div class="ln"><i></i><span>Mientras, todo es&nbsp;gratis</span></div>'
             + '<div class="ln"><i></i><span>Cada cliente que te sigue&nbsp;suma</span></div></div>')
    return inner, bar('Mándales tu menú de hoy por&nbsp;WhatsApp.', 'Compartir mi menú', links=False)


def phone(parts):
    inner, fixed = parts
    html = pt.phone(inner)
    return html[:-len('</div>')] + fixed + '</div>'


CAPS = [
    ('Al entrar · Pro en anual', 'La promesa, el interruptor con el anual puesto, los tres planes y lo que te llevas. Cabe en una pantalla: no hay que&nbsp;bajar.'),
    ('En mensual', 'Un toque y cambian el precio del mosaico y la línea del cobro. Lo demás se queda&nbsp;quieto.'),
    ('Al tocar «3 días», con un número largo', 'Lo mismo sin mensualidad: llegas a quien come cerca los días que&nbsp;elijas.'),
    ('Antes de que haya gente cerca', 'Pro no se vende en una colonia vacía. Se ve cuánto falta y la acción es traer a tus&nbsp;clientes.'),
]
BASIS = [
    ('Pro vende llegar a quien come cerca', 'Jev: es la razón para pagar del 71 % (la fonda, 73 %; el callejón, 74 %). Avisar solo a tus seguidores: 5 %. Hay que construirlo.'),
    ('La promesa', 'Jev: la más clara para el 85 %. «Llena tus mesas» fue la menos creíble (1.97 de 4).'),
    ('Pro se abre cuando hay gente cerca', 'Jev: el 84 % lo prefiere (la fonda, 91 %); confianza 2.4 contra 1.4 y molestia 1.0 contra 2.0. El libro del arranque en frío: se cobra cuando la red ya da valor.'),
    ('300 personas a 1 km', 'Con 3 clientes más al mes se paga Pro (comida de $95 que deja $38, supuesto). Si va 1 de cada 100 que te ven (supuesto), hacen falta 300. Se ajusta con el piloto.'),
    ('$890 al año · $89 al mes', 'Jev: a la fonda le parece bien de $57 a $111. En la app hoy dice $99 y $990; se cambia al construir.'),
    ('3 días por $49', 'Jev: la fonda, el callejón y la venta en casa prefieren pagar sin mensualidad.'),
    ('El cobro con su fecha', 'Apple y Google: lo que se cobra va más visible. La ley pide avisar 5 días antes de renovar; hay que construir ese aviso.'),
]


def page():
    phones = [plan(), plan(annual=False), plan('days', near='12,480'), pronto()]
    cap = ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in CAPS)
    basis = ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in BASIS)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{CSS}</style></head><body>
<h1>Plan · lo que vende Pro</h1>
<p class="intro">Contestaron Jev y un agente sin nuestro contexto. Pro vende llegar a quien come cerca y todavía no te sigue, y se abre en una colonia solo cuando ya hay&nbsp;gente.</p>
<div class="grid">{cap}{''.join(phone(p) for p in phones)}</div>
<h2>De dónde sale</h2>
<table class="basis b2"><tr><th>Decisión</th><th>Base</th></tr>{basis}</table>
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.title{{font-size:26px;line-height:32px;font-weight:700}}
.seg{{height:32px;border-radius:8px;background:{T['fill']};display:flex;padding:2px;gap:2px}}
.sg{{flex:1;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:20px;font-weight:700;color:{S}}}
.sg.on{{background:{T['text']};color:{T['bg']}}}
.tiles{{margin-top:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.tile{{padding:12px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']};display:flex;flex-direction:column}}
.tile.on{{border-color:{T['accent']}}}.tile b{{font-size:15px;line-height:20px;font-weight:700}}.tile.on b{{color:{T['accent']}}}
.tp{{margin-top:8px;font-size:21px;line-height:26px}}.ts{{font-size:13px;line-height:18px;color:{S}}}
.card2{{margin-top:16px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']};overflow:hidden}}
.map{{height:112px;position:relative;overflow:hidden;background:
repeating-linear-gradient(28deg,transparent 0 26px,rgba(255,255,255,.05) 26px 28px),
repeating-linear-gradient(118deg,transparent 0 34px,rgba(255,255,255,.05) 34px 36px),#15161A}}
.ring{{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;
background:rgba(255,106,61,.14);border:1px solid rgba(255,106,61,.5)}}
.pin{{position:absolute;left:50%;top:50%;width:32px;height:32px;margin:-16px 0 0 -16px;border-radius:8px;box-shadow:0 0 0 2px {T['surface']}}}
.km{{position:absolute;left:12px;bottom:8px;font-size:12px;line-height:16px;color:{S}}}
.gt{{padding:12px}}.big b{{font-size:17px;line-height:22px;font-weight:700;color:{T['accent']}}}
.big span{{font-size:15px;line-height:20px;color:{S}}}
.tree{{margin-top:8px;display:flex;flex-direction:column;gap:6px}}.tree.solo{{margin:16px 12px 0}}
.ln{{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:20px}}
.ln i{{flex:none;width:10px;height:12px;margin-top:2px;border-left:1.5px solid {T['mute']};border-bottom:1.5px solid {T['mute']};border-bottom-left-radius:4px}}
.prog{{margin-top:12px;height:6px;border-radius:3px;background:{T['fill']}}}.prog i{{display:block;height:6px;border-radius:3px;background:{T['accent']}}}
.bar{{position:absolute;left:0;right:0;bottom:0;padding:8px 16px 30px;background:rgba(10,11,13,.9);backdrop-filter:blur(16px);
border-top:0.5px solid {T['line']}}}.bar .btn{{margin-top:8px}}
.bl{{font-size:13px;line-height:18px;color:{S};text-align:center}}
.lk{{margin-top:8px;display:flex;justify-content:center;gap:16px;font-size:12px;line-height:16px;color:{T['mute']}}}
.b2{{width:1692px}}.b2 td:first-child{{width:330px}}
"""

if __name__ == '__main__':
    html = pt.HERE / 'planes_alcance.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 1600
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height)
