"""Bienvenida viva (29 dic 2026). Parco: «que sí se vea viva la app… sé que es una tira de notificación pero no ayuda a
vender». Antes y tres conceptos con el mismo copy (su voz): A, la app en la foto; B, piezas reales sobre la foto; C, el Mapa
despierta. Abajo, el camino al Mapa (el botón de los 300 millones). Nombres de lugares inventados; fotos de Unsplash."""
import json, re, subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / 'docs/design/bienvenida-viva-2026-12-29.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FONTS = ROOT / 'assets/fonts/prueba'
GIROS = ROOT / 'assets/fonts/PatioGiros.ttf'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
F = HERE / 'fotos-bienvenida'
HERO = ROOT / 'assets/hero'
ICON = ROOT / 'assets/images/p-app-icon-small.png'

ACC_D = '#FF6A3D'  # el acento de la app en oscuro
TXT, SEC = '#F8F8F5', 'rgba(248,248,245,0.7)'

ic = lambda name, size, color: f'<span class="ic" style="font-size:{size}px;color:{color}">&#{GLYPHS[name]};</span>'
pg = lambda code, size, color: f'<span class="pg" style="font-size:{size}px;color:{color}">&#{code};</span>'
url = lambda name: f"url('file://{F / name}')"


def nw(text):
    head, _, last = text.rpartition(' ')
    return f'{head}&nbsp;{last}' if head else text


SLIDES = [
    ('Lo que guisaron hoy, en tu&nbsp;cel',
     '<b>Fondas, taquerías y cafés</b> de tu colonia: checa <b>cuánto cuesta</b> y <b>a qué hora&nbsp;cierran</b>.'),
    ('Sigue tus&nbsp;lugares', 'Te avisamos en cuanto <b>suben su menú</b> o tienen <b>promo</b>, antes de que se&nbsp;acabe.'),
    ('Tus lugares de&nbsp;siempre',
     'Guárdalos por <b>ocasión</b> —la cita, el domingo, la quincena— y <b>pásaselos</b> a quien&nbsp;quieras.'),
]

ROSA = ('Fonda Doña Rosa', 'Jardines del Pedregal de San Ángel&nbsp;·&nbsp;350&nbsp;m',
        'Caldo de pollo, mole con arroz y agua de jamaica', '4.8 (24)', '$85', 'caldo.jpg', '')
GUERO = ('Tacos El Güero de la Portales', 'Portales Norte&nbsp;·&nbsp;1.2&nbsp;km', 'Suadero, pastor y campechanos',
         '4.6 (112)', '$60', 'suadero.jpg', 'Cierra 15:00')
N1 = ('Fonda Doña Rosa', '¡Ya hay menú! Hoy toca caldo de pollo, mole con arroz y&nbsp;más.', 'ahora', 'caldo.jpg')
N2 = ('Tacos El Güero de la Portales', '2×1 en suadero hasta las&nbsp;15:00.', 'hace 12 min', 'suadero.jpg')
N3 = ('Tamales Doña Mary', '¡Ya hay menú! Hoy toca rajas con queso, verdes y&nbsp;más.', '7:12', 'tamales.jpg')
LISTS = [('La cita', '3 lugares', ['cafe.jpg', 'concha.jpg']), ('El domingo', '5 lugares', ['tamales.jpg', 'caldo.jpg', 'comida.jpg']),
         ('Para la quincena', '8 lugares', ['tacos.jpg', 'suadero.jpg', 'comida.jpg'])]

G = dict(fondita=0xe006, tacos=0xe002, postres=0xe004, botanas=0xe005, jugos=0xe001, elotes=0xe003)
# La punta de cada gota en la pantalla (x, y), su giro y si es la elegida o uno que sigues.
PINS = [(205, 432, 'fondita', 'chosen'), (118, 352, 'tacos', ''), (292, 318, 'fondita', 'followed'), (318, 492, 'cafe', ''),
        (86, 520, 'postres', ''), (258, 592, 'botanas', ''), (150, 650, 'tacos', ''), (330, 640, 'jugos', ''),
        (62, 268, 'elotes', ''), (226, 236, 'fondita', '')]


def status(color='#fff'):
    return (f'<div class="sb" style="color:{color}"><span>13:05</span><span class="sbi">{ic("cellular", 14, color)}'
            f'{ic("wifi", 15, color)}{ic("battery-full", 24, color)}</span></div><div class="di"></div>')


