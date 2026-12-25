#!/usr/bin/env python3
"""Still del 24 dic 2026: la vista previa al compartir, hoy y con quehayhoy.mx.
Hoy (lib/share-patio.ts) se manda texto con patio:// y un enlace de Apple Maps: WhatsApp solo vuelve tocable lo que
empieza con https, así que el enlace de Patio no se toca y la vista previa es la de Apple Maps. Con el dominio, cada lugar,
lista y perfil tiene su página con etiquetas og: (imagen de 1200 × 630, título, descripción), y la app la abre si la tienes.
Firma con la regla B (Parco, 24 dic 2026): la vista previa de un enlace lleva Patio, de 17 (51 px en 1200).
Uso: python3 compartir.py && zsh render.sh <ruta completa>/compartir.html ../compartir-vista-previa-2026-12-24.png"""
from comun import (ACCENT, APPICON, BONE, IMG, INK, LIGHT, LOGO_K, LOGO_W, ROOT, SOFT, cap, css, giro, homebar, ion, nw, phone, statusbar)
import re
from pathlib import Path

K = 0.6
POR = ROOT / 'design-source/portadas-2026-11-28'
JAMAICA, CAFE = POR / '2-fonda-jamaica.jpg', POR / '4-cafeteria-flor-de-cafe.jpg'
FER, CARO = IMG / 'cara-4.jpg', IMG / 'cara-2.jpg'
WA_BG, WA_LINK, WA_GRAY = '#EFE7DD', '#027EB5', '#667781'
SYS_BLUE = '#007AFF'


# ── Las imágenes de vista previa (og:image, 1200 × 630; 1 unidad = 3 px) ────────────────────────────────
def og(inner, show_w):
    k = show_w / 400
    return (f'<div class="artbox" style="width:{show_w:.1f}px;height:{210 * k:.1f}px"><div class="art" style="width:400px;height:210px;'
            f'transform:scale({k:.5f})">{inner}</div></div>')


A_LAYOUT = (182, 150)  # la A: la foto desde 182 (55 % del ancho) y el texto de 20 a 170, sin tocarla (12 de aire)
TALL = (232, 200)      # otro acomodo (25 dic): la foto en 4:5 (168 × 210), como las de las reseñas, y el texto en 200
REAL = ROOT / 'docs/research/menus-gmaps/fotos/ig/DfxKTZbj0hh-0.jpg'  # una foto real de platillo, para probar


def unbroken(text):
    """Cero viudas, y un rango de precio nunca se parte («$1,250–$2,950», CONTENT_STRESS_CASES)."""
    return re.sub(r'(\$[\d,.]+\s*–\s*\$?[\d,.]+)', r'<span style="white-space:nowrap">\1</span>', nw(text))


def photo(src, pos, real, x):
    """La foto del lugar o su portada por giro, en su recuadro a la derecha y con su orilla (la A, Parco 25 dic).
    En la A la portada va como en la primera, a 248 de ancho desde su orilla; en 4:5 y una foto real llenan el recuadro."""
    size = 'center / cover' if real else (f'left 0 top {pos} / 248px auto' if x == A_LAYOUT[0] else f'50% {pos} / cover')
    return f'<div class="ogph" style="left:{x}px;background:#000 url(\'file://{src}\') {size} no-repeat"></div>'


def edge_fade(fade, x):
    """Las opciones B y C del 25 dic (14-pleca.png); Parco eligió la A, sin degradado."""
    if fade == 'long':
        return '<div class="full" style="background:linear-gradient(90deg,#000 0,#000 52%,rgba(0,0,0,0) 68%)"></div>'
    if fade:
        return f'<div class="full" style="background:linear-gradient(90deg,#000 {x}px,rgba(0,0,0,0) {x + 32}px)"></div>'
    return ''


