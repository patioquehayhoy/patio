#!/usr/bin/env python3
"""Las cinco preguntas del 24 dic 2026, una imagen por pregunta para verlas en el celular (Parco: «muéstramelas en foto
imagen para decidir, estoy en cel»). A lo alto y con letra grande. Jev: docs/research/jev-voz-2-2026-12-24.json y
jev-primer-contacto-2026-12-24.json (36 comensales y 24 negocios).
Uso: python3 decidir.py [n=alto …] && zsh render.sh <ruta completa>/decidir-n.html ../decidir-2026-12-24/n.png"""
import sys
from pathlib import Path

import numero
import voz2
from comun import ACCENT, APPICON, BONE, INK, LOGO_K, MUTE, SOFT, nw, phone
from redes import art, print_poster

HERE = Path(__file__).parent
HEIGHTS = {n: 2600 for n in range(1, 6)}
for arg in sys.argv[1:]:
    k, v = arg.split('=')
    HEIGHTS[int(k)] = int(v)

CARD = f"""
.wrap{{padding:28px 32px}}.k{{width:480px}}
.kt{{font-size:28px;line-height:34px;font-weight:700;color:#292929}}.ks{{font-size:16px;line-height:22px;color:#5a5a55;margin:6px 0 18px}}
.ko{{background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);margin-bottom:14px}}
.ko.rec{{box-shadow:inset 0 0 0 2px {ACCENT}}}
.kh{{display:flex;align-items:center;gap:10px;margin-bottom:10px}}.kh b{{font-size:21px;line-height:26px;color:{INK}}}
.kl{{font-size:18px;line-height:25px;color:{INK};margin-bottom:10px}}
.kl i{{display:block;font-style:normal;font-size:13px;line-height:18px;font-weight:700;color:{MUTE}}}
.kn{{font-size:16px;line-height:23px;color:{SOFT};border-top:1px solid rgba(0,0,0,.08);padding-top:10px;margin-top:4px}}.kn b{{color:{INK}}}
.kf{{font-size:17px;line-height:24px;color:{SOFT};margin-top:4px}}.kf b{{color:{INK}}}
.tg{{font-size:13px;line-height:18px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px;white-space:nowrap}}.tg.on{{background:{ACCENT}}}
.kg{{display:flex;flex-wrap:wrap;gap:18px 30px;margin-bottom:12px}}.kw{{width:225px}}
.sgr{{display:flex;gap:14px;align-items:flex-start}}
.sg{{display:flex;align-items:center;gap:14px;height:84px;padding:0 18px;background:{BONE};border-radius:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);margin-bottom:10px}}
.sgi{{width:52px;height:52px;border-radius:11.6px;background-size:cover;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18);flex:none}}.sgw{{height:30px}}"""
JEV = 'Jev: 36&nbsp;comensales y 24&nbsp;negocios, 24&nbsp;dic.'


def tag(text, on=False):
    return f'<span class="tg{" on" if on else ""}">{nw(text)}</span>'


def head(text, badge=''):
    return f'<div class="kh"><b>{text}</b>{badge}</div>'


def box(inner, rec=False):
    return f'<div class="ko{" rec" if rec else ""}">{inner}</div>'


def page(n, title, sub, body, css, foot=''):
    body = (body + (f'<div class="kf">{foot}</div>' if foot else '')).replace(' %', '\u00a0%')
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}{CARD}</style></head><body data-size="480x{HEIGHTS[n]}">'
            f'<div class="wrap"><div class="k"><div class="kt">{nw(title)}</div><div class="ks">{nw(sub)}</div>{body}</div></div></body></html>')


# 1 · La voz
def voice(letter, name, lines, nums, badge='', rec=False):
    body = ''.join(f'<div class="kl"><i>{k}</i>«{nw(t)}»</div>' for k, t in lines)
    return box(head(f'{letter} · {name}', badge) + body + f'<div class="kn">{nums}</div>', rec)


