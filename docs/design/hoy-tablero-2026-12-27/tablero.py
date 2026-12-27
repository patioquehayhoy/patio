"""Hoy del negocio con el lenguaje del tablero de sueño de @divan_raj (post DhXzwwQGAxJ, 25 dic 2026).

Lo que se toma de la referencia, una regla por rasgo:
1. El número grande en peso normal y su unidad en gris al lado («86 /100» → «86 personas»).
2. Una fila de datos: etiqueta gris arriba, valor grande abajo y su cambio chiquito al lado.
3. El periodo arriba a la derecha (Hoy / Semana), en el segmentado del sistema.
4. Barras redondeadas con una columna tenue que baja hasta la base; horas con números tabulares.
5. Una barra de proporción con su leyenda y porcentaje (aquí, los me gusta por platillo).
Todo en Neue Montreal, con los tokens y medidas de la app. Datos que Patio ya tiene
(lib/business-today.ts): vistas de hoy y su día normal, hora por hora, la semana, seguidores,
me gusta por platillo y reseñas. El mes no existe: por eso solo Hoy y Semana.
"""
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / 'assets/fonts/prueba'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
OUT = ROOT / 'docs/design/hoy-tablero-2026-12-27.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

LIGHT = dict(bg='#F8F8F5', surface='#FFFFFF', text='#111214', sec='#4A4A47', mute='#8A8A85', accent='#F2612F',
             line='rgba(0,0,0,0.12)', fill='rgba(118,118,128,0.12)', ghost='rgba(17,18,20,0.05)', usual='#D9D9D6',
             ink='#111214', glass='rgba(248,248,245,0.86)', edge='rgba(0,0,0,0.2)', dots=['#111214', '#8A8A85', '#D9D9D6'])
DARK = dict(bg='#0A0B0D', surface='#1B1C20', text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)',
            accent='#FF6A3D', line='rgba(255,255,255,0.12)', fill='rgba(118,118,128,0.24)', ghost='rgba(255,255,255,0.05)',
            usual='#3A3B40', ink='#F8F8F5', glass='rgba(27,28,32,0.86)', edge='rgba(255,255,255,0.2)',
            dots=['#F8F8F5', '#8E8E93', '#48484A'])

TIPICO = dict(fecha='Domingo 27 de diciembre', views=86, unit='personas', usual=64, dia='domingo',
              hours=[3, 6, 9, 14, 20], usual_h=[4, 7, 10, 15, 22, 26, 20, 12, 8, 5],
              week=[42, 58, 71, 63, 90, 104, 86], week_total=514, week_prev=471,
              followers=48, follows_d='+2', likes=8, likes_d='+3', reviews=1, reviews_d='',
              dishes=[('Mole con pollo', 4), ('Chiles rellenos', 3), ('Enchiladas verdes', 1)],
              menu='Menú del día · $120', menu_sub='Lo ven hoy · 9 platillos')
LIMITE = dict(fecha='Miércoles 30 de diciembre', views=12480, unit='personas', usual=13115, dia='miércoles',
              hours=[310, 690, 1040, 1820, 2410], usual_h=[340, 720, 1110, 1900, 2560, 2890, 2210, 1420, 930, 610],
              week=[9870, 11240, 13115, 0, 12002, 14980, 12480], week_total=73687, week_prev=78204,
              followers=12480, follows_d='+31', likes=1250, likes_d='+412', reviews=37, reviews_d='−4',
              dishes=[('Chiles en nogada con crema de nuez de Castilla', 412), ('Pozole rojo de Guerrero estilo jueves', 388), ('Tlacoyos', 97)],
              menu='Mariscos y Cocteles del Pedregal de San Ángel · $1,250', menu_sub='Lo ven hoy · 32 platillos')

n = lambda x: f'{x:,}'
ic = lambda name, size, color, extra='': f'<span class="ic" style="font-size:{size}px;color:{color};{extra}">&#{GLYPHS[name]};</span>'