def og_place(name='Cocina Doña Mary', sub='Menú de hoy · comida corrida, $95', src=JAMAICA, real=False, fade=False, layout=A_LAYOUT):
    """El lugar: su foto o su portada por giro, el nombre (hasta 30) y su menú de hoy o, si no hay, su giro y su colonia.
    Sin el logo del negocio. Si no cabe, el nombre baja en pasos, 26 → 21 → 17 → 15 (FIT_JS); nada se corta."""
    x, col = layout
    return (f'<div class="full" style="background:#000"></div>{photo(src, "46%", real, x)}{edge_fade(fade, x)}'
            f'<img class="wm" src="file://{LOGO_W}" style="left:20px;top:20px;height:17px">'
            f'<div class="ogcol" data-fit="o26 o21 o17n o15n" style="top:62px;width:{col}px"><div class="t o26" style="color:#fff">{unbroken(name)}</div>'
            f'<div class="o14" style="margin-top:12px;color:rgba(255,255,255,.85)">{unbroken(sub)}</div></div>')


def og_list(title='5 cafés para trabajar en Polanco', by='Fer G.', img=FER, src=CAFE, real=False, fade=False, layout=A_LAYOUT):
    """La lista: su título (hasta 60, app/coleccion) y quién la armó (hasta 40 y su inicial), con su círculo de 20 a 8
    de «Lista de…», centrado en su primer renglón y con medio punto de rebase. Si no cabe, el título baja en pasos,
    22 → 17 → 15 (FIT_JS); nada se corta."""
    x, col = layout
    return (f'<div class="full" style="background:#000"></div>{photo(src, "40%", real, x)}{edge_fade(fade, x)}'
            f'<img class="wm" src="file://{LOGO_W}" style="left:20px;top:20px;height:17px">'
            f'<div class="ogcol" data-fit="o22 o17n o15n" style="top:60px;width:{col}px"><div class="t o22" style="color:#fff">{unbroken(title)}</div>'
            f'<div class="ogby"><div class="ogta" style="background-image:url(\'file://{img}\')"></div>'
            f'<span>{nw("Lista de " + by)}</span></div></div>')


COMPS = ('tira', 'pleca', 'marco', 'tira-foto')  # Parco, 25 dic: «si es una pleca, alargada, y solo una tira abajo»


def og_comp(comp, title, second, src, real=False, steps='o26 o21 o17n o15n', pos='50%'):
    """Composiciones con la tira o la pleca (25 dic), todas con el texto sobre negro sólido, sin degradado:
    tira = la foto arriba a lo ancho y la tira abajo, con Patio a la derecha; pleca = la foto completa y una pleca
    negra abajo a la izquierda, del ancho de su texto; marco = la foto con marco negro y la tira abajo;
    tira-foto = la tira abajo a lo ancho y Patio arriba, sobre la foto. La tira o la pleca crecen con el texto."""
    bg = f"url(\'file://{src}\') {'center' if real else f'50% {pos}'} / cover no-repeat"
    col = f'<div class="ogcol2" data-fit="{steps}">{title}{second}</div>'
    wm = f'<img class="wm2" src="file://{LOGO_W}">'
    if comp == 'pleca':
        return (f'<div class="full" style="background:#000 {bg}"></div>'
                f'<div class="pleca" data-box="150"><img src="file://{LOGO_W}" style="height:13px;display:block;margin-bottom:8px">{col}</div>')
    if comp == 'marco':
        return (f'<div class="full fc" style="background:#000;padding:20px 20px 0"><div class="fph" style="background:{bg}"></div>'
                f'<div class="strip" data-box="110" style="padding:12px 0 16px">{col}{wm}</div></div>')
    if comp in ('foto-ai', 'foto-ad', 'foto-bd'):  # Patio en la foto (Parco, 25 dic): arriba con el velo de la ficha, o abajo a la derecha
        top = comp != 'foto-bd'
        side = 'left:20px' if comp == 'foto-ai' else 'right:20px'
        spot = f'{side};top:18px' if top else f'{side};bottom:14px'
        veil = (f'<div style="position:absolute;left:0;right:0;{"top" if top else "bottom"}:0;height:56px;'
                f'background:linear-gradient({"180deg" if top else "0deg"},rgba(0,0,0,.35),rgba(0,0,0,0))"></div>')
        return (f'<div class="full fc"><div class="fph" style="background:#000 {bg}">{veil}'
                f'<img src="file://{LOGO_W}" style="position:absolute;{spot};height:17px"></div>'
                f'<div class="strip" data-box="120">{col}</div></div>')
    if comp == 'tira-foto':
        return (f'<div class="full fc"><div class="fph" style="background:#000 {bg}">'
                f'<img src="file://{LOGO_W}" style="position:absolute;left:20px;top:20px;height:17px;filter:drop-shadow(0 0 6px rgba(0,0,0,.35))"></div>'
                f'<div class="strip" data-box="120">{col}</div></div>')
    return (f'<div class="full fc"><div class="fph" style="background:#000 {bg}"></div>'
            f'<div class="strip" data-box="120">{col}{wm}</div></div>')