C1 = (voice('A', 'Como hoy', [('Bienvenida', 'Checa qué guisaron hoy, cuánto cuesta y a qué hora cierran.'),
                               ('Sin resultados', 'Uy, por aquí no hay chilaquiles.'),
                               ('Post', 'Fonda Lupita, Narvarte. Comida corrida de $95 con agua del día.')],
            'Ganas <b>30 %</b> · negocios <b>34 %</b> · le creen el menú y el precio <b>70 %</b> · forzada <b>1.6</b>&nbsp;de&nbsp;4',
            tag('Para el dato'))
      + voice('B', 'Con chispa', [('Bienvenida', 'Checa qué guisaron hoy y a qué hora cierran, antes de que se acabe.'),
                                  ('Sin resultados', 'Uy, por aquí no hay chilaquiles. ¿Le das chance a otro antojo?'),
                                  ('Post', 'Fonda Lupita, Narvarte: comida corrida de $95, agua del día y sazón de la buena.')],
              'Ganas <b>47 %</b> · negocios <b>49 %</b> · le creen <b>25 %</b> · forzada <b>1.7</b>&nbsp;de&nbsp;4',
              tag('Para invitar', True), True)
      + voice('C', 'Suelto', [('Bienvenida', '¿Hambre? Checa qué guisaron hoy y lánzate antes de que vuele.'),
                              ('Sin resultados', 'Cero chilaquiles por aquí… ¿y si te avientas otro antojo?'),
                              ('Post', 'La corrida de $95 en Fonda Lupita es ley. Agua del día incluida, obvio.')],
              'Ganas <b>23 %</b> · negocios <b>17 %</b> · le creen <b>4 %</b> · forzada <b>2.0</b>&nbsp;de&nbsp;4'))
F1 = ('<b>Recomiendo B para invitar</b> (bienvenida, redes, vacíos y avisos) <b>y A para el dato</b> (menú, precio y '
      'horario): ahí está la&nbsp;confianza.')


# 2 · El subtítulo
def store(letter, sub, nums, badge='', rec=False):
    return box(head(letter, badge) + voz2.store_row(sub) + f'<div class="kn" style="border:0">{nums}</div>', rec)


C2 = (store('A', 'Menús del día cerca de ti', 'Comensales <b>42 %</b> · negocios <b>50 %</b> · clara <b>3.0</b>&nbsp;de&nbsp;4',
            tag('Recomendada', True), True)
      + store('B', 'Lo de hoy, cerca de ti', 'Comensales <b>14 %</b> · negocios <b>13 %</b> · clara <b>1.7</b>&nbsp;de&nbsp;4')
      + store('C', 'Elige dónde comer hoy', 'Comensales <b>26 %</b> · negocios <b>16 %</b> · clara <b>2.9</b>&nbsp;de&nbsp;4 · tu idea de&nbsp;«elegir»')
      + store('D', 'Comida de hoy, cerca de ti', 'Comensales <b>18 %</b> · negocios <b>21 %</b> · clara <b>2.7</b>&nbsp;de&nbsp;4'))
F2 = ('Ninguna se lee más amplia: 2.0 a 2.1 de 4 en «esperas encontrar de todo». <b>Los demás giros van en las palabras '
      'clave</b> (100&nbsp;caracteres) y el subtítulo se cambia con cada&nbsp;versión.')


# 3 · La bienvenida
def wphone(letter, title, body, pct, badge=''):
    return (f'<div class="kw">{phone(voz2.welcome(title, body), 0.5)}<div class="kh" style="margin:10px 0 4px"><b>{letter} · {pct}</b>{badge}</div>'
            f'<div class="kl" style="font-size:16px;line-height:22px">«{nw(title)}»</div></div>')


