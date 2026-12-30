"""Libro del sistema (30 dic 2026): Dónde jugamos, Lo que cambiamos y Leyes de la red pasan de
texto a esquema, y los correos entran con su anatomía y todos sus diseños.

Corre después de la pasada editorial, sobre el libro que ella deja:
python3 scripts/design/libro_editorial.py <libro anterior> && python3 scripts/design/libro_esquemas.py
Se puede correr otra vez: cambia cada página por su id y su CSS va entre dos marcas.
"""
import math, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
BOOK = ROOT / 'artifacts' / 'patio-sistema.html'
h = BOOK.read_text()

# ---------------------------------------------------------------- utilidades

def span(pid):
    m = re.search(r'<section class="pg[^"]*" id="%s" data-part="\d">.*?</section>\n*' % re.escape(pid), h, re.S)
    return (m.start(), m.end()) if m else None

def put(pid, new):
    global h
    a, b = span(pid)
    h = h[:a] + new.rstrip('\n') + '\n\n' + h[b:]

def place_after(after, pid, new):
    """Pone la página después de `after`; si ya existe, la cambia en su lugar."""
    global h
    if span(pid):
        put(pid, new)
        return
    a, b = span(after)
    h = h[:b] + new.rstrip('\n') + '\n\n' + h[b:]

def page(pid, part, hl, lee, fig):
    return (f'<section class="pg" id="{pid}" data-part="{part}">\n'
            f'  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            f'  <div class="head"><p class="ey"></p><h2 class="hl">{hl}</h2></div>\n'
            f'  {lee}\n  {fig}\n'
            f'  <span class="pn"></span>\n</section>\n')

def lee(intro='', rules=(), numbered=False):
    out = '<div class="lee">'
    if intro:
        out += f'<p class="in">{intro}</p>'
    if rules:
        tag = 'ol class="nl d"' if numbered else 'ul class="rl"'
        out += f'<{tag}>' + ''.join(f'<li>{r}</li>' for r in rules) + f'</{tag.split()[0]}>'
    return out + '</div>'

def nw(t):
    """El último espacio, sin romper: ningún renglón termina con una palabra sola."""
    if '&nbsp;' in t[-24:]:
        return t
    i = t.rfind(' ')
    return t if i < 0 else t[:i] + '&nbsp;' + t[i + 1:]

