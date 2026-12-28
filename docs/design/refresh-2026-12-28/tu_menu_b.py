"""«Tu menú» como quedó construido (Parco, 28 dic 2026, opción B sin el botón grande): los cinco momentos del día, con las
medidas de app/hoy.tsx (titular 21/26 a dos tonos, platillos en una frase y acciones en texto de 15)."""
import re
import subprocess

import despues as D
from despues import T, nw

OUT = D.ROOT / 'docs/design/refresh-tu-menu-b-2026-12-28.png'


def block(lead, rest, below, actions):
    acts = ''.join(f'<span style="color:{T["accent"] if tone else T["sec"]};font-weight:{700 if tone else 400}">{label}</span>'
                   for label, tone in actions)
    return (f'<div class="glabel" style="color:{T["sec"]}">Tu menú</div>'
            f'<div class="group pad" style="background:{T["surface"]};border:1px solid {T["line"]}">'
            f'<div class="h"><span style="color:{T["text"]}">{lead}</span> <span style="color:{T["mute"]}">{nw(rest)}</span></div>'
            f'{below}{f"<div class=a>{acts}</div>" if acts else ""}</div>')


def sub(text):
    return f'<div class="s" style="color:{T["sec"]}">{nw(text)}</div>'


CASES = [
    ('Sin publicar, con un menú anterior',
     block('Hoy todavía', 'no publicas.',
           f'<div class="l" style="color:{T["mute"]}">La última vez · domingo 27</div><div class="d" style="color:{T["text"]}">Sopa de fideo, arroz rojo y 3&nbsp;más</div>',
           [('Usar el último menú', 1), ('Hoy no abro', 0)])),
    ('Publicado', block('Ya lo ven.', 'Menú del día · $85', sub('Sopa de fideo, arroz rojo y 3 más'), [('Se acabó algo', 0), ('Compartir', 0)])),
    ('Publicado, con algo que se acabó',
     block('Ya lo ven.', 'Menú del día · $85', sub('Sopa de fideo, arroz rojo y 3 más · 1 se acabó'), [('Se acabó algo', 0), ('Compartir', 0)])),
    ('Programado', block('Sale solo', 'a las 12:00.', sub('Sopa de fideo, arroz rojo y 3 más'), [('Cambiar', 1)])),
    ('Sin ningún menú', block('Aquí sale', 'tu menú de hoy.', sub('Toma una foto de tu menú o escríbelo, y quienes están cerca te encuentran.'),
                              [('Crear menú', 1), ('Hoy no abro', 0)])),
    ('Hoy cierras', block('Hoy cierras.', 'Mañana te vuelven a buscar.', sub('Avisaste «Hoy no abrimos» a quienes te siguen.'), [])),
    ('Nombre largo', block('Ya lo ven.', 'Comida corrida de los viernes · $1,250',
                           sub('Chiles en nogada, sopa de flor de calabaza y 9 más'), [('Se acabó algo', 0), ('Compartir', 0)])),
]

CSS = D.CSS + f"""
.grid{{grid-template-columns:repeat(4,393px)}}
.col{{background:{T['bg']};border-radius:32px;padding:4px 16px 24px}}
.case{{font-size:13px;line-height:18px;color:#4A4843;margin:0 0 8px 4px}}
.h{{font-size:21px;line-height:26px}}
.s{{font-size:13px;line-height:18px;margin-top:2px}}
.l{{font-size:13px;line-height:18px;margin-top:12px}}
.d{{font-size:15px;line-height:20px;margin-top:2px}}
.a{{display:flex;gap:24px;font-size:15px;line-height:20px;padding:16px 0 0}}
"""


def build():
    cells = ''.join(f'<div><div class="case">{case}</div><div class="col">{html}</div></div>' for case, html in CASES)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>«Tu menú» en Hoy · como quedó</h1>'
            f'<div class="intro">{nw("Opción B sin el botón grande, en oscuro. Lo que se espera va en naranja; lo demás, en gris.")}</div>'
            f'<div class="grid">{cells}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'tu_menu_b.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 4 + 40 * 3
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
