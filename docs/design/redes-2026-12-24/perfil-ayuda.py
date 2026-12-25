#!/usr/bin/env python3
"""25 dic 2026: lo que Parco pidió del perfil y de la ayuda, una imagen por tema para verla en el celular.
19 · «Sus lugares» como las destacadas de Instagram: antes, A (un aro, el dibujo y una palabra) y B (con su número),
     y los casos de A (pocos lugares, lo más largo, oscuro con letra grande).
20 · Tips y novedades: el tip de Apple junto a lo que explica y la tarjeta como Claude, estilizada (IMG_0087).
21 · El tip, más visual (Parco: «como Apple pero más visual, sin puro texto»): solo texto, con dibujo, con dibujo y el
     botón iluminado, y spotlight. Jev: docs/research/jev-tips-visuales-2026-12-25.json.
El perfil copia app/foodie/[id].tsx (por lugares.py); el mapa, components/foodie-filter-bar.tsx y
components/bottom-tab-bar.tsx. Anchos de las palabras medidos con Neue Montreal en Chrome (12 y 16).
Uso: python3 perfil-ayuda.py [19=alto] [20=alto]
     zsh render.sh <ruta completa>/perfil-ayuda-19.html ../sus-lugares-instagram-2026-12-25.png
     zsh render.sh <ruta completa>/perfil-ayuda-20.html ../tips-novedades-2026-12-25.png
     zsh render.sh <ruta completa>/perfil-ayuda-21.html ../tip-visual-2026-12-25.png"""
import sys
from pathlib import Path

import lugares as lg
from comun import ACCENT, DARK, INK, LIGHT, MUTE, SOFT, css, homebar, ion, nw, statusbar

HERE = Path(__file__).parent
HEIGHTS = {19: 2600, 20: 2600, 21: 2600}
for arg in sys.argv[1:]:
    k, v = arg.split('=')
    HEIGHTS[int(k)] = int(v)

L, D = LIGHT, DARK
W = 402

# ── Los giros: su dibujo (lib/business-category-icons.ts) y el ancho de su palabra ──────────────────────────
GL = {'Fonditas': ('g', 0xe006), 'Tacos': ('g', 0xe002), 'Postres': ('g', 0xe004), 'Cafés': ('i', 0xf1ca), 'Antojitos': ('i', 0xf2f0),
      'Mariscos': ('i', 0xf30b), 'Restaurantes': ('i', 0xf536), 'Ventas en casa': ('i', 0xf383), 'Jugos y fruta': ('g', 0xe001)}
W12 = {'Todos': 31.6, 'Fonditas': 44.1, 'Tacos': 30.7, 'Antojitos': 44.9, 'Postres': 39.2, 'Cafés': 30.0, 'Mariscos': 47.3,
       'Jugos y fruta': 65.6, 'Restaurantes': 68.3, 'Ventas en casa': 77.8, '1,248 lugares': 67.3, '820 fonditas': 64.9, '12,480 lugares': 74.3,
       '8,204 antojitos': 76.5, '12 ventas en casa': 89.5, '3 lugares': 47.6, '1 café': 28.6}
W16 = {'Todos': 42.2, 'Antojitos': 59.9, 'Fonditas': 58.8, 'Cafés': 40.0, 'Tacos': 40.9, 'Ventas en casa': 103.8, 'Restaurantes': 91.0}

RING, INNER, ICON, PITCH = 60, 54, 24, 76  # el aro, el círculo de adentro, el dibujo y el paso mínimo (60 + 16)


def glyph(name, size, color):
    fam, code = GL[name]
    return f'<span class="{fam}" style="font-size:{size}px;line-height:{size}px;color:{color}">&#x{code:x};</span>'


def mini_map(t, d):
    """El mapita de components/profile-places.tsx, dibujado a 64 y llevado a d."""
    return f'<div style="width:64px;height:64px;transform:scale({d / 64:.4f});transform-origin:0 0">{lg.mini_map(t, 64)}</div>'


# ── «Sus lugares»: antes, A y B ─────────────────────────────────────────────────────────────────────────
def row_before(t, f, total, giros):
    """Lo de hoy en la app: círculo de 64, dibujo de 32 y, abajo, el número y la palabra en 13/18."""
    n, w = lg.plural(total, 'lugar', 'lugares')
    items = [lg.bubble(t, f, mini_map(t, 64), n, w, mapa=True)]
    for name, count, one in giros:
        a, b = lg.plural(count, one, name)
        items.append(lg.bubble(t, f, glyph(name.capitalize(), 32, t['text']), a, b))
    return f'<div class="hrow">{"".join(items)}</div>', 64 + 8 + 2 * lg.sz(f, 18)


