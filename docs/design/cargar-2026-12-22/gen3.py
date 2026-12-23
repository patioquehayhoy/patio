"""Todas las ruedas de Patio, en su lugar (Parco, 22 dic 2026: «muéstrame los spinners completos»).
Primero las que se quedan (así está y cargando, en oscuro y en claro); al final, las que se van con
el plan (hoy y con el plan). Medidas de components/button.tsx, compact-button.tsx, group.tsx,
search-field.tsx y de cada pantalla; la rueda es la de iOS (8 rayos, como la de Mail en la HIG) y el
brillo es el nuevo de gen2.py. `ruedas.html` gira y brilla; `ruedas.png` sale de `ruedas-quieta.html`."""
import html, json, pathlib
HERE = pathlib.Path(__file__).parent
ROOT = '/Users/parco/Patio'
GLYPH = json.load(open(f'{ROOT}/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'))
DARK = dict(name='dark', bg='#0A0B0D', surface='#1B1C20', surface2='#24262C', fill='rgba(118,118,128,0.24)', line='rgba(255,255,255,0.12)',
            text='#F8F8F5', sec='rgba(248,248,245,0.7)', mute='rgba(248,248,245,0.5)', accent='#FF6A3D', danger='#FF453A',
            glass='rgba(20,20,22,0.55)', edge='rgba(255,255,255,0.20)', iconBg='rgba(255,255,255,0.06)', map='#191A1B',
            street='rgba(255,255,255,0.06)', light=('rgba(248,248,245,0.14)', 'rgba(248,248,245,0.06)'),
            splash='#111214', p=f'{ROOT}/assets/images/p-icon-transparent-blanco.png')
LIGHT = dict(name='light', bg='#F8F8F5', surface='#FFFFFF', surface2='#F6F4EE', fill='rgba(118,118,128,0.12)', line='rgba(0,0,0,0.12)',
             text='#111214', sec='#4A4A47', mute='#8A8A85', accent='#F2612F', danger='#FF3B30',
             glass='rgba(246,246,244,0.84)', edge='rgba(0,0,0,0.20)', iconBg='rgba(17,18,20,0.04)', map='#D8D6D0',
             street='rgba(255,255,255,0.62)', light=('rgba(255,255,255,0.80)', 'rgba(255,255,255,0.34)'),
             splash='#F3F3F0', p=f'{ROOT}/assets/images/p-icon-transparent.png')
W = 393

def nb(text):
    """Cero viudas: las dos últimas palabras van juntas."""
    words = text.split(' ')
    return ' '.join(words[:-2] + ['\u00a0'.join(words[-2:])]) if len(words) > 1 else text

def ico(name, size, color):
    return f'<i class="ico" style="font-size:{size}px;color:{color}">&#{GLYPH[name]};</i>'

def spin(color):
    spokes = ''.join(f'<i style="transform:rotate({-i*45}deg) translateY(-6.5px);opacity:{1 - i*0.1:.2f};background:{color}"></i>' for i in range(8))
    return f'<span class="spin">{spokes}</span>'

def cell(c, body, h, bg=None, style=''):
    return f'<div class="cell" style="height:{h}px;background:{bg or c["bg"]};{style}">{body}</div>'

def group(c, inner):
    return f'<div class="group" style="background:{c["surface"]};box-shadow:inset 0 0 0 1px {c["line"]}">{inner}</div>'

def row(c, lead, title, sub=None, right='', strong=True, chevron=False):
    t = f'<div class="rtitle{" strong" if strong else ""}" style="color:{c["text"]}">{html.escape(title)}</div>'
    if sub: t += f'<div class="rsub" style="color:{c["sec"]}">{html.escape(sub)}</div>'
    chev = ico('chevron-forward', 16, c['mute']) if chevron else ''
    return f'<div class="row"><div class="lead">{lead}</div><div class="rtext">{t}</div><div class="right">{right}{chev}</div></div>'

def avatar(c, initials):
    return f'<div class="avatar" style="background:{c["surface2"]};color:{c["sec"]}">{initials}</div>'

def tile(c, inner):
    return f'<div class="tile" style="background:{c["iconBg"]}">{inner}</div>'

