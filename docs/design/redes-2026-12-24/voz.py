#!/usr/bin/env python3
"""Still del 24 dic 2026: la voz de Patio y los textos que faltan. Parco: «me ayudas a crear un voice para ello».
La voz sale de sus palabras y de lo ya aprobado (nada nuevo de Claude): «aspiracional pero genuino, sin ser pretencioso»
(5 dic), «De barrio» con mesura (5 dic), «lo cotidiano elevado» (PRD), «compartir fotos» en vez de «almacenar» (2 dic) y
«afirma» (7 jul). Las opciones son borrador para que él elija o reescriba; Jev: docs/research/jev-voz-2026-12-24.json.
Uso: python3 voz.py && zsh render.sh <ruta completa>/voz.html ../voz-2026-12-24.png"""
from pathlib import Path

from comun import ACCENT, APPICON, BONE, INK, LOGO_W, MUTE, QR, SOFT, css, ion, nw

GREEN, RED = '#15803D', '#D70015'
PAIR = ('¿Qué hay hoy?', 'Saaaaaaabes.')
WM_RATIO = 880 / 161


def quote(text, who):
    return f'<div class="q"><div class="qt">«{nw(text)}»</div><div class="qw">{nw(who)}</div></div>'


def rule(title, yes, no):
    return (f'<div class="r"><div class="rt">{nw(title)}</div>'
            f'<div class="rl">{ion("checkmark-circle", 18, GREEN)}<span>«{nw(yes)}»</span></div>'
            f'<div class="rl">{ion("close-circle", 18, RED)}<span>«{nw(no)}»</span></div></div>')


def tag(text, on=False):
    return f'<span class="tg{" on" if on else ""}">{text}</span>'


def vote(letter, main, extra='', rec=False):
    return f'<div class="v"><b>{letter}</b><span class="vp">{main}</span>{f"<span class=vx>{extra}</span>" if extra else ""}{tag("Recomendada", True) if rec else ""}</div>'


# ── Subtítulo de la App Store: la fila como sale en la tienda ───────────────────────────────────────────
def store_row(sub):
    return (f'<div class="st"><div class="sti" style="background-image:url(\'file://{APPICON}\')"></div>'
            f'<div style="flex:1;min-width:0"><div class="stn">Patio</div><div class="sts">{sub}</div></div><div class="stb">Obtener</div></div>')


# ── Cierre de un reel o carrusel (360 × 480 a 0.3) ──────────────────────────────────────────────────────
def end_card(line):
    h = 40
    return (f'<div class="ecw"><div class="ec"><div class="eci"><div class="full" style="background:{INK}"></div>'
            f'<img class="wm" src="file://{LOGO_W}" style="left:{(360 - h * WM_RATIO) / 2:.1f}px;top:138px;height:{h}px">'
            f'<div class="d30 ctr" style="top:216px">{PAIR[0]}</div><div class="d20 ctr" style="top:254px">{PAIR[1]}</div>'
            f'<div class="sm ctr" style="top:420px">{nw(line)}</div></div></div><div class="ecl">«{nw(line)}»</div></div>')


# ── La línea del QR en el cartel ────────────────────────────────────────────────────────────────────────
def qr_row(line):
    return (f'<div class="qr"><img src="file://{QR}"><div><div class="qrl">{nw(line)}</div>'
            f'<div class="qru">quehayhoy.mx/<wbr>cocina-dona-mary</div></div></div>')


QUOTES = ''.join([
    quote('Que venda y sea aspiracional, pero genuino y sin ser pretencioso; sin caer en lo vulgar o coloquial.', 'Tú, 5 dic, sobre el manifiesto'),
    quote('La fondita de la esquina, en tu cel. Uy, por aquí no hay chilaquiles.', 'El tono «De barrio» que elegiste para la app, 5 dic: con mesura (Jev: 58 % más ganas, 38 % lo sintió forzado)'),
    quote('Lo cotidiano elevado: diseño que no grita, insinúa.', 'La filosofía de Patio (PRD)'),
    quote('En lugar de «almacenar fotos», «compartir fotos».', 'Tú, 2 dic, de Growth Hacking: el verbo vende'),
])
RULES = ''.join([
    rule('El dato manda', 'Mole de olla y agua de jamaica. Comida corrida, $95.', 'La comida más deliciosa de la ciudad.'),
    rule('De barrio, sin jerga', 'Se acabó por hoy. Te avisamos cuando publique.', 'Producto agotado. Intente más tarde.'),
    rule('Afirma', 'Lo que preparan hoy los lugares cerca de ti.', 'Esto no es un delivery, es tu barrio.'),
    rule('El verbo da algo', 'Publica tu menú del día y apareces en el mapa.', 'Registra tu negocio en la plataforma.'),
])
YES = ['hoy', 'menú del día', 'comida corrida', 'fondita', 'antojo', 'se acabó', 'la esquina', 'tu colonia', 'checa', '¡Ya hay menú!']
NO = ['delivery', 'experiencia', 'gastronómico', 'descubre', 'explora', 'increíble', '¡no te lo pierdas!', 'plataforma', 'usuario']
WORDS = (f'<div class="w"><div class="wl">{ion("checkmark-circle", 18, GREEN)}<span>{" · ".join(YES)}</span></div>'
         f'<div class="wl">{ion("close-circle", 18, RED)}<span>{" · ".join(NO)}</span></div></div>')

