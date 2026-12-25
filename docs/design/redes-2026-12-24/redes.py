#!/usr/bin/env python3
"""Still del 24 dic 2026: las piezas para redes dentro de cada red, en el iPhone 17 de Apple, con su formato,
su zona segura y para qué sirve cada una según Instagram. Estilo de revista: una foto, un título, la firma y aire.
Firma con la regla B (Parco, 24 dic 2026): la P en lo que publica la cuenta; Patio, grande y solo, donde hay que leer el nombre.
Fotos: las portadas por giro aprobadas (design-source/portadas-2026-11-28). El texto de marca lo escribe Parco.
Uso: python3 redes.py && zsh render.sh <ruta completa>/redes.html ../redes-formatos-2026-12-24.png"""
from comun import (ACCENT, BONE, INK, LOGO_K, LOGO_W, MARK_K, MUTE, QR, ROOT, SOFT, APPICON, IMG, cap, css, homebar, ion, nw, phone, statusbar)
from pathlib import Path

K = 0.6
POR = ROOT / 'design-source/portadas-2026-11-28'
CHILES, JAMAICA, CACAO, CAFE = (POR / n for n in ('1-tacos-chile-guajillo.jpg', '2-fonda-jamaica.jpg', '3-postres-cacao.jpg', '4-cafeteria-flor-de-cafe.jpg'))
FER, MARY = IMG / 'cara-4.jpg', IMG / 'lugar-1.jpg'
IG_BLUE, IG_LINE = '#0095F6', '#DBDBDB'
VEIL = 'linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,0) 62%)'
PAIR = ('¿Qué hay hoy?', 'Saaaaaaabes.')
P_W, P_K = Path(__file__).with_name('logo') / 'p-white.png', Path(__file__).with_name('logo') / 'p-ink.png'
WM_RATIO = 880 / 161
BADGES = Path(__file__).with_name('insignias')
APPLE_BADGE, GOOGLE_BADGE = BADGES / 'app-store-es-mx.svg', BADGES / 'google-play-es-419.png'
APPLE_RATIO, GOOGLE_RATIO = 119.66407 / 40, 646 / 192
ICON_RADIUS = 0.2237  # la esquina del ícono de iOS


def bg(img, pos='center'):
    return f"background:#000 url('file://{img}') {pos}/cover no-repeat"


def low(img, drop):
    """La portada baja: su negro de arriba se vuelve el lugar del título y la planta no lo toca."""
    return f"background:#000 url('file://{img}') center {drop}px/100% auto no-repeat"


def art(inner, w, h, show_w, style=''):
    """Una pieza en su tamaño real (unidades de 3 px: 360 = 1080 px), escalada a show_w."""
    k = show_w / w
    return (f'<div class="artbox" style="width:{show_w:.1f}px;height:{h * k:.1f}px"><div class="art" style="width:{w}px;height:{h}px;'
            f'transform:scale({k:.5f});{style}">{inner}</div></div>')


def wm(white, x, y, h=15):
    return f'<img class="wm" src="file://{LOGO_W if white else LOGO_K}" style="left:{x}px;top:{y}px;height:{h}px">'


def pm(white, x, y, h=16):
    """La P: firma lo que publica la cuenta (regla B)."""
    return f'<img class="wm" src="file://{P_W if white else P_K}" style="left:{x}px;top:{y}px;height:{h}px">'


def big(white, y, h=40, w=360):
    """Patio grande y solo, al centro: el cierre (regla B)."""
    return wm(white, (w - h * WM_RATIO) / 2, y, h)


def stores(y, h=40, w=360):
    """Las insignias oficiales (Apple, App Store Marketing Guidelines; Google, Partner Marketing Hub): la de Apple primero,
    las dos negras, del mismo alto y con un cuarto de su alto entre ellas. 40 = 120 px en 1080 (Apple pide 40 px o más)."""
    aw, gw, gap = APPLE_RATIO * h, GOOGLE_RATIO * h, h / 4
    x = (w - aw - gap - gw) / 2
    return (f'<img class="wm" src="file://{APPLE_BADGE}" style="left:{x:.1f}px;top:{y}px;height:{h}px">'
            f'<img class="wm" src="file://{GOOGLE_BADGE}" style="left:{x + aw + gap:.1f}px;top:{y}px;height:{h}px">')