def plural(dia):
    return f'los {dia}' if dia.endswith('s') else f'los {dia}s'


def nw(text):
    """noWidow: las dos últimas palabras juntas."""
    parts = text.rsplit(' ', 1)
    return '&nbsp;'.join(parts) if len(parts) == 2 else text


def seg(t, value, options=('Hoy', 'Semana')):
    cells = ''.join(f'<div class="segc{" on" if o == value else ""}" style="{f"background:{t["surface"]};color:{t["text"]}" if o == value else f"color:{t["sec"]}"}">{o}</div>' for o in options)
    return f'<div class="seg" style="background:{t["fill"]}">{cells}</div>'


def head(t, d, value):
    return f'<div class="head"><div class="kicker" style="color:{t["sec"]}">{d["fecha"]}</div>{seg(t, value)}</div>'


def big(t, value, unit, lead, delta, up):
    arrow = ic('arrow-up' if up else 'arrow-down', 13, t['accent'] if up else t['sec'])
    return (f'<div class="bigrow"><span class="big" style="color:{t["text"]}">{n(value)}</span>'
            f'<span class="unit" style="color:{t["mute"]}">{unit}</span></div>'
            f'<div class="lead" style="color:{t["text"]}">{nw(lead)}</div>'
            f'<div class="cmp" style="color:{t["sec"]}">{arrow}<span>{nw(delta)}</span></div>')


def stats(t, d, divided=False):
    items = [('Seguidores', d['followers'], d['follows_d']), ('Me gusta', d['likes'], d['likes_d']), ('Reseñas', d['reviews'], d['reviews_d'])]
    cells = ''.join(
        f'<div class="st"><div class="stl" style="color:{t["sec"]}">{label}</div>'
        f'<div class="stv" style="color:{t["text"]}">{n(v)}<span class="std" style="color:{t["accent"] if dd.startswith("+") else t["mute"]}">{dd}</span></div></div>'
        for label, v, dd in items)
    return f'<div class="stats{" div" if divided else ""}" style="border-color:{t["line"]}">{cells}</div>'


def bars(t, today, usual, now_index, labels, plot=112, width=310):
    """Barras redondeadas con su columna tenue hasta la base; lo de costumbre detrás, el acento en ahora."""
    count = len(usual)
    slot = width / count
    top = max(max(usual), max(today) if today else 0) or 1
    w = min(22, round(slot * 0.62))
    out = []
    for i in range(count):
        x = i * slot + (slot - w) / 2
        u = usual[i] / top * plot
        out.append(f'<div class="ghost" style="left:{x}px;width:{w}px;height:{plot}px;background:linear-gradient(to top,{t["ghost"]},transparent)"></div>')
        out.append(f'<div class="bar" style="left:{x}px;width:{w}px;height:{max(u, 4)}px;background:{t["usual"]}"></div>')
        if i < len(today):
            h = max(today[i] / top * plot, 4)
            color = t['accent'] if i == now_index else t['ink']
            out.append(f'<div class="bar" style="left:{x + w * 0.22}px;width:{w * 0.56}px;height:{h}px;background:{color}"></div>')
    axis = ''.join(f'<span class="ax" style="left:{i * slot}px;width:{slot}px;color:{t["mute"]}">{lab}</span>' for i, lab in labels)
    return (f'<div class="plot" style="height:{plot}px;width:{width}px;border-color:{t["line"]}">{"".join(out)}</div>'
            f'<div class="axis" style="width:{width}px">{axis}</div>')


def legend(t, items):
    return f'<div class="leg" style="color:{t["sec"]}">' + ''.join(f'<span><i style="background:{c}"></i>{name}</span>' for name, c in items) + '</div>'


