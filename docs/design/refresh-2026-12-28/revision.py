"""Las pantallas que faltaban de la revisión (auditoría del 28 dic 2026), en oscuro y a 393×852."""
import re
import subprocess

import despues as D
from despues import T, ic, nw

OUT = D.ROOT / 'docs/design/revision-pendientes-2026-12-28.png'
t, sec, mute, acc, fill, line, surf = T['text'], T['sec'], T['mute'], T['accent'], T['fill'], T['line'], T['surface']


def nav(title, right=''):
    return (f'<div class="nav">{ic("chevron-back", 24, t)}<div class="nt" style="color:{t}">{title}</div>'
            f'<div class="nr">{right}</div></div>')


def phone(inner, extra='', bg=None):
    return f'<div class="ph" style="background:{bg or T["bg"]}"><div style="height:54px"></div>{inner}{extra}</div>'


def box(inner, pad=True):
    return f'<div class="g{" p" if pad else ""}" style="background:{surf};border:1px solid {line}">{inner}</div>'


def label(text, first=False):
    return f'<div class="gl{" f" if first else ""}" style="color:{t}">{text}</div>'


# 1 · Semana: un día sin visitas es un cero, no «cierras». Solo el horario dice qué días descansas.
def semana():
    vals = [42, 0, 61, 75, 128, 96, None]  # domingo: su horario dice que cierra
    prev = [38, 30, 55, 70, 110, 90, None]
    W, H = 337, 120
    xs = [i * W / 6 for i in range(7)]
    y = lambda v: H - v / 140 * H
    pts = ' '.join(f'{xs[i]:.1f},{y(v):.1f}' for i, v in enumerate(vals) if v is not None)
    ppts = ' '.join(f'{xs[i]:.1f},{y(v):.1f}' for i, v in enumerate(prev) if v is not None)
    area = f'0,{H} ' + pts + f' {xs[5]:.1f},{H}'
    svg = (f'<svg width="{W}" height="{H}" style="overflow:visible;display:block">'
           f'<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{acc}" stop-opacity=".22"/><stop offset="1" stop-color="{acc}" stop-opacity="0"/></linearGradient></defs>'
           + ''.join(f'<line x1="0" x2="{W}" y1="{yy}" y2="{yy}" stroke="{line}" stroke-width="0.5"/>' for yy in (0, H / 2, H))
           + f'<polygon points="{area}" fill="url(#a)"/>'
           f'<polyline points="{ppts}" fill="none" stroke="{mute}" stroke-width="1.5" stroke-dasharray="4 4"/>'
           f'<polyline points="{pts}" fill="none" stroke="{acc}" stroke-width="2.5" stroke-linejoin="round"/>'
           f'<circle cx="{xs[5]:.1f}" cy="{y(96):.1f}" r="5" fill="{acc}" stroke="{surf}" stroke-width="2"/></svg>')
    letters = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    axis = ''.join(f'<span style="left:{xs[i] - 14:.1f}px;color:{mute if i == 6 else sec}">{l}</span>' for i, l in enumerate(letters))
    inner = (f'<div class="seg2"><div class="segw" style="background:{fill}"><span style="color:{sec}">Hoy</span>'
             f'<span class="on" style="background:#636366;color:{t}">Semana</span></div></div>'
             + label('Tu semana', True)
             + box(f'<div class="ct" style="color:{sec}">Tu mejor día fue el <span style="color:{t}">viernes</span></div>'
                   f'<div class="sub" style="color:{mute}">128 personas · los domingos descansas</div>'
                   f'<div style="margin-top:16px">{svg}</div><div class="axis">{axis}</div>'))
    return phone(f'<div class="c"><div style="font-family:MO;font-size:32px;line-height:39px;color:{t};margin-top:8px">Hoy</div>{inner}</div>')


# 2 · Vista previa sin menú: el vacío del sistema, con su «‹».
def preview_empty():
    body = (f'<div class="empty">{ic("document-text-outline", 32, mute)}<div class="et" style="color:{t}">{nw("Aquí sale tu menú para compartirlo.")}</div>'
            f'<div class="tb" style="color:{acc}">Crear menú</div></div>')
    return phone(nav('Póster') + body)


# 3 · Vista previa con menú: «Ver en tu ficha», que abre Mi Patio.
def preview_full():
    rows = [('Sopa de fideo', ''), ('Arroz rojo', ''), ('Pollo en mole', 'Con ajonjolí y tortillas'), ('Bistec a la mexicana', ''),
            ('Agua de jamaica', '')]
    dishes = ''.join(f'<div class="pd"><div style="color:#141310;font-weight:700">{n}</div>'
                     + (f'<div style="color:#6B6860;font-size:12px;line-height:16px">{d}</div>' if d else '') + '</div>' for n, d in rows)
    poster = (f'<div class="poster"><div style="font-family:MO;font-size:21px;line-height:26px;color:#141310">Fondita Doña Lupe</div>'
              f'<div style="font-size:13px;line-height:18px;color:#6B6860;margin-top:2px">Lunes 28 de diciembre · Completo $95</div>'
              f'<div style="margin-top:16px">{dishes}</div></div>')
    bar = (f'<div class="abar" style="border-top:0.5px solid {line};background:{T["bg"]}">'
           f'<div class="btn" style="background:{acc}">{ic("arrow-redo-outline", 20, "#fff")}&nbsp;Compartir como imagen</div>'
           f'<div class="tlink" style="color:{sec}">Ver en tu ficha</div></div>')
    return phone(nav('Póster') + f'<div class="c">{poster}</div>', bar)


