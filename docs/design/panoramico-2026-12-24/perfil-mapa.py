#!/usr/bin/env python3
"""Still del 24 dic 2026: «Sus lugares en el mapa», paso a paso, desde el perfil de alguien.
El botón junto a «Seguir» lleva al Mapa de siempre con la persona como token del buscador
(Apple, Search fields: «filtering by a specific contact in Mail»).
Uso: python3 docs/design/panoramico-2026-12-24/perfil-mapa.py && zsh render.sh perfil-mapa.html ../mapa-de-alguien-2026-12-24.png"""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
GIROS = ROOT / 'assets/fonts/PatioGiros.ttf'
CARA = ROOT / 'artifacts/img/listas/cara-2.jpg'
L1, L2, L3 = (ROOT / f'artifacts/img/listas/lugar-{i}.jpg' for i in (1, 2, 3))
W, H = 375, 760
LIGHT = dict(land='#e9e8e0', road='#ffffff', park='#dde0d4', label='#8c8c84', text='#111214', sec='#4A4A47', mute='#8A8A85', accent='#F2612F',
             fill='rgba(118,118,128,0.12)', line='rgba(0,0,0,0.12)', edge='rgba(0,0,0,0.20)', glass='rgba(255,255,255,0.62)', surface='#FFFFFF',
             bg='#F8F8F5', sheet='rgba(248,248,245,0.94)', drop='rgba(255,255,255,0.94)', shadow='rgba(0,0,0,0.12)', dotgray='#8E8E93',
             open='#15803D', closing='#B88600', closed='#8A8A85', grab='rgba(0,0,0,0.12)')
DARK = dict(land='#191a1b', road='#262626', park='#232424', label='#5a5a52', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)',
            accent='#FF6A3D', fill='rgba(118,118,128,0.24)', line='rgba(255,255,255,0.12)', edge='rgba(255,255,255,0.20)', glass='rgba(20,20,22,0.55)',
            surface='#1B1C20', bg='#0A0B0D', sheet='rgba(16,17,20,0.94)', drop='rgba(18,19,22,0.90)', shadow='rgba(0,0,0,0.24)', dotgray='#AEAEB2',
            open='#30D158', closing='#FFD60A', closed='rgba(248,248,245,0.5)', grab='rgba(255,255,255,0.16)')
GLYPH = {'fondita': ('g', 0xe006), 'tacos': ('g', 0xe002), 'postres': ('g', 0xe004), 'bar': ('i', 0xf635), 'cafe': ('i', 0xf1ca), 'antojitos': ('i', 0xf2f0)}

def ic(code, size, color, fam='i', extra=''):
    return f'<span class="{fam}" style="font-size:{size}px;line-height:{size}px;color:{color};{extra}">&#x{code:x};</span>'

def glyph(name, size, color):
    fam, code = GLYPH[name]
    return ic(code, size, color, fam)

def mapbg(t):
    s = [f'<svg width="{W}" height="{H}" style="position:absolute;left:0;top:0"><rect width="{W}" height="{H}" fill="{t["land"]}"/>',
         f'<rect x="196" y="300" width="96" height="80" rx="6" fill="{t["park"]}"/>']
    for x in range(14, W, 50): s.append(f'<line x1="{x}" y1="0" x2="{x+22}" y2="{H}" stroke="{t["road"]}" stroke-width="3"/>')
    for y in range(40, H, 64): s.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y-12}" stroke="{t["road"]}" stroke-width="3"/>')
    s.append(f'<line x1="0" y1="286" x2="{W}" y2="270" stroke="{t["road"]}" stroke-width="10"/>')
    s.append(f'<line x1="30" y1="0" x2="44" y2="{H}" stroke="{t["road"]}" stroke-width="10"/>')
    s.append(f'<text x="190" y="298" font-size="10" fill="{t["label"]}" transform="rotate(-2.4 190 298)">Álvaro Obregón</text>')
    s.append(f'<text x="54" y="380" font-size="10" fill="{t["label"]}" transform="rotate(87 54 380)">Insurgentes</text>')
    s.append('</svg>')
    return ''.join(s)