def closing(y):
    """El cierre: Patio grande, el par, «Búscanos como Patio» (Parco, 24 dic) y dónde bajarla. Mide 264."""
    return (big(True, y) + f'<div class="d30 ctr" style="top:{y + 76}px;color:#fff">{PAIR[0]}</div>'
            f'<div class="d20 ctr" style="top:{y + 114}px;color:#fff">{PAIR[1]}</div>'
            f'<div class="dek ctr" style="top:{y + 188}px;color:rgba(255,255,255,.88)">{nw("Búscanos como Patio")}</div>' + stores(y + 224))


def firma(kind, x, y):
    """La firma del cartel: Patio (hoy, regla B), la P sola o la P con Patio."""
    icon = (f'<div class="wm" style="left:{x}px;top:{y - 5}px;width:24px;height:24px;border-radius:{24 * ICON_RADIUS:.1f}px;'
            f'background:url(\'file://{APPICON}\') center/cover;box-shadow:inset 0 0 0 .6px rgba(0,0,0,.22)"></div>')
    if kind == 'p':
        return icon
    if kind == 'pp':
        return icon + wm(False, x + 32, y, 14)
    return wm(False, x, y, 14)


def stack(y, title, sub):
    """Título y crédito en bloque, como revista: el crédito va justo abajo del título, sea de uno o de dos renglones."""
    return (f'<div class="stk" style="top:{y}px"><div class="d30" style="position:static">{nw(title)}</div>'
            f'<div class="sm" style="position:static;margin-top:8px;color:rgba(255,255,255,.88)">{nw(sub)}</div></div>')


def at(x, y, w, cls, text, color, extra=''):
    return f'<div class="{cls}" style="left:{x}px;top:{y}px;width:{w}px;color:{color};{extra}">{nw(text)}</div>'


# ── Las piezas, en su tamaño (1 unidad = 3 px) ───────────────────────────────────────────────────────────
def reel_cover():  # 360 × 640: el título vive entre el 14 % de arriba y el 35 % de abajo, y dentro del 3:4 del perfil
    return (f'<div class="full" style="{low(JAMAICA, 240)}"></div>{pm(True, 22, 96)}'
            + at(22, 135, 300, 'kick', 'Martes 13 de enero · Narvarte', 'rgba(255,255,255,.75)')
            + at(22, 159, 300, 'd34', 'Cocina Doña Mary', '#fff')
            + at(22, 253, 268, 'dek', 'Mole de olla, enchiladas verdes y agua de jamaica. Comida corrida, $95.', 'rgba(255,255,255,.88)'))


def reel_guides():
    z = 'background:rgba(242,97,47,.28);border:1px dashed rgba(255,255,255,.85)'
    lab = lambda x, y, s: f'<div class="glab" style="left:{x}px;top:{y}px">{s}</div>'
    return (f'<div class="g" style="left:0;top:0;width:360px;height:90px;{z}"></div><div class="g" style="left:0;top:416px;width:360px;height:224px;{z}"></div>'
            f'<div class="g" style="left:0;top:90px;width:22px;height:326px;{z}"></div><div class="g" style="left:338px;top:90px;width:22px;height:326px;{z}"></div>'
            f'<div class="g" style="left:0;top:80px;width:356px;height:476px;border:2px dashed #fff"></div>'
            + lab(30, 40, '14 % · lo tapa Instagram') + lab(30, 520, '35 % · nombre, texto y botones') + lab(30, 566, 'el recuadro: lo que se ve en tu perfil (3:4)'))


def reel_end():  # al centro de la zona segura (90 a 416)
    return f'<div class="full" style="background:{INK}"></div>' + closing(121)


def car_cover():  # 360 × 480
    return (f'<div class="full" style="{low(CAFE, 130)}"></div>{pm(True, 22, 22)}'
            + stack(62, '5 cafés para trabajar en Polanco', 'Lista de Fer G. · 5 lugares'))


def car_place():
    return (f'<div class="full" style="background:{BONE}"></div>{pm(False, 22, 22)}'
            f'<div class="d34" style="left:22px;top:56px;color:{ACCENT}">1</div>'
            + at(22, 102, 316, 'd26', 'Café Andrómaco', INK)
            + at(22, 140, 300, 'dek', 'Enchufes en la barra, wifi que sí aguanta y un americano de $45.', SOFT)
            + f'<div class="ph" style="left:22px;top:192px;width:316px;height:222px;{bg(CAFE, "center 22%")}"></div>'
            + at(22, 426, 316, 'sm', 'Granada · abre a las 8:00 · nota de Fer G.', SOFT))


def car_end():
    return f'<div class="full" style="background:{INK}"></div>' + closing(108)