SUBTITLE = (f'<div class="blk"><div class="bt">Subtítulo de la App Store</div>'
            f'<div class="bs">{nw("Va bajo «Patio» en la tienda y en el aviso de Safari. Máximo 30 caracteres: el borrador de hoy, «Descubre qué hay hoy cerca de ti.», tiene 33.")}</div>'
            + store_row('Menús del día cerca de ti') + vote('A', '55 % comensales', '45 % negocios', True)
            + store_row('La fondita de la esquina') + vote('B', '13 %', '19 % negocios')
            + store_row('Fondas, tacos y cafés de hoy') + vote('C', '32 %', '36 % negocios') + '</div>')
CLOSE = (f'<div class="blk"><div class="bt">La línea del cierre</div>'
         f'<div class="bs">{nw("El último cuadro de un reel o un carrusel: Patio grande, el par y una línea.")}</div>'
         f'<div class="ecs">{end_card("Gratis en App Store y Google Play")}{end_card("Búscanos como Patio")}{end_card("quehayhoy.mx")}</div>'
         f'<div class="ecv">{vote("A", "37 %")}{vote("B", "41 %", "", True)}{vote("C", "23 %")}</div>'
         f'<div class="bs" style="margin-top:8px">{nw("A y B casi empatan: B dice qué buscar, A dónde.")}</div></div>')
QRS = (f'<div class="blk"><div class="bt">La línea del QR en el cartel</div>'
       f'<div class="bs">{nw("Junto al código, en la puerta del negocio. Dice qué te llevas al escanear.")}</div>'
       + qr_row('Apunta la cámara de tu celular') + vote('A', '3 %')
       + qr_row('Su menú de hoy, con la cámara de tu cel') + vote('B', '14 %')
       + qr_row('Escanea: menú de hoy, horario y cómo llegar') + vote('C', '83 %', '', True) + '</div>')

FORMULA = (f'<div class="blk wide"><div class="bt">El gancho y el pie de cada post: los escribes tú, con esta fórmula</div>'
           f'<div class="fx"><div><div class="fk">Qué · dónde · un dato</div>'
           f'<div class="fe"><span class="fs">Portada</span><b>Cocina Doña Mary</b> · Martes 13 de enero · Narvarte · {nw("Mole de olla, enchiladas verdes y agua de jamaica. Comida corrida, $95.")}</div>'
           f'<div class="fe"><span class="fs">Lista</span><b>5 cafés para trabajar en Polanco</b> · Lista de Fer G. · 5 lugares</div>'
           f'<div class="fe"><span class="fs">Pie</span>{nw("La primera línea repite el gancho; la última, el enlace: quehayhoy.mx/cocina-dona-mary.")}</div></div>'
           f'<div><div class="fk">Al compartir: ya quedó</div><div class="fe">{nw("Solo el enlace. La vista previa dice «Cocina Doña Mary · menú de hoy» y lo de hoy: son datos, salen solos.")}</div></div></div></div>')

