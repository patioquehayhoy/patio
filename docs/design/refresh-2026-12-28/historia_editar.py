"""Dónde se escribe la historia del lugar (28 dic 2026): «Editar mi negocio» → «Tu historia» y el editor,
como están construidos (app/perfil-editar.tsx, app/historia-editar.tsx). Oscuro, 393×852."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/historia-donde-se-escribe-2026-12-28.png'
PHOTO = 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=1200&h=900&fit=crop&q=75'


def nav(title):
    return (f'<div class="nav">{ic("chevron-back", 24, T["text"])}<div class="nt" style="color:{T["text"]}">{title}</div>'
            f'<div style="width:24px"></div></div>')


def field(label, value, mute=False):
    color = T['mute'] if mute else T['text']
    return f'<div class="f"><div class="fl" style="color:{T["text"]}">{label}</div><div class="fv" style="background:{T["fill"]};color:{color}">{value}</div></div>'


def editar():
    box = lambda inner: f'<div class="box" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'
    identity = box(field('Nombre', 'Fondita Dev') + field('Descripción', 'Cocina de barrio de la mañana a la noche') + field('Año en que abriste', '1998'))
    row = (f'<div class="row"><div class="tx"><div class="rowt" style="color:{T["text"]}">{nw("Cuenta cómo empezó tu negocio")}</div>'
           f'<div class="rs" style="color:{T["sec"]}">{nw("Opcional. La gente la ve al tocar «Abrió en» en tu ficha.")}</div></div>'
           f'{ic("chevron-forward", 16, T["mute"])}</div>')
    return (f'<div class="ph" style="background:{T["bg"]}">{nav("")}<div class="sc">'
            f'<div class="gl" style="color:{T["text"]}">identidad</div>{identity}'
            f'<div class="gl" style="color:{T["text"]}">tu historia</div><div class="hot">{box(row)}</div>'
            f'<div class="gl" style="color:{T["text"]}">tu menú</div>'
            f'<div class="help" style="color:{T["sec"]}">{nw("Así sabemos cada cuándo recordarte. Se guarda en cuanto lo eliges.")}</div>'
            f'</div></div>')


def editor():
    s, t, m = T['sec'], T['text'], T['mute']
    return (f'<div class="ph" style="background:{T["bg"]}"><div class="nav">{ic("chevron-back", 24, t)}<div style="flex:1"></div>'
            f'<div style="color:{T["accent"]};font-weight:700;font-size:16px">Listo</div></div><div class="sc ed">'
            f'<div class="ttl" style="color:{t}">Desde 1998</div><div class="by" style="color:{s}">Fondita Dev · Roma Norte</div>'
            f'<p style="color:{t}">{nw("Empezamos con cuatro mesas en la cochera de mi mamá. Los bisquets eran para la familia y los vecinos los empezaron a pedir.")}</p>'
            f'<div class="photo" style="background-image:url({PHOTO})"></div>'
            f'<div class="yr"><span style="color:{t}">2009</span></div>'
            f'<p style="color:{t}">{nw("Nos cambiamos a la esquina, donde seguimos.")}<span class="caret" style="background:{T["accent"]}"></span></p>'
            f'<div class="adds" style="color:{s}"><span>{ic("add", 20, s)} Año</span><span>{ic("add", 20, s)} Foto</span></div>'
            f'</div></div>')


CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(2,393px);gap:40px;align-items:start}}
.ph{{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden}}
.nav{{height:44px;margin-top:54px;padding:0 16px;display:flex;align-items:center}}
.nt{{flex:1;text-align:center;font-size:17px;line-height:22px;font-weight:700}}
.sc{{padding:0 16px}}
.gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}
.box{{border-radius:18px;padding:12px}}
.f+.f{{margin-top:16px}}.fl{{font-size:13px;line-height:18px;font-weight:700;margin-bottom:6px}}
.fv{{border-radius:12.5px;padding:15px 12px;font-size:16px;line-height:20px}}
.row{{display:flex;align-items:center;gap:12px}}.tx{{flex:1}}
.rowt{{font-size:16px;line-height:21px}}.rs{{font-size:13px;line-height:18px;margin-top:2px}}
.hot .box{{outline:2px solid {T['accent']};outline-offset:3px}}
.help{{font-size:15px;line-height:20px;margin:4px 0 0}}
.yr{{display:flex;justify-content:space-between;align-items:center;margin-top:24px;font-family:MO;font-size:21px;line-height:26px}}
.q{{font-family:NM;font-size:15px;line-height:20px}}
.q2{{font-size:15px;line-height:20px;margin-top:8px}}
p{{font-size:17px;line-height:22px;margin:12px 0 0}}
.photo{{height:295px;margin:24px -16px 0;background-size:cover;background-position:center}}
.adds{{display:flex;gap:24px;margin-top:24px;font-size:15px;line-height:20px}}.adds span{{display:flex;align-items:center;gap:4px}}
.bar{{position:absolute;left:0;right:0;bottom:0;padding:12px 16px 34px}}
.btn{{height:50px;border-radius:12.5px;color:#fff;font-weight:700;font-size:17px;display:flex;align-items:center;justify-content:center}}

.ttl{{font-family:MO;font-size:32px;line-height:39px;margin-top:4px}}.by{{font-size:13px;line-height:18px;margin-top:4px}}
.caret{{display:inline-block;width:2px;height:20px;vertical-align:-4px;margin-left:1px}}
.lab{{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}}
"""


def build():
    cells = [(editar(), '<b>Editar mi negocio.</b> Debajo de «Identidad», donde ya está el año en que abriste, va «Tu historia». (El contorno naranja solo marca dónde.)'),
             (editor(), '<b>Al tocarla.</b> Escribes sobre la página como la verá la gente y se guarda sola. «+ Año» y «+ Foto» agregan al final; una foto se quita al tocarla.')]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Dónde se escribe la historia</h1><div class="grid">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'historia_editar.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 2 + 40 + 20
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=4000', f'--window-size={width},1300', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={OUT}', f'--window-size={width},{height}',
                    '--virtual-time-budget=4000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', OUT)


if __name__ == '__main__':
    build()