def ring(t, inner, mapa=False):
    bg = '' if mapa else f'background:{t["fill"]};'
    return (f'<div class="rg" style="box-shadow:inset 0 0 0 1px {t["line"]}"><div class="rgi" style="{bg}">{inner}</div></div>')


def row_ring(t, f, items, widths):
    """A y B: el mismo paso para todos, el de la palabra más ancha más 8 y nunca menos de 76, y el primer aro a 16."""
    pitch = max(PITCH, max(widths[label] for label, _ in items) + 8)
    lh = lg.sz(f, 16)
    cols = ''.join(f'<div class="ic" style="width:{pitch:.1f}px">{ring(t, inner, mapa=i == 0)}'
                   f'<div style="{lg.txt(f, 12, 16, 400, t["text"])};margin-top:6px;white-space:nowrap">{label}</div></div>'
                   for i, (label, inner) in enumerate(items))
    return f'<div class="irow" style="padding-left:{16 - (pitch - RING) / 2:.1f}px">{cols}</div>', RING + 6 + lh


def a_items(t, labels):
    return [('Todos', mini_map(t, INNER))] + [(name, glyph(name, ICON, t['text'])) for name in labels]


def b_items(t, total, giros):
    first = f'{total:,} {"lugar" if total == 1 else "lugares"}'
    return [(first, mini_map(t, INNER))] + [(f'{n:,} {word}', glyph(name, ICON, t['text'])) for name, n, word in giros]


TOP = ['Fonditas', 'Cafés', 'Tacos', 'Postres', 'Antojitos']
B_GIROS = [('Fonditas', 820, 'fonditas'), ('Cafés', 210, 'cafés'), ('Tacos', 96, 'tacos'), ('Postres', 64, 'postres'), ('Antojitos', 58, 'antojitos')]
for label in ('210 cafés', '96 tacos', '64 postres', '58 antojitos'):
    W12[label] = 50  # todas caben en 76 (las medidas: 820 fonditas 64.9, 1,248 lugares 67.3)


def crop(screen, h, k):
    """La parte de arriba de la pantalla, sin el marco: el perfil hasta sus pestañas y un poco de su reseña."""
    return (f'<div class="crop" style="width:{W * k:.1f}px;height:{h * k:.1f}px"><div style="transform:scale({k});transform-origin:0 0;'
            f'width:{W}px;height:874px;position:relative">{screen}</div></div>')


def crop_bottom(screen, h, k):
    return (f'<div class="crop" style="width:{W * k:.1f}px;height:{h * k:.1f}px"><div style="transform:scale({k});transform-origin:0 0;'
            f'width:{W}px;height:874px;position:relative;margin-top:{-(874 - h) * k:.1f}px">{screen}</div></div>')


def strip(t, row, f=1.0, title=''):
    """Una fila sola, a tamaño real, sobre el fondo del perfil."""
    html, h = row
    return (f'<div class="strip" style="background:{t["bg"]};height:{h + 32}px"><div style="position:absolute;left:0;top:16px">{html}</div></div>')


# ── El mapa en reposo, para los tips ────────────────────────────────────────────────────────────────────
PINS = [(70, 300, 'Fonditas'), (176, 286, 'Cafés'), (300, 296, 'Tacos'), (118, 352, 'Postres'), (250, 330, 'Fonditas'),
        (354, 372, 'Antojitos'), (66, 452, 'Tacos'), (196, 438, 'Fonditas'), (312, 474, 'Cafés'), (140, 540, 'Tacos'), (262, 566, 'Postres')]


def drop(t, x, y, name, hot=False, k=1.0):
    return (f'<div class="drop" style="left:{x - 14 * k:.1f}px;top:{y - 14 * k:.1f}px;width:{28 * k:.1f}px;height:{28 * k:.1f}px;'
            f'border-radius:{14 * k:.1f}px {14 * k:.1f}px {14 * k:.1f}px 0;background:{t["drop"]};box-shadow:0 3px 6px {t["shadow"]}">'
            f'<div class="up">{glyph(name, round(17 * k), t["accent"] if hot else t["text"])}</div></div>')


