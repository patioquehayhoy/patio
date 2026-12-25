#!/usr/bin/env python3
"""Still del 24 dic 2026: «sus lugares» a escala (1,248 lugares, de toda la República) en el perfil de alguien.
Cuatro ideas en el mismo perfil (giros, banderas, mapa grande y rango como Halo), sus casos de largo y el Mapa al tocar.
El perfil copia app/foodie/[id].tsx (nav 52, avatar 80, números 15/13, «Seguir» de 36); el Mapa agrupa como
app/explorar.tsx: de lejos un punto por zona (6 × 5), sin números.
Uso: python3 lugares.py && zsh render.sh <ruta completa>/lugares.html ../sus-lugares-escala-2026-12-24.png"""
from comun import (ACCENT, CITIES, DARK, IMG, LIGHT, ROOT, cap, css, homebar, ion, giro, mexico_svg, nw, phone, projector, statusbar)
from pathlib import Path

W, H, K = 402, 874, 0.58
FER = IMG / 'cara-4.jpg'
PH1, PH2, PH3 = (IMG / f'lugar-{i}.jpg' for i in (1, 2, 3))
CHILES = ROOT / 'design-source/portadas-2026-11-28/1-tacos-chile-guajillo.jpg'


def sz(f, size):
    """Letra grande: el tamaño crece en el mismo paso para todo el texto (f = 1 o 1.3)."""
    return round(size * f)


def txt(f, size, lh, weight=400, color='', extra=''):
    return f'font-size:{sz(f, size)}px;line-height:{sz(f, lh)}px;font-weight:{weight};color:{color};{extra}'


def plural(n, one, many):
    return f'{n:,}', (one if n == 1 else many)


# ── Las piezas del perfil ───────────────────────────────────────────────────────────────────────────────
def mini_map(t, d):
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="3.4" fill="{t["accent"]}"/>' for x, y in ((20, 24), (40, 20), (30, 38), (46, 42), (18, 46)))
    roads = ''.join(f'<line x1="{a}" y1="0" x2="{a + 10}" y2="{d}" stroke="{t["road"]}" stroke-width="2"/>' for a in (8, 30, 52))
    roads += ''.join(f'<line x1="0" y1="{b}" x2="{d}" y2="{b - 6}" stroke="{t["road"]}" stroke-width="2"/>' for b in (16, 36, 56))
    return (f'<svg width="{d}" height="{d}"><rect width="{d}" height="{d}" fill="{t["land"]}"/><rect x="34" y="8" width="18" height="12" rx="3" fill="{t["park"]}"/>'
            f'{roads}{dots}</svg>')


def bubble(t, f, inner, n, word, mapa=False):
    bg = '' if mapa else f'background:{t["fill"]};'
    return (f'<div class="hl"><div class="hc" style="{bg}">{inner}</div>'
            f'<div style="{txt(f, 13, 18, 700, t["text"])}">{n}</div><div style="{txt(f, 13, 18, 400, t["sec"])}">{word}</div></div>')


def row_giros(t, f, total, giros):
    n, w = plural(total, 'lugar', 'lugares')
    items = [bubble(t, f, mini_map(t, 64), n, w, mapa=True)]
    for name, count, one in giros:
        a, b = plural(count, one, name)
        items.append(bubble(t, f, giro(name, 28, t['text']), a, b))
    return f'<div class="hrow">{"".join(items)}</div>', 64 + 8 + 2 * sz(f, 18)


def row_flags(t, f):
    items = [bubble(t, f, mini_map(t, 64), '1,248', 'lugares', mapa=True)]
    for flag, n, country in (('🇲🇽', '1,180', 'México'), ('🇪🇸', '34', 'España'), ('🇯🇵', '22', 'Japón'), ('🇵🇪', '12', 'Perú')):
        items.append(bubble(t, f, f'<span style="font-size:34px;line-height:40px">{flag}</span>', n, country))
    return f'<div class="hrow">{"".join(items)}</div>', 64 + 8 + 2 * sz(f, 18)


def country_dots(t, proj, r=3.2):
    weights = {'CDMX': 1020, 'Guadalajara': 84, 'Puebla': 46, 'Oaxaca': 38, 'Mérida': 30, 'Monterrey': 18, 'Tijuana': 12}
    return ''.join(f'<circle cx="{proj(*CITIES[c])[0]:.1f}" cy="{proj(*CITIES[c])[1]:.1f}" r="{r}" fill="{t["accent"]}"/>' for c in weights)