def footer(i):
    dots = ''.join(f'<i class="{"on" if k == i else ""}"></i>' for k in range(3))
    return f'<div class="ft"><div class="dots">{dots}</div><div class="gb">Siguiente</div><div class="skip">Omitir</div></div>'


def framed(i, art):
    title, body = SLIDES[i]
    return (f'<div class="ph">{status()}<div class="sl"><div class="ot">{title}</div><div class="fr">{art}</div>'
            f'<div class="ob">{body}</div></div>{footer(i)}</div>')


def photo(name):
    return (f'<img class="cover" src="file://{HERO / name}"><div class="abs" '
            'style="background:linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,0) 45%,rgba(0,0,0,.55))"></div>')


def map_svg():
    minor = ''.join(f'<line x1="-300" y1="{k * 52}" x2="700" y2="{k * 52}"/>' for k in range(-6, 22))
    minor += ''.join(f'<line x1="{k * 64}" y1="-300" x2="{k * 64}" y2="1200"/>' for k in range(-6, 16))
    return ('<svg class="abs" viewBox="0 0 393 852" preserveAspectRatio="xMidYMid slice"><rect width="393" height="852" fill="#2B2C30"/>'
            '<g transform="rotate(-16 196 426)"><rect x="236" y="150" width="150" height="118" rx="6" fill="#26342A"/>'
            '<rect x="-40" y="660" width="170" height="110" rx="6" fill="#26342A"/>'
            f'<g stroke="#393A3F" stroke-width="5">{minor}</g>'
            '<g stroke="#4B4C52" stroke-width="10"><line x1="-300" y1="468" x2="700" y2="468"/><line x1="192" y1="-300" x2="192" y2="1200"/></g>'
            '<g font-family="-apple-system,system-ui" font-size="11" font-weight="600" fill="#A1A1A6">'
            '<text x="18" y="460">Eje 7 Sur</text><text x="250" y="212" fill="#6E8F74">Parque de los Venados</text></g></g>'
            '<line x1="-50" y1="760" x2="450" y2="210" stroke="#47484E" stroke-width="12"/>'
            '<text transform="translate(34 662) rotate(-47.7)" font-family="-apple-system,system-ui" font-size="11" font-weight="600" '
            'fill="#A1A1A6" dy="-9">Av. Universidad</text></svg>')


def drop(x, y, giro, kind):
    chosen = kind == 'chosen'
    size = 34 if chosen else 26
    color = '#FFFFFF' if chosen else ACC_D if kind == 'followed' else TXT
    glyph = ic('cafe-outline', 20 if chosen else 16, color) if giro == 'cafe' else pg(G[giro], 20 if chosen else 16, color)
    bg = ACC_D if chosen else 'rgba(18,19,22,0.9)'
    r = size / 2
    return (f'<div class="drop" style="left:{x - r}px;top:{y - 1.207 * size}px;width:{size}px;height:{size}px;'
            f'border-radius:{r}px {r}px {r}px 0;background:{bg}"><span class="up">{glyph}</span></div>')


def map_scene():
    return map_svg() + ''.join(drop(*pin) for pin in PINS)


def search_top():
    return (f'<div class="srch">{ic("search", 17, SEC)}<span>¿Qué se te antoja?</span><span class="av">{ic("person", 20, SEC)}</span></div>'
            f'<div class="tools"><span class="tool">{ic("options-outline", 20, TXT)}Filtros</span>'
            f'<span class="tool">{ic("list-outline", 20, TXT)}Listas</span></div>')


def place_row(name, area, today, stars, price, photo_name, closing):
    clos = f'<span>{closing}</span>' if closing else ''
    return (f'<div class="row"><div class="tile" style="background-image:{url(photo_name)}"><span class="od"><i></i></span></div>'
            f'<div class="copy"><div class="hd"><span class="nm">{nw(name)}</span><span class="prc">{price}</span></div>'
            f'<div class="ar">{area}</div><div class="today">{nw(today)}</div>'
            f'<div class="facts"><span>{ic("star", 12, SEC)}&nbsp;{stars}</span>{clos}</div></div></div>')


def notif(title, text, when, photo_name):
    return (f'<div class="ntf"><img class="ni" src="file://{ICON}"><div class="nb"><div class="nh"><b>{title}</b><span>{when}</span></div>'
            f'<div class="nt">{text}</div></div><div class="th" style="background-image:{url(photo_name)}"></div></div>')