def comp_place(comp, name, sub, src=JAMAICA, real=False):
    return og_comp(comp, f'<div class="t o26" style="color:#fff">{unbroken(name)}</div>',
                   f'<div class="o14" style="margin-top:6px;color:rgba(255,255,255,.85)">{unbroken(sub)}</div>', src, real, pos='46%')


def comp_list(comp, title, by, img=FER, src=CAFE, real=False):
    return og_comp(comp, f'<div class="t o22" style="color:#fff">{unbroken(title)}</div>',
                   f'<div class="ogby" style="margin-top:10px"><div class="ogta" style="background-image:url(\'file://{img}\')"></div>'
                   f'<span>{nw("Lista de " + by)}</span></div>', src, real, 'o22 o17n o15n', '40%')


# Como lo haría el servidor al dibujar la imagen: el primer paso donde todo cabe en la columna y deja 20 abajo.
FIT_JS = """<script>
document.fonts.ready.then(() => {
  const size = {o26: 26, o22: 22, o21: 21, o17n: 17, o15n: 15};
  document.querySelectorAll('[data-fit]').forEach((col) => {
    const steps = col.dataset.fit.split(' '), t = col.querySelector('.t'), sec = col.querySelectorAll('.o14, .ogby');
    let ok = null, small = 14;
    for (const px of [14, 13]) {
      sec.forEach((e) => { e.style.fontSize = px + 'px'; });
      for (const cls of steps) {
        t.classList.remove(...steps); t.classList.add(cls);
        const wide = [...col.querySelectorAll('.t, .o14, .ogby span')].some((e) => e.offsetWidth > col.clientWidth + 1 || e.scrollWidth > e.clientWidth + 1);
        const box = col.closest('[data-box]');
        if ((box ? box.offsetHeight <= +box.dataset.box : col.offsetTop + col.offsetHeight <= 190) && !wide) { ok = cls; small = px; break; }
      }
      if (ok) break;
    }
    const note = col.closest('.flat')?.previousElementSibling?.querySelector('.fitnote');
    if (!ok) { col.closest('.art').classList.add('nofit'); if (note) note.textContent = ' · no cabe'; }
    else if (note && (ok !== steps[0] || small !== 14)) note.textContent = ` · baja a ${size[ok]}` + (small !== 14 ? ` y ${small}` : '');
    const log = document.getElementById('fitlog');
    if (log) log.textContent += `${col.closest('.flat')?.id}: ${ok} ${small} ${col.closest('[data-box]')?.offsetHeight ?? col.offsetTop + col.offsetHeight}\\n`;
  });
});
</script>"""


