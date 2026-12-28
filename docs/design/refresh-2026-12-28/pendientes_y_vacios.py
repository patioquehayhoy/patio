"""Dos dudas de Parco (28 dic 2026): el ícono de cada pendiente «queda volando» y los vacíos no quedan al centro."""
import re, subprocess
import despues as D
from despues import T, ic, nw
OUT = D.ROOT / 'docs/design/pendientes-y-vacios-2026-12-28.png'
t, sec, mute, acc, line, surf, fill = T['text'], T['sec'], T['mute'], T['accent'], T['line'], T['surface'], T['fill']

PEND = [('chatbubble-outline', 'Contesta 2 reseñas', 'Jorge Hernández Villaseñor: «Rico pero tardaron casi 40 minutos en traer el plato fuerte.»', 'Contestar', True),
        ('arrow-redo-outline', 'Comparte tu menú', 'Tus primeros días, compartirlo te trae a más gente.', 'Compartir', False),
        ('calendar-outline', 'Deja listo lo de mañana', 'Sale solo el martes a las 12:00.', 'Preparar', False)]

def rows(tile):
    out = ''
    for icon, title, detail, action, first in PEND:
        lead = (f'<div class="tile" style="background:{fill}">{ic(icon, 22, sec)}</div>' if tile
                else f'<div class="bare">{ic(icon, 22, mute)}</div>')
        out += (f'<div class="row">{lead}<div class="copy"><div class="sen" style="color:{t}">{title}</div>'
                f'<div class="det" style="color:{sec}">{nw(detail)}</div>'
                f'<div class="act" style="color:{acc if first else sec};font-weight:{700 if first else 400}">{action}</div></div></div>')
    return out

def hoy(tile):
    head = (f'<div class="kick" style="color:{sec}">Lunes 28 de diciembre</div>'
            f'<div class="big" style="color:{t}">86 <span style="color:{sec};font-size:21px">personas</span></div>'
            f'<div class="det" style="color:{sec}">abrieron tu ficha hoy · contra 64 de un lunes normal</div>')
    return (f'<div class="ph"><div style="height:54px"></div><div class="c">{head}'
            f'<div class="gl" style="color:{t}">Lo de hoy</div><div class="g">{rows(tile)}</div></div></div>')

def tabbar():
    return (f'<div class="tabs" style="background:rgba(30,31,36,.72);border:1px solid rgba(255,255,255,.2)">'
            f'{ic("today-outline", 22, sec)}{ic("book", 22, acc)}{ic("storefront-outline", 22, sec)}</div>')

def empty(centered):
    body = (f'{ic("book-outline", 32, mute)}<div class="vt" style="color:{t}">{nw("Aquí se guardan tus menús.")}</div>'
            f'<div class="va" style="color:{acc}">Crear menú</div>')
    top = 'top:0;bottom:0' if centered else 'top:0;height:420px'
    return (f'<div class="ph"><div style="height:54px"></div><div class="c"><div style="font-family:MO;font-size:32px;line-height:39px;color:{t}">Menús</div></div>'
            f'<div class="zona"><div class="vac" style="{top}">{body}</div>'
            + ('' if centered else '') + f'</div>{tabbar()}'
            + f'<div class="mid"></div></div>')

CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(2,393px);gap:40px;margin-top:24px}}
.ph{{width:393px;height:852px;border-radius:44px;background:{T['bg']};overflow:hidden;position:relative}}
.c{{padding:8px 16px 0}}.kick{{font-size:13px;line-height:18px;font-weight:700;height:44px;display:flex;align-items:center;padding-left:12px}}
.big{{font-size:56px;line-height:64px;padding-left:12px}}.c>.det{{padding-left:12px}}
.gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}
.g{{border-radius:18px;background:{surf};border:1px solid {line};overflow:hidden}}
.row{{display:flex;gap:12px;padding:12px}}.tile{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}}
.bare{{width:44px;flex:none;display:flex;justify-content:center;padding-top:0}}
.copy{{flex:1}}.sen{{font-size:16px;line-height:21px}}.det{{font-size:13px;line-height:18px;margin-top:2px}}.act{{font-size:15px;line-height:20px;margin-top:8px}}
.zona{{position:absolute;left:0;right:0;top:157px;bottom:110px}}
.vac{{position:absolute;left:32px;right:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px}}
.vt{{font-size:21px;line-height:26px;margin-top:4px}}.va{{font-size:16px;line-height:21px;font-weight:700}}
.tabs{{position:absolute;left:72px;right:72px;bottom:34px;height:56px;border-radius:28px;display:flex;justify-content:space-around;align-items:center}}
.lab{{margin-top:16px;font-size:15px;line-height:20px;color:#4A4843;width:393px}}.lab b{{display:block;color:#141310;font-size:17px;line-height:22px}}
h2{{margin-top:48px}}
"""
cells1 = [(hoy(False), '<b>Ahora · el ícono suelto</b> Un dibujo de 22 sin nada alrededor, arriba a la izquierda: no lo sostiene nada y se siente volando.'),
          (hoy(True), '<b>Propuesta · en su recuadro de 44</b> El recuadro gris de todas las filas del sistema (Ajustes, Dónde vendes): el texto empieza en 84, como en toda la app.')]
cells2 = [(empty(False), '<b>Ahora · en un bloque de 420 desde arriba</b> Queda en el tercio de arriba: no fue intencional, el vacío mide lo mismo en cualquier pantalla.'),
          (empty(True), '<b>Propuesta · al centro de lo que queda</b> Entre el título y la barra de abajo, como el vacío de Apple. Igual en Menús, Actividad, Patios, una lista y los demás.')]
grid = lambda cells: '<div class="grid">' + ''.join(f'<div>{p}<div class="lab">{c}</div></div>' for p, c in cells) + '</div>'
html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
        f'<h1>Lo de hoy y los vacíos</h1><h2>El ícono de cada pendiente</h2>{grid(cells1)}<h2>Un vacío, al centro</h2>{grid(cells2)}'
        '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
page = D.HERE / 'pv.html'; page.write_text(html)
width = 48*2 + 393*2 + 40 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
