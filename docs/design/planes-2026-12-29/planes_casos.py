"""Planes · con los casos de uso (29 dic 2026, noche). Parco, al ver la mezcla auditada: el Fundador que se gane,
¿no sería diario? (la pereza); el de Neza que quiere saber de la Roma, ¿cómo se extiende la zona?; ¿«lecturas» de
qué?; ¿antes y después de que se abra, con cuenta y sin cuenta?; no le gusta «el negocio de al lado»: invita a tus
comensales, con 10 o con 100; y pensar en quien come, con los casos de uso. Jev (docs/research/jev-casos-2026-12-29.json):
Fundador cada día que abres con uno de gracia (58 %), Pro desde el primer día (48 %), fotos del menú iguales para todos
(64 %), «Trae a tu clientela» (42 %), con 10 un mes y con 100 un año (la mejor en las tres preguntas), «al lado» (69 %),
«Doña Mary te comparte su menú de cada día» (51 %), avisarte primero cuando tu fonda publique (48 %), y para otra
colonia, mover el mapa (65 %). Piezas de la app: Ajustes · Invitaciones (components/invite-settings.tsx, el mensaje
de lib/invites.ts) y Notificaciones (app/avisos.tsx). Solo Montreal."""
import re
import subprocess

import planes_tarjetas as pt
import planes_alcance as pa
import planes_mezcla as pm
from planes_tarjetas import T, ic, button

OUT = pt.ROOT / 'docs/design/planes-casos-2026-12-29.png'
WIDTH = 2222
SCALE = 1.45
S, M = T['sec'], T['mute']


def chev():
    return f'<span class="cv">{ic("chevron-forward", 17, M)}</span>'


def srow(icon, title, sub, right='', accent=False, bold=False):
    """La fila de Ajustes (SettingsRow): recuadro de 44, título, segundo renglón y, a la derecha, flecha o interruptor."""
    tile = (f'<span class="bx{" ac" if accent else ""}">{ic(icon, 22, T["accent"] if accent else S)}</span>')
    return (f'<div class="rw">{tile}<span class="rt{" bo" if bold else ""}"><b>{title}</b><span>{sub}</span></span>'
            f'{right}</div>')


def group(rows, label=''):
    return (f'<div class="gl">{label}</div>' if label else '') + '<div class="grp">' + ''.join(rows) + '</div>'


def toggle():
    return '<span class="tg"><i></i></span>'


def gana_row():
    return group([srow('ribbon-outline', 'Gánate Pro sin&nbsp;pagar', 'Publicando o trayendo a tu&nbsp;clientela', chev(), True, True)])


def al_lado():
    return group([srow('person-add-outline', 'Invita al negocio de al&nbsp;lado', 'Un mes de Pro para los dos cuando publique tres&nbsp;días', chev())])


def meta(icon, name, line, pct, note):
    """La tarjeta con barrita que le gustó a Parco (Fundador), igual para la clientela."""
    return (f'<div class="card3"><div class="ch3">{ic(icon, 20, T["accent"])}<b>{name}</b></div>'
            f'<div class="d3">{line}</div><div class="prog"><i style="width:{pct}%"></i></div><div class="pn2">{note}</div></div>')


PRO = ['Tu menú y tus promociones les&nbsp;llegan', 'También a quien la mira desde&nbsp;lejos', 'Sabes cuántos llegaron y de&nbsp;dónde']
GRATIS = ['Tu ficha y tu menú del&nbsp;día', 'Patio escribe tu menú desde una foto, hasta 5 al&nbsp;día', 'La hoja de tu menú para&nbsp;WhatsApp',
          'Avisas a tus seguidores al&nbsp;publicar', 'Reseñas y las listas donde&nbsp;sales', 'Cuánta gente te vio y qué se antoja&nbsp;cerca']


