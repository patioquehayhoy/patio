"""Editar mi negocio desde cero (Parco, 28 dic 2026: «demasiado tedioso… demasiado texto descriptivo… descuadrados
los párrafos»). Antes (captura web) y dos conceptos en 393×852, oscuro, con casos largos (colonia de 34 letras):
A · como «Editar perfil» de Instagram y Ajustes de iOS: un índice de filas con su valor; cada una abre lo suyo.
B · una sola página corta: sin textos de ayuda, horario resumido que se abre ahí mismo, pagos como opciones."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/editar-negocio-2026-12-28.png'
BEFORE = D.ROOT / 'docs/design/editar-negocio-2026-12-28/antes/editar-1.png'
PHOTO = 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=1200&h=700&fit=crop&q=75'


def nav(title, right=''):
    return (f'<div class="nav">{ic("chevron-back", 24, T["text"])}<div class="nt" style="color:{T["text"]}">{title}</div>'
            f'<div class="nr" style="color:{T["accent"]}">{right}</div></div>')


def box(inner, pad=False):
    return f'<div class="box{" pd" if pad else ""}" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'


def row(title, value, chevron=True, value_tone=None):
    v = f'<div class="rv" style="color:{value_tone or T["sec"]}">{nw(value)}</div>' if value else ''
    ch = ic('chevron-forward', 16, T['mute']) if chevron else ''
    return f'<div class="row"><div class="rx"><div class="rtt" style="color:{T["text"]}">{title}</div>{v}</div>{ch}</div>'


def label(text):
    return f'<div class="gl" style="color:{T["text"]}">{text}</div>'


def head(accent=True):
    logo = f'<div class="logo" style="background:#F2612F;border:3px solid {T["bg"]}">FD</div>'
    return (f'<div class="hero" style="background-image:url({PHOTO})">{logo}</div>'
            f'<div class="photoacts"><span style="color:{T["accent"] if accent else T["sec"]};font-weight:{700 if accent else 400}">Cambiar foto</span><span style="color:{T["sec"]}">Cambiar logo</span></div>')


def option_a():
    sec = T['sec']
    return (f'<div class="ph" style="background:{T["bg"]}">{nav("Editar negocio")}<div class="sc">{head()}'
            + box(row('Nombre', 'Fondita Dev') + row('Descripción', 'Cocina de barrio de la mañana a la noche')
                  + row('Abrió en', '1998') + row('Su historia', 'Agregar', value_tone=T['accent']))
            + label('en tu ficha')
            + box(row('Dónde vendes', 'Álvaro Obregón 120, Jardines del Pedregal de San Ángel')
                  + row('Horario', 'Lunes a sábado, 8:00 – 16:00 · domingo cierra')
                  + row('Cómo cobras', 'Efectivo, tarjeta y transferencia')
                  + row('WhatsApp', '55 1234 5678'))
            + f'</div></div>')


def option_b():
    t, sec, m = T['text'], T['sec'], T['mute']
    field = lambda l, v, tone=None: (f'<div class="fr"><div class="fl2" style="color:{sec}">{l}</div>'
                                     f'<div class="fv2" style="color:{tone or t}">{nw(v)}</div></div>')
    chip = lambda txt, on: (f'<span class="chip" style="{"background:" + T["accent"] + ";color:#fff" if on else "border:1px solid " + T["line"] + ";color:" + t}">{txt}</span>')
    return (f'<div class="ph" style="background:{T["bg"]}">{nav("Editar negocio", "Listo")}<div class="sc">{head(False)}'
            + box(field('Nombre', 'Fondita Dev') + field('Descripción', 'Cocina de barrio de la mañana a la noche')
                  + field('Abrió en', '1998') + field('Dirección', 'Álvaro Obregón 120, Jardines del Pedregal de San Ángel'), pad=True)
            + label('horario')
            + box(f'<div class="sum"><span style="color:{t}">Lunes a sábado, 8:00 – 16:00</span>{ic("chevron-down", 16, m)}</div>'
                  f'<div class="sub2" style="color:{sec}">Domingo cierra</div>', pad=True)
            + label('cómo cobras')
            + f'<div class="chips">{chip("Efectivo", True)}{chip("Tarjeta", True)}{chip("Transferencia", True)}</div>'
            + f'</div></div>')


CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(3,393px);gap:40px;align-items:start}}
.ph{{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden}}
.shot{{width:393px;height:852px;border-radius:44px;overflow:hidden;background-size:393px auto;background-position:top}}
.nav{{height:44px;margin-top:54px;padding:0 16px;display:flex;align-items:center}}
.nt{{flex:1;text-align:center;font-size:17px;line-height:22px;font-weight:700}}
.nr{{width:44px;text-align:right;font-weight:700;font-size:16px}}
.sc{{padding:8px 16px 0}}
.hero{{height:170px;border-radius:12px;background-size:cover;background-position:center;position:relative}}
.logo{{position:absolute;left:12px;bottom:-22px;width:56px;height:56px;border-radius:14px;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:17px}}
.photoacts{{display:flex;justify-content:flex-end;gap:24px;font-size:15px;line-height:20px;margin-top:8px;height:20px}}
.box{{border-radius:18px;margin-top:24px;overflow:hidden}}.box.pd{{padding:12px}}
.gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 -16px 12px}}
.row{{display:flex;align-items:center;gap:12px;padding:12px}}.rx{{flex:1}}
.rtt{{font-size:16px;line-height:21px}}.rv{{font-size:13px;line-height:18px;margin-top:2px}}
.fr+.fr{{margin-top:16px}}.fl2{{font-size:13px;line-height:18px;font-weight:700}}.fv2{{font-size:16px;line-height:21px;margin-top:2px}}
.sum{{display:flex;justify-content:space-between;align-items:center;font-size:16px;line-height:21px}}.sub2{{font-size:13px;line-height:18px;margin-top:2px}}
.chips{{display:flex;gap:8px;flex-wrap:wrap;margin-top:24px}}.chip{{height:44px;padding:0 16px;border-radius:11px;display:flex;align-items:center;font-size:15px}}
.lab{{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}}
"""


def build():
    cells = [
        (f'<div class="shot" style="background-image:url(file://{BEFORE})"></div>',
         '<b>Antes.</b> Un párrafo de ayuda bajo cada cosa, la foto en una caja enorme, el horario abierto día por día y los textos a tres orillas distintas (16, 28 y 12).'),
        (option_a(), '<b>A · Un índice, como «Editar perfil» de Instagram y Ajustes de iOS.</b> La foto con su logo arriba y cada dato en una fila con su valor; tocarla abre solo eso.'),
        (option_b(), '<b>B · Una sola página corta.</b> Lo mismo de antes sin ayudas: los datos se escriben ahí, el horario en un renglón que se abre y los pagos como opciones.'),
    ]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Editar mi negocio · desde cero</h1><div class="grid">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'editar_negocio.html'
    page.write_text(html)
    width = 48 * 2 + 393 * 3 + 80 + 20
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
