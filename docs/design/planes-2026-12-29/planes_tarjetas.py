"""La pantalla de Plan con la escalera de planes (Parco, 29 dic 2026: «no veo estilo Apple ni Higgsfield, no veo
una toma de decisión ni un incentivo»). Copia de app/plan.tsx (oscuro, 393 × 852, cobro encendido), pieza por pieza:
NavBar, título 26/32, PlanCard (Group 12/18, nombre 17/22, etiqueta 12/16, precio 32/39, botón 50) y la tira de aviso
de notice-compose. Solo cambian las tarjetas. Antes · A como Apple One · B como Higgsfield · C tu negocio con el plan
puesto. La segunda fila es la misma pantalla al bajar. De dónde sale cada número: en la tabla de abajo."""
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / 'assets/fonts/prueba'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
P_ICON = ROOT / 'assets/images/p-icon.png'
OUT = ROOT / 'docs/design/planes-tarjetas-2026-12-29.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
WIDTH = 1788

T = dict(bg='#0A0B0D', surface='#1B1C20', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)',
         accent='#FF6A3D', soft='rgba(255,106,61,0.18)', line='rgba(255,255,255,0.12)', fill='rgba(118,118,128,0.24)',
         sep='rgba(255,255,255,0.10)')
SCROLL = 852 - 106 - 64  # la segunda fila sigue a la primera, con 64 de traslape


def ic(name, size, color, extra=''):
    return f'<span class="ic" style="font-size:{size}px;color:{color};{extra}">&#{GLYPHS[name]};</span>'


def badge(text, bg=None):
    return f'<span class="badge" style="background:{bg or T["soft"]}">{text}</span>'


def button(label, tone='accent'):
    bg, fg = {'accent': (T['accent'], '#FFFFFF'), 'neutral': (T['fill'], T['text']), 'ink': (T['text'], T['bg'])}[tone]
    return f'<div class="btn" style="background:{bg};color:{fg}">{label}</div>'


def compact(label):
    return f'<div class="cbtn">{label}</div>'


def benefits(items, lead='', more=True):
    rows = ''.join(f'<div class="bf">{ic("checkmark", 20, T["accent"])}<span>{t}</span></div>' for t in items)
    lead_html = f'<div class="lead">{lead}</div>' if lead else ''
    m = f'<div class="more">Mostrar más {ic("chevron-down", 12, T["sec"])}</div>' if more else ''
    return f'{lead_html}<div class="bfs">{rows}</div>{m}'


def card(name, tagline, price, unit, body='', badge_html='', was='', highlight=False, big=False, bg=None):
    style = f'border-color:{T["accent"] if highlight else T["line"]}' + (f';background:{bg};border-color:transparent' if bg else '')
    was_html = f'<span class="was">{was}</span>' if was else ''
    price_html = (f'<div class="pr">{was_html}<span class="price">{price}</span><span class="unit">{unit}</span></div>') if price else ''
    return (f'<div class="card" style="{style}"><div class="ch"><span class="{"pnb" if big else "pn"}">{name}</span>{badge_html}</div>'
            f'<div class="tag">{tagline}</div>{price_html}{body}</div>')


def fine(text):
    return f'<div class="fine">{text}</div>'


def phone(inner, offset=0):
    sb = ('<div class="sb"><span>9:41</span><span>' + ic('cellular', 15, T['text']) + ic('wifi', 15, T['text'], 'margin-left:5px')
          + ic('battery-full', 18, T['text'], 'margin-left:5px') + '</span></div>')
    nav = f'<div class="nav">{ic("chevron-back", 20, T["text"])}</div>'
    return f'<div class="ph">{sb}{nav}<div class="vp"><div class="sc" style="transform:translateY(-{offset}px)">{inner}</div></div></div>'


def founders():
    return card('Fundadores', '', '', '', '<div class="body15">6 meses de Pro sin costo · Para los primeros negocios de cada colonia'
                ' · Damos de alta tu negocio y tu menú contigo, en&nbsp;persona</div>' + button('Pedir invitación', 'ink'),
                badge('Por invitación', T['surface']), bg=T['soft'])