# La forma: el gris del sistema con la luz nueva (gen2.py). Cada forma dibuja la misma luz en su
# lugar (--x, --y, que pone el script al abrir), así cruza la pantalla como una sola.
def shade(c):
    return f'--fill:{c["fill"]};--light:{c["light"][0]};--light-half:{c["light"][1]}'

def ph(w, h, r=None):
    return f'<div class="ph" style="width:{w};height:{h}px;border-radius:{h / 4 if r is None else r}px"></div>'

def tline(line_h, bar_w, font):
    # La barra de un texto mide 3/4 de su letra y va centrada en su renglón.
    return f'<div class="tline" style="height:{line_h}px">{ph(bar_w, round(font * 0.75))}</div>'

def map_bg(c):
    s = c['street']
    return (f'background-color:{c["map"]};background-image:'
            f'linear-gradient(28deg, transparent 46%, {s} 46%, {s} 49%, transparent 49%),'
            f'linear-gradient(-58deg, transparent 63%, {s} 63%, {s} 65%, transparent 65%),'
            f'linear-gradient(0deg, transparent 31%, {s} 31%, {s} 33%, transparent 33%)')

# ── Las que se quedan: (c, cargando) ──
def big_button(c, busy):
    inner = spin('#FFFFFF') if busy else '<span class="btext" style="color:#FFFFFF">Publicar reseña</span>'
    return cell(c, f'<div class="button" style="background:{c["accent"]}">{inner}</div>', 82)

def compact_ink(c, busy):
    btn = f'<div class="compact" style="background:{c["text"]};color:{c["bg"]}">{spin(c["bg"]) if busy else "Confirmar"}</div>'
    return cell(c, group(c, row(c, avatar(c, 'SR'), 'Sofía Ramírez', 'Quiere seguirte', btn)), 100)

def dark_button(c, busy):
    inner = spin('#FFFFFF') if busy else '<span class="btext" style="color:#FFFFFF">Enviar código</span>'
    photo = f'background:url(file://{ROOT}/assets/hero/botanica-5.jpg) center/cover'
    return cell(c, f'<div class="button" style="background:{c["accent"]}">{inner}</div>', 82, style=photo)

def google(c, busy):
    inner = spin('#1F1F1F') if busy else (f'<img class="g" src="file://{ROOT}/assets/images/google-g@2x.png">'
                                          '<span class="gtext">Continuar con Google</span>')
    return cell(c, f'<div class="button google">{inner}</div>', 82)

def quitar(c, busy):
    right = spin(c['danger']) if busy else f'<span class="action" style="color:{c["danger"]}">Quitar</span>'
    return cell(c, group(c, row(c, avatar(c, 'LM'), 'Laura Méndez', 'Puede publicar', right)), 100)

def mas(c, busy):
    right = spin(c['sec']) if busy else ico('ellipsis-horizontal', 20, c['mute'])
    return cell(c, group(c, row(c, avatar(c, 'JP'), 'Javier Pérez', 'Invitación enviada', right)), 100)

def desbloquear(c, busy):
    right = spin(c['accent']) if busy else f'<span class="action strong" style="color:{c["accent"]}">Desbloquear</span>'
    return cell(c, group(c, row(c, avatar(c, 'MP'), 'Mario Pérez', None, right)), 100)

def logo(c, busy):
    right = spin(c['sec']) if busy else ''
    return cell(c, group(c, row(c, tile(c, ico('add', 22, c['sec'])), 'Añadir logo', None, right, strong=False)), 100)

def ubicacion(c, busy):
    lead = tile(c, spin(c['text'])) if busy else tile(c, ico('navigate-outline', 22, c['text']))
    return cell(c, group(c, row(c, lead, 'Usar mi ubicación actual', 'La forma más rápida de aparecer en el mapa.', '', strong=False, chevron=True)), 112)

def ver_mas(c, busy):
    inner = spin(c['sec']) if busy else f'<span class="link" style="color:{c["accent"]}">Ver más</span>'
    return cell(c, f'<div class="more">{inner}</div>', 76)