def proportion(t, dishes):
    total = sum(v for _, v in dishes)
    segs = ''.join(f'<div style="flex:{v};background:{t["dots"][i]}"></div>' for i, (_, v) in enumerate(dishes))
    rows = ''.join(
        f'<div class="pr"><i style="background:{t["dots"][i]}"></i><span class="prn" style="color:{t["text"]}">{nw(name)}</span>'
        f'<span class="prv" style="color:{t["text"]}">{n(v)}<span style="color:{t["mute"]}"> {round(v / total * 100)}&nbsp;%</span></span></div>'
        for i, (name, v) in enumerate(dishes))
    return f'<div class="prop">{segs}</div><div class="prs">{rows}</div>'


def menu(t, d):
    return (f'<div class="glabel" style="color:{t["sec"]}">Tu menú</div>'
            f'<div class="group" style="background:{t["surface"]};border-color:{t["line"]}"><div class="row">'
            f'<div class="tile" style="background:{t["fill"]}">{ic("restaurant-outline", 22, t["text"])}</div>'
            f'<div class="body"><div class="rt" style="color:{t["text"]}">{nw(d["menu"])}</div><div class="rs" style="color:{t["sec"]}">{d["menu_sub"]}</div></div>'
            f'{ic("chevron-forward", 16, t["mute"])}</div></div>')


def hour_chart(t, d, framed=True):
    labels = [(0, '9:00'), (3, '12:00'), (6, '15:00'), (9, '18:00')]
    inner = (f'<div class="ct" style="color:{t["text"]}">{plural(d["dia"]).capitalize()}, tu hora pico es de <b>14:00&nbsp;a&nbsp;15:00</b></div>'
             f'<div class="cs" style="color:{t["sec"]}">Ahora vas en {n(d["hours"][-1])}; un {d["dia"]} normal, {n(d["usual_h"][4])}</div>'
             + bars(t, d['hours'], d['usual_h'], len(d['hours']) - 1, labels)
             + legend(t, [('Hoy', t['ink']), ('Ahora', t['accent']), (f'Un {d["dia"]} normal', t['usual'])]))
    if not framed:
        return inner
    return (f'<div class="glabel" style="color:{t["sec"]}">A qué hora te abren</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">{inner}</div>')


def compare_text(d):
    diff = d['views'] - d['usual']
    return f'{n(abs(diff))} {"más" if diff >= 0 else "menos"} que un {d["dia"]} normal', diff >= 0


def option_a(t, d):
    text, up = compare_text(d)
    return (head(t, d, 'Hoy') + big(t, d['views'], d['unit'], 'abrieron tu ficha hoy', text, up)
            + stats(t, d) + hour_chart(t, d) + menu(t, d))


def option_b(t, d):
    text, up = compare_text(d)
    dash = (head(t, d, 'Hoy') + big(t, d['views'], d['unit'], 'abrieron tu ficha hoy', text, up) + stats(t, d, True)
            + '<div class="sep" style="background:' + t['line'] + '"></div>' + hour_chart(t, d, framed=False)
            + '<div class="sep" style="background:' + t['line'] + '"></div>'
            + f'<div class="ct" style="color:{t["text"]}">Lo que más gustó</div>' + proportion(t, d['dishes']))
    return f'<div class="group pad dash" style="background:{t["surface"]};border-color:{t["line"]}">{dash}</div>' + menu(t, d)


def option_c(t, d):
    diff = d['week_total'] - d['week_prev']
    text = f'{n(abs(diff))} {"más" if diff >= 0 else "menos"} que la semana pasada'
    labels = list(enumerate(['L', 'M', 'M', 'J', 'V', 'S', 'D']))
    week = d['week']
    prev = [round(v * d['week_prev'] / d['week_total']) or round(d['week_prev'] / 7) for v in week]
    chart = (f'<div class="glabel" style="color:{t["sec"]}">Tu semana</div>'
             f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
             f'<div class="ct" style="color:{t["text"]}">Tu mejor día fue el <b>sábado</b></div>'
             f'<div class="cs" style="color:{t["sec"]}">{n(max(week))} personas; el jueves no abriste</div>'
             + bars(t, week, prev, 6, labels)
             + legend(t, [('Esta semana', t['ink']), ('Hoy', t['accent']), ('La semana pasada', t['usual'])]) + '</div>')
    return (head(t, d, 'Semana') + big(t, d['week_total'], d['unit'], 'abrieron tu ficha esta semana', text, diff >= 0)
            + stats(t, d) + chart)