def f1(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')

# ---------------------------------------------------------------- Crecer 01 · Dónde jugamos

def quad(name, owners, desc, extra='', patio=False):
    return (f'<div class="dj-q{" pt" if patio else ""}">'
            f'<p class="dj-e">Océano rojo</p><p class="dj-n">{name}</p><p class="dj-o">{owners}</p>'
            f'<p class="dj-d">{nw(desc)}</p>{extra}</div>')

def rival(name, desc, cls):
    return (f'<div class="dj-x {cls}"><p class="dj-e">El rival de verdad</p>'
            f'<p class="dj-xn">{name}</p><p class="dj-xd">{nw(desc)}</p></div>')

patio = ('<div class="dj-q pt"><p class="dj-e">Lo que juega Patio</p>'
         '<p class="dj-t">Qué sirven hoy aquí&nbsp;cerca</p>'
         '<ul class="dj-l"><li>El menú de hoy</li><li>A pie</li><li>Lo que sigues</li></ul>'
         + rival('El estado de WhatsApp', 'El negocio ya sube su menú ahí; se pierde en 24&nbsp;horas.', 'wa') + '</div>')
# La flecha del perfil de Google: sale de su recuadro y entra al lugar de Patio.
arrow = ('<svg class="dj-a" width="920" height="502" viewBox="0 0 920 502" aria-hidden="true">'
         '<defs><marker id="dj-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
         '<path d="M0,0 L10,5 L0,10 z" fill="#9A9A94"/></marker></defs>'
         '<path d="M406,256 L406,172" fill="none" stroke="#9A9A94" stroke-width="1" stroke-dasharray="3 4" marker-end="url(#dj-ah)"/></svg>')
fig = ('<div class="a dj" style="left:560px;top:236px;width:920px">'
       '<div class="dj-c"><span></span><span>A pie, en tu colonia</span><span>Donde sea</span></div>'
       '<div class="dj-g">'
       '<p class="dj-r">Lo de hoy</p>' + patio
       + quad('Redes', 'Instagram y TikTok', 'El antojo y el alcance de la cuenta.')
       + '<p class="dj-r">Lo de siempre</p>'
       + quad('Mapas', 'Google Maps', 'Dónde está, a qué hora abre y qué opinan.',
              rival('El perfil de Google', 'Puede copiar «lo de hoy» cuando quiera; gana quien tenga la colonia&nbsp;primero.', 'go'))
       + quad('Reparto', 'Rappi, Uber Eats y DiDi', 'La comida a la puerta, con comisión.')
       + '</div>' + arrow + '</div>')
put('p-e01', page('p-e01', 8, '<b>Dónde jugamos.</b> Lo de hoy, a pie, en tu&nbsp;colonia.',
    lee('La comida en el teléfono ya tiene dueños: mapas, redes y reparto pelean la misma búsqueda. '
        'Patio se queda con la pregunta que ninguno contesta: qué sirven hoy aquí&nbsp;cerca.',
        ['<b>El menú de hoy</b>Lo que sirven hoy, con su precio, antes de&nbsp;salir.',
         '<b>A pie</b>Los lugares de tu colonia, del más cercano al más&nbsp;lejano.',
         '<b>Lo que sigues</b>El aviso cuando tu lugar publica su&nbsp;menú.']), fig))

# ---------------------------------------------------------------- Crecer 02 · Lo que cambiamos
# El lienzo de la estrategia, de pie: una fila por factor y, a la derecha, cuánto ofrece cada quien.
MOVES = [
    ('Eliminar', [('Comisión', 'El negocio no paga por venta.', 'M', 'N'),
                  ('Reparto', 'Se va a pie o se llama.', 'M', 'N'),
                  ('Anuncios en el orden', 'Manda la cercanía.', 'M', 'N')]),
    ('Reducir', [('Estrellas y reseñas', 'Cuentan menos que lo de hoy.', 'M', 'P'),
                 ('Foto de catálogo', 'Vale la foto del día.', 'M', 'P'),
                 ('Búsqueda abierta', 'Primero lo cercano.', 'M', 'P')]),
    ('Incrementar', [('Lo de hoy', 'El menú del día, con precio.', 'P', 'M'),
                     ('Cercanía', 'Del más cercano al más lejano.', 'P', 'M'),
                     ('Abierto ahora', 'Lo que sí está sirviendo.', 'P', 'M')]),
    ('Crear', [('Menú que se sigue', 'Como una cuenta de redes.', 'N', 'M'),
               ('El aviso', 'Llega cuando el lugar publica.', 'N', 'M'),
               ('Herramienta gratis', 'Foto del pizarrón → menú listo y compartible.', 'N', 'M')]),
]
LEVEL = {'N': 640, 'P': 768, 'M': 896}
BG, GRAY, ACCENT = '#F8F8F5', '#A3A39E', '#F2612F'
ROW, GROUP, TOP = 34, 116, 32
svg = []
for x, t in ((LEVEL['N'], 'Nada'), (LEVEL['P'], 'Poco'), (LEVEL['M'], 'Mucho')):
    svg.append(f'<text class="h" x="{x}" y="14" text-anchor="middle">{t}</text>')
    svg.append(f'<line x1="{x}" y1="24" x2="{x}" y2="{TOP + 4 * GROUP}" stroke="rgba(17,18,20,.08)" stroke-width="1"/>')
pts = {'cat': [], 'pat': []}
for g, (move, rows) in enumerate(MOVES):
    y0 = TOP + g * GROUP
    svg.append(f'<line x1="0" y1="{y0}" x2="920" y2="{y0}" stroke="rgba(17,18,20,.14)" stroke-width="1"/>')
    svg.append(f'<text class="h" x="0" y="{y0 + 30}">{move}</text>')
    for r, (name, desc, cat, pat) in enumerate(rows):
        cy = y0 + 25 + r * ROW
        svg.append(f'<text class="t" x="120" y="{cy + 5}">{name}</text>')
        svg.append(f'<text class="s" x="300" y="{cy + 4.5}">{desc}</text>')
        pts['cat'].append((LEVEL[cat], cy, cat))
        pts['pat'].append((LEVEL[pat], cy, pat))
for key, color in (('cat', GRAY), ('pat', ACCENT)):
    line = ' '.join(f'{x},{y}' for x, y, _ in pts[key])
    svg.append(f'<polyline points="{line}" fill="none" stroke="{color}" stroke-width="2" stroke-linejoin="round"/>')
for key, color in (('cat', GRAY), ('pat', ACCENT)):
    for x, y, lv in pts[key]:
        svg.append(f'<circle cx="{x}" cy="{y}" r="6.5" fill="{BG}"/>')
        svg.append(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{BG if lv == "N" else color}" stroke="{color}" stroke-width="1.5"/>')
yb = TOP + 4 * GROUP + 24
svg.append(f'<circle cx="{LEVEL["N"]}" cy="{yb - 4.5}" r="4" fill="{GRAY}"/><text class="u" x="{LEVEL["N"] + 12}" y="{yb}">Mapas, redes y reparto</text>')
svg.append(f'<circle cx="{LEVEL["M"]}" cy="{yb - 4.5}" r="4" fill="{ACCENT}"/><text class="u" x="{LEVEL["M"] - 12}" y="{yb}" text-anchor="end">Patio</text>')
H2 = yb + 8
fig = (f'<figure class="cr-fig" style="left:560px;top:236px"><svg class="cr-svg" viewBox="0 0 920 {H2}" width="920" height="{H2}" role="img" '
       'aria-label="Lo que cambia Patio. Elimina la comisión, el reparto y los anuncios en el orden; reduce estrellas y reseñas, '
       'la foto de catálogo y la búsqueda abierta; sube lo de hoy, la cercanía y lo abierto ahora; crea el menú que se sigue, '
       'el aviso y la herramienta gratis. Mapas, redes y reparto ofrecen mucho de lo primero y poco o nada de lo último; Patio, al revés.">'
       + ''.join(svg) + '</svg></figure>')
put('p-e02', page('p-e02', 8, '<b>Lo que cambiamos.</b> Cuatro movimientos sobre la&nbsp;categoría.',
    lee('Patio quita lo que cobra o estorba, baja lo que pesa, sube lo que decide la comida de hoy y crea lo&nbsp;que nadie&nbsp;ofrece.',
        ['<b>Cómo se lee</b>Cada punto dice cuánto ofrece cada quien, de nada a&nbsp;mucho.']), fig))

# ---------------------------------------------------------------- Crecer 03 · Leyes de la red
# Una curva por colonia: arranca lenta, despega, toca techo y, llena, se abre la siguiente.
def logistic(x, x0, k, base, height):
    return base - height / (1 + math.exp(-k * (x - x0)))

def path(xs, fn):
    return 'M' + ' L'.join(f'{f1(x)},{f1(fn(x))}' for x in xs)

BASE = 222
first = path(range(0, 921, 8), lambda x: logistic(x, 330, 0.026, BASE, 168))
nxt = path(range(560, 921, 8), lambda x: logistic(x, 770, 0.03, BASE, 124))
BANDS = [(0, 'Arranque'), (234, 'Despegue'), (468, 'Techo'), (702, 'Foso')]
svg = []
for x in (226, 460, 694):
    svg.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{BASE}" stroke="rgba(17,18,20,.12)" stroke-width="1" stroke-dasharray="3 4"/>')
for x, t in BANDS:
    svg.append(f'<text class="t" x="{x}" y="14">{t}</text>')
svg.append(f'<line x1="0" y1="{BASE}" x2="920" y2="{BASE}" stroke="rgba(17,18,20,.24)" stroke-width="1"/>')
svg.append(f'<path d="{first}" fill="none" stroke="{ACCENT}" stroke-width="2" stroke-linecap="round"/>')
svg.append(f'<path d="{nxt}" fill="none" stroke="{ACCENT}" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>')
svg.append(f'<circle cx="560" cy="{BASE}" r="4" fill="{ACCENT}"/>')
svg.append(f'<text class="u" x="916" y="{f1(logistic(916, 330, 0.026, BASE, 168) - 10)}" text-anchor="end">Una colonia</text>')
svg.append(f'<text class="u" x="916" y="{f1(logistic(916, 770, 0.03, BASE, 124) + 22)}" text-anchor="end">La siguiente</text>')
svg.append(f'<text class="s" x="0" y="{BASE - 18}">↑ Negocios que publican cada día</text>')
svg.append(f'<text class="s" x="920" y="{BASE + 22}" text-anchor="end">Tiempo →</text>')
plot = (f'<svg class="cr-svg" viewBox="0 0 920 {BASE + 28}" width="920" height="{BASE + 28}" role="img" '
        'aria-label="Cómo crece Patio. Una colonia arranca lenta, despega, toca techo y se queda arriba; llena, se abre la siguiente, '
        'que hace la misma curva.">' + ''.join(svg) + '</svg>')
COLS = [
    [('Red atómica', 'Una colonia con sus negocios publicando a diario.'),
     ('Lado difícil', 'El negocio que publica cada día.'),
     ('Momento mágico', 'Abres y ves el menú de hoy de tus lugares.')],
    [('Primero la herramienta', 'El menú en imagen sirve aunque nadie más use Patio.'),
     ('A mano', 'Alta en persona y los primeros menús con el negocio.'),
     ('Por colonia', 'Se abre una colonia a la vez.')],
    [('Saturación', 'Colonia llena, se abre la siguiente.'),
     ('Los canales se gastan', 'Nunca un solo canal de llegada.'),
     ('Demasiada oferta', 'Orden por cercanía y abiertos hoy.')],
    [('El ciclo', 'Densidad por colonia antes que la competencia.'),
     ('Proteger al lado difícil', 'Herramienta gratis y buena.'),
     ('El chico gana el nicho', 'Fondas y venta en casa, que las apps grandes no atienden.')],
]
cols = '<div class="cs-c">' + ''.join(
    '<div>' + ''.join(f'<p class="cs-i"><b>{n}</b>{nw(d)}</p>' for n, d in col) + '</div>' for col in COLS) + '</div>'
fig = (f'<div class="a cs" style="left:560px;top:236px;width:920px">{plot}{cols}'
       '<p class="cs-f">Fuente: Andrew Chen, <i>The Cold Start Problem</i>&nbsp;(2021).</p></div>')
put('p-e04', page('p-e04', 8, '<b>Leyes de la red.</b> Cómo crece Patio, colonia por&nbsp;colonia.',
    lee('Patio vale más mientras más negocios publican cerca. El lado difícil es el negocio que publica cada día: '
        'todo se decide pensando en&nbsp;él.'), fig))

# ---------------------------------------------------------------- Correos
# Cada correo se arma con su texto de supabase/functions/send-lifecycle-emails y las medidas de
# supabase/functions/_shared/email.ts (los de entrar, de supabase/templates/generar.py).
ICON = '../assets/images/p-icon-correo.png'
SB = ('<div class="sb"><span>11:02</span><span><i class="ion">&#xf208;</i><i class="ion">&#xf631;</i>'
      '<i class="ion">&#xf187;</i></span></div>')
PEOPLE = ('<div class="gr-epl"><span>Sugerencias para ti</span><a>Ver todo</a></div>'
          '<div class="gr-epr"><img src="img/listas/cara-1.jpg" alt=""><div><b>Caro Méndez</b><small>Te invitó a Patio</small></div><span>Ver perfil</span></div>'
          '<div class="gr-epr"><img src="img/listas/cara-3.jpg" alt=""><div><b>Sofía Ramírez</b><small>Te sigue</small></div><span>Ver perfil</span></div>'
          '<div class="gr-epr"><i>M</i><div><b>Mariana del Pedregal de San Ángel</b><small>Luis y 2 más en común</small></div><span>Ver perfil</span></div>')

def foot(to, why=None):
    if why:
        return (f'{nw(why)}<br>Enviado a&nbsp;{to}<br><a>Dejar de recibir estos correos</a><br>'
                '<a>Ayuda</a>&nbsp;&nbsp;|&nbsp;&nbsp;Patio, Ciudad de&nbsp;México')
    return f'Enviado a&nbsp;{to}<br><a>Ayuda</a>&nbsp;&nbsp;|&nbsp;&nbsp;Patio, Ciudad de&nbsp;México'

def mail(subject, to, title, paras, button=None, people=False, why=None, cap=''):
    body = f'<img class="gr-el" src="{ICON}" alt="Patio"><p class="gr-et">{nw(title)}</p>'
    for i, p in enumerate(paras):
        cls = p[1] if isinstance(p, tuple) else ('l' if i == len(paras) - 1 else '')
        text = p[0] if isinstance(p, tuple) else p
        body += f'<p class="{"gr-ec" if cls == "code" else "gr-ep " + cls}">{text if cls == "code" else nw(text)}</p>'
    if button:
        body += f'<span class="gr-eo">{button}</span>'
    if people:
        body += PEOPLE
    body += f'<p class="gr-ef"{"" if people else " style=\"margin-top:0\""}>{foot(to, why)}</p>'
    return (f'<figure><div class="z70"><div class="phone"><div class="screen"><div class="vp gr-mail">{SB}'
            f'<div class="gr-mh"><p class="gr-ms">{nw(subject)}</p><div class="gr-mf"><img src="{ICON}" alt="">'
            f'<div><b>Patio</b><small>Para: {to}</small></div><span>11:00</span></div></div>'
            f'<div class="gr-eb">{body}</div></div></div></div></div><figcaption>{cap}</figcaption></figure>')

def phones(items):
    return '<div class="a prw" style="left:560px;top:236px">' + ''.join(items) + '</div>'

NEG, COM = 'maria@correo.com', 'ana@correo.com'

# La pantalla de las llaves (Notificaciones › Correo) vivía en la primera página de correos: pasa junto a la
# tabla de cuándo llega cada uno.
SETTINGS = None
for pid in ('n-cor', 'n-cor2'):
    a, b = span(pid)
    m = re.search(r'<figure><div class="z70"><div class="phone"><div class="screen dkm">.*?</figure>', h[a:b], re.S)
    if m and 'Consejos para tu negocio' in m.group(0):
        SETTINGS = m.group(0)
        break
assert SETTINGS, 'falta la pantalla de Notificaciones › Correo'

# Correos 01 · la anatomía de uno, fuera del teléfono, con sus partes numeradas.
def part(n, inner, below):
    return f'<div class="an-p" data-n="{n}" style="margin-bottom:{below}px">{inner}</div>'

card = ('<div class="a" style="left:560px;top:236px"><div class="an">'
        + part(1, f'<img class="gr-el" src="{ICON}" alt="Patio">', 32)
        + part(2, '<p class="gr-et">Ana, mira quién está en&nbsp;Patio</p>', 8)
        + part(3, '<p class="gr-ep">Síguelas para ver los lugares que guardan y lo que&nbsp;opinan.</p>', 24)
        + part(4, '<span class="gr-eo">Abrir Patio</span>', 32)
        + part(5, PEOPLE, 32)
        + part(6, f'<p class="gr-ef">{foot(COM, "Te llegó porque tienes un perfil en Patio.")}</p>', 0)
        + '</div></div>')
inbox = ('<figure class="a an-b" style="left:1016px;top:236px;width:464px"><div class="an-i">'
         '<i class="an-u"></i><div><p class="an-h"><b>Patio</b><span>11:00</span></p>'
         '<p class="an-s">Caro, Sofía y más personas en&nbsp;Patio</p>'
         '<p class="an-v">Mira qué lugares&nbsp;recomiendan.</p></div></div>'
         '<figcaption><b>En la bandeja</b>El asunto y, en gris, la línea que adelanta el&nbsp;correo.</figcaption></figure>')
put('n-cor', page('n-cor', 5, '<b>Correos.</b> Pocos y útiles, con la forma de la app y su salida en cada&nbsp;uno.',
    lee('Una columna de 600 con la letra del sistema, siempre en&nbsp;claro.',
        ['<b>Logo</b>48, con esquina 11 y un&nbsp;filo.',
         '<b>Título</b>24/30, en seminegrita. Ninguna palabra&nbsp;sola.',
         '<b>Texto</b>17/24, en uno o dos&nbsp;párrafos.',
         '<b>Botón</b>50 de alto y esquina 12.5, en naranja: uno por&nbsp;correo.',
         '<b>Sugerencias para ti</b>Foto de 44, su porqué y «Ver perfil» en&nbsp;gris.',
         '<b>Pie</b>12/16: por qué te llegó, a quién y «Dejar de recibir estos&nbsp;correos».'], numbered=True),
    card + '\n  ' + inbox))

# Correos 02 · para entrar: el código, en el aviso y abierto.
MAILICON = ('<span class="nt-m"><svg viewBox="0 0 38 38" width="38" height="38" aria-hidden="true">'
            '<rect width="38" height="38" rx="9" fill="#1A82FB"/><rect x="8.5" y="11.5" width="21" height="15" rx="2.5" fill="#fff"/>'
            '<path d="M9.5 13 L19 20 L28.5 13" fill="none" stroke="#1A82FB" stroke-width="1.6" stroke-linejoin="round"/></svg></span>')
lock = ('<figure><div class="z70"><div class="phone"><div class="screen"><div class="vp lock">'
        '<div class="sb"><span></span><span><i class="ion">&#xf208;</i><i class="ion">&#xf631;</i><i class="ion">&#xf187;</i></span></div>'
        '<p class="ldate">viernes 7 de noviembre</p><p class="ltime">11:02</p>'
        f'<div class="nt">{MAILICON}<div class="tx"><div class="hd"><b>Patio</b><small>ahora</small></div>'
        '<p><b class="nt-s">482913 es tu código para entrar a&nbsp;Patio</b></p></div></div>'
        '</div></div></div></div><figcaption><b>En el aviso</b> · el código se lee sin abrir el&nbsp;correo</figcaption></figure>')
code = mail('482913 es tu código para entrar a Patio', COM, 'Tu código para entrar a Patio',
            [('Escríbelo en la&nbsp;app:', ''), ('482913', 'code'),
             ('Si abriste este correo en tu celular, puedes <a>entrar con un&nbsp;toque</a>.', 's8'),
             ('No lo compartas: nadie de Patio te lo va a pedir. Si no lo pediste, ignora este&nbsp;correo.', 's32')],
            cap='<b>Abierto</b> · al entrar con tu correo')
place_after('n-cor', 'n-cor5', page('n-cor5', 5, '<b>Correos.</b> Para entrar, solo el&nbsp;código.',
    lee('Llega al momento, solo cuando lo&nbsp;pides.',
        ['<b>El código, primero</b>Va al inicio del asunto: se lee en el aviso, sin abrir el&nbsp;correo.',
         '<b>Se escribe en la app</b>En 34/40, con aire entre los números. Desde el celular, también entra con un&nbsp;toque.',
         '<b>Nadie lo pide</b>Nadie de Patio te va a pedir el&nbsp;código.']),
    phones([lock, code])))

# Correos 03 · consejos para el negocio, sus primeros días.
neg = [
    mail('Tu primer menú en Patio, en un minuto', NEG, 'Tu primer menú, en un minuto',
         ['Toma una foto del pizarrón o de la hoja de Fonda Poblana y Patio escribe cada platillo con su precio. Revisas, cambias lo que no hay y publicas.',
          'Al publicarlo, lo ve quien te sigue y quien busca comer cerca.'],
         'Publicar el menú', why='Te llegó porque abriste tu negocio en Patio esta semana.',
         cap='<b>Día 1</b> · si todavía no&nbsp;publica'),
    mail('Que tus clientes te sigan en Patio', NEG, 'Que tus clientes te sigan',
         ['Comparte la ficha de Fonda Poblana por WhatsApp o pon la imagen de tu menú en tus estados. Quien te sigue sabe qué hay hoy sin preguntarte.'],
         'Compartir mi ficha', why='Te llegó porque abriste tu negocio en Patio esta semana.',
         cap='<b>Día 3</b> · para que lo&nbsp;sigan'),
    mail('Avisa cuando algo cambie', NEG, 'Avisa cuando algo cambie',
         ['Si hoy no abres, si se acabó un platillo o si tienes una promoción, avísalo desde el «+». Les llega a quienes te siguen.'],
         'Abrir Patio', why='Te llegó porque abriste tu negocio en Patio hace una semana.',
         cap='<b>Día 7</b> · para&nbsp;avisar'),
    mail('Ganaste un mes de Patio Pro', NEG, 'Ganaste un mes de Patio Pro',
         ['Un negocio que llegó con tu código ya publica su menú. Tienes 30 días de Pro: tu menú y tus promociones llegan a quien mira tu zona y no te sigue.'],
         'Ver mi plan', why='Te llegó porque compartiste tu código de Patio.',
         cap='<b>Al ganarlo</b> · por invitar a otro&nbsp;negocio'),
]
place_after('n-cor5', 'n-cor3', page('n-cor3', 5, '<b>Correos.</b> Consejos para tu&nbsp;negocio.',
    lee('Sus primeros días en Patio, una sola cosa por&nbsp;correo.',
        ['<b>El título dice qué hacer</b>Y el botón lo abre en la&nbsp;app.',
         '<b>Con su nombre</b>El texto nombra su lugar: «la hoja de Fonda&nbsp;Poblana».',
         '<b>Se apagan</b>En Notificaciones › Correo, «Consejos para tu&nbsp;negocio».']),
    phones(neg)))

# Correos 04 · amigos y novedades.
soc = [
    mail('Fonda Poblana se unió a Patio con tu invitación', NEG, 'Fonda Poblana se unió con tu invitación',
         ['Cuando publique su menú tres días distintos, los dos ganan un mes de Patio Pro.'],
         'Abrir Patio', why='Te llegó porque compartiste tu código de Patio.',
         cap='<b>Al usar su código</b> · a quien lo&nbsp;invitó'),
    mail('Esta semana en tus reseñas', COM, 'Esta semana en tus reseñas',
         ['A 12 personas les gustó lo que escribiste y tienes 3 comentarios nuevos.'],
         'Ver en Patio', why='Te llegó porque escribiste reseñas en Patio.',
         cap='<b>Los lunes</b> · si alguien le dio me gusta o&nbsp;comentó'),
    mail('Caro, Sofía y más personas en Patio', COM, 'Ana, mira quién está en Patio',
         ['Síguelas para ver los lugares que guardan y lo que opinan.'],
         'Abrir Patio', people=True, why='Te llegó porque tienes un perfil en Patio.',
         cap='<b>Los lunes</b> · si no abrió Patio en 7&nbsp;días'),
    mail('Deja listo el menú de mañana', NEG, 'Deja listo el menú de mañana',
         ['Desde Hoy, «Deja listo lo de mañana» abre una copia del menú de hoy para el siguiente día que abres. Sale solo, a su hora.'],
         'Abrir Patio', why='Te llegó porque tienes cuenta en Patio y las novedades encendidas.',
         cap='<b>Novedades</b> · cuando Patio las&nbsp;programa'),
]
place_after('n-cor3', 'n-cor4', page('n-cor4', 5, '<b>Correos.</b> Amigos y&nbsp;novedades.',
    lee('Lo que pasó con la gente que conoces y lo nuevo de&nbsp;Patio.',
        ['<b>Los lunes</b>Tus reseñas de la semana y personas que quizá&nbsp;conozcas.',
         '<b>Cada persona con su porqué</b>Como en la app: su foto, su nombre y por qué la&nbsp;conoces.',
         '<b>Novedades</b>Patio las programa, para todos o para un&nbsp;grupo.']),
    phones(soc)))

# Correos 05 · cuándo llega cada uno, con sus llaves al lado.
a, b = span('n-cor2')
old = h[a:b]
table = re.search(r'<div class="gr-tb"[^>]*>.*?</div>', old, re.S).group(0)
table = re.sub(r'<div class="gr-tb"[^>]*>', '<div class="gr-tb" style="left:560px;top:236px;width:664px">', table)
if 'Tu código para entrar a Patio' not in table:
    table = table.replace('<p class="h">Llave</p>', '<p class="h">Llave</p> <p class="k">Tu código para entrar a Patio</p><p>Quien entra con su correo</p><p>Al pedirlo</p><p>Ninguna</p>', 1)
put('n-cor2', page('n-cor2', 5, '<b>Correos.</b> Cuándo llega cada&nbsp;uno.',
    lee('', ['<b>Salida</b>Cada uno trae su enlace para dejar de recibirlo. A las 11:00, una vez cada&nbsp;uno.',
             '<b>Una llave por tipo</b>Consejos, Amigos y Novedades se apagan en Notificaciones ›&nbsp;Correo.',
             '<b>El código</b>Llega al momento y siempre: lo pediste&nbsp;tú.']),
    table + '\n  <div class="a prw" style="left:1264px;top:236px">' + SETTINGS + '</div>'))
# El orden: anatomía, para entrar, consejos, amigos y novedades, y cuándo llega cada uno.
a, b = span('n-cor2')
sec = h[a:b]
h = h[:a] + h[b:]
a, b = span('n-cor4')
h = h[:b] + sec + h[b:]

# ---------------------------------------------------------------- estilos

CSS = '''  /* esquemas:inicio · Dónde jugamos, Lo que cambiamos, Leyes de la red y Correos (30 dic 2026) */
  .dj-c{display:grid;grid-template-columns:96px 1fr 1fr;gap:16px;margin:0 0 12px;font:600 13px/18px var(--ui);color:var(--mute)}
  .dj-g{display:grid;grid-template-columns:96px 1fr 1fr;grid-auto-rows:228px;gap:16px}
  .dj-r{margin:0;font:600 13px/18px var(--ui);color:var(--mute)}
  .dj-q{position:relative;margin:0;padding:24px;border-radius:18px;background:rgba(17,18,20,.04);box-sizing:border-box}
  .dj-q.pt{background:var(--accentSoft)}
  .dj-q>p{margin:0;max-width:168px}
  .dj-e{margin:0 0 8px;font:600 13px/18px var(--ui);color:var(--mute)}
  .dj-n{font:600 17px/22px var(--ui);color:var(--ink)}
  .dj-o{font:400 13px/18px var(--ui);color:var(--mute)}
  .dj-d{margin-top:8px!important;font:400 15px/20px var(--ui);color:var(--soft)}
  .dj-t{font:400 21px/26px var(--ui);color:var(--ink)}
  .dj-l{list-style:none;margin:16px 0 0;padding:0}
  .dj-l li{display:flex;align-items:center;gap:8px;font:400 15px/24px var(--ui);color:var(--ink)}
  .dj-l li:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent)}
  .dj-x{position:absolute;right:16px;top:16px;width:172px;padding:12px;border-radius:12px;border:1px dashed rgba(17,18,20,.36);box-sizing:border-box}
  .dj-x .dj-e{margin-bottom:6px}
  .dj-xn{margin:0;font:600 13px/18px var(--ui);color:var(--ink)}
  .dj-xd{margin:4px 0 0;font:400 13px/18px var(--ui);color:var(--soft)}
  .dj-a{position:absolute;left:0;top:30px;pointer-events:none;overflow:visible}
  .cs .cr-svg{display:block}
  .cs-c{display:grid;grid-template-columns:repeat(4,218px);gap:16px;margin-top:16px}
  .cs-c>div{border-top:.5px solid rgba(17,18,20,.14)}
  .cs-i{margin:0;padding:12px 0;min-height:82px;box-sizing:border-box;font:400 13px/18px var(--ui);color:var(--soft)}
  .cs-i b{display:block;margin-bottom:2px;font:600 15px/20px var(--ui);color:var(--ink)}
  .cs-f{margin:8px 0 0;font:400 13px/18px var(--ui);color:var(--mute)}
  .an{zoom:.82;width:390px;padding:24px;box-sizing:border-box;background:#fff;border-radius:22px;box-shadow:inset 0 0 0 1.25px rgba(17,18,20,.12);color:#1D1D1F;font-family:var(--sys)}
  .an .gr-el,.an .gr-et,.an .gr-ep,.an .gr-ef{margin:0}
  .an .gr-el{display:block}
  .an .gr-eo{display:block;width:max-content;margin:0}
  .an-p{position:relative}
  .an-p:before{content:"";position:absolute;left:calc(100% + 24px);top:50%;width:52px;height:6px;margin-top:-3px;
    background:radial-gradient(circle at 3px 3px,#9A9A94 3px,transparent 3.5px) no-repeat,linear-gradient(#9A9A94,#9A9A94) 0 2.5px/100% 1px no-repeat}
  .an-p:after{content:attr(data-n);position:absolute;left:calc(100% + 24px + 62px);top:50%;transform:translateY(-50%);font:400 18px/22px var(--ui);color:var(--soft)}
  .an-b{margin:0}
  .an-i{display:flex;gap:10px;padding:14px 16px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1px rgba(17,18,20,.12);font-family:var(--sys);color:#1D1D1F}
  .an-i>div{flex:1;min-width:0}
  .an-u{flex:none;width:10px;height:10px;margin-top:6px;border-radius:50%;background:#0A84FF}
  .an-h{display:flex;justify-content:space-between;margin:0;font:600 17px/22px var(--sys)} .an-h span{font:400 15px/20px var(--sys);color:#6E6E73}
  .an-s{margin:2px 0 0;font:400 15px/20px var(--sys)}
  .an-v{margin:2px 0 0;font:400 15px/20px var(--sys);color:#6E6E73}
  .an-b figcaption{margin-top:12px;padding:0;font:400 13px/18px var(--ui);color:var(--soft)} .an-b figcaption:before{content:none}
  .an-b figcaption b{display:block;color:var(--ink);font:600 15px/20px var(--ui)}
  .gr-ec{font:600 34px/40px var(--sys);letter-spacing:3px;margin-bottom:16px}
  .gr-ep a{color:#0066CC}
  .gr-ep.s8{margin-bottom:8px} .gr-ep.s32{margin-bottom:32px}
  .nt-m{flex:none;display:block;width:38px;height:38px}
  .nt .nt-s{font-weight:600}
  /* esquemas:fin */
'''
h = re.sub(r'  /\* esquemas:inicio.*?/\* esquemas:fin \*/\n', '', h, flags=re.S)
h = h.replace('</style>\n</head>', CSS + '</style>\n</head>', 1)

if __name__ == '__main__':
    BOOK.write_text(h)
    print('ok')
