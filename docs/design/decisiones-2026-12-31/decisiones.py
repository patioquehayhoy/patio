"""Decisiones pendientes del 31 dic 2026, en imagen (Parco: «ábreme las decisiones en imagen»). Usa las piezas de
`refresh-2026-12-28/bienvenida_viva.py` (letra, íconos, fotos, mapa, filas, avisos) con la tinta de oscuro en #F3F3F0.
Nombres de lugares inventados; fotos de Unsplash (FUENTES.txt)."""
import re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'refresh-2026-12-28'))
import bienvenida_viva as bv  # noqa: E402

ROOT = HERE.parents[2]
OUTDIR = ROOT / 'docs/design'
CHROME = bv.CHROME
ic, pg, nw, url = bv.ic, bv.pg, bv.nw, bv.url
ACC = bv.ACC_D
TXT, SEC, MUTE = '#F3F3F0', 'rgba(243,243,240,0.7)', 'rgba(243,243,240,0.5)'
MARK = ROOT / 'assets/images/p-mark-blanco.png'
LIGHT = ', '.join(f'rgba(255,106,61,{0.5 * (1 - (t * t * t * (t * (t * 6 - 15) + 10))):.3f}) {t * 86:.1f}%' for t in [i / 12 for i in range(13)])

CSS = bv.CSS.replace('#F8F8F5', TXT).replace('248,248,245', '243,243,240') + f"""
.grid{{grid-template-columns:repeat(var(--cols),393px)}}
.cap{{min-height:0}}
.intro{{max-width:min(1100px,calc(100vw - 96px))}}
.rec{{outline:3px solid {ACC};outline-offset:6px}}
.glow{{position:absolute;inset:0;background-image:radial-gradient(140% 75% at 50% 115%, {LIGHT})}}
.nav{{position:absolute;top:54px;left:0;right:0;height:52px;display:flex;align-items:center;padding:0 16px;z-index:7}}
.g44{{width:44px;height:44px;border-radius:22px;background:rgba(20,20,22,0.55);border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;flex:none}}
.navt{{flex:1;text-align:center;font-size:17px;line-height:22px;font-weight:700}}
.prog{{position:absolute;left:0;right:0;top:22px;display:flex;justify-content:center;gap:4px}}.prog i{{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,0.10)}}.prog i.done{{background:{TXT}}}.prog i.now{{width:18px;background:{ACC}}}
.page{{position:absolute;left:16px;right:16px;top:130px}}
.stt{{font-size:32px;line-height:39px;font-weight:700;text-align:center;padding:0 12px}}
.sts{{font-size:15px;line-height:20px;color:{SEC};text-align:center;margin-top:8px;padding:0 12px}}
.days{{display:flex;gap:6px;margin-top:24px}}.days span{{flex:1;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:rgba(118,118,128,0.24);color:{TXT}}}.days span.on{{background:{ACC};color:#fff}}
.box{{border-radius:18px;background:rgba(27,28,32,0.5);border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(28px);overflow:hidden}}
.box.solid{{background:#1B1C20}}
.fld{{padding:12px}}.fl2{{font-size:13px;line-height:18px;font-weight:700;color:{SEC}}}.fv{{font-size:17px;line-height:22px;margin-top:6px}}
.two{{display:flex}}.two>div{{flex:1}}
.b50{{height:50px;border-radius:12.5px;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:700}}
.b50.acc{{background:{ACC};color:#fff;box-shadow:0 0 24px rgba(255,106,61,0.45)}}.b50.neu{{background:rgba(118,118,128,0.24);color:{TXT}}}
.b50.gls{{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);color:#fff}}
.lab{{font-size:13px;line-height:18px;font-weight:700;color:{SEC};padding:24px 12px 8px;display:flex;justify-content:space-between;align-items:flex-end}}
.pr{{display:flex;align-items:center;gap:12px;padding:12px}}
.it{{width:44px;height:44px;border-radius:11px;background:rgba(118,118,128,0.24);display:flex;align-items:center;justify-content:center;flex:none}}
.pt{{flex:1;min-width:0}}.pt b{{display:block;font-size:16px;line-height:21px;font-weight:700}}.pt span{{display:block;font-size:13px;line-height:18px;color:{SEC};margin-top:2px}}
.act{{font-size:15px;line-height:20px;color:{SEC};flex:none}}.act.on{{color:{ACC};font-weight:700}}
.seg{{height:32px;border-radius:8px;background:rgba(118,118,128,0.24);display:flex;padding:2px}}.seg span{{flex:1;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:13px;color:{TXT}}}.seg span.on{{background:{TXT};color:#0A0B0D}}
.tabs{{position:absolute;bottom:30px;height:62px;border-radius:31px;background:rgba(20,20,22,0.55);border:1px solid rgba(255,255,255,0.2);backdrop-filter:blur(16px);display:flex;justify-content:space-around;align-items:center;font-size:11px;font-weight:700;color:{SEC};z-index:8}}
.tabs span{{display:flex;flex-direction:column;align-items:center;gap:2px}}.tabs span.on{{color:{ACC}}}
.plus{{position:absolute;bottom:30px;width:62px;height:62px;border-radius:31px;background:rgba(20,20,22,0.55);border:1px solid rgba(255,255,255,0.2);backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;z-index:8}}
.strip{{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}}
.pill{{padding:5px 10px;border-radius:8px;background:#fff;border:1px solid rgba(0,0,0,0.12);font-size:13px;line-height:18px;color:#141310}}
.pill.menu{{background:#141310;color:#fff}}.pill.later{{background:transparent;border-style:dashed;color:#4A4843}}.strip .arr{{color:#8A8780;font-size:13px}}
.count{{font-size:13px;line-height:18px;color:#4A4843;margin-top:6px}}
.alert{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:270px;border-radius:14px;background:rgba(44,44,46,0.82);backdrop-filter:blur(30px);font-family:-apple-system,system-ui;color:#fff;text-align:center;overflow:hidden;z-index:9}}
.alert .at2{{padding:18px 16px 4px;font-size:17px;line-height:22px;font-weight:600}}.alert .am{{padding:0 16px 16px;font-size:13px;line-height:18px}}
.alert .amap{{height:96px;margin:0 16px 14px;border-radius:10px;background:#2B2C30;position:relative;overflow:hidden}}
.alert .ab{{border-top:0.5px solid rgba(255,255,255,0.16);height:44px;display:flex;align-items:center;justify-content:center;font-size:17px;color:#0A84FF}}
.sheetmenu{{position:absolute;right:16px;bottom:104px;width:250px;border-radius:18px;background:rgba(30,30,33,0.78);backdrop-filter:blur(30px);border:1px solid rgba(255,255,255,0.2);overflow:hidden;z-index:9}}
.sheetmenu div{{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;font-size:17px;line-height:22px}}
.sheetmenu div+div{{border-top:0.5px solid rgba(255,255,255,0.12)}}
.dot{{position:absolute;width:10px;height:10px;border-radius:5px;box-shadow:0 1px 3px rgba(0,0,0,0.35)}}
.crop{{width:393px;height:560px;border-radius:32px;overflow:hidden;position:relative}}
.mini{{font-size:13px;line-height:18px;color:#4A4843;margin-top:8px}}
.ntfs .ntf{{background:rgba(44,44,46,0.86)}}
.ed{{font-family:ED;font-size:21px;line-height:27px}}
"""