def abierto(annual, near='1,240'):
    cobro = ('$890 al año' if annual else '$89 al mes').replace(' ', '&nbsp;')
    inner = (f'<div class="title">{pa.PROMESA}</div><div style="height:16px"></div>' + pm.switch(annual) + pm.tiles(annual)
             + '<div class="card2">' + pa.mapa()
             + f'<div class="gt"><div class="big"><b>{near} personas</b> <span>miran tu zona y todavía no te&nbsp;siguen</span></div>'
             + pm.tree(PRO) + '</div></div>' + '<div style="height:16px"></div>' + gana_row())
    return pa.phone((inner, pm.bar('Probar 30 días gratis', f'Gratis hasta el 28 de enero. El 23 te avisamos, antes de cobrar {cobro}. Cancela cuando&nbsp;quieras.', True)))


def gratis():
    inner = (f'<div class="title">{pa.PROMESA}</div><div style="height:16px"></div>' + pm.switch(True) + pm.tiles(True, 'free')
             + '<div class="card3">' + pm.tree(GRATIS) + '</div>' + '<div style="height:16px"></div>' + gana_row())
    return pa.phone((inner, pm.bar('Seguir con Gratis', 'Sin cobro, siempre. Pasas a Pro cuando&nbsp;quieras.', True)))


def ganalo():
    inner = ('<div class="title">Gánate Pro sin&nbsp;pagar.</div><div class="sub">Los meses que ganas se suman y&nbsp;empiezan&nbsp;hoy.</div>'
             + meta('ribbon-outline', 'Fundador', 'Publica cada día que abres durante 4 semanas y gana 12 meses de&nbsp;Pro.', 45,
                    'Semana 2 de 4 · esta semana vas 4 de 5 días; puedes fallar&nbsp;uno')
             + meta('people-outline', 'Trae a tu clientela', 'Con 10 clientes que te siguen con tu enlace, un mes de Pro; con 100, un&nbsp;año.', 70,
                    '7 de 10 · cuentan los que abren Patio dos días&nbsp;distintos')
             + '<div style="height:16px"></div>' + al_lado())
    return pa.phone((inner, pm.bar('Compartir mi menú', 'Va con tu enlace: cada cliente que te sigue&nbsp;cuenta.')))


def ganado():
    inner = ('<div class="title">Ya eres Fundador.</div><div class="sub">Pro es tuyo 12 meses, hasta el 26&nbsp;de&nbsp;enero de&nbsp;2028.</div>'
             + meta('ribbon-outline', 'Fundador', 'Publicaste cada día que abriste, 4&nbsp;semanas.', 100, '4 de 4 semanas · tu sello ya sale en tu&nbsp;ficha')
             + meta('people-outline', 'Trae a tu clientela', 'Con 10 clientes, un mes más de Pro; con 100, un&nbsp;año.', 90, '9 de 10 · con uno más, otro&nbsp;mes')
             + '<div style="height:16px"></div>' + al_lado())
    return pa.phone((inner, pm.bar('Compartir mi menú', 'Los meses que ganas se&nbsp;suman.')))


def phone_web(inner, fixed):
    """El enlace se abre aunque no tenga Patio: arriba, el logo en vez de la flecha de regresar."""
    sb = ('<div class="sb"><span>9:41</span><span>' + ic('cellular', 15, T['text']) + ic('wifi', 15, T['text'], 'margin-left:5px')
          + ic('battery-full', 18, T['text'], 'margin-left:5px') + '</span></div>')
    nav = f'<div class="nav"><img class="logo" src="{pa.P}"></div>'
    return f'<div class="ph">{sb}{nav}<div class="vp"><div class="sc">{inner}</div></div>{fixed}</div>'


MENU = [('Sopa de fideo o&nbsp;consomé', ''), ('Arroz rojo', ''), ('Mole poblano con pollo o milanesa con&nbsp;papas', ''),
        ('Agua de jamaica', '')]


def enlace():
    items = ''.join(f'<div class="mi">{a}</div>' for a, _ in MENU)
    inner = ('<div class="title">Doña&nbsp;Mary te comparte su&nbsp;menú de&nbsp;cada&nbsp;día.</div>'
             '<div class="sub">Síguela y te llega a la&nbsp;hora que&nbsp;publica.</div>'
             '<div class="card3 menu"><div class="mh"><b>Comida corrida</b><span>$95</span></div>'
             f'<div class="ms">Hoy · desde la 1 de la tarde</div>{items}</div>'
             '<div class="note">Lo ves aunque no tengas Patio. Para que te llegue cada día, la&nbsp;sigues.</div>')
    return phone_web(inner, pm.bar('Seguir a Doña Mary', 'Gratis. Patio se baja una sola&nbsp;vez.'))


