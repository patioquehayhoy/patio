#!/usr/bin/env python3
"""27 dic 2026: Neue Montreal + Editorial New, hecho con reglas de tipografía editorial y no cambiando una letra por otra.
Parco: «sí la 3, pero no la usaría en textos de menú… solo en titulares, quizá. Siento que tu aplicación es bastante
cutre y sin fundamentos de diseño editorial tipográfico». Reglas:
1. La serif es la voz: solo titulares (título de pantalla, nombre del negocio en su foto, título de una lista, titular de
   campaña, el número de portada) y nunca por debajo de 30. Todo lo que se usa o se lee de corrido va en Neue Montreal:
   menú, precios, datos, botones, @, instrucciones.
2. Jerarquía por papel, peso y aire (Apple: peso, tamaño y color; Butterick: espacio arriba y abajo), sin una proporción fija.
3. Interlineado 1.22 en la serif (el Large Title de Apple, 32/39) y 1.33 en la sans (Butterick: 120–145 %).
4. Una sola itálica por pieza, para la palabra que importa; «sabe.» va en itálica junto al logo.
5. Una sola orilla: todo a la izquierda en el margen, el cierre también (Butterick: «Don't center»).
6. Antetítulo, titular y bajada en bloque (8 y 12), con el aire afuera del bloque.
Uso: python3 editorial.py"""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'redes-2026-12-24'))
import redes  # noqa: E402
from comun import (ACCENT, APPICON, BONE, DARK, FONTS, INK, LIGHT, LOGO_K, LOGO_W, MUTE, QR, SOFT, css, homebar, ion, nw,  # noqa: E402
                   phone, statusbar)

ROOT = HERE.parents[2]
IMG = ROOT / 'artifacts/img/listas'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
L = HERE.parent / 'redes-2026-12-24/logo'
VEC_W, VEC_K = L / 'vector-white.png', L / 'vector-ink.png'  # Patio Logo.ai, sin fondo (logo/mask.cjs)
RATIO = 2425 / 430


def ed(text, size, color, lh=1.22, extra=''):
    return f'<div class="ed" style="font-size:{size}px;line-height:{round(size * lh)}px;color:{color};{extra}">{text}</div>'


def nm(text, size, lh, weight, color, extra=''):
    return f'<div style="font-size:{size}px;line-height:{lh}px;font-weight:{weight};color:{color};{extra}">{nw(text)}</div>'


def lockup(white, h, size):
    return (f'<span class="lks"><img src="file://{VEC_W if white else VEC_K}" style="height:{h}px">'
            f'<span class="edi" style="font-size:{size}px;line-height:{size}px;color:{"#fff" if white else INK}">sabe.</span></span>')


