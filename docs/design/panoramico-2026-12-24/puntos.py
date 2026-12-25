#!/usr/bin/env python3
"""Still del mapa, segunda vuelta (24 dic 2026): sin negro ni filo, y el semáforo como superíndice.
Uso: python3 docs/design/panoramico-2026-12-24/puntos.py && zsh render.sh puntos.html ../mapa-puntos-2-2026-12-24.png"""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
GIROS = ROOT / 'assets/fonts/PatioGiros.ttf'
W, H = 270, 440
GLYPH = {'fondita': ('g', 0xe006), 'tacos': ('g', 0xe002), 'postres': ('g', 0xe004), 'elotes': ('g', 0xe003),
         'jugos': ('g', 0xe001), 'bar': ('i', 0xf635), 'cafe': ('i', 0xf1ca), 'antojitos': ('i', 0xf2f0), 'mariscos': ('i', 0xf30b)}
# x, y, giro, sigues, menú de hoy; el semáforo sale de ESTADO
P = [
  (40, 132, 'fondita', 0, 1), (118, 124, 'cafe', 1, 1), (196, 138, 'bar', 0, 0), (240, 118, 'tacos', 0, 1),
  (84, 170, 'tacos', 1, 0), (156, 172, 'fondita', 0, 1),
  # Álvaro Obregón: muchos juntos
  (52, 214, 'bar', 0, 1), (74, 206, 'fondita', 1, 1), (96, 218, 'antojitos', 0, 0), (120, 208, 'bar', 0, 1), (142, 216, 'cafe', 0, 1),
  (166, 207, 'postres', 0, 0), (188, 219, 'tacos', 0, 1), (210, 209, 'bar', 1, 1), (232, 217, 'mariscos', 0, 0),
  (60, 282, 'jugos', 0, 1), (136, 270, 'fondita', 0, 0), (214, 284, 'bar', 0, 1),
  (34, 346, 'fondita', 1, 1), (100, 332, 'elotes', 0, 0), (168, 352, 'tacos', 0, 1), (236, 338, 'antojitos', 0, 0),
  (74, 404, 'cafe', 0, 1), (196, 400, 'fondita', 0, 0),
]
THEMES = {
  'light': dict(land='#e9e8e0', road='#ffffff', av='#ffffff', park='#dde0d4', water='#c8cfd8', label='#8c8c84', text='#111214', accent='#F2612F',
                drop='rgba(255,255,255,0.92)', shadow='rgba(0,0,0,0.12)', gray='#8E8E93', ring='#FFFFFF', glass='rgba(255,255,255,0.62)', edge='rgba(0,0,0,0.20)', mute='#8A8A85'),
  'dark': dict(land='#191a1b', road='#262626', av='#2e2e2e', park='#232424', water='#0e0e10', label='#5a5a52', text='#F8F8F5', accent='#FF6A3D',
               drop='rgba(18,19,22,0.90)', shadow='rgba(0,0,0,0.24)', gray='#AEAEB2', ring='#1B1C20', glass='rgba(20,20,22,0.55)', edge='rgba(255,255,255,0.20)', mute='rgba(248,248,245,0.5)'),
}

def glyph(name, size, color):
    fam, code = GLYPH[name]
    return f'<span class="{fam}" style="font-size:{size}px;color:{color}">&#x{code:x};</span>'

def collide(order):
    placed, icons = [], set()
    for i in order:
        x, y = P[i][0], P[i][1]
        if all(abs(x - px) >= 30 or abs(y - py) >= 30 for px, py in placed):
            placed.append((x, y)); icons.add(i)
    return icons

def mapsvg(t):
    s = [f'<svg width="{W}" height="{H}" style="position:absolute;left:0;top:0">', f'<rect width="{W}" height="{H}" fill="{t["land"]}"/>',
         f'<rect x="150" y="236" width="74" height="62" rx="6" fill="{t["park"]}"/>', f'<path d="M-10 420 Q 80 380 140 440" stroke="{t["water"]}" stroke-width="0" fill="none"/>']
    for x in range(14, W, 44): s.append(f'<line x1="{x}" y1="0" x2="{x+18}" y2="{H}" stroke="{t["road"]}" stroke-width="3"/>')
    for y in range(40, H, 58): s.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y-10}" stroke="{t["road"]}" stroke-width="3"/>')
    s.append(f'<line x1="0" y1="218" x2="{W}" y2="206" stroke="{t["av"]}" stroke-width="9"/>')
    s.append(f'<line x1="22" y1="0" x2="34" y2="{H}" stroke="{t["av"]}" stroke-width="9"/>')
    s.append(f'<text x="160" y="232" font-size="9" fill="{t["label"]}" transform="rotate(-2.6 160 232)">Álvaro Obregón</text>')
    s.append(f'<text x="44" y="300" font-size="9" fill="{t["label"]}" transform="rotate(88 44 300)">Insurgentes</text>')
    s.append(f'<text x="156" y="270" font-size="8" fill="{t["label"]}">Plaza Río de Janeiro</text>')
    s.append('</svg>')
    return ''.join(s)

