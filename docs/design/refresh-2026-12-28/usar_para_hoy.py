"""«Publicar hoy así» en Menús (auditoría del 28 dic 2026): el «···» de un menú anterior lo publicaba de un toque, y
«Editar menú» ya hacía lo mismo pasando por el editor. Antes y después, con las medidas de components/action-sheet.tsx."""
import re
import subprocess

import despues as D
from despues import T, ic

OUT = D.ROOT / 'docs/design/usar-para-hoy-2026-12-28.png'
MENU_BG = '#26272C'


def sheet(options):
    rows = []
    for item in options:
        if item == '---':
            rows.append(f'<div class="sec" style="color:{T["sec"]}">organizar</div>')
            continue
        label, icon, tone = item
        color = '#FF453A' if tone == 'danger' else T['text']
        mark = 'font-weight:700' if tone == 'new' else ''
        rows.append(f'<div class="opt" style="color:{color};{mark}"><span>{label}</span>{ic(icon, 18, color)}</div>')
    return (f'<div class="sheet" style="background:{MENU_BG};border:1px solid rgba(255,255,255,.2)">'
            f'<div class="ttl" style="color:{T["sec"]}">Menú del día · domingo 27</div>{"".join(rows)}</div>')


def phone(options, note):
    row = (f'<div class="row" style="background:{T["surface"]};border:1px solid {T["line"]}"><div class="date" style="background:{T["fill"]};color:{T["text"]}">'
           f'<b>27</b><small>dic</small></div><div><div style="color:{T["text"]};font-weight:700">Menú del día</div>'
           f'<div style="color:{T["sec"]};font-size:13px">5 platillos</div></div>{ic("ellipsis-horizontal", 20, T["sec"])}</div>')
    return (f'<div><div class="ph" style="background:{T["bg"]}"><div class="gl" style="color:{T["sec"]}">esta semana</div>{row}{sheet(options)}</div>'
            f'<div class="cap">{note}</div></div>')


BEFORE = [('Publicar hoy así', 'checkmark-done-outline', ''), ('Editar menú', 'create-outline', ''), '---',
          ('Renombrar', 'pencil', ''), ('Seleccionar varios', 'checkmark-circle-outline', ''), ('Eliminar', 'trash-outline', 'danger')]
AFTER = [('Usar para hoy', 'create-outline', ''), '---',
         ('Renombrar', 'pencil', ''), ('Seleccionar varios', 'checkmark-circle-outline', ''), ('Eliminar', 'trash-outline', 'danger')]

CSS = D.CSS + f"""
.grid{{grid-template-columns:repeat(2,393px)}}
.ph{{width:393px;height:560px;border-radius:44px;position:relative;padding:40px 16px 0;overflow:hidden}}
.gl{{font-size:13px;line-height:18px;font-weight:700;margin:0 0 8px 12px}}
.row{{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;font-size:16px;line-height:21px}}
.row>div:nth-child(2){{flex:1}}
.date{{width:44px;height:44px;border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}}
.date b{{font-size:17px}}.date small{{font-size:11px}}
.sheet{{position:absolute;right:16px;top:118px;width:260px;border-radius:18px;padding:5px 0}}
.ttl{{font-size:12px;line-height:16px;font-weight:700;text-align:center;padding:9px 16px}}
.opt{{display:flex;justify-content:space-between;align-items:center;min-height:46px;padding:0 16px;font-size:15px;line-height:20px;font-weight:500}}
.sec{{font-size:13px;line-height:18px;font-weight:700;padding:10px 16px 4px;border-top:1px solid rgba(255,255,255,.12)}}
.cap{{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}}
"""


def build():
    cells = (phone(BEFORE, '<b>Antes.</b> «Publicar hoy así» lo publica de un toque, sin mirarlo: puede mandar a alguien por un guisado que ya no hay. «Editar menú» hace lo mismo pasando por el editor.')
             + phone(AFTER, '<b>Después.</b> Una sola: «Usar para hoy» abre el editor con ese menú. Quitas lo que no hay, cambias un precio y publicas, igual que «Usar el último menú» en Hoy.'))
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>Menús · el «···» de un menú anterior</h1>'
            f'<div class="grid">{cells}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'usar_para_hoy.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 2 + 40
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=3000', f'--window-size={width},1200', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=3000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', OUT)


if __name__ == '__main__':
    build()