# 4 · Ficha de quien visita sin menú hoy.
def ficha_empty():
    hero = (f'<div class="hero"><div class="heroimg"></div><div class="scrim"></div>'
            f'<div class="htop">{ic("chevron-back", 22, "#fff")}<span style="flex:1"></span>{ic("arrow-redo-outline", 20, "#fff")}</div></div>')
    ident = (f'<div class="c"><div style="font-family:MO;font-size:26px;line-height:32px;color:{t};margin-top:16px">Fondita Doña Lupe</div>'
             f'<div class="sub" style="color:{sec};margin-top:4px">Fonda · Jardines del Pedregal de San Ángel · 312 seguidores</div>'
             f'<div class="btn" style="background:{acc};margin-top:16px">Seguir</div>'
             f'<div class="facts" style="color:{sec}"><span>13:00 – 18:00 ⌄</span><span>Tarjeta</span><span>Abrió en 1998</span></div>'
             + box(f'<div class="et21" style="color:{t}">Aquí sale su menú de hoy.</div>'
                   f'<div class="et21" style="color:{sec}">Todavía no lo publica.</div>'
                   f'<div class="sub" style="color:{mute};margin-top:8px">{nw("Síguelo y te avisamos cuando publique.")}</div>')
             + '</div>')
    return f'<div class="ph" style="background:{T["bg"]}">{hero}{ident}</div>'


# 5 · Mapa sin red: el aviso de abajo se queda hasta que cargue.
def mapa_error():
    grid = ''.join(f'<div class="street" style="top:{y}px;transform:rotate({r}deg)"></div>' for y, r in ((180, -8), (330, 12), (470, -3), (610, 20), (720, -14)))
    search = (f'<div class="search" style="background:rgba(30,31,36,.72);border:1px solid rgba(255,255,255,.2)">{ic("search", 20, sec)}'
              f'<span style="color:{mute};flex:1">¿Qué se te antoja?</span></div>')
    toast = (f'<div class="toast" style="background:rgba(30,31,36,.86);border:1px solid rgba(255,255,255,.2)">{ic("cloud-offline-outline", 20, sec)}'
             f'<span style="flex:1;color:{t}">{nw("No pudimos cargar los lugares.")}</span><span style="color:{acc};font-weight:700">Reintentar</span></div>')
    tabs = (f'<div class="tabs" style="background:rgba(30,31,36,.72);border:1px solid rgba(255,255,255,.2)">'
            f'{ic("map", 22, acc)}{ic("bookmark-outline", 22, sec)}{ic("person-circle-outline", 22, sec)}</div>')
    return f'<div class="ph" style="background:#16171B"><div class="map">{grid}</div><div style="height:54px"></div><div class="c">{search}</div>{toast}{tabs}</div>'


# 6 · Se acabó: los textos en sus grises, sin bajar todo al 42 %.
def agotado():
    notice = (f'<div class="g p" style="background:{fill}"><div style="color:{t};font-weight:700">Se acabó por hoy</div>'
              f'<div class="sub" style="color:{sec};margin-top:2px">{nw("Mañana abre a las 13:00. Síguelo y te avisamos cuando publique.")}</div></div>')
    dishes = [('Sopa de fideo', '', '$35'), ('Pollo en mole', 'Con ajonjolí y tortillas', '$95'),
              ('Chiles en nogada de temporada con granada', 'Capeado o sin capear', '$1,250'), ('Agua de jamaica', '', '$25')]
    menu = ''.join(f'<div class="dish"><div style="flex:1"><div style="color:{sec};font-weight:700">{nw(n)}</div>'
                   + (f'<div class="sub" style="color:{mute}">{d}</div>' if d else '') + f'</div><div style="color:{mute}">{p}</div></div>' for n, d, p in dishes)
    inner = notice + f'<div class="sect" style="color:{sec}">COMIDA CORRIDA</div>' + menu
    return phone(nav('') + f'<div class="c">{inner}</div>')