def row_bigmap(t, f):
    w, h = W - 32, 168
    proj = projector((10, 10, w - 20, h - 20))
    svg = mexico_svg(t, w, h, proj, country_dots(t, proj))
    return (f'<div style="margin:0 16px"><div class="bigmap">{svg}</div><div style="margin-top:8px;{txt(f, 13, 18, 700, t["text"])}">1,248 lugares'
            f'<span style="font-weight:400;color:{t["sec"]}"> · 31 ciudades</span></div></div>', h + 8 + sz(f, 18))


def row_rank(t, f):
    return (f'<div class="rank" style="background:{t["fill"]}"><div class="emb" style="background:{t["accent"]}">{ion("medal", 26, "#fff")}</div>'
            f'<div style="flex:1;min-width:0"><div style="{txt(f, 16, 21, 700, t["text"])}">Fondero · nivel 7</div>'
            f'<div class="bar" style="background:{t["line"]}"><i style="width:83%;background:{t["accent"]}"></i></div>'
            f'<div style="{txt(f, 13, 18, 400, t["sec"])}">{nw("1,248 de 1,500 reseñas para el nivel 8")}</div></div></div>', 92)


def review(t, f):
    star = ion('star', 13, t['text'])
    return (f'<div class="rev"><div class="rh"><div class="tile" style="background-image:url(\'file://{PH1}\')"></div><div>'
            f'<div style="{txt(f, 16, 21, 700, t["text"])}">Cocina Doña Mary</div><div style="{txt(f, 13, 18, 400, t["sec"])}">Narvarte · hace 2 días</div></div></div>'
            f'<div class="stars">{star * 5}</div><div style="{txt(f, 15, 20, 400, t["text"])}">{nw("El mole de olla como el de mi abuela. Llega antes de la una, que se acaba.")}</div>'
            f'<div class="rph" style="background-image:url(\'file://{CHILES}\')"></div></div>')


def profile(t, slot, f=1.0):
    """app/foodie/[id].tsx: nav 52, cabeza a 8, avatar 80 a 16, bio a 12, «Seguir» a 12, secciones a 16."""
    html_slot, slot_h = slot
    stats = ''.join(f'<div><div style="{txt(f, 15, 20, 700, t["text"])}">{a}</div><div style="{txt(f, 13, 18, 400, t["text"])}">{b}</div></div>'
                    for a, b in (('126', 'reseñas'), ('2,310', 'seguidores'), ('180', 'seguidos')))
    top_bio = 62 + 52 + 8 + 80 + 12
    bio_lines = 2 if f == 1 else 3
    top_follow = top_bio + bio_lines * sz(f, 20) + 12
    top_slot = top_follow + 36 + 16
    top_tabs = top_slot + slot_h + 16
    tabs = (f'<div class="tabs" style="top:{top_tabs}px"><div class="tab" style="box-shadow:inset 0 -2px 0 {t["text"]}">{ion("star", 22, t["text"])}</div>'
            f'<div class="tab">{ion("grid-outline", 22, t["mute"])}</div><div class="tab">{ion("list-outline", 22, t["mute"])}</div></div>')
    return (f'<div class="screen" style="background:{t["bg"]}">{statusbar(t["text"])}'
            f'<div class="nav"><div class="ctl">{ion("chevron-back", 24, t["text"])}</div><div style="{txt(1, 17, 22, 700, t["text"])}">fer.g</div>'
            f'<div class="ctl">{ion("ellipsis-horizontal", 22, t["text"])}</div></div>'
            f'<div class="idn"><div class="av" style="background-image:url(\'file://{FER}\')"></div><div>'
            f'<div style="{txt(f, 16, 21, 700, t["text"])}">Fer G.</div><div class="stats">{stats}</div></div></div>'
            f'<div class="bio" style="top:{top_bio}px;{txt(f, 15, 20, 400, t["text"])}">{nw("Fondas, cafés y lo que haya de mole. De la Narvarte a donde me lleve la chamba.")}</div>'
            f'<div class="follow" style="top:{top_follow}px;background:{t["accent"]};{txt(f, 15, 20, 700, "#fff")}">Seguir</div>'
            f'<div class="slot" style="top:{top_slot}px">{html_slot}</div>{tabs}'
            f'<div style="position:absolute;left:0;right:0;top:{top_tabs + 44 + 8}px">{review(t, f)}</div>{homebar(t["text"])}</div>')


