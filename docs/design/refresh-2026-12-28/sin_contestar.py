"""«Contestar» desde Hoy (Parco, 28 dic 2026: «que se anclen directo a las que faltan por contestar… y si ya las abre o
ve, ¿se deseleccionan?»). Actividad abre en «Sin contestar», con la primera lista para escribir; contestar la saca de la
lista y Hoy baja la cuenta. Ver no la quita: verla no es contestarla."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/sin-contestar-2026-12-28.png'
t, sec, mute, acc = T['text'], T['sec'], T['mute'], T['accent']


def nav():
    return (f'<div class="nav">{ic("chevron-back", 24, t)}<div class="nt" style="color:{t}">Actividad</div><div style="width:24px"></div></div>')


def seg(pending):
    other = f'Sin contestar · {pending}' if pending else 'Sin contestar'
    return (f'<div class="seg" style="background:{T["fill"]}"><div class="sc" style="color:{sec}">Todo</div>'
            f'<div class="sc on" style="background:#636366;color:{t}">{other}</div></div>')


def stars(n):
    return ''.join(ic('star' if i < n else 'star-outline', 12, acc if i < n else mute) for i in range(5))


def review(name, initial, n, text, when, composer=False, reply=None):
    comp = (f'<div class="comp" style="border:1px solid {T["line"]}"><span style="color:{mute}">Responder a {name}</span>'
            f'{ic("arrow-up-circle", 28, acc)}</div>') if composer else ''
    rep = f'<div class="rep" style="color:{sec}"><b style="color:{t}">Fondita Doña Lupe</b> {reply}</div>' if reply else ''
    return (f'<div class="rv"><div class="av" style="background:#2E2F34;color:{sec}">{initial}</div><div style="flex:1">'
            f'<div class="rvt"><b style="color:{t}">{name}</b><span style="color:{t}"> calificó tu menú</span>&nbsp;<span style="color:{mute}">{when}</span></div>'
            f'<div class="st">{stars(n)}</div><div class="tx" style="color:{t}">{nw(text)}</div>{rep}</div></div>{comp}')


def phone(inner, toast=''):
    return (f'<div class="ph" style="background:{T["bg"]}"><div style="height:54px"></div>{nav()}<div class="c">{inner}</div>{toast}</div>')


def group(inner):
    return f'<div class="g" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'


R1 = ('pilar.nav', 'P', 5, 'La sopa de fideo como la de mi abuela. Volvemos el jueves.', 'Hoy')
R2 = ('Jorge Hernández Villaseñor', 'J', 3, 'Rico pero tardaron casi 40 minutos en traer el plato fuerte.', '2d')

CSS = D.CSS + """
.grid{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px;align-items:start}
.ph{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden}
.nav{height:44px;padding:0 16px;display:flex;align-items:center}.nt{flex:1;text-align:center;font-size:17px;line-height:22px;font-weight:700}
.c{padding:8px 16px 0}.g{border-radius:18px;margin-top:24px;overflow:hidden}
.seg{display:flex;padding:2px;border-radius:11px;height:44px}.sc{flex:1;text-align:center;font-size:15px;line-height:20px;padding:10px 0;border-radius:9px}.sc.on{font-weight:700}
.rv{display:flex;gap:12px;padding:12px}.av{width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;flex:none}
.rvt{font-size:15px;line-height:20px}.rvt b{font-weight:700}.st{display:flex;gap:2px;margin-top:4px}.tx{font-size:15px;line-height:20px;margin-top:4px}
.rep{font-size:15px;line-height:20px;margin-top:8px}.rep b{font-weight:700}
.comp{margin:0 12px 12px 68px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:space-between;padding:0 8px 0 16px;font-size:15px}
.empty{display:flex;flex-direction:column;align-items:center;text-align:center;margin-top:120px;gap:8px}
.et{font-size:21px;line-height:26px}
.toast{position:absolute;left:16px;right:16px;bottom:40px;border-radius:22px;padding:12px 16px;font-size:15px;line-height:20px;display:flex;gap:8px;align-items:center}
.lab{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}.lab b{display:block;font-size:17px;line-height:22px;color:#141310}
"""


def build():
    toast = (f'<div class="toast" style="background:#2C2C30;color:{t};border:1px solid rgba(255,255,255,0.2)">'
             f'{ic("checkmark-circle", 20, acc)}Respuesta publicada · te falta 1</div>')
    cells = [
        (phone(seg(2) + group(review(*R1, composer=True) + review(*R2))),
         '<b>1 · Tocas «Contestar» en Hoy.</b> Actividad abre en «Sin contestar», sin los me gusta, y la primera ya tiene su campo listo para escribir.'),
        (phone(seg(1) + group(review(*R2, composer=True)), toast),
         '<b>2 · Contestas.</b> Esa sale de la lista y la siguiente queda lista. En Hoy, «Contesta 2 reseñas» pasa a «Contesta a Jorge…». Verla sin contestar no la quita.'),
        (phone(seg(0) + f'<div class="empty">{ic("chatbubble-outline", 32, mute)}<div class="et" style="color:{t}">Contestaste todas.</div>'
               f'<div class="tx" style="color:{sec}">Las nuevas llegan aquí.</div></div>'),
         '<b>3 · No queda ninguna.</b> El pendiente se va de Hoy. «Todo» sigue teniendo tus reseñas con su respuesta y los me gusta.'),
    ]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Contestar desde Hoy</h1><div class="intro">Visto y contestado son dos cosas: lo nuevo se apaga al verlo; lo que falta por contestar se queda hasta que contestas, como «Sin responder» en Google.</div>'
            f'<div class="grid">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'sin_contestar.html'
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