def og_profile(name='Fer G.', stats='126 reseñas · 2,310 seguidores'):
    """Como su perfil: su foto, su nombre, sus números y sus lugares a lo ancho, el mapa primero (components/profile-places).
    Parco, 24 dic: el círculo iba pegado al logo. Ahora baja al renglón del título de Lugar y Lista, alineado a la izquierda
    con un poco de rebase (overshoot): 1 unidad fuera de la guía por cada lado, para que se vea del mismo ancho que lo recto."""
    dots = ''.join(f'<i style="left:{x}px;top:{y}px;width:5px;height:5px;border-radius:3px;background:{ACCENT}"></i>'
                   for x, y in ((8, 10), (24, 13), (14, 23), (26, 25), (5, 21)))
    mapa = (f'<div class="ogcc ogmap"><i style="left:19px;top:5px;width:10px;height:7px;background:#dde0d4"></i>'
            f'<i style="left:11px;top:-4px;width:2px;height:44px;background:#fff;transform:rotate(-9deg)"></i>'
            f'<i style="left:-4px;top:18px;width:44px;height:2px;background:#fff;transform:rotate(-5deg)"></i>{dots}</div>')
    circles = f'<div class="ogc">{mapa}<b>1,248</b><span>lugares</span></div>' + ''.join(
        f'<div class="ogc"><div class="ogcc">{giro(g, 18, INK)}</div><b>{n}</b><span>{w}</span></div>'
        for g, n, w in (('fonditas', '820', 'fonditas'), ('cafés', '210', 'cafés'), ('tacos', '96', 'tacos'),
                        ('postres', '64', 'postres'), ('antojitos', '58', 'antojitos')))
    cls, top = (('o26', 64), ('o21', 67), ('o17n', 70))[0 if len(name) <= 12 else 1 if len(name) <= 16 else 2]
    sub_top = {'o26': 98, 'o21': 95, 'o17n': 94}[cls]
    return (f'<div class="full" style="background:{BONE}"></div><img class="wm" src="file://{LOGO_K}" style="left:20px;top:20px;height:17px">'
            f'<div class="ogav" style="background-image:url(\'file://{FER}\')"></div>'
            f'<div class="{cls}" style="left:82px;top:{top}px;width:298px;color:{INK}">{nw(name)}</div>'
            f'<div class="o14" style="left:82px;top:{sub_top}px;width:298px;color:{SOFT}">{nw(stats)}</div>'
            f'<div class="ogrow">{circles}</div>')


# ── WhatsApp (iOS) ──────────────────────────────────────────────────────────────────────────────────────
def wa_chat(bubbles):
    return (f'<div class="screen" style="background:{WA_BG}">{statusbar(INK)}'
            f'<div class="wanav">{ion("chevron-back", 26, INK)}<span class="unread">12</span>'
            f'<div class="av" style="width:36px;height:36px;background-image:url(\'file://{CARO}\')"></div>'
            f'<div style="flex:1"><b>Caro M.</b><div class="wsub">en línea</div></div>{ion("videocam-outline", 25, INK)}{ion("call-outline", 22, INK)}</div>'
            f'<div class="wabody">{bubbles}</div>'
            f'<div class="wainput">{ion("add", 28, INK)}<div class="wafield"></div>{ion("camera-outline", 24, INK)}{ion("mic-outline", 24, INK)}</div>{homebar(INK)}</div>')


def bubble(inner, time='11:02'):
    return f'<div class="bub">{inner}<span class="time">{time}</span></div>'


def preview_small(title, domain):
    return f'<div class="lp"><div class="lpt">{nw(title)}</div><div class="lpd">{domain}</div></div>'


def preview_big(image, title, desc, domain):
    return (f'<div class="lp big">{image}<div class="lpx"><div class="lpt">{nw(title)}</div><div class="lps">{nw(desc)}</div>'
            f'<div class="lpd">{domain}</div></div></div>')


TODAY = bubble(preview_small('Apple Maps: Directions, Guides & Traffic', 'maps.apple.com')
               + '<div class="msg">Cocina Doña Mary<br>Fondita · Narvarte<br>Lun–Vie 13:00 – 17:00 · Sáb–Dom cerrado<br><br>Ver menú en Patio:<br>'
               f'<span style="color:{INK}">patio://patio/8f3a2c</span><br><br>Cómo llegar:<br>'
               f'<span style="color:{WA_LINK}">https://maps.apple.com/?q=19.3952,-99.1536</span></div>')