def legal():
    return ('<div class="foot"><div class="tbtn">Restaurar compras</div><div class="legal">La suscripción se renueva automáticamente.'
            ' Puedes cancelarla desde tu&nbsp;tienda.</div><div class="tbtn">Aviso de privacidad</div>'
            '<div class="tbtn">Condiciones de&nbsp;suscripción</div></div>')


def row_link(label, value):
    return f'<div class="row1"><span>{label}</span><span class="tb2">{value} {ic("chevron-forward", 12, T["sec"])}</span></div>'


# ── Antes: app/plan.tsx tal cual, con el cobro encendido ──
FREE_OLD = ['Perfil público para tu negocio', 'Menú a mano sin límite', '3 lecturas con foto al día']
PRO_OLD = ['30 lecturas con foto al día', '8 promociones al mes', 'Platillo destacado en tu ficha']


def antes():
    tick, tick_a = ic('checkmark', 20, T['text']), ic('checkmark', 20, T['accent'])
    table = ''.join(f'<div class="tr"><span>{a}</span><span>{b}</span><span>{c}</span></div>' for a, b, c in (
        ('Perfil público para tu negocio', tick, tick_a), ('Menú a mano sin límite', tick, tick_a),
        ('Lecturas con foto al día', '3', '30'), ('Promociones al mes', '—', '8'), ('Platillo destacado en tu ficha', '—', tick_a),
        ('Día y hora con más interés', '—', tick_a)))
    return ('<div class="title">Elige tu plan</div><div class="title" style="color:' + T['accent'] + '">y ahorra 17% al año</div>'
            + card('Gratis', 'Todo para publicar lo de hoy', '$0', 'siempre', benefits(FREE_OLD), badge('Tu plan'))
            + card('Pro anual', 'Para publicar todos los días', '$83', '/mes · $990 al año', button('Obtener Pro anual') + benefits(PRO_OLD),
                   badge('−17%'), was='$99', highlight=True)
            + card('Pro mensual', 'Para publicar todos los días', '$99', '/mes', button('Obtener Pro mensual', 'neutral') + benefits(PRO_OLD))
            + founders() + '<div class="sect">Comparar planes</div><div class="th"><span></span><span>Gratis</span><span>Pro</span></div>'
            + table + legal())


# ── Lo mismo en A, B y C: $89, 8 promociones, 3 por $49, 30 días de prueba ──
TRIAL = 'Gratis hasta el 28 de enero; luego $89 al mes. Cancela cuando&nbsp;quieras.'
FREE_NEW = ['Publica tu menú todos los días', 'Aviso a tus seguidores cada vez que publicas', '1 promoción al mes']
PRO_NEW = ['8 promociones al mes', 'Que la vea quien come cerca y todavía no te sigue', 'Un platillo recomendado en tu ficha']


def opcion_a():
    """Como Apple One: dos tarjetas por para quién, «Todo lo de Gratis, más:», un solo destacado, el ahorro en pesos,
    cuántos negocios de tu colonia ya lo tienen (Jev: lo que más confianza da) y la prueba con su fecha junto al botón."""
    return ('<div class="title">Elige tu plan</div><div class="sub">12 negocios de Ampliación Granada ya tienen Pro.</div>'
            + card('Gratis', 'Para que te encuentren hoy.', '$0', 'siempre', benefits(FREE_NEW), badge('Tu plan'))
            + card('Pro', 'Para que vuelvan y te conozca la colonia.', '$89', 'al mes',
                   '<div class="save">o $890 al año: ahorras $178</div>' + button('Probar 30 días gratis') + fine(TRIAL)
                   + benefits(PRO_NEW, lead='todo lo de Gratis, más:'), badge('Recomendado'), highlight=True)
            + row_link('¿Sin mensualidad?', '3 promociones por $49') + founders() + legal())