def list_row(name, count, photos):
    stack = ''.join(f'<i style="left:{k * 7}px;top:{k * 7}px;background-image:{url(p)}"></i>' for k, p in enumerate(photos))
    return (f'<div class="row lrow"><div class="stack">{stack}</div><div class="copy"><div class="nm">{name}</div>'
            f'<div class="ar">{count}</div></div>{ic("ellipsis-horizontal", 20, SEC)}</div>')


def lists_panel():
    return (f'<div class="lhead"><span class="lt">Listas</span><span class="new">{ic("add", 18, ACC_D)}Nueva lista</span></div>'
            f'<div class="g" style="margin-top:12px">{"".join(list_row(*row) for row in LISTS)}</div>')


def scaled(inner, crop):
    return f'<div class="scr" style="transform:scale(0.8575) translateY(-{crop}px)">{inner}</div>'


# — Antes —
def before(i):
    if i == 0:
        pins = ''.join(f'<div class="halo" style="left:{l};top:{t}"><i></i></div>' for l, t in (('22%', '24%'), ('62%', '36%'), ('38%', '54%')))
        return photo('botanica-5.jpg') + pins + '<div class="artc"><div class="at">La Esquina</div><div class="as">$85 · a 300 m · abierto</div></div>'
    if i == 1:
        return (photo('botanica-1.jpg') + f'<div class="artc"><div class="nrow"><img class="nic" src="file://{ICON}"><div>'
                '<div class="at">La Esquina</div><div class="as">Publicó su menú de hoy.</div></div></div></div>')
    bars = ''.join(f'<div class="ll"><i></i><b style="width:{w}%"></b></div>' for w in (70, 55, 62))
    return photo('botanica-7.jpg') + f'<div class="artc"><div class="at">Para el viernes</div><div class="as">4 lugares</div><div class="lls">{bars}</div></div>'


# — A: la app en la foto —
def option_a(i):
    if i == 0:
        sheet = f'<div class="sheet" style="top:400px"><div class="grab"></div><div class="gl">Con menú hoy</div><div class="g">{place_row(*ROSA)}{place_row(*GUERO)}</div></div>'
        return scaled(map_scene() + search_top() + sheet, 56)
    if i == 1:
        lock = (f'<img class="cover" src="file://{HERO / "botanica-1.jpg"}"><div class="abs" style="background:rgba(0,0,0,.28)"></div>'
                '<div class="lock"><div class="date">lunes 29 de diciembre</div><div class="clock">13:05</div></div>'
                f'<div class="ntfs" style="top:250px">{notif(*N1)}{notif(*N2)}{notif(*N3)}</div>')
        return scaled(lock, 0)
    sheet = f'<div class="sheet" style="top:230px"><div class="grab"></div>{lists_panel()}</div>'
    return scaled(map_scene() + '<div class="abs" style="background:rgba(0,0,0,.35)"></div>' + search_top() + sheet, 56)


# — B: piezas reales sobre la foto —
def option_b(i):
    if i == 0:
        pins = ''.join(drop(x, y, g, k) for x, y, g, k in ((168, 170, 'fondita', 'chosen'), (82, 120, 'tacos', ''), (262, 104, 'cafe', ''),
                                                          (276, 232, 'fondita', 'followed'), (60, 236, 'postres', '')))
        return photo('botanica-5.jpg') + pins + f'<div class="artc flat">{place_row(*ROSA)}</div>'
    if i == 1:
        return photo('botanica-1.jpg') + f'<div class="ntfs" style="left:8px;right:8px;bottom:8px">{notif(*N1)}{notif(*N2)}</div>'
    return photo('botanica-7.jpg') + f'<div class="artc flat lists">{lists_panel()}</div>'


# — C: el Mapa despierta —
def option_c(i):
    title, body = SLIDES[i]
    if i == 0:
        layer = f'<div class="float" style="top:476px">{place_row(*ROSA)}</div>'
    elif i == 1:
        layer = f'<div class="ntfs" style="left:10px;right:10px;top:330px">{notif(*N1)}</div><div class="float" style="top:476px">{place_row(*ROSA)}</div>'
    else:
        layer = f'<div class="float panel" style="top:356px">{lists_panel()}</div>'
    return (f'<div class="ph">{map_scene()}<div class="abs" style="background:linear-gradient(rgba(10,11,13,.97),rgba(10,11,13,.9) 26%,rgba(10,11,13,0) 42%)"></div>'
            '<div class="abs" style="background:linear-gradient(0deg,rgba(10,11,13,.98),rgba(10,11,13,.92) 19%,rgba(10,11,13,0) 33%)"></div>'
            f'{status()}<div class="ctop"><div class="ot">{title}</div><div class="ob">{body}</div></div>{layer}{footer(i)}</div>')