def foto_perfil(c, busy):
    veil = f'<div class="avbusy" style="background:{c["glass"]}">{spin(c["text"])}</div>' if busy else ''
    return cell(c, f'<div class="bigavatar" style="background:url(file://{ROOT}/assets/hero/botanica-2.jpg) center/cover">{veil}</div>', 112)

def foto_lugar(c, busy):
    veil = f'<div class="veil">{spin("#FFFFFF")}</div>' if busy else ''
    return cell(c, f'<div class="frame" style="background:url(file://{ROOT}/assets/hero/botanica-6.jpg) center/cover">{veil}</div>', 236)

def foto_platillo(c, busy):
    lead = tile(c, spin(c['sec']) if busy else ico('camera-outline', 22, c['mute']))
    return cell(c, f'<div class="dishrow">{lead}<div class="rtext"><div class="rtitle strong" style="color:{c["text"]}">Mole con pollo</div>'
                   f'<div class="rsub" style="color:{c["sec"]}">Pierna o muslo, con tortillas</div></div>'
                   f'<div class="dprice" style="color:{c["text"]}">$95</div></div>', 76)

def mapa(c, busy):
    inner = spin(c['text']) if busy else ico('navigate-outline', 20, c['text'])
    return cell(c, f'<div class="organizer" style="background:{c["glass"]};box-shadow:inset 0 0 0 1px {c["line"]}">{inner}</div>', 72, style=map_bg(c))

def jalar(c, busy):
    top = f'<div class="refresh">{spin(c["sec"])}</div>' if busy else ''
    shift = 'margin-top:60px' if busy else 'margin-top:12px'
    return cell(c, f'{top}<div class="screen-title" style="color:{c["text"]};{shift}">Lugares que sigues</div>', 132)

# ── Solas en la pantalla: (c, si tarda) ──
def leyendo(c, slow):
    body = 'Está tardando más de lo esperado. Puedes cancelar y continuar a mano.' if slow else 'Detectando cada platillo.'
    return cell(c, f'<div class="center">{spin(c["sec"])}<div class="ptitle" style="color:{c["text"]}">{nb("Leyendo tu menú…")}</div>'
                   f'<div class="pbody" style="color:{c["sec"]}">{html.escape(nb(body))}</div>'
                   f'<div class="pcancel" style="color:{c["sec"]}">Cancelar</div></div>', 236)

def camara(c, _):
    # La cámara es negra en los dos temas, con sus controles encima (app/foto-menu.tsx).
    ctl = lambda name: f'<div class="camctl">{ico(name, 20, "#FFFFFF")}</div>'
    return cell(c, f'<div class="camtop">{ctl("close")}{ctl("flash-off-outline")}</div><div class="center">{spin("#FFFFFF")}</div>', 236, bg='#090909')

def entrando(c, _):
    return cell(c, f'<div class="center">{spin(c["sec"])}</div>', 120)

# ── Las que se van: (c, con el plan) ──
def pantalla(c, plan):
    # Menús (app/historial.tsx): sin título, la rueda a 48 de lo de arriba. Con el plan, su forma.
    if not plan: return cell(c, f'<div class="wheel48">{spin(c["sec"])}</div>', 266)
    rows = ''.join(f'<div class="row"><div class="lead">{ph("44px", 44, 11)}</div><div class="rtext">'
                   f'{tline(21, a, 16)}<div style="height:2px"></div>{tline(18, b, 13)}</div></div>'
                   for a, b in (('52%', '34%'), ('64%', '28%'), ('44%', '38%')))
    return cell(c, f'<div class="shapes"><div class="glabel">{tline(18, "96px", 13)}</div>{group(c, rows)}</div>', 266, style=shade(c))

def abrir_mapa(c, plan):
    # Hoy el Mapa se tapa con el fondo y la rueda al menos 0.9 s (minDelay del controlador).
    if not plan: return cell(c, f'<div class="center">{spin(c["sec"])}</div>', 236)
    field = (f'<div class="search" style="background:{c["glass"]};box-shadow:inset 0 0 0 1px {c["line"]}">'
             f'<div class="sctl">{ico("search-outline", 20, c["sec"])}</div>'
             f'<span class="sph" style="color:{c["sec"]}">¿Qué se te antoja?</span></div>')
    return cell(c, field, 236, style=map_bg(c))