def avisos():
    inner = ('<div class="title">Notificaciones</div>'
             + group([srow('document-text-outline', 'Menú de hoy', 'Cuando los lugares que sigues&nbsp;publican', toggle()),
                      srow('megaphone-outline', 'Promociones', 'De los lugares que&nbsp;sigues', toggle()),
                      srow('navigate-outline', 'Promociones cerca', 'De lugares que no sigues: una al día como&nbsp;mucho', toggle())],
                     'Tus lugares')
             + '<div class="gl">Así te llega</div>'
             + f'<div class="card3 nt"><span class="bx">{ic("megaphone-outline", 22, S)}</span><span class="rt"><b>Tacos El Güero, a 400&nbsp;m</b>'
             '<span>2×1 en tacos al pastor, hoy hasta las&nbsp;6.</span></span></div>')
    return pa.phone((inner, ''))


def invitar():
    msg = ('Te busqué en Patio para ver tu menú del día. Ahí publicas gratis lo que hay hoy y te encuentra la gente de la colonia. '
           'Entra con mi código K7M2QX: cuando publiques tu menú tres días, ganas un mes de Patio&nbsp;Pro.<br><br>— Ana&nbsp;R.')
    inner = ('<div class="title">Ajustes</div>'
             + group([srow('person-add-outline', 'Invita a tus amigos', 'Para ver los lugares que&nbsp;recomiendan', chev()),
                      srow('restaurant-outline', 'Invita a tu fonda', 'Te avisamos primero cuando&nbsp;publique', chev()),
                      srow('ticket-outline', 'Tengo un código', 'Si alguien te invitó a&nbsp;Patio', chev())], 'Invitaciones')
             + '<div class="gl">Le llega así, por WhatsApp</div>' + f'<div class="card3 msg">{msg}</div>')
    return pa.phone((inner, ''))


CASOS = [
    ('«Le pido el menú por WhatsApp a la&nbsp;fonda»', 'Ella manda su enlace una vez y su menú te llega cada&nbsp;día.', 'Gratis; suma a su&nbsp;Pro'),
    ('«Se me antojan unas&nbsp;enchiladas»', 'Buscas por antojo; la fonda ve qué se antoja&nbsp;cerca.', 'Gratis'),
    ('«¿Quién conoce los mejores&nbsp;elotes?»', 'Listas de la colonia; el negocio ve en cuáles&nbsp;sale.', 'Gratis'),
    ('«¿Y dónde es?», de los&nbsp;influencers', 'Cada lista trae su&nbsp;mapa.', 'Gratis'),
    ('«Tres lugares para decidir con un&nbsp;amigo»', 'Una lista para decidir; lo invitas y se&nbsp;siguen.', 'Gratis'),
    ('«El puesto que vi desde el&nbsp;camión»', 'Lo guardas o lo agregas al&nbsp;mapa.', 'Gratis'),
    ('«Vivo en Neza y voy a la&nbsp;Roma»', 'Mueves el mapa a la Roma y cuentas para los negocios de&nbsp;ahí.', 'Su Pro te&nbsp;llega'),
    ('«Los influencers me cobran&nbsp;mucho»', 'Que te conozca quien mira tu zona, sin&nbsp;pagarles.', 'Pro, o se&nbsp;gana'),
    ('«Mando el menú en un texto&nbsp;feo»', 'La hoja de tu menú para&nbsp;WhatsApp.', 'Gratis'),
    ('«Mis clientes del café vuelven&nbsp;diario»', 'Trae a tu clientela: con 10, un mes de&nbsp;Pro.', 'Se gana'),
]

