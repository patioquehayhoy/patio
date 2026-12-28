"""Hoy unificado (QA de Parco, 27 dic 2026): «las imágenes tienen mucha jerarquía… lo de Para hoy y Lo de
hoy tienen el diseño viejo». Tres conceptos para que todo hable como las gráficas (titular en regular
con el dato en seminegrita, detalle en gris, acciones en texto, sin recuadros ni flechas), y tres
titulares para «A qué hora te abren» que dicen qué hacer."""
import re
import subprocess

import tablero as T
import tablero2 as T2
import vuelta3 as V
from tablero import ic, nw

D = T.DARK
OUT = T.ROOT / 'docs/design/hoy-unificado-2026-12-27.png'
PHOTOS = ['linear-gradient(135deg,#7a3b1d,#c9782f)', 'linear-gradient(135deg,#3f5a2a,#a3a04a)', 'linear-gradient(135deg,#6b1f1f,#c94f3a)', 'linear-gradient(135deg,#5a4630,#d1a66b)']


def card(t, label, inner, right=''):
    lab = f'<div class="glabel lrow" style="color:{t["sec"]}"><span>{label}</span>{right}</div>' if label else ''
    return f'{lab}<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">{inner}</div>'


def head_line(t, title, sub):
    return f'<div class="ct" style="color:{t["text"]}">{title}</div><div class="cs" style="color:{t["sec"]}">{nw(sub)}</div>'


def actions(t, items):
    out = ''.join(f'<span class="tbtn" style="color:{t["accent"] if tone == "accent" else t["sec"]};font-weight:{700 if tone == "accent" else 400}">{label}</span>' for label, tone in items)
    return f'<div class="acts">{out}</div>'


def thumbs(size, n=4, radius=None, overlap=False):
    r = radius if radius is not None else size / 4
    return ''.join(f'<div class="th" style="width:{size}px;height:{size}px;border-radius:{r}px;background:{PHOTOS[i]};{"margin-left:-12px;box-shadow:0 0 0 2px #1B1C20" if overlap and i else ""}"></div>' for i in range(n))


def faces(t, names):
    colors = ['#8E6B52', '#5D7A8C', '#9A7B4F']
    return '<span class="faces">' + ''.join(f'<i style="background:{colors[i]};{"margin-left:-6px;" if i else ""}box-shadow:0 0 0 2px {t["surface"]}">{n[0]}</i>' for i, n in enumerate(names)) + '</span>'


def todo(t, text, sub, action):
    return (f'<div class="todo"><span class="ring" style="border-color:{t["mute"]}"></span>'
            f'<div class="tb2"><div class="tt" style="color:{t["text"]}">{text}</div><div class="ts" style="color:{t["sec"]}">{nw(sub)}</div></div>'
            f'<span class="tbtn" style="color:{t["sec"]}">{action}</span></div>')


def event(t, lead, text, time):
    return (f'<div class="ev">{lead}<div class="tt" style="color:{t["text"]};flex:1">{text}</div>'
            f'<span class="time" style="color:{t["mute"]}">{time}</span></div>')


MENU_NAMES = 'Sopa de fideo, arroz, mole con pollo, chiles rellenos y&nbsp;8&nbsp;más'
TODOS = lambda t: (todo(t, 'Contesta a <b>Sofía R.</b>', '5 estrellas · «El mole está buenísimo, regreso el sábado»', 'Contestar')
                   + todo(t, 'Deja listo lo de mañana', 'Sale solo mañana a las 8:00', 'Programar'))
EVENTS = lambda t: (event(t, faces(t, ['Sofía', 'Luis', 'Ana']), '<b>Sofía R.</b> y 2 más te empezaron a&nbsp;seguir', '12:40')
                    + event(t, faces(t, ['Paola', 'Iván']), '<b>Paola H.</b> y 7 más le dieron me gusta a <b>Mole con&nbsp;pollo</b>', '13:05')
                    + event(t, faces(t, ['Ximena']), '<b>Ximena R.</b> te dejó 4&nbsp;estrellas', '13:52'))