def glow():
    return '<div class="glow"></div>'


def phone(inner, light=True):
    return f'<div class="ph">{glow() if light else ""}{inner}</div>'


def pills(steps):
    out = []
    for i, (text, kind) in enumerate(steps):
        if i:
            out.append('<span class="arr">→</span>')
        out.append(f'<span class="pill {kind}">{text}</span>')
    return f'<div class="strip">{"".join(out)}</div>'


def render(name, title, intro, cols, extra=''):
    caps = ''.join(f'<div class="cap"><b>{label}</b>{nw(text)}{strip}</div>' for label, text, strip, _, _ in cols)
    cells = ''.join(f'<div class="{"rec" if rec else ""}" style="border-radius:44px">{body}</div>' for _, _, _, body, rec in cols)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>{title}</h1>'
            f'<div class="intro">{nw(intro)}</div><div class="grid" style="--cols:{len(cols)}">{caps}{cells}</div>{extra}'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = HERE / f'{name}.html'
    page.write_text(html)
    width = 48 * 2 + 393 * len(cols) + 40 * (len(cols) - 1)
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom',
                          '--virtual-time-budget=4000', f'--window-size={width},3000', f'file://{page}'], capture_output=True, text=True).stdout
    height = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    out = OUTDIR / f'{name}.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=2', f'--screenshot={out}', f'--window-size={width},{height}',
                    '--virtual-time-budget=4000', f'file://{page}'], check=True, capture_output=True)
    page.unlink()  # la página es de paso: lleva rutas de esta Mac
    print('ok', out, width, height)