WITH = (bubble(preview_big(og(og_place(), 290), 'Cocina Doña Mary · menú de hoy', 'Mole de olla, enchiladas verdes y 4 más. Narvarte, abierto hasta las 17:00.',
                           'quehayhoy.mx')
               + f'<div class="msg"><span style="color:{WA_LINK}">https://quehayhoy.mx/cocina-dona-mary</span></div>', '11:02')
        + bubble(preview_big(og(og_list(), 290), '5 cafés para trabajar en Polanco', 'Una lista de Fer G. en Patio.', 'quehayhoy.mx')
                 + f'<div class="msg"><span style="color:{WA_LINK}">https://quehayhoy.mx/l/5-cafes-polanco</span></div>', '11:04'))


# ── La hoja de compartir de iOS, sobre la ficha ─────────────────────────────────────────────────────────
def app_icon(bg, glyph, color='#fff', grad=''):
    return f'<div class="appi" style="background:{grad or bg}">{ion(glyph, 30, color)}</div>'


def share_sheet(thumb, title, sub):
    apps = ''.join(f'<div class="appc">{icon}<span>{name}</span></div>' for icon, name in (
        (app_icon('#fff', 'radio-outline', SYS_BLUE), 'AirDrop'), (app_icon('#34C759', 'chatbubble'), 'Mensajes'),
        (app_icon('#25D366', 'logo-whatsapp'), 'WhatsApp'), (app_icon('', 'logo-instagram', grad='linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)'), 'Instagram'),
        (app_icon('#1D9BF0', 'mail'), 'Mail')))
    return (f'<div class="screen" style="background:{BONE}"><div class="hero" style="background:#000 url(\'file://{JAMAICA}\') center 40%/cover"></div>'
            f'<div class="fname">Cocina Doña Mary</div><div class="fsub">Fondita · Narvarte · 350 m</div>'
            f'<div class="full" style="background:rgba(0,0,0,.32)"></div>{statusbar("#fff")}'
            f'<div class="sheet"><div class="sgrab"></div><div class="shd">{thumb}<div style="flex:1;min-width:0"><div class="sht">{nw(title)}</div>'
            f'<div class="shs">{sub}</div></div><div class="shx">{ion("close", 18, "#3C3C43")}</div></div>'
            f'<div class="apps">{apps}</div><div class="acts"><div class="act">Copiar{ion("copy-outline", 22, INK)}</div>'
            f'<div class="act">Agregar a favoritos{ion("star-outline", 22, INK)}</div></div></div>{homebar(INK)}</div>')


THUMB_TODAY = f'<div class="thumb" style="background:#E5E5EA">{ion("link", 22, "#8E8E93")}</div>'
THUMB_WITH = f'<div class="thumb" style="background:#000 url(\'file://{JAMAICA}\') center 42%/cover"></div>'


# ── Safari sin la app ───────────────────────────────────────────────────────────────────────────────────
MENU = [('Primer tiempo', [('Sopa de fideo', ''), ('Arroz rojo', '')]), ('Segundo tiempo', [('Mole de olla', 'Con arroz y frijoles'), ('Enchiladas verdes', '')])]


def safari():
    body = ''.join(f'<div class="ssec">{t}</div>' + ''.join(f'<div class="sdn">{n}</div>' + (f'<div class="sdd">{d}</div>' if d else '') for n, d in dishes)
                   for t, dishes in MENU)
    return (f'<div class="screen" style="background:{BONE}">{statusbar(INK)}'
            f'<div class="sab">{ion("close", 16, "#8E8E93")}<div class="sai" style="background-image:url(\'file://{APPICON}\')"></div>'
            f'<div style="flex:1"><b>Patio</b><div>Dónde comer hoy, cerca de ti</div><div>Gratis en App Store</div></div><div class="sav">Ver</div></div>'
            f'<div class="web"><img src="file://{LOGO_K}" style="height:16px"><div class="wdate">Martes 13 de enero</div>'
            f'<div class="b32" style="color:{INK}">{nw("Cocina Doña Mary")}</div><div class="wmeta">{nw("Fondita · Narvarte · abierto hasta las 17:00")}</div>'
            f'<div class="wbtn" style="background:{ACCENT};color:#fff">Abrir en Patio</div><div class="wbtn" style="background:{LIGHT["fill"]};color:{INK}">Cómo llegar</div>'
            f'<div class="wlab">menú de hoy · comida corrida, $95</div><div class="wbox">{body}</div></div>'
            f'<div class="sbar">{ion("chevron-back", 22, INK)}<div class="surl">{ion("lock-closed", 11, "#3C3C43")} quehayhoy.mx</div>{ion("ellipsis-horizontal", 22, INK)}</div>'
            f'{homebar(INK)}</div>')


