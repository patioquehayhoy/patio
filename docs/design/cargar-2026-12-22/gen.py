"""Cómo abre la ficha mientras llega (22 dic 2026): Hoy (la rueda) contra la forma de la
pantalla en gris (A quieta, B late, C brillo) y cómo abre. `still.html` es la foto fija;
`vivo.html` lo repite en movimiento. Medidas de app/patio/[id].tsx y tokens de lib/colors.ts."""
import html, pathlib
HERE = pathlib.Path(__file__).parent
ROOT = '/Users/parco/Patio'
ICON = dict(back=61993, share=61757, more=62158, heart=62314, heart_o=62327, star=62869, leaf=62387)
DARK = dict(name='dark', bg='#0A0B0D', fill='rgba(118,118,128,0.24)', text='#F8F8F5', sec='rgba(248,248,245,0.7)',
            mute='rgba(248,248,245,0.5)', accent='#FF6A3D', glass='rgba(20,20,22,0.55)', edge='rgba(255,255,255,0.20)', edgew='1px')
LIGHT = dict(name='light', bg='#F8F8F5', fill='rgba(118,118,128,0.12)', text='#111214', sec='#4A4A47',
             mute='#8A8A85', accent='#F2612F', glass='rgba(246,246,244,0.84)', edge='rgba(0,0,0,0.20)', edgew='0.5px')
W, H, TOP = 393, 760, 59           # iPhone de 393; área segura de arriba 59
HERO, NAV_Y = 320, TOP + 8         # HERO_HEIGHT; la barra de «‹» a insets.top + 8
ID_BOTTOM = 44                     # heroIdentity bottom: 44
CARD_Y = HERO - 26                 # la tarjeta se traslapa con la foto (Radius.sheet)

MENU = [
  ('Comida corrida', '$85', [
    dict(name='Sopa de fideo', likes=0),
    dict(name='Arroz rojo', likes=7),
    dict(name='Mole con pollo', desc='Pierna o muslo, con tortillas', likes=412, mine=True),
    dict(name='Enfrijoladas', desc='Rellenas de queso fresco', likes=31, veg=True),
  ]),
  ('Guisados', None, [
    dict(name='Chilaquiles rojos con pollo y huevo estrellado', desc='Con crema, queso fresco y frijoles', price='$145', likes=1300),
    dict(name='Pozole rojo', desc='Grande, con tostadas', price='$180', likes=86),
    dict(name='Agua de horchata', price='$25', likes=12),
  ]),
]
# La forma que se dibuja mientras llega: lo de siempre en una ficha (título y precio de la sección,
# platillos con y sin descripción, precios a la derecha). Anchos fijos, nunca al azar.
SHAPE = [
  (0.46, True, [(0.42, None, False), (0.34, None, False), (0.58, 0.62, False), (0.48, 0.54, False)]),
  (0.34, False, [(0.78, 0.58, True), (0.44, 0.40, True), (0.52, None, True)]),
]

def ico(code, size, color, extra=''):
    return f'<i class="ico" style="font-size:{size}px;color:{color};{extra}">&#{code};</i>'

def compact(n):
    if n >= 1_000_000: return f"{n/1_000_000:.1f}".removesuffix('.0') + 'M'
    if n >= 1000: return f"{n/1000:.1f}".removesuffix('.0') + 'k'
    return str(n)

def nb(text):
    """Cero viudas: las dos últimas palabras van juntas."""
    words = text.split(' ')
    return html.escape(' '.join(words[:-2] + ['\u00a0'.join(words[-2:])])) if len(words) > 2 else html.escape(text)

def glass(code, c, x, y, size=44, plain=False):
    if plain:
        return f'<div class="nav plain" style="left:{x}px;top:{y}px">{ico(code, 20, c["sec"])}</div>'
    return (f'<div class="nav glass" style="left:{x}px;top:{y}px;background:{c["glass"]};box-shadow:inset 0 0 0 {c["edgew"]} {c["edge"]}">'
            f'{ico(code, 20, c["text"])}</div>')

def nav_bar(c, more=True):
    out = glass(ICON['back'], c, 16, NAV_Y)
    right = W - 16 - 44
    out += glass(ICON['share'], c, right, NAV_Y)
    if more: out += glass(ICON['more'], c, right - 8 - 44, NAV_Y, plain=True)
    return out

def bar(x, y, w, h, extra=''):
    """La forma de un texto: el alto de su letra, centrado en su renglón; esquina = alto ÷ 4."""
    return f'<div class="ph" style="left:{x:.1f}px;top:{y:.1f}px;--x:{x:.1f}px;--y:{y:.1f}px;width:{w:.1f}px;height:{h}px;border-radius:{h/4:.2f}px;{extra}"></div>'

