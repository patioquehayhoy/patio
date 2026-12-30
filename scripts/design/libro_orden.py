"""Orden del libro del sistema (30 dic 2026): tamaños del logotipo y la P, una sola página de Avisos, de Planes y de
Hoy, claro y oscuro juntos y datos al día con el código. Se corre una vez sobre artifacts/patio-sistema.html."""
import pathlib
import re

BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts/patio-sistema.html'
s = BOOK.read_text(encoding='utf-8')


def span(pid):
    m = re.search(r'<section class="pg[^"]*" id="%s".*?</section>\n*' % pid, s, re.S)
    assert m, pid
    return m.start(), m.end()


def cut(pid):
    global s
    a, b = span(pid)
    block, s = s[a:b], s[:a] + s[b:]
    return block


def put(pid, html):
    global s
    a, b = span(pid)
    s = s[:a] + html + s[b:]


def after(pid, html):
    global s
    b = span(pid)[1]
    s = s[:b] + html + s[b:]


def sub(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old)
    s = s.replace(old, new)


def page(pid, part, title, body):
    return (f'<section class="pg" id="{pid}" data-part="{part}">\n'
            '  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            f'  <div class="head"><p class="ey"></p><h2 class="hl">{title}</h2></div>\n'
            f'{body}\n  <span class="pn"></span>\n</section>\n\n')


def lee(intro, rules):
    items = ''.join(f'<li><b>{t}</b>{d}</li>' for t, d in rules)
    return f'  <div class="lee"><p class="in">{intro}</p><ul class="rl">{items}</ul></div>\n'


# ── La P: área de protección. x = hueco interior (35 % del alto; en el archivo, filas 35 a 93 de 164) ──
H = 240
W = round(H * 360 / 164)
X = round(H * .35)
L, T = (920 - W - 2 * X) // 2, (540 - H - 2 * X) // 2
D = '1px dashed rgba(17,18,20,.4)'


def at(x, y, w, h, style='', text=''):
    return f'<span style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}">{text}</span>'


mid = 'display:grid;place-items:center;font:600 15px/20px var(--ui);color:var(--accent)'
fig = [
    at(L, T, W + 2 * X, H + 2 * X, f'border:{D};box-sizing:border-box'),
    at(L + X, T, 0, H + 2 * X, f'border-left:{D}'), at(L + X + W, T, 0, H + 2 * X, f'border-left:{D}'),
    at(L, T + X, W + 2 * X, 0, f'border-top:{D}'), at(L, T + X + H, W + 2 * X, 0, f'border-top:{D}'),
    f'<img src="img/p-negro.png" alt="La P con su área de protección" style="position:absolute;left:{L + X}px;top:{T + X}px;width:{W}px;height:{H}px">',
    at(L + X, T, W, X, mid, 'x'), at(L + X, T + X + H, W, X, mid, 'x'),
    at(L, T + X, X, H, mid, 'x'), at(L + X + W, T + X, X, H, mid, 'x'),
]
# la medida de x, tomada del hueco
top, bot = T + X + round(H * 35 / 164), T + X + round(H * 93 / 164)
xr = L + 2 * X + W + 40
fig += [at(L + X + round(W * .5), top, xr - (L + X + round(W * .5)), 0, 'border-top:1px solid var(--accent)'),
        at(L + X + round(W * .5), bot, xr - (L + X + round(W * .5)), 0, 'border-top:1px solid var(--accent)'),
        at(xr, top, 24, bot - top, mid + ';border-left:1px solid var(--accent)', 'x')]
put('p-m02', page('p-m02', 1, '<b>La P.</b> Alrededor queda libre un espacio&nbsp;x.',
    lee('x es el hueco interior de la P: el 35&nbsp;% de su&nbsp;alto.', [
        ('Los cuatro lados', 'Ni texto, ni imagen ni borde entran en ese&nbsp;espacio.'),
        ('Ícono de app', 'Archivo cuadrado. El sistema aplica la esquina&nbsp;continua.')])
    + '  <div class="a" style="left:560px;top:236px;width:920px;height:540px;border-radius:12px;background:var(--bg)">'
    + ''.join(fig) + '</div>'))


# ── Tamaños: el logotipo y la P a escala (archivos 880×161 y 360×164) ──
def scale(src, ratio, sizes, gap):
    out = ''.join(f'<figure style="margin:0"><img src="{src}" alt="" style="height:{h}px;width:{round(h * ratio)}px">'
                  f'<figcaption style="font:400 13px/18px var(--ui);color:var(--soft);margin-top:12px">{c}</figcaption></figure>'
                  for h, c in sizes)
    return f'<div style="display:flex;align-items:flex-end;gap:{gap}px">{out}</div>'