CSS = css() + f"""
.screen{{position:absolute;inset:0;overflow:hidden}}.full{{position:absolute;inset:0}}.wm{{position:absolute}}
.artbox{{position:relative;overflow:hidden;flex:none}}.art{{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden}}
.o26,.o22,.o14{{position:absolute}}.o26{{font-family:Monument;font-size:26px;line-height:32px}}.o22{{font-family:Monument;font-size:22px;line-height:27px}}
.o14{{font-size:14px;line-height:18px}}.o21{{position:absolute;font-family:Monument;font-size:21px;line-height:26px}}.o17,.o15,.o17n{{position:absolute}}.o17{{font-family:Monument;font-size:17px;line-height:22px}}.o15{{font-family:Monument;font-size:15px;line-height:20px}}.o17n{{font-size:17px;line-height:22px;font-weight:600}}.o15n{{font-size:15px;line-height:20px;font-weight:600}}.ogph{{position:absolute;top:0;right:0;bottom:0}}.nofit{{box-shadow:inset 0 0 0 3px #FF3B30}}.fc{{display:flex;flex-direction:column;box-sizing:border-box}}.fph{{flex:1;position:relative;min-height:0}}.strip{{background:#000;padding:16px 20px;display:flex;gap:16px;align-items:flex-start}}.ogcol2{{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start}}.ogcol2>div{{position:static}}.wm2{{height:17px;flex:none;margin-top:6px}}.pleca{{position:absolute;left:0;bottom:0;max-width:300px;box-sizing:border-box;background:#000;padding:14px 20px 16px}}.fitnote{{color:#C2410C}}.ogav{{position:absolute;left:19px;top:65px;width:50px;height:50px;border-radius:25px;background-size:cover;background-position:center}}.ogcol{{position:absolute;left:20px;top:60px;width:200px;display:flex;flex-direction:column;align-items:flex-start}}.ogcol>div{{position:static}}.ogby{{margin:13px 0 0 -0.5px;display:flex;align-items:flex-start;gap:8px;font-size:14px;line-height:18px;color:rgba(255,255,255,.85)}}.ogta{{width:20px;height:20px;border-radius:10px;margin-top:-1px;background-size:cover;background-position:center;flex:none}}
.ogrow{{position:absolute;left:20px;right:20px;top:128px;display:flex;justify-content:space-between}}.ogmap{{position:relative;overflow:hidden;background:#e9e8e0}}.ogmap i{{position:absolute}}.ogc{{width:44px;display:flex;flex-direction:column;align-items:center;font-size:11px;line-height:13px;color:{INK}}}
.ogc span{{color:{SOFT}}}.ogcc{{width:36px;height:36px;border-radius:18px;background:rgba(118,118,128,.12);display:flex;align-items:center;justify-content:center;margin-bottom:4px}}
.av{{border-radius:50%;background-size:cover;background-position:center;flex:none}}
.wanav{{position:absolute;left:0;right:0;top:54px;height:56px;display:flex;align-items:center;gap:8px;padding:0 14px 0 6px;background:rgba(246,246,246,.96);
  box-shadow:0 1px 0 rgba(0,0,0,.08);font-size:16px;color:{INK}}}.unread{{font-size:16px;margin:0 4px 0 -6px}}.wsub{{font-size:12px;color:{WA_GRAY}}}
.wabody{{position:absolute;left:10px;right:10px;top:122px;bottom:96px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px}}
.bub{{align-self:flex-start;max-width:306px;background:#fff;border-radius:8px;padding:4px 4px 6px;position:relative;box-shadow:0 1px 1px rgba(0,0,0,.08)}}
.msg{{font-size:15px;line-height:20px;color:{INK};padding:4px 6px 12px;word-break:break-all}}.time{{position:absolute;right:8px;bottom:4px;font-size:11px;color:{WA_GRAY}}}
.lp{{background:#F2F2F2;border-radius:6px;padding:8px 10px;overflow:hidden}}.lp.big{{padding:0}}.lpx{{padding:8px 10px}}
.lpt{{font-size:14px;line-height:18px;font-weight:700;color:{INK}}}.lps{{font-size:13px;line-height:17px;color:{WA_GRAY};margin-top:2px}}.lpd{{font-size:12px;line-height:16px;color:{WA_GRAY};margin-top:2px}}
.wainput{{position:absolute;left:0;right:0;bottom:0;height:90px;background:rgba(246,246,246,.96);display:flex;align-items:flex-start;gap:12px;padding:10px 14px 0;box-sizing:border-box}}
.wafield{{flex:1;height:34px;border-radius:17px;background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}}
.hero{{position:absolute;left:0;right:0;top:0;height:330px}}.fname{{position:absolute;left:16px;top:346px;font-family:Monument;font-size:26px;line-height:32px;color:{INK}}}
.fsub{{position:absolute;left:16px;top:382px;font-size:13px;line-height:18px;color:{SOFT}}}
.sheet{{position:absolute;left:0;right:0;bottom:0;height:470px;background:#F2F2F7;border-radius:26px 26px 0 0;padding:0 16px}}
.sgrab{{width:36px;height:5px;border-radius:3px;background:rgba(60,60,67,.3);margin:6px auto 12px}}
.shd{{display:flex;align-items:center;gap:12px;padding-bottom:14px;box-shadow:0 1px 0 rgba(60,60,67,.18)}}.thumb{{width:56px;height:56px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:none}}
.sht{{font-size:15px;line-height:20px;font-weight:600;color:{INK}}}.shs{{font-size:13px;line-height:18px;color:#8E8E93}}
.shx{{width:30px;height:30px;border-radius:15px;background:rgba(118,118,128,.16);display:flex;align-items:center;justify-content:center;flex:none}}
.apps{{display:flex;justify-content:space-between;padding:20px 2px}}.appc{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:{INK}}}
.appi{{width:60px;height:60px;border-radius:14px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}}
.acts{{background:#fff;border-radius:12px;overflow:hidden}}.act{{height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:16px;color:{INK};box-shadow:0 1px 0 rgba(60,60,67,.12)}}
.sab{{position:absolute;left:0;right:0;top:54px;height:84px;background:#F7F7F7;display:flex;align-items:center;gap:10px;padding:0 14px 0 10px;
  box-shadow:0 1px 0 rgba(0,0,0,.1);font-size:12px;line-height:15px;color:#8E8E93}}.sab b{{font-size:15px;line-height:20px;color:{INK}}}
.sai{{width:60px;height:60px;border-radius:13px;background-size:cover;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);flex:none}}
.sav{{background:{SYS_BLUE};color:#fff;font-size:15px;font-weight:700;border-radius:15px;padding:5px 16px}}
.web{{position:absolute;left:16px;right:16px;top:158px}}.wdate{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin:20px 0 4px}}
.wmeta{{font-size:15px;line-height:20px;color:{SOFT};margin-top:4px}}.wbtn{{height:50px;border-radius:12.5px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;margin-top:12px}}
.wbtn+.wbtn{{margin-top:8px}}.wlab{{font-size:13px;line-height:18px;font-weight:700;color:{INK};margin:24px 12px 8px}}
.wbox{{background:#fff;border-radius:18px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);padding:12px}}.ssec{{font-size:13px;line-height:18px;font-weight:700;color:{ACCENT};margin:8px 0 4px}}
.ssec:first-child{{margin-top:0}}.sdn{{font-size:16px;line-height:21px;font-weight:700;color:{INK};padding-top:4px}}.sdd{{font-size:13px;line-height:18px;color:{SOFT}}}
.sbar{{position:absolute;left:16px;right:16px;bottom:30px;height:50px;border-radius:25px;background:rgba(255,255,255,.86);box-shadow:0 0 0 1px rgba(0,0,0,.12),0 4px 12px rgba(0,0,0,.08);
  display:flex;align-items:center;justify-content:space-between;padding:0 14px;backdrop-filter:blur(12px)}}.surl{{font-size:15px;color:{INK};display:flex;gap:4px;align-items:center}}
.row{{display:flex;gap:28px;align-items:flex-start}}.cell{{width:{450 * K:.0f}px}}.sect{{font-size:15px;line-height:20px;font-weight:700;color:#292929;margin:36px 0 14px}}
.flat{{box-shadow:0 0 0 1px rgba(0,0,0,.08)}}"""