css = f"""@font-face{{font-family:Ion;src:url('file://{ION}')}}@font-face{{font-family:Giros;src:url('file://{GIROS}')}}
body{{margin:0;background:#e9e7e2;font-family:-apple-system,'Helvetica Neue',sans-serif}}
.wrap{{padding:28px 32px}}.row{{display:flex;gap:24px;margin-bottom:20px}}.lab{{font-size:15px;font-weight:600;color:#292929;margin:0 0 10px}}
.ph{{width:{W}px;height:{H}px;border-radius:28px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.i,.ii{{font-family:Ion}}.g{{font-family:Giros}}.i{{margin-right:6px}}
.dot{{position:absolute;width:10px;height:10px;border-radius:50%}}
.drop{{position:absolute;width:26px;height:26px;border-radius:13px 13px 13px 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center}}
.up{{transform:rotate(45deg);display:flex;line-height:1}}.drop span{{font-family:inherit}}.drop .i{{font-family:Ion;margin:0}}.drop .g{{font-family:Giros}}
.search{{position:absolute;left:12px;right:12px;top:14px;height:44px;border-radius:22px;display:flex;align-items:center;padding:0 14px;font-size:16px;backdrop-filter:blur(10px)}}
.chips{{position:absolute;left:12px;top:66px;display:flex;gap:8px}}.chip{{height:32px;border-radius:16px;padding:0 12px;display:flex;align-items:center;font-size:13px;font-weight:600;backdrop-filter:blur(10px)}}
.cap{{width:{W}px;margin-top:10px}}.ct{{font-size:14px;font-weight:600;color:#292929}}.cs{{font-size:12px;line-height:16px;color:#5a5a55;margin-top:3px}}"""

# Semáforo de cada lugar (abierto, cierra pronto, cerrado), con los colores nuevos del tema.
ESTADO = ['o','o','x','o','x','o','o','o','x','c','o','x','o','o','x','o','x','o','o','x','o','x','c','x']
SEM = {'light': {'o': '#15803D', 'c': '#B88600', 'x': '#8A8A85'}, 'dark': {'o': '#30D158', 'c': '#FFD60A', 'x': '#8a8a8a'}}
GRAPHITE = {'light': '#7A7A7F', 'dark': '#9A9AA0'}

def pins(opt, t, theme):
    out = []
    if opt == 'A':
        for x, y, g, f, h in P:
            c = t['accent'] if f else t['text']
            out.append(f'<div class="dot" style="left:{x-5}px;top:{y-5}px;background:{c};box-shadow:0 1px 3px {t["shadow"]}"></div>')
        return ''.join(out)
    hot = (lambda f, h: h) if opt == 'D' else (lambda f, h: f)
    order = sorted(range(len(P)), key=lambda i: (-(hot(P[i][3], P[i][4])), -P[i][1]))
    icons = collide(order)
    for i, (x, y, g, f, h) in enumerate(P):
        on = hot(f, h)
        if i in icons:
            out.append(f'<div class="drop" style="left:{x-13}px;top:{y-13}px;background:{t["drop"]};box-shadow:0 3px 6px {t["shadow"]}">'
                       f'<div class="up">{glyph(g, 16, t["accent"] if on else t["text"])}</div></div>')
            # Solo abierto y cierra pronto: el gris de cerrado, junto a los puntos grafito, parecía otro lugar.
            if opt in ('C', 'D') and ESTADO[i] != 'x':
                out.append(f'<div class="sem" style="left:{x+9-3.5}px;top:{y-9-3.5}px;background:{SEM[theme][ESTADO[i]]}"></div>')
        else:
            c = t['accent'] if on else GRAPHITE[theme]
            out.append(f'<div class="dot" style="left:{x-4}px;top:{y-4}px;width:8px;height:8px;background:{c};box-shadow:0 1px 2px {t["shadow"]}"></div>')
    return ''.join(out)

def chrome(t):
    return (f'<div class="search" style="background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["edge"]};color:{t["mute"]}">'
            f'<span class="i" style="font-size:16px;color:{t["mute"]}">&#xf55f;</span>¿Qué se te antoja?</div>'
            f'<div class="chips"><div class="chip" style="background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["edge"]};color:{t["text"]}">Filtros</div>'
            f'<div class="chip" style="background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["edge"]};color:{t["text"]}">Listas</div></div>')

CAP = {
  'A': ('A · Como está', 'De lejos, puntos en tinta y en naranja (lo que sigues); los dibujos salen hasta unas cuadras.'),
  'B': ('B · Grafito, sin filo', 'Los dibujos en cuanto caben y, donde no, un punto grafito sin filo. Naranja = lo que sigues (Mapa personal, 3 nov).'),
  'C': ('C · B con superíndice', 'Tu idea: en la esquina de cada dibujo, verde si está abierto y ámbar si cierra pronto, como en las filas. Sin el gris de cerrado: junto a los puntos parecía otro lugar.'),
  'D': ('D · C con naranja = menú de hoy', 'Lo que pidió Jev: el naranja para quien publicó hoy (51 %); para lo que sigues, 1 %. Reabre el Mapa personal (3 nov).'),
}
css2 = css + ".sem{position:absolute;width:7px;height:7px;border-radius:50%}"
cols = ['A', 'B', 'C', 'D']
html = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css2}</style></head><body data-size="{32*2+W*4+24*3}x{28*2+ (H+10)*2 + 20 + 30 + 96}"><div class="wrap">']
for theme in ('light', 'dark'):
    t = THEMES[theme]
    html.append(f'<div class="lab">{"Claro" if theme=="light" else "Oscuro"} · la misma colonia, el mismo zoom</div><div class="row">')
    for c in cols:
        html.append(f'<div><div class="ph">{mapsvg(t)}{pins(c, t, theme)}{chrome(t)}</div>')
        if theme == 'dark':
            ct, cs = CAP[c]; html.append(f'<div class="cap"><div class="ct">{ct}</div><div class="cs">{cs}</div></div>')
        html.append('</div>')
    html.append('</div>')
html.append('</div></body></html>')
Path(__file__).with_name('puntos.html').write_text(''.join(html))
print('ok')