def drop(t, x, y, giro, hot=False):
    return (f'<div class="drop" style="left:{x-14}px;top:{y-14}px;background:{t["drop"]};box-shadow:0 3px 6px {t["shadow"]}">'
            f'<div class="up">{glyph(giro, 17, t["accent"] if hot else t["text"])}</div></div>')

def dot(t, x, y, hot=False):
    return f'<div class="dot" style="left:{x-5}px;top:{y-5}px;background:{t["accent"] if hot else t["text"]};box-shadow:0 1px 3px {t["shadow"]}"></div>'

def tap(x, y, label=''):
    return f'<div class="tap" style="left:{x-20}px;top:{y-20}px"></div>'

def status(t):
    return f'<div class="status" style="color:{t["text"]}">9:41</div>'

def token(t, name, size=15, icon=None):
    lead = (f'<div class="tav" style="background:{t["fill"]}">{ic(icon, 13, t["text"])}</div>' if icon else
            f'<div class="tav" style="background-image:url(\'file://{CARA}\')"></div>')
    return (f'<div class="tok" style="background:{t["fill"]}">{lead}'
            f'<span style="font-size:{size}px;line-height:{round(size*1.34)}px;color:{t["text"]}">{name}</span></div>')

def field(t, inner, closed=False, width=None):
    w = f'width:{width}px;position:relative;' if width else ''
    return (f'<div class="sf" style="{w}background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["line"]}">{inner}</div>')

def search_active(t, name='Arturo M.', text='', size=15, icon=None):
    typed = f'<span class="typed" style="color:{t["text"]}">{text}</span>' if text else ''
    return (f'<div class="ctl">{ic(0xf229, 20, t["text"])}</div>{token(t, name, size, icon)}{typed}<div style="flex:1"></div>'
            f'<div class="ctl">{ic(0xf24b, 20, t["sec"])}</div>')

def search_closed(t):
    return f'<div class="ctl">{ic(0xf563, 20, t["sec"])}</div><span class="phd" style="color:{t["sec"]}">¿Qué se te antoja?</span>'

def chips(t, open_on=False):
    g = f'background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["line"]}'
    ab = (f'<div class="pill" style="background:{t["accent"]}">{ic(0xf5de, 20, "#fff")}<span style="color:#fff">Abierto</span></div>' if open_on else
          f'<div class="pill" style="{g}">{ic(0xf5de, 20, t["text"])}<span style="color:{t["text"]}">Abierto</span></div>')
    return (f'<div class="chips">{ab}<div class="pill" style="{g}">{ic(0xf48b, 20, t["text"])}<span style="color:{t["text"]}">Filtros</span></div>'
            f'<div class="pill" style="{g}">{ic(0xf3bf, 20, t["text"])}<span style="color:{t["text"]}">Listas</span></div>'
            f'<div class="pill sq" style="{g}">{ic(0xf470, 20, t["text"])}</div></div>')

def place_row(t, img, title, meta, state):
    c = {'open': t['open'], 'closing': t['closing'], 'closed': t['closed']}[state]
    return (f'<div class="row"><div class="tile" style="background-image:url(\'file://{img}\')"><div class="sd" style="background:{c};box-shadow:0 0 0 2px {t["surface"]}"></div></div>'
            f'<div class="tx"><div class="t" style="color:{t["text"]}">{title}</div><div class="s" style="color:{t["sec"]}">{meta}</div></div></div>')

def sheet(t, rows, top):
    return (f'<div class="sheet" style="top:{top}px;background:{t["sheet"]};box-shadow:inset 0 0 0 1px {t["edge"]}"><div class="grab" style="background:{t["grab"]}"></div>'
            f'<div class="box" style="background:{t["surface"]};box-shadow:inset 0 0 0 1px {t["line"]}">{"".join(rows)}</div></div>')