# ── El Mapa al tocar ────────────────────────────────────────────────────────────────────────────────────
def search(t, name='Fer G.'):
    return (f'<div class="sf" style="background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["line"]}"><div class="ctl">{ion("chevron-back", 20, t["text"])}</div>'
            f'<div class="tok" style="background:{t["fill"]}"><div class="tav" style="background-image:url(\'file://{FER}\')"></div>'
            f'<span style="{txt(1, 15, 20, 600, t["text"])}">{name}</span></div><div style="flex:1"></div><div class="ctl">{ion("close-circle", 20, t["sec"])}</div></div>')


def chips(t):
    g = f'background:{t["glass"]};box-shadow:inset 0 0 0 1px {t["line"]}'
    pill = lambda icon, word: f'<div class="pill" style="{g}">{ion(icon, 20, t["text"])}<span style="color:{t["text"]}">{word}</span></div>'
    return (f'<div class="chips">{pill("time-outline", "Abierto")}{pill("options-outline", "Filtros")}{pill("list-outline", "Listas")}'
            f'<div class="pill sq" style="{g}">{ion("navigate-outline", 20, t["text"])}</div></div>')


def place_row(t, img, name, meta):
    return (f'<div class="prow"><div class="tile" style="background-image:url(\'file://{img}\')"></div><div style="min-width:0">'
            f'<div style="{txt(1, 16, 21, 700, t["text"])}">{name}</div><div style="{txt(1, 13, 18, 400, t["sec"])}">{meta}</div></div></div>')


def results(t, rows):
    h = 20 + 30 + 68 * len(rows) + 34
    return (f'<div class="sheet" style="height:{h}px;background:{t["sheet"]};box-shadow:inset 0 1px 0 {t["edge"]}"><div class="grab" style="background:{t["grab"]}"></div>'
            f'<div class="shead" style="color:{t["sec"]}">1,248 lugares</div><div class="box" style="background:{t["surface"]};box-shadow:inset 0 0 0 1px {t["line"]}">'
            f'{"".join(rows)}</div></div>', h)


ROWS = lambda t: [place_row(t, PH1, 'Cocina Doña Mary', 'Narvarte · 350 m'), place_row(t, PH3, 'Fonda Margarita', 'Del Valle · 1.2 km')]


def grid_dots(points, cols=5, rows=6):
    """Como app/explorar.tsx: la región se parte en 6 × 5 y cada celda con lugares es un punto en su centro de masa."""
    cells = {}
    for x, y, n in points:
        key = (min(int(y / (H / rows)), rows - 1), min(int(x / (W / cols)), cols - 1))
        c = cells.setdefault(key, [0, 0, 0])
        c[0] += x * n; c[1] += y * n; c[2] += n
    return [(sx / n, sy / n) for sx, sy, n in cells.values()]


def dot(t, x, y):
    return f'<div class="dot" style="left:{x - 5:.1f}px;top:{y - 5:.1f}px;background:{t["accent"]}"></div>'


def map_country(t):
    sheet, sh = results(t, ROWS(t))
    proj = projector((16, 176, W - 32, H - sh - 176 - 24))
    weights = {'CDMX': 1020, 'Guadalajara': 84, 'Puebla': 46, 'Oaxaca': 38, 'Mérida': 30, 'Monterrey': 18, 'Tijuana': 12}
    dots = ''.join(dot(t, x, y) for x, y in grid_dots([(*proj(*CITIES[c]), n) for c, n in weights.items()]))
    return (f'<div class="screen">{mexico_svg(t, W, H, proj)}{dots}{statusbar(t["text"])}{search(t)}{chips(t)}{sheet}{homebar(t["text"])}</div>')


