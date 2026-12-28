"""«Tu menú» en Hoy (Parco, 28 dic 2026): «este panel creo lo podríamos mejorar, en cuanto a los botones y la
interacción cuando no hay nada aún por publicar». Hoy, sin publicar, se ve casi igual que publicado (la foto de
ayer parece el menú de hoy) y la acción que se espera es un texto chico junto a «Hoy no abro». Programado no tiene
caso propio: dice «Todavía no publicas». Tres opciones, cada una en sus cinco casos, en oscuro."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/refresh-tu-menu-2026-12-28.png'
PHOTO = 'linear-gradient(135deg,#7a3b1d,#c9782f)'
LAST = 'Menú del día · domingo&nbsp;27&nbsp;·&nbsp;5&nbsp;platillos'
DISHES = 'Sopa de fideo, mole con pollo, enchiladas verdes y&nbsp;2&nbsp;más'


def button(label, tone='accent'):
    bg, fg = (T['accent'], '#FFFFFF') if tone == 'accent' else (T['fill'], T['text'])
    return f'<div class="btn" style="background:{bg};color:{fg}">{label}</div>'


def tbtn(label, tone='neutral'):
    return f'<span class="tbtn" style="color:{T["accent"] if tone == "accent" else T["sec"]};font-weight:{700 if tone == "accent" else 400}">{label}</span>'


def card(inner):
    return f'<div class="glabel" style="color:{T["sec"]}">Tu menú</div><div class="group pad" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'


def pile(empty=False):
    if empty:
        return f'<div class="tile" style="border:1.5px dashed {T["mute"]}">{ic("add", 20, T["mute"])}</div>'
    return f'<div class="tile" style="background:{PHOTO}"></div>'


def title2(a, b):
    return f'<div class="t2"><span style="color:{T["text"]}">{a}</span> <span style="color:{T["mute"]}">{b}</span></div>'


def sub(text):
    return f'<div class="cs" style="color:{T["sec"]}">{nw(text)}</div>'


# A · Lo que hay hoy: el renglón de siempre y, sin publicar, el botón grande en acento.
def a_unpublished():
    return card(f'<div class="mrow">{pile(True)}<div style="flex:1">{title2("Todavía no publicas", "lo de hoy")}{sub("La última vez: " + LAST)}</div></div>'
                + button('Usar el último menú') + f'<div class="acts c">{tbtn("Crear otro")}{tbtn("Hoy no abro")}</div>')


def a_none():
    return card(f'<div class="mrow">{pile(True)}<div style="flex:1">{title2("Todavía no publicas", "lo de hoy")}{sub("Toma una foto de tu menú o escríbelo, y quienes están cerca te encuentran.")}</div></div>'
                + button('Crear menú') + f'<div class="acts c">{tbtn("Hoy no abro")}</div>')


def a_scheduled():
    return card(f'<div class="mrow">{pile()}<div style="flex:1">{title2("Sale solo", "a las 12:00")}{sub(LAST)}</div></div>'
                + f'<div class="acts">{tbtn("Publicar ya", "accent")}{tbtn("Cambiar")}</div>')


def a_live():
    return card(f'<div class="mrow">{pile()}<div style="flex:1">{title2("Lo ven hoy:", "Menú del día · $85")}{sub("5 platillos · desde las 9:12")}</div></div>'
                + f'<div class="acts">{tbtn("Se acabó algo")}{tbtn("Compartir")}</div>')


def a_closed():
    return card(f'<div class="mrow">{ic("moon-outline", 22, T["mute"])}<div style="flex:1">{title2("Hoy cierras.", "Mañana te vuelven a buscar.")}{sub("Avisaste «Hoy no abrimos» a quienes te siguen")}</div></div>'
                + f'<div class="acts">{tbtn("Sí abro hoy")}</div>')


# B · Como un vacío de Divan: sin publicar, el titular grande en dos tonos y lo de la última vez en texto.
def b_unpublished():
    return card(f'<div class="big2"><span style="color:{T["text"]}">Hoy todavía</span><br><span style="color:{T["mute"]}">no publicas.</span></div>'
                + f'<div class="last" style="border-color:{T["line"]}"><div class="cs" style="color:{T["mute"]}">La última vez · domingo 27</div>'
                f'<div class="tt" style="color:{T["text"]}">{DISHES}</div></div>'
                + button('Usar el último menú') + f'<div class="acts c">{tbtn("Crear otro")}{tbtn("Hoy no abro")}</div>')


def b_none():
    return card(f'<div class="big2"><span style="color:{T["text"]}">Aquí sale</span><br><span style="color:{T["mute"]}">tu menú de hoy.</span></div>'
                + sub('Toma una foto de tu menú o escríbelo, y quienes están cerca te encuentran.')
                + button('Crear menú') + f'<div class="acts c">{tbtn("Hoy no abro")}</div>')


def b_scheduled():
    return card(f'<div class="big2"><span style="color:{T["text"]}">Sale solo</span><br><span style="color:{T["mute"]}">a las 12:00.</span></div>'
                + sub(DISHES) + f'<div class="acts">{tbtn("Publicar ya", "accent")}{tbtn("Cambiar")}</div>')


def b_live():
    return a_live()


def b_closed():
    return card(f'<div class="big2"><span style="color:{T["text"]}">Hoy cierras.</span><br><span style="color:{T["mute"]}">Mañana te buscan.</span></div>'
                + sub('Avisaste «Hoy no abrimos» a quienes te siguen') + f'<div class="acts">{tbtn("Sí abro hoy")}</div>')


# C · Un renglón con su botón a la derecha, como los widgets de Divan («Call the landlord →»).
def c_row(lead, a, b, subtext, action, tone='accent', extra=''):
    btn = (f'<div class="cbtn" style="background:{T["accent"]};color:#fff">{action}</div>' if tone == 'accent'
           else f'<div class="cbtn" style="background:{T["fill"]};color:{T["text"]}">{action}</div>')
    return card(f'<div class="mrow">{lead}<div style="flex:1;min-width:0">{title2(a, b)}{sub(subtext)}</div>{btn}</div>{extra}')


def c_unpublished():
    return c_row(pile(True), 'Todavía no publicas', 'lo de hoy', 'La última vez: ' + LAST, 'Usar',
                 extra=f'<div class="acts">{tbtn("Crear otro")}{tbtn("Hoy no abro")}</div>')


def c_none():
    return c_row(pile(True), 'Todavía no publicas', 'lo de hoy', 'Toma una foto de tu menú o escríbelo.', 'Crear',
                 extra=f'<div class="acts">{tbtn("Hoy no abro")}</div>')


def c_scheduled():
    return c_row(pile(), 'Sale solo', 'a las 12:00', LAST, 'Cambiar', tone='neutral')


def c_live():
    return c_row(pile(), 'Lo ven hoy:', 'Menú del día · $85', '5 platillos · desde las 9:12', 'Compartir', tone='neutral',
                 extra=f'<div class="acts">{tbtn("Se acabó algo")}</div>')


def c_closed():
    return c_row(ic('moon-outline', 22, T['mute']), 'Hoy cierras.', 'Mañana te buscan.', 'Avisaste a quienes te siguen', 'Sí abro', tone='neutral')


CASES = ['Sin publicar, con un menú anterior', 'Sin ningún menú', 'Programado', 'Publicado', 'Hoy cierras']
OPTS = [
    ('A · El renglón y un botón grande', 'Sin publicar, la casilla punteada dice que falta y «Usar el último menú» es el botón naranja de la pantalla. Programado y cerrado, cada uno lo suyo.',
     [a_unpublished, a_none, a_scheduled, a_live, a_closed]),
    ('B · Titular grande, como un vacío de Divan', 'Sin publicar, el titular manda en dos tonos y lo de la última vez va en texto, sin foto que parezca de hoy.',
     [b_unpublished, b_none, b_scheduled, b_live, b_closed]),
    ('C · Un renglón con su botón', 'Todo cabe en un renglón con el botón a la derecha, como los widgets de Divan. Más compacto, menos protagonismo.',
     [c_unpublished, c_none, c_scheduled, c_live, c_closed]),
]

CSS = D.CSS + f"""
.grid{{grid-template-columns:repeat(3,393px)}}
.col{{background:{T['bg']};border-radius:32px;padding:4px 16px 24px}}
.case{{font-size:13px;line-height:18px;color:#4A4843;margin:24px 0 0 4px}}
.col .glabel{{margin-top:16px}}
.tile{{width:44px;height:44px;border-radius:11px;flex:none;display:flex;align-items:center;justify-content:center}}
.t2{{font-size:16px;line-height:21px}}
.btn{{height:50px;border-radius:12.5px;display:flex;align-items:center;justify-content:center;font-size:17px;line-height:22px;font-weight:700;margin-top:16px}}
.acts{{display:flex;gap:24px;margin-top:12px;padding-left:0}}.acts.c{{justify-content:center}}
.big2{{font-size:21px;line-height:26px}}
.last{{margin-top:12px;padding-top:12px;border-top:1px solid}}.last .tt{{margin-top:2px}}
.cbtn{{height:36px;border-radius:9px;padding:0 14px;display:flex;align-items:center;font-size:15px;line-height:20px;font-weight:700;flex:none}}
"""


def build():
    cols = []
    for title, note, fns in OPTS:
        body = ''.join(f'<div class="case">{case}</div>{fn()}' for case, fn in zip(CASES, fns))
        cols.append(f'<div><div class="cap"><b>{title}</b>{nw(note)}</div><div class="col">{body}</div></div>')
    intro = ('Hoy, sin publicar, se ve casi igual que publicado: la foto de ayer parece el menú de hoy y lo que se espera es un texto '
             'chico junto a «Hoy no abro». Programado no tiene caso propio. Cada opción en sus cinco casos.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>«Tu menú» en Hoy</h1>'
            f'<div class="intro">{nw(intro)}</div><div class="grid">{"".join(cols)}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'tu_menu.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 40 * 2
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},2000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', OUT)


if __name__ == '__main__':
    build()
