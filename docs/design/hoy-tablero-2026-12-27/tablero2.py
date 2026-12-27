"""Segunda vuelta: A con las piezas de los otros cuadros de @divan_raj (capturas de Parco, 27 dic 2026).

Nuevo respecto a tablero.py:
- El cambio en una pastilla teñida de acento («↗ 34 %») y la comparación en gris al lado (Revenue).
- Los tres datos en cuadritos del gris del sistema, etiqueta arriba y porcentaje tenue (Sleep tracking).
- «Tu constancia»: 20 semanas en círculos, de menos a más, con la racha al lado (Workout consistency).
- «Semana»: la línea de esta semana con su área tenue y la pasada punteada (Revenue).
- Los números cambian rodando al pasar de Hoy a Semana: eso va en animacion.html.
"""
import math
import subprocess
import re

import tablero as T
from tablero import ic, n, nw

OUT = T.ROOT / 'docs/design/hoy-tablero-2-2026-12-27.png'


def pill(t, text, up):
    bg = 'rgba(242,97,47,0.12)' if t is T.LIGHT else 'rgba(255,106,61,0.18)'
    color = t['accent'] if up else t['sec']
    bg = bg if up else t['fill']
    return f'<span class="pill" style="background:{bg};color:{color}">{ic("arrow-up" if up else "arrow-down", 12, color)}{text}</span>'


def big2(t, value, unit, lead, pct, vs, up):
    return (f'<div class="bigrow"><span class="big" style="color:{t["text"]}">{n(value)}</span>'
            f'<span class="unit" style="color:{t["mute"]}">{unit}</span></div>'
            f'<div class="lead" style="color:{t["text"]}">{nw(lead)}</div>'
            f'<div class="cmp2">{pill(t, pct, up)}<span style="color:{t["sec"]}">{nw(vs)}</span></div>')


def tiles(t, d):
    items = [('Seguidores', d['followers'], d['follows_d']), ('Me gusta', d['likes'], d['likes_d']), ('Reseñas', d['reviews'], d['reviews_d'])]
    cells = ''.join(
        f'<div class="tl" style="background:{t["fill"]}"><div class="tll" style="color:{t["sec"]}">{label}</div>'
        f'<div class="tlv" style="color:{t["text"]}">{n(v)}</div><div class="tld" style="color:{t["accent"] if dd.startswith("+") else t["mute"]}">{(dd + " hoy") if dd else "&nbsp;"}</div></div>'
        for label, v, dd in items)
    return f'<div class="tiles">{cells}</div>'


def constancia(t, d):
    """20 semanas × 7 días: el círculo dice cuánta gente abrió tu ficha ese día; vacío, no publicaste."""
    weeks, size, gap = 20, 13, 3
    levels = [t['fill']] + [f'rgba({"242,97,47" if t is T.LIGHT else "255,106,61"},{a})' for a in (0.25, 0.5, 0.75, 1)]
    cells = []
    for w in range(weeks):
        for dday in range(7):
            k = w * 7 + dday
            if w == weeks - 1 and dday > 6 - 0:
                pass
            closed = dday == 3  # los jueves no abre
            ramp = w / weeks
            v = (math.sin(k * 1.7) + 1) / 2 * 0.6 + ramp * 0.5
            lvl = 0 if closed or (k * 7) % 11 == 0 and ramp < 0.5 else min(4, max(1, int(v * 4.2)))
            today = w == weeks - 1 and dday == 6
            ring = f'box-shadow:0 0 0 1.5px {t["text"]};' if today else ''
            cells.append(f'<i style="left:{w * (size + gap)}px;top:{dday * (size + gap)}px;width:{size}px;height:{size}px;background:{levels[lvl]};{ring}"></i>')
    months = ''.join(f'<span style="left:{w * (size + gap)}px;color:{t["mute"]}">{m}</span>' for w, m in ((1, 'ago'), (5, 'sep'), (10, 'oct'), (14, 'nov'), (18, 'dic')))
    days = ''.join(f'<span style="top:{r * (size + gap)}px;color:{t["mute"]}">{lab}</span>' for r, lab in ((0, 'L'), (2, 'M'), (4, 'V'), (6, 'D')))
    scale = ''.join(f'<i style="background:{c}"></i>' for c in levels)
    side = ''.join(
        f'<div class="cs2"><div class="tll" style="color:{t["sec"]}">{label}</div><div class="csv" style="color:{t["text"]}">{value}<span style="color:{t["mute"]}">{unit}</span></div></div>'
        for label, value, unit in (('Días seguidos', n(d['streak']), ''), ('Menús publicados', n(d['menus']), ''), ('Tu mejor día', d['best'], '')))
    return (f'<div class="glabel" style="color:{t["sec"]}">Tu constancia</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="ct" style="color:{t["text"]}">{nw(d["streak_line"])}</div>'
            f'<div class="cs" style="color:{t["sec"]}">20 semanas, un círculo por día; los días que cierras no rompen la&nbsp;racha</div>'
            f'<div class="heat"><div class="hdays">{days}</div><div class="hgrid" style="width:{weeks * (size + gap) - gap}px;height:{7 * (size + gap) - gap}px">'
            f'<div class="hmon">{months}</div>{"".join(cells)}</div></div>'
            f'<div class="hscale" style="color:{t["mute"]}">Menos{scale}Más<span class="hclosed" style="color:{t["mute"]}">Vacío: no publicaste</span></div>'
            f'<div class="cside" style="border-color:{t["line"]}">{side}</div></div>')