def search_closed(t):
    return (f'<div class="sf" style="background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["line"]}">'
            f'<div class="ctl">{ion("search-outline", 20, t["sec"])}</div><span style="{lg.txt(1, 16, 21, 400, t["sec"])}">¿Qué se te antoja?</span></div>')


def tabbar(t):
    tabs = [('map', 'Mapa', True), ('patio', 'Patios', False), ('person-outline', 'Perfil', False)]
    items = ''.join(
        f'<div class="tbt" style="{("background:" + t["fill"]) if on else ""}">'
        + (f'<span class="g" style="font-size:22px;line-height:24px;color:{t["sec"]}">&#xe007;</span>' if icon == 'patio' else
           ion(icon, 22, t['accent'] if on else t['sec']))
        + f'<span style="font-size:10px;line-height:12px;font-weight:700;color:{t["accent"] if on else t["sec"]}">{label}</span></div>'
        for icon, label, on in tabs)
    return f'<div class="tb" style="background:{t["glass"]};box-shadow:0 4px 12px {t["shadow"]}">{items}</div>'


def home_map(t, overlay='', list_on=False):
    pins = ''.join(drop(t, x, y, g) for x, y, g in PINS)
    return (f'<div class="screen">{lg.city_streets(t)}{pins}{statusbar(t["text"])}{search_closed(t)}{lg.chips(t)}{tabbar(t)}'
            f'{overlay}{homebar(t["text"])}</div>')


# ── El tip de Apple: junto a lo que explica, sin oscurecer nada ─────────────────────────────────────────
LISTAS_X = 16 + 2 * (102 + 8) + 51  # el centro de «Listas»: tres filtros de 102, a 8, y el de ubicación de 40


def tip(t, title, body, top=178):
    shadow = '0 4px 12px rgba(0,0,0,.14)' if t is D else '0 4px 12px rgba(0,0,0,.08)'
    arrow = (f'<svg class="tar" width="24" height="12" style="left:{LISTAS_X - 12}px;top:{top - 11}px">'
             f'<polygon points="0,12 12,0 24,12" fill="{t["surface"]}"/><polyline points="0.5,12 12,0.8 23.5,12" fill="none" stroke="{t["edge"]}" stroke-width="1"/></svg>')
    return (f'<div class="tip" style="top:{top}px;background:{t["surface"]};box-shadow:inset 0 0 0 1px {t["edge"]},{shadow}">'
            f'<div style="{lg.txt(1, 16, 21, 600, t["text"])}">{nw(title)}</div>'
            f'<div style="{lg.txt(1, 15, 20, 400, t["sec"])};margin-top:2px">{nw(body)}</div>'
            f'<div class="tipx">{ion("close", 20, t["sec"])}</div></div>{arrow}')


# ── La novedad, como Claude: el dibujo hasta arriba, la ✕ encima y un botón que te lleva ────────────────────
TINT = {'light': dict(bg='#FDECE6', road='rgba(255,255,255,0.85)', park='#FBDCD0', dot='rgba(17,18,20,0.28)', chip='#FFFFFF'),
        'dark': dict(bg='#362523', road='rgba(255,255,255,0.07)', park='#3F2B28', dot='rgba(248,248,245,0.32)', chip='#1B1C20')}


