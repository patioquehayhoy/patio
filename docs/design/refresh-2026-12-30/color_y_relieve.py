"""Color del botón y relieve (Parco, 30 dic 2026; videos «el color…» y «aplicar el diseño para los botones…» de Lora PATIO).
Tablero 1, el color del botón que destaca, en el editor del menú (claro y oscuro):
  A · el naranja más oscuro, solo en botones (#D6410D, 4.5:1 con blanco).
  B · el botón en tinta y el naranja para lo chico (Divan, 28 dic).
  C · como está (#F2612F claro 3.2:1, #FF6A3D oscuro 2.9:1).
Tablero 2, el relieve con el naranja de hoy: plano, luz en la orilla (el filo de vidrio de mirra y askstudio) y hundido
(las superficies cóncavas de Crisol), en «Publicar» y en el «+» de Crear junto a la barra.
Medidas de components/button.tsx (50, esquina 12.5, Type.row 16/21 seminegrita), action-bar.tsx (12 arriba, 16 abajo,
filo de barra fija) y bottom-tab-bar.tsx (56, cápsula de 4, «+» de 32)."""
import re
import subprocess
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / 'assets/fonts/prueba'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
ic = lambda name, size, color: f'<span class="ic" style="font-size:{size}px;color:{color}">&#{GLYPHS[name]};</span>'

LIGHT = dict(bg='#F8F8F5', surface='#FFFFFF', text='#111214', sec='#4A4A47', mute='#6F6F6A', accent='#F2612F',
             line='rgba(0,0,0,0.12)', edge='rgba(0,0,0,0.20)', fill='rgba(118,118,128,0.12)', border='rgba(0,0,0,0.12)',
             glass='rgba(255,255,255,0.72)', shadow='0 4px 12px rgba(0,0,0,0.08)')
DARK = dict(bg='#0A0B0D', surface='#1B1C20', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)', accent='#FF6A3D',
            line='rgba(255,255,255,0.12)', edge='rgba(255,255,255,0.20)', fill='rgba(118,118,128,0.24)', border='rgba(255,255,255,0.10)',
            glass='rgba(20,20,22,0.55)', shadow='0 4px 12px rgba(0,0,0,0.14)')
DEEP = '#D6410D'

DISHES = [('Guisados', [('Enchiladas verdes con pollo y crema', 'Con arroz y frijoles', '$95'),
                        ('Chiles rellenos de queso', 'Capeados, en caldillo de jitomate', '$110'),
                        ('Tinga de res', '', '$85')]),
          ('Sopas', [('Sopa de fideo', '', '$45'), ('Crema de elote', 'Con epazote', '$55')])]


def nw(text):
    head, _, last = text.rpartition(' ')
    return f'{head}&nbsp;{last}' if head else text


def editor(T, button_bg, button_fg, relief=''):
    rows = []
    for section, items in DISHES:
        rows.append(f'<div class="glabel" style="color:{T["text"]}">{section}</div>')
        for name, desc, price in items:
            d = f'<div class="ds" style="color:{T["sec"]}">{desc}</div>' if desc else ''
            rows.append(f'<div class="dish"><div class="dn"><div class="dt" style="color:{T["text"]}">{name}</div>{d}</div>'
                        f'<div class="dp" style="color:{T["text"]}">{price}</div></div>')
    top = (f'<div class="nav"><div class="gl" style="background:{T["glass"]};border:1px solid {T["edge"]}">{ic("chevron-back", 22, T["text"])}</div>'
           f'<div class="nt" style="color:{T["text"]}">Menú de hoy</div><div style="width:44px"></div></div>'
           f'<div class="kick" style="color:{T["sec"]}">Martes 30 de diciembre</div>')
    bar = (f'<div class="abar" style="background:{T["bg"]};border-top:0.5px solid {T["border"]}">'
           f'<div class="btn" style="background:{button_bg};color:{button_fg};{relief}">Publicar</div></div>')
    return f'<div class="phone" style="background:{T["bg"]}">{top}<div class="list">{"".join(rows)}</div>{bar}</div>'