CSS = D.CSS + f"""
.grid{{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px;align-items:start}}
.ph{{width:393px;height:852px;border-radius:44px;position:relative;overflow:hidden;font-size:15px;line-height:20px}}
.nav{{height:44px;padding:0 16px;display:flex;align-items:center}}.nt{{flex:1;text-align:center;font-size:17px;line-height:22px;font-weight:700}}.nr{{width:24px}}
.c{{padding:8px 16px 0;position:relative}}.g{{border-radius:18px;overflow:hidden}}.g.p{{padding:12px}}
.gl{{font-size:13px;line-height:18px;font-weight:700;margin:24px 0 8px 12px}}.gl.f{{margin-top:16px}}
.ct{{font-size:21px;line-height:26px}}.sub{{font-size:13px;line-height:18px}}.et21{{font-size:21px;line-height:26px}}
.axis{{position:relative;height:16px;margin-top:8px;font-size:12px;line-height:16px}}.axis span{{position:absolute;width:28px;text-align:center}}
.seg2{{display:flex;justify-content:flex-end}}.segw{{display:flex;padding:2px;border-radius:11px}}.segw span{{min-width:72px;text-align:center;padding:10px 0;border-radius:9px;font-size:15px}}.segw .on{{font-weight:700}}
.empty{{position:absolute;left:28px;right:28px;top:340px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px}}
.et{{font-size:21px;line-height:26px}}.tb{{font-size:16px;line-height:21px;font-weight:700}}.tlink{{font-size:16px;line-height:21px;text-align:center;margin-top:12px;display:block;width:100%}}
.poster{{background:#F6F3EC;border-radius:12px;padding:24px;margin-top:16px}}.pd{{padding:6px 0}}
.abar{{position:absolute;left:0;right:0;bottom:0;padding:12px 16px 34px;display:block}}
.btn{{height:50px;border-radius:12.5px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:16px}}
.hero{{height:300px;position:relative}}.heroimg{{position:absolute;inset:0;background:linear-gradient(135deg,#6B4A2E,#3A2A1F 60%,#1E1712)}}
.scrim{{position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,0))}}
.htop{{position:absolute;top:54px;left:16px;right:16px;display:flex}}
.facts{{display:flex;justify-content:space-between;font-size:12px;line-height:16px;margin:16px 0}}
.map{{position:absolute;inset:0}}.street{{position:absolute;left:-40px;width:480px;height:10px;background:#24252B}}
.search{{height:50px;border-radius:25px;display:flex;align-items:center;gap:8px;padding:0 16px}}
.toast{{position:absolute;left:16px;right:16px;bottom:120px;border-radius:22px;padding:12px 16px;display:flex;gap:8px;align-items:center}}
.tabs{{position:absolute;left:72px;right:72px;bottom:34px;height:56px;border-radius:28px;display:flex;justify-content:space-around;align-items:center}}
.sect{{font-size:13px;line-height:18px;font-weight:700;margin:32px 0 8px}}.dish{{display:flex;gap:12px;padding:6px 0}}
.lab{{margin-top:16px;font-size:15px;line-height:20px;color:#4A4843}}.lab b{{display:block;color:#141310;font-size:17px;line-height:22px}}
"""


def build():
    cells = [
        (semana(), '<b>1 · Semana, sin «cierras» inventado.</b> Antes: un día sin visitas ni menú decía «cierras» en el eje, en VoiceOver y en «el martes cierras». Ahora: ese día es un cero; solo los días que tu horario cierra salen aparte («los domingos descansas»).'),
        (preview_empty(), '<b>2 · Vista previa sin menú.</b> Antes: su propio vacío con cuadro naranja, botón grande, sin «‹» y «Primero publica lo de hoy». Ahora: el vacío del sistema, con «‹».'),
        (preview_full(), '<b>3 · «Ver en tu ficha».</b> Antes: «Ver en mi perfil» abría tu ficha como visitante (con «Seguir» y reseñar tu propio negocio). Ahora: abre Mi Patio y se llama como en el resto.'),
        (ficha_empty(), '<b>4 · La ficha sin menú hoy, para quien visita.</b> Antes: donde va el menú no había nada. Ahora: dice qué falta, a dos tonos, y la salida es «Seguir», que ya está arriba.'),
        (mapa_error(), '<b>5 · Mapa sin red.</b> Antes: mapa sin pines y sin aviso, como una ciudad vacía. Ahora: el aviso de abajo con «Reintentar»; se queda hasta que carguen, no se va a los 4 s.'),
        (agotado(), '<b>6 · Se acabó, legible.</b> Antes: todo el menú al 42 % (precios ilegibles en oscuro). Ahora: el aviso gris de Patio y los platillos en sus grises de siempre, sin opacidad.'),
    ]
    body = ''.join(f'<div>{ph}<div class="lab">{cap}</div></div>' for ph, cap in cells)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<h1>Lo que faltaba de la revisión</h1><div class="intro">Seis pantallas de la auditoría del 28 dic, con las piezas que ya existen. Nada nuevo en el sistema salvo el aviso del mapa, que no se va solo.</div>'
            f'<div class="grid">{body}</div>'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = D.HERE / 'revision.html'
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