phones = [
    (share_sheet(THUMB_TODAY, 'Cocina Doña Mary en Patio', 'patio://patio/8f3a2c'), 'Hoy · al compartir',
     'La hoja de iOS no tiene qué enseñar: un ícono de enlace y patio://, que solo entiende la app.'),
    (wa_chat(TODAY), 'Hoy · lo que le llega a tu amiga',
     'WhatsApp solo vuelve tocable lo que empieza con https: el enlace de Patio es texto muerto y la vista previa es la de Apple Maps.'),
    (share_sheet(THUMB_WITH, 'Cocina Doña Mary · menú de hoy', 'quehayhoy.mx'), 'Con quehayhoy.mx · al compartir',
     'La hoja ya enseña la imagen del lugar, su título y el dominio, como en cualquier app grande.'),
    (wa_chat(WITH), 'Con quehayhoy.mx · lo que le llega',
     'La vista previa grande: imagen, título, qué hay hoy y el dominio. Igual para una lista y para un perfil.'),
    (safari(), 'Si no tiene Patio',
     'Abre la página del lugar con su menú de hoy y el aviso de Apple para bajar la app. Si la tiene, el mismo enlace abre la ficha (universal links en iPhone, App Links en Android).'),
]
flats = [
    (og(og_place(), 330), 'Lugar', 'La foto del lugar o su portada por giro, el nombre y el precio de hoy.'),
    (og(og_list(), 330), 'Lista', 'El título de la lista y quién la armó, con su círculo.'),
    (og(og_profile(), 330), 'Perfil', 'Su nombre, sus números y sus lugares a lo ancho, como en su perfil: el mapa primero.'),
]
row1 = ''.join(f'<div class="cell">{phone(s, K)}{cap(a, b)}</div>' for s, a, b in phones)
row2 = ''.join(f'<div style="width:330px"><div class="flat">{a}</div>{cap(t, s)}</div>' for a, t, s in flats)
rules = ('<div style="width:360px">' + cap('Las reglas de WhatsApp (Meta)', 'og:image con dirección completa, de 300 px de ancho o más, menos de 600 KB y no más '
                                          'ancha que 4:1; 1200 × 630 es lo de siempre. iMessage, Telegram, Facebook y X leen las mismas etiquetas.') + '</div>')
w = 64 + 5 * 450 * K + 4 * 28
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-size="{w:.0f}x1080"><div class="wrap">'
        f'<div class="title">La vista previa al compartir: hoy y con quehayhoy.mx</div>'
        f'<div class="sub">{nw("Lo mismo para un lugar, una lista o un perfil. El dominio es lo único que falta: sin él, nada de esto se puede.")}</div>'
        f'<div class="row">{row1}</div><div class="sect">Las imágenes de vista previa (1200 × 630)</div><div class="row">{row2}{rules}</div></div></body></html>')
out = Path(__file__).with_name('compartir.html')
out.write_text(html)
print(out)