STAR = '★'
HIS = [(92, 196, 'bar', 1), (164, 214, 'bar', 0), (236, 186, 'cafe', 0), (300, 236, 'fondita', 1), (120, 300, 'tacos', 0),
       (262, 342, 'bar', 0), (72, 392, 'tacos', 0), (182, 402, 'fondita', 0), (318, 420, 'tacos', 0)]

def frame_profile(t):
    g = t
    return (f'<div class="ph" style="background:{t["bg"]}">{status(t)}'
            f'<div class="nav"><div class="ctl">{ic(0xf229, 24, t["text"])}</div><div class="handle" style="color:{t["text"]}">arturo.m</div><div class="ctl">{ic(0xf2ce, 22, t["text"])}</div></div>'
            f'<div class="ptop"><div class="av" style="background-image:url(\'file://{CARA}\')"></div><div class="pn"><div class="pname" style="color:{t["text"]}">Arturo M.</div>'
            f'<div class="nums" style="color:{t["text"]}"><div><b>24</b><span>reseñas</span></div><div><b>312</b><span>seguidores</span></div><div><b>180</b><span>seguidos</span></div></div></div></div>'
            f'<div class="bio" style="color:{t["text"]}">Bares y fondas de la Roma y la Narvarte. Si tiene mezcal, ahí&nbsp;estoy.</div>'
            f'<div class="btns"><div class="follow" style="background:{t["accent"]}">Seguir</div><div class="mapb" style="background:{t["fill"]}">{ic(0xf443, 20, t["text"])}</div></div>'
            f'{tap(W - 16 - 22, 266)}'
            f'<div class="tabs"><div class="tab on" style="box-shadow:inset 0 -2px 0 {t["text"]}">{ic(0xf595, 22, t["text"])}</div><div class="tab">{ic(0xf356, 22, t["mute"])}</div><div class="tab">{ic(0xf3bf, 22, t["mute"])}</div></div>'
            f'<div class="phead"><div class="pav" style="background-image:url(\'file://{CARA}\')"></div><div><div class="t" style="color:{t["text"]};font-size:15px;line-height:20px">Arturo M.</div>'
            f'<div class="s" style="color:{t["sec"]}">Licorería Limantour · Roma Norte</div></div></div>'
            f'<div class="pphoto" style="background-image:url(\'file://{L2}\')"></div></div>')

def frame_map(t, text='', pins=HIS, rows=None, note=''):
    rows = rows or [place_row(t, L1, 'La Clandestina', f'Roma Norte · {STAR} 4.7 · 350 m', 'open'),
                    place_row(t, L2, 'Licorería Limantour', f'Roma Norte · {STAR} 4.8 · 600 m', 'open'),
                    place_row(t, L3, 'Fonda Margarita', f'Del Valle · {STAR} 4.6 · 2.1 km', 'closed')]
    return (f'<div class="ph">{mapbg(t)}{"".join(drop(t, x, y, g, h) for x, y, g, h in pins)}{status(t)}'
            f'{field(t, search_active(t, text=text))}{chips(t)}{sheet(t, rows, H - 34 - 16 - 68 * len(rows) - 20)}{note}</div>')