def city_streets(t):
    s = [f'<svg width="{W}" height="{H}" style="position:absolute;left:0;top:0"><rect width="{W}" height="{H}" fill="{t["land"]}"/>',
         f'<rect x="210" y="330" width="100" height="84" rx="6" fill="{t["park"]}"/><rect x="40" y="520" width="70" height="60" rx="6" fill="{t["park"]}"/>']
    s += [f'<line x1="{x}" y1="0" x2="{x + 24}" y2="{H}" stroke="{t["road"]}" stroke-width="3"/>' for x in range(14, W, 52)]
    s += [f'<line x1="0" y1="{y}" x2="{W}" y2="{y - 14}" stroke="{t["road"]}" stroke-width="3"/>' for y in range(40, H, 66)]
    s += [f'<line x1="0" y1="300" x2="{W}" y2="282" stroke="{t["road"]}" stroke-width="10"/>',
          f'<line x1="132" y1="0" x2="150" y2="{H}" stroke="{t["road"]}" stroke-width="10"/>', '</svg>']
    return ''.join(s)


CITY = [(52, 200), (136, 214), (214, 196), (300, 210), (368, 230), (70, 290), (168, 316), (250, 286), (338, 300), (40, 360), (122, 392),
        (196, 372), (282, 396), (360, 380), (88, 452), (166, 470), (240, 446), (318, 462), (58, 530), (150, 548), (226, 532), (300, 560)]


def map_city(t):
    sheet, sh = results(t, ROWS(t))
    dots = ''.join(dot(t, x, y) for x, y in CITY if y < H - sh - 16)
    return f'<div class="screen">{city_streets(t)}{dots}{statusbar(t["text"])}{search(t)}{chips(t)}{sheet}{homebar(t["text"])}</div>'


GIROS = [('fonditas', 820, 'fondita'), ('cafés', 210, 'café'), ('tacos', 96, 'taco'), ('postres', 64, 'postre'), ('antojitos', 58, 'antojito')]
GIROS_SHORT = [('fonditas', 2, 'fondita'), ('cafés', 1, 'café')]
GIROS_LIMIT = [('antojitos', 8204, 'antojito'), ('fonditas', 2310, 'fondita'), ('cafés', 1320, 'café'), ('tacos', 646, 'taco')]

CSS = css() + f"""
.screen{{position:absolute;inset:0;overflow:hidden}}
.nav{{position:absolute;top:62px;left:14px;right:14px;height:52px;display:flex;align-items:center;justify-content:space-between}}
.idn{{position:absolute;top:122px;left:16px;right:16px;display:flex;gap:16px;align-items:center}}.av{{width:80px;height:80px;border-radius:40px;background-size:cover;background-position:center;flex:none}}
.stats{{display:flex;gap:24px;margin-top:4px}}
.bio{{position:absolute;left:16px;right:16px}}.follow{{position:absolute;left:16px;right:16px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center}}
.slot{{position:absolute;left:0;right:0}}.hrow{{display:flex;gap:24px;padding:0 16px;width:max-content}}
.hl{{width:64px;display:flex;flex-direction:column;align-items:center;text-align:center;white-space:nowrap}}
.hc{{width:64px;height:64px;border-radius:32px;overflow:hidden;display:flex;align-items:center;justify-content:center;margin-bottom:8px}}
.bigmap{{position:relative;height:168px;border-radius:12px;overflow:hidden}}
.rank{{margin:0 16px;border-radius:18px;padding:12px;display:flex;gap:12px;align-items:center;height:68px}}
.emb{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}}
.bar{{height:4px;border-radius:2px;margin:6px 0;overflow:hidden}}.bar i{{display:block;height:4px}}
.tabs{{position:absolute;left:0;right:0;display:flex}}.tab{{flex:1;height:44px;display:flex;align-items:center;justify-content:center}}
.rev{{padding:0 16px}}.rh{{display:flex;gap:12px;align-items:center}}.tile{{width:44px;height:44px;border-radius:11px;background-size:cover;background-position:center;flex:none}}
.stars{{display:flex;gap:2px;margin:8px 0 4px}}.rph{{height:300px;border-radius:12px;background-size:cover;background-position:center 38%;margin-top:12px}}
.sf{{position:absolute;left:16px;right:16px;top:66px;height:50px;border-radius:12.5px;display:flex;align-items:center;padding:0 3px;backdrop-filter:blur(12px);box-sizing:border-box;z-index:20}}
.tok{{height:32px;border-radius:8px;display:flex;align-items:center;gap:6px;padding:0 8px 0 4px;flex:none}}
.tav{{width:24px;height:24px;border-radius:12px;background-size:cover;background-position:center}}
.chips{{position:absolute;left:16px;right:16px;top:124px;display:flex;gap:8px;z-index:20}}
.pill{{flex:1;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:4px;font-size:13px;font-weight:700;backdrop-filter:blur(12px)}}
.pill.sq{{flex:none;width:40px}}
.dot{{position:absolute;width:10px;height:10px;border-radius:5px;box-shadow:0 1px 3px rgba(0,0,0,.18)}}
.sheet{{position:absolute;left:0;right:0;bottom:0;border-radius:26px 26px 0 0;backdrop-filter:blur(14px);z-index:20}}
.grab{{width:36px;height:4px;border-radius:2px;margin:8px auto}}.shead{{padding:4px 28px 8px;font-size:13px;line-height:18px;font-weight:700}}
.box{{margin:0 16px;border-radius:18px;overflow:hidden}}.prow{{display:flex;gap:12px;padding:12px;align-items:center}}
.grid2{{display:flex;gap:28px;align-items:flex-start}}.cell{{width:{450 * K:.0f}px}}.row2{{margin-top:34px}}
.rec{{box-shadow:0 0 0 3px {ACCENT};border-radius:{52 * K:.0f}px}}"""