def art(t, w, h):
    """Lo nuevo en dibujo, en el tono del acento para que no se confunda con el mapa de atrás: las calles, los
    lugares de la lista en acento, los demás en puntos grises y «Listas» con su lista puesta. Llega hasta arriba:
    la ✕ va encima del dibujo."""
    c = TINT['dark' if t is D else 'light']
    streets = (f'<svg width="{w}" height="{h}" style="position:absolute;left:0;top:0"><rect width="{w}" height="{h}" fill="{c["bg"]}"/>'
               f'<rect x="{w - 116}" y="96" width="84" height="54" rx="6" fill="{c["park"]}"/>'
               + ''.join(f'<line x1="{x}" y1="0" x2="{x + 18}" y2="{h}" stroke="{c["road"]}" stroke-width="3"/>' for x in (54, 196, 330))
               + ''.join(f'<line x1="0" y1="{y}" x2="{w}" y2="{y - 10}" stroke="{c["road"]}" stroke-width="3"/>' for y in (34, 136))
               + f'<line x1="0" y1="82" x2="{w}" y2="66" stroke="{c["road"]}" stroke-width="9"/></svg>')
    gray = ''.join(f'<div class="gd" style="left:{x - 4}px;top:{y - 4}px;background:{c["dot"]}"></div>'
                   for x, y in ((36, 122), (128, 146), (290, 26), (352, 128), (196, 20)))
    hot = ''.join(f'<div class="drop" style="left:{x - 16}px;top:{y - 16}px;width:32px;height:32px;border-radius:16px 16px 16px 0;'
                  f'background:{t["accent"]};box-shadow:0 3px 6px rgba(0,0,0,.16)"><div class="up">{glyph(g, 19, "#fff")}</div></div>'
                  for x, y, g in ((92, 88, 'Fonditas'), (162, 52, 'Tacos'), (248, 78, 'Cafés'), (316, 58, 'Fonditas')))
    chip = (f'<div class="pill" style="position:absolute;left:{w / 2 - 51:.0f}px;top:{h - 52}px;width:102px;background:{c["chip"]};'
            f'box-shadow:0 2px 8px rgba(0,0,0,.10)">{ion("list-outline", 20, t["text"])}'
            f'<span style="color:{t["text"]}">Listas</span><span style="color:{t["accent"]}">1</span></div>')
    return f'<div class="art" style="height:{h}px">{streets}{gray}{hot}{chip}</div>'


def glass_x(t):
    return (f'<div class="gx" style="background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["edge"]}">{ion("close", 22, t["text"])}</div>')


def novedad(t, title, body, button):
    shadow = '0 4px 12px rgba(0,0,0,.14)' if t is D else '0 4px 12px rgba(0,0,0,.08)'
    return (f'<div class="nv" style="background:{t["surface"]};box-shadow:{shadow}">{art(t, W - 16, 160)}{glass_x(t)}'
            f'<div class="b21" style="color:{t["text"]};margin:16px 16px 0">{nw(title)}</div>'
            f'<div style="{lg.txt(1, 15, 20, 400, t["sec"])};margin:4px 16px 0">{nw(body)}</div>'
            f'<div class="btn">{button}</div><div class="nve" style="box-shadow:inset 0 0 0 1px {t["edge"]}"></div></div>')


