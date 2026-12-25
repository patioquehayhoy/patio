#!/usr/bin/env python3
"""25 dic 2026: ¿se llena el hueco entre el día y la hora en el horario de la ficha? Parco: «miércoles de pozole o algún
ícono… piensa en los N casos que puede presentar cada negocio… o mejor lo dejamos así como está».
La caja copia app/patio/[id].tsx (schedule*: renglones de 36, 12 a los lados, el día 13/18 en negritas y la hora 13/18 en
gris a la derecha; el lugar del tianguis va debajo del día) y el renglón de datos de arriba (12/16, íconos de 14).
Jev: docs/research/jev-caras-horario-2026-12-25.json (36 comensales y 24 negocios).
Uso: python3 horario-hueco.py [1=alto] [2=alto]
     zsh render.sh <ruta completa>/horario-hueco-1.html ../horario-hueco-2026-12-25.png
     zsh render.sh <ruta completa>/horario-hueco-2.html ../horario-hueco-casos-2026-12-25.png"""
import json
import sys
from pathlib import Path

from comun import ACCENT, DARK, INK, LIGHT, MUTE, SOFT, css, giro, ion, nw

HERE = Path(__file__).parent
ROOT = HERE.parents[2]
HEIGHTS = {1: 3900, 2: 3900}
for arg in sys.argv[1:]:
    k, v = arg.split('=')
    HEIGHTS[int(k)] = int(v)
L, D = LIGHT, DARK
W = 402
K = 448 / W


def tokens(t):
    dark = t is D
    return dict(bg=t['bg'], surface=t['surface'], text=t['text'], sec=t['sec'], mute=t['mute'], line=t['line'],
                accent=t['accent'], dark=dark)


def facts(t, f=1.0):
    """El renglón de datos con el horario abierto: hora ⌃ · pagos ⌄ · Abrió en."""
    c = tokens(t)
    fs, lh = 12 * f, 16 * f
    txt = lambda s: f'<span style="font-size:{fs:.1f}px;line-height:{lh:.1f}px;color:{c["mute"]};white-space:nowrap">{s}</span>'
    return (f'<div class="facts">'
            f'<div class="fc">{ion("time-outline", 14, c["mute"])}{txt("8:00&nbsp;–&nbsp;18:00")}{ion("chevron-up", 12, c["mute"])}</div>'
            f'<div class="fc">{txt("Tarjeta y transferencia")}{ion("chevron-down", 12, c["mute"])}</div>'
            f'<div class="fc">{ion("calendar-outline", 14, c["mute"])}{txt("Abrió en 2012")}</div></div>')


def box(t, rows, f=1.0, mode='A'):
    """La caja del horario. rows: (día, hora, debajo, en el hueco). mode C pone lo del hueco en su columna; D, un ícono."""
    c = tokens(t)
    fs, lh = 13 * f, 18 * f
    day = f'font-size:{fs:.1f}px;line-height:{lh:.1f}px;font-weight:700;color:{c["text"]}'
    gray = f'font-size:{fs:.1f}px;line-height:{lh:.1f}px;font-weight:400;color:{c["sec"]}'
    out = []
    for name, hours, under, gap in rows:
        under = [u for u in (under if isinstance(under, list) else [under]) if u]
        if mode in ('C', 'D'):
            mid = ''
            if gap and mode == 'C':
                mid = nw(gap)
            elif gap and mode == 'D':
                mid = giro('fonditas', 16, c['sec'])
            out.append(f'<tr><td class="td" style="{day}">{name}</td><td class="tm" style="{gray}">{mid}</td>'
                       f'<td class="th" style="{gray}">{hours}</td></tr>')
            continue
        lines = ''.join(f'<div style="{gray}">{nw(u)}</div>' for u in under)
        out.append(f'<div class="sr{" pl" if under else ""}"><div class="sd"><div style="{day}">{name}</div>{lines}</div>'
                   f'<div style="{gray};white-space:nowrap">{hours}</div></div>')
    inner = f'<table class="tt">{"".join(out)}</table>' if mode in ('C', 'D') else ''.join(out)
    return f'<div class="grp" style="background:{c["surface"]};box-shadow:inset 0 0 0 1px {c["line"]}">{inner}</div>'


def ficha(t, inner, with_facts=True, f=1.0):
    """Un pedazo de la ficha a su tamaño (402) y escalado al ancho de la tarjeta."""
    return (f'<div class="fz"><div class="fs{"" if with_facts else " solo"}" style="background:{t["bg"]}">{facts(t, f) if with_facts else ""}{inner}</div></div>')