def opcion_b():
    """Como Higgsfield: una escalera con nombres que se sienten (MAGIC de Hormozi) y para quién es cada una. «Un
    empujón» va apagado, como el Starter de Higgsfield: por $40 más, «Casa llena» da 5 promociones más. Todo el año es
    10 veces el de en medio (el ancla de Hormozi) y se puede entregar."""
    return ('<div class="title">Elige tu plan</div>'
            + card('Lo de diario', 'Para que te encuentren hoy.', '$0', 'siempre', '', badge('Tu plan'), big=True)
            + card('Un empujón', 'Para un día que quieres lleno.', '$49', 'una vez',
                   '<div class="unitp">3 promociones · $16 cada una</div>' + compact('Comprar 3 promociones'), big=True)
            + card('Casa llena', 'Para que vuelvan y te conozca la colonia.', '$89', 'al mes',
                   '<div class="unitp">8 promociones · $11 cada una</div><div class="save">Por $40 más que un empujón, 5 promociones'
                   ' más y que te vea quien come&nbsp;cerca.</div>' + button('Probar 30 días gratis') + fine(TRIAL)
                   + benefits(['Que la vea quien come cerca y todavía no te sigue', 'Un platillo recomendado en tu ficha',
                               '10 lecturas con foto al día'], lead='todo lo de diario, más:', more=False),
                   badge('Recomendado'), highlight=True, big=True)
            + card('Todo el año', 'Para quien ya es de casa.', '$890', 'al año',
                   '<div class="unitp">Casa llena a $74 al mes · ahorras $178</div>' + button('Elegir todo el año', 'neutral'), big=True)
            + founders() + legal())


def strip(name, text):
    return (f'<div class="strip"><img src="file://{P_ICON}"><div class="sbody"><div class="shead"><span class="stt">{name}</span>'
            f'<span class="stime">ahora</span></div><div class="stx">{text}</div></div></div>')


def choice(name, detail, price, on=False, badge_html=''):
    color = T['accent'] if on else T['text']
    check = ic('checkmark', 20, T['accent']) if on else ''
    return (f'<div class="opt{" lit" if on else ""}"><div class="ob"><div class="on1"><span style="color:{color}">{name}</span>{badge_html}'
            f'</div><div class="od">{detail}</div></div><div class="op" style="color:{color}">{price}</div><div class="ock">{check}</div></div>')


def opcion_c(name='Fonda Poblana', follow='312', near='1,240'):
    """Tu negocio con el plan puesto: tu promoción como les llega y a cuántas personas de verdad; tres filas para elegir
    (la elegida iluminada, en acento), la fecha y el monto del primer cobro, qué conservas y cuándo no te conviene."""
    s = T['sec']
    return ('<div class="title">Elige tu plan</div>' + strip(name, 'Hoy el café va gratis con la comida')
            + f'<div class="two"><span style="color:{s}">Con Pro, tu promoción llega a</span> {follow}&nbsp;personas que te siguen'
            f' <span style="color:{s}">y a</span> {near}&nbsp;que comen cerca.</div>'
            + '<div class="glabel">elige cómo</div><div class="box">'
            + choice('Gratis', '1 promoción al mes, a quien te sigue', '$0')
            + choice('Pro', '8 al mes, también a quien come cerca', '$89 al mes', True, badge('Recomendado'))
            + choice('3 promociones', 'Sin mensualidad, cuando las necesites', '$49') + '</div>'
            + '<div style="height:16px"></div>' + button('Probar 30 días gratis')
            + fine('Primer cobro el 28 de enero: $89. Te avisamos 5 días antes. Cancela cuando&nbsp;quieras.')
            + '<div class="glabel">antes de elegir</div><div class="box pad">'
            + f'<div class="tl">{ic("shield-checkmark-outline", 20, s)}<span>Si cancelas, tu menú, tus seguidores y tus reseñas se&nbsp;quedan.</span></div>'
            + f'<div class="tl">{ic("checkmark-circle-outline", 20, s)}<span>Si mandas una promoción al mes, con Gratis te&nbsp;alcanza.</span></div>'
            + '</div>' + founders() + legal())