def line(t, d):
    w, h = 308, 112
    week, prev = d['week'], d['week_prev_days']
    top = max(v for v in week + prev if v) * 1.1
    pts = lambda vals: [None if not v else (i * w / (len(vals) - 1), h - v / top * h) for i, v in enumerate(vals)]
    def runs(points):
        out, cur = [], []
        for p in points + [None]:
            if p is None:
                if cur: out.append(cur)
                cur = []
            else:
                cur.append(p)
        return out
    def curve(points):
        out = f'M{points[0][0]:.1f},{points[0][1]:.1f}'
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            cx = (x0 + x1) / 2
            out += f' C{cx:.1f},{y0:.1f} {cx:.1f},{y1:.1f} {x1:.1f},{y1:.1f}'
        return out
    # El día que cierras no corta la línea: pasa de largo de un día abierto al siguiente.
    joined = lambda points: [q for q in points if q is not None]
    path = lambda points: curve(joined(points))
    area = lambda points: (lambda r: f'{curve(r)} L{r[-1][0]:.1f},{h} L{r[0][0]:.1f},{h} Z')(joined(points))
    a, b = pts(week), pts(prev)
    accent = t['accent']
    grad = f'<linearGradient id="g{id(t)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{accent}" stop-opacity="0.22"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></linearGradient>'
    grid = ''.join(f'<line x1="0" x2="{w}" y1="{y}" y2="{y}" stroke="{t["line"]}" stroke-width="1"/>' for y in (0.5, h / 2, h - 0.5))
    lx, ly = a[-1]
    svg = (f'<svg width="{w}" height="{h}" style="overflow:visible;margin-top:16px;display:block"><defs>{grad}</defs>{grid}'
           f'<path d="{path(b)}" fill="none" stroke="{t["mute"]}" stroke-width="1.5" stroke-dasharray="4 4"/>'
           f'<path d="{area(a)}" fill="url(#g{id(t)})"/>'
           f'<path d="{path(a)}" fill="none" stroke="{accent}" stroke-width="2.5" stroke-linecap="round"/>'
           f'<circle cx="{lx}" cy="{ly}" r="4.5" fill="{accent}" stroke="{t["surface"]}" stroke-width="2"/></svg>')
    axis = ''.join(f'<span class="ax" style="left:{i * w / 6 - 22}px;width:44px;color:{t["mute"]}">{"cierras" if not week[i] else lab}</span>' for i, lab in enumerate(['L', 'M', 'M', 'J', 'V', 'S', 'D']))
    return (f'<div class="glabel" style="color:{t["sec"]}">Tu semana</div>'
            f'<div class="group pad" style="background:{t["surface"]};border-color:{t["line"]}">'
            f'<div class="ct" style="color:{t["text"]}">Tu mejor día fue el <b>sábado</b></div>'
            f'<div class="cs" style="color:{t["sec"]}">{n(max(week))} personas; el jueves&nbsp;cierras</div>{svg}'
            f'<div class="axis" style="width:{w}px">{axis}</div>'
            + T.legend(t, [('Esta semana', accent), ('La semana pasada', t['mute'])]) + '</div>')