def tile_number():
    return (f'<div class="full" style="background:{BONE}"></div>{pm(False, 22, 22)}<div class="d200" style="left:12px;top:44px;color:{ACCENT}">3</div>'
            + at(22, 300, 316, 'd30', 'fondas con mole los miércoles', INK))


def tile_photo(img, title, sub, drop=130):
    return f'<div class="full" style="{low(img, drop)}"></div>{pm(True, 22, 22)}' + stack(62, title, sub)


def tile_pair():
    return (f'<div class="full" style="background:{INK}"></div>{big(True, 138)}'
            f'<div class="d30 ctr" style="top:216px;color:#fff">{PAIR[0]}</div><div class="d20 ctr" style="top:254px;color:#fff">{PAIR[1]}</div>')


def print_poster(kind='patio'):  # carta: 306 × 396 (1 unidad ≈ 0.7 mm)
    return (f'<div class="full" style="background:{BONE}"></div><div class="band" style="{bg(JAMAICA, "center 46%")}"><div class="full" style="background:rgba(0,0,0,.35)"></div>'
            f'<div class="d22" style="left:22px;top:92px;color:#fff">{PAIR[0]}</div><div class="d14" style="left:22px;top:120px;color:#fff">{PAIR[1]}</div></div>'
            + at(22, 170, 262, 'd26', 'Cocina Doña Mary', INK)
            + f'<img class="qr" src="file://{QR}" style="left:16px;top:214px;width:122px;height:122px">'
            + at(146, 226, 140, 'pr13', 'Escanea: menú de hoy, horario y cómo llegar', SOFT)
            + at(146, 292, 140, 'pr12', 'quehayhoy.mx/<wbr>cocina‑dona‑mary', INK)
            + firma(kind, 22, 360))


# ── El póster de Compartir (components/menu-poster-card.tsx): Patio en tinta y, debajo, el par ─────────────────────────
MENU = [('Primer tiempo', [('Sopa de fideo', ''), ('Arroz rojo', '')]),
        ('Segundo tiempo', [('Mole de olla', 'Con arroz y frijoles'), ('Enchiladas verdes', ''), ('Chiles rellenos', 'De queso, capeados')]),
        ('Postre', [('Gelatina de leche', '')])]


def poster():
    body = ''.join(f'<div class="msec"><div class="sec">{t}</div>' + ''.join(
        f'<div class="mrow"><div><div class="mn">{nw(n)}</div>{f"<div class=md>{nw(d)}</div>" if d else ""}</div></div>' for n, d in dishes) + '</div>'
        for t, dishes in MENU)
    return (f'<div class="poster"><div class="phead"><div class="pdate">Martes 13 de enero</div><div class="b32">{nw("Cocina Doña Mary")}</div>'
            f'<div class="pprice"><span>Comida corrida</span><span class="b21">$95</span></div></div><div class="mcard">{body}</div>'
            f'<div class="pfoot"><img src="file://{LOGO_K}" class="pwm">{nw("¿Qué hay hoy? Saaaaaaabes.")}</div></div>')


# ── Las redes ───────────────────────────────────────────────────────────────────────────────────────────
def av(img, d, ring=''):
    return f'<div class="av" style="width:{d}px;height:{d}px;background-image:url(\'file://{img}\');{ring}"></div>'


def tabbar(dark, active):
    c = '#fff' if dark else INK
    icons = [('home' if active == 0 else 'home-outline'), ('film' if active == 1 else 'film-outline'), 'paper-plane-outline', 'search-outline']
    items = ''.join(f'<div class="tb">{ion(n, 27, c)}</div>' for n in icons)
    edge = '' if dark else f'box-shadow:inset 0 1px 0 {IG_LINE};'
    return (f'<div class="tabbar" style="background:{"#000" if dark else "#fff"};{edge}">{items}<div class="tb">{av(FER, 27)}</div></div>')


def ig_reel():
    right = lambda icon, n, y: (f'<div class="rc" style="top:{y}px">{ion(icon, 28, "#fff")}<div class="rn">{n}</div></div>')
    return (f'<div class="screen" style="background:#000">{art(reel_cover(), 360, 640, 402)}{statusbar("#fff")}'
            f'<div class="reelsbar"><span>Reels</span>{ion("chevron-down", 16, "#fff")}<span style="flex:1"></span>{ion("camera-outline", 27, "#fff")}</div>'
            + right('heart-outline', '2,140', 440) + right('chatbubble-outline', '86', 506) + right('paper-plane-outline', '1,320', 572)
            + f'<div class="rc" style="top:640px">{ion("ellipsis-horizontal", 22, "#fff")}</div>'
            f'<div class="audio" style="background-image:url(\'file://{APPICON}\')"></div>'
            f'<div class="who"><div class="av" style="width:32px;height:32px;background-image:url(\'file://{APPICON}\')"></div><b>patio</b><span class="fol">Seguir</span></div>'
            f'<div class="rcap">Lo de hoy en la Narvarte: Cocina Doña Mary… <span style="opacity:.7">más</span></div>'
            f'<div class="raudio">{ion("musical-notes", 12, "#fff")}<span>patio · Audio original</span></div>{tabbar(True, 1)}{homebar("#fff")}</div>')