def text_bar(x, line_y, line_h, size, w):
    h = round(size * 0.75)
    return bar(x, line_y + (line_h - h) / 2, w, h)

# ── La ficha completa ──
def ficha(c):
    hero = (f'<div class="hero" style="height:{HERO}px;background-image:url(file://{ROOT}/assets/hero/botanica-3.jpg)">'
            f'<div class="veil"></div></div>')
    idy = HERO - ID_BOTTOM - (39 + 4 + 20 + 16 + 36)
    identity = (f'<div class="identity" style="top:{idy}px">'
                f'<div class="title">Fonda Doña Mary</div>'
                f'<div class="facts">★\u00a04.8\u00a0(128) · 450 m · $85</div>'
                f'<div class="meta"><div class="followers"><b>1,240</b> seguidores</div>'
                f'<div class="follow" style="background:{c["accent"]}">Seguir</div></div></div>')
    body = ''
    for title, price, items in MENU:
        head = f'<div class="ghead"><div class="gtitle" style="color:{c["text"]}">{title}</div>'
        if price: head += f'<div class="gprice" style="color:{c["text"]}">{price}</div>'
        head += '</div>'
        rows = ''
        for d in items:
            marks = f'<span class="nb">&nbsp;&nbsp;{ico(ICON["leaf"], 14, c["mute"])}</span>' if d.get('veg') else ''
            left = f'<div class="name" style="color:{c["text"]}">{nb(d["name"])}{marks}</div>'
            if d.get('desc'): left += f'<div class="desc" style="color:{c["sec"]}">{nb(d["desc"])}</div>'
            pr = f'<div class="price" style="color:{c["text"]}">{d["price"]}</div>' if d.get('price') else ''
            mine = d.get('mine')
            col = f'<div class="heart">{ico(ICON["heart"] if mine else ICON["heart_o"], 16, c["accent"] if mine else c["mute"])}</div>'
            if d['likes']: col += f'<div class="count" style="color:{c["accent"] if mine else c["sec"]}">{compact(d["likes"])}</div>'
            rows += f'<div class="dish"><div class="left">{left}</div>{pr}<div class="likes">{col}</div></div>'
        body += f'<div class="group">{head}{rows}</div>'
    card = f'<div class="card" style="top:{CARD_Y}px;background:{c["bg"]}">{body}</div>'
    return hero + identity + nav_bar(c) + card

# ── La forma, mientras llega ──
def skeleton(c):
    # Lo que late o brilla es solo la forma (dos capas: la de la foto y la de la tarjeta); los
    # botones de arriba ya funcionan y no se mueven.
    out = f'<div class="ph hero-ph" style="height:{HERO}px;--x:0px;--y:0px"></div>'
    idy = HERO - ID_BOTTOM - (39 + 4 + 20 + 16 + 36)
    usable = W - 32
    out += text_bar(16, idy, 39, 32, usable * 0.66)               # el nombre (32/39)
    out += text_bar(16, idy + 39 + 4, 20, 15, usable * 0.5)       # calificación · distancia · precio (15/20)
    meta_y = idy + 39 + 4 + 20 + 16
    out += text_bar(16, meta_y + 8, 20, 15, usable * 0.32)        # seguidores
    out += bar(W - 16 - 112, meta_y, 112, 36, 'border-radius:9px')  # Seguir (112 × 36, esquina 9)
    out = f'<div class="shapes">{out}</div>'
    y = CARD_Y + 24
    card = f'<div class="card" style="top:{CARD_Y}px;background:{c["bg"]}"></div>'
    shapes = ''
    text_w = W - 32 - 21 - 8                                     # menos la columna del corazón
    for tw, with_price, rows in SHAPE:
        shapes += text_bar(16, y, 26, 21, text_w * tw)
        if with_price: shapes += text_bar(W - 16 - 21 - 8 - 36, y + 2, 22, 17, 36)
        y += 26 + 12
        for nw, dw, price in rows:
            row_w = text_w - (8 + 40 if price else 0)
            shapes += text_bar(16, y, 21, 16, row_w * nw)
            if price: shapes += text_bar(W - 16 - 21 - 8 - 34, y, 21, 16, 34)
            h = 21
            if dw: shapes += text_bar(16, y + 21 + 2, 18, 13, row_w * dw); h += 2 + 18
            y += h + 12
        y += 12
    return out + card + f'<div class="shapes">{shapes}</div>' + nav_bar(c)