def nav(left='chevron-back', title='', right=''):
    return (f'<div class="nav"><div class="g44">{ic(left, 22, TXT)}</div><div class="navt">{title}</div>'
            f'<div style="width:44px">{right}</div></div>')


def progress(now, total=6):
    dots = ''.join(f'<i class="{"now" if k == now else "done" if k < now else ""}"></i>' for k in range(total))
    return f'<div class="prog">{dots}</div>'


def pending(icon, title, detail, action, on=False):
    return (f'<div class="pr"><div class="it">{ic(icon, 22, TXT)}</div><div class="pt"><b>{nw(title)}</b><span>{nw(detail)}</span></div>'
            f'<span class="act{" on" if on else ""}">{action}</span></div>')


def business_tabs(on='Hoy'):
    tabs = ''.join(f'<span class="{"on" if t == on else ""}">{ic(i, 24, ACC if t == on else SEC)}{t}</span>'
                   for t, i in (('Hoy', 'today-outline'), ('Menús', 'book-outline'), ('Mi Patio', 'storefront-outline')))
    return (f'<div class="tabs" style="left:41px;width:240px">{tabs}</div>'
            f'<div class="plus" style="left:289px">{ic("add", 30, ACC)}</div>')


def foodie_tabs(on='Mapa', plus=False):
    left = 41 if plus else 61
    tabs = ''.join(f'<span class="{"on" if t == on else ""}">{ic(i, 24, ACC if t == on else SEC)}{t}</span>'
                   for t, i in (('Mapa', 'map-outline'), ('Patios', 'storefront-outline'), ('Perfil', 'person-outline')))
    bar = f'<div class="tabs" style="left:{left}px;width:{240 if plus else 270}px">{tabs}</div>'
    return bar + (f'<div class="plus" style="left:289px">{ic("add", 30, ACC)}</div>' if plus else '')


# ─────────────────────────────── 5 · Alta del negocio ───────────────────────────────
def alta_phones():
    days = ''.join(f'<span class="{"on" if on else ""}">{d}</span>' for d, on in
                   (('LU', 1), ('MA', 1), ('MI', 1), ('JU', 1), ('VI', 1), ('SA', 1), ('DO', 0)))
    a = phone(bv.status() + nav('chevron-back') + '<div class="nav" style="pointer-events:none">' + progress(3) + '</div>'
              '<div class="page"><div class="stt">Días y horarios</div><div class="sts">Selecciona los días que abres.</div>'
              f'<div class="days">{days}</div>'
              '<div class="box" style="margin-top:12px"><div class="two"><div class="fld"><div class="fl2">Abre</div><div class="fv">8:00</div></div>'
              '<div class="fld"><div class="fl2">Cierra</div><div class="fv">18:00</div></div></div></div>'
              f'<div class="b50 acc" style="margin-top:24px">Continuar</div></div>')

    tu_menu = ('<div class="box"><div style="padding:12px"><div style="font-size:21px;line-height:26px">'
               f'<span style="color:{SEC}">Ya lo ven.</span> Menú del día · $85</div>'
               f'<div style="font-size:15px;line-height:20px;color:{SEC};margin-top:4px">{nw("Caldo de pollo, mole con arroz y 3 más")}</div>'
               f'<div style="display:flex;gap:16px;margin-top:12px"><span class="act">Se acabó algo</span><span class="act">Compartir</span></div></div></div>')
    rows = (pending('time-outline', 'Tu horario', 'Te avisamos una hora antes de abrir', 'Poner', True)
            + pending('card-outline', 'Cómo te pagan', 'Sale en tu ficha, junto al horario', 'Elegir')
            + pending('image-outline', 'La foto de tu lugar', 'Lo primero que ve la gente', 'Subir')
            + pending('storefront-outline', 'Fondita', 'Lo sacamos de tu menú', 'Cambiar'))
    b = phone(bv.status()
              + f'<div style="position:absolute;top:62px;right:16px;width:150px" class="seg"><span class="on">Hoy</span><span>Semana</span></div>'
              + f'<div class="page" style="top:104px"><div class="lab" style="padding-top:8px">Tu menú</div>{tu_menu}'
              + f'<div class="lab">Termina tu ficha</div><div class="box">{rows}</div></div>' + business_tabs())

    c = phone(bv.status() + nav('chevron-back', 'Antes de publicar')
              + '<div class="page"><div class="sts" style="margin-top:0">Así te encuentran en el mapa.</div>'
              + '<div class="box" style="margin-top:24px"><div class="fld"><div class="fl2">Nombre del negocio</div><div class="fv">Fonda Doña Rosa</div></div></div>'
              + f'<div class="box" style="margin-top:12px"><div class="pr"><div class="it">{ic("navigate-outline", 22, TXT)}</div>'
              + f'<div class="pt"><b>Usar mi ubicación actual</b><span>{nw("La forma más rápida de aparecer en el mapa.")}</span></div>{ic("chevron-forward", 16, MUTE)}</div></div>'
              + '<div class="b50 acc" style="margin-top:24px">Publicar</div></div>')

    return a, b, c