def ig_feed():
    dots = ''.join(f'<i style="background:{IG_BLUE if i == 0 else "#C7C7C7"}"></i>' for i in range(7))
    return (f'<div class="screen" style="background:#fff;color:{INK}">{statusbar(INK)}'
            f'<div class="igtop"><span class="igw">Instagram</span><span style="flex:1"></span>{ion("heart-outline", 26, INK)}{ion("paper-plane-outline", 26, INK)}</div>'
            f'<div class="ph-head"><div class="duo">{av(APPICON, 30, "box-shadow:0 0 0 2px #fff")}{av(FER, 30, "position:absolute;left:14px;top:10px;box-shadow:0 0 0 2px #fff")}</div>'
            f'<div><div class="n14"><b>patio</b> y <b>fer.g</b></div><div class="n12">Polanco, Ciudad de México</div></div><span style="flex:1"></span>{ion("ellipsis-horizontal", 20, INK)}</div>'
            f'<div style="position:absolute;left:0;top:156px">{art(car_cover(), 360, 480, 402)}</div><div class="count">1/7</div>'
            f'<div class="acts">{ion("heart-outline", 26, INK)}{ion("chatbubble-outline", 25, INK)}{ion("paper-plane-outline", 25, INK)}'
            f'<div class="cdots">{dots}</div><span style="flex:1"></span>{ion("bookmark-outline", 25, INK)}</div>'
            f'<div class="likes">1,284 Me gusta</div><div class="igcap"><b>patio</b> 5 cafés para trabajar en Polanco, de @fer.g… <span style="color:{MUTE}">más</span></div>'
            f'{tabbar(False, 0)}{homebar(INK)}</div>')


def ig_profile():
    tiles = [(f'<div style="position:absolute;left:0;top:-80px;width:360px;height:640px">{reel_cover()}</div>', 'film'), (car_cover(), 'copy'), (tile_pair(), ''),
             (tile_number(), 'copy'), (tile_photo(CACAO, 'Pastelería La Nube', 'Tres leches, $45 · Del Valle'), 'film'),
             (tile_photo(CHILES, 'Tacos de canasta', 'El Vilsito · Narvarte', 90), '')]
    w = (402 - 2) / 3
    grid = ''.join(f'<div class="gt" style="left:{(i % 3) * (w + 1):.1f}px;top:{(i // 3) * (w * 4 / 3 + 1):.1f}px">{art(a, 360, 480, w)}'
                   + (f'<div class="gti">{ion("film" if kind == "film" else "copy", 16, "#fff")}</div>' if kind else '') + '</div>'
                   for i, (a, kind) in enumerate(tiles))
    hl = ''.join(f'<div class="hl"><div class="hc"><div class="hci" style="{bg(img, pos)}"></div></div><div class="n12" style="color:{INK}">{name}</div></div>'
                 for img, name, pos in ((JAMAICA, 'Narvarte', 'center 40%'), (CAFE, 'Cafés', 'center 30%'), (CHILES, 'Tacos', 'center 40%'),
                                        (CACAO, 'Postres', 'center 40%'), (JAMAICA, 'Roma', 'center 70%')))
    stats = ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in (('48', 'publicaciones'), ('12.4 mil', 'seguidores'), ('180', 'seguidos')))
    return (f'<div class="screen" style="background:#fff;color:{INK}">{statusbar(INK)}'
            f'<div class="pnav">{ion("chevron-back", 26, INK)}<b>patio</b>{ion("ellipsis-horizontal", 22, INK)}</div>'
            f'<div class="phd">{av(APPICON, 86, f"box-shadow:0 0 0 1px {IG_LINE}")}<div class="pst">{stats}</div></div>'
            f'<div class="pbio"><b>Patio</b><br>{PAIR[0]}<br>{PAIR[1]}<br><span class="lnk">{ion("link-outline", 14, "#00376B")} quehayhoy.mx</span></div>'
            f'<div class="pbtn"><div style="background:{IG_BLUE};color:#fff">Seguir</div><div>Mensaje</div><div class="sq">{ion("person-add-outline", 16, INK)}</div></div>'
            f'<div class="hls">{hl}</div><div class="ptabs"><div class="on">{ion("grid", 24, INK)}</div><div>{ion("film-outline", 24, MUTE)}</div>'
            f'<div>{ion("person-circle-outline", 24, MUTE)}</div></div><div class="grid">{grid}</div>{homebar(INK)}</div>')