after('p-m03', page('p-m03b', 1, '<b>Tamaños.</b> La P firma desde 16&nbsp;pt; el logotipo nunca baja de 24&nbsp;px.',
    lee('Se mide el alto del trazo. El ancho sale de la proporción del&nbsp;archivo.', [
        ('Logotipo', 'En pantalla, 24&nbsp;px de alto como&nbsp;mínimo.'),
        ('La P en pantalla', '16&nbsp;pt para firmar una pieza. Nunca menos de 10&nbsp;pt.'),
        ('La P impresa', '5&nbsp;mm como&nbsp;mínimo.')])
    + '  <div class="a" style="left:560px;top:236px;width:920px"><p class="gl">Logotipo</p>'
    + scale('../assets/images/logo-negro.png', 880 / 161,
            [(24, '24&nbsp;px · mínimo'), (42, '42&nbsp;pt · entrada y&nbsp;acceso'), (72, '72&nbsp;pt')], 48)
    + '<p class="gl" style="margin-top:80px;padding-top:24px;border-top:.5px solid rgba(17,18,20,.14)">La P</p>'
    + scale('img/p-negro.png', 360 / 164,
            [(10, '10&nbsp;pt'), (16, '16&nbsp;pt'), (24, '24&nbsp;pt'), (40, '40&nbsp;pt'), (72, '72&nbsp;pt'), (120, '120&nbsp;pt')], 40)
    + '</div>'))


# ── Avisos: una sola página con los de quien come y los del negocio ──
def note(who, when, body):
    return (f'<div class="nt"><img src="img/p-app.png" alt=""><div class="tx"><div class="hd"><b>{who}</b><small>{when}</small></div>'
            f'<p>{body}</p></div></div>')


def lock(time, notes, caption):
    return ('<div class="z8"><div class="phone"><div class="screen"><div class="vp lock">'
            '<div class="sb"><span></span><span><i class="ion">&#xf208;</i><i class="ion">&#xf631;</i><i class="ion">&#xf187;</i></span></div>'
            f'<p class="ldate">viernes 7 de noviembre</p><p class="ltime">{time}</p>{"".join(notes)}</div></div></div>'
            f'<p class="cap2">{caption}</p></div>')


put('p-p04', page('p-p04', 5, '<b>Avisos.</b> Título: quién. Cuerpo: el hecho, en una&nbsp;línea.',
    lee('El aviso ya es el aviso: nunca repite «Aviso», «Patio» ni&nbsp;«notificación».', [
        ('De sus lugares', 'El menú cuando publican: «¡Ya hay menú!» y qué toca. Gratis para el&nbsp;negocio.'),
        ('De otros, diseñado', 'Una promoción al día como mucho, de lugares cerca que no sigue. Es lo que paga&nbsp;Pro.'),
        ('Al negocio', 'Una hora antes de abrir: el aviso de publicar y las vistas de&nbsp;ayer.'),
        ('El orden', 'Nadie paga por salir más arriba en el Mapa ni en las&nbsp;listas.')])
    + '  <div class="prow2" style="left:560px;top:236px;gap:24px">'
    + lock('12:45', [note('Fonda Doña Mary', '12:41', '¡Ya hay menú! Hoy toca mole poblano con pollo y milanesa con papas.'),
                     note('Tacos El Güero · a 400 m', '12:20', '2×1 en tacos al pastor, hoy hasta las&nbsp;6.'),
                     note('Ana y 2 más', '11:15', 'Les gustó tu reseña.')], '<b>Quien busca</b>')
    + lock('08:00', [note('Ayer', 'ahora', '34 personas vieron tu menú.'),
                     note('Menú de hoy', 'ahora', 'Tus 186 seguidores todavía no ven el menú de&nbsp;hoy.'),
                     note('Nueva reseña', 'ayer', '★★★★★ · Toca para responder.'),
                     note('Ana P.', 'ayer', 'Empezó a seguirte.')], '<b>El negocio</b> · una hora antes de&nbsp;abrir')
    + '<div class="z8"><div class="phone"><div class="screen"><img class="cr-shot" src="img/compartir/avisos.jpg" alt="Notificaciones con la fila Promociones cerca"></div></div>'
      '<p class="cap2"><b>Dónde se apaga</b> · «Promociones cerca»,&nbsp;diseñado</p></div></div>'))
cut('p-cr06')
sub('<b>Avisos.</b> Una sola tarjeta:', '<b>Tarjeta de aviso.</b> Una sola:')


# ── Hoy del negocio: claro y oscuro juntos ──
def shot(img, caption):
    return (f'<div class="z68"><div class="phone"><div class="screen"><img src="img/tel/{img}.jpg" alt="" style="width:290px;display:block">'
            f'</div></div><p class="cap2" style="font-size:19px;line-height:26px">{caption}</p></div>')