def alta():
    a, b, c = alta_phones()
    cols = [
        ('A · Como está', 'Seis preguntas antes de que Patio lea su menú; el horario, la que más cuesta, llega cuarta.',
         pills([('Nombre', ''), ('Tipo', ''), ('Ubicación', ''), ('Horario', ''), ('Pagos', ''), ('Foto', ''), ('Tu menú', 'menu')])
         + '<div class="count">6 pasos antes del primer menú.</div>', a, False),
        ('B · Nombre y dónde, luego tu menú', 'Lo mínimo para salir en el mapa y, después, la foto del menú. Lo demás queda en Hoy '
         'como pendientes, con la misma fila de siempre y el editor de Editar negocio; el tipo lo propone Patio al leer el menú '
         '(eso hay que construirlo). Recomendada.',
         pills([('Nombre', ''), ('Ubicación', ''), ('Tu menú', 'menu'), ('Horario, pagos y foto, en Hoy', 'later')])
         + '<div class="count">2 pasos antes del primer menú.</div>', b, True),
        ('C · Primero tu menú', 'La foto de una vez y el nombre y la ubicación al publicar. Es lo más corto, pero pide datos justo '
         'al publicar y la vista previa del póster sale sin nombre.',
         pills([('Tu menú', 'menu'), ('Nombre y ubicación al publicar', ''), ('Lo demás, en Hoy', 'later')])
         + '<div class="count">0 pasos antes; 2 datos al publicar.</div>', c, False),
    ]
    render('decision-5-alta-2026-12-31', '5 · El alta del negocio',
           'Lo difícil es que el negocio publique el primer día. Hoy pasa seis pantallas antes de ver lo que Patio hace mejor: leer su '
           'menú de una foto. En las tres, «Tómale foto a tu menú» y el editor se quedan como están.', cols)


# ─────────────────────────────── 6 · Camino al Mapa ───────────────────────────────
def perm_row(icon, title, sub):
    return (f'<div class="pr" style="padding:12px 0"><div class="it" style="background:rgba(255,255,255,0.14)">{ic(icon, 22, "#fff")}</div>'
            f'<div class="pt"><b>{title}</b><span>{nw(sub)}</span></div></div>')


def perm_page(title, lead, rows, button):
    return phone(bv.status()
                 + f'<div class="page" style="top:96px;left:28px;right:28px;text-align:center"><img src="file://{MARK}" style="width:53px;height:24px;margin-bottom:24px">'
                 + f'<div class="ot">{title}</div><div class="ob" style="margin-top:8px">{nw(lead)}</div>'
                 + f'<div style="margin-top:24px;text-align:left">{"".join(rows)}</div></div>'
                 + f'<div class="ft"><div class="b50 gls">{button}</div><div class="skip"></div></div>', light=False)