CSS = css() + f"""
.full{{position:absolute;inset:0}}.wm{{position:absolute}}.ctr{{position:absolute;left:0;right:0;text-align:center;color:#fff}}
.d30{{font-family:Monument;font-size:30px;line-height:37px}}.d20{{font-family:Monument;font-size:20px;line-height:25px}}.sm{{font-size:12px;line-height:16px;color:rgba(255,255,255,.7)!important}}
.sect{{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:28px 0 12px}}
.row{{display:flex;gap:16px;align-items:stretch}}
.q{{flex:1;background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}
.qt{{font-size:17px;line-height:24px;color:{INK}}}.qw{{font-size:13px;line-height:18px;color:{MUTE};margin-top:12px}}
.r{{flex:1;background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}
.rt{{font-family:Monument;font-size:21px;line-height:26px;color:{INK};margin-bottom:12px}}
.rl{{display:flex;gap:8px;align-items:flex-start;font-size:15px;line-height:20px;color:{SOFT}}}.rl+.rl{{margin-top:8px}}.rl .i{{flex:none;margin-top:1px}}
.w{{background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}
.wl{{display:flex;gap:8px;align-items:flex-start;font-size:17px;line-height:24px;color:{INK}}}.wl+.wl{{margin-top:8px;color:{SOFT}}}.wl .i{{flex:none;margin-top:3px}}
.foot{{font-size:15px;line-height:20px;color:{SOFT};margin-top:12px}}.foot b{{color:{INK}}}
.blk{{flex:1;background:#fff;border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}.blk.wide{{flex:none;width:100%;box-sizing:border-box}}
.bt{{font-size:17px;line-height:22px;font-weight:700;color:{INK}}}.bs{{font-size:13px;line-height:18px;color:{SOFT};margin:4px 0 12px}}
.st{{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:{BONE}}}
.sti{{width:48px;height:48px;border-radius:11px;background-size:cover;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);flex:none}}
.stn{{font-size:16px;line-height:21px;font-weight:700;color:{INK}}}.sts{{font-size:13px;line-height:18px;color:#8E8E93;white-space:nowrap}}
.stb{{background:rgba(0,122,255,.12);color:#007AFF;font-size:15px;font-weight:700;border-radius:15px;padding:5px 16px}}
.v{{display:flex;align-items:center;gap:8px;font-size:13px;line-height:18px;color:{SOFT};margin:6px 0 12px}}.v b{{font-size:13px;color:{INK}}}
.vp{{font-weight:700;color:{INK}}}.vx{{color:{MUTE}}}
.tg{{font-size:12px;line-height:16px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px}}.tg.on{{background:{ACCENT}}}
.ecs{{display:flex;gap:12px;align-items:flex-start}}.ecw{{width:108px}}.ec{{width:108px;height:144px;position:relative;overflow:hidden;border-radius:6px}}
.ecl{{font-size:13px;line-height:18px;color:{INK};margin-top:8px;min-height:54px}}
.eci{{position:absolute;left:0;top:0;width:360px;height:480px;transform:scale(.3);transform-origin:0 0}}
.ecv{{display:flex;gap:12px;align-items:flex-start}}.ecv .v{{width:108px;flex-wrap:wrap;row-gap:4px}}
.qr{{display:flex;gap:12px;align-items:center;padding:8px 12px;border-radius:12px;background:{BONE}}}.qr img{{width:56px;height:56px;image-rendering:pixelated;flex:none}}
.qrl{{font-size:13px;line-height:18px;color:{SOFT}}}.qru{{font-size:12px;line-height:16px;font-weight:700;color:{INK};margin-top:4px}}
.fx{{display:grid;grid-template-columns:2fr 1fr;gap:24px;margin-top:12px}}.fk{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin-bottom:8px}}
.fe{{font-size:15px;line-height:20px;color:{SOFT}}}.fe+.fe{{margin-top:8px}}.fe b{{color:{INK}}}.fs{{display:inline-block;width:64px;font-size:13px;color:{MUTE}}}"""

html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="1304x1400"><div class="wrap">'
        f'<div class="title">La voz de Patio</div>'
        f'<div class="sub">{nw("Sale de tus palabras y de lo que ya aprobaste. Las opciones de abajo son borrador: elige o reescribe. Jev: 36 comensales y 24 negocios.")}</div>'
        f'<div class="sect" style="margin-top:0">Lo que ya dijiste</div><div class="row">{QUOTES}</div>'
        f'<div class="sect">Cuatro reglas</div><div class="row">{RULES}</div>'
        f'<div class="foot"><b>Dos registros.</b> {nw("La marca (la tienda, las redes y el manifiesto): aspiracional y genuina, sin coloquialismos. La app y sus avisos: de barrio, con mesura.")}</div>'
        f'<div class="foot" style="margin-top:4px"><b>De tú</b>, a comensales y a negocios. <b>{PAIR[0]}</b> y <b>{PAIR[1]}</b> {nw("siempre juntos, con siete aes y sin parafrasear.")}</div>'
        f'<div class="sect">Palabras</div>{WORDS}'
        f'<div class="sect">Los textos que faltan</div><div class="row">{SUBTITLE}{CLOSE}{QRS}</div>'
        f'<div class="row" style="margin-top:16px">{FORMULA}</div></div></body></html>')
out = Path(__file__).with_name('voz.html')
out.write_text(html)
print(out)