def ig_story():
    return (f'<div class="screen" style="background:#000">{statusbar("#fff")}<div class="story" style="background:linear-gradient(#cfc6b4,#8e8676)">'
            f'<div class="sbars"><i style="background:#fff"></i><i></i></div>'
            f'<div class="shead">{av(MARY, 32)}<b>cocinadonamary</b><span>2 h</span><span style="flex:1"></span>{ion("ellipsis-horizontal", 22, "#fff")}{ion("close", 28, "#fff")}</div>'
            f'<div class="scenter"><div style="transform:scale(.86);transform-origin:50% 50%">{poster()}</div>'
            f'<div class="sticker">{ion("link", 18, IG_BLUE)}<span>QUEHAYHOY.MX</span></div></div></div>'
            f'<div class="reply"><div class="rfield">Enviar mensaje</div>{ion("heart-outline", 28, "#fff")}{ion("paper-plane-outline", 27, "#fff")}</div>{homebar("#fff")}</div>')


def wa_status():
    return (f'<div class="screen" style="background:#000">{statusbar("#fff")}<div class="wbars"><i></i><i style="opacity:.4"></i></div>'
            f'<div class="whead">{ion("chevron-back", 26, "#fff")}{av(MARY, 36)}<div><b>Cocina Doña Mary</b><div>hoy, 11:02</div></div>'
            f'<span style="flex:1"></span>{ion("ellipsis-horizontal", 22, "#fff")}</div>'
            f'<div class="wcenter"><div style="transform:scale(.94);transform-origin:50% 50%">{poster()}</div></div>'
            f'<div class="wcap">Menú de hoy 👉 <u>quehayhoy.mx/cocina-dona-mary</u></div>'
            f'<div class="wreply">{ion("chevron-up", 20, "#fff")}<span>Responder</span></div>{homebar("#fff")}</div>')


# ── La firma: cómo sí y cómo no ─────────────────────────────────────────────────────────────────────────
def logo_tile(inner, ok, label):
    mark = ion('checkmark-circle' if ok else 'close-circle', 18, '#15803D' if ok else '#D70015')
    return f'<div class="lt"><div class="ltb">{inner}</div><div class="ltl">{mark}<span>{nw(label)}</span></div></div>'


LOGOS = ''.join([
    logo_tile(f'<div class="full" style="{bg(CAFE, "center 60%")}"></div><div class="full" style="background:rgba(0,0,0,.35)"></div><img src="file://{P_W}" class="lp">',
              True, 'La P: lo que publica la cuenta'),
    logo_tile(f'<div class="full" style="background:{INK}"></div><img src="file://{LOGO_W}" class="lc">', True,
              'Patio, grande y solo: cierre, vista previa, póster y entrada'),
    logo_tile(f'<div class="full" style="background:{BONE}"></div><img src="file://{LOGO_K}" class="lc">', True, 'Tinta sobre claro, blanco sobre tinta o foto con velo'),
    logo_tile(f'<div class="full" style="background:{ACCENT}"></div><div class="lpair">Saaaaaaabes.<img src="file://{LOGO_W}"></div>', False,
              'Pegado al par, sin su aire (la pieza 1 de ayer)'),
    logo_tile(f'<div class="full" style="background:{BONE}"></div><img src="file://{LOGO_K}" class="lc" style="opacity:.8">', False,
              'Con transparencia (la pieza 4 de ayer)'),
    logo_tile(f'<div class="full" style="background:{BONE}"></div><div class="lpst"><img src="file://{MARK_K}">¿Qué hay hoy? Saaaaaaabes.</div>', False,
              'Gris al 45 %: así firmaba el póster hasta hoy'),
])