def flow():
    step = lambda text, kind='': f'<span class="st {kind}">{text}</span>'
    arrow = '<span class="arr">→</span>'
    now = arrow.join([step('Bienvenida · 3 pasos'), step('Permisos'), step('Crea tu cuenta'), step('Mapa', 'end')])
    new = arrow.join([step('Bienvenida · 3 pasos'), step('Ubicación'), step('Mapa', 'end')])
    return ('<div class="h2">El camino al Mapa</div><div class="flow">'
            f'<div class="fl"><b>Hoy</b>{now}<span class="fn">{nw("«Omitir» brinca los tres pasos, pero siguen Permisos y Crea tu cuenta.")}</span></div>'
            f'<div class="fl"><b>Propuesta</b>{new}<span class="fn">{nw("Los avisos se piden al seguir tu primer lugar y la cuenta al reseñar o pedir sus avisos, como ya pasa.")}</span></div></div>')


CSS = """
@font-face{font-family:NM;src:url('file://FONTS/NeueMontreal-Regular.otf');font-weight:400}
@font-face{font-family:NM;src:url('file://FONTS/NeueMontreal-Semibold.otf');font-weight:700}
@font-face{font-family:ED;src:url('file://FONTS/EditorialNew-Regular.ttf')}
@font-face{font-family:Ion;src:url('file://VI/Fonts/Ionicons.ttf')}
@font-face{font-family:PG;src:url('file://GIROS')}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#E6E4DE;font-family:NM;padding:48px;width:max-content;font-variant-numeric:tabular-nums}
h1{font-size:34px;line-height:40px;font-weight:700;color:#141310}
.intro{font-size:17px;line-height:24px;color:#4A4843;max-width:1500px;margin-top:8px}
.grid{display:grid;grid-template-columns:repeat(4,393px);column-gap:40px;row-gap:24px;margin-top:32px;align-items:start}
.cap{font-size:15px;line-height:20px;color:#4A4843}.cap b{display:block;font-size:17px;line-height:22px;color:#141310;margin-bottom:2px}
.rowlab{grid-column:1/-1;font-size:21px;line-height:26px;color:#141310;font-weight:700;margin-top:24px}
.h2{font-size:21px;line-height:26px;color:#141310;font-weight:700;margin-top:56px}
.ic{font-family:Ion;line-height:1;display:inline-block}.pg{font-family:PG;line-height:1;display:inline-block}
.ph{width:393px;height:852px;border-radius:44px;overflow:hidden;position:relative;background:#0A0B0D;color:#F8F8F5}
.abs{position:absolute;left:0;top:0;width:100%;height:100%}
.cover{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.sb{position:absolute;top:0;left:0;right:0;height:54px;display:flex;justify-content:space-between;align-items:center;padding:16px 30px 0 52px;font-family:-apple-system,system-ui;font-weight:600;font-size:17px;z-index:9}
.sbi{display:flex;gap:6px;align-items:center}
.di{position:absolute;top:11px;left:134px;width:125px;height:37px;border-radius:19px;background:#000;z-index:10}
.sl{position:absolute;left:0;right:0;top:0;bottom:163px;padding:87px 28px 8px;display:flex;flex-direction:column}
.ot{font-family:ED;font-size:26px;line-height:33px;color:#fff;text-align:center}
.fr{flex:1;margin:24px 0;border-radius:26px;overflow:hidden;position:relative;background:#161618}
.ob{font-size:15px;line-height:20px;color:rgba(248,248,245,0.7);text-align:center}.ob b{color:#fff;font-weight:700}
.ft{position:absolute;left:28px;right:28px;bottom:46px;z-index:8}
.dots{display:flex;justify-content:center;gap:8px;margin-bottom:16px}.dots i{width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.28)}.dots i.on{background:#fff}
.gb{height:50px;border-radius:12.5px;background:rgba(255,255,255,0.12);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;color:#fff;font-size:17px;font-weight:700}
.skip{height:44px;display:flex;align-items:center;justify-content:center;color:rgba(248,248,245,0.7);font-size:16px}
.halo{position:absolute;width:24px;height:24px;border-radius:12px;background:rgba(242,97,47,0.28);display:flex;align-items:center;justify-content:center}.halo i{width:12px;height:12px;border-radius:6px;background:#F2612F}
.artc{position:absolute;left:8px;right:8px;bottom:8px;border-radius:18px;padding:12px;background:rgba(20,20,22,0.35);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.2);overflow:hidden}
.artc.flat{padding:0;background:rgba(20,20,22,0.55)}.artc.lists{padding-bottom:0}.artc.lists .g{margin:12px 0 0;border:0;border-radius:0;background:transparent}
.at{font-size:15px;line-height:20px;font-weight:700;color:#fff}.as{margin-top:2px;font-size:13px;line-height:18px;color:rgba(255,255,255,0.72)}
.nrow{display:flex;gap:12px;align-items:center}.nic{width:34px;height:34px;border-radius:8px}
.lls{margin-top:8px;display:flex;flex-direction:column;gap:8px}.ll{display:flex;align-items:center;gap:8px}.ll i{width:6px;height:6px;border-radius:3px;background:#F2612F}.ll b{height:6px;border-radius:3px;background:rgba(255,255,255,0.32)}
.drop{position:absolute;display:flex;align-items:center;justify-content:center;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,0.24)}.drop .up{transform:rotate(45deg);display:flex}
.scr{position:absolute;left:0;top:0;width:393px;height:852px;transform-origin:0 0}
.srch{position:absolute;left:16px;right:16px;top:62px;height:48px;border-radius:24px;background:rgba(36,37,41,0.72);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;gap:8px;padding:0 4px 0 16px;font-size:17px;color:rgba(248,248,245,0.5)}
.srch .av{margin-left:auto;width:40px;height:40px;border-radius:20px;background:rgba(118,118,128,0.24);display:flex;align-items:center;justify-content:center}
.tools{position:absolute;left:16px;right:16px;top:122px;display:flex;gap:8px}
.tool{height:36px;border-radius:18px;padding:0 14px 0 10px;display:flex;align-items:center;gap:6px;background:rgba(36,37,41,0.72);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.2);font-size:15px;color:#F8F8F5}
.sheet{position:absolute;left:0;right:0;bottom:0;border-radius:26px 26px 0 0;background:#141518;border-top:1px solid rgba(255,255,255,0.2)}
.grab{width:36px;height:5px;border-radius:3px;background:rgba(255,255,255,0.3);margin:6px auto 0}
.gl{font-size:13px;line-height:18px;font-weight:700;margin:16px 0 8px 28px;color:#F8F8F5}
.g{margin:0 16px;border-radius:18px;background:#1B1C20;border:1px solid rgba(255,255,255,0.12);overflow:hidden}
.row{display:flex;gap:12px;padding:12px;text-align:left}.lrow{align-items:center}
.tile{width:44px;height:44px;border-radius:11px;flex:none;position:relative;background-size:cover;background-position:center}
.tile .od{position:absolute;top:-3px;right:-3px;width:12px;height:12px;display:flex;align-items:center;justify-content:center}.tile .od i{width:7px;height:7px;border-radius:4px;background:#30D158}
.copy{flex:1;min-width:0}.hd{display:flex;gap:8px}.nm{flex:1;font-size:17px;line-height:21px;font-weight:700;color:#F8F8F5}.prc{font-size:15px;line-height:21px;color:#F8F8F5;flex:none}
.ar{font-size:13px;line-height:18px;margin-top:2px;color:rgba(248,248,245,0.7)}.today{font-size:15px;line-height:20px;margin-top:4px;color:#F8F8F5}
.facts{display:flex;justify-content:space-between;font-size:12px;line-height:16px;margin-top:4px;color:rgba(248,248,245,0.7)}
.ntfs{position:absolute;left:10px;right:10px;display:flex;flex-direction:column;gap:8px}
.ntf{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:22px;background:rgba(44,44,46,0.66);backdrop-filter:blur(24px);font-family:-apple-system,system-ui;color:#fff;text-align:left}
.ntf .ni{width:38px;height:38px;border-radius:9px;flex:none}.ntf .nb{flex:1;min-width:0}
.ntf .nh{display:flex;justify-content:space-between;gap:8px;font-size:15px;line-height:20px}.ntf .nh b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ntf .nh span{flex:none;font-size:13px;color:rgba(255,255,255,0.55)}
.ntf .nt{font-size:15px;line-height:20px}.ntf .th{width:40px;height:40px;border-radius:8px;flex:none;background-size:cover;background-position:center}
.lock .date{position:absolute;top:74px;left:0;right:0;text-align:center;font-family:-apple-system,system-ui;font-size:20px;font-weight:600;color:rgba(255,255,255,0.86)}
.lock .clock{position:absolute;top:92px;left:0;right:0;text-align:center;font-family:-apple-system,system-ui;font-size:92px;line-height:110px;font-weight:700;color:rgba(255,255,255,0.94);letter-spacing:-2px}
.lhead{display:flex;align-items:center;justify-content:space-between;padding:12px 16px 0 28px}.artc .lhead{padding:12px 12px 0}
.lt{font-size:17px;line-height:22px;font-weight:700;color:#F8F8F5}.new{display:flex;align-items:center;gap:2px;font-size:16px;line-height:21px;font-weight:700;color:ACCD}
.stack{width:44px;height:44px;flex:none;position:relative}.stack i{position:absolute;width:30px;height:30px;border-radius:8px;background-size:cover;background-position:center;border:2px solid #1B1C20}
.ctop{position:absolute;top:87px;left:28px;right:28px;z-index:7}.ctop .ob{margin-top:8px}
.float{position:absolute;left:16px;right:16px;border-radius:18px;background:rgba(27,28,32,0.86);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.2);overflow:hidden;z-index:6}
.float.panel{padding-bottom:12px}.float.panel .lhead{padding:12px 12px 0}.float.panel .g{margin:12px 0 0;border:0;border-radius:0;background:transparent}
.flow{margin-top:16px;display:flex;flex-direction:column;gap:16px}.fl{display:flex;align-items:center;gap:10px;font-size:17px;line-height:22px;color:#141310}.fl b{width:110px;flex:none}
.st{padding:8px 14px;border-radius:10px;background:#fff;border:1px solid rgba(0,0,0,0.12)}.st.end{background:#141310;color:#fff}.arr{color:#8A8780}.fn{margin-left:12px;font-size:15px;line-height:20px;color:#4A4843;max-width:560px}
""".replace('FONTS', str(FONTS)).replace('VI', str(VI)).replace('GIROS', str(GIROS)).replace('ACCD', ACC_D)