# ── La página ───────────────────────────────────────────────────────────────────────────────────────────
CSS = css() + lg.CSS.replace(css(), '') + f"""
.k{{width:480px}}.kt{{font-size:28px;line-height:34px;font-weight:700;color:#292929}}.ks{{font-size:16px;line-height:22px;color:#5a5a55;margin:6px 0 18px}}
.ko{{background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);margin-bottom:14px}}.ko.rec{{box-shadow:inset 0 0 0 2px {ACCENT}}}
.kh{{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}}.kh b{{font-size:21px;line-height:26px;color:{INK}}}
.tg{{font-size:13px;line-height:18px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px;white-space:nowrap}}.tg.on{{background:{ACCENT}}}
.kn{{font-size:16px;line-height:23px;color:{SOFT};margin-top:12px}}.kn b{{color:{INK}}}.kn p{{margin:0 0 8px}}
.kf{{font-size:17px;line-height:24px;color:{SOFT};margin-top:4px}}.kf b{{color:{INK}}}
.lab{{font-size:13px;line-height:18px;font-weight:700;color:{MUTE};margin:14px 0 6px}}.lab:first-child{{margin-top:0}}
.two{{display:flex;gap:16px;align-items:flex-start}}.two>div{{flex:1;min-width:0}}
.crop{{position:relative;overflow:hidden;border-radius:18px;box-shadow:0 0 0 1px rgba(0,0,0,.10)}}
.strip{{position:relative;width:{W}px;margin-left:{(448 - W) / 2:.0f}px;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.strip .hrow,.strip .irow{{width:max-content}}
.irow{{display:flex;width:max-content}}.ic{{display:flex;flex-direction:column;align-items:center;flex:none}}
.rg{{width:{RING}px;height:{RING}px;border-radius:{RING / 2}px;display:flex;align-items:center;justify-content:center;flex:none}}
.rgi{{width:{INNER}px;height:{INNER}px;border-radius:{INNER / 2}px;overflow:hidden;display:flex;align-items:center;justify-content:center}}
.sf{{top:66px}}
.drop{{position:absolute;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center}}.up{{transform:rotate(45deg);display:flex}}
.tb{{position:absolute;bottom:38px;left:50%;transform:translateX(-50%);height:56px;border-radius:28px;padding:4px;gap:4px;display:flex;backdrop-filter:blur(12px);box-sizing:border-box;z-index:25}}
.tbt{{min-width:58px;height:48px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0 6px;box-sizing:border-box}}
.tip{{position:absolute;left:16px;right:16px;border-radius:18px;padding:12px 44px 12px 16px;z-index:30}}
.tipx{{position:absolute;right:0;top:0;width:44px;height:44px;display:flex;align-items:center;justify-content:center}}
.tar{{position:absolute;z-index:31}}
.nv{{position:absolute;left:8px;right:8px;bottom:8px;border-radius:36px;overflow:hidden;z-index:35;padding-bottom:16px}}
.nve{{position:absolute;inset:0;border-radius:36px;pointer-events:none}}
.art{{position:relative;overflow:hidden}}.gd{{position:absolute;width:8px;height:8px;border-radius:4px}}
.gx{{position:absolute;left:12px;top:12px;width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(12px);z-index:2}}
.btn{{height:50px;border-radius:12.5px;background:{ACCENT};color:#fff;font-size:16px;line-height:21px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:24px 16px 0}}
.pill{{justify-content:center}}
.tipv{{position:absolute;left:16px;right:16px;border-radius:18px;overflow:hidden;z-index:34}}.tipvt{{position:relative;padding:12px 44px 12px 16px}}
.tipve{{position:absolute;inset:0;border-radius:18px;pointer-events:none}}
.lc{{position:absolute;left:16px;top:20px;width:124px;height:48px;border-radius:12px;display:flex;align-items:center;gap:10px;padding:0 12px;box-sizing:border-box;box-shadow:0 2px 8px rgba(0,0,0,.10)}}
.lck{{width:22px;height:22px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}}.lb{{border-radius:4px;opacity:.85}}
.jv{{font-size:13px;line-height:18px;color:{SOFT};margin-top:6px}}.jv b{{color:{INK}}}
.tar{{z-index:35}}"""


def tag(text, on=False):
    return f'<span class="tg{" on" if on else ""}">{nw(text)}</span>'


def box(title, inner, badge='', rec=False):
    return f'<div class="ko{" rec" if rec else ""}"><div class="kh"><b>{nw(title)}</b>{badge}</div>{inner}</div>'


def notes(lines):
    return '<div class="kn">' + ''.join(f'<p><b>{a}</b> {nw(b)}</p>' if a else f'<p>{nw(b)}</p>' for a, b in lines) + '</div>'


def page(n, title, sub, body, foot=''):
    body = (body + (f'<div class="kf">{foot}</div>' if foot else '')).replace(' %', '\u00a0%')
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="480x{HEIGHTS[n]}">'
            f'<div class="wrap"><div class="k"><div class="kt">{nw(title)}</div><div class="ks">{nw(sub)}</div>{body}</div></div></body></html>')


K = 448 / W
CROP = 540