def camino():
    a = perm_page('Permisos', 'Dos cosas y arrancamos.',
                  [perm_row('location-outline', 'Ubicación', 'Para mostrarte lo que hay cerca'),
                   perm_row('notifications-outline', 'Notificaciones', 'Para avisarte cuando publican tus lugares')], 'Continuar')
    b = perm_page('Ubicación', 'Para mostrarte lo que hay cerca.',
                  [perm_row('location-outline', 'Lo de hoy, a tu alrededor', 'Fondas, taquerías y cafés de tu colonia')], 'Continuar')
    alert = ('<div class="alert"><div class="at2">¿Permitir que “Patio” use tu ubicación?</div>'
             '<div class="am">Para mostrarte lo que hay cerca.</div><div class="amap">'
             f'<div style="position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px;border-radius:7px;background:#0A84FF;border:2px solid #fff"></div></div>'
             '<div class="ab">Permitir una vez</div><div class="ab">Permitir al usar la app</div><div class="ab">No permitir</div></div>')
    c = phone(bv.map_scene() + '<div class="abs" style="background:rgba(0,0,0,0.38)"></div>' + bv.status() + bv.search_top()
              + foodie_tabs() + alert, light=False)
    cols = [
        ('A · Como está', '«Permisos» pide las dos y su «Continuar» deja pasar sin ver la alerta del sistema; luego «Crea tu cuenta». '
         'Apple pide que una pantalla antes de la alerta lleve un solo botón y que ese botón la abra.',
         pills([('3 pasos', ''), ('Permisos', ''), ('Crea tu cuenta', ''), ('Mapa', 'menu')]), a, False),
        ('B · Solo Ubicación', 'Una pantalla antes de la alerta, con un solo botón que la abre, como pide Apple. Los avisos, al seguir tu '
         'primer lugar; la cuenta, al reseñar o seguir, como ya pasa.',
         pills([('3 pasos', ''), ('Ubicación', ''), ('Mapa', 'menu')]), b, False),
        ('C · Directo al Mapa', 'Los tres pasos ya dicen para qué: el Mapa abre y el sistema pide la ubicación ahí, con su razón. Apple: lo '
         'ideal es que el contexto explique el permiso, y una app de mapas puede pedirla al abrir. Recomendada.',
         pills([('3 pasos', ''), ('Mapa', 'menu')]), c, True),
    ]
    render('decision-6-camino-2026-12-31', '6 · El camino al Mapa',
           'Lo que pasa entre «Entrar a Patio» y el Mapa. Reabre la pantalla de Permisos (opción C del 23 dic) y «Crea tu cuenta». '
           'La alerta es la de iOS: Patio solo escribe su razón.', cols)


# ─────────────────────────────── 7 · Listas ───────────────────────────────
def listas():
    a = phone(bv.map_scene() + bv.status() + bv.search_top()
              + '<div style="position:absolute;left:112px;top:116px;width:100px;height:48px;border-radius:24px;border:3px solid #FF6A3D"></div>'
              + foodie_tabs('Mapa'), light=False)
    rows = ''.join(bv.list_row(*row) for row in bv.LISTS)
    saved = bv.list_row('Bares de la Roma', 'De Arturo M.&nbsp;·&nbsp;8 lugares', ['tacos.jpg', 'cafe.jpg'])
    b = phone(bv.status()
              + '<div class="page" style="top:62px"><div class="seg"><span>Lugares</span><span class="on">Listas</span></div>'
              + f'<div class="lab"><span>Tus listas</span><span style="color:{ACC};font-size:15px;display:flex;align-items:center;gap:2px">{ic("add", 18, ACC)}Nueva lista</span></div>'
              + f'<div class="box">{rows}</div><div class="lab">Guardadas</div><div class="box">{saved}</div></div>' + foodie_tabs('Patios'))
    menu = (f'<div class="sheetmenu"><div>Nueva lista{ic("list-outline", 20, TXT)}</div>'
            f'<div>Reseña{ic("star-outline", 20, TXT)}</div></div>')
    c = phone(bv.map_scene() + '<div class="abs" style="background:rgba(0,0,0,0.28)"></div>' + bv.status() + bv.search_top()
              + foodie_tabs('Mapa', plus=True) + menu, light=False)
    cols = [
        ('A · Como está', 'Tus listas solo viven en el Mapa, junto a Filtros, para ver sus lugares sobre el mapa. Quien busca sus listas no '
         'piensa en el Mapa.', '', a, False),
        ('B · En Patios', 'Patios junta lo que guardas: arriba «Lugares · Listas», con «+ Nueva lista» en acento y las que guardaste de otros. '
         '«Listas» sigue en el Mapa para filtrarlo. Recomendada.', '', b, True),
        ('C · Un «+» para crear', 'El mismo «+» del negocio, junto a la barra: Nueva lista y Reseña desde cualquier pestaña. Crear queda a un '
         'toque, pero ver tus listas sigue en el Mapa. Se puede sumar a B.', '', c, False),
    ]
    render('decision-7-listas-2026-12-31', '7 · Dónde están tus listas',
           'Las listas son de lo que más se comparte y hoy cuesta encontrarlas. Nada de esto cambia cómo se ve una lista por dentro ni '
           'cómo se comparte (su botón de vidrio arriba, como en la ficha).', cols)