def abrir_patio(c, plan):
    if plan: return cell(c, f'<div class="center"><img class="p" src="file://{c["p"]}"></div>', 236, bg=c['splash'])
    return cell(c, f'<div class="center">{spin("rgba(248,248,245,0.7)")}</div>', 236, bg='#0B0B0C')

STAY, SOLO, GONE = ('así está', 'cargando'), ('al empezar', 'si tarda'), ('hoy', 'con el plan')
SECTIONS = [
  ('En un botón', 'La rueda va en el lugar del texto, centrada y del color del texto. Así lo hace iOS; se queda igual.', STAY, [
    ('Publicar reseña', 'Reseñar, Guardar, Enviar aviso, Invitar', big_button),
    ('Confirmar', 'Solicitudes para seguirte', compact_ink),
    ('Enviar código', 'Entrar con tu correo, sobre la foto', dark_button),
    ('Continuar con Google', 'Entrar', google),
  ]),
  ('En una fila', 'La rueda toma el lugar y el color de lo que tocaste. Se queda igual.', STAY, [
    ('Quitar', 'Equipo', quitar),
    ('«···»', 'Equipo; reportar en la ficha, un perfil o una lista', mas),
    ('Desbloquear', 'Cuentas bloqueadas', desbloquear),
    ('Añadir logo', 'Editar mi negocio', logo),
    ('Usar mi ubicación', 'Alta del negocio', ubicacion),
  ]),
  ('Cargar más', 'Al final de una lista, en el lugar de «Ver más». Hoy sale gris; propongo el naranja de «Ver más», como en Desbloquear.', STAY, [
    ('Ver más', 'Reseñas de la ficha; «Ver anteriores» en el registro', ver_mas),
  ]),
  ('Una foto que sube', 'Hoy son dos: tu foto lleva vidrio y la del lugar un velo oscuro. Propongo uno solo: el velo con la rueda blanca, en las dos.', STAY, [
    ('Tu foto', 'Tu perfil', foto_perfil),
    ('Foto del lugar', 'Editar mi negocio', foto_lugar),
    ('Foto del platillo', 'Editor del menú, en su cuadro', foto_platillo),
  ]),
  ('En el mapa', 'La rueda en lugar de la flecha mientras te ubica. Se queda igual.', STAY, [
    ('Centrar en mi ubicación', 'Mapa', mapa),
  ]),
  ('Jalar para actualizar', 'La del sistema, arriba de la lista. Se queda igual.', STAY, [
    ('Jalar', 'Todas las listas', jalar),
  ]),
  ('Solas en la pantalla', 'Se quedan: mientras tanto no hay nada más que enseñar. Van al centro y, si tarda, leer el menú lo dice.', SOLO, [
    ('Leyendo tu menú', 'Foto del menú, de 10 a 110 s', leyendo),
    ('Abriendo la cámara', 'Foto del menú, antes de la cámara', camara),
    ('Entrando', 'Después del enlace del correo', entrando),
  ]),
  ('Las que se van con el plan', 'Lo que llega en menos de medio segundo abre completo, sin nada en medio. Si tarda más, sale su forma con el brillo y luego todo junto.', GONE, [
    ('Una pantalla', 'Menús, y así las 24: la ficha, perfiles, Seguidores, Guardados, Comentarios, Ajustes…', pantalla),
    ('Al abrir el Mapa', 'Hoy lo tapa al menos 0.9 s, aunque los lugares ya estén', abrir_mapa),
    ('Al abrir Patio', 'Hoy del splash brinca a negro con la rueda; con el plan, el splash se queda hasta que abre el Mapa o Hoy', abrir_patio),
  ]),
]