def build():
    caps = [('Antes', 'Dibujos sobre la foto: se leen de ejemplo y no venden.'),
            ('A · La app en la foto', 'Cada paso enseña una pantalla de verdad recortada en el marco: el Mapa con lo de hoy, la pantalla '
             'bloqueada con los avisos y tus listas. Sale la foto de plantas: reabre la pareja botánica de la entrada y la bienvenida.'),
            ('B · Piezas sobre la foto', 'La foto de plantas se queda y encima van piezas reales a su tamaño: los pines, la fila con lo de '
             'hoy y su foto, los avisos como llegan y tus listas. No reabre nada.'),
            ('C · El Mapa despierta', 'Sin marco: el fondo es el Mapa y cada paso le agrega una capa (la fila, el aviso, tus listas); al '
             'terminar ya estás ahí y se puede tocar, como pide Apple. Reabre la botánica y es la que más se construye.')]
    labels = ['1 · Lo que guisaron hoy, en tu cel', '2 · Sigue tus lugares', '3 · Tus lugares de siempre']
    cells = ''.join(f'<div class="cap"><b>{b}</b>{nw(t)}</div>' for b, t in caps)
    for i, label in enumerate(labels):
        cells += f'<div class="rowlab">{label}</div>'
        cells += framed(i, before(i)) + framed(i, option_a(i)) + framed(i, option_b(i)) + option_c(i)
    intro = ('Parco: «que sí se vea viva la app». El copy es el tuyo y son los mismos tres pasos; cambia lo que enseña cada uno. '
             'Comida, precios y horarios de ejemplo, con nombres inventados y la colonia más larga.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>La bienvenida, viva</h1>'
            f'<div class="intro">{nw(intro)}</div><div class="grid">{cells}</div>{flow()}'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = HERE / 'bienvenida_viva.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 4 + 40 * 3
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=4000', f'--window-size={width},3000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=4000', f'file://{page}'], check=True, capture_output=True)
    print('ok', OUT, width, height)


if __name__ == '__main__':
    build()