def main():
    L, D = LIGHT, DARK
    row1 = [
        (profile(L, row_giros(L, 1, 1248, GIROS)), 'A · Sus giros, como las destacadas de Instagram (recomendada)',
         'Abajo de «Seguir», un círculo por giro; el primero es su mapa. Dice «ese es de fonditas» sin rango ni medallas. Tocas uno y abre el Mapa con Fer puesto, y el giro si elegiste uno. Jev: mapita y sellos por giro suman 46 % en tu perfil y 56 % para seguir a alguien.', True),
        (profile(L, row_flags(L, 1)), 'B · Banderas',
         'Solo dicen algo entre países. Al lanzar, Patio solo tiene lugares en México: sería una bandera sola. Jev: 10 %; la gente de fuera, 28 %, y turistas, 20 %.', False),
        (profile(L, row_bigmap(L, 1)), 'C · El mapa grande',
         'Lo que más hace seguir a alguien (Jev, 41 %), pero empuja sus reseñas hasta abajo. En A ya es el primer círculo.', False),
        (profile(L, row_rank(L, 1)), 'D · Rango, como Halo',
         'Jev: 8 % lo quiere en su perfil y 4 % seguiría a alguien por eso. Y 2.2 de 4 cree que la gente reseñaría sin ir, solo por subir de nivel.', False),
    ]
    row2 = [
        (profile(L, row_giros(L, 1, 3, GIROS_SHORT)), 'A con 3 lugares',
         '«1 café», en singular. Sin reseñas no hay fila: nunca un círculo vacío.', False),
        (profile(D, row_giros(D, 1.3, 12480, GIROS_LIMIT), f=1.3), 'A en su límite: 12,480, en oscuro y con letra grande',
         'El número arriba y la palabra abajo, como los números del perfil; nada se corta, la fila se recorre como en Instagram.', False),
        (map_country(L), 'Al tocar «1,248 lugares»: toda la República',
         'El Mapa de siempre con Fer en el buscador. De lejos ya agrupa: un punto por zona y sin números, como decidiste; tocas uno y se acerca.', False),
        (map_city(L), 'Al acercarte a la ciudad',
         'Más puntos, uno por zona; de cerca, cada lugar con su gota. Funciona igual con 30 lugares que con 10,000: ya está hecho así.', False),
    ]


    def cells(items):
        return ''.join(f'<div class="cell">{phone(s, K)}{cap(a, b)}</div>' for s, a, b, _ in items)


    size = (64 + 4 * 450 * K + 3 * 28, 28 + 90 + 2 * (920 * K + 120) + 34)
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="{size[0]:.0f}x{size[1]:.0f}"><div class="wrap">'
            f'<div class="title">Sus lugares con 1,248 (de toda la República): cuatro ideas en el mismo perfil</div>'
            f'<div class="sub">{nw("Fer G. reseñó en siete ciudades. Arriba, cada idea a esa escala; abajo, los casos de largo de A y lo que pasa al tocar. Personas y lugares de ejemplo.")}</div>'
            f'<div class="grid2">{cells(row1)}</div><div class="grid2 row2">{cells(row2)}</div></div></body></html>')
    out = Path(__file__).with_name('lugares.html')
    out.write_text(html)
    print(out)


if __name__ == '__main__':
    main()