CSS = f'''
@font-face {{ font-family: Text; src: url("file://{ROOT}/assets/fonts/prueba/NeueMontreal-Regular.otf"); }}
@font-face {{ font-family: TextSemi; src: url("file://{ROOT}/assets/fonts/prueba/NeueMontreal-Semibold.otf"); }}
@font-face {{ font-family: Brand; src: url("file://{ROOT}/assets/fonts/prueba/Monument-Black.otf"); }}
@font-face {{ font-family: Ion; src: url("file://{ROOT}/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"); }}
@property --shift {{ syntax: '<length>'; inherits: true; initial-value: -420px; }}
body {{ margin: 0; background: #26272C; font-family: Text; color: #F8F8F5; }}
.wrap {{ display: inline-block; padding: 24px; }}
.ptitle-page {{ font-family: TextSemi; font-size: 21px; line-height: 26px; margin: 0; }}
.psub-page {{ font-size: 15px; line-height: 20px; color: rgba(248,248,245,0.7); margin: 4px 0 0; }}
.heads {{ display: flex; gap: 16px; margin-left: 236px; margin-bottom: 8px; }}
.heads p {{ width: {W}px; margin: 0; font-family: TextSemi; font-size: 13px; line-height: 18px; color: rgba(248,248,245,0.7); }}
.section {{ margin-top: 32px; }}
.stitle {{ font-family: TextSemi; font-size: 17px; line-height: 22px; margin: 0; }}
.snote {{ font-size: 13px; line-height: 18px; color: rgba(248,248,245,0.7); margin: 4px 0 12px; max-width: 900px; }}
.item {{ display: flex; gap: 16px; align-items: flex-start; margin-bottom: 12px; }}
.what {{ width: 220px; flex: none; padding-top: 8px; }}
.what b {{ display: block; font-family: TextSemi; font-weight: normal; font-size: 15px; line-height: 20px; }}
.what span {{ font-size: 13px; line-height: 18px; color: rgba(248,248,245,0.7); }}
.cell {{ position: relative; width: {W}px; flex: none; border-radius: 18px; overflow: hidden; box-sizing: border-box; padding: 16px; }}
.spin {{ position: relative; display: inline-block; width: 20px; height: 20px; flex: none; }}
.live .spin {{ animation: spin 1s steps(8) infinite; }}
.spin i {{ position: absolute; left: 8.75px; top: 7px; width: 2.5px; height: 6px; border-radius: 1.25px; transform-origin: 1.25px 3px; }}
@keyframes spin {{ to {{ transform: rotate(360deg); }} }}
.ph {{ background-color: var(--fill); background-image: linear-gradient(110deg, transparent 0%, transparent 41%, var(--light-half) 46%, var(--light) 50%, var(--light-half) 54%, transparent 59%, transparent 100%);
  background-size: 1179px 760px; background-repeat: no-repeat; background-position: calc(var(--shift) - var(--x, 0px)) calc(0px - var(--y, 0px)); }}
.live .shapes {{ animation: sweep 1.5s ease-in-out infinite; }}
@keyframes sweep {{ 0% {{ --shift: -800px; }} 73.33%, 100% {{ --shift: 20px; }} }}
.tline {{ display: flex; align-items: center; }}
.glabel {{ padding: 0 12px; margin: 4px 0 8px; }}
.wheel48 {{ position: absolute; left: 0; right: 0; top: 68px; display: flex; justify-content: center; }}
.ico {{ font-family: Ion; font-style: normal; line-height: 1; }}
.button {{ height: 50px; border-radius: 12.5px; display: flex; align-items: center; justify-content: center; gap: 8px; }}
.btext {{ font-family: TextSemi; font-size: 16px; line-height: 21px; }}
.google {{ background: #FFFFFF; box-shadow: inset 0 0 0 1px #747775; }}
.g {{ width: 20px; height: 20px; }}
.gtext {{ font-family: TextSemi; font-size: 17px; line-height: 22px; color: #1F1F1F; }}
.group {{ border-radius: 18px; overflow: hidden; }}
.row {{ display: flex; align-items: center; gap: 12px; padding: 12px; min-height: 44px; }}
.lead {{ flex: none; }}
.rtext {{ flex: 1; min-width: 0; }}
.rtitle {{ font-size: 16px; line-height: 21px; }}
.rtitle.strong {{ font-family: TextSemi; }}
.rsub {{ font-size: 13px; line-height: 18px; margin-top: 2px; }}
.right {{ flex: none; display: flex; align-items: center; gap: 8px; min-height: 44px; }}
.action {{ font-size: 15px; line-height: 20px; }}
.action.strong {{ font-family: TextSemi; }}
.avatar {{ width: 44px; height: 44px; border-radius: 22px; display: flex; align-items: center; justify-content: center; font-family: TextSemi; font-size: 15px; }}
.tile {{ width: 44px; height: 44px; border-radius: 11px; display: flex; align-items: center; justify-content: center; }}
.compact {{ min-width: 112px; height: 36px; padding: 0 16px; box-sizing: border-box; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-family: TextSemi; font-size: 15px; }}
.more {{ height: 44px; display: flex; align-items: center; justify-content: center; }}
.link {{ font-size: 15px; line-height: 20px; }}
.bigavatar {{ position: relative; width: 80px; height: 80px; border-radius: 40px; overflow: hidden; }}
.avbusy, .veil {{ position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }}
.veil {{ background: rgba(0,0,0,0.32); }}
.frame {{ position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 18px; overflow: hidden; }}
.dishrow {{ display: flex; align-items: flex-start; gap: 12px; }}
.dprice {{ font-family: TextSemi; font-size: 16px; line-height: 21px; }}
.organizer {{ width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }}
.search {{ height: 50px; border-radius: 12.5px; display: flex; align-items: center; padding: 0 3px; margin-top: 8px; }}
.sctl {{ width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }}
.sph {{ font-size: 16px; line-height: 21px; }}
.refresh {{ position: absolute; left: 0; right: 0; top: 20px; display: flex; justify-content: center; }}
.screen-title {{ font-family: Brand; font-size: 32px; line-height: 39px; }}
.center {{ position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
.ptitle {{ margin-top: 16px; font-family: Brand; font-size: 21px; line-height: 26px; }}
.pbody {{ max-width: 280px; margin-top: 8px; font-size: 15px; line-height: 20px; text-align: center; }}
.pcancel {{ margin-top: 24px; font-size: 15px; line-height: 20px; }}
.camtop {{ position: absolute; left: 16px; right: 16px; top: 16px; display: flex; justify-content: space-between; z-index: 1; }}
.camctl {{ width: 44px; height: 44px; border-radius: 22px; background: rgba(0,0,0,0.42); display: flex; align-items: center; justify-content: center; }}
.p {{ width: 100px; }}
'''
JS = '''document.fonts.ready.then(() => {
  document.querySelectorAll('.cell').forEach((cell) => { const r = cell.getBoundingClientRect();
    cell.querySelectorAll('.ph').forEach((el) => { const b = el.getBoundingClientRect();
      el.style.setProperty('--x', (b.left - r.left) + 'px'); el.style.setProperty('--y', (b.top - r.top) + 'px'); }); });
  const r = document.querySelector('.wrap').getBoundingClientRect();
  document.body.setAttribute('data-size', Math.ceil(r.width) + 'x' + Math.ceil(r.height)); });'''