def tabbar(t):
    tab = lambda icon, label, on: (f'<div class="tab" style="{f"background:{t["fill"]}" if on else ""}">'
                                  f'{ic(icon, 22, t["accent"] if on else t["text"])}<span style="color:{t["accent"] if on else t["text"]}">{label}</span></div>')
    return (f'<div class="tabbar"><div class="tabs" style="background:{t["glass"]};box-shadow:0 0 0 1px {t["edge"]}">'
            f'{tab("calendar-outline", "Hoy", True)}{tab("book-outline", "Menús", False)}{tab("storefront-outline", "Mi Patio", False)}</div>'
            f'<div class="plus" style="background:{t["glass"]};box-shadow:0 0 0 1px {t["edge"]}">{ic("add", 28, t["accent"])}</div></div>')


def phone(t, inner, title, note):
    return (f'<div class="col"><div class="cap"><b>{title}</b><span>{nw(note)}</span></div>'
            f'<div class="phone" style="background:{t["bg"]}"><div class="sb" style="color:{t["text"]}">9:41</div>'
            f'<div class="content">{inner}</div>{tabbar(t)}</div></div>')


CSS = f"""
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Regular.otf');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Semibold.otf');font-weight:700}}
@font-face{{font-family:Ion;src:url('file://{VI}/Fonts/Ionicons.ttf')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E4E3DD;font-family:NM;padding:48px;width:max-content;font-variant-numeric:tabular-nums}}
h1{{font-size:34px;line-height:40px;font-weight:700;color:#111214}}
.intro{{font-size:17px;line-height:24px;color:#4A4A47;max-width:1266px;margin-top:8px}}
.grid{{display:grid;grid-template-columns:repeat(3,390px);gap:48px;margin-top:40px;align-items:start}}
.cap{{height:72px;display:flex;flex-direction:column;gap:4px;font-size:15px;line-height:20px;color:#4A4A47}}
.cap b{{font-size:17px;line-height:22px;color:#111214}}
.ic{{font-family:Ion;line-height:1;display:inline-block}}
.phone{{width:390px;min-height:844px;padding-bottom:128px;border-radius:48px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,0.08)}}
.sb{{height:54px;padding:18px 0 0 44px;font-size:17px;font-weight:700}}
.content{{padding:4px 16px 0}}
.head{{display:flex;align-items:center;justify-content:space-between;padding-left:12px;gap:12px}}
.kicker{{font-size:13px;line-height:18px;font-weight:700}}
.seg{{display:flex;padding:2px;border-radius:11px;height:44px;flex:none}}
.segc{{font-size:15px;line-height:20px;padding:10px 14px;border-radius:9px}}
.segc.on{{font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,0.12)}}
.bigrow{{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:8px;margin-top:8px;padding-left:12px}}
.big{{font-size:64px;line-height:72px;font-weight:400;letter-spacing:-1.5px}}
.unit{{font-size:21px;line-height:26px}}
.lead{{font-size:16px;line-height:21px;padding-left:12px}}
.cmp{{display:flex;align-items:center;gap:4px;font-size:15px;line-height:20px;margin-top:2px;padding-left:12px}}
.stats{{display:flex;justify-content:space-between;gap:12px;margin-top:24px;padding:0 12px}}
.stats.div{{padding:16px 12px 0;border-top:1px solid}}
.stl{{font-size:13px;line-height:18px}}
.stv{{font-size:26px;line-height:32px;margin-top:2px;white-space:nowrap}}
.std{{font-size:13px;line-height:18px;margin-left:4px}}
.glabel{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}
.group{{border:1px solid;border-radius:18px}}
.group.pad{{padding:12px}}
.dash{{margin-top:0;padding:16px 0 16px}}
.dash .ct,.dash .cs,.dash .plot,.dash .axis,.dash .leg,.dash .prop,.dash .prs{{margin-left:12px;margin-right:12px}}
.dash .head,.dash .bigrow,.dash .lead,.dash .cmp{{padding-left:12px;padding-right:12px}}
.dash .stats{{margin-left:12px;margin-right:12px;padding:16px 0 0}}
.dash .plot,.dash .axis{{width:308px!important}}
.sep{{height:1px;margin:16px 12px}}
.ct{{font-size:16px;line-height:21px}}
.ct b{{font-weight:700}}
.cs{{font-size:13px;line-height:18px;margin-top:2px}}
.plot{{position:relative;margin-top:16px;border-bottom:1px solid}}
.ghost,.bar{{position:absolute;bottom:0;border-radius:6px 6px 2px 2px}}
.axis{{position:relative;height:18px;margin-top:6px}}
.ax{{position:absolute;font-size:12px;line-height:16px;text-align:center}}
.leg{{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px;font-size:13px;line-height:18px}}
.leg span{{display:flex;align-items:center;gap:6px}}
.leg i,.pr i{{width:8px;height:8px;border-radius:2px;display:inline-block;flex:none}}
.prop{{display:flex;gap:2px;height:6px;border-radius:3px;overflow:hidden;margin-top:12px}}
.prs{{margin-top:8px}}
.pr{{display:flex;align-items:baseline;gap:8px;padding:6px 0;font-size:15px;line-height:20px}}
.pr i{{transform:translateY(-1px)}}
.prn{{flex:1}}
.prv{{white-space:nowrap}}
.prv span{{margin-left:4px}}
.row{{display:flex;align-items:center;padding:12px;gap:12px}}
.tile{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}}
.body{{flex:1}}
.rt{{font-size:16px;line-height:21px;font-weight:700}}
.rs{{font-size:13px;line-height:18px;margin-top:2px}}
.tabbar{{position:absolute;left:0;right:0;bottom:28px;display:flex;justify-content:center;gap:12px}}
.tabs{{display:flex;padding:4px;border-radius:32px;backdrop-filter:blur(20px)}}
.tab{{width:64px;height:52px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;line-height:14px;font-weight:700}}
.plus{{width:60px;height:60px;border-radius:30px;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(20px)}}
.row2{{margin-top:48px}}
"""

