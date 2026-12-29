"""Interruptor Mensual/Anual: A, el Segmented que tiene la app (gris elevado en oscuro, blanco en claro); B, lo
elegido al revés del fondo (blanco en oscuro, tinta en claro), como Higgsfield. Mismo arriba de la pantalla de Plan,
en oscuro y en claro. Si se elige B, cambia la pieza en toda la app: Hoy («Hoy · Semana»), Reseñas y Equipo."""
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FONTS = ROOT / 'assets/fonts/prueba'
OUT = ROOT / 'docs/design/planes-interruptor-2026-12-29.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

DARK = dict(bg='#0A0B0D', surface='#1B1C20', text='#F8F8F5', sec='rgba(248,248,245,0.7)', accent='#FF6A3D',
            line='rgba(255,255,255,0.12)', fill='rgba(118,118,128,0.24)', raised='#636366', inv='#F8F8F5', invText='#111214')
LIGHT = dict(bg='#F8F8F5', surface='#FFFFFF', text='#111214', sec='#4A4A47', accent='#F2612F',
             line='rgba(0,0,0,0.12)', fill='rgba(118,118,128,0.12)', raised='#FFFFFF', inv='#111214', invText='#FFFFFF')


def top(t, option):
    on_bg, on_fg = (t['raised'], t['text']) if option == 'A' else (t['inv'], t['invText'])
    shadow = '0 1px 3px rgba(0,0,0,.12)' if (option == 'A' and t is LIGHT) else 'none'
    seg = (f'<div class="seg" style="background:{t["fill"]}"><span style="color:{t["sec"]}">Mensual</span>'
           f'<span style="background:{on_bg};color:{on_fg};font-weight:700;box-shadow:{shadow}">Anual · ahorras $178</span></div>')
    tile = lambda n, p, s, on=False: (f'<div class="tile" style="background:{t["surface"]};border-color:{t["accent"] if on else t["line"]}">'
                                      f'<b style="color:{t["accent"] if on else t["text"]}">{n}</b><span class="tp">{p}</span>'
                                      f'<span class="ts" style="color:{t["sec"]}">{s}</span></div>')
    return (f'<div class="ph" style="background:{t["bg"]};color:{t["text"]}"><div class="title">Llega a quien come cerca'
            f' y&nbsp;todavía no te&nbsp;conoce.</div>{seg}<div class="tiles">{tile("Gratis", "$0", "siempre")}'
            f'{tile("Pro", "$890", "al año", True)}{tile("3 días", "$49", "una vez")}</div></div>')


CAPS = {
    'A': ('A · El que tiene la app hoy', 'Lo elegido sube en gris en oscuro y en blanco en claro. Es la misma pieza de Hoy, Reseñas y&nbsp;Equipo.'),
    'B': ('B · Al revés del fondo, como Higgsfield', 'Lo elegido va en blanco en oscuro y en tinta en claro. Se lee más fuerte; cambia también en Hoy, Reseñas y&nbsp;Equipo.'),
}


def page():
    cells = ''
    for opt in 'AB':
        t, d = CAPS[opt]
        cells += f'<div class="col"><div class="cap"><b>{t}</b>{d}</div>{top(DARK, opt)}{top(LIGHT, opt)}</div>'
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Regular.otf');font-weight:400}}
@font-face{{font-family:NM;src:url('file://{FONTS}/NeueMontreal-Semibold.otf');font-weight:700}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#E6E4DE;font-family:NM;padding:40px;width:906px;font-variant-numeric:tabular-nums}}
h1{{font-size:28px;line-height:34px;font-weight:700;color:#141310;margin-bottom:24px}}
.grid{{display:grid;grid-template-columns:repeat(2,393px);gap:40px}}
.cap{{font-size:15px;line-height:20px;color:#4A4843;min-height:84px}}.cap b{{display:block;font-size:17px;line-height:22px;color:#141310;margin-bottom:4px}}
.ph{{width:393px;padding:20px 16px 16px;border-radius:24px;margin-top:16px}}
.title{{font-size:26px;line-height:32px;font-weight:700}}
.seg{{margin-top:16px;height:32px;border-radius:8px;display:flex;padding:2px;gap:2px}}
.seg span{{flex:1;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:20px}}
.tiles{{margin-top:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.tile{{padding:12px;border-radius:18px;border:1px solid;display:flex;flex-direction:column}}
.tile b{{font-size:15px;line-height:20px;font-weight:700}}.tp{{margin-top:8px;font-size:21px;line-height:26px}}.ts{{font-size:13px;line-height:18px}}
</style></head><body><h1>Interruptor mensual / anual</h1><div class="grid">{cells}</div></body></html>"""


if __name__ == '__main__':
    html = HERE / 'planes_interruptor.html'
    html.write_text(page(), encoding='utf-8')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=5000', '--window-size=906,800', f'--screenshot={OUT}', f'file://{html}'], capture_output=True)
    print(OUT)