# ─────────────────────────────── 8 · Puntitos del mapa ───────────────────────────────
DOTS = [(60, 210), (140, 180), (230, 150), (320, 200), (96, 270), (180, 250), (270, 280), (350, 300), (40, 340), (130, 360),
        (215, 330), (300, 370), (80, 420), (170, 440), (250, 410), (340, 450), (110, 500), (200, 520), (290, 500), (55, 470)]
FOLLOWED = {2, 7, 13}


def light_map():
    minor = ''.join(f'<line x1="-300" y1="{k * 52}" x2="700" y2="{k * 52}"/>' for k in range(-6, 22))
    minor += ''.join(f'<line x1="{k * 64}" y1="-300" x2="{k * 64}" y2="1200"/>' for k in range(-6, 16))
    return ('<svg class="abs" viewBox="0 0 393 852" preserveAspectRatio="xMidYMin slice"><rect width="393" height="852" fill="#EDEDE8"/>'
            '<g transform="rotate(-16 196 426)"><rect x="236" y="150" width="150" height="118" rx="6" fill="#D9E6D6"/>'
            f'<g stroke="#FFFFFF" stroke-width="5">{minor}</g>'
            '<g stroke="#FFFFFF" stroke-width="10"><line x1="-300" y1="468" x2="700" y2="468"/><line x1="192" y1="-300" x2="192" y2="1200"/></g></g>'
            '<line x1="-50" y1="760" x2="450" y2="210" stroke="#FFFFFF" stroke-width="12"/></svg>')


def dots_crop(dark, rest):
    base = bv.map_svg() if dark else light_map()
    dots = ''.join(f'<div class="dot" style="left:{x - 5}px;top:{y - 5}px;background:{ACC if i in FOLLOWED else rest}"></div>'
                   for i, (x, y) in enumerate(DOTS))
    search = ('<div class="srch" style="top:16px;background:' + ('rgba(36,37,41,0.72)' if dark else 'rgba(255,255,255,0.72);border-color:rgba(0,0,0,0.2);color:#6F6F6A')
              + f'">{ic("search", 17, SEC if dark else "#6F6F6A")}<span>¿Qué se te antoja?</span></div>')
    return f'<div class="crop">{base}{dots}{search}</div>'


def puntitos():
    def col(rest_dark, rest_light):
        return f'<div style="display:flex;flex-direction:column;gap:16px">{dots_crop(True, rest_dark)}{dots_crop(False, rest_light)}</div>'
    cols = [
        ('A · Como está', 'Tinta llena: blanco en oscuro y negro en claro. Los que sigues, en naranja.', '', col(TXT, '#111214'), False),
        ('B · Gris tenue', 'Lo demás en gris (la tinta al 50 % en oscuro, el gris tenue en claro) y el naranja resalta solo, como en las '
         'gráficas. Se siguen viendo: 4.3 a 1 contra el mapa en los dos. Recomendada.', '', col(MUTE, '#6F6F6A'), True),
    ]
    render('decision-8-puntitos-2026-12-31', '8 · Los puntitos del mapa, de lejos',
           'Cuando el mapa está alejado cada lugar es un punto; de cerca salen sus dibujos. Los del horario (verde, ámbar y gris en '
           'cada fila) van en su propia imagen, la del 30 dic.', cols)


# ─────────────────────────────── 9 · Bienvenida viva, la mezcla ───────────────────────────────
def welcome(i, layer):
    title, _ = bv.SLIDES[i]
    plain = [
        'Fondas, taquerías y cafés de tu colonia: checa cuánto cuesta y a qué hora&nbsp;cierran.',
        'Te avisamos en cuanto suben su menú o tienen promo, antes de que se&nbsp;acabe.',
        'Guárdalos por ocasión —la cita, el domingo, la quincena— y pásaselos a quien&nbsp;quieras.',
    ][i]
    return (f'<div class="ph">{bv.map_scene()}<div class="abs" style="background:linear-gradient(rgba(10,11,13,.97),rgba(10,11,13,.9) 26%,rgba(10,11,13,0) 42%)"></div>'
            '<div class="abs" style="background:linear-gradient(0deg,rgba(10,11,13,.98),rgba(10,11,13,.92) 19%,rgba(10,11,13,0) 33%)"></div>'
            f'{bv.status()}<div class="ctop"><div class="ot">{title}</div><div class="ob">{plain}</div></div>{layer}{bv.footer(i)}</div>')