def frame_ficha(t):
    scrim = 'linear-gradient(rgba(0,0,0,0.35),rgba(0,0,0,0))'
    circ = lambda code: f'<div class="clear">{ic(code, 20, "#fff")}</div>'
    return (f'<div class="ph">{mapbg(t)}<div style="position:absolute;inset:0;background:rgba(0,0,0,0.22)"></div>'
            f'<div class="fsheet" style="background:{t["bg"]}"><div class="hero" style="background-image:{scrim},url(\'file://{L1}\')">'
            f'<div class="grab" style="background:rgba(255,255,255,0.7);margin-top:6px"></div>'
            f'<div class="herobar">{circ(0xf229)}<div style="flex:1"></div>{circ(0xf13d)}{circ(0xf2ce)}</div></div>'
            f'<div class="fbody"><div class="fname" style="color:{t["text"]}">La Clandestina</div>'
            f'<div class="s" style="color:{t["sec"]};margin-top:4px">Bar · Roma Norte · 350 m · {STAR} 4.7 (128)</div>'
            f'<div class="facts" style="color:{t["sec"]}"><span>13:00 – 2:00 {ic(0xf232, 12, t["sec"])}</span><span>Tarjeta</span><span>Abrió en 2012</span></div>'
            f'<div class="gl" style="color:{t["text"]}">menú de hoy</div>'
            f'<div class="dish"><div><div class="t" style="color:{t["text"]}">Mezcal de la casa</div><div class="s" style="color:{t["sec"]}">Espadín, con naranja y sal de gusano</div></div><div class="pr" style="color:{t["text"]}">$90</div></div>'
            f'<div class="dish"><div><div class="t" style="color:{t["text"]}">Tostadas de atún</div><div class="s" style="color:{t["sec"]}">Dos piezas, aguacate y chipotle</div></div><div class="pr" style="color:{t["text"]}">$140</div></div>'
            f'</div></div><div class="tap" style="left:{W//2-20}px;top:44px"></div><div class="arrow" style="left:{W//2-8}px;top:92px">{ic(0xf12d, 16, "#fff")}</div></div>')

ALL = [(40, 160, 'fondita', 0), (118, 150, 'cafe', 1), (196, 166, 'bar', 0), (300, 150, 'tacos', 0), (84, 214, 'tacos', 1), (156, 220, 'fondita', 0),
       (236, 226, 'postres', 0), (330, 210, 'bar', 1), (52, 270, 'bar', 0), (120, 262, 'antojitos', 0), (200, 260, 'cafe', 0), (280, 262, 'tacos', 0),
       (72, 330, 'fondita', 1), (150, 340, 'bar', 0), (236, 336, 'tacos', 0), (320, 320, 'cafe', 0), (40, 404, 'antojitos', 0), (112, 410, 'tacos', 0),
       (190, 420, 'fondita', 0), (270, 404, 'bar', 0), (344, 410, 'postres', 0), (80, 480, 'cafe', 0), (160, 490, 'tacos', 1), (240, 486, 'fondita', 0),
       (316, 500, 'bar', 0), (40, 560, 'tacos', 0), (130, 566, 'bar', 0), (214, 560, 'cafe', 0), (296, 576, 'fondita', 0), (90, 640, 'bar', 0),
       (180, 650, 'tacos', 0), (270, 636, 'antojitos', 0), (340, 660, 'fondita', 0)]

def frame_all(t):
    return (f'<div class="ph">{mapbg(t)}{"".join(drop(t, x, y + 34, g, h) for x, y, g, h in ALL if y + 34 < H - 40)}{status(t)}'
            f'{field(t, search_closed(t))}{chips(t)}</div>')

def case(t, label, inner, width=W - 32):
    return (f'<div class="case"><div class="cl">{label}</div>{field(t, inner, width=width)}</div>')

