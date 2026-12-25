#!/usr/bin/env python3
"""Still 24 dic 2026: el botón del perfil que lleva sus lugares al Mapa. A mapa · B pin · C «Mapa» · D «Ver en el mapa»."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
CARA = ROOT / 'artifacts/img/listas/cara-2.jpg'
W = 375
L = dict(bg='#F8F8F5', text='#111214', sec='#4A4A47', mute='#8A8A85', accent='#F2612F', fill='rgba(118,118,128,0.12)')
D = dict(bg='#0A0B0D', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)', accent='#FF6A3D', fill='rgba(118,118,128,0.24)')
def ic(code, size, color): return f'<span class="i" style="font-size:{size}px;line-height:{size}px;color:{color}">&#x{code:x};</span>'
def second(t, opt):
    if opt == 'A': return f'<div class="b sq" style="background:{t["fill"]}">{ic(0xf443, 20, t["text"])}</div>'
    if opt == 'B': return f'<div class="b sq" style="background:{t["fill"]}">{ic(0xf3c5, 20, t["text"])}</div>'
    if opt == 'C': return f'<div class="b" style="background:{t["fill"]};color:{t["text"]};padding:0 14px;gap:6px">{ic(0xf443, 18, t["text"])}Mapa</div>'
    return f'<div class="b fl" style="background:{t["fill"]};color:{t["text"]}">Ver en el mapa</div>'
def head(t, opt, follow='Seguir'):
    fb = (f'<div class="b fl" style="background:{t["accent"]};color:#fff">{follow}</div>' if follow.startswith('Seguir') else
          f'<div class="b fl" style="background:{t["fill"]};color:{t["text"]}">{follow}</div>')
    return (f'<div class="ph" style="background:{t["bg"]}"><div class="top"><div class="av" style="background-image:url(\'file://{CARA}\')"></div>'
            f'<div style="flex:1"><div class="nm" style="color:{t["text"]}">Arturo M.</div><div class="nums" style="color:{t["text"]}"><div><b>24</b>reseñas</div><div><b>312</b>seguidores</div><div><b>180</b>seguidos</div></div></div></div>'
            f'<div class="bio" style="color:{t["text"]}">Bares y fondas de la Roma y la Narvarte. Si tiene mezcal, ahí&nbsp;estoy.</div>'
            f'<div class="btns">{fb}{second(t, opt)}</div></div>')
CAP = {'A': ('A · Mapa doblado', 'El símbolo de mapa de Apple (Mapas, «map»). Cuadrado gris como el tercer botón de Instagram.'),
       'B': ('B · Pin', 'Un pin de ubicación. Se confunde con «dónde está» un lugar.'),
       'C': ('C · Mapa con palabra', 'Ícono y «Mapa»: Apple, Buttons: símbolo, texto o los dos.'),
       'D': ('D · «Ver en el mapa»', 'Solo palabra, mitad y mitad con «Seguir». Más claro, pesa igual que seguir.')}
css = f"""@font-face{{font-family:Ion;src:url('file://{ION}')}}body{{margin:0;background:#e9e7e2;font-family:-apple-system,'Helvetica Neue',sans-serif}}.i{{font-family:Ion}}
.wrap{{padding:28px 32px}}.row{{display:flex;gap:28px;margin-bottom:18px}}.lab{{font-size:15px;font-weight:700;color:#292929;margin:0 0 10px}}
.ph{{width:{W}px;border-radius:24px;padding:20px 0 20px;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}.top{{display:flex;gap:16px;align-items:center;padding:0 16px}}
.av{{width:80px;height:80px;border-radius:40px;background-size:cover;flex:none}}.nm{{font-size:17px;font-weight:600;line-height:22px}}
.nums{{display:flex;justify-content:space-between;margin-top:6px;font-size:15px;line-height:20px}}.nums div{{display:flex;flex-direction:column}}.nums b{{font-size:17px;line-height:22px;font-weight:600}}
.bio{{font-size:15px;line-height:20px;padding:12px 16px 0}}.btns{{display:flex;gap:8px;padding:12px 16px 0}}
.b{{height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;white-space:nowrap}}.fl{{flex:1}}.sq{{width:44px;flex:none}}
.cap{{width:{W}px;margin-top:8px}}.ct{{font-size:14px;font-weight:700;color:#292929}}.cs{{font-size:12px;line-height:16px;color:#5a5a55;margin-top:3px}}"""
opts = 'ABCD'
html = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body data-size="{64 + W*4 + 28*3}x{28*2 + 3*(30 + 210 + 18) + 60}"><div class="wrap">']
for title, t, follow in (('Claro · Seguir', L, 'Seguir'), ('Claro · ya lo sigues', L, 'Siguiendo'), ('Oscuro · Seguir también', D, 'Seguir también')):
    html.append(f'<div class="lab">{title}</div><div class="row">')
    for o in opts:
        html.append(f'<div>{head(t, o, follow)}')
        if title.startswith('Oscuro'): html.append(f'<div class="cap"><div class="ct">{CAP[o][0]}</div><div class="cs">{CAP[o][1]}</div></div>')
        html.append('</div>')
    html.append('</div>')
html.append('</div></body></html>')
Path(__file__).with_name('boton-mapa.html').write_text(''.join(html)); print('ok')