CAPS1 = [
    ('Mensual', 'Pro desde el primer día. Cuenta quien mira tu zona, viva donde&nbsp;viva.'),
    ('Anual · así abre la pantalla', 'El total del año va más grande; abajo, cuánto sale al mes y cuánto ahorras. Con un número&nbsp;largo.'),
    ('Gratis elegido', 'Todo lo que incluye; las fotos del menú, iguales para&nbsp;todos.'),
    ('Gánatelo', 'Fundador cada día que abres, con uno de gracia; tu clientela, con 10 y con&nbsp;100.'),
    ('Fundador ganado', 'La barrita llena, hasta cuándo es tuyo y lo que sigue&nbsp;sumando.'),
]
CAPS2 = [
    ('El enlace de su fonda', 'Lo que ve el cliente al abrir el enlace: el menú de hoy, aunque no tenga&nbsp;Patio.'),
    ('Lo que le llega', 'La promoción de un lugar que no sigue: una al día como mucho, y la&nbsp;apaga.'),
    ('Invitar a su fonda', 'Ya existe; ahora le avisamos primero cuando publique. Así le llega a la&nbsp;fonda.'),
]
QUEDA = [
    ('Gratis siempre', 'Tu ficha, tu menú del día, Patio escribe tu menú desde una foto (hasta 5 al día, igual con Pro), la hoja para WhatsApp, el aviso a tus seguidores, reseñas, las listas donde sales, cuánta gente te vio y qué se antoja&nbsp;cerca.'),
    ('Pro · $89 al mes o $890 al año', 'Desde el primer día, con 30 días gratis y aviso 5 días antes del cobro. Tu menú y tus promociones llegan a quien mira tu zona y no te sigue, viva donde viva, y sabes cuántos llegaron. Tu zona: 1 km alrededor de tu negocio; cuenta quien la miró en los últimos 30&nbsp;días.'),
    ('Se gana sin pagar', 'Fundador, solo el primer año de Patio en tu colonia: publica cada día que abres durante 4 semanas (puedes fallar uno por semana) y llévate 12 meses de Pro y tu sello. Tu clientela: con 10 que te siguen, un mes; con 100, un año. El negocio de al lado: un mes para los dos. Se&nbsp;suman.'),
    ('Quien come', 'Nunca paga. Sigue a su fonda con el enlace que ella le manda y ve el menú aunque no tenga Patio. De lugares que no sigue, una promoción al día como mucho, y la apaga. Si invita a su fonda, le avisamos primero. Para otra colonia, mueve el&nbsp;mapa.'),
    ('Lo que cambia de lo decidido', 'Pro ya no espera a 300 personas. Las fotos del menú ya no son de Pro. Fundador: cada día que abres, en vez de los primeros 10 con 6 meses. Pro baja de $99 a $89 (a la fonda le parece bien de $57 a $111). El platillo destacado y el día y hora pasan a&nbsp;Gratis.'),
]
FUENTE = [
    ('Jev · negocios', 'Fundador cada día que abres con uno de gracia: 58 % (anima a publicar 3.0; se logra 2.8; diario sin fallar, 1.6). Pro desde el primer día: 48 % (se entiende 3.0 contra 2.3). Fotos iguales para todos: 64 % (3.4 contra&nbsp;1.7).'),
    ('Jev · invitar', 'Con 10 un mes y con 100 un año: la mejor en las tres preguntas; por cliente, 35 %, la más elegida; 100 de golpe, 8 %. «Trae a tu clientela», 42 %. «Al lado», 69 % contra 23 % de «un negocio&nbsp;amigo».'),
    ('Jev · quien come', '«Doña Mary te comparte su menú de cada día», 51 %. Para invitar a su fonda: avisarle primero, 48 %; que la ficha diga «La trajo Ana R.», 42 %. Otra colonia: mover el mapa, 65 %; seguir la colonia, 32&nbsp;%.'),
    ('Lo que ya estaba', 'Invitar a tus amigos, a tu fonda y al negocio de al lado ya existe (16 dic). La racha se quitó (28 nov); esto es una meta de 4 semanas, una vez. CDF: Pro hace una cosa (Jobs, «Focusing is about saying&nbsp;no»).'),
    ('Tú', 'Que el Fundador se gane y si es diario, la pereza, el de Neza que busca en la Roma, «¿lecturas de qué?», «¿antes y después de qué?», invitar a tu clientela con 10 o 100, y pensar en quien&nbsp;come.'),
]