OPTS = [
    (option_a, 'A · El número y sus datos', 'Arriba el número en peso normal, la fila de tres datos con su cambio y la gráfica en su caja.'),
    (option_b, 'B · Todo en un tablero', 'El número, los datos, la hora y lo que más gustó en una sola caja, como la referencia.'),
    (option_c, 'C · A la semana', 'El mismo tablero con «Semana» elegido: siete días contra la semana pasada.'),
]


def build():
    rows = []
    for t, d, tag in ((LIGHT, TIPICO, 'claro, caso típico'), (DARK, LIMITE, 'oscuro, caso límite')):
        cols = ''.join(phone(t, fn(t, d), f'{title} · {tag}', note) for fn, title, note in OPTS)
        rows.append(f'<div class="grid">{cols}</div>')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Hoy del negocio, con el lenguaje del tablero</h1>'
            f'<div class="intro">{nw("Tomado de la referencia: número grande en peso normal con su unidad en gris, una fila de datos con su cambio, el periodo arriba a la derecha, barras redondeadas con su columna tenue y la proporción con porcentaje. Todo con los datos que Patio ya tiene; el mes no existe todavía.")}</div>'
            + ''.join(rows)
            + '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = HERE / 'tablero.html'
    page.write_text(html)
    width = 48 * 2 + 390 * 3 + 48 * 2
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    import re
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    print('ok', OUT)


if __name__ == '__main__':
    build()
