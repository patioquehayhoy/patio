"""«Abrió en 1998 ›» abre la historia del lugar (idea de Parco, 28 dic 2026, desde su QA de comensal).
Tres teléfonos de 393×852 en oscuro: la ficha con el renglón de datos, opción A (una nota con fotos, como la
página de una lista) y opción B (por años)."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/historia-del-lugar-2026-12-28.png'
PH = D.ROOT / 'docs/research/menus-gmaps/fotos/maps'
P1 = f'file://{PH}/fonda-chimalistac-L17cEQ/01.jpg'
P2 = f'file://{PH}/fonda-sanchez-J2KKco/01.jpg'
P3 = f'file://{PH}/fonda-sanchez-J2KKco/02.jpg'


def glass(name):
    return f'<div class="gl">{ic(name, 20, T["text"])}</div>'


def nav():
    return f'<div class="nav">{glass("chevron-back")}<div style="flex:1"></div>{glass("arrow-redo-outline")}</div>'


def ficha():
    m = T['mute']
    facts = (f'<div class="facts" style="color:{m}">'
             f'<span>{ic("time-outline", 14, m)} 8:00 – 18:00 {ic("chevron-down", 12, m)}</span>'
             f'<span>Tarjeta</span>'
             f'<span class="hot" style="color:{T["text"]}">{ic("calendar-outline", 14, T["text"])} Abrió en 1998 {ic("chevron-forward", 12, T["text"])}</span></div>')
    menu = ''.join(f'<div class="dish"><b>{n}</b><span>{p}</span></div>' for n, p in
                   [('Comida corrida', '$95'), ('Bisquets con nata', '$38'), ('Chilaquiles verdes', '$85')])
    return (f'<div class="ph" style="background:{T["bg"]}">'
            f'<div class="hero" style="background-image:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.6)),url({P1})">{nav()}'
            f'<div class="hname">Fonda Doña Rosa</div><div class="hsub">Comida corrida y bisquets</div></div>'
            f'<div class="body"><div class="sect">Menú de hoy</div>{menu}'
            f'<div style="height:24px"></div>{facts}'
            f'<div class="map" style="background:{T["surface"]};border:1px solid {T["line"]}"></div>'
            f'<div class="addr" style="color:{m}">{ic("location-outline", 14, m)} Álvaro Obregón 120, Roma Norte</div></div></div>')


def option_a():
    s, t = T['sec'], T['text']
    return (f'<div class="ph" style="background:{T["bg"]}">{nav()}<div class="scroll">'
            f'<div class="ttl">Desde 1998</div><div class="by" style="color:{s}">Fonda Doña Rosa · Roma Norte</div>'
            f'<div class="photo" style="background-image:url({P1})"></div>'
            f'<p style="color:{t}">{nw("Empezamos con cuatro mesas en la cochera de mi mamá, en la Obregón. Los bisquets eran para la familia y los vecinos los empezaron a pedir.")}</p>'
            f'<p style="color:{t}">{nw("En 2009 nos cambiamos a la esquina, donde seguimos. La receta de la nata es la misma.")}</p>'
            f'<div class="photo" style="background-image:url({P2})"></div>'
            f'<div class="cap" style="color:{s}">{nw("Los chilaquiles de los domingos, desde 2009")}</div>'
            f'<p style="color:{t}">{nw("Hoy cocina mi hija Lupita y yo sigo en la caja.")}</p>'
            f'</div></div>')


def option_b():
    s, t = T['sec'], T['text']
    rows = [
        ('1998', 'Cochera en la Obregón', 'Cuatro mesas en casa de mi mamá. Los bisquets eran para la familia.', P1),
        ('2009', 'La esquina de siempre', 'Nos cambiamos a la esquina. La receta de la nata es la misma.', P2),
        ('2020', 'Cocina Lupita', 'Mi hija tomó la cocina y yo sigo en la caja.', P3),
    ]
    items = ''.join(
        f'<div class="yr"><div class="y" style="color:{t}">{y}</div><div class="yp" style="color:{s}">{nw(p)}</div>'
        f'<div class="yt" style="color:{t}">{nw(x)}</div><div class="yph" style="background-image:url({img})"></div></div>'
        for y, p, x, img in rows)
    return (f'<div class="ph" style="background:{T["bg"]}">{nav()}<div class="scroll">'
            f'<div class="ttl">Desde 1998</div><div class="by" style="color:{s}">Fonda Doña Rosa · Roma Norte</div>'
            f'{items}</div></div>')


CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(3,393px);gap:40px;align-items:start}}
.ph{{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden}}
.nav{{position:absolute;top:54px;left:16px;right:16px;display:flex;z-index:2}}
.gl{{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center}}
.hero{{height:330px;background-size:cover;background-position:center;position:relative;padding:0 16px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:24px}}
.body{{padding:24px 16px}}
.sect{{font-family:MO;font-size:21px;line-height:26px;color:{T['text']};margin-bottom:8px}}
.dish{{display:flex;justify-content:space-between;font-size:16px;line-height:21px;color:{T['text']};padding:6px 0}}
.dish span{{font-weight:500}}
.facts{{display:flex;justify-content:space-between;font-size:12px;line-height:16px;padding:16px 0}}
.facts span{{display:flex;align-items:center;gap:4px}}
.hot{{background:{T['fill']};border-radius:8px;padding:2px 6px;margin:-2px -6px}}
.map{{height:150px;border-radius:12px;margin-top:0}}
.addr{{font-size:12px;line-height:16px;margin-top:8px;display:flex;gap:4px;align-items:center}}
.scroll{{padding:118px 16px 32px}}
.ttl{{font-family:MO;font-size:32px;line-height:39px;color:{T['text']}}}
.by{{font-size:13px;line-height:18px;margin-top:4px;margin-bottom:24px}}
.photo{{height:262px;margin:0 -16px;background-size:cover;background-position:center}}
p{{font-size:17px;line-height:22px;margin:16px 0}}
.cap{{font-size:12px;line-height:16px;margin-top:8px}}
.yr{{margin-bottom:24px}}
.y{{font-family:MO;font-size:21px;line-height:26px}}
.yp{{font-size:13px;line-height:18px;margin-top:2px}}
.yt{{font-size:15px;line-height:20px;margin-top:6px}}
.yph{{height:150px;border-radius:12px;margin-top:8px;background-size:cover;background-position:center}}
.lab{{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}}
"""


def build():
    cells = [
        (ficha(), '<b>La ficha.</b> «Abrió en 1998» lleva su flecha a la derecha solo si el negocio escribió su historia. Sin historia, se queda como hoy, sin flecha. (Aquí va iluminado para que se vea dónde.)'),
        (option_a(), '<b>A · Una nota.</b> Entra desde la derecha, como una lista. Fotos de orilla a orilla y el texto como lo escribe el negocio, igual que la nota de una lista (la misma pieza).'),
        (option_b(), '<b>B · Por años.</b> Cada momento con su año, dónde y una foto. Más ordenado, pero obliga a partir la historia en pedazos y a tener fotos de cada época.'),
    ]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>La historia del lugar · «Abrió en» abre una pantalla</h1><div class="grid">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'historia.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 80 + 20
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},1400', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', OUT)


if __name__ == '__main__':
    build()