def page():
    caps1 = ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in CAPS1)
    phones1 = abierto(False) + abierto(True, near='12,480') + gratis() + ganalo() + ganado()
    caps2 = ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in CAPS2)
    phones2 = enlace() + avisos() + invitar()
    casos = ''.join(f'<div class="ca"><b>{a}</b><span>{b}</span><i>{c}</i></div>' for a, b, c in CASOS)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{pa.CSS}{pm.CSS}{CSS}</style></head><body>
<h1>Planes · con los casos de uso</h1>
<p class="intro">Gratis todo lo que hace crecer la red. Pro, desde el primer día, para que te conozca quien mira tu zona, viva donde viva; también se gana publicando y trayendo a tu clientela. Quien come nunca&nbsp;paga.</p>
<div class="grp5"><div class="span">Para tu negocio: mensual y anual</div><div class="span">Variaciones</div></div>
<div class="g5">{caps1}{phones1}</div>
<div class="grp6"><div class="span">Para quien come</div><div class="span">Casos de uso</div></div>
<div class="g6"><div class="c3">{caps2}{phones2}</div>
<div class="cs"><div class="cap"><b>Lo que contaste</b>Cada caso, qué hace Patio y en qué plan&nbsp;va.</div><div class="tb">{casos}</div></div></div>
{pm.block('Cómo queda', QUEDA)}
{pm.block('De dónde sale', FUENTE)}
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.grp6{{display:grid;grid-template-columns:1259px 826px;gap:0 40px;margin-top:48px}}
.g6{{display:grid;grid-template-columns:1259px 826px;gap:0 40px;margin-top:16px;align-items:start}}
.c3{{display:grid;grid-template-columns:repeat(3,393px);gap:16px 40px;align-items:start}}.c3 .cap{{min-height:66px}}
.cs .cap{{min-height:66px}}
.tb{{display:flex;flex-direction:column;gap:16px;margin-top:16px}}
.ca{{display:grid;grid-template-columns:300px 1fr 150px;gap:0 24px;align-items:baseline}}
.ca b{{font-size:17px;line-height:22px;font-weight:700;color:#141310}}
.ca span{{font-size:15px;line-height:20px;color:#4A4843}}
.ca i{{font-style:normal;font-size:15px;line-height:20px;font-weight:700;color:#141310}}
.rw{{position:relative}}
.rt{{flex:1;min-width:0}}.rt b{{font-weight:400}}.rt.bo b{{font-weight:700}}
.bx.ac{{background:{T['soft']}}}
.cv{{flex:none;margin-left:4px}}
.tg{{flex:none;width:51px;height:31px;border-radius:15.5px;background:#34C759;position:relative}}
.tg i{{position:absolute;right:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#FFFFFF}}
.grp .rw+.rw{{margin-top:0}}
.card3+.card3{{margin-top:12px}}
.menu .mh{{display:flex;justify-content:space-between;align-items:baseline}}.menu .mh b{{font-size:17px;line-height:22px;font-weight:700}}
.menu .mh span{{font-size:17px;line-height:22px;font-weight:500}}
.menu .ms{{margin-top:2px;font-size:13px;line-height:18px;color:{S}}}
.menu .mi{{margin-top:8px;font-size:15px;line-height:20px}}
.note{{margin:12px 12px 0;font-size:13px;line-height:18px;color:{S}}}
.nt{{display:flex;gap:12px;align-items:center}}.nt .rt b{{font-weight:700}}
.msg{{font-size:15px;line-height:20px;color:{T['text']}}}
.logo{{width:32px;height:32px;border-radius:8px;margin-left:14px}}
"""

if __name__ == '__main__':
    html = pt.HERE / 'planes_casos.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 2600
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--force-device-scale-factor={SCALE}',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height, int(height * SCALE))
