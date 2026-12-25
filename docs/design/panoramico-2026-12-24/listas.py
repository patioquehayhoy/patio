#!/usr/bin/env python3
"""Still del 24 dic 2026: la lista de alguien en el mapa (como Google Maps) y «sus lugares en el mapa» desde un perfil."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
GIROS = ROOT / 'assets/fonts/PatioGiros.ttf'
CARA = ROOT / 'artifacts/img/listas/cara-2.jpg'
L1, L2, L3 = (ROOT / f'artifacts/img/listas/lugar-{i}.jpg' for i in (1, 2, 3))
W, H = 340, 600
T = dict(land='#e9e8e0', road='#ffffff', park='#dde0d4', text='#111214', sec='#4A4A47', mute='#8A8A85', accent='#F2612F', fill='rgba(118,118,128,0.12)',
         line='rgba(0,0,0,0.12)', edge='rgba(0,0,0,0.20)', glass='rgba(255,255,255,0.62)', surface='#FFFFFF', bg='#F8F8F5')
def ic(code, size, color, fam='i'): return f'<span class="{fam}" style="font-size:{size}px;color:{color}">&#x{code:x};</span>'
def check(on): return (f'<div class="ck" style="background:{T["accent"]}">{ic(0xf21d, 15, "#fff")}</div>' if on else f'<div class="ck" style="box-shadow:inset 0 0 0 1.5px {T["mute"]}"></div>')
def row(lead, title, sub, lit=False, right=''):
    return (f'<div class="row" style="{"background:"+T["fill"]+";" if lit else ""}"><div class="lead">{lead}</div><div class="tx"><div class="t">{title}</div>'
            f'<div class="s">{sub}</div></div>{right}</div>')
def mapbg():
    s = [f'<svg width="{W}" height="{H}" style="position:absolute;left:0;top:0"><rect width="{W}" height="{H}" fill="{T["land"]}"/><rect x="160" y="250" width="80" height="70" rx="6" fill="{T["park"]}"/>']
    for x in range(10, W, 46): s.append(f'<line x1="{x}" y1="0" x2="{x+20}" y2="{H}" stroke="{T["road"]}" stroke-width="3"/>')
    for y in range(30, H, 60): s.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y-10}" stroke="{T["road"]}" stroke-width="3"/>')
    s.append(f'<line x1="0" y1="232" x2="{W}" y2="218" stroke="{T["road"]}" stroke-width="9"/></svg>')
    return ''.join(s)
def drop(x, y, code, hot, fam='i'):
    return (f'<div class="drop" style="left:{x-13}px;top:{y-13}px"><div class="up">{ic(code, 16, T["accent"] if hot else T["text"], fam)}</div></div>')
def chrome(extra=''):
    g = f'background:{T["glass"]};box-shadow:inset 0 0 0 1px {T["edge"]}'
    return (f'<div class="search" style="{g};color:{T["mute"]}">{ic(0xf55f, 16, T["mute"])}<span style="margin-left:6px">¿Qué se te antoja?</span></div>'
            f'<div class="chips"><div class="chip" style="{g}">Filtros</div><div class="chip" style="{g}">Listas · 1</div>{extra}</div>')
# F1: Listas
f1 = (f'<div class="ph">{mapbg()}{chrome()}<div class="sheet" style="top:150px"><div class="grab"></div><div class="sh">Listas</div>'
      f'<div class="gl">tus listas</div><div class="box">{row(check(False), "Para el viernes", "5 lugares")}{row(check(False), "Tacos de la Narvarte", "12 lugares")}</div>'
      f'<div class="gl">guardadas</div><div class="box">{row(check(True), "Bares de la Roma", "De Arturo M. · 8 lugares", True)}{row(check(False), "Pozole y caldos para días&nbsp;fríos", "De Valeria C. · 6 lugares")}</div>'
      f'</div></div>')
# F2: la lista en el mapa
pins = [(60, 210, 0xf635, 1), (110, 200, 0xf635, 0), (168, 196, 0xf635, 1), (222, 214, 0xf635, 1), (86, 286, 0xf635, 0), (250, 150, 0xf635, 1), (200, 300, 0xf635, 0), (140, 160, 0xf635, 1)]
chipx = f'<div class="chip" style="background:{T["fill"]};backdrop-filter:blur(10px)">Bares de la Roma {ic(0xf24a, 14, T["sec"])}</div>'
def placerow(img, name, sub):
    return row(f'<div class="tile" style="background-image:url(\'file://{img}\')"></div>', name, sub)
f2 = (f'<div class="ph">{mapbg()}{"".join(drop(*p) for p in pins)}{chrome(chipx)}<div class="sheet" style="top:340px"><div class="grab"></div>'
      f'<div class="lh"><div><div class="lt">Bares de la Roma</div><div class="ls">De Arturo M. · 8 lugares</div></div>'
      f'<div class="sv" style="background:{T["fill"]};color:{T["text"]}">Guardada</div></div>'
      f'<div class="box">{placerow(L1, "La Clandestina", "Bar · Roma Norte · 350 m")}{placerow(L2, "Licorería Limantour", "Bar · Roma Norte · 600 m")}</div></div></div>')
# F3: perfil
f3 = (f'<div class="ph" style="background:{T["bg"]}"><div class="handle">arturo.m</div><div class="ptop"><div class="av" style="background-image:url(\'file://{CARA}\')"></div>'
      f'<div class="pn"><div class="pname">Arturo Méndez</div><div class="nums"><div><b>24</b><span>reseñas</span></div><div><b>312</b><span>seguidores</span></div><div><b>180</b><span>seguidos</span></div></div></div></div>'
      f'<div class="bio">Bares y fondas de la Roma y la Narvarte. Si tiene mezcal, ahí estoy.</div>'
      f'<div class="btns"><div class="follow" style="background:{T["accent"]}">Seguir</div><div class="mapb" style="background:{T["fill"]}">{ic(0xf443, 20, T["text"])}</div></div>'
      f'<div class="tabs"><div class="tab on">{ic(0xf595, 20, T["text"])}</div><div class="tab">{ic(0xf356, 20, T["mute"])}</div><div class="tab">{ic(0xf3bf, 20, T["mute"])}</div></div>'
      f'<div class="review"><div class="rh"><b>Licorería Limantour</b> · Roma Norte</div><div class="stars">★★★★★</div><div class="rt">El mezcal de la casa y las tostadas de atún. Los jueves hay música.</div></div></div>')
f4 = (f'<div class="ph">{mapbg()}{"".join(drop(x, y + 40, c, h) for x, y, c, h in pins)}{"".join(drop(x, y, c, h) for x, y, c, h in [(70, 420, 0xf2f0, 1), (190, 450, 0xe002, 0)][:1])}'
      f'<div class="search" style="background:{T["glass"]};box-shadow:inset 0 0 0 1px {T["edge"]};color:{T["mute"]}">{ic(0xf55f, 16, T["mute"])}<span style="margin-left:6px">¿Qué se te antoja?</span></div>'
      f'<div class="chips">{chipx.replace("Bares de la Roma", "Lugares de Arturo")}<div class="chip" style="background:{T["glass"]};box-shadow:inset 0 0 0 1px {T["edge"]}">Bares de la Roma</div><div class="chip" style="background:{T["glass"]};box-shadow:inset 0 0 0 1px {T["edge"]}">Bares</div></div>'
      f'<div class="sheet" style="top:430px"><div class="grab"></div><div class="lh"><div><div class="lt">Lugares de Arturo</div><div class="ls">24 reseñas · 2 listas · 26 lugares</div></div></div></div></div>')
css = f"""@font-face{{font-family:Ion;src:url('file://{ION}')}}@font-face{{font-family:Giros;src:url('file://{GIROS}')}}
body{{margin:0;background:#e9e7e2;font-family:-apple-system,'Helvetica Neue',sans-serif;color:{T['text']}}}.i{{font-family:Ion}}.g{{font-family:Giros}}
.wrap{{padding:28px 32px;display:flex;gap:24px}}.ph{{width:{W}px;height:{H}px;border-radius:32px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.search{{position:absolute;left:12px;right:12px;top:50px;height:44px;border-radius:22px;display:flex;align-items:center;padding:0 14px;font-size:16px}}
.chips{{position:absolute;left:12px;right:12px;top:102px;display:flex;gap:8px}}.chip{{height:32px;border-radius:16px;padding:0 12px;display:flex;align-items:center;gap:4px;font-size:13px;font-weight:600;white-space:nowrap}}
.sheet{{position:absolute;left:0;right:0;bottom:0;background:rgba(248,248,245,.94);border-radius:26px 26px 0 0;box-shadow:inset 0 0 0 1px {T['edge']};padding:0 16px}}
.grab{{width:36px;height:4px;border-radius:2px;background:rgba(0,0,0,.1);margin:8px auto 4px}}.sh{{font-size:17px;font-weight:600;text-align:center;line-height:22px;margin:4px 0 4px}}
.gl{{font-size:13px;font-weight:700;color:{T['sec']};margin:16px 0 8px 12px}}.box{{background:{T['surface']};border-radius:18px;box-shadow:inset 0 0 0 1px {T['line']};overflow:hidden}}
.row{{display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px}}.lead{{width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:none}}
.ck{{width:22px;height:22px;border-radius:11px;display:flex;align-items:center;justify-content:center}}.tx{{flex:1;min-width:0}}.t{{font-size:16px;font-weight:600;line-height:21px}}.s{{font-size:13px;line-height:18px;color:{T['sec']}}}
.tile{{width:44px;height:44px;border-radius:11px;background-size:cover;background-position:center}}
.drop{{position:absolute;width:26px;height:26px;border-radius:13px 13px 13px 0;transform:rotate(-45deg);background:rgba(255,255,255,.94);box-shadow:0 3px 6px rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center}}.up{{transform:rotate(45deg);display:flex}}
.lh{{display:flex;align-items:center;justify-content:space-between;margin:6px 0 12px 12px}}.lt{{font-size:17px;font-weight:600;line-height:22px}}.ls{{font-size:13px;color:{T['sec']}}}
.sv{{height:32px;border-radius:8px;padding:0 12px;display:flex;align-items:center;color:#fff;font-size:13px;font-weight:700}}
.handle{{font-size:17px;font-weight:600;text-align:center;margin-top:52px}}.ptop{{display:flex;gap:16px;align-items:center;padding:16px 16px 0}}.av{{width:80px;height:80px;border-radius:40px;background-size:cover;flex:none}}
.pn{{flex:1}}.pname{{font-size:17px;font-weight:600}}.nums{{display:flex;justify-content:space-between;margin-top:6px}}.nums div{{display:flex;flex-direction:column}}.nums b{{font-size:17px}}.nums span{{font-size:13px;color:{T['sec']}}}
.bio{{font-size:15px;line-height:20px;padding:12px 16px 0}}.btns{{display:flex;gap:8px;padding:12px 16px 0}}.follow{{flex:1;height:36px;border-radius:9px;color:#fff;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center}}
.mapb{{width:44px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center}}
.tabs{{display:flex;margin-top:12px;border-bottom:1px solid {T['line']}}}.tab{{flex:1;height:44px;display:flex;align-items:center;justify-content:center}}.tab.on{{box-shadow:inset 0 -1.5px 0 {T['text']}}}
.review{{padding:16px}}.rh{{font-size:15px}}.stars{{color:{T['text']};font-size:13px;margin-top:4px;letter-spacing:1px}}.rt{{font-size:15px;line-height:20px;margin-top:4px}}
.cap{{width:{W}px;margin-top:10px}}.ct{{font-size:14px;font-weight:600;color:#292929}}.cs{{font-size:12px;line-height:16px;color:#5a5a55;margin-top:3px}}"""
caps = [('1 · Listas en el mapa', 'Las que guardaste se eligen con el mismo círculo que las tuyas (hoy llevan › y te sacan del mapa).'),
        ('2 · La lista, sobre el mapa', 'Solo sus lugares, su nombre arriba para quitarla y la lista abajo con quién la armó, como Google Maps. Jev: 89 %.'),
        ('3 · Su perfil', 'Junto a «Seguir», el botón del mapa (como el segundo botón de Instagram). Reabre «un solo botón a lo ancho» (3 dic).'),
        ('4 · Sus lugares en el mapa', 'El mismo mapa de siempre con todo lo suyo; arriba eliges una de sus listas o un tipo. Jev: 49 % botón, 44 % pestaña aparte.')]
frames = [f1, f2, f3, f4]
html = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body data-size="{64+W*4+72}x{56+H+90}"><div class="wrap">']
for f, (t, d) in zip(frames, caps): html.append(f'<div>{f}<div class="cap"><div class="ct">{t}</div><div class="cs">{d}</div></div></div>')
html.append('</div></body></html>')
Path(__file__).with_name('listas.html').write_text(''.join(html)); print('ok')
