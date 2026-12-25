#!/usr/bin/env python3
"""Still del 24 dic 2026: las cuatro piezas para redes cuya dirección aprobó Parco, con sus casos de largo.
Van en el orden que pesó con Jev (docs/research/MERCADO_2026-12-24.md): la captura del Mapa de tu colonia,
el cartel con QR para la puerta, el menú para Estados de WhatsApp (ya existe: el póster de Compartir) y la
lista de una creadora. Lugares y personas de ejemplo; el texto de marca lo escribe Parco.
Uso: python3 docs/design/contenido-redes-2026-12-24/piezas.py y render.sh con la ruta completa del html."""
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / 'assets/fonts/prueba'
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
GIROS = ROOT / 'assets/fonts/PatioGiros.ttf'
IMG = ROOT / 'artifacts/img/listas'
LOGO_W, LOGO_K = ROOT / 'assets/images/logo-blanco.png', ROOT / 'assets/images/logo-negro.png'
MARK_K = ROOT / 'assets/images/p-mark-negro.png'
BOTANICA = ROOT / 'assets/hero/botanica-3.jpg'
QR = HERE / 'qr.png'
if not QR.exists():  # dominio de ejemplo: quehayhoy.mx todavía no está comprado
    subprocess.run(['node', '/private/tmp/claude-501/s/740262877868/scratchpad/qr.cjs',
                    'https://quehayhoy.mx/cocina-dona-mary', str(QR)], check=True, capture_output=True)

INK, SOFT, MUTE, BONE, ACCENT = '#111214', '#4A4A47', '#8A8A85', '#F8F8F5', '#F2612F'
APP = dict(land='#e9e8e0', road='#ffffff', park='#dde0d4', glass='rgba(255,255,255,0.62)', line='rgba(0,0,0,0.12)',
           edge='rgba(0,0,0,0.20)', sheet='rgba(248,248,245,0.94)', drop='rgba(255,255,255,0.94)', shadow='rgba(0,0,0,0.12)',
           grab='rgba(0,0,0,0.10)', fill='rgba(118,118,128,0.12)')
DATE = 'Martes 12 de enero'


def nw(text):
    """Cero viudas: la última palabra nunca va sola y «80 %» no se parte."""
    text = text.replace(' %', '\u00a0%')
    head, sep, tail = text.rpartition(' ')
    return f'{head}\u00a0{tail}' if sep else text


def ic(code, size, color, fam='i'):
    return f'<span class="{fam}" style="font-size:{size}px;line-height:{size}px;color:{color}">&#x{code:x};</span>'


def photo(name):
    return f"background-image:url('file://{IMG / name}')"


PAIR = '<div class="pair"><div class="b32">¿Qué hay hoy?</div><div class="b21">Saaaaaaabes.</div></div>'

# ── 1 · La captura del Mapa de tu colonia ────────────────────────────────────────────────────────────
# El teléfono de verdad (375 de ancho), a 0.72. El panel enseña solo filas enteras y el mapa toma el resto.
S, VIEW_TOP, FIELD_BOTTOM, CHROME, MIN_MAP = 0.72, 47, 105, 51, 56


def row_height(dish, area):
    # 12 + 21 + 2 + 18 + 2 + 18 + 12; el platillo de más de 25 letras y la colonia de más de 30 bajan de renglón.
    return 85 + (21 if len(dish) > 25 else 0) + (18 if len(area) > 30 else 0)


def app_map():
    s = [f'<svg width="375" height="760" style="position:absolute;left:0;top:-{VIEW_TOP}px"><rect width="375" height="760" fill="{APP["land"]}"/>',
         f'<rect x="196" y="112" width="96" height="58" rx="6" fill="{APP["park"]}"/>']
    s += [f'<line x1="{x}" y1="0" x2="{x + 22}" y2="760" stroke="{APP["road"]}" stroke-width="3"/>' for x in range(14, 375, 50)]
    s += [f'<line x1="0" y1="{y}" x2="375" y2="{y - 12}" stroke="{APP["road"]}" stroke-width="3"/>' for y in range(40, 760, 64)]
    s += [f'<line x1="0" y1="146" x2="375" y2="130" stroke="{APP["road"]}" stroke-width="10"/>',
          f'<line x1="30" y1="0" x2="44" y2="760" stroke="{APP["road"]}" stroke-width="10"/>', '</svg>']
    pins = ''.join(f'<div class="drop" style="left:{x - 14}px;top:{y - 14 - VIEW_TOP}px"><div class="up">{ic(0xe006, 17, INK, "g")}</div></div>'
                   for x, y in ((92, 130), (170, 150), (246, 128), (318, 148)))
    return ''.join(s) + pins