C3 = ('<div class="kg">'
      + wphone('A · hoy', 'La fondita de la esquina, en tu cel', voz2.BODY, '14 %')
      + wphone('B', 'Tu colonia, con todo y menú', voz2.BODY, '26 %')
      + wphone('C', 'Lo de hoy, a la vuelta', voz2.BODY, '22 %')
      + wphone('D', 'Lo que guisaron hoy, en tu cel', voz2.BODY_D, '38 %', tag('Recomendada', True)) + '</div>')
F3 = ('Hoy dice A, la muestra del 5 dic. <b>Con D cambia la segunda línea</b>, para no repetir «guisaron hoy» y nombrar '
      'más&nbsp;giros.')


# 4 · La firma del cartel
def sign_big(kind):
    icon = f'<span class="sgi" style="background-image:url(\'file://{APPICON}\')"></span>'
    word = f'<img class="sgw" src="file://{LOGO_K}">'
    return f'<div class="sg">{icon if kind == "p" else word if kind == "patio" else icon + word}</div>'


def sign(letter, name, kind, nums, badge='', rec=False):
    return box(head(f'{letter} · {name}', badge) + f'<div class="sgr">{art(print_poster(kind), 306, 396, 150)}'
               f'<div style="flex:1;min-width:0">{sign_big(kind)}<div class="kn" style="border:0;padding-top:0">{nums}</div></div></div>', rec)


C4 = (sign('A', 'P sola', 'p', 'Saben qué buscar <b>2 %</b><br>Luego reconocen la P sola <b>50 %</b><br>Negocios <b>3 %</b>')
      + sign('B', 'Patio (hoy)', 'patio', 'Saben qué buscar <b>62 %</b><br>Luego reconocen la P sola <b>6 %</b><br>Negocios <b>59 %</b>')
      + sign('C', 'P con Patio', 'pp', 'Saben qué buscar <b>36 %</b><br>Luego reconocen la P sola <b>45 %</b><br>Negocios <b>38 %</b>',
             tag('Recomendada', True), True))
F4 = ('Con la P sola nadie sabe qué buscar; con Patio sí, pero casi nadie aprende la P. <b>Juntos hacen las dos cosas</b>: así lo '
      'hicieron Mastercard, que soltó su nombre cuando más del 80 % ya reconocía sus círculos, y Starbucks, a sus 40&nbsp;años. '
      'Va igual en los&nbsp;cierres.')


# 5 · El número del carrusel
def num_opt(kind, letter, name):
    slides = ''.join(f'<div>{art(numero.slide(kind, *c), 360, 480, 216)}</div>' for c in (numero.CASES[1], numero.CASES[2]))
    return box(head(f'{letter} · {name}') + f'<div style="display:flex;gap:16px">{slides}</div>')


C5 = num_opt('a', 'A', 'Grande, como está') + num_opt('b', 'B', 'Capitular')
F5 = 'Lo demás no cambia. Van los dos casos difíciles: un nombre largo y un número de dos&nbsp;cifras.'

CSS14 = voz2.CSS
PAGES = [
    (1, '1 · ¿Cuánta chispa en la voz?', f'Las mismas tres frases en tres niveles. {JEV}', C1, CSS14, F1),
    (2, '2 · ¿Qué subtítulo en la tienda?', f'Va debajo de «Patio» en la App Store. Nadie conocía Patio. {JEV}', C2, CSS14, F2),
    (3, '3 · ¿Qué título en la bienvenida?', f'La primera pantalla al abrir Patio. {JEV}', C3, CSS14, F3),
    (4, '4 · ¿Cómo firma el cartel?', f'Nadie conoce la P todavía. «Luego» es un mes después, al ver la P sola en Instagram. {JEV}',
     C4, CSS14, F4),
    (5, '5 · ¿El número grande o capitular?', 'El carrusel «Cada lugar». Sin Jev: es de gusto.', C5, numero.CSS, F5),
]
for n, title, sub, body, css, foot in PAGES:
    (HERE / f'decidir-{n}.html').write_text(page(n, title, sub, body, css, foot))
print('ok')