# ── La app ──────────────────────────────────────────────────────────────────────────────────────────────
def ficha(t):
    name = nw('Cocina Económica Doña Mary de Jardines del Pedregal')
    hero = (f'<div style="position:relative;height:430px;background:url(\'file://{IMG}/lugar-2.jpg\') center/cover">'
            f'<div style="position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.35),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 40%,rgba(0,0,0,.7))"></div>'
            f'{statusbar("#fff")}<div style="position:absolute;top:58px;left:16px;right:16px;display:flex;justify-content:space-between">'
            f'<div class="gl">{ion("chevron-back", 22, "#fff")}</div><div style="display:flex;gap:8px"><div class="gl">{ion("arrow-redo-outline", 20, "#fff")}</div>'
            f'<div class="gl">{ion("bookmark-outline", 20, "#fff")}</div></div></div>'
            f'<div style="position:absolute;left:16px;right:16px;bottom:16px">{nm("Fonda · Jardines del Pedregal", 13, 18, 600, "rgba(255,255,255,.8)")}'
            f'{ed(name, 32, "#fff", extra="margin-top:8px")}'
            f'<div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px">'
            f'<div style="font-size:15px;line-height:20px;color:rgba(255,255,255,.86)"><b style="color:#fff;font-weight:600">12,480</b> seguidores · 450 m</div>'
            f'<div class="cbtn" style="background:{t["accent"]};color:#fff">Seguir</div></div></div></div>')
    facts = (f'<div style="display:flex;gap:16px;align-items:center;height:44px;padding:0 16px;color:{t["sec"]};font-size:13px;line-height:18px">'
             f'<span style="display:flex;gap:4px;align-items:center">{ion("time-outline", 14, t["sec"])}8:00&nbsp;–&nbsp;18:00</span>'
             f'<span>Tarjeta y transferencia</span><span>Abrió en 2012</span></div>')
    dish = lambda n, d, p: (f'<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0"><div style="flex:1">'
                            f'{nm(n, 16, 21, 600, t["text"])}{nm(d, 13, 18, 400, t["sec"], "margin-top:1px")}</div>'
                            f'<div style="font-size:16px;line-height:21px;font-weight:400;color:{t["text"]};font-variant-numeric:tabular-nums">{p}</div></div>')
    menu = (f'<div style="padding:12px 16px 0"><div style="display:flex;align-items:baseline;justify-content:space-between">'
            f'{nm("Menú del día", 17, 22, 600, t["text"])}<div style="font-size:17px;line-height:22px;color:{t["text"]}">$110</div></div>'
            f'{nm("Sopa, plato fuerte y agua del día", 13, 18, 400, t["sec"], "margin:2px 0 6px")}'
            + dish('Sopa de fideo', 'Con limón y chile pasilla', '') + dish('Enchiladas suizas', 'Con arroz y frijoles de la olla', '')
            + dish('Pozole rojo', 'Grande, con tostadas y crema', '$95')
            + f'<div style="border-top:1px solid {t["line"]};margin:12px 0 12px"></div>'
            f'{nm("Carta", 17, 22, 600, t["text"])}{nm("TACOS", 13, 18, 600, t["sec"], "margin:12px 0 2px")}'
            + dish('Taco de bistec', 'Tortilla hecha a mano', '$28') + dish('Gringa al pastor', 'Con piña y queso Oaxaca', '$65') + '</div>')
    return f'<div style="background:{t["bg"]};height:100%">{hero}{facts}{menu}</div>'


def hoy(t):
    photos = ''.join(f'<div style="flex:1;aspect-ratio:1;border-radius:12px;background:url(\'file://{IMG}/lugar-{i}.jpg\') center/cover"></div>' for i in (1, 2, 3))
    photos += f'<div style="flex:1;aspect-ratio:1;border-radius:12px;background:{t["fill"]};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600;color:{t["sec"]}">+5</div>'
    card = f'background:{t["surface"]};border-radius:18px;box-shadow:inset 0 0 0 1px {t["line"]}'
    return (f'<div style="background:{t["bg"]};height:100%;color:{t["text"]}">{statusbar(t["text"])}<div style="padding:98px 16px 0">'
            f'{nm("Lunes 25 de diciembre", 13, 18, 600, t["sec"])}{ed("Hoy", 40, t["text"], 1.22, "margin-top:4px")}'
            f'<div style="margin-top:24px;display:flex;align-items:baseline;gap:8px">'
            f'<div style="font-size:32px;line-height:39px;font-weight:600;font-variant-numeric:tabular-nums">1,286</div>'
            f'<div style="font-size:17px;line-height:22px;color:{t["sec"]}">personas abrieron tu ficha</div></div>'
            f'{nm("↑ 18 % más que un lunes normal", 15, 20, 400, t["sec"], "margin-top:2px")}'
            f'<div style="margin-top:24px;{card}"><div style="padding:12px">{nm("Menú del día · $110", 16, 21, 600, t["text"])}'
            f'{nm("Publicado a las 9:12 · 8 platillos", 13, 18, 400, t["sec"], "margin-top:2px")}</div>'
            f'<div style="padding:0 12px 12px"><div style="display:flex;gap:4px">{photos}</div>'
            f'<div class="cbtn" style="margin-top:12px;display:inline-flex;padding:0 14px;width:auto;background:{t["fill"]};color:{t["text"]}">Se acabó algo</div></div></div>'
            f'{nm("para hoy", 13, 18, 600, t["sec"], "margin:24px 0 8px 12px")}'
            f'<div style="{card};padding:12px;display:flex;gap:12px;align-items:center"><div style="width:44px;height:44px;border-radius:11px;background:{t["fill"]};'
            f'display:flex;align-items:center;justify-content:center">{ion("star-outline", 20, t["text"])}</div><div style="flex:1">'
            f'{nm("Contesta a Sofía R.", 16, 21, 400, t["text"])}{nm("5 estrellas · «El mejor pozole de la colonia»", 13, 18, 400, t["sec"], "margin-top:2px")}</div></div>'
            f'{nm("a qué hora te abren", 13, 18, 600, t["sec"], "margin:24px 0 8px 12px")}'
            f'<div style="{card};padding:12px">{nm("Los lunes, tu hora pico es de 13:00 a 14:00", 16, 21, 400, t["text"])}</div>'
            f'</div>{homebar(t["text"])}</div>')