def heads(pair):
    return '<div class="heads">' + ''.join(f'<p>{t}</p>' for t in (f'Oscuro · {pair[0]}', f'Oscuro · {pair[1]}', f'Claro · {pair[0]}', f'Claro · {pair[1]}')) + '</div>'

def build(live):
    body = ('<p class="ptitle-page">Todas las ruedas de Patio</p>'
            f'<p class="psub-page">{nb("Primero las que se quedan; al final, las que se van con el plan.")}</p>')
    for title, note, pair, items in SECTIONS:
        body += f'<div class="section"><p class="stitle">{title}</p><p class="snote">{html.escape(nb(note))}</p>{heads(pair)}'
        for name, where, draw in items:
            cells = ''.join(draw(c, state) for c in (DARK, LIGHT) for state in (False, True))
            body += f'<div class="item"><div class="what"><b>{html.escape(nb(name))}</b><span>{html.escape(nb(where))}</span></div>{cells}</div>'
        body += '</div>'
    return (f'<!doctype html><html><head><meta charset="utf-8"><title>Las ruedas de Patio</title><style>{CSS}</style></head>'
            f'<body class="{"live" if live else ""}"><div class="wrap">{body}</div><script>{JS}</script></body></html>')

if __name__ == '__main__':
    (HERE / 'ruedas.html').write_text(build(True))
    (HERE / 'ruedas-quieta.html').write_text(build(False))
    print('ok')