def p19():
    before = lg.profile(L, row_before(L, 1, 1248, lg.GIROS))
    a = lg.profile(L, row_ring(L, 1, a_items(L, TOP), W12))
    b = lg.profile(L, row_ring(L, 1, b_items(L, 1248, B_GIROS), W12))
    cases = (f'<div class="lab">Con 3 lugares</div>{strip(L, row_ring(L, 1, a_items(L, ["Fonditas", "Cafés"]), W12))}'
             f'<div class="lab">Lo más largo: el paso de todos crece con la palabra más ancha</div>'
             f'{strip(L, row_ring(L, 1, a_items(L, ["Ventas en casa", "Restaurantes", "Jugos y fruta", "Mariscos"]), W12))}'
             f'<div class="lab">Oscuro y letra grande</div>{strip(D, row_ring(D, 1.3, a_items(D, ["Antojitos", "Fonditas", "Cafés", "Tacos"]), W16), 1.3)}'
             f'<div class="lab">Oscuro, letra grande y lo más largo</div>{strip(D, row_ring(D, 1.3, a_items(D, ["Ventas en casa", "Restaurantes"]), W16), 1.3)}')
    body = (box('Antes', crop(before, CROP, K) + notes([('', 'Círculo de 64, el dibujo de 32 y, abajo, el número y la palabra: tres renglones por círculo.')]))
            + box('A · Como las destacadas de Instagram', crop(a, CROP, K) + notes([
                ('Así:', 'un aro fino, el círculo de 54 adentro, el dibujo de 24 y una palabra de 12, como Instagram.'),
                ('Sin números:', 'en el perfil ya están sus reseñas y seguidores. Cuántos lugares, lo dice VoiceOver («820 fonditas de Fer G.»).'),
                ('Al tocar:', 'abre el Mapa con sus lugares, como ahora.'),
                ('Gana aire:', '26 más bajo; su primera reseña sube.'),
                ('Reabre:', 'la A del 24 dic (el número y la palabra).')]), tag('Recomendada', True), True)
            + box('B · El número en el renglón', crop(b, CROP, K) + notes([
                ('', 'Se lee primero el número y cada círculo dice más. Con «12 ventas en casa» la palabra mide 90 y los círculos se separan.')]))
            + box('A con sus casos', cases + notes([('', 'Nada se corta ni baja de renglón: si una palabra no cabe, todos los círculos se separan igual, como el menú con su columna de «me gusta».')])))
    return page(19, 'Sus lugares, como Instagram', 'Un aro, su dibujo y una palabra. Tocar uno abre el Mapa, como ya hace.', body,
                'Con tu sí lo construyo en el perfil y en el sistema, con su prueba.')


def p20():
    t1 = home_map(L, tip(L, 'Tus listas, en el mapa', 'Toca Listas y elige una para ver solo sus lugares.'))
    t2 = home_map(D, tip(D, 'Las listas que guardas, también en el mapa', 'Toca Listas y elige una o varias: el mapa enseña solo sus lugares, junto a los que sigues.'))
    n1 = home_map(L, novedad(L, 'Las listas que guardas, en tu mapa', 'Elige una en Listas y ve solo sus lugares.', 'Ver mis listas'))
    n2 = home_map(D, novedad(D, 'Las listas que guardas ahora se ven en tu mapa',
                             'Elige una o varias en Listas y el mapa enseña solo sus lugares, junto a los que sigues.', 'Ver mis listas'))
    kk = 216 / W
    tips = (f'<div class="two"><div><div class="lab">Claro</div>{crop(t1, 330, kk)}</div><div><div class="lab">Oscuro y lo más largo</div>{crop(t2, 330, kk)}</div></div>'
            + notes([('Cuándo:', 'la primera vez que llegas a algo que no has usado; aquí, con una lista y sin haber abierto Listas.'),
                     ('Se va:', 'al usarlo o con la ✕, y no vuelve. Uno al día como máximo.'),
                     ('Apple:', 'junto a lo que explica, una o dos frases y sin repetir el ícono del botón. Nada se oscurece: sigues usando el mapa.')]))
    cards = (f'<div class="two"><div><div class="lab">Claro</div>{crop_bottom(n1, 470, kk)}</div><div><div class="lab">Oscuro y lo más largo</div>{crop_bottom(n2, 470, kk)}</div></div>'
             + notes([('Cuándo:', 'una vez, al abrir después de una actualización con algo nuevo que se ve.'),
                      ('Se va:', 'con su botón, que te lleva a lo nuevo, o con la ✕. No vuelve.'),
                      ('De Claude:', 'abajo, despegada de las orillas, con el dibujo arriba y un solo botón.'),
                      ('Lo que cambia:', 'el dibujo llega hasta arriba y la ✕ va encima de él, a 12 de la orilla: sin franja vacía a su lado. El título y la frase a la izquierda, como todo Patio.')]))
    body = (box('La primera vez · el tip de Apple', tips, tag('Primeras veces', True), True)
            + box('Lo nuevo · la tarjeta, como Claude', cards, tag('Actualizaciones', True), True))
    return page(20, 'Tips y novedades: dónde y cómo', 'Cada uno junto a lo que explica y sin oscurecer nada. Sin spotlight.', body,
                '<b>Sin spotlight</b>: Apple pone el tip junto a lo que explica para no cortar lo que haces, y NN/g encontró que con una capa encima '
                'hay que memorizar las instrucciones. De Airbnb no encontré nada publicado sobre sus&nbsp;tips.')