def top(t, d):
    diff = d['views'] - d['usual']
    pct = f'{round(abs(diff) / d["usual"] * 100)}&nbsp;%'
    return T.head(t, d, 'Hoy') + T2.big2(t, d['views'], d['unit'], 'abrieron tu ficha hoy', pct, f'contra {T.n(d["usual"])} de un {d["dia"]} normal', diff >= 0) + T.stats(t, d)


def hour(t, title, sub):
    html = V.hour_card(t)
    html = html.replace('Hoy tu hora pico fue de <b>13:00&nbsp;a&nbsp;14:00</b>', title)
    return html.replace('104 personas · un domingo normal, 58', sub)


HOUR_A = ('Te buscan más de <b>13:00&nbsp;a&nbsp;14:00</b>', 'Publica antes de las 12:00 para salir cuando te buscan')


def option_a(t, d):
    menu = card(t, 'Tu menú', head_line(t, 'Lo ven hoy: <b>Comida corrida</b>', '12 platillos · $95 · desde las 9:12')
                + f'<div class="names" style="color:{t["sec"]}">{MENU_NAMES}</div>'
                + actions(t, [('Se acabó algo', 'neutral'), ('Compartir', 'neutral')]))
    pend = card(t, 'Para hoy', f'<div class="ct" style="color:{t["text"]}">Te faltan <b>2&nbsp;cosas</b></div>' + TODOS(t))
    act = card(t, 'Lo de hoy', EVENTS(t), f'<span style="color:{t["sec"]};font-weight:400">Ver todo</span>')
    return top(t, d) + menu + pend + act + hour(t, *HOUR_A)


def option_b(t, d):
    menu = card(t, 'Tu menú', f'<div class="mrow"><div class="stack">{thumbs(44, 3, overlap=True)}</div>'
                f'<div style="flex:1">{head_line(t, "<b>Comida corrida</b> · $95", "Lo ven hoy · 12 platillos")}</div></div>'
                + actions(t, [('Se acabó algo', 'neutral'), ('Compartir', 'neutral')]))
    merged = card(t, 'Lo de hoy', f'<div class="ct" style="color:{t["text"]}">Te faltan <b>2&nbsp;cosas</b></div>' + TODOS(t)
                  + f'<div class="sep2" style="background:{t["line"]}"></div>' + EVENTS(t), f'<span style="color:{t["sec"]};font-weight:400">Ver todo</span>')
    return top(t, d) + menu + merged + hour(t, *HOUR_A)


def option_c(t, d):
    # El menú y lo de hoy viven en el encabezado: los números son la actividad.
    diff = d['views'] - d['usual']
    pct = f'{round(abs(diff) / d["usual"] * 100)}&nbsp;%'
    stats = (f'<div class="stats2">'
             f'<div class="st"><div class="stl" style="color:{t["sec"]}">Seguidores</div><div class="stv" style="color:{t["text"]}">48<span class="std" style="color:{t["accent"]}">+3</span></div>{faces(t, ["Sofía", "Luis", "Ana"])}</div>'
             f'<div class="st"><div class="stl" style="color:{t["sec"]}">Me gusta</div><div class="stv" style="color:{t["text"]}">46<span class="std" style="color:{t["accent"]}">+8</span></div>{faces(t, ["Paola", "Iván"])}</div>'
             f'<div class="st"><div class="stl" style="color:{t["sec"]}">Reseñas</div><div class="stv" style="color:{t["text"]}">13<span class="std" style="color:{t["accent"]}">+1</span></div>{faces(t, ["Ximena"])}</div></div>')
    menu_line = (f'<div class="mline"><div style="flex:1"><div class="ct" style="color:{t["text"]}">Lo ven hoy: <b>Comida corrida</b></div>'
                 f'<div class="cs" style="color:{t["sec"]}">12 platillos · desde las 9:12</div></div>'
                 f'<span class="tbtn" style="color:{t["sec"]}">Se acabó algo</span></div>')
    head = (T.head(t, d, 'Hoy') + T2.big2(t, d['views'], d['unit'], 'abrieron tu ficha hoy', pct, f'contra {T.n(d["usual"])} de un {d["dia"]} normal', diff >= 0)
            + stats + f'<div class="hsep" style="background:{t["line"]}"></div>' + menu_line)
    pend = card(t, 'Para hoy', TODOS(t))
    return head + pend + hour(t, *HOUR_A)