H = '8:00&nbsp;–&nbsp;17:00'
WEEK = lambda extra=None: [(d, h, (extra or {}).get(d, ('', ''))[0], (extra or {}).get(d, ('', ''))[1]) for d, h in [
    ('Domingo', 'Cerrado'), ('Lunes', H), ('Martes', H), ('Miércoles', H), ('Jueves', H), ('Viernes', '8:00&nbsp;–&nbsp;18:00'),
    ('Sábado', '9:00&nbsp;–&nbsp;15:00')]]
HABIT = {'Jueves': ('Suele haber pozole', 'Pozole'), 'Sábado': ('Suele haber barbacoa', 'Barbacoa')}
LONG = {'Miércoles': ('Suele haber enchiladas suizas con arroz y frijoles', 'Enchiladas suizas con arroz y frijoles'),
        'Jueves': ('Suele haber pozole', 'Pozole'), 'Viernes': ('Suele haber pescado a la veracruzana y caldo de camarón',
                                                                  'Pescado a la veracruzana y caldo de camarón')}
TIANGUIS = [('Domingo', H, ['Tianguis de la Lagunilla', 'Suele haber barbacoa'], ''), ('Lunes', 'No sale', '', ''),
            ('Martes', H, ['Sobre ruedas Del Valle', 'Suele haber pozole'], ''), ('Miércoles', 'No sale', '', ''),
            ('Jueves', H, ['Tianguis de Jardines del Pedregal de San Ángel'], ''), ('Viernes', 'No sale', '', ''),
            ('Sábado', '9:00&nbsp;–&nbsp;15:00', ['Tianguis del Chopo', 'Suele haber pancita'], '')]


def jev():
    r = json.loads((ROOT / 'docs/research/jev-caras-horario-2026-12-25.json').read_text())['resumen']
    c, n = r['COMENSAL']['escalas'], r['NEGOCIO']['escalas']
    return c['horario_hueco'][1], c['horario_dia'][1], n['horario_negocio'][1], n['horario_error'][1]


def card(title, inner, badge='', rec=False):
    return f'<div class="ko{" rec" if rec else ""}"><div class="kh"><b>{nw(title)}</b>{badge}</div>{inner}</div>'


def notes(lines):
    return '<div class="kn">' + ''.join(f'<p>{nw(b)}</p>' for b in lines) + '</div>'


def lab(text):
    return f'<div class="lab">{nw(text)}</div>'


CSS = css() + f"""
.k{{width:480px}}.kt{{font-size:28px;line-height:34px;font-weight:700;color:#292929}}.ks{{font-size:16px;line-height:22px;color:#5a5a55;margin:6px 0 18px}}
.ko{{background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);margin-bottom:14px}}.ko.rec{{box-shadow:inset 0 0 0 2px {ACCENT}}}
.kh{{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}}.kh b{{font-size:21px;line-height:26px;color:{INK}}}
.tg{{font-size:13px;line-height:18px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px;white-space:nowrap}}.tg.on{{background:{ACCENT}}}
.kn{{font-size:16px;line-height:23px;color:{SOFT};margin-top:12px}}.kn b{{color:{INK}}}.kn p{{margin:0 0 8px}}.kn p:last-child{{margin:0}}
.kf{{font-size:17px;line-height:24px;color:{SOFT};margin-top:4px}}.kf b{{color:{INK}}}.kf p{{margin:0 0 10px}}
.lab{{font-size:13px;line-height:18px;font-weight:700;color:{MUTE};margin:16px 0 6px}}.lab:first-child{{margin-top:0}}
.fz{{zoom:{K:.4f};border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.fs{{width:{W}px;padding:0 16px 16px;box-sizing:border-box}}.fs.solo{{padding-top:16px}}
.facts{{display:flex;align-items:center;justify-content:space-between;height:44px;margin-bottom:4px}}.fc{{display:flex;align-items:center;gap:4px}}
.grp{{border-radius:18px;padding:4px 0}}
.sr{{min-height:36px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;box-sizing:border-box}}.sr.pl{{padding-top:6px;padding-bottom:6px}}
.sd{{flex:1;min-width:0;padding-right:12px}}
.tt{{width:100%;border-collapse:collapse}}.tt td{{height:36px;vertical-align:middle;padding:0}}
.tt .td{{white-space:nowrap;padding:0 12px;width:1%}}.tt .tm{{padding-right:12px}}.tt .th{{white-space:nowrap;text-align:right;padding-right:12px;width:1%}}
.tb{{width:100%;border-collapse:collapse;font-size:16px;line-height:22px;color:{SOFT}}}.tb td{{padding:7px 0;vertical-align:top}}
.tb td:last-child{{text-align:right;white-space:nowrap;color:{INK};font-weight:700;padding-left:12px}}
"""