def menu_card():
    dishes = [('Caldo de pollo', 'Con arroz y verduras'), ('Mole con arroz', 'Pierna o muslo'), ('Agua de jamaica', '')]
    items = ''.join(f'<div style="padding:5px 0"><div style="font-size:16px;line-height:21px;font-weight:700">{n}</div>'
                    + (f'<div style="font-size:13px;line-height:18px;color:{SEC};margin-top:1px">{d}</div>' if d else '') + '</div>' for n, d in dishes)
    return (f'<div class="float" style="top:420px;padding:12px">'
            f'<div style="display:flex;justify-content:space-between;font-size:13px;line-height:18px;font-weight:700;color:{SEC}"><span>MENÚ DEL DÍA</span><span>$85</span></div>'
            f'<div style="margin-top:6px">{items}</div>'
            f'<div style="margin-top:8px;font-size:13px;line-height:18px;color:{SEC}">{nw("Fonda Doña Rosa · 350 m · cierra 18:00")}</div></div>')


def list_page():
    places = [('Fonda Doña Rosa', 'Jardines del Pedregal de San Ángel', 'caldo.jpg'), ('Tamales Doña Mary', 'Portales Norte', 'tamales.jpg'),
              ('Café La Esquina', 'Narvarte Poniente', 'cafe.jpg')]
    rows = ''.join(f'<div class="row" style="align-items:center"><div class="tile" style="background-image:{url(p)}"></div><div class="copy">'
                   f'<div class="nm" style="font-size:16px">{n}</div><div class="ar">{nw(a)}</div></div></div>' for n, a, p in places)
    share = f'<div class="g44" style="width:44px;height:44px">{ic("arrow-redo-outline", 20, TXT)}</div>'
    return (f'<div class="float panel" style="top:360px"><div style="display:flex;align-items:center;gap:12px;padding:12px 12px 0">'
            f'<div style="flex:1"><div class="ed">El domingo</div><div class="ar">De Sofía R.&nbsp;·&nbsp;5 lugares</div></div>{share}</div>'
            f'<div class="g">{rows}</div></div>')


def bienvenida():
    n1 = ('Fonda Doña Rosa', '¡Ya hay menú! Hoy toca caldo de pollo, mole con arroz y agua de&nbsp;jamaica.', 'ahora', 'caldo.jpg')
    n2 = ('Tacos El Güero de la Portales', '2×1 en suadero hasta las 15:00. Nomás&nbsp;hoy.', 'hace 12 min', 'suadero.jpg')
    n3 = ('Tamales Doña Mary', '¡Ya hay menú! Hoy toca rajas con queso, verdes y&nbsp;dulces.', '7:12', 'tamales.jpg')
    notes = f'<div class="ntfs" style="top:330px">{bv.notif(*n1)}{bv.notif(*n2)}{bv.notif(*n3)}</div>'
    cols = [
        ('1 · El Mapa con el menú a la vista', 'Primero qué hay de comer, en seminegrita; el lugar, el precio y la hora abajo en gris, un solo '
         'peso. El texto de abajo, sin negritas sueltas.', '', welcome(0, menu_card()), False),
        ('2 · Los avisos como llegan', 'Tres tiras con el largo real del texto y la foto del guisado, como ya las manda Patio desde el 29 dic.',
         '', welcome(1, notes), False),
        ('3 · Tu lista, lista para pasarla', 'Una lista abierta con su botón de compartir arriba, el mismo de vidrio de la ficha y de una '
         'lista de verdad: no choca con cómo se comparte.', '', welcome(2, list_page()), False),
    ]
    render('decision-9-bienvenida-2026-12-31', '9 · La bienvenida viva, la mezcla',
           'Lo que pediste el 29 dic: el Mapa como fondo (de la C), el menú del lugar a la vista, los avisos reales y tus listas con '
           'compartir. El copy es el tuyo, sin las negritas. Al terminar ya estás en el Mapa.', cols)


if __name__ == '__main__':
    which = sys.argv[1:] or ['alta', 'camino', 'listas', 'puntitos', 'bienvenida']
    for name in which:
        globals()[name]()