css = f"""@font-face{{font-family:Ion;src:url('file://{ION}')}}@font-face{{font-family:Giros;src:url('file://{GIROS}')}}
body{{margin:0;background:#e9e7e2;font-family:-apple-system,'Helvetica Neue',sans-serif;color:#111214}}.i{{font-family:Ion}}.g{{font-family:Giros}}
.wrap{{padding:28px 32px}}.title{{font-size:20px;font-weight:700;color:#292929;margin:0 0 4px}}.sub{{font-size:14px;line-height:20px;color:#5a5a55;margin:0 0 18px;max-width:1400px}}
.rowf{{display:flex;gap:28px}}.ph{{width:{W}px;height:{H}px;border-radius:44px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.10)}}
.status{{position:absolute;left:34px;top:16px;font-size:15px;font-weight:600}}
.sf{{position:absolute;left:16px;right:16px;top:52px;height:50px;border-radius:12.5px;display:flex;align-items:center;padding:0 3px;backdrop-filter:blur(12px);overflow:hidden;box-sizing:border-box}}
.ctl{{width:44px;height:48px;display:flex;align-items:center;justify-content:center;flex:none}}
.phd{{font-size:16px;line-height:21px}}.typed{{font-size:16px;line-height:21px;margin-left:8px;white-space:nowrap}}
.tok{{height:30px;border-radius:7.5px;display:flex;align-items:center;gap:6px;padding:0 10px 0 5px;font-weight:600;white-space:nowrap;flex:none}}
.tav{{width:20px;height:20px;border-radius:10px;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;flex:none}}
.chips{{position:absolute;left:16px;right:16px;top:106px;display:flex;gap:8px}}
.pill{{flex:1;height:40px;border-radius:10px;display:flex;align-items:center;gap:4px;padding:0 6px;font-size:13px;font-weight:700;backdrop-filter:blur(12px);box-sizing:border-box}}.pill.sq{{flex:none;width:40px;justify-content:center;padding:0}}
.drop{{position:absolute;width:28px;height:28px;border-radius:14px 14px 14px 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center}}.up{{transform:rotate(45deg);display:flex}}
.dot{{position:absolute;width:10px;height:10px;border-radius:5px}}
.sheet{{position:absolute;left:0;right:0;bottom:0;border-radius:26px 26px 0 0;padding:0 16px;backdrop-filter:blur(14px)}}
.grab{{width:36px;height:5px;border-radius:2.5px;margin:6px auto 9px}}.box{{border-radius:18px;overflow:hidden}}
.row{{display:flex;align-items:center;gap:12px;padding:12px;height:44px}}.tile{{width:44px;height:44px;border-radius:11px;background-size:cover;background-position:center;position:relative;flex:none}}
.sd{{position:absolute;right:-2px;bottom:-2px;width:7px;height:7px;border-radius:4px}}
.tx{{flex:1;min-width:0}}.t{{font-size:16px;font-weight:600;line-height:21px;white-space:nowrap}}.s{{font-size:13px;line-height:18px;white-space:nowrap}}
.tap{{position:absolute;width:40px;height:40px;border-radius:20px;background:rgba(17,18,20,0.20);box-shadow:0 0 0 2px rgba(255,255,255,0.95),0 2px 8px rgba(0,0,0,0.18);z-index:5}}
.arrow{{position:absolute;z-index:6;display:flex}}
.nav{{position:absolute;top:44px;left:4px;right:4px;height:44px;display:flex;align-items:center;justify-content:space-between}}.handle{{font-size:17px;font-weight:600}}
.ptop{{position:absolute;top:100px;left:16px;right:16px;display:flex;gap:16px;align-items:center}}.av{{width:80px;height:80px;border-radius:40px;background-size:cover;flex:none}}
.pn{{flex:1}}.pname{{font-size:17px;line-height:22px;font-weight:600}}.nums{{display:flex;justify-content:space-between;margin-top:6px}}.nums div{{display:flex;flex-direction:column}}
.nums b{{font-size:17px;line-height:22px;font-weight:600}}.nums span{{font-size:15px;line-height:20px}}
.bio{{position:absolute;top:196px;left:16px;right:16px;font-size:15px;line-height:20px}}
.btns{{position:absolute;top:248px;left:16px;right:16px;display:flex;gap:8px}}.follow{{flex:1;height:36px;border-radius:9px;color:#fff;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center}}
.mapb{{width:44px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:none}}
.tabs{{position:absolute;top:296px;left:0;right:0;display:flex}}.tab{{flex:1;height:44px;display:flex;align-items:center;justify-content:center}}
.phead{{position:absolute;top:356px;left:16px;right:16px;display:flex;gap:10px;align-items:center}}.pav{{width:32px;height:32px;border-radius:16px;background-size:cover;flex:none}}
.pphoto{{position:absolute;top:404px;left:0;right:0;height:469px;background-size:cover;background-position:center}}
.fsheet{{position:absolute;left:0;right:0;top:54px;bottom:0;border-radius:26px 26px 0 0;overflow:hidden}}
.hero{{height:290px;background-size:cover;background-position:center;position:relative}}.herobar{{position:absolute;top:10px;left:16px;right:16px;display:flex;gap:8px}}
.clear{{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,0.10);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.38);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center}}
.fbody{{padding:16px}}.fname{{font-size:26px;line-height:32px;font-weight:900}}.facts{{display:flex;justify-content:space-between;font-size:12px;line-height:16px;margin-top:16px;padding:16px 0}}
.facts span{{display:flex;align-items:center;gap:2px}}.gl{{font-size:13px;line-height:18px;font-weight:700;margin:16px 0 8px}}
.dish{{display:flex;justify-content:space-between;align-items:flex-start;padding:6px 0}}.dish .s{{white-space:normal}}.pr{{font-size:16px;font-weight:500;line-height:21px}}
.cap{{width:{W}px;margin-top:12px}}.ct{{font-size:15px;font-weight:700;color:#292929}}.cs{{font-size:13px;line-height:18px;color:#5a5a55;margin-top:4px}}
.cases{{display:flex;gap:28px;margin-top:34px;align-items:flex-start}}.col{{width:{W - 32}px}}.colh{{font-size:15px;font-weight:700;color:#292929;margin-bottom:4px}}.cols{{font-size:13px;line-height:18px;color:#5a5a55;margin-bottom:6px}}
.case{{margin-top:12px}}.cl{{font-size:12px;line-height:16px;color:#6a6a65;margin-bottom:6px}}.case .sf{{left:auto;right:auto;top:auto}}
.tint{{border-radius:18px;padding:14px 12px 16px}}"""