CAPS1 = [
    ('Antes', 'La pantalla de hoy con el cobro encendido: dos tarjetas de Pro casi iguales, anual y mensual, el naranja en el título y el precio tachado.'),
    ('A · Como Apple One', 'Dos tarjetas por para quién, «Todo lo de Gratis, más:», cuántos negocios de tu colonia ya lo tienen y la prueba con su fecha junto al botón.'),
    ('B · Como Higgsfield', 'Una escalera con nombres que se sienten. «Un empujón» hace ver regalada a «Casa llena»: $16 contra $11 por promoción, y por $40 más, 5 promociones más.'),
    ('C · Tu negocio con el plan puesto', 'Tu promoción como les llega y a cuántas personas; tres filas para elegir, el primer cobro con su fecha, qué conservas y cuándo no te conviene.'),
]
CAPS2 = [
    ('Al bajar', 'Pro mensual repite casi todo; luego Fundadores y la tabla, donde la mejor hora sale como Pro aunque en Hoy ya es gratis.'),
    ('Al bajar', 'Lo que trae Pro y, para quien no quiere mensualidad, 3 promociones por $49 en una fila, sin otra tarjeta.'),
    ('Al bajar', 'Todo el año a $74 al mes: es 10 veces el de en medio, el ancla de Hormozi, y sí se puede entregar.'),
    ('Con un nombre largo y 12,480 seguidores', 'Con 0 seguidores dice solo «llega a 85 personas que comen cerca»; con 1, «a 1 persona que te sigue». Al elegir otra fila, la cuenta cambia.'),
]

BASIS = [
    ('$89 al mes', 'Jev, la fonda: le parece bien de $57 a $111, y en $91 tantas lo ven barato como caro. $89 existe como precio en App Store. Nos quedan ≈ $65 tras IVA y el 15 % de la tienda.', 'Reabre $99'),
    ('$890 al año · ahorras $178', 'Diez meses, con el ahorro en pesos. Sin venir elegido: a Jev le da más confianza (2.08 de 4 contra 1.88), aunque menos ganas.', 'Reabre $990'),
    ('30 días gratis', 'Jev: probar 30 días con todo es lo que más ganas da (2.19 de 4) y de lo que menos molesta (1.65). El candado es lo que más molesta (2.02).', 'Nuevo'),
    ('Gratis: 1 promoción al mes', 'Probar antes de pagar (Hormozi: oferta de atracción). Jev: la primera gratis da 1.97 de 4 de ganas. Un aviso no nos cuesta.', 'Nuevo'),
    ('8 promociones al mes · $11 c/u', 'Ya está en la app desde noviembre.', 'Igual'),
    ('3 promociones por $49 · $16 c/u', 'Para quien no quiere mensualidad: con la fonda y el callejón ganan los paquetes (Jev). Más caras por unidad a propósito, para que Pro convenga.', 'Nuevo'),
    ('Que la vea quien come cerca', 'Hay que construirlo: en el Mapa y en el aviso de quien tenga encendidas las promociones. El orden por cercanía no cambia (23 nov). Jev: una promoción cerca molesta poco (1.18).', 'Nuevo'),
    ('312 que te siguen y 1,240 cerca', 'Tus seguidores y quien abrió Patio cerca en los últimos 30 días, contados de verdad. Jev: el recuadro en Promoción con «llega a 1,200 personas» es el que más confianza da (2.07).', 'Nuevo'),
    ('12 negocios ya tienen Pro', 'Jev: es lo que más confianza da (2.48 de 4). Sale solo si es verdad y desde 10; al arrancar cuentan los Fundadores.', 'Nuevo'),
    ('10 lecturas al día (hoy 30)', 'Cada hoja nos cuesta ≈ $0.41: 30 al día pueden costar $373 al mes, más de lo que deja Pro. Una fonda lee 1 o 2 (supuesto).', 'Reabre 30'),
    ('Día y hora con más interés', 'Sale de la lista de Pro: en Hoy ya es gratis, y se queda así porque ayuda al negocio a seguir publicando.', 'Sale de Pro'),
    ('Pro 10, $249', 'No sale aquí: la fonda de un solo lugar no ve sucursales (23 nov). Aparece de 4 a 10 lugares.', 'Igual'),
    ('Primer cobro, qué conservas y cuándo no conviene', 'Ninguna de las 13 páginas de precios revisadas lo dice. La ley pide avisar 5 días antes de renovar (LFPC, art. 76 Bis; confirmar).', 'Nuevo'),
]


