#!/usr/bin/env python3
"""Still del 24 dic 2026, segunda vuelta: dónde va «sus lugares en el mapa» en el perfil de alguien.
El botón gris con el mapa doblado repetía el ícono y la palabra de la pestaña «Mapa» de abajo (Parco).
A renglón bajo la descripción · B el mapita de la ficha · C primera fila de Listas · D cuarto número.
Uso: python3 docs/design/panoramico-2026-12-24/boton-mapa-2.py && zsh render.sh boton-mapa-2.html ../boton-mapa-perfil-2-2026-12-24.png"""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
GIROS = ROOT / 'assets/fonts/PatioGiros.ttf'
CARA = ROOT / 'artifacts/img/listas/cara-2.jpg'
L1, L2, L3 = (ROOT / f'artifacts/img/listas/lugar-{i}.jpg' for i in (1, 2, 3))
W, H = 375, 640
LIGHT = dict(bg='#F8F8F5', surface='#FFFFFF', text='#111214', sec='#4A4A47', mute='#8A8A85', accent='#F2612F', fill='rgba(118,118,128,0.12)',
             line='rgba(0,0,0,0.12)', land='#e9e8e0', road='#ffffff', park='#dde0d4', drop='rgba(255,255,255,0.96)', shadow='rgba(0,0,0,0.14)', bar='rgba(248,248,245,0.92)')
DARK = dict(bg='#0A0B0D', surface='#1B1C20', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)', accent='#FF6A3D', fill='rgba(118,118,128,0.24)',
            line='rgba(255,255,255,0.12)', land='#1d1e20', road='#2c2c2e', park='#252627', drop='rgba(28,29,32,0.96)', shadow='rgba(0,0,0,0.3)', bar='rgba(16,17,20,0.92)')

def ic(code, size, color, fam='i'):
    return f'<span class="{fam}" style="font-size:{size}px;line-height:{size}px;color:{color}">&#x{code:x};</span>'