def lista(t):
    rows = [('lugar-1', 'Café Andrómaco', 'Granada · abre a las 8:00', 'Enchufes en la barra y wifi que sí aguanta.'),
            ('lugar-3', 'Almanegra Café', 'Polanco · abre a las 7:30', 'Mesas grandes en el segundo piso.'),
            ('lugar-2', 'Cardinal Casa de Café', 'Polanco · abre a las 9:00', '')]
    items = ''.join(f'<div style="display:flex;gap:12px;padding:12px 0"><div style="width:44px;height:44px;border-radius:11px;flex:none;'
                    f'background:url(\'file://{IMG}/{img}.jpg\') center/cover"></div><div style="flex:1">{nm(n, 16, 21, 600, t["text"])}'
                    f'{nm(m, 13, 18, 400, t["sec"], "margin-top:1px")}{nm(note, 15, 20, 400, t["text"], "margin-top:6px") if note else ""}</div></div>'
                    for img, n, m, note in rows)
    return (f'<div style="background:{t["bg"]};height:100%">{statusbar(t["text"])}'
            f'<div style="position:absolute;top:54px;left:16px;right:16px;height:44px;display:flex;align-items:center;justify-content:space-between">'
            f'{ion("chevron-back", 24, t["text"])}<div style="font-size:16px;font-weight:600;color:{t["accent"]}">Seguir</div></div>'
            f'<div style="padding:110px 16px 0">{nm("Lista de Fer G. · 5 lugares", 13, 18, 600, t["sec"])}'
            f'{ed(nw("5 cafés para trabajar en Polanco"), 32, t["text"], extra="margin-top:8px")}'
            f'{nm("Para cuando la casa ya no da. Todos con enchufe y café de verdad; los ordené por qué tan temprano abren.", 15, 20, 400, t["sec"], "margin-top:12px")}'
            f'<div style="margin-top:12px">{items}</div></div>{homebar(t["text"])}</div>')


# ── Las campañas (unidades de 3 px: 360 = 1080) ─────────────────────────────────────────────────────────
def p_mark(white, x, y):
    return redes.pm(white, x, y)


def reel_cover():
    return (f'<div class="full" style="{redes.low(redes.JAMAICA, 300)}"></div>{p_mark(True, 22, 96)}'
            f'<div class="stk2" style="top:136px">{nm("Martes 13 de enero · Narvarte", 13, 18, 600, "rgba(255,255,255,.75)")}'
            f'{ed("Cocina Doña Mary", 52, "#fff", 1.22, "margin-top:8px")}'
            f'{nm("Mole de olla, enchiladas verdes y agua de jamaica. Comida corrida, $95.", 15, 20, 400, "rgba(255,255,255,.88)", "margin-top:12px;max-width:270px")}</div>')


def car_cover():
    return (f'<div class="full" style="{redes.low(redes.CAFE, 150)}"></div>{p_mark(True, 22, 22)}'
            f'<div class="stk2" style="top:58px">{ed("5 cafés para <i class=edi>trabajar</i> en Polanco", 40, "#fff", 1.22)}'
            f'{nm("Lista de Fer G. · 5 lugares", 13, 18, 600, "rgba(255,255,255,.8)", "margin-top:12px")}</div>')


def tile_number():
    return (f'<div class="full" style="background:{BONE}"></div>{p_mark(False, 22, 22)}'
            f'<div class="ed" style="position:absolute;left:16px;font-size:260px;line-height:260px;color:{ACCENT};top:58px">3</div>'
            f'<div class="stk2" style="top:322px">{ed(nw("fondas con mole los miércoles"), 34, INK, 1.22)}'
            f'{nm("Narvarte y Del Valle", 13, 18, 600, SOFT, "margin-top:12px")}</div>')