caps = [
    ('1 · Su perfil', 'Junto a «Seguir», el botón del mapa, como el segundo botón de Instagram. Solo si tiene lugares y puedes ver su&nbsp;perfil.'),
    ('2 · El Mapa de siempre, con sus lugares', 'Arturo va dentro del buscador como token, igual que un contacto en la búsqueda de Mail (Apple). En el mapa y en las filas de siempre, solo lo&nbsp;suyo.'),
    ('3 · Escribes y busca en lo suyo', '«tacos» busca solo en sus lugares; Abierto, Filtros y Listas también. Apple: el token filtra cualquier otro término de la&nbsp;búsqueda.'),
    ('4 · Tocas un lugar', 'La ficha sube como siempre. Al bajarla regresas a sus lugares, con Arturo&nbsp;puesto.'),
    ('5 · Con ✕ o ‹, vuelve todo', 'El mapa con todos los lugares y tus filtros como estaban. Nada que aprender: es el mismo&nbsp;Mapa.'),
]
taco_rows = [place_row(LIGHT, L3, 'Tacos al pastor · $22', 'El Vilsito · Narvarte · 1.4 km', 'open'),
             place_row(LIGHT, L1, 'Tacos de canasta · $15', 'Los Especiales · Centro · 3 km', 'closing'),
             place_row(LIGHT, L2, 'Suadero · $20', 'Los Cocuyos · Centro · 3.2 km', 'open')]
taco_pins = [(120, 300, 'tacos', 0), (72, 392, 'tacos', 0), (318, 420, 'tacos', 0)]
frames = [frame_profile(LIGHT), frame_map(LIGHT), frame_map(LIGHT, text='tacos', pins=taco_pins, rows=taco_rows), frame_ficha(LIGHT), frame_all(LIGHT)]