def piece_map(colonia, query, rows):
    full = f'{colonia} · martes 13:00'
    two = len(full) > 42  # no cabe en un renglón: la hora baja al suyo, nunca se corta
    ctx = f'<div class="ctx">{nw(colonia)}</div><div class="ctx">martes 13:00</div>' if two else f'<div class="ctx">{full}</div>'
    top = 24 + 39 + 2 + 26 + 10 + (40 if two else 20) + 12
    view_h = (450 - top) / S
    shown, used = [], 0
    for r in rows:
        h = row_height(r[0], r[3])
        if view_h + VIEW_TOP - CHROME - used - h - FIELD_BOTTOM < MIN_MAP:
            break
        shown.append(r)
        used += h
    body = ''.join(
        f'<div class="arow"><div class="atile" style="{photo(img)}"></div><div class="atx">'
        f'<div class="ahd"><span class="adn">{nw(d)}</span><span class="adp">{p}</span></div>'
        f'<div class="apl">{nw(place)}</div><div class="aloc"><span class="aarea">{area}</span><span>·</span><span class="adist">{dist}</span></div></div></div>'
        for d, p, place, area, dist, img in shown)
    field = (f'<div class="sf"><div class="ctl">{ic(0xf229, 20, INK)}</div><span class="typed">{query}</span><span style="flex:1"></span>'
             f'<div class="ctl">{ic(0xf24b, 20, SOFT)}</div></div>')
    sheet = f'<div class="asheet"><div class="agrab"></div><div class="ahead">{len(rows)} resultados</div><div class="abox">{body}</div></div>'
    return (f'<div class="pc p1">{PAIR}<img class="logo1" src="file://{LOGO_W}">{ctx}'
            f'<div class="shot" style="top:{top}px;height:{450 - top}px"><div class="screen" style="height:{view_h:.1f}px">{app_map()}{field}{sheet}</div></div></div>')


MOLE = [('Pollo en mole', '$95', 'Cocina Doña Mary', 'Ampliación Granada', '120 m', 'lugar-1.jpg'),
        ('Enmoladas de pollo', '$85', 'Fonda La Cerrada', 'Granada', '250 m', 'lugar-2.jpg'),
        ('Mole poblano con arroz', '$110', 'El Rincón de Andrómaco', 'Nuevo Polanco', '300 m', 'lugar-3.jpg')]
CHILES = [('Chiles rellenos de queso con arroz y frijoles', '$95', 'Cocina Económica La Esperanza', 'Jardines del Pedregal de San Ángel', '1.2 km', 'lugar-3.jpg'),
          ('Chiles en nogada', '$185', 'Fonda Doña Lupe', 'Jardines del Pedregal', '1.4 km', 'lugar-1.jpg'),
          ('Chile relleno', '$90', 'Lupita', 'San Ángel', '2 km', 'lugar-2.jpg')]


# ── 2 · El cartel con QR para la puerta (carta, para imprimir) ─────────────────────────────────────────
def piece_qr(name):
    size = 'b21' if len(name) > 20 else 'b26'
    return (f'<div class="pc p2"><div class="band" style="background-image:linear-gradient(rgba(0,0,0,0) 25%,rgba(0,0,0,.62)),url(\'file://{BOTANICA}\')">{PAIR}</div>'
            f'<div class="qbody"><div class="{size}">{nw(name)}</div><div class="qsub">{nw("Síguenos en Patio y entérate qué hay hoy")}</div>'
            f'<div class="qrow"><img src="file://{QR}" class="qr"><div class="qhow">{nw("Apunta la cámara de tu celular")}</div></div></div>'
            f'<img class="logo2" src="file://{LOGO_K}"></div>')


# ── 3 · Tu menú para Estados de WhatsApp: el póster de Compartir, tal cual ──────────────────────────────
MENU = [('Primer tiempo', [('Sopa de fideo', ''), ('Arroz rojo', '')]),
        ('Segundo tiempo', [('Pollo en mole', 'Con arroz y frijoles'), ('Bistec a la mexicana', ''), ('Chiles rellenos', 'De queso, capeados')]),
        ('Postre', [('Gelatina de leche', '')])]
MENU_LONG = [('Primer tiempo', [('Consomé de pollo con verduras y arroz', '')]),
             ('Segundo tiempo', [('Chiles rellenos de queso con arroz y frijoles', 'Capeados, en caldillo de jitomate'),
                                 ('Milanesa de res empanizada con papas a la francesa', '')])]