def badges(x, y, h=40):
    """Las insignias oficiales, sin tocarlas, a la orilla: sobre claro su filo gris casi no se ve."""
    aw, gw = redes.APPLE_RATIO * h, redes.GOOGLE_RATIO * h
    return (f'<img class="wm" src="file://{redes.APPLE_BADGE}" style="left:{x}px;top:{y}px;height:{h}px">'
            f'<img class="wm" src="file://{redes.GOOGLE_BADGE}" style="left:{x + aw + h / 4:.1f}px;top:{y}px;height:{h}px">')


def closing():
    """El cierre en claro y a la orilla, como la última página de una revista: la firma arriba, lo que hace Patio debajo
    y, al pie de la zona segura (90 a 416), dónde bajarla."""
    return (f'<div class="full" style="background:{BONE}"></div><div class="lkrow" style="left:22px;top:150px">{lockup(False, 36, 40)}</div>'
            f'<div class="stk2" style="top:206px">{nm("Descubre qué comer cerca de ti.", 17, 22, 400, SOFT)}</div>'
            f'<div class="stk2" style="top:330px">{nm("Búscanos como Patio", 13, 18, 600, INK)}</div>' + badges(22, 356))


def cartel(name, slug, lines=1):
    lift = 37 * (lines - 1)
    return (f'<div class="full" style="background:{BONE}"></div>'
            f'<div class="band" style="{redes.bg(redes.JAMAICA, "center 46%")};height:{148 - lift}px"></div>'
            f'<div class="stk2" style="top:{166 - lift}px;width:262px">{ed(nw(name), 30, INK, 1.22)}</div>'
            f'<img class="qr" src="file://{QR}" style="left:16px;top:210px;width:122px;height:122px">'
            f'<div style="position:absolute;left:146px;top:222px;width:140px">{nm("Escanea: menú de hoy, horario y cómo llegar", 13, 18, 400, SOFT)}'
            f'<div style="margin-top:12px;font-size:12px;line-height:16px;font-weight:600;color:{INK}">patiosabe.com/<wbr><var>{slug}</var></div></div>'
            f'<div class="lkrow" style="left:22px;top:350px">{lockup(False, 16, 18)}</div>')


def tile_photo(img, title, sub, drop=130):
    return (f'<div class="full" style="{redes.low(img, drop)}"></div>{p_mark(True, 22, 22)}'
            f'<div class="stk2" style="top:58px">{ed(nw(title), 40, "#fff", 1.22)}{nm(sub, 13, 18, 600, "rgba(255,255,255,.8)", "margin-top:12px")}</div>')


def tile_pair():
    return (f'<div class="full" style="background:{BONE}"></div><div class="lkrow" style="left:22px;top:196px">{lockup(False, 36, 40)}</div>'
            f'<div class="stk2" style="top:252px">{nm("Descubre qué comer cerca de ti.", 17, 22, 400, SOFT)}</div>')


def profile():
    redes.reel_cover, redes.car_cover, redes.tile_number, redes.tile_photo, redes.tile_pair = reel_cover, car_cover, tile_number, tile_photo, tile_pair
    html = redes.ig_profile().replace('<b>patio</b>', '<b>patiosabe</b>').replace('quehayhoy.mx', 'patiosabe.com')
    old = f'<b>Patio</b><br>{redes.PAIR[0]}<br>{redes.PAIR[1]}<br>'
    assert old in html
    return html.replace(old, '<b>Patio sabe</b><br>Descubre qué comer cerca de ti.<br>')