def main():
    hueco, sirve, quieren, error = jev()
    tag = lambda s, on=False: f'<span class="tg{" on" if on else ""}">{s}</span>'
    a = card('A · Así como está', ficha(L, box(L, WEEK())) + notes([
        'El día a la izquierda y su hora a la derecha, como toda caja de Patio y Ajustes de iOS. El aire es de la caja.']),
        tag('Para el lanzamiento', True), rec=True)
    b = card('B · Lo que suele haber, debajo del día', ficha(L, box(L, WEEK(HABIT))) + notes([
        'Con la forma del tianguis, que ya pone su lugar debajo del día. Sale solo de los menús publicados: lo que sirvió ese '
        'día 3 de las últimas 4 semanas y los otros días no. El negocio no escribe nada.']), tag('Después'))
    c = card('C · En el hueco, en su columna', ficha(L, box(L, WEEK(HABIT), mode='C'))
             + lab('Lo más largo y letra grande: ya no cabe junto a la hora')
             + ficha(L, box(L, WEEK(LONG), f=1.3, mode='C'), with_facts=False) + notes([
                 'Tal cual lo dijiste. «Pozole» pegado a «8:00 – 17:00» se lee como si hubiera pozole de 8 a 5, y con letra '
                 'grande o un platillo largo se aprieta contra la hora.']))
    d = card('D · Un ícono en el hueco', ficha(L, box(L, WEEK(HABIT), mode='D')) + notes([
        'Patio no tiene un dibujo por platillo. La olla del giro en dos días te pone a pensar qué quiere decir.']))
    cases = card('B · Lo que suele haber, negocio por negocio', (
        lab('Menú que cambia sin costumbre, carta fija (tacos, café, restaurante) o negocio nuevo: no hay qué decir y queda como A')
        + ficha(L, box(L, WEEK()), with_facts=False)
        + notes(['El día del lanzamiento todos están así: nadie tiene cuatro semanas de menús.'])
        + lab('Tianguis o sobre ruedas: ya lleva dónde se pone; con lo que suele haber, tres renglones')
        + ficha(L, box(L, TIANGUIS), with_facts=False)
        + lab('Lo más largo: baja a su renglón, nunca se corta')
        + ficha(L, box(L, WEEK(LONG)), with_facts=False)
        + lab('Oscuro y letra grande')
        + ficha(D, box(D, WEEK(HABIT), f=1.3), with_facts=False, f=1.3)
        + lab('El error: hoy es jueves y no hubo pozole')
        + notes(['El menú de hoy, arriba, no trae pozole y la caja dice «Suele haber pozole». Alguien llega por él: es el '
                 'mismo riesgo de «publicar igual que ayer» y rompe «¿Qué hay hoy?».'])))
    data = card('Jev · 36 comensales y 24 negocios', f'<table class="tb">'
                f'<tr><td>{nw("A los comensales les molesta el hueco")}</td><td>{hueco:.1f} de 4</td></tr>'
                f'<tr><td>{nw("A los comensales les serviría lo que suele haber")}</td><td>{sirve:.1f} de 4</td></tr>'
                f'<tr><td>{nw("Los negocios lo querrían, sin escribir nada")}</td><td>{quieren:.1f} de 4</td></tr>'
                f'<tr><td>{nw("A los negocios les preocupa el error")}</td><td>{error:.1f} de 4</td></tr></table>')
    foot = (f'<p><b>Mi recomendación: A.</b> {nw("El hueco casi no molesta y, al lanzar, B no tendría nada que decir en ningún negocio.")}</p>'
            f'<p><b>Después:</b> {nw("B, cuando los negocios lleven semanas publicando, solo con «Suele haber» y nunca en tianguis.")}</p>')
    pages = {1: ('El hueco del horario: ¿lo llenamos?', 'La caja del horario de la ficha, como está y con tres formas de llenarlo.',
                 a + b + c + d + data + f'<div class="kf">{foot}</div>'),
             2: ('El hueco del horario: los casos de B', 'Cada tipo de negocio, lo más largo, oscuro y letra grande.', cases)}
    for n, (title, sub, body) in pages.items():
        html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="480x{HEIGHTS[n]}">'
                f'<div class="wrap"><div class="k"><div class="kt">{nw(title)}</div><div class="ks">{nw(sub)}</div>'
                f'{body.replace(" %", chr(160) + "%")}</div></div></body></html>')
        (HERE / f'horario-hueco-{n}.html').write_text(html)


if __name__ == '__main__':
    main()