def hoy(t, d):
    diff = d['views'] - d['usual']
    pct = f'{round(abs(diff) / d["usual"] * 100)}&nbsp;%'
    return (T.head(t, d, 'Hoy') + big2(t, d['views'], d['unit'], 'abrieron tu ficha hoy', pct, f'contra {n(d["usual"])} de un {d["dia"]} normal', diff >= 0)
            + T.stats(t, d) + T.hour_chart(t, d) + T.menu(t, d) + constancia(t, d))


def semana(t, d):
    diff = d['week_total'] - d['week_prev']
    pct = f'{round(abs(diff) / d["week_prev"] * 100)}&nbsp;%'
    return (T.head(t, d, 'Semana') + big2(t, d['week_total'], d['unit'], 'abrieron tu ficha esta semana', pct, f'contra {n(d["week_prev"])} la semana pasada', diff >= 0)
            + T.stats(t, d) + line(t, d) + constancia(t, d))


T.TIPICO['week'] = [42, 58, 71, 0, 90, 104, 86]
T.TIPICO.update(week_total=451, week_prev=401)
T.TIPICO.update(streak=12, menus=74, best='Sáb', streak_line='Llevas 12 días seguidos publicando',
                week_prev_days=[51, 49, 66, 0, 77, 88, 70])
T.LIMITE.update(streak=138, menus=1204, best='Miércoles', streak_line='Llevas 138 días seguidos publicando',
                week_prev_days=[10900, 11800, 13600, 0, 13020, 15400, 13484])
T.LIMITE['week'] = [9870, 11240, 13115, 0, 12002, 14980, 12480]

CSS = T.CSS + """
.cmp2{display:flex;align-items:center;gap:8px;margin-top:6px;padding-left:12px;font-size:15px;line-height:20px;flex-wrap:wrap}
.pill{display:inline-flex;align-items:center;gap:3px;height:24px;padding:0 8px;border-radius:6px;font-size:13px;line-height:18px;font-weight:700}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:24px}
.tl{border-radius:12px;padding:10px 12px}
.tll{font-size:12px;line-height:16px}
.tlv{font-size:21px;line-height:26px;margin-top:4px;white-space:nowrap}
.tld{font-size:12px;line-height:16px}
.heat{display:flex;gap:6px;margin-top:28px}
.hdays{position:relative;width:12px}
.hdays span{position:absolute;font-size:11px;line-height:13px}
.hgrid{position:relative}
.hgrid i{position:absolute;border-radius:50%}
.hmon{position:absolute;top:-18px;left:0}
.hmon span{position:absolute;font-size:11px;line-height:14px}
.hscale{display:flex;align-items:center;gap:4px;margin-top:12px;font-size:12px;line-height:16px}
.hscale i{width:10px;height:10px;border-radius:50%;display:inline-block}
.hclosed{margin-left:auto}
.cside{display:flex;justify-content:space-between;gap:8px;border-top:1px solid;margin-top:12px;padding-top:12px}
.csv{font-size:21px;line-height:26px;margin-top:2px}
.csv span{font-size:13px;line-height:18px}
"""

PHONES = [
    (T.LIGHT, T.TIPICO, hoy, 'Hoy · claro, caso típico', 'La pastilla con el cambio, los tres datos sin recuadro, la hora y tu constancia al bajar.'),
    (T.LIGHT, T.TIPICO, semana, 'Semana · claro, caso típico', 'Al tocar «Semana» los números ruedan al nuevo valor y la gráfica pasa a una línea.'),
    (T.DARK, T.LIMITE, hoy, 'Hoy · oscuro, caso límite', '12,480 personas, 138 días seguidos y el nombre de menú más largo.'),
]


def build():
    cols = ''.join(T.phone(t, fn(t, d), title, note) for t, d, fn, title, note in PHONES)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Hoy del negocio · segunda vuelta</h1>'
            f'<div class="intro">{nw("La A con lo de los otros cuadros: el cambio en pastilla, los datos sueltos y sin recuadro, la constancia de 20 semanas en círculos y la semana en línea. Sin verde: el acento de Patio en lo que sube y gris en lo demás.")}</div>'
            f'<div class="grid">{cols}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = T.HERE / 'tablero2.html'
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