CSS = css() + f"""
.screen{{position:absolute;inset:0;overflow:hidden}}.artbox{{position:relative;overflow:hidden;flex:none}}.art{{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden}}
.full{{position:absolute;inset:0}}.stk{{position:absolute;left:22px;width:316px;color:#fff}}.wm{{position:absolute}}.g{{position:absolute;box-sizing:border-box}}
.glab{{position:absolute;font-size:12px;line-height:16px;font-weight:700;color:#fff;background:rgba(0,0,0,.55);padding:2px 6px;border-radius:4px}}
.kick,.d34,.d30,.d26,.d22,.d14,.d20,.d200,.dek,.sm,.pr13,.pr12{{position:absolute}}
.kick{{font-size:12px;line-height:16px;font-weight:700}}.d34{{font-family:Monument;font-size:34px;line-height:41px}}.d30{{font-family:Monument;font-size:30px;line-height:37px}}
.d26{{font-family:Monument;font-size:26px;line-height:32px}}.d22{{font-family:Monument;font-size:22px;line-height:27px}}.d20{{font-family:Monument;font-size:20px;line-height:25px}}
.d14{{font-family:Monument;font-size:14px;line-height:18px}}.d200{{font-family:Monument;font-size:240px;line-height:240px}}
.dek{{font-size:15px;line-height:20px}}.sm{{font-size:12px;line-height:16px}}.pr13{{font-size:13px;line-height:18px}}.pr12{{font-size:12px;line-height:16px;font-weight:700}}
.ctr{{left:0;right:0;text-align:center}}.ph{{position:absolute}}.band{{position:absolute;left:0;top:0;right:0;height:150px}}.qr{{position:absolute;image-rendering:pixelated}}
.av{{border-radius:50%;background-size:cover;background-position:center;flex:none}}
.tabbar{{position:absolute;left:0;right:0;bottom:0;height:84px;display:flex;justify-content:space-around;padding-top:8px;box-sizing:border-box;z-index:25}}.tb{{height:40px;display:flex;align-items:center}}
.reelsbar{{position:absolute;left:16px;right:16px;top:64px;display:flex;align-items:center;gap:4px;color:#fff;font-size:22px;font-weight:700}}
.rc{{position:absolute;right:10px;width:44px;display:flex;flex-direction:column;align-items:center;color:#fff}}.rn{{font-size:12px;line-height:16px;font-weight:600;margin-top:2px}}
.audio{{position:absolute;right:16px;top:690px;width:28px;height:28px;border-radius:6px;background-size:cover;box-shadow:0 0 0 2px #fff}}
.who{{position:absolute;left:16px;top:620px;display:flex;align-items:center;gap:8px;color:#fff;font-size:14px}}
.fol{{font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,.6);border-radius:8px;padding:3px 10px}}
.rcap{{position:absolute;left:16px;right:70px;top:662px;color:#fff;font-size:14px;line-height:18px;white-space:nowrap;overflow:hidden}}
.raudio{{position:absolute;left:16px;top:688px;display:flex;gap:6px;align-items:center;color:#fff;font-size:12px}}
.igtop{{position:absolute;left:16px;right:16px;top:62px;height:44px;display:flex;align-items:center;gap:18px}}.igw{{font-size:24px;font-weight:700;letter-spacing:-.5px}}
.ph-head{{position:absolute;left:12px;right:12px;top:112px;display:flex;align-items:center;gap:10px}}.duo{{position:relative;width:46px;height:42px}}
.n14{{font-size:14px;line-height:18px}}.n12{{font-size:12px;line-height:16px;color:{SOFT}}}
.count{{position:absolute;right:14px;top:170px;font-size:12px;font-weight:600;color:#fff;background:rgba(0,0,0,.6);border-radius:12px;padding:4px 8px}}
.acts{{position:absolute;left:14px;right:14px;top:698px;display:flex;align-items:center;gap:16px}}.cdots{{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:4px}}
.cdots i{{width:6px;height:6px;border-radius:3px}}.likes{{position:absolute;left:14px;top:732px;font-size:14px;font-weight:700}}
.igcap{{position:absolute;left:14px;right:14px;top:752px;font-size:14px;line-height:18px;white-space:nowrap;overflow:hidden}}.igmore{{position:absolute;left:14px;top:802px;font-size:14px;color:{MUTE}}}
.pnav{{position:absolute;left:12px;right:16px;top:62px;height:44px;display:flex;align-items:center;justify-content:space-between;font-size:17px}}
.phd{{position:absolute;left:16px;right:16px;top:112px;display:flex;align-items:center;gap:24px}}.pst{{flex:1;display:flex;justify-content:space-between}}
.pst div{{display:flex;flex-direction:column;align-items:center;font-size:13px}}.pst b{{font-size:17px;line-height:22px}}
.pbio{{position:absolute;left:16px;right:16px;top:208px;font-size:14px;line-height:18px}}.lnk{{color:#00376B;font-weight:600;display:inline-flex;gap:4px;align-items:center}}
.pbtn{{position:absolute;left:16px;right:16px;top:296px;display:flex;gap:6px}}.pbtn div{{flex:1;height:32px;border-radius:8px;background:#EFEFEF;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600}}
.pbtn .sq{{flex:none;width:34px}}.hls{{position:absolute;left:16px;top:344px;display:flex;gap:18px}}.hl{{width:64px;display:flex;flex-direction:column;align-items:center;gap:6px}}
.hc{{width:64px;height:64px;border-radius:32px;box-shadow:0 0 0 1px {IG_LINE};display:flex;align-items:center;justify-content:center}}.hci{{width:58px;height:58px;border-radius:29px}}
.ptabs{{position:absolute;left:0;right:0;top:442px;display:flex}}.ptabs div{{flex:1;height:44px;display:flex;align-items:center;justify-content:center}}.ptabs .on{{box-shadow:inset 0 -1px 0 {INK}}}
.grid{{position:absolute;left:0;right:0;top:488px;bottom:0}}.gt{{position:absolute}}.gti{{position:absolute;right:6px;top:6px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}}
.story{{position:absolute;left:0;right:0;top:54px;height:715px;border-radius:12px;overflow:hidden}}
.sbars{{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:4px}}.sbars i{{flex:1;height:2px;border-radius:1px;background:rgba(255,255,255,.4)}}
.shead{{position:absolute;left:12px;right:8px;top:20px;display:flex;align-items:center;gap:8px;color:#fff;font-size:14px}}.shead span{{opacity:.75}}
.scenter{{position:absolute;inset:60px 0 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}}
.sticker{{display:flex;align-items:center;gap:6px;background:#fff;border-radius:8px;padding:9px 14px;margin-top:-30px;font-size:16px;font-weight:700;color:{IG_BLUE};box-shadow:0 2px 8px rgba(0,0,0,.18)}}
.reply{{position:absolute;left:12px;right:12px;top:780px;display:flex;align-items:center;gap:14px}}
.rfield{{flex:1;height:44px;border-radius:22px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4);display:flex;align-items:center;padding:0 16px;color:#fff;font-size:15px}}
.wbars{{position:absolute;left:8px;right:8px;top:56px;display:flex;gap:4px}}.wbars i{{flex:1;height:2px;border-radius:1px;background:#fff}}
.whead{{position:absolute;left:8px;right:12px;top:66px;display:flex;align-items:center;gap:8px;color:#fff;font-size:13px}}.whead b{{font-size:16px}}.whead div div{{opacity:.75}}
.wcenter{{position:absolute;left:0;right:0;top:110px;bottom:120px;display:flex;align-items:center;justify-content:center}}
.wcap{{position:absolute;left:16px;right:16px;bottom:78px;text-align:center;color:#fff;font-size:15px;line-height:20px}}
.wreply{{position:absolute;left:0;right:0;bottom:24px;display:flex;flex-direction:column;align-items:center;color:#fff;font-size:15px}}
.poster{{width:332px;background:{BONE};border-radius:22px;overflow:hidden;color:{INK}}}.phead{{padding:20px 22px 12px}}
.pdate{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin-bottom:4px}}
.pprice{{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;font-size:15px;line-height:20px;color:{SOFT}}}.pprice .b21{{color:{INK}}}
.mcard{{margin:0 14px;padding:12px;background:#fff;border-radius:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}}
.sec{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin-bottom:4px}}.msec+.msec{{margin-top:14px}}
.mrow{{padding:3px 0}}.mn{{font-size:15px;line-height:20px;font-weight:700}}.md{{font-size:13px;line-height:18px;color:{SOFT}}}
.pfoot{{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;font-size:12px;line-height:16px;color:{MUTE}}}.pwm{{height:15px}}
.row{{display:flex;gap:28px;align-items:flex-start}}.cell{{width:{450 * K:.0f}px}}.flat{{box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.sect{{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:40px 0 14px}}
.lt{{width:178px}}.ltb{{position:relative;height:96px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}.lc{{position:absolute;left:50%;top:50%;height:22px;transform:translate(-50%,-50%)}}
.lp{{position:absolute;left:50%;top:50%;height:22px;transform:translate(-50%,-50%)}}
.ltl{{display:flex;gap:6px;margin-top:8px;font-size:13px;line-height:18px;color:#3a3a36}}.ltl .i{{flex:none;margin-top:0}}
.lpair{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:4px;font-family:Monument;font-size:15px;color:#fff}}.lpair img{{height:12px}}
.lpst{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:6px;font-size:11px;color:{MUTE}}}.lpst img{{width:22px;height:10px;opacity:.45}}
.note{{width:360px;background:#f4f2ec;border-radius:18px;padding:16px;box-sizing:border-box;font-size:13px;line-height:18px;color:#3a3a36}}.note b{{color:#292929}}"""