def page():
    a, b, c, old = opcion_a(), opcion_b(), opcion_c(), antes()
    c_long = opcion_c('Cocina Económica Doña Mary de San Pedro de los Pinos', '12,480', '3,215')
    cap = lambda caps: ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in caps)
    basis = ''.join(f'<tr><td>{x}</td><td>{y}</td><td class="k">{z}</td></tr>' for x, y, z in BASIS)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<h1>Plan · la escalera de planes en la pantalla real</h1>
<p class="intro">Copia de la pantalla de Plan de la app, en oscuro y con el cobro encendido. Solo cambian las tarjetas, y los números son los mismos en A, B y C para que se compare la forma. Abajo, de dónde sale cada número y qué cambia contra hoy.</p>
<div class="grid">{cap(CAPS1)}{phone(old)}{phone(a)}{phone(b)}{phone(c)}</div>
<div class="grid" style="margin-top:40px">{cap(CAPS2)}{phone(old, SCROLL + 250)}{phone(a, SCROLL)}{phone(b, SCROLL)}{phone(c_long)}</div>
<h2>De dónde sale cada número</h2>
<table class="basis"><tr><th>Número</th><th>Base</th><th>Contra hoy</th></tr>{basis}</table>
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Regular.otf');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Semibold.otf');font-weight:700}}
@font-face{{font-family:ED;src:url('file://{FONTS}/EditorialNew-Regular.otf')}}
@font-face{{font-family:Ion;src:url('file://{VI}/Fonts/Ionicons.ttf')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E6E4DE;font-family:NM;padding:48px;width:{WIDTH}px;font-variant-numeric:tabular-nums;text-wrap:pretty}}
h1{{font-size:34px;line-height:40px;font-weight:700;color:#141310}}
.intro{{font-size:17px;line-height:24px;color:#4A4843;max-width:1300px;margin-top:8px}}
h2{{font-size:21px;line-height:26px;color:#141310;margin-top:48px}}
.grid{{display:grid;grid-template-columns:repeat(4,393px);gap:16px 40px;margin-top:24px;align-items:end}}
.cap{{font-size:15px;line-height:20px;color:#4A4843;align-self:end}}.cap b{{display:block;font-size:17px;line-height:22px;color:#141310;margin-bottom:4px}}
.ic{{font-family:Ion;line-height:1;display:inline-block;flex:none}}
.ph{{width:393px;height:852px;border-radius:44px;overflow:hidden;position:relative;background:{T['bg']};color:{T['text']}}}
.sb{{height:54px;display:flex;justify-content:space-between;align-items:center;padding:0 30px 0 44px;font-size:17px;font-weight:700}}
.nav{{height:52px;padding:0 14px;display:flex;align-items:center}}.nav>.ic{{width:44px;text-align:center}}
.vp{{position:absolute;top:106px;left:0;right:0;bottom:0;overflow:hidden}}.sc{{padding:4px 16px 48px}}
.title{{font-size:26px;line-height:32px;font-weight:700}}
.sub{{margin-top:4px;font-size:15px;line-height:20px;color:{T['sec']}}}
.card{{margin-top:16px;padding:12px;border-radius:18px;background:{T['surface']};border:1px solid}}
.ch{{display:flex;align-items:center;gap:8px}}
.pn{{font-size:17px;line-height:22px;font-weight:700}}.pnb{{font-family:ED;font-size:26px;line-height:33px}}
.badge{{padding:4px 8px;border-radius:6px;font-size:12px;line-height:16px;font-weight:700;color:{T['accent']}}}
.tag{{margin-top:2px;font-size:15px;line-height:20px;color:{T['sec']}}}.tag:empty{{display:none}}
.pr{{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px;margin-top:16px}}
.was{{font-size:17px;line-height:22px;color:{T['mute']};text-decoration:line-through}}
.price{{font-size:32px;line-height:39px}}.unit{{font-size:15px;line-height:20px;color:{T['sec']}}}
.btn{{margin-top:16px;height:50px;border-radius:12.5px;display:flex;align-items:center;justify-content:center;font-size:16px;line-height:21px;font-weight:700}}
.cbtn{{margin-top:12px;display:inline-flex;height:36px;padding:0 16px;border-radius:9px;background:{T['fill']};align-items:center;font-size:15px;line-height:20px;font-weight:700}}
.lead{{margin-top:16px;font-size:13px;line-height:18px;font-weight:700;color:{T['sec']}}}
.bfs{{margin-top:16px;display:flex;flex-direction:column;gap:8px}}.lead+.bfs{{margin-top:8px}}
.bf{{display:flex;gap:8px;align-items:flex-start;font-size:15px;line-height:20px}}
.more{{height:44px;margin-bottom:-12px;display:flex;align-items:center;gap:4px;font-size:15px;line-height:20px;color:{T['sec']}}}
.body15{{margin-top:8px;font-size:15px;line-height:20px}}
.fine{{margin-top:8px;font-size:13px;line-height:18px;color:{T['sec']};text-align:center}}
.save{{margin-top:4px;font-size:15px;line-height:20px;color:{T['sec']}}}
.unitp{{margin-top:4px;font-size:15px;line-height:20px}}
.sect{{font-size:21px;line-height:26px;font-weight:700;margin:32px 0 8px}}
.th,.tr{{display:grid;grid-template-columns:1fr 72px 72px;align-items:center;border-bottom:0.5px solid {T['sep']}}}
.th{{padding:8px 0;font-size:13px;line-height:18px;font-weight:700;color:{T['sec']};text-align:center}}
.tr{{min-height:48px;padding:8px 0;font-size:15px;line-height:20px}}.tr span+span{{text-align:center}}
.foot{{margin-top:24px}}.tbtn{{font-size:15px;line-height:20px;color:{T['sec']};padding:12px 0}}
.legal{{font-size:13px;line-height:18px;color:{T['sec']};margin-top:-4px}}
.row1{{margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px;font-size:15px;line-height:20px;color:{T['sec']}}}
.tb2{{color:{T['text']};display:flex;align-items:center;gap:4px;white-space:nowrap}}
.strip{{margin-top:16px;padding:12px;border-radius:18px;background:{T['surface']};border:1px solid {T['line']};display:flex;gap:12px;align-items:flex-start}}
.strip img{{width:44px;height:44px;border-radius:11px}}
.sbody{{flex:1;min-width:0}}.shead{{display:flex;align-items:baseline;gap:8px}}
.stt{{flex:1;min-width:0;font-size:15px;line-height:20px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.stime{{font-size:13px;line-height:18px;color:{T['mute']}}}
.stx{{margin-top:1px;font-size:15px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.two{{margin:12px 12px 0;font-size:16px;line-height:21px}}
.glabel{{font-size:13px;line-height:18px;font-weight:700;color:{T['sec']};margin:24px 0 8px 12px}}
.box{{border-radius:18px;background:{T['surface']};border:1px solid {T['line']};overflow:hidden}}.box.pad{{padding:0 12px}}
.opt{{display:flex;align-items:center;gap:12px;padding:12px;position:relative}}
.opt.lit:before{{content:"";position:absolute;inset:6px;border-radius:12px;background:{T['fill']}}}.opt>*{{position:relative}}
.ob{{flex:1;min-width:0}}.on1{{display:flex;align-items:center;gap:8px;font-size:16px;line-height:21px;font-weight:700}}
.od{{margin-top:2px;font-size:13px;line-height:18px;color:{T['sec']}}}
.op{{font-size:15px;line-height:20px;white-space:nowrap}}.ock{{width:20px}}
.tl{{display:flex;gap:12px;align-items:flex-start;padding:12px 0;font-size:15px;line-height:20px}}
.basis{{margin-top:16px;border-collapse:collapse;width:1692px;font-size:15px;line-height:20px;color:#2A2925;background:#F1EFEA}}
.basis th{{text-align:left;font-size:13px;line-height:18px;color:#6B6862;padding:12px 16px}}
.basis td{{padding:10px 16px;border-top:1px solid rgba(0,0,0,.08);vertical-align:top}}
.basis td:first-child{{width:330px;font-weight:700;color:#141310}}.basis td.k{{width:130px;color:#6B6862}}
"""

if __name__ == '__main__':
    html = HERE / 'planes_tarjetas.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 3400
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height)