ital = FONTS / 'EditorialNew-ItalicVariable.woff2'
EXTRA = (f"@font-face{{font-family:ED;src:url('file://{FONTS}/EditorialNew-Variable.woff2');font-weight:100 900}}"
         f"@font-face{{font-family:EDI;src:url('file://{ital}');font-weight:100 900}}"
         ".ed{font-family:ED;font-weight:400}.edi{font-family:EDI;font-weight:400;font-style:normal}"
         ".gl{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center}"
         ".cbtn{height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:600;width:112px}"
         ".stk2{position:absolute;left:22px;right:22px}.lkrow{position:absolute;display:flex;justify-content:center}"
         ".lks{display:inline-flex;align-items:baseline;gap:.22em}.lks img{display:block}"
         ".pr12 var,var{font-style:normal;display:inline-block}"
         ".sect{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:28px 0 12px}.row3{display:flex;gap:20px;align-items:flex-start}"
         ".pc{flex:none}.cp{font-size:13px;line-height:18px;font-weight:700;color:#5a5a55;margin-top:8px;max-width:200px}"
         ".spec{border-collapse:collapse;font-size:13px;line-height:18px;color:#3a3a36;margin-top:4px}.spec td{padding:5px 18px 5px 0;vertical-align:top}"
         ".spec td:first-child{font-weight:700;color:#292929}")


SPEC = [('Titular de campaña', 'Editorial New Regular', '40–52 · 1.22', 'Reel, carrusel, cartel, número'),
        ('Título de pantalla', 'Editorial New Regular', '32–40 · 1.22', 'Hoy, una lista, el nombre en su foto'),
        ('Acento', 'Editorial New Itálica', 'una palabra', '«sabe.», la palabra que importa'),
        ('Antetítulo y crédito', 'Neue Montreal Semibold', '13 · 18', 'fecha, colonia, autor'),
        ('Bajada y texto', 'Neue Montreal Regular', '15–17 · 20–22', 'descripción, nota'),
        ('Menú, datos, botones, @', 'Neue Montreal', '13–17', 'platillos, precios, 1,286, Seguir')]


def main():
    art = redes.art
    ital = FONTS / 'EditorialNew-ItalicVariable.woff2'
    extra = EXTRA
    cell = lambda inner, cap: f'<div class="pc">{inner}<div class="cp">{nw(cap)}</div></div>'
    flat = lambda inner, w, h, show: f'<div class="flat">{art(inner, w, h, show)}</div>'
    k = .56
    app = (cell(phone(ficha(LIGHT), k), 'La ficha, con el nombre más largo') + cell(phone(hoy(DARK), k), 'Hoy del negocio, en oscuro')
           + cell(phone(lista(LIGHT), k), 'Una lista') + cell(phone(profile(), k), 'El perfil de @patiosabe'))
    camp = (cell(flat(reel_cover(), 360, 640, 180), 'Portada de Reel') + cell(flat(closing(), 360, 640, 180), 'Su último cuadro')
            + cell(flat(car_cover(), 360, 480, 180), 'Carrusel') + cell(flat(tile_number(), 360, 480, 180), 'Cuadro de número')
            + f'<div style="display:flex;flex-direction:column;gap:14px">'
            + cell(flat(cartel('Cocina Doña Mary', 'cocina-dona-mary'), 306, 396, 190), 'Cartel de la puerta')
            + cell(flat(cartel('Mariscos y Cocteles Dev Cinco', 'mariscos-y-cocteles-dev‑cinco', 2), 306, 396, 190), 'Con el nombre más largo') + '</div>')
    spec = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in SPEC)
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{redes.CSS}{extra}</style></head><body><div class="wrap">'
            f'<div class="title">{nw("Neue Montreal + Editorial New, con reglas editoriales")}</div>'
            f'<div class="sub">{nw("La serif solo en los titulares y nunca por debajo de 30; el menú, los datos, los botones y las instrucciones, en Neue Montreal. Cada letra con un solo papel, dos familias y nada más, interlineado 1.22 en la serif, una itálica por pieza, todo a una orilla. Las fuentes de cada regla, en docs/design/foundations/LETRA_EDITORIAL_2026-12-27.md.")}</div>'
            f'<table class="spec">{spec}</table>'
            f'<div class="sect">En la app</div><div class="row3">{app}</div>'
            f'<div class="sect">En las campañas</div><div class="row3">{camp}</div></div>'
            f'<script>document.fonts.ready.then(()=>{{document.body.dataset.h=document.documentElement.scrollHeight}})</script></body></html>')
    out = HERE / 'editorial.html'
    out.write_text(html)
    png = HERE.parent / 'letra-editorial-2026-12-27.png'
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1340,400',
                          '--virtual-time-budget=5000', '--dump-dom', f'file://{out}'], check=True, capture_output=True, text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1))
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={png}', f'--window-size=1340,{h}', f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