if __name__ == '__main__':
    phones = [
        (ig_reel(), 'Reel · Reconocimiento',
         'Lo ve sobre todo gente que no te sigue (Instagram, 2023); lo que más lo empuja es que te lo manden por DM (Mosseri, 2025). 1080 × 1920.'),
        (ig_feed(), 'Carrusel · Interacción',
         'El feed viene sobre todo de cuentas que ya sigues: aquí se guarda y se manda. 1080 × 1440 (3:4), el tamaño de la cuadrícula del perfil desde 2025.'),
        (ig_profile(), 'Tu perfil · la cuadrícula',
         'Todo se ve en 3:4 y el Reel se recorta al centro: por eso la firma y el título viven en la franja que sobrevive a los dos.'),
        (ig_story(), 'Historia · Tráfico',
         'Instagram ordena las historias por cercanía (Mosseri, 2023): la del negocio la ven sus clientes. Su póster y el sticker de enlace a su ficha.'),
        (wa_status(), 'Estado de WhatsApp · Tráfico',
         'Lo ve quien tiene guardado su número. El póster de Compartir, tal cual, y el enlace en el texto, que sí se toca.'),
    ]
    flats = [
        (art(reel_cover() + reel_guides(), 360, 640, 216), 'La zona segura del Reel',
         'Arriba 14 %, abajo 35 % y 6 % a los lados: las zonas seguras de T1, de la guía de anuncios de Meta.'),
        (art(reel_end(), 360, 640, 216), 'Su último cuadro', 'Patio grande, el par y «Búscanos como Patio» con las insignias oficiales: la de Apple primero, del mismo alto.'),
        (art(car_cover(), 360, 480, 216), 'Carrusel: portada', 'Una foto, el título y la P arriba, como revista.'),
        (art(car_place(), 360, 480, 216), 'Cada lugar', 'El número, su nota y la foto de su reseña.'),
        (art(car_end(), 360, 480, 216), 'Cierre', 'El mismo cierre, al centro del cuadro.'),
        (art(print_poster(), 306, 396, 242), 'Cartel para la puerta (carta)', 'El QR abre su ficha, con la línea C. Necesita el dominio.'),
    ]
    row1 = ''.join(f'<div class="cell">{phone(s, K)}{cap(a, b)}</div>' for s, a, b in phones)
    row2 = ''.join(f'<div style="width:{216 if i < 5 else 242}px"><div class="flat">{a}</div>{cap(t, s)}</div>' for i, (a, t, s) in enumerate(flats))
    note = ('<div class="note"><b>Canal de difusión y Live · Interacción.</b> Instagram dice que los canales son para «profundizar la conexión con tus '
            'seguidores» (feb 2023); de Live no encontré una frase oficial. Van después del lanzamiento, cuando haya a quién reunir. '
            'TikTok usa el mismo 9:16 que el Reel: sale la misma pieza.</div>')
    w = 64 + 5 * 450 * K + 4 * 28
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="{w:.0f}x1540"><div class="wrap">'
            f'<div class="title">Las piezas dentro de cada red, con su formato y su objetivo de Meta</div>'
            f'<div class="sub">{nw("Como revista: una foto, un título, la firma y aire. Objetivos de Meta: Reconocimiento, Tráfico, Interacción, Clientes potenciales, Promoción de la app y Ventas. Firma con la regla B (24 dic). El texto de marca lo escribes tú; aquí va lo de la app (nombres, platillos, precios).")}</div>'
            f'<div class="row">{row1}</div><div class="sect">Las piezas, solas</div><div class="row">{row2}</div>'
            f'<div class="sect">{nw("La firma, regla B: la P en lo que publica la cuenta y Patio, grande y solo, donde hay que leer el nombre. Una por pieza, de 16 pt o más (48 px en 1080) y con su aire (35 % de su alto)")}</div>'
            f'<div class="row" style="gap:16px">{LOGOS}{note}</div></div></body></html>')
    out = Path(__file__).with_name('redes.html')
    out.write_text(html)
    print(out)