def poster(name, prices, sections):
    head = f'<div class="pprice"><span>{prices[0][0]}</span><span class="b21">{prices[0][1]}</span></div>'
    plist = ('' if len(prices) == 1 else '<div class="msec"><div class="sec">Precios</div>' +
             ''.join(f'<div class="mrow"><span class="mn">{nw(a)}</span><span class="mp">{b}</span></div>' for a, b in prices) + '</div>')
    body = ''.join(f'<div class="msec"><div class="sec">{t}</div>' + ''.join(
        f'<div class="mrow"><div><div class="mn">{nw(n)}</div>{f"<div class=md>{nw(d)}</div>" if d else ""}</div></div>' for n, d in dishes) + '</div>'
        for t, dishes in sections)
    return (f'<div class="poster"><div class="phead"><div class="pdate">{DATE}</div><div class="{"b26" if len(name) > 20 else "b32"}">{nw(name)}</div>{head}</div>'
            f'<div class="mcard">{plist}{body}</div><div class="pfoot"><img src="file://{MARK_K}" class="pmark">{nw("¿Qué hay hoy? Saaaaaaabes.")}</div></div>')


def piece_status(name, prices, sections, fixed=True):
    frame = 'height:640px' if fixed else 'padding:28px 14px 16px'
    return f'<div class="pc p3" style="{frame}"><div class="bars"><i></i><i></i></div>{poster(name, prices, sections)}</div>'


# ── 4 · La lista de una creadora ───────────────────────────────────────────────────────────────────────
CAFES = [('Café Andrómaco', '$45', 'Granada', '200 m'), ('Molienda', '$58', 'Polanco', '650 m'), ('Tueste de Barrio', '$52', 'Polanco', '900 m'),
         ('La Taza Larga', '$40', 'Anáhuac', '1.1 km'), ('Grano y Pan', '$62', 'Polanco', '1.4 km')]
CAFES_LONG = [('Café de Especialidad Tueste y Molienda', '$52', 'Roma Norte', '300 m'), ('La Taza Larga', '$40', 'Roma Sur', '1.1 km'),
              ('Molienda', '$58', 'Condesa', '650 m'), ('Grano y Pan', '$62', 'Roma Norte', '1.4 km')]


def piece_list(title, who, cafes):
    rows = ''.join(f'<div class="lrow"><div class="ltile">{ic(0xf1ca, 20, INK)}</div><div class="atx"><div class="ahd"><span class="ln">{nw(n)}</span>'
                   f'<span class="lp">{p}</span></div><div class="lm">{area} · {dist}</div></div></div>' for n, p, area, dist in cafes)
    return (f'<div class="pc p4"><div class="who"><div class="av" style="{photo("cara-4.jpg")}"></div><span><b>{who}</b> en\u00a0Patio</span></div>'
            f'<div class="{"b21" if len(title) > 40 else "b26"} ltitle">{nw(title)}</div><div class="lbox">{rows}</div>'
            f'<div class="foot4"><img src="file://{LOGO_K}" class="logo4"><span>{nw("¿Qué hay hoy? Saaaaaaabes.")}</span></div></div>')


