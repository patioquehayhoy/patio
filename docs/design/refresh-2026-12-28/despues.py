"""Refresh con lo de Divan (Parco, 28 dic 2026; estudio en divan-estudio.md). Antes y después de Hoy con los
mismos datos de la captura real (oscuro):
- La interfaz sin color: gráficas, constancia y proporción en tonos de tinta; el naranja sólo en lo de ahora
  (la hora actual, hoy en la constancia, el platillo que más gustó) y en la acción que se espera.
- Titulares en dos tonos (contexto en gris, el dato en tinta), sin seminegrita.
- Variante sin contorno: la caja se separa por su tono, como Divan (reabre «contorno de 1 pt», 29 nov).
Abajo, el primer día de un negocio en Mi Patio, antes y después."""
import re
import subprocess
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / 'assets/fonts/prueba'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
OUT = ROOT / 'docs/design/refresh-hoy-divan-2026-12-28.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
BEFORE = HERE / 'antes/hoy-dark.png'
BEFORE_NEW = ROOT / 'docs/design/negocio-nuevo-2026-12-28/mi-patio-dark.png'
ic = lambda name, size, color: f'<span class="ic" style="font-size:{size}px;color:{color}">&#{GLYPHS[name]};</span>'

T = dict(bg='#0A0B0D', surface='#1B1C20', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)',
         accent='#FF6A3D', line='rgba(255,255,255,0.12)', fill='rgba(118,118,128,0.24)')
ink = lambda a: f'rgba(248,248,245,{a})'
USUAL_BAR = '#2A2B30'


def nw(text):
    head, _, last = text.rpartition(' ')
    return f'{head}&nbsp;{last}' if head else text


def group(inner, outline, pad=True):
    border = f'border:1px solid {T["line"]}' if outline else 'border:1px solid transparent'
    return f'<div class="group{" pad" if pad else ""}" style="background:{T["surface"]};{border}">{inner}</div>'


def two(context, data, after=''):
    """Titular en dos tonos: el contexto en gris y el dato en tinta, los dos en regular."""
    tail = f'<span style="color:{T["sec"]}"> {after}</span>' if after else ''
    return f'<div class="ct"><span style="color:{T["sec"]}">{context}</span> <span style="color:{T["text"]}">{data}</span>{tail}</div>'


TODAY = [6, 8, 18, 30, 34, 0, 0, 0, 0, 0]
NOW_I = 4
USUAL = [6, 8, 18, 30, 30, 58, 46, 22, 12, 4]