def tabbar(T, relief=''):
    tab = lambda name, label, on: (f'<div class="tab" style="{f"background:{T["fill"]}" if on else ""}">{ic(name, 22, T["accent"] if on else T["sec"])}'
                                   f'<div class="tl" style="color:{T["accent"] if on else T["sec"]}">{label}</div></div>')
    pill = (f'<div class="pill" style="background:{T["glass"]};box-shadow:{T["shadow"]};border:1px solid {T["edge"]}">'
            f'{tab("today", "Hoy", True)}{tab("book-outline", "Menús", False)}{tab("storefront-outline", "Mi Patio", False)}</div>')
    plus = (f'<div class="plus" style="background:{T["glass"]};box-shadow:{T["shadow"]}{", " + relief if relief else ""};border:1px solid {T["edge"]}">'
            f'{ic("add", 32, T["accent"])}</div>')
    return f'<div class="tbwrap" style="background:{T["bg"]}"><div class="tbrow">{pill}{plus}</div></div>'


# Relieves. «Luz en la orilla»: el filo de vidrio que usan mirra y askstudio (dos sombras interiores de 1 px y un brillo
# arriba). «Hundido»: la sombra adentro arriba y la luz en la orilla de abajo (Crisol). React Native 0.81 dibuja
# `boxShadow` con `inset` en la arquitectura nueva (la de Patio): no pide build.
RIM = ('box-shadow:inset 1px 1px 1px -1px rgba(255,255,255,.6),inset -1px -1px 1px -1px rgba(255,255,255,.45);'
       'background-image:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0) 55%)')
SUNK = ('box-shadow:inset 0 2px 4px rgba(0,0,0,.22),inset 0 -1px 0 rgba(255,255,255,.35);'
        'background-image:linear-gradient(180deg,rgba(0,0,0,.08),rgba(255,255,255,.06))')
RIM_PLUS = 'inset 1px 1px 1px -1px rgba(255,255,255,.6), inset -1px -1px 1px -1px rgba(255,255,255,.45)'
SUNK_PLUS = 'inset 0 2px 4px rgba(0,0,0,.18), inset 0 -1px 0 rgba(255,255,255,.3)'

CSS = f"""
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Regular.otf');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Semibold.otf');font-weight:700}}
@font-face{{font-family:Ion;src:url('file://{VI}/Fonts/Ionicons.ttf')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E6E4DE;font-family:NM;padding:48px;width:max-content;font-variant-numeric:tabular-nums}}
h1{{font-size:34px;line-height:40px;font-weight:700;color:#141310}}
.intro{{font-size:17px;line-height:24px;color:#4A4843;max-width:1250px;margin-top:8px}}
h2{{font-size:21px;line-height:26px;color:#141310;margin-top:48px}}
.grid{{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px;align-items:start}}
.cap{{min-height:92px;font-size:15px;line-height:20px;color:#4A4843}}.cap b{{display:block;font-size:17px;line-height:22px;color:#141310}}
.ic{{font-family:Ion;line-height:1;display:inline-block}}
.phone{{width:393px;height:620px;border-radius:44px;overflow:hidden;position:relative;padding-top:54px}}
.nav{{display:flex;align-items:center;justify-content:space-between;padding:0 16px}}
.gl{{width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center}}
.nt{{font-size:17px;line-height:22px;font-weight:700}}
.kick{{font-size:13px;line-height:18px;padding:8px 16px 0}}
.list{{padding:0 16px}}
.glabel{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px}}
.dish{{display:flex;justify-content:space-between;gap:12px;padding:6px 0}}.dn{{flex:1}}
.dt{{font-size:16px;line-height:21px;font-weight:700}}.ds{{font-size:13px;line-height:18px;margin-top:1px}}.dp{{font-size:16px;line-height:21px}}
.abar{{position:absolute;left:0;right:0;bottom:0;padding:12px 16px 34px}}
.btn{{height:50px;border-radius:12.5px;display:flex;align-items:center;justify-content:center;font-size:16px;line-height:21px;font-weight:700}}
.tbwrap{{width:393px;height:140px;border-radius:0 0 44px 44px;display:flex;align-items:flex-start;justify-content:center;padding-top:28px;margin-top:16px}}
.tbrow{{display:flex;gap:8px;align-items:center}}
.pill{{display:flex;gap:4px;padding:4px;height:56px;border-radius:28px}}
.tab{{min-width:58px;padding:0 6px;height:48px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}}
.tl{{font-size:10px;line-height:12px;font-weight:700}}
.plus{{width:56px;height:56px;border-radius:28px;display:flex;align-items:center;justify-content:center}}
.ratio{{display:inline-block;margin-top:6px;font-size:13px;line-height:18px;padding:1px 8px;border-radius:6px}}
"""