TITLES = [
    ('1 · Cuándo te buscan, y qué hacer', 'Te buscan más de <b>13:00&nbsp;a&nbsp;14:00</b>', 'Publica antes de las 12:00 para salir cuando te buscan'),
    ('2 · Primero la acción', 'Publica antes de las <b>12:00</b>', 'Los domingos te buscan más de 13:00 a 14:00'),
    ('3 · Ya publicaste', 'Te buscan más de <b>13:00&nbsp;a&nbsp;14:00</b>', 'Tu menú sale desde las 9:12: llegas a tiempo'),
]

CSS = T2.CSS + V.CSS.split('.tb{', 1)[1].join(['.tb{', '']) + """
.lrow{display:flex;justify-content:space-between;margin-right:12px}
.names{font-size:15px;line-height:20px;margin-top:12px}
.acts{display:flex;gap:24px;margin-top:12px}
.tbtn{font-size:15px;line-height:20px;white-space:nowrap}
.th{flex:none}
.stack{display:flex}
.mrow{display:flex;align-items:center;gap:12px}
.todo{display:flex;align-items:flex-start;gap:12px;padding:12px 0 0}
.ring{width:20px;height:20px;border-radius:50%;border:1.5px solid;flex:none;margin-top:1px}
.tb2{flex:1}
.tt{font-size:15px;line-height:20px}
.ts{font-size:13px;line-height:18px;margin-top:2px}
.ev{display:flex;align-items:center;gap:12px;padding:8px 0}
.faces{display:inline-flex;flex:none;width:52px}
.faces i{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;color:#fff}
.time{font-size:13px;line-height:18px}
.sep2{height:1px;margin:12px 0 4px}
.stats2{display:flex;justify-content:space-between;margin:24px 12px 0}
.stats2 .faces{margin-top:6px}
.hsep{height:1px;margin:16px 12px}
.mline{display:flex;align-items:center;gap:12px;padding:0 12px}
.tcard{width:390px;padding:4px 16px 24px;border-radius:24px;background:#0A0B0D}
.tcap{margin-bottom:8px;font-size:15px;line-height:20px;color:#4A4A47}
.tcap b{font-size:17px;line-height:22px;color:#111214;display:block}
h2{font-size:26px;line-height:32px;color:#111214;margin-top:56px}
"""


def build():
    d = T.TIPICO
    phones = [
        (option_a, 'A · Todo con titular', 'Cada bloque como las gráficas: titular, detalle en gris y acciones en texto. El menú sin fotos, con sus platillos.'),
        (option_b, 'B · Fotos chicas y un solo bloque', 'El menú en un renglón con tres fotos encimadas; Para hoy y Lo de hoy juntos: primero lo pendiente, luego lo que pasó.'),
        (option_c, 'C · Los números son la actividad', 'Bajo cada número, las caras de quién; el menú es un renglón del encabezado. Solo queda «Para hoy».'),
    ]
    grid = ''.join(T.phone(D, fn(D, d), title, note) for fn, title, note in phones)
    titles = ''.join(f'<div><div class="tcap"><b>{cap}</b></div><div class="tcard">{hour(D, title, sub)}</div></div>' for cap, title, sub in TITLES)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Hoy unificado</h1><div class="intro">{nw("Las fotos bajan de jerarquía y Para hoy y Lo de hoy hablan como las gráficas: titular, detalle en gris y acciones en texto, sin recuadros ni flechas.")}</div>'
            f'<div class="grid">{grid}</div><h2>«A qué hora te abren» · titular que dice qué hacer</h2><div class="grid">{titles}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = T.HERE / 'unificado.html'
    page.write_text(html)
    width = 48 * 2 + 390 * 3 + 48 * 2
    dom = subprocess.run([T.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([T.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    print('ok', OUT)


if __name__ == '__main__':
    build()