def cases_col(t, title, sub, items, tinted=False):
    bg = f' tint" style="background:{t["bg"]}' if tinted else ''
    head = (f'<div class="colh" style="color:{t["text"] if tinted else "#292929"}">{title}</div>'
            f'<div class="cols" style="color:{t["sec"] if tinted else "#5a5a55"}">{sub}</div>')
    body = ''.join(f'<div class="case"><div class="cl" style="color:{t["sec"] if tinted else "#6a6a65"}">{lab}</div>'
                   f'<div class="sf" style="position:relative;background:{t["glass"] if not tinted else t["surface"]};box-shadow:inset 0 0 0 1px {t["line"]}">{inner}</div></div>'
                   for lab, inner in items)
    return f'<div class="col{bg}">{head}{body}</div>'

names = [('Corto', 'Ana'), ('Típico', 'Arturo M.'), ('Largo', 'María Fernanda G.'), ('Límite: baja de 15 a 13, nunca se corta', 'María Guadalupe Fernanda&nbsp;G.')]
light_items = [(lab, search_active(LIGHT, name=n, size=13 if 'Límite' in lab else 15)) for lab, n in names]
light_items.append(('Una lista de alguien: el mismo token, con su ícono', search_active(LIGHT, name='Bares de la Roma', icon=0xf3bf)))
big_items = [('Típico a 135 %: crece', search_active(LIGHT, name='Arturo M.', size=20)),
             ('Largo a 135 %: baja en pasos a 17', search_active(LIGHT, name='María Fernanda G.', size=17)),
             ('Límite a 135 %: baja hasta 13', search_active(LIGHT, name='María Guadalupe Fernanda&nbsp;G.', size=13)),
             ('Escribiendo con el más largo: el campo se recorre, como iOS', search_active(LIGHT, name='María Guadalupe Fernanda&nbsp;G.', size=13, text='ta'))]
dark_items = [(lab, search_active(DARK, name=n, size=13 if 'Límite' in lab else 15)) for lab, n in names]
dark_items.append(('Una lista de alguien', search_active(DARK, name='Bares de la Roma', icon=0xf3bf)))

html = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body data-size="{64 + W * 5 + 28 * 4}x{28 + 30 + 40 + H + 110 + 34 + H + 90}"><div class="wrap">',
        '<div class="title">Sus lugares en el mapa, paso a paso</div>',
        '<div class="sub">Del perfil al Mapa de siempre: la persona va dentro del buscador como token (Apple, Search fields), así todo lo del mapa sigue&nbsp;funcionando.</div>',
        '<div class="rowf">']
for f, (ct, cs) in zip(frames, caps): html.append(f'<div>{f}<div class="cap"><div class="ct">{ct}</div><div class="cs">{cs}</div></div></div>')
html.append('</div><div class="cases">')
html.append(f'<div>{frame_map(DARK, rows=[place_row(DARK, L1, "La Clandestina", f"Roma Norte · {STAR} 4.7 · 350 m", "open"), place_row(DARK, L2, "Licorería Limantour", f"Roma Norte · {STAR} 4.8 · 600 m", "closing"), place_row(DARK, L3, "Fonda Margarita", f"Del Valle · {STAR} 4.6 · 2.1 km", "closed")])}'
            '<div class="cap"><div class="ct">En oscuro</div><div class="cs">Los mismos tokens del tema; el punto de cada fila con el semáforo&nbsp;nuevo.</div></div></div>')
html.append(cases_col(LIGHT, 'El token con nombres cortos y largos', 'El nombre público (nombre e inicial). Con token, el campo no lleva texto de&nbsp;ejemplo, como iOS.', light_items))
html.append(cases_col(LIGHT, 'Letra grande', 'El token crece con la letra y baja en pasos si no&nbsp;cabe.', big_items))
html.append(cases_col(DARK, 'Oscuro', 'Los mismos casos sobre la tarjeta&nbsp;oscura.', dark_items, tinted=True))
html.append('</div></div></body></html>')
Path(__file__).with_name('perfil-mapa.html').write_text(''.join(html))
print('ok')