put('p-hoy', page('p-hoy', 5, '<b>Hoy.</b> Cuánta gente, tu menú y lo que&nbsp;falta.',
    lee('La pantalla del negocio, igual en claro y en&nbsp;oscuro.', [
        ('El número', '56 en Neue Montreal, con «personas» en gris y el cambio en su&nbsp;pastilla.'),
        ('Tu menú', 'Dos tonos dicen en qué va el día: «Hoy todavía no publicas.», «Ya lo ven.» o «Sale&nbsp;solo».'),
        ('Lo de hoy', 'Cada pendiente con su círculo y su acción; luego lo que pasó, con&nbsp;caras.'),
        ('Nunca regaña', '«Cuándo te buscan» anima según el día; sin datos, dice qué va a&nbsp;salir.')])
    + '  <div class="prow2" style="left:560px;top:236px;gap:16px">'
    + shot('hoy', '<b>Claro</b>') + shot('dk-hoy', '<b>Oscuro</b>')
    + shot('hoy2', '<b>Más abajo,</b> en claro') + shot('dk-hoy2', '<b>Más abajo,</b> en&nbsp;oscuro')
    + '</div>'))
sub('.z84{zoom:.84}', '.rl.rl-j li{padding:9px 0}.z68{zoom:.68}.z84{zoom:.84}')

# ── El «Hoy» de quien come se llama «Lo de hoy» y va junto a sus recorridos ──
feed = cut('n-hoy')
a = feed.index('<div class="prow2"')
feed = feed[:feed.index('<div class="head">')] + (
    '<div class="head"><p class="ey"></p><h2 class="hl"><b>Lo de hoy.</b> Lo que publicaron los lugares y las personas que&nbsp;sigues.</h2></div>\n'
    + lee('Quien come lo ve como un post, sin historias ni feed&nbsp;aparte.', [
        ('Cabeza del lugar', 'Logo de 32, nombre con su sello y, abajo, colonia y&nbsp;distancia.'),
        ('«Seguir» de 32', 'En naranja; al tocarlo, «Siguiendo» en&nbsp;gris.'),
        ('Autor de una lista', 'Su círculo de 20 y su usuario, al final de lo que&nbsp;escribió.'),
        ('Dónde existe', 'En desarrollo, con datos de ejemplo; llega después del&nbsp;lanzamiento.')])
    + '  ' + feed[a:feed.index('<ul class="a rl"')] + '<span class="pn"></span>\n</section>\n\n')
feed, n = re.subn(r'(<div class="prow2" style=")left:\d+px', r'\1left:560px', feed)
assert n == 1
feed = feed.replace('<b>Un lugar</b> · su menú de hoy y una lista de alguien', '<b>Claro</b> · un menú y una lista')
feed = feed.replace('<b>En oscuro</b> · las mismas piezas', '<b>Oscuro</b> · las mismas piezas')
after('p-p02', feed)

# ── Planes: una sola ──
cut('p-p08')
sub('cuánta gente te vio y qué se antoja&nbsp;cerca.</li>', 'cuánta gente te vio y qué se antoja cerca. Hasta 3&nbsp;lugares.</li>')
sub('<li><b>Sin pagar de más</b>Quien come nunca paga,', '<li><b>Quién paga</b>El negocio: su dueño o franquiciatario. Quien come nunca paga,')

a, b = span('p-pl01')
s = s[:a] + s[a:b].replace('<ul class="a rl" ', '<ul class="a rl rl-j" ') + s[b:]

# ── Datos al día ──
sub('<dd>#6F6F6A</dd><dt>RGB</dt><dd>138 138 133</dd>', '<dd>#6F6F6A</dd><dt>RGB</dt><dd>111 111 106</dd>')
sub("'Resumen de las 18:00'", "'Resumen de ayer'")


def tidy(pattern, new):
    global s
    s, n = re.subn(pattern, new, s)
    assert n == 1, (n, pattern)


tidy(r' El par anterior ya no(\s|&nbsp;)sale\.', '')
tidy(r' Lleva la P por decisión de(\s|&nbsp;)Patio; Apple pide no poner(\s|&nbsp;)logo\.', '')
tidy(r' Aprobado el 29(\s|&nbsp;)dic(\s|&nbsp;)2026\.', '')
tidy(r'Fundador, a los 10 días(\s|&nbsp;)hábiles seguidos publicando\. Los 6 meses de Pro no(\s|&nbsp;)cambian\.',
     'Fundador se gana al publicar cada día que abres durante 4&nbsp;semanas.')
tidy(r'Y mostrar en(\s|&nbsp;)caja\.', 'Me gusta y&nbsp;listas.')
tidy(r'Correo y código de 8(\s|&nbsp;)dígitos\.', 'Apple, Google o&nbsp;correo.')
BOOK.write_text(s, encoding='utf-8')
print('ok')
