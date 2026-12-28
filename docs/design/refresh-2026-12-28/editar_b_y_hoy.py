"""Dos stills (Parco, 28 dic 2026).
1 · Editar mi negocio, opción B completa, como Divan: sin «Cambiar foto» (se toca la foto o el logo y ahí mismo se cambia),
    sin textos de ayuda, sin «Cuenta». Cuatro pantallas de 393×852: arriba, al tocar la foto, en medio y abajo.
2 · Hoy: los circulitos de «Lo de hoy» parecen casillas que no se palomean y «Cuándo hay más interés» parece un botón
    que no hace nada. Antes (su captura), A (cada pendiente con su ícono, sin casilla) y B (la casilla sí se palomea)."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT_EDIT = D.ROOT / 'docs/design/editar-negocio-b-2026-12-28.png'
OUT_HOY = D.ROOT / 'docs/design/hoy-pendientes-2026-12-28.png'
SHOT_HOY = D.ROOT / 'docs/design/hoy-pendientes-2026-12-28/antes.png'
PHOTO = 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=1200&h=700&fit=crop&q=75'
t, sec, mute, acc = T['text'], T['sec'], T['mute'], T['accent']
DANGER = '#FF453A'
# Los símbolos de iOS que usa PaymentIcon, con su escala (components/payment-icon.tsx).
SCALE = {'banknote': 1, 'creditcard': 0.94, 'iphone.and.arrow.forward': 0.82}


def nav():
    return (f'<div class="e-nav">{ic("chevron-back", 24, t)}<div class="e-nt" style="color:{t}">Editar negocio</div>'
            f'<div class="e-nr" style="color:{acc}">Listo</div></div>')


def box(inner, pad=True):
    return f'<div class="e-box{" pd" if pad else ""}" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'


def label(text):
    return f'<div class="e-gl" style="color:{t}">{text}</div>'


def field(name, value, right='', first=False):
    r = f'<span class="e-fr" style="color:{sec}">{right}</span>' if right else ''
    return (f'<div class="e-f{" first" if first else ""}"><div class="e-fl" style="color:{sec}">{name}</div>'
            f'<div class="e-fvw"><span class="e-fv" style="color:{t}">{nw(value)}</span>{r}</div></div>')


def row(title, sub='', icon=None, right='', chevron='chevron-forward', lit=False, tone=None):
    lead = f'<div class="e-tile" style="background:{T["fill"]}">{ic(icon, 22, t)}</div>' if icon else ''
    s = f'<div class="e-rs" style="color:{sec}">{nw(sub)}</div>' if sub else ''
    r = f'<span class="e-rr" style="color:{sec}">{right}</span>' if right else ''
    ch = ic(chevron, 16, mute) if chevron else ''
    bg = f'background:{T["fill"]};' if lit else ''
    return (f'<div class="e-row" style="{bg}">{lead}<div class="e-rx"><div class="e-rt" style="color:{tone or t}">{title}</div>{s}</div>{r}{ch}</div>')


def cover(menu=False):
    logo = (f'<div class="e-logo" style="border:3px solid {T["bg"]}"><span>Doña<br>Lupe</span></div>')
    out = f'<div class="e-cover" style="background-image:url({PHOTO})">{logo}</div>'
    if menu:
        item = lambda txt, name, color: (f'<div class="e-mi" style="color:{color}"><span>{txt}</span>{ic(name, 20, color)}</div>')
        out += (f'<div class="e-dim"></div><div class="e-menu" style="border:1px solid rgba(255,255,255,0.2)">'
                + item('Tomar foto', 'camera-outline', t) + item('Elegir de Fotos', 'images-outline', t)
                + item('Quitar foto', 'trash-outline', DANGER) + '</div>')
    return out


def top(menu=False):
    return (f'<div class="ph" style="background:{T["bg"]}">{nav()}<div class="e-sc">{cover(menu)}'
            + label('Tu negocio')
            + box(field('Nombre', 'Fondita Doña Lupe y sus Hijas', first=True)
                  + field('Tipo de lugar', 'Fondita', 'Pedir cambio')
                  + field('Descripción', 'Cocina de barrio de la mañana a la noche, con guisados que cambian cada día')
                  + field('Abrió en', '1998'))
            + box(row('Tu historia', 'Desde 1998 · 3 fotos'), pad=False)
            + '</div></div>')


def middle():
    dots = ''.join(f'<span class="e-dot" style="{"background:" + acc + ";color:#fff" if on else "border:1px solid " + T["line"] + ";color:" + t}">{d}</span>'
                   for d, on in zip(('LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'), (1, 1, 1, 1, 1, 1, 0)))
    times = (f'<div class="e-times"><div class="e-time" style="background:{T["fill"]}"><span style="color:{sec}">Abre</span><span style="color:{t}">8:00</span></div>'
             f'<div class="e-time" style="background:{T["fill"]}"><span style="color:{sec}">Cierra</span><span style="color:{t}">16:00</span></div></div>')
    sched = (f'<div class="e-sum"><span style="color:{t}">Lunes a sábado</span><span class="e-sr" style="color:{sec}">8:00 – 16:00 {ic("chevron-up", 16, mute)}</span></div>'
             f'<div class="e-dots">{dots}</div>{times}'
             f'<div class="e-tb" style="color:{sec}">Otra hora algún día</div>')
    return (f'<div class="ph" style="background:{T["bg"]}">{nav()}<div class="e-sc" style="padding-top:0">'
            + label('Dónde vendes')
            + box(row('En mi local', 'Álvaro Obregón 120, Jardines del Pedregal de San Ángel · y 2 sucursales más', icon='storefront-outline'), pad=False)
            + label('Horario') + box(sched)
            + '</div></div>')


def bottom():
    def pay(txt, icon, on):
        mark = ic('checkmark-circle', 22, acc) if on else ic('ellipse-outline', 22, mute)
        bg = f'background:{T["fill"]};border-radius:12px;' if on else ''
        size = round(22 * SCALE[icon], 1)
        sym = f'<i class="e-sf" style="width:{size}px;height:{size}px;background:{acc if on else sec};-webkit-mask-image:url(file://{D.HERE}/sf/{icon}.png)"></i>'
        return (f'<div class="e-row" style="{bg}"><div class="e-tile">{sym}</div>'
                f'<div class="e-rx"><div class="e-rt" style="color:{acc if on else t}">{txt}</div></div>{mark}</div>')
    switch = f'<span class="e-sw" style="background:{acc}"><i></i></span>'
    return (f'<div class="ph" style="background:{T["bg"]}">{nav()}<div class="e-sc" style="padding-top:0">'
            + label('Cómo cobras')
            + box(pay('Efectivo', 'banknote', True) + pay('Tarjeta', 'creditcard', False) + pay('Transferencia', 'iphone.and.arrow.forward', True), pad=False)
            + label('Para que te transfieran')
            + box(field('CLABE o número de tarjeta', '012 180 01234567891 2', 'BBVA', first=True)
                  + field('A nombre de', 'María Guadalupe Hernández Villaseñor'))
            + label('Contacto')
            + box(field('Número', '55 1234 5678', first=True)
                  + f'<div class="e-swrow"><span style="color:{t}">Tiene WhatsApp</span>{switch}</div>')
            + f'<div class="e-end" style="color:{mute}">{nw("Correo y cerrar sesión, en Ajustes → Tu cuenta.")}</div>'
            + '</div></div>')


# ── Hoy ──
def group(inner, pad=True):
    return f'<div class="h-g{" pd" if pad else ""}" style="background:{T["surface"]};border:1px solid {T["line"]}">{inner}</div>'


def faces():
    return (f'<div class="h-faces"><i style="background:#3A3B40;color:{sec}">c</i>'
            f'<i style="background:#2E2F34;color:{sec};margin:-12px 0 0 -14px;box-shadow:0 0 0 2px {T["surface"]}">i</i></div>')


def todo(lead, title, detail, action, accent=False, done=False):
    color = mute if done else t
    title_html = f'<div class="h-tt" style="color:{color}">{title}</div>'
    det = f'<div class="h-td" style="color:{sec}">{nw(detail)}</div>' if detail else ''
    act = (f'<div class="h-ta" style="color:{acc if accent else sec};font-weight:{700 if accent else 400}">{action}</div>' if action else '')
    return f'<div class="h-todo"><div class="h-lead">{lead}</div><div style="flex:1">{title_html}{det}{act}</div></div>'


def ring(done=False):
    if done:
        return f'<span class="h-ring" style="background:{acc};border-color:{acc}">{ic("checkmark", 16, "#fff")}</span>'
    return f'<span class="h-ring" style="border-color:{mute}"></span>'


def chart(peak):
    html = D.chart()
    html = html.replace(D.two('Te buscan más de', '13:00&nbsp;a&nbsp;14:00'), D.two('Hoy te buscaron más de', '13:00&nbsp;a&nbsp;14:00'))
    html = re.sub(r'<div class="cs"[^>]*>Publica ya[^<]*</div>', '', html)
    return html + peak


def hoy(option):
    lab = lambda s: f'<div class="h-gl" style="color:{t}">{s}</div>'
    if option == 'A':
        menu_acts = f'<div class="h-acts"><span style="color:{sec}">Se acabó algo</span><span style="color:{sec}">Compartir</span></div>'
        todos = (D.two('Te faltan', '2 cosas')
                 + todo(ic('chatbubble-outline', 22, mute), 'Contesta 2 reseñas', 'La última, de pilar.nav: «La sopa de fideo como la de mi abuela»', 'Contestar', accent=True)
                 + todo(ic('calendar-outline', 22, mute), 'Deja listo lo de mañana', 'Sale solo mañana a las 10:00', 'Programar'))
    else:
        menu_acts = f'<div class="h-acts"><span style="color:{sec}">Se acabó algo</span><span style="color:{sec}">Compartir</span></div>'
        todos = (D.two('Te falta', '1 cosa')
                 + todo(ring(True), 'Contestaste 2 reseñas', '', '', done=True)
                 + todo(ring(), 'Deja listo lo de mañana', 'Sale solo mañana a las 10:00', 'Programar', accent=True))
    activity = todo(faces(), f'<span style="color:{t}">caro.mtz, ivan.rmz</span> <span style="color:{sec}">y 7 más empezaron a&nbsp;seguirte</span>', '312 seguidores', '')
    peak = (f'<div class="h-peak">{D.two("Tu mejor hora de la semana:", "sábados de 14:00 a&nbsp;15:00")}</div>')
    menu = (f'<div class="h-mh"><span style="color:{t}">Ya lo ven.</span> <span style="color:{sec}">Menú del día · $85</span></div>'
            f'<div class="h-ms" style="color:{sec}">{nw("Consomé de pollo, arroz blanco y 3 más")}</div>{menu_acts}')
    return (f'<div class="ph" style="background:{T["bg"]}"><div style="height:54px"></div><div class="h-c">'
            f'{lab("Tu menú")}{group(menu)}{lab("Lo de hoy")}{group(todos + f"<div class=h-sep></div>" + activity)}'
            f'{lab("Cuándo te buscan")}{group(chart(peak))}</div></div>')


CSS = D.CSS + f"""
.grid{{display:grid;gap:40px;margin-top:24px;align-items:start}}
.ph{{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden}}
.shotimg{{width:393px;height:852px;border-radius:44px;background-size:393px auto;background-position:top}}
.e-nav{{height:44px;margin-top:54px;padding:0 16px;display:flex;align-items:center}}
.e-nt{{flex:1;text-align:center;font-size:17px;line-height:22px;font-weight:700}}
.e-nr{{width:44px;text-align:right;font-weight:700;font-size:16px;margin-left:-20px}}
.e-sc{{padding:8px 16px 0}}
.e-cover{{height:203px;border-radius:12px;background-size:cover;background-position:center;position:relative;margin-bottom:44px}}
.e-logo{{position:absolute;left:12px;bottom:-28px;width:64px;height:64px;border-radius:16px;background:#F2612F;color:#fff;display:flex;align-items:center;justify-content:center;font-family:MO;font-size:11px;line-height:12px;text-align:center}}
.e-dim{{position:absolute;inset:0;background:rgba(0,0,0,0.45);z-index:20;border-radius:44px}}
.e-menu{{position:absolute;left:16px;top:318px;width:250px;border-radius:18px;background:#2C2C30;z-index:30;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.14)}}
.e-mi{{display:flex;justify-content:space-between;align-items:center;height:44px;padding:0 16px;font-size:17px}}
.e-box{{border-radius:18px;overflow:hidden;margin-top:24px}}.e-box.pd{{padding:12px}}
.e-gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 -16px 12px}}
.e-f{{margin-top:16px}}.e-f.first{{margin-top:0}}.e-fl{{font-size:13px;line-height:18px;font-weight:700}}
.e-fvw{{display:flex;justify-content:space-between;gap:12px;margin-top:6px}}.e-fv{{font-size:16px;line-height:21px}}.e-fr{{font-size:15px;line-height:21px;white-space:nowrap}}
.e-row{{display:flex;align-items:center;gap:12px;padding:12px}}.e-rx{{flex:1}}.e-rt{{font-size:16px;line-height:21px}}.e-rs{{font-size:13px;line-height:18px;margin-top:2px}}
.e-rr{{font-size:15px}}.e-tile{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}}
.e-sum{{display:flex;justify-content:space-between;align-items:center;font-size:16px;line-height:21px}}.e-sr{{display:flex;gap:6px;align-items:center;font-size:15px}}
.e-dots{{display:flex;justify-content:space-between;margin-top:16px}}.e-dot{{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:400}}
.e-times{{display:flex;gap:8px;margin-top:12px}}.e-time{{flex:1;height:44px;border-radius:11px;display:flex;justify-content:space-between;align-items:center;padding:0 12px;font-size:16px}}
.e-tb{{font-size:15px;line-height:20px;margin-top:16px}}
.e-chips{{display:flex;gap:8px;flex-wrap:wrap;margin-top:24px}}.e-chip{{height:44px;padding:0 16px;border-radius:11px;display:flex;align-items:center;font-size:15px}}
.e-sf{{display:block;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center}}
.e-swrow{{display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:16px}}
.e-sw{{width:51px;height:31px;border-radius:16px;position:relative}}.e-sw i{{position:absolute;right:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#fff}}
.e-end{{font-size:13px;line-height:18px;margin:24px 12px 0}}
.h-c{{padding:0 16px}}
.h-gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}.h-gl:first-child{{margin-top:8px}}
.h-g{{border-radius:18px}}.h-g.pd{{padding:12px}}
.h-mh{{font-size:21px;line-height:26px}}.h-ms{{font-size:15px;line-height:20px;margin-top:4px}}
.h-acts{{display:flex;gap:24px;margin-top:16px;font-size:15px;line-height:20px}}
.h-todo{{display:flex;gap:12px;align-items:flex-start;margin-top:16px}}
.h-lead{{width:44px;flex:none;display:flex;justify-content:center;padding-top:0}}
.h-tt{{font-size:16px;line-height:21px}}.h-td{{font-size:13px;line-height:18px;margin-top:2px}}.h-ta{{font-size:15px;line-height:20px;margin-top:8px}}
.h-ring{{width:22px;height:22px;border-radius:50%;border:1.5px solid;display:flex;align-items:center;justify-content:center}}
.h-faces{{display:flex;flex-wrap:wrap;width:44px}}.h-faces i{{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px}}
.h-sep{{height:8px}}
.h-peak{{margin-top:16px;padding-top:12px}}
.lab{{font-size:15px;line-height:20px;color:#4A4843;margin-top:12px;max-width:393px}}.lab b{{display:block;font-size:17px;line-height:22px;color:#141310}}
"""


def render(title, cells, out):
    cols = len(cells)
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>{title}</h1><div class="grid" style="grid-template-columns:repeat({cols},393px)">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'editar_b_y_hoy.html'
    page.write_text(html)
    width = 48 * 2 + 393 * cols + 40 * (cols - 1) + 20
    dom = subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=4000', f'--window-size={width},1300', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([D.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={out}', f'--window-size={width},{height}',
                    '--virtual-time-budget=4000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()
    print('ok', out)


if __name__ == '__main__':
    render('Editar mi negocio · B, completa', [
        (top(), '<b>1 · Arriba.</b> La foto y el logo se tocan para cambiarlos; sin botones ni ayudas. Nombre largo y descripción de dos renglones.'),
        (top(menu=True), '<b>2 · Al tocar la foto.</b> El menú de siempre ahí mismo: Tomar foto, Elegir de Fotos, Quitar foto. El logo, igual.'),
        (middle(), '<b>3 · En medio.</b> Dónde vendes abre su pantalla, como hoy. El horario se abre ahí mismo con el editor de siempre. «Tu menú» sale de aquí.'),
        (bottom(), '<b>4 · Abajo.</b> Pagos como hoy: su ícono y el circulito que se llena al palomearlo. La cuenta para transferir (solo con Transferencia) y contacto. «Cuenta» se va a Ajustes.'),
    ], OUT_EDIT)
    render('Hoy · los circulitos y «Cuándo hay más interés»', [
        (f'<div class="shotimg" style="background-image:url(file://{SHOT_HOY})"></div>',
         '<b>Antes.</b> Los circulitos parecen casillas que nunca se palomean, y el reloj en su recuadro parece un botón que no hace nada.'),
        (hoy('A'), '<b>A · Cada pendiente con su ícono.</b> Sin casilla: se va solo al hacerlo. La acción del primero en acento, el único de la pantalla.'),
        (hoy('B'), '<b>B · La casilla sí se palomea.</b> Al hacerlo se llena y queda en gris hasta mañana; el acento pasa al que sigue. En las dos, el reloj se va: queda una frase al pie, sin ícono ni recuadro.'),
    ], OUT_HOY)
