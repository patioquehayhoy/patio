#!/usr/bin/env python3
"""Still del 24 dic 2026, segunda vuelta de la voz. Parco: «un poquito más de coloquialismo o diversión… no tan estricto,
formal, corporativo», «¿qué podría hacer que no nos encapsule?» (el subtítulo), «decía tus fonditas» (la bienvenida) y
«pregunta y audita a Jev si debe ir la P» (el cartel). Jev: docs/research/jev-voz-2-2026-12-24.json y
jev-primer-contacto-2026-12-24.json (36 comensales y 24 negocios). Las frases son borrador para medir el nivel.
Uso: python3 voz2.py && zsh render.sh <ruta completa>/voz2.html ../voz-2-2026-12-24.png"""
from pathlib import Path

from comun import ACCENT, APPICON, BONE, HERO, INK, MUTE, SOFT, homebar, nw, phone, statusbar
from redes import CSS as RCSS, art, print_poster

PHOTO = HERO / 'botanica-5.jpg'


def tag(text, on=False):
    return f'<span class="tg{" on" if on else ""}">{nw(text)}</span>'


def stats(rows):
    return '<div class="sx">' + ''.join(f'<div class="sr"><span>{nw(k)}</span><b>{v}</b></div>' for k, v in rows) + '</div>'


# ── 1. Cuánta chispa ─────────────────────────────────────────────────────────────────────────────────────
def level(letter, name, lines, rows, badge=''):
    body = ''.join(f'<div class="ln"><span class="lk">{k}</span>«{nw(t)}»</div>' for k, t in lines)
    return (f'<div class="blk"><div class="lh"><span class="bt">{letter} · {name}</span>{badge}</div>{body}{stats(rows)}</div>')


LEVELS = ''.join([
    level('A', 'Como hoy', [('Bienvenida', 'Checa qué guisaron hoy, cuánto cuesta y a qué hora cierran.'),
                            ('Sin resultados', 'Uy, por aquí no hay chilaquiles.'),
                            ('Post', 'Fonda Lupita, Narvarte. Comida corrida de $95 con agua del día.')],
          [('Ganas de usarla', '30 %'), ('Los negocios la quieren así', '34 %'), ('Le creen el menú y el precio', '70 %'),
           ('Forzada, de 0 a 4', '1.6'), ('Fría o de empresa, de 0 a 4', '1.1')], tag('Para el dato')),
    level('B', 'Con chispa', [('Bienvenida', 'Checa qué guisaron hoy y a qué hora cierran, antes de que se acabe.'),
                              ('Sin resultados', 'Uy, por aquí no hay chilaquiles. ¿Le das chance a otro antojo?'),
                              ('Post', 'Fonda Lupita, Narvarte: comida corrida de $95, agua del día y sazón de la buena.')],
          [('Ganas de usarla', '47 %'), ('Los negocios la quieren así', '49 %'), ('Le creen el menú y el precio', '25 %'),
           ('Forzada, de 0 a 4', '1.7'), ('Fría o de empresa, de 0 a 4', '0.9')], tag('Para invitar', True)),
    level('C', 'Suelto', [('Bienvenida', '¿Hambre? Checa qué guisaron hoy y lánzate antes de que vuele.'),
                          ('Sin resultados', 'Cero chilaquiles por aquí… ¿y si te avientas otro antojo?'),
                          ('Post', 'La corrida de $95 en Fonda Lupita es ley. Agua del día incluida, obvio.')],
          [('Ganas de usarla', '23 %'), ('Los negocios la quieren así', '17 %'), ('Le creen el menú y el precio', '4 %'),
           ('Forzada, de 0 a 4', '2.0'), ('Fría o de empresa, de 0 a 4', '0.8')]),
])
LEVEL_FOOT = (f'<div class="foot"><b>Chispa para invitar; el dato, derecho.</b> {nw("B da más ganas y es la que quieren los negocios, casi sin sonar más forzada que hoy; el menú y el precio se le creen a A. Con chispa: la bienvenida, las redes, los vacíos y los avisos. Tal cual: platillos, precios y horarios. Reabre tu «sin caer en lo vulgar o coloquial» del 5 dic: lo coloquial entra, lo vulgar no.")}</div>'
              f'<div class="foot" style="margin-top:4px"><b>Uber</b> {nw("jugó con momentos para que se corriera la voz (helados a domicilio en 2012, gatitos en 2014); según la prensa de marketing, lo que lo hizo crecer fueron los viajes gratis.")}</div>')