def minimap(t, w, h, pins, r=12):
    s = [f'<svg width="{w}" height="{h}" style="position:absolute;left:0;top:0"><rect width="{w}" height="{h}" fill="{t["land"]}"/>',
         f'<rect x="{w*0.55:.0f}" y="{h*0.5:.0f}" width="{w*0.18:.0f}" height="{h*0.3:.0f}" rx="4" fill="{t["park"]}"/>']
    step = max(18, w // 7)
    for x in range(6, w, step): s.append(f'<line x1="{x}" y1="0" x2="{x+8}" y2="{h}" stroke="{t["road"]}" stroke-width="2"/>')
    for y in range(10, h, max(16, h // 4)): s.append(f'<line x1="0" y1="{y}" x2="{w}" y2="{y-6}" stroke="{t["road"]}" stroke-width="2"/>')
    s.append('</svg>')
    drops = ''.join(f'<div class="mdrop" style="left:{x*w-11:.0f}px;top:{y*h-11:.0f}px;background:{t["drop"]};box-shadow:0 2px 4px {t["shadow"]}">'
                    f'<div class="up">{ic(code, 12, t["accent"] if hot else t["text"], fam)}</div></div>' for x, y, code, fam, hot in pins)
    return f'<div class="mini" style="width:{w}px;height:{h}px;border-radius:{r}px;box-shadow:inset 0 0 0 1px {t["line"]}">{"".join(s)}{drops}</div>'

PINS = [(0.12, 0.42, 0xf635, 'i', 1), (0.27, 0.70, 0xe006, 'g', 0), (0.40, 0.33, 0xf1ca, 'i', 0), (0.52, 0.62, 0xe002, 'g', 0),
        (0.66, 0.30, 0xf635, 'i', 0), (0.78, 0.66, 0xe006, 'g', 1), (0.90, 0.40, 0xe002, 'g', 0)]

def profile(t, opt, k=1.0, count='26'):
    f = lambda px: round(px * k)
    lug = 'lugar' if count == '1' else 'lugares'
    stats = [('24', 'reseñas'), ('312', 'seguidores'), ('180', 'seguidos')]
    if opt == 'D': stats = [('24', 'reseñas'), (count, lug), ('312', 'seguidores'), ('180', 'seguidos')]
    room = W - 32 - 96 - 6 * (len(stats) - 1)
    need = sum(max(len(n) * 0.62 * 17, len(lab) * 0.5 * 15) for n, lab in stats) * k
    shrink = max(0.76, min(1.0, room / need))
    g = lambda px: round(px * k * shrink, 1)
    nums = ''.join(f'<div class="st"><b style="font-size:{g(17)}px;line-height:{f(22)}px">{n}</b>'
                   f'<span style="font-size:{g(15)}px;line-height:{f(20)}px">{lab}</span></div>' for n, lab in stats)
    link = (f'<div class="link" style="color:{t["text"]};font-size:{f(15)}px;line-height:{f(20)}px">{ic(0xf3c5, f(16), t["text"])}'
            f'<span>Sus {count} {lug} en el&nbsp;mapa</span>{ic(0xf23b, f(12), t["text"])}</div>')
    mapa = (f'<div style="margin:12px 16px 0;position:relative">{minimap(t, W - 32, 112, PINS)}</div>'
            f'<div class="mrow" style="color:{t["sec"]};font-size:{f(13)}px;line-height:{f(18)}px">{ic(0xf3c5, f(14), t["sec"])}<span>Sus {count} {lug} en el&nbsp;mapa</span>{ic(0xf23b, f(12), t["sec"])}</div>')
    tabs_on = 2 if opt == 'C' else 0
    tabs = ''.join(f'<div class="tab" style="{"box-shadow:inset 0 -2px 0 " + t["text"] if i == tabs_on else ""}">{ic(c, 22, t["text"] if i == tabs_on else t["mute"])}</div>'
                   for i, c in enumerate([0xf595 if tabs_on == 0 else 0xf599, 0xf356, 0xf3bb if tabs_on == 2 else 0xf3bf]))
    if opt == 'C':
        def lrow(lead, title, sub):
            return (f'<div class="lrow"><div class="lead">{lead}</div><div><div style="color:{t["text"]};font-size:{f(16)}px;line-height:{f(21)}px;font-weight:600">{title}</div>'
                    f'<div style="color:{t["sec"]};font-size:{f(13)}px;line-height:{f(18)}px">{sub}</div></div></div>')
        thumb = f'<div style="position:relative;width:44px;height:44px">{minimap(t, 44, 44, [(0.3, 0.45, 0xf635, "i", 0), (0.7, 0.6, 0xe006, "g", 0)], r=11)}</div>'
        cover = lambda img: f'<div style="width:44px;height:44px;border-radius:11px;background:url(\'file://{img}\') center/cover"></div>'
        content = (f'<div class="lists">{lrow(thumb, "Todos sus lugares", f"{count} {lug} en el&nbsp;mapa")}'
                   f'{lrow(cover(L2), "Bares de la Roma", "8 lugares")}{lrow(cover(L3), "Pozole y caldos para días&nbsp;fríos", "6 lugares")}</div>')
    else:
        content = (f'<div class="post"><div class="pav" style="background-image:url(\'file://{CARA}\')"></div><div><div style="color:{t["text"]};font-size:{f(15)}px;line-height:{f(20)}px;font-weight:600">Arturo M.</div>'
                   f'<div style="color:{t["sec"]};font-size:{f(13)}px;line-height:{f(18)}px">Licorería Limantour · Roma Norte</div></div></div>'
                   f'<div class="photo" style="background-image:url(\'file://{L2}\')"></div>')
    btn_h = max(36, f(20) + 16)
    return (f'<div class="ph" style="background:{t["bg"]};height:{H}px">'
            f'<div class="nav"><div class="ctl">{ic(0xf229, 24, t["text"])}</div><div style="color:{t["text"]};font-size:{f(17)}px;font-weight:600">arturo.m</div><div class="ctl">{ic(0xf2ce, 22, t["text"])}</div></div>'
            f'<div class="head"><div class="av" style="background-image:url(\'file://{CARA}\')"></div><div class="who"><div style="color:{t["text"]};font-size:{f(17)}px;line-height:{f(22)}px;font-weight:600">Arturo M.</div>'
            f'<div class="nums" style="color:{t["text"]}">{nums}</div></div></div>'
            f'<div class="bio" style="color:{t["text"]};font-size:{f(15)}px;line-height:{f(20)}px">Bares y fondas de la Roma y la Narvarte. Si tiene mezcal, ahí&nbsp;estoy.</div>'
            f'{link if opt == "A" else ""}'
            f'<div class="follow" style="background:{t["accent"]};height:{btn_h}px;border-radius:{btn_h/4:.1f}px;font-size:{f(15)}px">Seguir</div>'
            f'{mapa if opt == "B" else ""}<div class="tabs">{tabs}</div>{content}'
            f'</div>')

css = f"""@font-face{{font-family:Ion;src:url('file://{ION}')}}@font-face{{font-family:Giros;src:url('file://{GIROS}')}}
body{{margin:0;background:#e9e7e2;font-family:-apple-system,'Helvetica Neue',sans-serif}}.i{{font-family:Ion}}.g{{font-family:Giros}}
.wrap{{padding:28px 32px}}.title{{font-size:20px;font-weight:700;color:#292929}}.sub{{font-size:14px;line-height:20px;color:#5a5a55;margin:4px 0 18px;max-width:1500px}}
.row{{display:flex;gap:28px;margin-bottom:16px}}.lab{{font-size:15px;font-weight:700;color:#292929;margin:0 0 10px}}
.ph{{width:{W}px;border-radius:40px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.10);padding-top:44px;box-sizing:border-box}}
.nav{{height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 4px}}.ctl{{width:44px;height:44px;display:flex;align-items:center;justify-content:center}}
.head{{display:flex;gap:16px;align-items:center;padding:12px 16px 0}}.av{{width:80px;height:80px;border-radius:40px;background-size:cover;flex:none}}.who{{flex:1;min-width:0}}
.nums{{display:flex;justify-content:space-between;margin-top:6px;gap:6px}}.st{{display:flex;flex-direction:column;white-space:nowrap}}.st b{{font-weight:600}}
.bio{{padding:12px 16px 0}}.link{{display:flex;align-items:center;gap:6px;padding:6px 16px 0;font-weight:400}}
.follow{{margin:12px 16px 0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700}}
.mini{{position:relative;overflow:hidden}}.mdrop{{position:absolute;width:22px;height:22px;border-radius:11px 11px 11px 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center}}.up{{transform:rotate(45deg);display:flex}}
.mrow{{display:flex;align-items:center;gap:4px;padding:8px 16px 0}}
.tabs{{display:flex;margin-top:12px}}.tab{{flex:1;height:44px;display:flex;align-items:center;justify-content:center}}
.post{{display:flex;gap:10px;align-items:center;padding:12px 16px}}.pav{{width:32px;height:32px;border-radius:16px;background-size:cover;flex:none}}
.photo{{height:420px;background-size:cover;background-position:center}}
.lists{{padding:12px 16px}}.lrow{{display:flex;gap:12px;align-items:center;padding:12px 12px}}.lead{{width:44px;height:44px;flex:none}}
.tabbar{{position:absolute;left:24px;right:24px;bottom:22px;height:58px;border-radius:29px;display:flex;align-items:center;justify-content:space-around;backdrop-filter:blur(12px);z-index:3}}
.tb{{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:600}}
.cap{{width:{W}px;margin-top:10px}}.ct{{font-size:15px;font-weight:700;color:#292929}}.cs{{font-size:13px;line-height:18px;color:#5a5a55;margin-top:4px}}
.k{{font-size:12px;line-height:17px;color:#5a5a55;margin-top:6px}}.k b{{color:#292929}}"""

CAPS = {
    'A': ('A · Un renglón bajo su descripción', 'Como el enlace o la ubicación bajo la descripción en Instagram. Dice qué abre: sus lugares.',
          'Compite con: la descripción (va con ella). Peso: el más bajo, texto de 15 con su flecha. Contraste: tinta sin fondo. Nunca pelea con «Seguir».'),
    'B': ('B · El mapita de la ficha', 'La misma pieza que en la ficha, con sus lugares y el mismo renglón debajo. Se entiende sin leer.',
          'Compite con: las fotos de sus reseñas (es imagen). Peso: alto, baja todo 150. Riesgo: un mapa en un perfil se lee como «dónde vive».'),
    'C': ('C · Primera fila de Listas', 'Como «Tus me gusta» de Spotify: una lista que se arma sola, con un mapita de recuadro.',
          'Compite con: sus listas (va con ellas). Peso: igual que una lista. Pero queda a un toque: el perfil abre en Reseñas.'),
    'D': ('D · Un cuarto número', '«26 lugares» junto a reseñas: tocar un número abre lo suyo, como «seguidores».',
          'Compite con: los números (va con ellos). Los cuatro se encogen en un iPhone mini y con letra grande ni encogidos caben: no funciona.'),
}
rows = [('Claro', LIGHT, 1.0, '26'), ('Oscuro', DARK, 1.0, '26'), ('Letra grande (135 %) con 1,248 lugares', LIGHT, 1.35, '1,248')]
html = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body data-size="{64 + W*4 + 28*3}x{28*2 + 60 + 3*(H + 30 + 16) + 130}"><div class="wrap">',
        '<div class="title">Sus lugares en el mapa: dónde va en el perfil</div>',
        '<div class="sub">El botón gris con el mapa doblado repetía el ícono y la palabra de la pestaña «Mapa» de abajo. Aquí, cuatro lugares para lo mismo, sin ese ícono: todos abren el Mapa de siempre con la persona en el&nbsp;buscador.</div>']
for title, t, k, count in rows:
    html.append(f'<div class="lab">{title}</div><div class="row">')
    for o in 'ABCD':
        html.append(f'<div>{profile(t, o, k, count)}')
        if title.startswith('Letra'):
            ct, cs, kk = CAPS[o]
            html.append(f'<div class="cap"><div class="ct">{ct}</div><div class="cs">{cs}</div><div class="k">{kk}</div></div>')
        html.append('</div>')
    html.append('</div>')
html.append('</div></body></html>')
Path(__file__).with_name('boton-mapa-2.html').write_text(''.join(html))
print('ok')