# ── 21 · El tip, más visual ─────────────────────────────────────────────────────────────────────────────
JEV_TIPS = HERE.parents[1] / 'research/jev-tips-visuales-2026-12-25.json'


def tip_art(t, w, h=88):
    """Lo que pasa, en dibujo y en el tono del acento (NN/g: que se distinga de la interfaz de verdad): eliges una
    lista y en el mapa salen sus lugares."""
    c = TINT['dark' if t is D else 'light']
    roads = (f'<svg width="{w}" height="{h}" style="position:absolute;left:0;top:0"><rect width="{w}" height="{h}" fill="{c["bg"]}"/>'
             + ''.join(f'<line x1="{x}" y1="0" x2="{x + 12}" y2="{h}" stroke="{c["road"]}" stroke-width="3"/>' for x in (206, 300))
             + f'<line x1="170" y1="62" x2="{w}" y2="50" stroke="{c["road"]}" stroke-width="7"/></svg>')
    card = (f'<div class="lc" style="background:{c["chip"]}"><div class="lck" style="background:{t["accent"]}">{ion("checkmark", 14, "#fff")}</div>'
            f'<div><div class="lb" style="width:64px;height:8px;background:{t["text"]}"></div>'
            f'<div class="lb" style="width:44px;height:6px;margin-top:6px;background:{c["dot"]}"></div></div></div>')
    arrow = f'<div style="position:absolute;left:154px;top:{h / 2 - 9:.0f}px">{ion("arrow-forward", 18, t["sec"])}</div>'
    dots = ''.join(f'<div class="gd" style="left:{x - 4}px;top:{y - 4}px;background:{c["dot"]}"></div>' for x, y in ((246, 20), (348, 70)))
    pins = ''.join(f'<div class="drop" style="left:{x - 13}px;top:{y - 13}px;width:26px;height:26px;border-radius:13px 13px 13px 0;'
                   f'background:{t["accent"]};box-shadow:0 2px 4px rgba(0,0,0,.16)"><div class="up">{glyph(g, 15, "#fff")}</div></div>'
                   for x, y, g in ((226, 42, 'Fonditas'), (276, 30, 'Tacos'), (330, 40, 'Cafés')))
    return f'<div class="art" style="height:{h}px">{roads}{card}{arrow}{dots}{pins}</div>'


def tip_visual(t, title, body, top=178):
    shadow = '0 4px 12px rgba(0,0,0,.14)' if t is D else '0 4px 12px rgba(0,0,0,.08)'
    c = TINT['dark' if t is D else 'light']
    arrow = (f'<svg class="tar" width="24" height="12" style="left:{LISTAS_X - 12}px;top:{top - 11}px">'
             f'<polygon points="0,12 12,0 24,12" fill="{c["bg"]}"/><polyline points="0.5,12 12,0.8 23.5,12" fill="none" stroke="{t["edge"]}" stroke-width="1"/></svg>')
    return (f'<div class="tipv" style="top:{top}px;background:{t["surface"]};box-shadow:{shadow}">{tip_art(t, W - 32)}'
            f'<div class="tipvt"><div style="{lg.txt(1, 16, 21, 600, t["text"])}">{nw(title)}</div>'
            f'<div style="{lg.txt(1, 15, 20, 400, t["sec"])};margin-top:2px">{nw(body)}</div>'
            f'<div class="tipx">{ion("close", 20, t["sec"])}</div></div>'
            f'<div class="tipve" style="box-shadow:inset 0 0 0 1px {t["edge"]}"></div></div>{arrow}')


CHIP = (16 + 2 * (102 + 8), 124, 102, 40)  # «Listas»: x, y, ancho y alto


def lit_ring(t):
    x, y, w, h = CHIP
    return (f'<div style="position:absolute;left:{x - 3}px;top:{y - 3}px;width:{w + 6}px;height:{h + 6}px;border-radius:13px;z-index:29;'
            f'box-shadow:0 0 0 2px {t["accent"]},0 0 14px 2px rgba(242,97,47,.45)"></div>')


def spotlight(t):
    x, y, w, h = CHIP
    return (f'<div style="position:absolute;left:{x - 4}px;top:{y - 4}px;width:{w + 8}px;height:{h + 8}px;border-radius:14px;z-index:32;'
            f'box-shadow:0 0 0 2px {t["accent"]},0 0 0 3000px rgba(0,0,0,.55)"></div>')