# ── 2. La bienvenida: la primera pantalla, como en la app (app/onboarding.tsx) ─────────────────────────
def welcome(title, body):
    return (f'<div class="screen" style="background:#0B0B0C">{statusbar("#fff")}'
            f'<div class="wt">{nw(title)}</div>'
            f'<div class="wf" style="background:#161618 url(\'file://{PHOTO}\') center/cover no-repeat"><div class="wg"></div></div>'
            f'<div class="wb">{body}</div><div class="wd"><i class="on"></i><i></i><i></i></div>'
            f'<div class="wbtn">Siguiente</div><div class="wom">Omitir</div>{homebar("#fff")}</div>')


BODY = 'Checa <b>qué guisaron hoy</b>, <b>cuánto cuesta</b> y <b>a qué hora&nbsp;cierran</b>.'
BODY_D = '<b>Fondas, taquerías y cafés</b> de tu colonia: checa <b>cuánto cuesta</b> y <b>a qué hora&nbsp;cierran</b>.'
WELCOME = [('A · hoy', 'La fondita de la esquina, en tu cel', BODY, '14 %', ''),
           ('B', 'Tu colonia, con todo y menú', BODY, '26 %', ''),
           ('C', 'Lo de hoy, a la vuelta', BODY, '22 %', ''),
           ('D', 'Lo que guisaron hoy, en tu cel', BODY_D, '38 %', tag('Recomendada', True))]
WELCOME_ROW = ''.join(f'<div class="wcol">{phone(welcome(t, b), 0.46)}<div class="v"><b>{k}</b><span class="vp">{v}</span>{g}</div></div>'
                      for k, t, b, v, g in WELCOME)
WELCOME_NOTE = (f'<div class="wn">{nw("Hoy dice «La fondita de la esquina, en tu cel», la muestra del 5 dic: es la que menos gana. Ninguna encierra más que otra: 2.6 a 2.7 de 4 en «encuentras de todo».")}'
                f'<br><br>{nw("Con D cambia la segunda línea, para no repetir «guisaron hoy» y nombrar más giros.")}'
                f'<br><br>{nw("Lo demás de la bienvenida (seguir, listas, permisos y cuenta) va con el nivel de chispa que elijas.")}</div>')


# ── 3. La firma del cartel ───────────────────────────────────────────────────────────────────────────────
SIGNS = [('A', 'P sola', 'p', [('Saben qué buscar', '2 %'), ('Luego reconocen la P sola', '50 %'), ('Negocios', '3 %')], ''),
         ('B', 'Patio (hoy)', 'patio', [('Saben qué buscar', '62 %'), ('Luego reconocen la P sola', '6 %'), ('Negocios', '59 %')], ''),
         ('C', 'P con Patio', 'pp', [('Saben qué buscar', '36 %'), ('Luego reconocen la P sola', '45 %'), ('Negocios', '38 %')],
          tag('Recomendada', True))]
SIGN_ROW = ''.join(f'<div class="scol">{art(print_poster(kind), 306, 396, 228)}<div class="lh" style="margin-top:10px"><span class="bt">{k} · {n}</span>{g}</div>{stats(rows)}</div>'
                   for k, n, kind, rows, g in SIGNS)
SIGN = (f'<div class="blk" style="flex:none;width:748px"><div class="bt">La firma del cartel</div>'
        f'<div class="bs">{nw("Jev sin conocer Patio: es el primer contacto. «Luego»: después de un mes de verlo, la P sola en Instagram.")}</div>'
        f'<div class="srow">{SIGN_ROW}</div>'
        f'<div class="foot">{nw("Al salir nadie conoce la P: sola no dice qué buscar. Patio solo lo dice mejor, pero casi nadie aprende la P; juntos hacen las dos cosas. Mastercard quitó su nombre cuando más del 80 % reconocía sus círculos (2019) y Starbucks, a sus 40 años (2011). Con C, la P va con Patio en el cartel y en los cierres hasta que la P sola se reconozca.")}</div></div>')


# ── 4. El subtítulo ──────────────────────────────────────────────────────────────────────────────────────
def store_row(sub):
    return (f'<div class="st"><div class="sti" style="background-image:url(\'file://{APPICON}\')"></div>'
            f'<div style="flex:1;min-width:0"><div class="stn">Patio</div><div class="sts">{sub}</div></div><div class="stb">Obtener</div></div>')


SUBS = [('A', 'Menús del día cerca de ti', '42 %', '50 %', '3.0', '2.1', tag('Recomendada', True)),
        ('B', 'Lo de hoy, cerca de ti', '14 %', '13 %', '1.7', '2.1', ''),
        ('C', 'Elige dónde comer hoy', '26 %', '16 %', '2.9', '2.0', ''),
        ('D', 'Comida de hoy, cerca de ti', '18 %', '21 %', '2.7', '2.1', '')]