css = f"""@font-face{{font-family:Monument;src:url('file://{FONTS / 'Monument-Black.otf'}')}}
@font-face{{font-family:NM;src:url('file://{FONTS / 'NeueMontreal-Regular.otf'}');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS / 'NeueMontreal-Semibold.otf'}');font-weight:600 900}}
@font-face{{font-family:Ion;src:url('file://{ION}')}}@font-face{{font-family:Giros;src:url('file://{GIROS}')}}
body{{margin:0;background:#e9e7e2;font-family:NM,-apple-system,sans-serif;color:{INK}}}.i{{font-family:Ion}}.g{{font-family:Giros}}
.wrap{{padding:28px 32px}}.title{{font-size:20px;font-weight:700;color:#292929}}.sub{{font-size:14px;line-height:20px;color:#5a5a55;margin:4px 0 20px;max-width:1500px}}
.grid{{display:flex;gap:28px;align-items:flex-start}}.cell{{width:360px}}
.cap{{margin-top:12px}}.ct{{font-size:15px;line-height:20px;font-weight:700;color:#292929}}.cs{{font-size:13px;line-height:18px;color:#5a5a55;margin-top:4px}}
.lbl{{font-size:12px;line-height:16px;color:#6a6a65;margin:16px 0 6px}}
.b32{{font-family:Monument;font-size:32px;line-height:39px}}.b26{{font-family:Monument;font-size:26px;line-height:32px}}.b21{{font-family:Monument;font-size:21px;line-height:26px}}
.pair{{display:flex;flex-direction:column;gap:2px}}
.pc{{width:360px;position:relative;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08);box-sizing:border-box}}
.p1{{height:450px;background:{ACCENT};padding:24px 24px 0;color:#fff}}.logo1{{position:absolute;right:24px;top:72px;height:12px}}
.ctx{{font-size:15px;line-height:20px}}.logo1+.ctx{{margin-top:10px}}
.shot{{position:absolute;left:45px;width:270px;overflow:hidden;border-radius:26px 26px 0 0;box-shadow:0 10px 30px rgba(0,0,0,.28)}}
.screen{{position:relative;width:375px;transform:scale({S});transform-origin:0 0;overflow:hidden;color:{INK}}}
.drop{{position:absolute;width:28px;height:28px;border-radius:14px 14px 14px 0;transform:rotate(-45deg);background:{APP['drop']};box-shadow:0 3px 6px {APP['shadow']};display:flex;align-items:center;justify-content:center}}.up{{transform:rotate(45deg);display:flex}}
.sf{{position:absolute;left:16px;right:16px;top:{55 - VIEW_TOP}px;height:50px;border-radius:12.5px;display:flex;align-items:center;padding:0 3px;background:{APP['glass']};box-shadow:inset 0 0 0 1px {APP['line']};backdrop-filter:blur(12px);box-sizing:border-box}}
.ctl{{width:44px;height:48px;display:flex;align-items:center;justify-content:center;flex:none}}.typed{{font-size:16px;line-height:21px}}
.asheet{{position:absolute;left:0;right:0;bottom:0;background:{APP['sheet']};border:1px solid {APP['edge']};border-bottom:0;border-radius:26px 26px 0 0}}
.agrab{{width:36px;height:4px;border-radius:2px;background:{APP['grab']};margin:8px auto}}.ahead{{padding:4px 28px 8px;font-size:13px;line-height:18px;font-weight:700;color:{SOFT}}}
.abox{{margin:0 16px;background:#fff;border:1px solid {APP['line']};border-bottom:0;border-radius:18px 18px 0 0}}
.arow{{display:flex;gap:12px;padding:12px;align-items:flex-start}}.atile{{width:44px;height:44px;border-radius:11px;background-size:cover;background-position:center;flex:none}}
.atx{{flex:1;min-width:0}}.ahd{{display:flex;gap:8px;align-items:flex-start}}.adn{{flex:1;font-size:16px;line-height:21px;font-weight:700}}.adp{{width:44px;text-align:right;font-size:16px;line-height:21px}}
.apl{{font-size:13px;line-height:18px;font-weight:700;margin-top:2px}}.aloc{{display:flex;gap:4px;margin-top:2px;font-size:13px;line-height:18px;color:{SOFT}}}.aarea{{flex-shrink:1;min-width:0}}.adist{{flex:none}}
.p2{{height:466px;background:#fff}}.band{{height:150px;background-size:cover;background-position:center 42%;position:relative;color:#fff}}.band .pair{{position:absolute;left:24px;bottom:16px}}
.qbody{{padding:22px 24px 0}}.qsub{{font-size:15px;line-height:20px;color:{SOFT};margin-top:6px}}
.qrow{{display:flex;align-items:center;gap:16px;margin-top:18px}}.qr{{width:132px;height:132px;image-rendering:pixelated;flex:none;margin-left:-6px}}
.qhow{{font-size:15px;line-height:20px;color:{SOFT}}}.logo2{{position:absolute;left:24px;bottom:20px;height:12px}}
.p3{{background:#0b0b0b;display:flex;align-items:center;justify-content:center;padding:0 14px}}
.bars{{position:absolute;left:10px;right:10px;top:10px;display:flex;gap:4px}}.bars i{{flex:1;height:2.5px;border-radius:2px;background:rgba(255,255,255,.4)}}.bars i:first-child{{background:#fff}}
.poster{{width:332px;background:{BONE};border-radius:22px;overflow:hidden}}.phead{{padding:20px 22px 12px}}
.pdate{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin-bottom:4px}}
.pprice{{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;font-size:15px;line-height:20px;color:{SOFT}}}.pprice .b21{{color:{INK}}}
.mcard{{margin:0 14px;padding:12px;background:#fff;border-radius:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}}
.sec{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin-bottom:4px}}.msec+.msec{{margin-top:14px}}
.mrow{{display:flex;justify-content:space-between;gap:12px;padding:3px 0}}.mn{{font-size:15px;line-height:20px;font-weight:700}}.mp{{font-size:15px;line-height:20px;font-weight:700}}.md{{font-size:13px;line-height:18px;color:{SOFT}}}
.pfoot{{display:flex;justify-content:center;align-items:center;gap:8px;padding:14px;font-size:12px;line-height:16px;color:{MUTE}}}.pmark{{width:22px;height:10px;opacity:.45}}
.p4{{height:450px;background:{BONE};padding:20px 24px}}.ltitle{{margin:10px 0 12px}}
.who{{display:flex;align-items:center;gap:8px;font-size:13px;line-height:18px;color:{SOFT}}}.who b{{color:{INK};font-weight:700}}.av{{width:28px;height:28px;border-radius:14px;background-size:cover;background-position:center;flex:none}}
.lbox{{background:#fff;border-radius:18px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);overflow:hidden}}
.lrow{{display:flex;gap:10px;padding:8px 10px;align-items:center}}.ltile{{width:36px;height:36px;border-radius:9px;background:{APP['fill']};display:flex;align-items:center;justify-content:center;flex:none}}
.ln{{flex:1;font-size:15px;line-height:20px;font-weight:700}}.lp{{font-size:15px;line-height:20px}}.lm{{font-size:12px;line-height:16px;color:{SOFT}}}
.foot4{{position:absolute;left:24px;right:24px;bottom:16px;display:flex;align-items:center;gap:8px;font-size:12px;line-height:16px;color:{MUTE}}}.logo4{{height:11px;opacity:.8}}"""