def ratio(text, ok):
    color, bg = ('#1E6B3A', 'rgba(48,209,88,.18)') if ok else ('#A3261B', 'rgba(255,69,58,.16)')
    return f'<span class="ratio" style="color:{color};background:{bg}">{text}</span>'


def board_color():
    col = lambda cap, sub, badge, body: f'<div><div class="cap"><b>{cap}</b>{nw(sub)}<br>{badge}</div>{body}</div>'
    light = (col('A · Naranja oscuro', 'El mismo naranja más oscuro, solo en botones. Lo chico sigue en el naranja de siempre.',
                 ratio('blanco sobre #D6410D · 4.5 a 1', True), editor(LIGHT, DEEP, '#FFFFFF'))
             + col('B · Tinta', 'El botón en tinta; el naranja queda en lo chico: la pestaña, el +, «ahora», Seguir.',
                   ratio('#F8F8F5 sobre tinta · 17.6 a 1', True), editor(LIGHT, LIGHT['text'], LIGHT['bg']))
             + col('C · Como está', 'El naranja de marca de fondo, como hoy.', ratio('blanco sobre #F2612F · 3.2 a 1', False),
                   editor(LIGHT, LIGHT['accent'], '#FFFFFF')))
    dark = (col('A · Naranja oscuro', 'El mismo tono en oscuro.', ratio('blanco sobre #D6410D · 4.5 a 1', True), editor(DARK, DEEP, '#FFFFFF'))
            + col('B · Tinta', 'En oscuro la tinta es el blanco cálido y la letra va oscura.', ratio('#0A0B0D sobre #F8F8F5 · 18.5 a 1', True),
                  editor(DARK, DARK['text'], DARK['bg']))
            + col('C · Como está', 'El naranja de oscuro.', ratio('blanco sobre #FF6A3D · 2.9 a 1', False), editor(DARK, DARK['accent'], '#FFFFFF')))
    intro = ('El texto de un botón pide 4.5 a 1 contra su fondo (WCAG AA); el nuestro mide 16 en seminegrita y no llega a «texto grande», '
             'que baja la vara a 3 a 1. Mismo editor y mismos datos: solo cambia el botón que destaca.')
    return (f'<h1>El color del botón que destaca</h1><div class="intro">{nw(intro)}</div>'
            f'<h2>Claro</h2><div class="grid">{light}</div><h2>Oscuro</h2><div class="grid">{dark}</div>')


def board_relief():
    col = lambda cap, sub, body: f'<div><div class="cap"><b>{cap}</b>{nw(sub)}</div>{body}</div>'
    out = []
    for name, T in (('Claro', LIGHT), ('Oscuro', DARK)):
        acc = T['accent']
        out.append(f'<h2>{name}</h2><div class="grid">'
                   + col('Plano', 'Como hoy.', editor(T, acc, '#FFFFFF') + tabbar(T))
                   + col('Luz en la orilla', 'El filo de vidrio de mirra y askstudio: luz de 1 px en la orilla y un brillo arriba.',
                         editor(T, acc, '#FFFFFF', RIM) + tabbar(T, RIM_PLUS))
                   + col('Hundido', 'La superficie cóncava de Crisol: sombra adentro arriba y la orilla de abajo con luz.',
                         editor(T, acc, '#FFFFFF', SUNK) + tabbar(T, SUNK_PLUS))
                   + '</div>')
    intro = ('Solo en lo que se toca para hacer algo: el botón que destaca y el + de Crear. Las cajas, filas y campos se quedan planos. '
             'React Native 0.81 ya dibuja sombras interiores en la arquitectura nueva: no pide build.')
    return f'<h1>Relieve en lo que se toca</h1><div class="intro">{nw(intro)}</div>{"".join(out)}'


def shoot(body, out):
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = HERE / (out.stem + '.html')
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 40 * 2
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={out}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', out)


if __name__ == '__main__':
    shoot(board_color(), ROOT / 'docs/design/color-boton-2026-12-30.png')
    shoot(board_relief(), ROOT / 'docs/design/relieve-boton-2026-12-30.png')