def jev_tips():
    import json
    r = json.loads(JEV_TIPS.read_text())['resumen']
    c, n = r['COMENSAL'], r['NEGOCIO']
    pct = lambda q, k, g=c: round(g['elegir'][q][k][1] * 100)
    return {k: (pct('tip_entiendo', k), pct('tip_pruebo', k), c['escalas'][f'tip_estorba_{k}'][1], pct('tip_negocio', k, n)) for k in
            ('texto', 'dibujo', 'aro', 'spotlight')}, n['escalas']['tip_negocio_estorba'][1]


def p21():
    j, rush = jev_tips()
    title, body = 'Tus listas, en el mapa', 'Toca Listas y elige una para ver solo sus lugares.'
    opts = [('texto', 'A · Solo texto', 'El de Apple, el de ayer.', home_map(L, tip(L, title, body))),
            ('dibujo', 'B · Con dibujo', 'Arriba, lo que pasa: eliges una lista y salen sus lugares.', home_map(L, tip_visual(L, title, body))),
            ('aro', 'C · Dibujo y botón iluminado', 'Listas se ilumina y late dos veces.', home_map(L, lit_ring(L) + tip_visual(L, title, body))),
            ('spotlight', 'D · Spotlight', 'Todo oscuro menos Listas; para seguir, tocas Listas o la ✕.', home_map(L, spotlight(L) + tip_visual(L, title, body)))]
    kk = 216 / W

    def cell(key, name, note, screen):
        a, b, e, neg = j[key]
        best = key == 'dibujo'
        return (f'<div><div class="lab" style="{"color:" + ACCENT if best else ""}">{nw(name)}</div>{crop(screen, 400, kk)}'
                f'<div class="jv">{nw(note)}</div><div class="jv"><b>{a}&nbsp;%</b> lo entiende más rápido · <b>{b}&nbsp;%</b> lo prueba · '
                f'estorba&nbsp;<b>{e:.1f}</b>&nbsp;de&nbsp;4 · negocios&nbsp;<b>{neg}&nbsp;%</b></div></div>')

    grid = (f'<div class="two">{cell(*opts[0])}{cell(*opts[1])}</div><div class="two" style="margin-top:16px">{cell(*opts[2])}{cell(*opts[3])}</div>')
    dark = home_map(D, tip_visual(D, 'Las listas que guardas, también en el mapa',
                                  'Toca Listas y elige una o varias: el mapa enseña solo sus lugares, junto a los que sigues.'))
    light_long = home_map(L, tip_visual(L, 'Las listas que guardas, también en el mapa',
                                        'Toca Listas y elige una o varias: el mapa enseña solo sus lugares, junto a los que sigues.'))
    cases = (f'<div class="lab">Claro</div>{crop(opts[1][3], 372, K)}'
             f'<div class="two" style="margin-top:16px"><div><div class="lab">Lo más largo</div>{crop(light_long, 430, kk)}</div>'
             f'<div><div class="lab">Oscuro y lo más largo</div>{crop(dark, 430, kk)}</div></div>')
    body_ = (box('Las cuatro, junto a Listas', grid + notes([
                ('Jev:', f'36 comensales y 24 negocios. El dibujo gana en todo: se entiende más rápido, se prueba más y es el que menos estorba. '
                         f'El spotlight casi nadie lo entiende mejor y es el que más estorba; a un negocio con prisa, {rush:.1f} de 4.')]))
             + box('B · Con dibujo, con sus casos', cases + notes([
                ('El dibujo:', 'lo que pasa al tocar, en el tono del acento para que no se confunda con el mapa de verdad (NN/g).'),
                ('Lo demás:', 'como ayer: junto a lo que explica, la ✕ a la derecha, sin oscurecer. Se va al usarlo o con la ✕, y no vuelve; uno al día como máximo.')]),
                   tag('Recomendada', True), True))
    return page(21, 'El tip, con dibujo', 'Visual y sin spotlight: el mapa sigue a la vista mientras lo lees.', body_,
                'La tarjeta de novedades (la de ayer, como Claude) se queda para después de una actualización. Con tu sí construyo las dos piezas.')


for n, make in ((19, p19), (20, p20), (21, p21)):
    (HERE / f'perfil-ayuda-{n}.html').write_text(make())
print('ok')