def cap(t, s):
    return f'<div class="cap"><div class="ct">{nw(t)}</div><div class="cs">{nw(s)}</div></div>'


def lbl(t):
    return f'<div class="lbl">{nw(t)}</div>'


cols = [
    piece_map('Nuevo Polanco', 'mole', MOLE)
    + cap('1 · «¿Qué hay hoy?» de tu colonia', 'La captura del Mapa con los menús de hoy y sus precios, de lunes a viernes a las 12:30, para el grupo de la oficina. Jev: 66 % de los comensales; oficina, 80 %; home office, 84 %.')
    + lbl('Límite: la colonia más larga baja a su renglón y el platillo largo también; el panel enseña las filas que caben enteras y el mapa toma el resto.')
    + piece_map('Jardines del Pedregal de San Ángel', 'chiles', CHILES),
    piece_qr('Cocina Doña Mary')
    + cap('2 · El cartel con QR para la puerta', 'Sale al darse de alta, listo para imprimir en carta; el QR abre su ficha. Jev: 65 % de los negocios lo compartiría. Necesita un enlace web: hoy los enlaces son patio:// y sin la app no abren.')
    + lbl('Nombre de 29 letras (el máximo es 30): baja a 21 y a dos renglones.')
    + piece_qr('Cocina Económica La Esperanza'),
    piece_status('Cocina Doña Mary', (('Comida corrida', '$95'),), MENU)
    + cap('3 · Tu menú para Estados de WhatsApp', 'Ya existe: es el póster de Compartir, de 1080 de ancho (29 nov, opción B). Sale al publicar. Jev: 32 % de los negocios.')
    + lbl('Nombre de 29 letras, dos precios y platillos largos: nada se corta.')
    + piece_status('Cocina Económica La Esperanza', (('Comida corrida', '$95'), ('Con agua y postre', '$110')), MENU_LONG, fixed=False),
    piece_list('5 cafés para trabajar en Polanco', 'Fer G.', CAFES)
    + cap('4 · La lista de una creadora', 'Una lista de Patio contada por quien la armó; el enlace abre la lista. Para cafés, una por semana. Jev: 86 % de quienes buscan cafés bajaría la app por una.')
    + lbl('Título, nombre de quien la armó y café en su límite: bajan de renglón; caben las filas enteras.')
    + piece_list('7 cafés con enchufe y buen wifi para trabajar en la Roma Norte', 'María Guadalupe del Socorro Josefina H.', CAFES_LONG),
]
cells = ''.join(f'<div class="cell">{c}</div>' for c in cols)
sub = nw('En el orden que pesó con Jev y la investigación de mercado (docs/research/MERCADO_2026-12-24.md). El par «¿Qué hay hoy?» '
         'y «Saaaaaaabes.» va junto en todas. Lugares y personas de ejemplo; el texto de marca lo escribe Parco.')
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body data-size="1612x1420"><div class="wrap">'
        f'<div class="title">Piezas para redes: lo que se publica primero</div><div class="sub">{sub}</div>'
        f'<div class="grid">{cells}</div></div></body></html>')
(HERE / 'piezas.html').write_text(html)
print(HERE / 'piezas.html')