SUBTITLE = (f'<div class="blk"><div class="bt">El subtítulo: el primer anclaje</div>'
            f'<div class="bs">{nw("Comensales y negocios que eligen cada una; qué tan clara (0 a 4) y qué tanto esperan encontrar de todo (0 a 4).")}</div>'
            + ''.join(store_row(t) + f'<div class="v"><b>{k}</b><span class="vp">{a}</span><span class="vx">negocios {b} · clara {c} · de todo {d}</span>{g}</div>'
                      for k, t, a, b, c, d, g in SUBS)
            + f'<div class="foot" style="margin-top:4px">{nw("Ninguna se lee más amplia: el anclaje lo dan el nombre y lo que se ve al abrir. Los demás giros van en las palabras clave (100 caracteres: fonda, comida corrida, tacos, café…) y Apple deja cambiar el subtítulo con cada versión.")}</div></div>')

CSS = RCSS + f"""
.wrap{{padding:28px 32px}}.sect{{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:28px 0 12px}}
.rowx{{display:flex;gap:16px;align-items:stretch}}
.blk{{flex:1;background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}
.bt{{font-size:17px;line-height:22px;font-weight:700;color:{INK}}}.bs{{font-size:13px;line-height:18px;color:{SOFT};margin:4px 0 12px}}
.lh{{display:flex;align-items:center;gap:8px;margin-bottom:10px}}
.ln{{font-size:17px;line-height:24px;color:{INK};margin-bottom:10px}}.lk{{display:block;font-size:12px;line-height:16px;font-weight:700;color:{MUTE}}}
.sx{{border-top:1px solid rgba(0,0,0,.08);margin-top:12px;padding-top:8px}}
.sr{{display:flex;justify-content:space-between;gap:12px;font-size:13px;line-height:18px;color:{SOFT};padding:2px 0}}.sr b{{color:{INK}}}
.tg{{font-size:12px;line-height:16px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px;white-space:nowrap}}.tg.on{{background:{ACCENT}}}
.foot{{font-size:14px;line-height:20px;color:{SOFT};margin-top:12px}}.foot b{{color:{INK}}}
.v{{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;line-height:18px;color:{SOFT};margin:6px 0 12px}}.v b{{color:{INK}}}
.vp{{font-weight:700;color:{INK}}}.vx{{color:{MUTE}}}
.wcol{{width:207px}}.wcol .v{{margin-top:10px}}.wn{{flex:1;font-size:14px;line-height:20px;color:{SOFT};padding-top:8px}}
.wt{{position:absolute;left:28px;right:28px;top:90px;font-family:Monument;font-size:26px;line-height:32px;color:#fff;text-align:center}}
.wf{{position:absolute;left:28px;right:28px;top:178px;height:461px;border-radius:26px;overflow:hidden}}
.wg{{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,0) 45%,rgba(0,0,0,.55))}}
.wb{{position:absolute;left:28px;right:28px;top:663px;font-size:15px;line-height:20px;color:rgba(255,255,255,.72);text-align:center}}.wb b{{font-weight:700;color:#fff}}
.wd{{position:absolute;left:0;right:0;top:711px;display:flex;justify-content:center;gap:8px}}.wd i{{width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.28)}}.wd i.on{{background:#fff}}
.wbtn{{position:absolute;left:28px;right:28px;top:734px;height:50px;border-radius:12.5px;background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);
  display:flex;align-items:center;justify-content:center;color:#fff;font-size:17px;font-weight:700}}
.wom{{position:absolute;left:0;right:0;top:796px;text-align:center;color:rgba(255,255,255,.72);font-size:15px;line-height:20px}}
.srow{{display:flex;gap:16px}}.scol{{width:228px}}.scol .artbox{{box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.st{{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:{BONE}}}
.sti{{width:48px;height:48px;border-radius:11px;background-size:cover;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);flex:none}}
.stn{{font-size:16px;line-height:21px;font-weight:700;color:{INK}}}.sts{{font-size:13px;line-height:18px;color:#8E8E93;white-space:nowrap}}
.stb{{background:rgba(0,122,255,.12);color:#007AFF;font-size:15px;font-weight:700;border-radius:15px;padding:5px 16px}}"""

html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="1304x1784"><div class="wrap">'
        f'<div class="title">La voz, con un poquito más de chispa</div>'
        f'<div class="sub">{nw("Jev, 24 dic: 36 comensales y 24 negocios. Las frases son borrador para medir cuánta chispa; las de marca las escribes tú.")}</div>'
        f'<div class="sect" style="margin-top:0">¿Cuánta chispa?</div><div class="rowx">{LEVELS}</div>{LEVEL_FOOT}'
        f'<div class="sect">La bienvenida: su primera pantalla</div><div class="blk"><div class="rowx" style="gap:16px">{WELCOME_ROW}{WELCOME_NOTE}</div></div>'
        f'<div class="sect">El cartel y la tienda</div><div class="rowx">{SIGN}{SUBTITLE}</div>'
        f'</div></body></html>')
out = Path(__file__).with_name('voz2.html')
out.write_text(html)
print(out)
