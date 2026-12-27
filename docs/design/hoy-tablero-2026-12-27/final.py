"""Hoy y «Qué tan lleno», copia fiel de @divan_raj y completa (Parco, 27 dic 2026: «regresar a
la segunda vuelta tal cual y terminarla al 100 %»). Arriba, Hoy del negocio en Hoy y en Semana, en
claro y oscuro; abajo, «Qué tan lleno» de la ficha: hoy, otro día y al presionar."""
import re
import subprocess

import tablero as T
import tablero2 as T2
import vuelta3 as V
from tablero import ic, nw


def hoy(t, d):
    diff = d['views'] - d['usual']
    pct = f'{round(abs(diff) / d["usual"] * 100)}&nbsp;%'
    return (T.head(t, d, 'Hoy') + T2.big2(t, d['views'], d['unit'], 'abrieron tu ficha hoy', pct, f'contra {T.n(d["usual"])} de un {d["dia"]} normal', diff >= 0)
            + T.stats(t, d) + T.menu(t, d) + V.hour_card(t) + V.liked(t) + T2.constancia(t, d))


def semana(t, d):
    diff = d['week_total'] - d['week_prev']
    pct = f'{round(abs(diff) / d["week_prev"] * 100)}&nbsp;%'
    return (T.head(t, d, 'Semana') + T2.big2(t, d['week_total'], d['unit'], 'abrieron tu ficha esta semana', pct, f'contra {T.n(d["week_prev"])} la semana pasada', diff >= 0)
            + T.stats(t, d) + T2.line(t, d) + V.liked(t) + T2.constancia(t, d))


def busy_other(t):
    """Otro día: «‹ Vie ›», el titular con el día y sin «ahora»."""
    html = V.busy(t)
    html = html.replace('<span>Hoy</span>', '<span>Vie</span>').replace('Suele estar lleno hasta las <b>15:00</b>', 'Los viernes, con lugar antes de las&nbsp;<b>13:00</b>')
    html = html.replace(f'background:{t["text"]}"></div>', f'background:{V.tint(t, 1)}"></div>')
    return html.replace(f'<span><i style="background:{t["text"]}"></i>Ahora</span>', '')


def busy_pressed(t):
    html = V.busy(t)
    tip = (f'<div class="rule" style="left:{4 * 308 / 15 + 10}px;background:{t["mute"]}"></div>'
           f'<div class="tip" style="left:{4 * 308 / 15 + 10}px;background:{t["text"]};color:{t["bg"]}">13:00 · suele estar <b>lleno</b></div>')
    return html.replace('<div class="closed"', tip + '<div class="closed"', 1)


T.TIPICO['week'] = [42, 58, 71, 0, 90, 104, 86]
T.TIPICO.update(week_total=451, week_prev=401)
PHONES = [
    (T.LIGHT, T.TIPICO, hoy, 'Hoy · claro', 'El número, la pastilla, los datos sueltos, tu menú, la hora en barritas, lo que más gustó y tu constancia.'),
    (T.LIGHT, T.TIPICO, semana, 'Semana · claro', 'Al tocar «Semana» el número rueda y la hora pasa a la línea de la semana contra la pasada.'),
    (T.DARK, T.TIPICO, hoy, 'Hoy · oscuro', 'Lo mismo en oscuro.'),
]
CARDS = [
    (T.DARK, 'Qué tan lleno · hoy', 'Las flechas en «Hoy»; ahora en blanco; cerrado en puntitos.', V.busy),
    (T.DARK, 'Qué tan lleno · otro día', 'Las flechas en «Vie» y el titular con el día; sin «ahora».', busy_other),
    (T.LIGHT, 'Qué tan lleno · al presionar', 'La etiqueta flota sobre la hora; el titular no se mueve.', busy_pressed),
]

CSS = T2.CSS + """
.tb{position:absolute;bottom:0;border-radius:2px 2px 0 0}
.rule{position:absolute;top:0;bottom:0;width:1px}
.tip{position:absolute;top:-6px;transform:translateX(-50%);white-space:nowrap;font-size:13px;line-height:18px;padding:4px 8px;border-radius:6px}
.closed{position:absolute;bottom:10px;font-size:12px;line-height:16px;padding-left:4px}
.chead{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.step{display:flex;align-items:center;gap:8px;height:36px;padding:0 8px;border-radius:9px;font-size:15px;line-height:20px;flex:none}
.prop{display:flex;gap:2px;height:8px;border-radius:4px;overflow:hidden;margin-top:16px}
.prs{margin-top:8px}
.pr{display:flex;align-items:baseline;gap:8px;padding:6px 0;font-size:15px;line-height:20px}
.pr i{width:8px;height:8px;border-radius:2px;display:inline-block;flex:none}
.prn{flex:1}
.prv span{margin-left:6px}
.leg span{gap:4px}
.card{width:390px;padding:4px 16px 24px;border-radius:24px;box-shadow:0 0 0 1px rgba(0,0,0,0.08)}
.cardcap{margin-bottom:8px;font-size:15px;line-height:20px;color:#4A4A47;display:flex;flex-direction:column;gap:4px}
.cardcap b{font-size:17px;line-height:22px;color:#111214}
h2{font-size:26px;line-height:32px;color:#111214;margin-top:56px}
"""

OUT = T.ROOT / 'docs/design/hoy-final-divan-2026-12-27.png'


def build():
    phones = ''.join(T.phone(t, fn(t, d), title, note) for t, d, fn, title, note in PHONES)
    cards = ''.join(f'<div><div class="cardcap"><b>{title}</b><span>{nw(note)}</span></div><div class="card" style="background:{t["bg"]}">{fn(t)}</div></div>'
                    for t, title, note, fn in CARDS)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Hoy y Qué tan lleno · como Divan, completo</h1>'
            f'<div class="intro">{nw("La segunda vuelta tal cual, terminada: barritas en tonos, la semana en línea, lo que más gustó y la constancia. La línea pide un build nuevo; lo demás se ve al recargar.")}</div>'
            f'<div class="grid">{phones}</div><h2>Qué tan lleno · en la ficha</h2><div class="grid">{cards}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = T.HERE / 'final.html'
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