def spinner(c):
    spokes = ''.join(f'<i style="transform:rotate({i*45}deg) translateY(-6.5px);opacity:{1 - i*0.1:.2f};background:{c["sec"]}"></i>' for i in range(8))
    back = glass(ICON['back'], c, 16, NAV_Y)
    cy = NAV_Y + 44 + 48
    return back + f'<div class="spin" style="top:{cy}px;left:{W/2 - 10}px">{spokes}</div>'

COLS = [
  ('hoy', 'Hoy', 'La rueda en medio y luego, de golpe, la ficha.'),
  ('a', 'A · Quieta', 'La forma de la ficha en gris, sin moverse, como el «placeholder» de Apple.'),
  ('b', 'B · Late', 'La misma forma; el gris respira cada 2 segundos.'),
  ('c', 'C · Brillo', 'La misma forma; una luz la cruza, como en Facebook.'),
  ('ok', 'Así abre', 'Igual en A, B y C: todo llega junto, en 0.2 s, sin que nada se mueva.'),
]

def phone(kind, c, live):
    cls = f'screen {c["name"]} k-{kind}' + (' live' if live else '')
    if kind == 'ok': inner = f'<div class="layer content">{ficha(c)}</div>'
    elif kind == 'hoy': inner = f'<div class="layer load">{spinner(c)}</div>' + (f'<div class="layer content">{ficha(c)}</div>' if live else '')
    else: inner = f'<div class="layer load">{skeleton(c)}</div>' + (f'<div class="layer content">{ficha(c)}</div>' if live else '')
    style = f'background:{c["bg"]};--fill:{c["fill"]};--text:{c["text"]};--sec:{c["sec"]};--mute:{c["mute"]}'
    return f'<div class="{cls}" style="{style}">{inner}</div>'