def chart():
    plot, width = 120, 312
    slot = width / len(USUAL)
    thin = slot / 3
    top = 60
    out = []
    for i in range(len(USUAL)):
        for part in range(3):
            x = i * slot + part * thin + thin * 0.2
            w = thin * 0.6
            out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{max(3, USUAL[i] / top * plot)}px;background:{USUAL_BAR}"></div>')
            if TODAY[i]:
                share = TODAY[i] / top
                color = T['accent'] if i == NOW_I else ink(0.26 if share < 0.3 else 0.4 if share < 0.5 else 0.58)
                out.append(f'<div class="tb" style="left:{x}px;width:{w}px;height:{TODAY[i] / top * plot}px;background:{color}"></div>')
    cx = NOW_I * slot + slot / 2
    out.append(f'<div class="nowlab" style="left:{cx - 30}px;bottom:{TODAY[NOW_I] / top * plot + 8}px;color:{T["accent"]}">ahora</div>')
    axis = ''.join(f'<span class="ax" style="left:{i * slot}px;width:{slot}px;color:{T["mute"]}">{9 + i}:00</span>' for i in (0, 3, 6, 9))
    legend = (f'<div class="leg" style="color:{T["sec"]}"><span><i style="background:{ink(0.58)}"></i>Hoy</span>'
              f'<span><i style="background:{T["accent"]}"></i>Ahora</span><span><i style="background:{USUAL_BAR}"></i>Un lunes normal</span></div>')
    return (two('Te buscan más de', '13:00&nbsp;a&nbsp;14:00') + f'<div class="cs" style="color:{T["sec"]}">{nw("Publica ya: todavía te alcanzan a ver")}</div>'
            f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{T["line"]}">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>{legend}')


def liked():
    dishes = [('Mole con pollo', 21), ('Enchiladas verdes', 15), ('Pollo a la mexicana', 10)]
    colors = [T['accent'], ink(0.45), ink(0.22)]
    segs = ''.join(f'<div style="flex:{v};background:{colors[i]}"></div>' for i, (_, v) in enumerate(dishes))
    rows = ''.join(f'<div class="pr"><i style="background:{colors[i]}"></i><span class="prn" style="color:{T["text"]}">{n}</span>'
                   f'<span style="color:{T["text"]}">{v}</span><span class="pct" style="color:{T["mute"]}">{round(v / 46 * 100)}&nbsp;%</span></div>'
                   for i, (n, v) in enumerate(dishes))
    return f'<div class="ct"><span style="color:{T["text"]}">46</span> <span style="color:{T["sec"]}">me gusta en tus platillos</span></div><div class="prop">{segs}</div>{rows}'


def constancy():
    import random
    random.seed(4)
    cells = []
    size, gap = 12, 3
    for w in range(20):
        for d in range(7):
            last = w == 19 and d == 0
            if w == 19 and d > 0:
                continue
            if d == 6:
                color = T['fill']
            elif last:
                color = T['accent']
            else:
                level = random.choice([0, 2, 2, 3, 3, 4, 4, 4]) if w > 1 else random.choice([0, 1, 2])
                color = T['fill'] if level == 0 else ink([0, 0.14, 0.26, 0.4, 0.58][level])
            cells.append(f'<i style="left:{18 + w * (size + gap)}px;top:{d * (size + gap)}px;background:{color}"></i>')
    letters = ''.join(f'<b style="top:{d * (size + gap)}px;color:{T["mute"]}">{l}</b>' for d, l in enumerate('LMMJVSD'))
    scale = ''.join(f'<i style="background:{c}"></i>' for c in [T['fill'], ink(0.14), ink(0.26), ink(0.4), ink(0.58)])
    return (two('Llevas', '0 días seguidos', '') + f'<div class="cs" style="color:{T["sec"]}">{nw("Un círculo por día; los días que cierras no rompen la racha")}</div>'
            f'<div class="heat">{letters}{"".join(cells)}</div>'
            f'<div class="scale" style="color:{T["mute"]}">Menos {scale} Más<span style="margin-left:auto">Hoy <i style="background:{T["accent"]}"></i></span></div>')


def faces():
    colors = ['#8E6B52', '#5D7A8C', '#9A7B4F']
    return '<span class="faces">' + ''.join(f'<i style="background:{c};{"margin-left:-8px;" if i else ""}box-shadow:0 0 0 2px {T["surface"]}"></i>' for i, c in enumerate(colors)) + '</span>'


def hoy(outline):
    seg = (f'<div class="seg" style="background:{T["fill"]}"><div class="segc on" style="background:#636366;color:{T["text"]}">Hoy</div>'
           f'<div class="segc" style="color:{T["sec"]}">Semana</div></div>')
    stats = ''.join(f'<div><div class="stl" style="color:{T["sec"]}">{k}</div><div class="stv" style="color:{T["text"]}">{v}<span class="std" style="color:{T["mute"]}">{d}</span></div></div>'
                    for k, v, d in (('Seguidores', '312', '+9'), ('Me gusta', '46', ''), ('Reseñas', '3', '')))
    menu = (f'<div class="mrow"><div class="pile"></div><div style="flex:1"><div class="ct" style="color:{T["text"]}">Todavía no publicas lo de hoy</div>'
            f'<div class="cs" style="color:{T["sec"]}">{nw("La última vez: Menú del día · domingo 27 · 5 platillos")}</div></div></div>'
            f'<div class="acts"><span class="tbtn" style="color:{T["accent"]};font-weight:700">Usar el último menú</span><span class="tbtn" style="color:{T["sec"]}">Hoy no abro</span></div>')
    todo = (two('Te falta', '1 cosa') +
            f'<div class="todo"><span class="ring" style="border-color:{T["mute"]}"></span><div style="flex:1"><div class="tt" style="color:{T["text"]}">Contesta 2 reseñas</div>'
            f'<div class="cs" style="color:{T["sec"]}">{nw("La última, de pilar.nav: «La sopa de fideo como la de mi abuela»")}</div>'
            f'<div class="tbtn" style="color:{T["sec"]};margin-top:8px">Contestar</div></div></div>'
            f'<div class="todo">{faces()}<div style="flex:1"><div class="tt"><span style="color:{T["text"]}">caro.mtz, ivan.rmz</span> <span style="color:{T["sec"]}">y 7 más empezaron a&nbsp;seguirte</span></div></div></div>')
    interest = (f'<div class="mrow" style="margin-top:16px">{ic("time-outline", 22, T["mute"])}<div>'
                f'{two("Cuándo hay más interés:", "domingos de 13:00 a&nbsp;14:00")}</div></div>')
    lab = lambda s: f'<div class="glabel" style="color:{T["sec"]}">{s}</div>'
    return (f'<div class="phone" style="background:{T["bg"]}"><div class="sb"></div><div class="content">'
            f'<div class="head"><div class="kicker" style="color:{T["sec"]}">Lunes, 28 de diciembre</div>{seg}</div>'
            f'<div class="bigrow"><span class="big" style="color:{T["text"]}">105</span><span class="unit" style="color:{T["mute"]}">personas</span></div>'
            f'<div class="lead" style="color:{T["sec"]}">abrieron tu ficha hoy</div>'
            f'<div class="cmp"><span class="pill" style="background:{T["fill"]};color:{T["text"]}">{ic("arrow-up", 12, T["accent"])}84&nbsp;%</span>'
            f'<span style="color:{T["sec"]}">contra 57 de un lunes normal</span></div>'
            f'<div class="stats">{stats}</div>'
            f'{lab("Tu menú")}{group(menu, outline)}{lab("Lo de hoy")}{group(todo, outline)}'
            f'{lab("Cuándo te buscan")}{group(chart() + interest, outline)}{lab("Lo que más gustó hoy")}{group(liked(), outline)}'
            f'{lab("Tu constancia")}{group(constancy(), outline)}</div></div>')


def new_patio():
    """Mi Patio el primer día: el lugar del menú habla como un vacío de Divan (dos tonos, un dibujo, una acción)."""
    empty = (f'<div class="empty">{ic("restaurant-outline", 32, T["mute"])}'
             f'<div class="et" style="color:{T["text"]}">Aquí sale tu menú.</div>'
             f'<div class="et" style="color:{T["mute"]}">Todavía no publicas.</div>'
             f'<div class="cs" style="color:{T["sec"]};margin-top:8px">{nw("Quienes te siguen lo ven en cuanto lo publicas.")}</div>'
             f'<div class="tbtn" style="color:{T["accent"]};font-weight:700;margin-top:16px">Crear menú</div></div>')
    hero = f'<div class="hero" style="background:url(file://{BEFORE_NEW}) top/393px auto no-repeat"></div>'
    facts = (f'<div class="facts" style="color:{T["mute"]}"><span>{ic("time-outline", 14, T["mute"])} 8:00 – 17:00</span><span>Tarjeta y transferencia</span>'
             f'<span>{ic("calendar-outline", 14, T["mute"])} Abrió en 2012</span></div>')
    reviews = (f'<div class="rt">Reseñas</div><div class="et" style="color:{T["text"]};margin-top:8px">Todavía no hay reseñas.</div>'
               f'<div class="et" style="color:{T["mute"]}">Salen aquí cuando te visiten.</div>')
    return (f'<div class="phone short" style="background:{T["bg"]}">{hero}<div class="content">{group(empty, False, pad=False)}{facts}'
            f'<div class="map"></div>{reviews}</div></div>')


CSS = f"""
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Regular.otf');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Semibold.otf');font-weight:700}}
@font-face{{font-family:MO;src:url('file://{FONTS}/Monument-Black.otf')}}
@font-face{{font-family:Ion;src:url('file://{VI}/Fonts/Ionicons.ttf')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E6E4DE;font-family:NM;padding:48px;width:max-content;font-variant-numeric:tabular-nums}}
h1{{font-size:34px;line-height:40px;font-weight:700;color:#141310}}
.intro{{font-size:17px;line-height:24px;color:#4A4843;max-width:1250px;margin-top:8px}}
h2{{font-size:21px;line-height:26px;color:#141310;margin-top:48px}}
.grid{{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px;align-items:start}}
.cap{{min-height:72px;font-size:15px;line-height:20px;color:#4A4843}}.cap b{{display:block;font-size:17px;line-height:22px;color:#141310}}
.shot{{width:393px;border-radius:44px;display:block}}
.ic{{font-family:Ion;line-height:1;display:inline-block}}
.phone{{width:393px;height:1700px;border-radius:44px;overflow:hidden;position:relative}}
.phone.short{{height:1000px}}
.sb{{height:20px}}
.content{{padding:0 16px}}
.head{{display:flex;align-items:center;justify-content:space-between;padding-left:12px}}
.kicker{{font-size:13px;line-height:18px;font-weight:700}}
.seg{{display:flex;padding:2px;border-radius:11px;height:44px}}.segc{{font-size:15px;line-height:20px;padding:10px 16px;border-radius:9px}}.segc.on{{font-weight:700}}
.bigrow{{display:flex;align-items:baseline;gap:8px;margin-top:8px;padding-left:12px}}.big{{font-size:56px;line-height:64px}}.unit{{font-size:21px;line-height:26px}}
.lead{{font-size:16px;line-height:21px;padding-left:12px}}
.cmp{{display:flex;align-items:center;gap:8px;font-size:15px;line-height:20px;margin-top:8px;padding-left:12px}}
.pill{{display:inline-flex;align-items:center;gap:2px;padding:2px 8px;border-radius:6px;font-size:13px;line-height:18px}}
.stats{{display:flex;justify-content:space-between;margin-top:24px;padding:0 12px}}
.stl{{font-size:13px;line-height:18px}}.stv{{font-size:26px;line-height:32px;margin-top:2px}}.std{{font-size:13px;margin-left:4px}}
.glabel{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}
.group{{border-radius:18px}}.group.pad{{padding:12px}}
.ct{{font-size:16px;line-height:21px}}.cs{{font-size:13px;line-height:18px;margin-top:2px}}.tt{{font-size:15px;line-height:20px}}
.mrow{{display:flex;gap:12px;align-items:center}}
.pile{{width:44px;height:44px;border-radius:11px;flex:none;background:linear-gradient(135deg,#7a3b1d,#c9782f)}}
.acts{{display:flex;gap:24px;margin-top:12px;padding-left:56px}}.tbtn{{font-size:15px;line-height:20px}}
.todo{{display:flex;gap:12px;align-items:flex-start;margin-top:12px}}
.ring{{width:22px;height:22px;border-radius:50%;border:1.5px solid;flex:none;margin:0 11px}}
.faces{{display:flex;width:44px;flex:none}}.faces i{{width:24px;height:24px;border-radius:50%;display:block}}
.plot{{position:relative;margin-top:16px;border-bottom:1px solid}}
.tb{{position:absolute;bottom:0;border-radius:2px 2px 0 0}}
.nowlab{{position:absolute;width:60px;text-align:center;font-size:12px;line-height:16px;font-weight:700}}
.axis{{position:relative;height:18px;margin-top:6px}}.ax{{position:absolute;font-size:12px;line-height:16px;text-align:center}}
.leg{{display:flex;gap:16px;margin-top:12px;font-size:13px;line-height:18px}}.leg span{{display:flex;align-items:center;gap:6px}}.leg i{{width:8px;height:8px;border-radius:2px;display:inline-block}}
.prop{{display:flex;gap:2px;height:6px;border-radius:3px;overflow:hidden;margin:12px 0 4px}}
.pr{{display:flex;align-items:center;gap:8px;padding:6px 0;font-size:15px;line-height:20px}}.pr i{{width:8px;height:8px;border-radius:2px}}.prn{{flex:1}}.pct{{width:40px;text-align:right}}
.heat{{position:relative;height:{7 * 15}px;margin-top:16px}}.heat i{{position:absolute;width:12px;height:12px;border-radius:6px}}
.heat b{{position:absolute;left:0;font-size:11px;line-height:12px;font-weight:400}}
.scale{{display:flex;align-items:center;gap:4px;margin-top:12px;font-size:12px;line-height:16px}}.scale i{{width:10px;height:10px;border-radius:5px;display:inline-block}}
.empty{{padding:32px 24px;display:flex;flex-direction:column;align-items:flex-start}}.empty .ic{{margin-bottom:16px}}
.et{{font-size:21px;line-height:26px}}
.hero{{height:300px;margin-bottom:24px}}
.hname{{font-family:MO;font-size:32px;line-height:39px;color:#fff}}.hsub{{font-size:16px;line-height:21px;color:#fff;margin-top:4px}}
.hrow{{display:flex;justify-content:space-between;align-items:center;margin-top:24px;color:#fff;font-size:16px}}
.edit{{border:1px solid rgba(255,255,255,0.4);border-radius:11px;padding:10px 20px;font-weight:700}}
.facts{{display:flex;justify-content:space-between;font-size:12px;line-height:16px;margin:16px 0}}
.map{{height:120px;border-radius:12px;background:#2A2B30}}
.rt{{font-family:MO;font-size:26px;line-height:32px;color:#F8F8F5;margin-top:32px}}
"""


def build():
    col = lambda cap, sub, body: f'<div><div class="cap"><b>{cap}</b>{nw(sub)}</div>{body}</div>'
    row1 = (col('Antes', 'La app hoy: todo lo de hoy en naranja, ahora en blanco y la constancia naranja completa.', f'<img class="shot" src="file://{BEFORE}">')
            + col('Después · con contorno', 'Gráficas, constancia y proporción en tinta; el naranja sólo en ahora, hoy y la acción. Titulares en dos tonos.', hoy(True))
            + col('Después · sin contorno', 'Lo mismo, y cada caja se separa por su tono, como Divan. Reabre «contorno de 1 pt» (29 nov).', hoy(False)))
    row2 = (col('Antes', 'Primer día de un negocio en Mi Patio.', f'<img class="shot" src="file://{BEFORE_NEW}" style="height:1000px;object-fit:cover;object-position:top">')
            + col('Después', 'El lugar del menú y las reseñas hablan como los vacíos de Divan: dos tonos, un dibujo y una acción.', new_patio()))
    intro = ('Con lo que se vio en los reels de Divan: la interfaz sin color, el acento sólo en lo de ahora y titulares en dos tonos. '
             'Mismos datos, mismo naranja y mismas piezas; nada en blanco puro.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>Hoy con lo de Divan</h1>'
            f'<div class="intro">{nw(intro)}</div><div class="grid">{row1}</div><h2>Mi Patio el primer día</h2><div class="grid">{row2}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = HERE / 'despues.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 40 * 2
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    print('ok', OUT)


if __name__ == '__main__':
    build()