CSS = f'''
@font-face {{ font-family: Text; src: url("file://{ROOT}/assets/fonts/prueba/NeueMontreal-Regular.otf"); }}
@font-face {{ font-family: TextSemi; src: url("file://{ROOT}/assets/fonts/prueba/NeueMontreal-Semibold.otf"); }}
@font-face {{ font-family: Brand; src: url("file://{ROOT}/assets/fonts/prueba/Monument-Black.otf"); }}
@font-face {{ font-family: Ion; src: url("file://{ROOT}/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"); }}
body {{ margin: 0; background: #1B1C20; font-family: Text; color: #F8F8F5; }}
.wrap {{ display: inline-flex; flex-direction: column; gap: 32px; padding: 24px; }}
.row {{ display: flex; gap: 24px; }}
.col {{ width: {W}px; flex: none; }}
.label {{ font-family: TextSemi; font-size: 15px; line-height: 20px; margin: 0 0 4px; }}
.sub {{ font-size: 13px; line-height: 18px; color: rgba(248,248,245,0.7); margin: 0 0 12px; min-height: 36px; }}
.screen {{ position: relative; width: {W}px; height: {H}px; border-radius: 26px; overflow: hidden; }}
.layer {{ position: absolute; inset: 0; }}
.hero {{ position: absolute; left: 0; top: 0; width: 100%; background-size: cover; background-position: center; }}
.veil {{ position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.08) 62%, rgba(0,0,0,0.48) 100%); }}
.identity {{ position: absolute; left: 16px; right: 16px; color: #fff; }}
.title {{ font-family: Brand; font-size: 32px; line-height: 39px; text-shadow: 0 1px 8px rgba(0,0,0,0.25); white-space: nowrap; }}
.facts {{ margin-top: 4px; font-size: 15px; line-height: 20px; color: rgba(255,255,255,0.86); text-shadow: 0 1px 6px rgba(0,0,0,0.25); }}
.meta {{ margin-top: 16px; height: 36px; display: flex; align-items: center; justify-content: space-between; }}
.followers {{ font-size: 15px; line-height: 20px; color: rgba(255,255,255,0.86); }}
.followers b {{ font-family: TextSemi; font-weight: normal; color: #fff; }}
.follow {{ width: 112px; height: 36px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-family: TextSemi; font-size: 15px; color: #fff; }}
.nav {{ position: absolute; width: 44px; height: 44px; border-radius: 22px; display: flex; align-items: center; justify-content: center; }}
.nav.glass {{ backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: 0 6px 16px rgba(0,0,0,0.2); }}
.card {{ position: absolute; left: 0; right: 0; bottom: 0; border-radius: 26px 26px 0 0; padding: 24px 16px 0; box-sizing: border-box; }}
.group {{ margin-bottom: 12px; }}
.ghead {{ display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }}
.gtitle {{ font-family: Brand; font-size: 21px; line-height: 26px; flex: 1; }}
.gprice {{ font-family: TextSemi; font-size: 17px; line-height: 22px; margin-right: 29px; }}
.dish {{ display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; }}
.left {{ flex: 1; min-width: 0; }}
.name {{ font-family: TextSemi; font-size: 16px; line-height: 21px; }}
.desc {{ margin-top: 2px; font-size: 13px; line-height: 18px; }}
.nb {{ white-space: nowrap; }}
.price {{ font-family: TextSemi; font-size: 16px; line-height: 21px; white-space: nowrap; }}
.likes {{ width: 21px; flex: none; }}
.heart {{ height: 21px; display: flex; align-items: center; justify-content: center; }}
.count {{ text-align: center; font-size: 12px; line-height: 18px; margin-top: 2px; white-space: nowrap; }}
.ico {{ font-family: Ion; font-style: normal; line-height: 1; }}
.ph {{ position: absolute; background: var(--fill); }}
.hero-ph {{ left: 0; top: 0; width: 100%; border-radius: 0; }}
.shapes {{ position: absolute; inset: 0; }}
.spin {{ position: absolute; width: 20px; height: 20px; }}
.spin i {{ position: absolute; left: 8.75px; top: 7px; width: 2.5px; height: 6px; border-radius: 1.25px; transform-origin: 1.25px 3px; }}
/* Foto fija: B a la mitad de su latido, C con la luz a media pantalla. */
.k-b:not(.live) .shapes {{ opacity: 0.5; }}
.k-c .shapes {{ -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,.5) 0%, rgba(0,0,0,.5) 33.3%, #000 50%, rgba(0,0,0,.5) 66.6%, rgba(0,0,0,.5) 100%); -webkit-mask-size: 300% 100%; -webkit-mask-position: 45% 0; }}
/* En vivo: 2.4 s llegando, luego la ficha. La rueda cambia de golpe; la forma, en 0.2 s. */
.live .content {{ opacity: 0; animation: reveal 6s linear infinite; }}
.live .load {{ animation: hide 6s linear infinite; }}
.live.k-hoy .content {{ animation: reveal-cut 6s linear infinite; }}
.live.k-hoy .load {{ animation: hide-cut 6s linear infinite; }}
.live.k-b .shapes {{ animation: pulse 2s ease-in-out infinite; }}
.live.k-c .shapes {{ animation: shimmer 3.82s linear infinite; }}
.live .spin {{ animation: spin 1s steps(8) infinite; }}
@keyframes reveal {{ 0%, 40% {{ opacity: 0; }} 43.33%, 93.33% {{ opacity: 1; }} 96.67%, 100% {{ opacity: 0; }} }}
@keyframes hide {{ 0%, 40% {{ opacity: 1; }} 43.33%, 93.33% {{ opacity: 0; }} 96.67%, 100% {{ opacity: 1; }} }}
@keyframes reveal-cut {{ 0%, 39.99% {{ opacity: 0; }} 40%, 96.66% {{ opacity: 1; }} 96.67%, 100% {{ opacity: 0; }} }}
@keyframes hide-cut {{ 0%, 39.99% {{ opacity: 1; }} 40%, 96.66% {{ opacity: 0; }} 96.67%, 100% {{ opacity: 1; }} }}
@keyframes pulse {{ 0%, 100% {{ opacity: 1; }} 50% {{ opacity: 0.5; }} }}
@keyframes shimmer {{ 0% {{ -webkit-mask-position: 100% 0; }} 89.5%, 100% {{ -webkit-mask-position: 0% 0; }} }}
@keyframes spin {{ to {{ transform: rotate(360deg); }} }}
'''
JS = '''document.fonts.ready.then(() => { const r = document.querySelector('.wrap').getBoundingClientRect();
document.body.setAttribute('data-size', Math.ceil(r.width) + 'x' + Math.ceil(r.height)); });'''

def page(live):
    kinds = [k for k in COLS if not (live and k[0] == 'ok')]
    rows = ''
    for c in (DARK, LIGHT):
        cols = ''.join(f'<div class="col"><p class="label">{title}{" · oscuro" if c is DARK else " · claro"}</p>'
                       f'<p class="sub">{nb(sub)}</p>{phone(kind, c, live)}</div>' for kind, title, sub in kinds)
        rows += f'<div class="row">{cols}</div>'
    return f'<!doctype html><html><head><meta charset="utf-8"><title>Cómo abre la ficha</title><style>{CSS}</style></head><body><div class="wrap">{rows}</div><script>{JS}</script></body></html>'

if __name__ == '__main__':
    (HERE / 'still.html').write_text(page(False))
    (HERE / 'vivo.html').write_text(page(True))
    print('ok')
