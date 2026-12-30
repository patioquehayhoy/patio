"""Pasada editorial del libro del sistema (30 dic 2026).

Una sola retícula en todas las páginas: el texto a la izquierda (120, ancho 360) y la figura desde 560;
los teléfonos, todos del mismo tamaño y con su pie fuera del zoom; los usos, con la misma pieza en todas
las páginas; el sumario agrupa los temas y cabe en la página. Se corre sobre el libro anterior:
python3 scripts/design/libro_editorial.py [libro de entrada]
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
BOOK = ROOT / 'artifacts' / 'patio-sistema.html'
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else BOOK
h = SRC.read_text()

# ---------------------------------------------------------------- utilidades

def span(pid):
    m = re.search(r'<section class="pg[^"]*" id="%s" data-part="\d">.*?</section>\n*' % re.escape(pid), h, re.S)
    assert m, pid
    return m.start(), m.end()

def get(pid):
    a, b = span(pid)
    return h[a:b]

def put(pid, new):
    global h
    a, b = span(pid)
    h = h[:a] + new.rstrip('\n') + '\n\n' + h[b:]

def cut(pid):
    global h
    a, b = span(pid)
    s = h[a:b]
    h = h[:a] + h[b:]
    return s

def insert_after(pid, sec):
    global h
    a, b = span(pid)
    h = h[:b] + sec.rstrip('\n') + '\n\n' + h[b:]

def insert_before(pid, sec):
    global h
    a, b = span(pid)
    h = h[:a] + sec.rstrip('\n') + '\n\n' + h[a:]

def move_after(pid, after):
    insert_after(after, cut(pid))

def balanced(s, start):
    """El elemento completo que abre en s[start] (cuenta las etiquetas del mismo nombre)."""
    tag = re.match(r'<(\w+)', s[start:]).group(1)
    depth, i = 0, start
    for m in re.finditer(r'<(/?)%s\b[^>]*?(/?)>' % tag, s[start:]):
        if m.group(2):
            continue
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return s[start:start + m.end()]
    raise ValueError('sin cerrar: ' + s[start:start + 80])

def find_el(s, pattern):
    m = re.search(pattern, s)
    return balanced(s, m.start()) if m else None

def parts(sec):
    m = re.match(r'<section class="(pg[^"]*)" id="([^"]+)" data-part="(\d)">', sec)
    return m.group(1), m.group(2), int(m.group(3))

def title(sec):
    return re.search(r'<h2 class="hl">(.*?)</h2>', sec, re.S).group(1)

def page(pid, part, hl, lee, fig, extra='', dk=False):
    return (f'<section class="pg{" dk" if dk else ""}" id="{pid}" data-part="{part}">\n'
            f'  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            f'  <div class="head"><p class="ey"></p><h2 class="hl">{hl}</h2></div>\n'
            f'  {lee}\n  {fig}\n' + (f'  {extra}\n' if extra else '') +
            f'  <span class="pn"></span>\n</section>\n')

def lee(intro='', rules=()):
    out = '<div class="lee">'
    if intro:
        out += f'<p class="in">{intro}</p>'
    if rules:
        out += '<ul class="rl">' + ''.join(r if r.startswith('<li') else f'<li>{r}</li>' for r in rules) + '</ul>'
    return out + '</div>'

def lis(ul):
    return re.findall(r'<li>.*?</li>', ul, re.S)

def pz(sec):
    m = re.search(r'<p class="pz">.*?</p>', sec, re.S)
    return m.group(0) if m else ''

def phones(block):
    """Cada teléfono de una fila, con su pie: [(teléfono, pie)]."""
    out, i = [], 0
    while True:
        m = re.compile(r'<div class="phone">').search(block, i)
        if not m:
            break
        ph = balanced(block, m.start())
        i = m.start() + len(ph)
        cap = re.compile(r'<p class="cap2[^"]*"[^>]*>(.*?)</p>', re.S).search(block, i)
        nxt = re.compile(r'<div class="phone">').search(block, i)
        if cap and (not nxt or cap.start() < nxt.start()):
            out.append((ph, cap.group(1)))
            i = cap.end()
        else:
            out.append((ph, ''))
    return out

def prw(items, top=236, left=560, groups=None):
    """Los teléfonos de una página: mismo tamaño en todo el libro, pie fuera del zoom.
    Con groups ('ok'/'no' por teléfono), cada grupo lleva su «Uso correcto» o «Uso incorrecto», como en Marca."""
    figs = []
    for k, (ph, cap) in enumerate(items):
        cls = f' class="{groups[k]}"' if groups else ''
        figs.append(f'<figure><div class="z70">{ph}</div><figcaption{cls}>{cap}</figcaption></figure>')
    if not groups:
        return f'<div class="a prw" style="left:{left}px;top:{top}px">' + ''.join(figs) + '</div>'
    out, k = '', 0
    while k < len(figs):
        j = k
        while j < len(figs) and groups[j] == groups[k]:
            j += 1
        label = 'Uso correcto' if groups[k] == 'ok' else 'Uso incorrecto'
        out += f'<div><p class="gl">{label}</p><div class="prw">' + ''.join(figs[k:j]) + '</div></div>'
        k = j
    return f'<div class="a prw grp" style="left:{left}px;top:{top}px">{out}</div>'

def strip_phones(s):
    while True:
        m = re.search(r'<div class="phone">', s)
        if not m:
            return s
        s = s.replace(balanced(s, m.start()), '', 1)

def rules_of(s):
    """Las reglas de la página, fuera de los teléfonos, en el orden en que aparecen."""
    out = []
    for ul in re.findall(r'<ul class="[^"]*\brl\b[^"]*"[^>]*>(.*?)</ul>', strip_phones(s), re.S):
        out += ['<li>' + re.sub(r'\s+', ' ', li).strip() + '</li>' for li in re.findall(r'<li>(.*?)</li>', ul, re.S)]
    return out

def intro_of(s):
    m = re.search(r'<div class="lee"><p class="in">(.*?)</p>', s, re.S)
    return m.group(1) if m else ''

def conv(pid, drop=(), intro=None, rules=None, fix=(), groups=None, hl=None, tag=None, caps=None, fig=None):
    """Página de teléfonos en la retícula: la descripción a la izquierda y los teléfonos desde 560."""
    s = get(pid)
    for a, b in fix:
        assert a in s, (pid, a)
        s = s.replace(a, b)
    cls, _, part = parts(s)
    items = [p for k, p in enumerate(phones(s)) if k not in drop]
    if caps:
        items = [(ph, c) for (ph, _), c in zip(items, caps)]
    rl = rules_of(s) if rules is None else rules
    it = intro_of(s) if intro is None else intro
    le = lee(it, rl)
    if tag:
        le = le.replace('<div class="lee">', f'<div class="lee"><p class="tagx">{tag}</p>', 1)
    put(pid, page(pid, part, hl or title(s), le, fig if fig is not None else prw(items, groups=groups),
                  pz(s), dk='dk' in cls.split()))
    return s

def strip_notes(sec):
    return re.sub(r'\n?\s*<p class="src"[^>]*>.*?</p>', '', sec, flags=re.S)


# ---------------------------------------------------------------- sumario

old_toc = re.search(r"  document\.getElementById\('toc'\)\.innerHTML = .*?\}\)\.join\(''\);\n", h, re.S).group(0)
new_toc = """  document.getElementById('toc').innerHTML = Object.entries(PART_NAMES).map(([k, name]) => {
    const cover = pages.find((p) => +p.dataset.part === +k && p.querySelector('.ch-t'));
    // Un tema por renglón aunque ocupe varias páginas seguidas: el sumario no repite nombres.
    const items = [];
    pages.filter((p) => +p.dataset.part === +k && p.dataset.n).forEach((p) => {
      const t = pageTitle(p);
      if (!items.length || items[items.length - 1].t !== t) items.push({ t, id: p.id });
    });
    const subs = items.map((it) => `<a data-go="${it.id}">${it.t}</a>`).join(' ');
    return `<div class="r"><p class="no">${k}</p><p class="cx" data-go="${cover.id}">${name}<small>${PART_SUBS[k]}</small></p><div class="subs">${subs}</div><p class="at">${pages.indexOf(cover) + 1}</p></div>`;
  }).join('');
"""
h = h.replace(old_toc, new_toc)
h = h.replace("6: 'Inventario con estado'", "6: 'Aplicaciones e inventario'")
assert "6: 'Aplicaciones e inventario'" in h

s = get('p-sumario')
s = s.replace('<span class="rt r1">Sumario</span>', '<span class="rt r1">Sumario</span>')
s = s.replace('<span class="pn">2</span>', '<span class="pn"></span>')
put('p-sumario', s)


# ---------------------------------------------------------------- Marca

LOGO_W, LOGO_H = 880, 161          # logo-negro.png, sin aire
P_W, P_H = 360, 164                # img/p-negro.png, sin aire
LOGO_HOLE = (85, 200, 24, 63)      # hueco de la P del logotipo (x0, x1, y0, y1)
P_HOLE = (113, 293, 35, 92)        # hueco de la P sola

# Logotipo: las cuatro versiones en la retícula.
s = get('p-m01')
tiles = [('var(--bg)', 'logo-negro', 'Tinta sobre&nbsp;lienzo'), ('var(--ink)', 'logo-blanco', 'Blanco sobre&nbsp;tinta'),
         ('var(--accent)', 'logo-blanco', 'Blanco sobre&nbsp;naranja'),
         ("url('../assets/hero/botanica-6.jpg') center/cover", 'logo-blanco', 'Blanco sobre foto con&nbsp;velo')]
fig = '<div class="a vt" style="left:560px;top:236px;width:920px">' + ''.join(
    f'<figure><div class="vt-t" style="background:{bg}">' + ('<i class="vt-v"></i>' if 'url' in bg else '') +
    f'<img src="../assets/images/{img}.png" alt=""></div><figcaption>{cap}</figcaption></figure>' for bg, img, cap in tiles) + '</div>'
put('p-m01', page('p-m01', 1, '<b>Logotipo.</b> Patio presenta y la P&nbsp;firma.',
    lee('Patio, grande y solo, donde alguien que no nos conoce tiene que leer el nombre. La P, donde ya saben que es&nbsp;Patio.',
        ['<b>El logotipo</b>La entrada, el acceso del negocio, el cierre de un reel y las hojas del&nbsp;menú.',
         '<b>La P</b>El ícono, la foto de perfil, lo que publica la cuenta y dentro de la&nbsp;app.',
         '<b>Dos tintas</b>Tinta sobre claro; blanco sobre tinta, naranja o foto con&nbsp;velo.']), fig))

def clear(img, w, hgt, hole, nat_w, nat_h, left, top, label):
    """Una marca con su área de protección: x es el alto del hueco de su P."""
    k = hgt / nat_h
    x = round((hole[3] - hole[2] + 1) * k)
    ol, ot, ow, oh = left - x, top - x, w + 2 * x, hgt + 2 * x
    L = 'rgba(17,18,20,.36)'
    sp = [f'<span class="cl-o" style="left:{ol}px;top:{ot}px;width:{ow}px;height:{oh}px"></span>',
          f'<span class="cl-v" style="left:{left}px;top:{ot}px;height:{oh}px"></span>',
          f'<span class="cl-v" style="left:{left + w}px;top:{ot}px;height:{oh}px"></span>',
          f'<span class="cl-h" style="left:{ol}px;top:{top}px;width:{ow}px"></span>',
          f'<span class="cl-h" style="left:{ol}px;top:{top + hgt}px;width:{ow}px"></span>',
          f'<img src="{img}" alt="" style="position:absolute;left:{left}px;top:{top}px;width:{w}px;height:{hgt}px">']
    for (lx, ly, lw, lh) in [(left, ot, w, x), (left, top + hgt, w, x), (ol, top, x, hgt), (left + w, top, x, hgt)]:
        sp.append(f'<span class="cl-x" style="left:{lx}px;top:{ly}px;width:{lw}px;height:{lh}px">x</span>')
    cx = left + round((hole[0] + hole[1]) / 2 * k)
    sp.append(f'<span class="cl-c" style="left:{cx}px;top:{top + round(hole[2] * k)}px;height:{x}px"></span>')
    sp.append(f'<span class="cl-l" style="left:32px;top:{ot}px">{label}</span>')
    return ''.join(sp)

lh = 96; lw = round(lh * LOGO_W / LOGO_H)
ph_ = 140; pw = round(ph_ * P_W / P_H)
diag = (clear('../assets/images/logo-negro.png', lw, lh, LOGO_HOLE, LOGO_W, LOGO_H, (920 - lw) // 2 + 40, 64, 'Logotipo')
        + clear('img/p-negro.png', pw, ph_, P_HOLE, P_W, P_H, (920 - pw) // 2 + 40, 312, 'La P sola'))
fig = f'<div class="a cl" style="left:560px;top:236px;width:920px;height:520px">{diag}</div>'
put('p-m02', page('p-m02', 1, '<b>Protección.</b> Alrededor de cada marca queda libre un espacio&nbsp;x.',
    lee('x es el alto del hueco de la P, medido en la misma pieza. Ni texto, ni imagen ni borde entran en ese&nbsp;espacio.',
        ['<b>En el logotipo</b>x es el 25&nbsp;% de su&nbsp;alto.',
         '<b>En la P sola</b>x es el 35&nbsp;% de su&nbsp;alto.',
         '<b>En el ícono de la app</b>El archivo ya trae su aire; el sistema pone la&nbsp;esquina.']), fig))

# Tamaños: mínimo y máximo de cada marca, dibujados al doble.
def tz_row(draw, medida, impreso, donde):
    return f'<div class="tz-r"><div class="tz-p">{draw}</div><span>{medida}</span><span>{impreso}</span><span class="d">{donde}</span></div>'
def logo(hh):
    return f'<img src="../assets/images/logo-negro.png" alt="" style="height:{hh}px;width:{round(hh * LOGO_W / LOGO_H)}px">'
def pmark(hh):
    return f'<img src="img/p-negro.png" alt="" style="height:{hh}px;width:{round(hh * P_W / P_H)}px">'
fig = ('<div class="a tz" style="left:560px;top:236px;width:920px">'
       '<div class="tz-r tz-h"><span></span><span>Medida</span><span>Impreso</span><span>Dónde</span></div>'
       '<p class="gl">Logotipo</p>'
       + tz_row(logo(20), 'Mínimo · 10&nbsp;pt de&nbsp;alto', '3.5&nbsp;mm de&nbsp;alto', 'La firma de las hojas del&nbsp;menú')
       + tz_row(logo(84), 'Máximo · 3/5 del&nbsp;ancho', '3/5 del&nbsp;ancho', 'Entrada y acceso: 230 de&nbsp;393')
       + '<p class="gl" style="margin-top:24px">La P sola</p>'
       + tz_row(pmark(32), 'Mínimo · 16&nbsp;pt de&nbsp;alto', '6&nbsp;mm de&nbsp;alto', 'Firma de una pieza y&nbsp;favicon')
       + tz_row(pmark(132), 'Máximo · 2/5 del&nbsp;ancho', '2/5 del&nbsp;ancho', 'El arranque: 145 de&nbsp;393')
       + '</div>')
put('p-m03b', page('p-m03b', 1, '<b>Tamaños.</b> El logotipo, desde 10 de alto; la P sola, desde&nbsp;16.',
    lee('Se mide el alto; el ancho sale de la proporción del archivo. Aquí, todo al&nbsp;doble.',
        ['<b>La P sola pide más</b>Sin la palabra al lado necesita 16&nbsp;pt; el logotipo se lee desde&nbsp;10.',
         '<b>Impreso, los mismos puntos</b>10&nbsp;pt son 3.5&nbsp;mm y 16&nbsp;pt, 6&nbsp;mm.',
         '<b>El ícono lo escala el sistema</b>Del archivo de 1024 a cada tamaño de iOS y&nbsp;Android.']), fig))

# Usos: el nombre del tema primero, como en el resto del libro.
s = get('p-m03')
s = s.replace('<b>Logotipo.</b> Se usa como se entrega; cualquier cambio invalida la&nbsp;pieza.',
              '<b>Usos del logotipo.</b> Se usa como se entrega; cualquier cambio invalida la&nbsp;pieza.')
s = s.replace('ni baja de 24&nbsp;px.', 'ni baja de 10 de&nbsp;alto.')
assert 'Usos del logotipo' in s and '10 de&nbsp;alto' in s
put('p-m03', s)
s = get('p-m02b')
s = s.replace('<b>La P sola.</b> Firma donde ya se sabe que es&nbsp;Patio.', '<b>Usos de la P.</b> Firma donde ya se sabe que es&nbsp;Patio.')
assert 'Usos de la P' in s
put('p-m02b', s)
move_after('p-m03b', 'p-m02')     # Logotipo · Protección · Tamaños
move_after('p-m03', 'p-m03b')     # · Usos del logotipo
move_after('p-m02b', 'p-m03')     # · Usos de la P · Color

# Paleta.
s = get('p-m05')
sws = find_el(s, r'<div class="sws">')
bar = find_el(s, r'<div class="propbar">')
fig = (f'<div class="a pal" style="left:560px;top:236px;width:920px">{sws}{bar}</div>')
put('p-m05', page('p-m05', 1, '<b>Paleta.</b> Valores para pantalla, en claro y en&nbsp;oscuro.',
    lee('Neutros para el contenido y un solo acento. En oscuro, el fondo y el naranja tienen su propio&nbsp;valor.',
        ['<b>Lienzo y superficie</b>El fondo y lo que va encima: tarjetas y&nbsp;hojas.',
         '<b>Tinta en tres pasos</b>Texto, subtítulos y&nbsp;datos.',
         '<b>Un naranja</b>Una acción por pantalla; en oscuro,&nbsp;#FF6A3D.']), fig))

# Tipografía.
s = get('p-m06')
alpha = find_el(s, r'<div class="alpha">')
weights = find_el(s, r'<div class="weights">')
alpha = alpha.replace('<p class="u">ABCDEFGHI JKLMNÑOPQ RSTUVWXYZ 0123456789</p>',
                      '<p class="u">ABCDEFGHIJ<br>KLMNÑOPQR<br>STUVWXYZ<br>0123456789</p>')
weights = weights.replace('<span>Semibold</span>', '<span>Seminegrita</span>')
fig = f'<div class="a ty" style="left:560px;top:236px;width:920px">{alpha}{weights}</div>'
put('p-m06', page('p-m06', 1, '<b>Tipografía.</b> Editorial New y Neue&nbsp;Montreal.',
    lee('Editorial New para lo que se cuenta; Neue Montreal para lo que se&nbsp;usa.', ['<b>Editorial New</b>El nombre de un lugar y de una lista, su historia, la bienvenida y la firma. En regular, desde 21; la itálica es la voz de&nbsp;alguien.',
             '<b>Neue Montreal</b>Títulos de pantalla, botones, menús, datos y todo número. Seminegrita en el nombre de algo; regular en una&nbsp;opción.',
             '<b>Sistema</b>SF Pro, cuando las dos anteriores no&nbsp;están.']), fig))

# Escala.
s = get('p-m07')
sc = find_el(s, r'<div class="scale2">')
sc = sc.replace('Descubre qué comer cerca de&nbsp;ti.', 'Desde 1998')
sc = sc.replace('El nombre, seminegrita; la opción, regular', 'Seminegrita y&nbsp;regular')
sc = sc.replace('Regular; el título de grupo, seminegrita', 'Regular')
sc = sc.replace('Regular, también los precios', 'Regular')
fig = f'<div class="a sc" style="left:560px;top:236px;width:920px">{sc}</div>'
put('p-m07', page('p-m07', 1, '<b>Escala.</b> Cada texto toma su medida de un solo&nbsp;lugar.',
    lee('Todo tamaño sale de <code>Type</code>; el 14 no&nbsp;existe.',
        ['<b>Editorial New</b>44, 32, 26 y 21, siempre en&nbsp;regular.',
         '<b>Neue Montreal</b>De 56 a 11. Seminegrita en el nombre de algo y en los títulos de&nbsp;grupo.',
         '<b>Interlineado</b>Nunca menos de 1.22 veces el&nbsp;tamaño.']), fig))

# Voz.
fig = ('<div class="a vz" style="left:560px;top:236px;width:920px"><p class="vz-1">Descubre qué comer<br>cerca de&nbsp;ti.</p>'
       '<p class="vz-2">Patio saaaabe.</p></div>')
put('p-m09', page('p-m09', 1, '<b>Voz.</b> El logo firma con la bio; el manifiesto cierra con su&nbsp;remate.',
    lee('Dos frases fijas: una que firma y otra que&nbsp;cierra.',
        ['<b>La firma</b>El logo con «Descubre qué comer cerca de ti.»: entrada, acceso del negocio y hojas del&nbsp;menú.',
         '<b>El remate</b>«Patio saaaabe.», con cuatro aes, cierra el manifiesto. La dirección y el @ son&nbsp;patiosabe.',
         '<b>Afirma</b>Patio dice lo que es, sin&nbsp;compararse.']), fig, dk=True))

h = h.replace('<p class="ch-l">Logotipo, la P, usos, color, tipografía, voz y aplicaciones.</p>',
              '<p class="ch-l">Logotipo, la P, color, tipografía, voz y las leyes de la&nbsp;marca.</p>')


# ---------------------------------------------------------------- Piezas: las aplicaciones de la marca

s = get('p-m10')
grid8 = find_el(s, r'<div class="a fl8"')
grid8 = re.sub(r'<div class="a fl8" style="[^"]*">', '<div class="a fl8" style="left:560px;top:236px">', grid8)
put('p-m10', page('p-m10', 6, '<b>Flyers.</b> Ocho plantillas con un solo&nbsp;esqueleto.',
    lee('Etiqueta, título, detalle y firma con la P, en todas las&nbsp;plantillas.',
        ['<b>Con foto</b>La del platillo, siempre con velo: negro si la foto es oscura, de lienzo si es clara, para que la letra se&nbsp;lea.',
         '<b>Sin foto</b>Blanco, gris o negro. Si el negocio no tiene foto, va la botánica de&nbsp;Patio.',
         '<b>Naranja</b>Solo en la&nbsp;etiqueta.',
         '<b>Texto largo</b>Baja en pasos, de 128 a 72. Nunca se&nbsp;corta.']), grid8))

s = get('p-redes')
figs = re.findall(r'<figure(?: class="st")?>.*?</figure>', s, re.S)
posts, rest = figs[:3], figs[3:]
put('p-redes', page('p-redes', 6, '<b>Redes.</b> Se leen como revista: una cosa grande y lo demás&nbsp;callado.',
    lee('Post y carrusel en 4:5; historia en 9:16. Cada pieza nace con su objetivo de&nbsp;Meta.',
        ['<b>Dos letras</b>Editorial New en nombres y titulares; Neue Montreal en datos, precios y&nbsp;firma.',
         '<b>La firma</b>El logo con «Descubre qué comer cerca de&nbsp;ti.».']),
    '<div class="a rd3" style="left:560px;top:236px">' + ''.join(posts) + '</div>'))
insert_after('p-redes', page('p-redes2', 6, '<b>Redes.</b> El carrusel cuenta una lista; la historia lleva el&nbsp;enlace.',
    lee('El carrusel abre con un número, como índice de revista, y sigue lugar por&nbsp;lugar.',
        ['<b>Zonas seguras</b>En una historia de 1080 × 1920, nada importante en los 270&nbsp;px de arriba, los 670 de abajo ni los 65 de cada&nbsp;lado.',
         '<b>El enlace</b>Abajo, donde la historia lo&nbsp;pone.']),
    '<div class="a rd4" style="left:560px;top:236px">' + ''.join(rest) + '</div>'))

s = get('p-m11')
btn = re.search(r'<button class="a gbtn" id="guides"[^>]*>.*?</button>', s).group(0)
cal = find_el(s, r'<div class="calle2" id="brand">')
cal = re.sub(r'\s*<ul class="rl">.*?</ul>', '', cal, flags=re.S)
cal = cal.replace('<div class="calle2" id="brand">', '<div class="calle2" id="brand" style="left:560px;top:236px;right:auto;width:920px">')
put('p-m11', page('p-m11', 6, '<b>Calle.</b> Todo va adentro del negocio, a&nbsp;escala.',
    lee('En la vía pública, nada. Adentro, cada negocio anuncia su oferta en su&nbsp;vitrina.',
        ['<b>Ventana</b>Por dentro del vidrio: el nombre del negocio grande y Patio chico, con un QR de 18 a 25&nbsp;cm.',
         '<b>Mostrador o mesa</b>El cartel carta, con QR de 6&nbsp;cm, se lee a unos 60. Nunca junto al QR de&nbsp;pago.',
         '<b>QR según la distancia</b>Bolsa, 3 a 4&nbsp;cm · mesa, 5 a 7 · mostrador, 8 a 12 · ventana, 18 a&nbsp;25.',
         '<b>Un solo sello</b>Fundador, al publicar cada día que abres durante 4&nbsp;semanas.']),
    cal, extra=btn.replace('style="right:120px;top:84px"', 'style="right:120px;top:84px"')))

for pid in ('p-m10', 'p-redes', 'p-redes2', 'p-m11'):
    pass
move_after('p-m10', 'p-i')
move_after('p-redes', 'p-m10')
move_after('p-redes2', 'p-redes')
move_after('p-m11', 'p-redes2')
h = h.replace('<p class="ch-l">Todo lo que Patio muestra o imprime, con su estado.</p>',
              '<p class="ch-l">Flyers, redes, calle y el inventario de lo que Patio muestra o&nbsp;imprime.</p>')

# ---------------------------------------------------------------- utilidades del resto del libro

def children(el):
    """Los elementos de primer nivel dentro de el."""
    inner = el[el.find('>') + 1:el.rfind('</')]
    out, i = [], 0
    while True:
        m = re.compile(r'<(\w+)').search(inner, i)
        if not m:
            return out
        c = balanced(inner, m.start())
        out.append(c)
        i = m.start() + len(c)

def restyle(el, style):
    """Cambia el style del elemento que abre el."""
    head = el[:el.find('>') + 1]
    new = re.sub(r' style="[^"]*"', '', head)
    new = new[:-1] + f' style="{style}">'
    return new + el[len(head):]


# ---------------------------------------------------------------- Fundamentos: escritura con los usos de Marca

def wr_tile(sample, x=False):
    return f'<div class="uu-t{" x" if x else ""}"><div class="wr-s">{sample}</div></div>'

def usos(ok, no, cols=3):
    """Uso correcto y uso incorrecto, con la misma pieza que en Marca: muestra arriba, razón abajo."""
    g = f' style="grid-template-columns:repeat({cols},1fr)"'
    out = '<p class="gl">Uso correcto</p><div class="uu-g"' + g + '>'
    out += ''.join(f'<figure>{t}<figcaption>{c}</figcaption></figure>' for t, c in ok) + '</div>'
    out += '<p class="gl" style="margin-top:40px">Uso incorrecto</p><div class="uu-g"' + g + '>'
    out += ''.join(f'<figure>{t}<figcaption class="no">{c}</figcaption></figure>' for t, c in no) + '</div>'
    return f'<div class="a gp" style="left:560px;top:236px;width:920px">{out}</div>'

s = get('n-esc')
put('n-esc', page('n-esc', 2, title(s), find_el(s, r'<div class="lee">'), usos(
    [(wr_tile('Lo que preparan hoy los lugares cerca de&nbsp;ti.'), 'Afirma lo que&nbsp;hay.'),
     (wr_tile('Se acabó por hoy. Te avisamos cuando&nbsp;publique.'), 'De barrio y con&nbsp;mesura.'),
     (wr_tile('<b>Ana Pérez</b> · hace 2&nbsp;h'), 'Con el nombre de quien&nbsp;escribe.')],
    [(wr_tile('Esto no es un delivery, es tu&nbsp;barrio.', True), 'No apoyarse en una&nbsp;negación.'),
     (wr_tile('Producto agotado. Intente más&nbsp;tarde.', True), 'No hablar como&nbsp;sistema.'),
     (wr_tile('<b>Tú</b> · hace 2&nbsp;h', True), 'No firmar con&nbsp;«Tú».')])))

BT = '<span class="bt2 off" style="display:inline-flex;height:36px;border-radius:9px;font-size:15px;padding:0 16px">%s</span>'
s = get('n-esc2')
put('n-esc2', page('n-esc2', 2, title(s), find_el(s, r'<div class="lee">'), usos(
    [(wr_tile('Sigue lugares y aquí ves<br>qué hay&nbsp;hoy.'), 'Sin palabras&nbsp;solas.'),
     (wr_tile('Lo que ven hoy'), 'Mayúscula&nbsp;inicial.'),
     (wr_tile(BT % 'Elige un aviso'), 'El botón dice qué&nbsp;falta.')],
    [(wr_tile('Sigue lugares y aquí ves qué hay<br>hoy.', True), 'No dejar una palabra&nbsp;sola.'),
     (wr_tile('<span style="text-transform:uppercase">Lo que ven hoy</span>', True), 'No escribir todo en&nbsp;mayúsculas.'),
     (wr_tile(BT % 'Avisar', True), 'No apagarlo sin decir qué&nbsp;falta.')])))


# ---------------------------------------------------------------- Patrones

conv('n-nav')
conv('n-agr', groups=['ok', 'ok', 'no'],
     caps=['Una caja por tema, su etiqueta a 8 y 24 entre&nbsp;grupos.', 'Platillo y descripción, una sola&nbsp;unidad.',
           'No poner líneas entre filas, mayúsculas ni el mismo aire en&nbsp;todo.'])

# Gestos: los cuatro en una página; qué hace cada uno en cada lista, en la siguiente.
s = get('p-f07')
gt = find_el(s, r'<div class="a gt"')
demos, gest = [], []
for d in children(gt):
    name, text = re.search(r'<h4>(.*?)</h4>\s*<p>(.*?)</p>', d, re.S).groups()
    gest.append(f'<b>{name}</b>{text}')
    demos.append(re.sub(r'<h4>.*?</h4>\s*<p>.*?</p>', f'<p class="spc"><b>{name}</b></p>', d, flags=re.S))
fig = '<div class="a gt g2" style="left:560px;top:236px;width:920px">' + ''.join(demos) + '</div>'
put('p-f07', page('p-f07', 3, title(s), lee('', gest), fig, pz(s)))
tb = find_el(s, r'<div class="a tb"')
tb = restyle(tb, 'left:560px;top:236px;width:920px').replace('class="a tb"', 'class="a tb t2"')
insert_after('p-f07', page('p-f07b', 3, '<b>Gestos.</b> Qué hace cada uno en cada&nbsp;lista.',
    lee('Las listas que hacen lo mismo comparten gestos. Con «—», ese gesto no&nbsp;está.'), tb))

def cells_page(pid, intro='', rules=None, fix=()):
    s = get(pid)
    for a, b in fix:
        assert a in s, (pid, a)
        s = s.replace(a, b)
    cls, _, part = parts(s)
    cg = find_el(s, r'<div class="cellg"')
    cg = restyle(cg, '').replace('class="cellg"', 'class="cellg c3n"', 1)
    put(pid, page(pid, part, title(s), lee(intro, rules_of(s) if rules is None else rules), cg, pz(s)))

cells_page('n-fb', fix=[(' (Jev: 94 % lo distingue)', '')])
cells_page('n-car')
conv('p-f08', rules=[r for r in rules_of(get('p-f08')) if 'Elegidas seguidas' not in r])


# ---------------------------------------------------------------- Componentes

# Filas: doce variantes en dos páginas.
s = get('p-f02')
cg = find_el(s, r'<div class="cellg"')
cs = children(cg)
def cellg(items):
    return '<div class="cellg c3n">' + ''.join(items) + '</div>'
put('p-f02', page('p-f02', 4, title(s),
    lee('', ['<b>Columna</b>Margen 16, adentro 12, recuadro de 44 y 12 de aire: el texto empieza en&nbsp;84.',
             '<b>Alto</b>12 arriba y 12 abajo: 68 con recuadro y 52 sin&nbsp;él.',
             '<b>Peso</b>En negritas, el nombre de algo; en normal, una&nbsp;opción.']), cellg(cs[:6]), pz(s)))
insert_after('p-f02', page('p-f02b', 4, '<b>Filas.</b> Al final, el control; al elegir, el&nbsp;acento.',
    lee('', ['<b>Sin líneas</b>La fila se ilumina al tocarla, en el gris, a 6 de la&nbsp;caja.',
             '<b>Elegida</b>Se queda iluminada, con texto e ícono en acento; las seguidas forman un solo&nbsp;bloque.',
             '<b>Lo que borra</b>En rojo y al final de la&nbsp;lista.']), cellg(cs[6:])))

# Botones y campos: dos páginas.
s = get('p-f05')
cols = re.findall(r'<div class="col c4".*?(?=<div class="col c4"|<p class="pz">)', s, re.S)
cols = [c.strip() for c in cols]
assert len(cols) == 4, len(cols)
def col(c, left, w):
    return re.sub(r'style="left:\d+px;top:236px;width:\d+px"', f'style="left:{left}px;top:236px;width:{w}px"', c, count=1)
put('p-f05', page('p-f05', 4, '<b>Botones.</b> Un alto para cada&nbsp;papel.',
    lee('Un solo naranja por pantalla: la acción que se espera ahí, sea cual sea su&nbsp;verbo.',
        ['<b>Sin una que destaque</b>Tinta para la primera y gris para las&nbsp;demás.',
         '<b>Al tocar</b>Los botones bajan a 0.85 y los controles, a&nbsp;0.7.',
         '<b>Seguir</b>La única excepción: va en naranja aunque se repita en cada&nbsp;fila.']),
    col(cols[0], 560, 300) + '\n  ' + col(cols[1], 900, 320), pz(s)))
insert_after('p-f05', page('p-f05b', 4, '<b>Elegir y campos.</b> Lo elegido, con color; la etiqueta, a la&nbsp;vista.',
    lee('Al elegir cambia el color, nunca el peso: nada se&nbsp;mueve.',
        ['<b>La etiqueta, siempre</b>Un ejemplo nunca reemplaza la etiqueta del&nbsp;campo.',
         '<b>Junto al dato</b>Los controles van junto a lo que editan, nunca en una hoja&nbsp;aparte.']),
    col(cols[2], 560, 360) + '\n  ' + re.sub(r'\s*<span class="lbl" style="margin-top:28px">Al tocar</span>.*?a&nbsp;0\.7\.</p>', '', col(cols[3], 960, 320), flags=re.S)))

conv('p-f06')

# Tarjeta de aviso: tres tarjetas a la izquierda y la promoción a la derecha.
s = get('n-avi')
avg = find_el(s, r'<div class="a avg"')
avg = restyle(avg, 'left:560px;top:236px;width:920px').replace('class="a avg"', 'class="a avg a2"')
put('n-avi', page('n-avi', 4, title(s), lee('', rules_of(s)), avg, pz(s)))

# Datos de la ficha: la pieza desde 560 y sus cotas a la derecha.
s = get('n-dat')
blocks = re.findall(r'<div class="a" style="left:(\d+)px;top:236px">', s)
assert blocks == ['120', '772'], blocks
s2 = s.replace('<div class="a" style="left:120px;top:236px">', '<div class="a" style="left:560px;top:236px">')
s2 = s2.replace('<div class="a" style="left:772px;top:236px">', '<div class="a" style="left:1212px;top:236px">')
uiv = find_el(s2, r'<div class="a" style="left:560px;top:236px">')
cot = find_el(s2, r'<div class="a" style="left:1212px;top:236px">')
put('n-dat', page('n-dat', 4, title(s), lee('', rules_of(s)), uiv + '\n  ' + cot, pz(s)))

conv('n-gra')
conv('n-lis')
conv('p-f10')

# Editor y ficha: una pantalla por página, cada una con sus medidas.
s = get('p-f11')
ps = phones(s)
uls = re.findall(r'<ul class="rl"[^>]*>(.*?)</ul>', s, re.S)
ed, fi = [lis(u) for u in uls]
ed = [r for r in ed if '<b>Precio</b>' not in r]
ed = [('<li><b>Letra</b>Título 21, platillo 16 y descripción 13; el precio, 16 en el platillo y 17 en la&nbsp;sección.</li>'
       if '<b>Letra</b>' in r else r) for r in ed]
def detail(inner, h, guides, cap, left=816):
    """La pieza sacada del teléfono, a tamaño real, con sus guías."""
    g = ''.join(f'<i class="dt-g{" on" if on else ""}" style="left:{x}px"></i><span class="dt-n" style="left:{x}px">{x}</span>'
                for x, on in guides)
    return (f'<figure class="a dtl" style="left:{left}px;top:236px;width:390px"><div class="dt-b" style="height:{h}px">{inner}{g}</div>'
            f'<figcaption>{cap}</figcaption></figure>')
ed_rows = find_el(ps[0][0], r'<div class="ed">')
put('p-f11', page('p-f11', 4, '<b>Editor y ficha.</b> El editor, con el texto en&nbsp;72.',
    lee('Las mismas medidas que la ficha, sin&nbsp;cajas.', ed),
    prw(ps[:1]) + '\n  ' + detail(ed_rows.replace('<div class="ed">', '<div class="ed" style="padding-top:12px">'), 336,
                                  [(16, False), (72, True)], '<b>De cerca</b> · margen 16, foto de 44 y 12 de aire: el texto en&nbsp;72'),
    pz(s)))
insert_after('p-f11', page('p-f11b', 4, '<b>Editor y ficha.</b> La ficha, con el texto en&nbsp;16.',
    lee('', fi), prw(ps[1:]) + '\n  ' + detail(
        '<div style="position:absolute;inset:0;background:url(\'img/tel/ficha-menu.jpg\') 0 -206px/390px auto no-repeat"></div>', 300,
        [(16, True)], '<b>De cerca</b> · sin foto, el texto en 16; 24 entre secciones y 12 entre&nbsp;platillos')))

# Entrada y hojas del menú: tres pantallas y la hoja con sus márgenes.
s = get('p-f12')
ps = phones(s)
shd = find_el(s, r'<div class="sh-d">')
shcap = re.search(r'<p class="cap2[^"]*"[^>]*>(.*?)</p>', shd, re.S).group(1)
shp = find_el(shd, r'<div class="sh-p">')
fig = prw(ps)[:-len('</div>')] + f'<figure class="shf">{shp}<figcaption>{shcap}</figcaption></figure></div>'
put('p-f12', page('p-f12', 4, title(s), lee('', rules_of(s)), fig, pz(s)))

s = conv('p-f09', drop=(4,), fix=[('junto en cinco pantallas', 'junto en cuatro pantallas')], hl='<b>Composición.</b> Cuatro pantallas, una&nbsp;columna.',
         intro=re.sub(r'\s+', ' ', re.search(r'<p class="a cap3"[^>]*>(.*?)</p>', get('p-f09'), re.S).group(1)), rules=[])

# ---------------------------------------------------------------- Producto

def nowidow(t):
    """El último espacio, sin romper: ningún renglón termina con una palabra sola."""
    if '&nbsp;' in t[-24:]:
        return t
    i = t.rfind(' ')
    return t if i < 0 else t[:i] + '&nbsp;' + t[i + 1:]

def steps(pid, drop=()):
    """Un recorrido sin reglas: lo que dice cada pantalla pasa a la izquierda y el pie se queda con su nombre."""
    s = get(pid)
    items = [p for k, p in enumerate(phones(s)) if k not in drop]
    rules, caps = [], []
    for ph, c in items:
        name, rest = re.match(r'<b>(.*?)</b>\s*·\s*(.*)', c, re.S).groups()
        rest = rest.strip()
        rest = nowidow(rest[0].upper() + rest[1:] + ('' if rest.endswith('.') else '.'))
        rules.append(f'<b>{name}</b>{rest}')
        caps.append(f'<b>{name}</b>')
    conv(pid, drop=drop, rules=rules, caps=caps, intro='')

# Recorridos: los dos papeles, cada uno en su columna.
s = get('p-p01')
tracks = [find_el(t, r'<div class="nodes">') for t in re.findall(r'<div class="track".*?(?=<div class="track"|<span class="pn")', s, re.S)]
heads = re.findall(r'<h3>(.*?)</h3>', s)
cols_ = []
for name, nodes in zip(heads, tracks):
    rows = ''
    for key, i_, b, p_, code in re.findall(r'<div class="node( key)?"><i>(\d+)</i><b>(.*?)</b><p>(.*?)</p><code>(.*?)</code></div>', nodes):
        rows += (f'<div class="rc-r{" k" if key else ""}"><i>{i_}</i><div><b>{b}</b><p>{nowidow(p_)}</p></div>'
                 f'<code>{code}</code></div>')
    cols_.append(f'<div class="rc-c"><p class="gl">{name}</p>{rows}</div>')
put('p-p01', page('p-p01', 5, title(s),
    lee('Cada papel tiene su recorrido y sus pestañas. En tinta, los pasos que&nbsp;deciden.',
        ['<b>Quien busca</b>Mapa, Patios y&nbsp;Perfil.', '<b>El negocio</b>Hoy, Menús y Mi Patio, con el «+»&nbsp;aparte.']),
    '<div class="a rc" style="left:560px;top:236px;width:920px">' + ''.join(cols_) + '</div>'))

steps('p-p02', drop=(4,))
conv('n-hoy', tag='Diseñado · llega después del&nbsp;lanzamiento',
     rules=[r for r in rules_of(get('n-hoy')) if 'Dónde existe' not in r])
steps('p-p03', drop=(2,))
conv('p-hoy')
conv('p-historia', fix=[('<b>Una nota</b>Jev: da menos flojera de llenar (97 %) y más ganas de ir (74 %). Los años van como subtítulos opcionales.',
                         '<b>Una nota</b>Se escribe como nota; los años van como subtítulos&nbsp;opcionales.')])
conv('p-p04')
conv('p-p05')
cut('p-p06')
conv('p-p07', tag='Diseñado', rules=[
    '<b>Sin color</b>El número en regular y su unidad chica, en gris. El acento sale una vez: el botón en el pase y el sello que sigue en la&nbsp;lista.',
    '<b>El botón, abajo</b>«Canjear» va en la barra de abajo, de 50, como toda acción que se espera. La tarjeta se queda con el&nbsp;dato.',
    '<b>La regla</b>El sello se gana al escanear el cartel del lugar. Un canje por persona y&nbsp;promoción.'])
conv('n-ent', fix=[(' (Jev: 57&nbsp;%).', '.'), (' (Jev:&nbsp;88&nbsp;%).', '.')],
     rules=None)
put('n-ent', re.sub(r'<li><b>El mismo destino</b>.*?</li>', '', get('n-ent'), flags=re.S))
conv('n-inv', fix=[(' (Jev: 71&nbsp;% sin batallar)', ''), (' (confía 53&nbsp;% contra 19&nbsp;%)', '')])
conv('n-sug')

# Correos: las tres pantallas y, en la página siguiente, cuándo llega cada uno.
s = get('n-cor')
tbl = find_el(s, r'<div class="gr-tb"')
tbl = restyle(tbl, 'left:560px;top:236px;width:920px')
r_ = rules_of(s)
conv('n-cor', rules=r_[:1])
insert_after('n-cor', page('n-cor2', 5, '<b>Correos.</b> Cuándo llega cada&nbsp;uno.', lee('', r_[1:]), tbl))

# ---------------------------------------------------------------- Piezas: el inventario en dos páginas, en el orden del libro

INV1 = 'Marca|Interfaz|Entrada|Mapa|Ficha|Menú|Listas'
INV2 = 'Avisos|Negocio|Caja|Crecimiento|Calle|Redes|Tiendas|Web'
s = get('p-i01')
inv_lee = '<div class="lee"><p class="in">Cada pieza con su estado, en el orden del&nbsp;libro.</p><ul class="rl inv-l"></ul></div>'
put('p-i01', page('p-i01', 6, title(s), inv_lee, f'<div class="inv2" data-g="{INV1}"></div>'))
insert_after('p-i01', page('p-i02', 6, '<b>Inventario.</b> Avisos, negocio, calle, redes y&nbsp;tiendas.',
    inv_lee, f'<div class="inv2" data-g="{INV2}"></div>'))
old_js = re.search(r"  document\.getElementById\('legend'\)\.innerHTML = .*?\n  document\.getElementById\('inv'\)\.innerHTML = .*?\n", h, re.S).group(0)
new_js = """  const STATUS_TXT = { app: 'Ya corre en la&nbsp;app.', dis: 'Tiene diseño; falta&nbsp;construirlo.', falta: 'Falta diseñarlo y&nbsp;construirlo.', ren: 'Existe y toca&nbsp;rehacerlo.' };
  document.querySelectorAll('.inv-l').forEach((el) => { el.innerHTML = Object.entries(STATUS).map(([k, [l, c]]) => `<li><b><i class="dot ${c}"></i>${l} · ${ITEMS.filter((i) => i[2] === k).length}</b>${STATUS_TXT[k]}</li>`).join(''); });
  document.querySelectorAll('.inv2[data-g]').forEach((el) => { el.innerHTML = el.dataset.g.split('|').map((g) => `<div class="g"><h4>${g}</h4>${ITEMS.filter((i) => i[0] === g).map(([, n, s]) => `<div class="i"><span>${n}</span><i class="dot ${STATUS[s][1]}" title="${STATUS[s][0]}"></i></div>`).join('')}</div>`).join(''); });
"""
h = h.replace(old_js, new_js)
for a, b in [("'Prueba Pro, sin construir'", "'Prueba Pro'"), ("'Pase «Canjear», sin construir'", "'Pase «Canjear»'"),
             ("'Tarjeta de sellos, sin construir'", "'Tarjeta de sellos'")]:
    assert a in h, a
    h = h.replace(a, b)


# ---------------------------------------------------------------- Planes

s = get('p-pl01')
r_ = rules_of(s)
first = next(x for x in r_ if 'Desde el primer día' in x)
r_.remove(first)
r_ = [x.replace('ahorras&nbsp;$178.</li>', 'ahorras $178. 30 días gratis, aviso 5 días antes del cobro y cancelas cuando&nbsp;quieras.</li>') if '<b>Pro ·' in x else x for x in r_]
assert any('30 días gratis' in x for x in r_)
conv('p-pl01', rules=r_)

# Gánatelo: las tres formas y sus pantallas; en la siguiente, cómo cuentan los días.
s = get('p-pl02')
uls = re.findall(r'<ul class="a rl"[^>]*>(.*?)</ul>', s, re.S)
ways, detail = lis(uls[0]), lis(uls[1])
conv('p-pl02', rules=ways, intro='')
WEEK = 'LMMJVSD'
def cal():
    """Cuatro semanas de un negocio que abre de lunes a sábado: publica, falla un día por semana y cierra el domingo."""
    miss = [2, 4, 1, 5]
    out = '<div class="cal-h"><span></span>' + ''.join(f'<span>{d}</span>' for d in WEEK) + '</div>'
    for w in range(4):
        out += f'<div class="cal-w"><span>Semana {w + 1}</span>'
        for d in range(7):
            k = 'x' if d == 6 else ('g' if d == miss[w] else 'p')
            out += f'<i class="cal-{k}"></i>'
        out += '</div>'
    out += ('<div class="cal-l"><span><i class="cal-p"></i>Publicó</span><span><i class="cal-g"></i>El día de gracia</span>'
            '<span><i class="cal-x"></i>Cerrado: no cuenta</span></div>'
            '<p class="cal-t">Cuatro semanas<b>12 meses de Pro y su&nbsp;sello</b></p>')
    return f'<div class="a cal" style="left:560px;top:236px;width:520px">{out}</div>'
insert_after('p-pl02', page('p-pl02b', 7, '<b>Gánatelo.</b> Cuenta cada día que&nbsp;abres.', lee('', detail), cal()))

# Casos de uso: la tabla desde 560 y lo que vive del lado de quien come, a la izquierda.
s = get('p-pl03')
tb = find_el(s, r'<div class="pz-fx pa-casos"')
tb = restyle(tb, 'left:560px;top:236px;width:920px')
tb = tb.replace('<th style="width:340px">', '<th style="width:300px">').replace('<th style="width:170px">', '<th style="width:150px">')
put('p-pl03', page('p-pl03', 7, title(s), lee('', rules_of(s)), tb))

# Tácticas: las dos listas en columnas, sin calificaciones (viven en «De dónde sale»).
s = get('p-pl04')
tacs = re.findall(r'<div class="pz-tac" style="left:\d+px">(.*?)</div>\s*(?=<div class="pz-tac"|<p class="a cap2")', s, re.S)
assert len(tacs) == 2, len(tacs)
def tac(block, left):
    block = re.sub(r'<span class="pz-n">.*?</span>', '', block)
    block = block.replace('<h3>Sí · confianza y ganas de pagar (Jev, de 0 a&nbsp;4)</h3>', '<h3>Sí · dan confianza y ganas de&nbsp;pagar</h3>')
    block = re.sub(r' Jev: 74&nbsp;%\.', '', block)
    block = block.replace('La más presión&nbsp;(nov).', 'La que más&nbsp;presiona.')
    return f'<div class="pz-tac t2" style="left:{left}px;width:452px">{block}</div>'
put('p-pl04', page('p-pl04', 7, title(s),
    lee('', ['<b>Solo si es cierto</b>La prueba social y el anclaje, con la cifra&nbsp;verdadera.',
             '<b>En México</b>Desde el 13 dic 2025, en cobros que se repiten: avisar la renovación 5 días antes, consentimiento expreso y cancelar al momento. También cuando la fonda contrata como&nbsp;negocio.']),
    tac(tacs[0], 560) + '\n  ' + tac(tacs[1], 1028)))

# De dónde sale: lo decidido a la izquierda; lo que dijo Jev, en tres columnas.
s = get('p-pl05')
r_ = rules_of(s)
r_ = [re.sub(r' \((?:16 dic|28 nov)\)', '', x) for x in r_]
jev = [x for x in r_ if x.startswith('<li><b>Jev')]
rest = [x for x in r_ if not x.startswith('<li><b>Jev')]
put('p-pl05', page('p-pl05', 7, title(s), lee('', rest),
    '<ul class="a rl pa-fuente" style="left:560px;top:236px;width:920px;column-gap:24px">' + ''.join(jev) + '</ul>'))


# ---------------------------------------------------------------- Crecer

s = get('p-cr02')
fig = (re.search(r'<p class="cr-link"[^>]*>.*?</p>', s).group(0).replace('left:120px', 'left:560px')
       + find_el(s, r'<div class="cr-parts"').replace('left:120px;top:322px;width:1040px', 'left:560px;top:322px;width:920px')
       + re.search(r'<p class="cr-sub"[^>]*>.*?</p>', s).group(0).replace('left:120px', 'left:560px')
       + find_el(s, r'<div class="cr-lv"').replace('left:120px;top:572px;width:1040px', 'left:560px;top:572px;width:920px'))
put('p-cr02', page('p-cr02', 8, title(s), lee('', rules_of(s)), fig))

conv('p-cr03', fix=[('Con porra, el tono que eligió Jev: «¡Ya te sigue gracias a tu enlace!», 56&nbsp;%; el seco, 3&nbsp;%.',
                     'Con porra: «¡Ya te sigue gracias a tu&nbsp;enlace!».')])
conv('p-cr04', fix=[('patiosabe.com/invita/K7M2QX. Jev: con la tarjeta y un solo enlace lo entiende 77&nbsp;%; con los de las tiendas,&nbsp;13&nbsp;%.',
                     'patiosabe.com/invita/K7M2QX: un solo enlace con su tarjeta, nunca los de las&nbsp;tiendas.'),
                    ('«¡Ya está en Patio gracias a ti!»: Jev, 45&nbsp;%, y se entiende más que el de&nbsp;barrio.',
                     '«¡Ya está en Patio gracias a&nbsp;ti!».')])
conv('p-cr05', fix=[('<b>Jev</b>Con la pantalla que ya lo da, lo compartiría 76&nbsp;%; con «Reclamar mi sello», 21&nbsp;%.',
                     '<b>Se da solo</b>La pantalla ya trae el sello; nunca «Reclamar mi&nbsp;sello».')])

# Leyes de la marca: sin la nota de dónde salieron.
s = get('p-e03')
s = s.replace(' Cada una salió de una decisión de Parco y la cuidan el libro, el copy y las&nbsp;pruebas.', '')
put('p-e03', s)

# Títulos de flyer: el último renglón nunca queda con una palabra.
h = re.sub(r'<p class="ftt fit">([^<]*)</p>', lambda m: '<p class="ftt fit">' + nowidow(m.group(1)) + '</p>', h)

# Portadas de parte: sin notas de fecha y sin palabras solas.
h = h.replace(' Compartir quedó aprobado el 29&nbsp;dic&nbsp;2026; se construye después de los&nbsp;planes.', '')
h = re.sub(r'<p class="ch-l">(.*?)</p>', lambda m: '<p class="ch-l">' + nowidow(m.group(1)) + '</p>', h)

# Ninguna nota de contexto queda en el libro.
h = re.sub(r'\n?\s*<p class="src"[^>]*>.*?</p>', '', h, flags=re.S)


# ---------------------------------------------------------------- estilos

CSS = r'''
  /* Pasada editorial (30 dic 2026): una retícula, un tamaño de teléfono, un radio de 18 */
  .toc{top:196px} .toc .r{grid-template-columns:48px 300px 1fr 56px;padding:12px 0;align-items:start}
  .toc .subs{display:block;min-width:0;padding-top:4px;font:400 15px/22px var(--ui);word-spacing:20px;text-wrap:balance}
  .toc .subs a{display:inline;white-space:nowrap;font:inherit;color:var(--ink);gap:0;word-spacing:normal}
  .toc .at{font:400 13px/18px var(--ui);color:var(--mute);text-align:right;padding-top:6px}
  .z70{zoom:.7}
  .prw{display:flex;gap:16px;align-items:flex-start} .prw figure{margin:0;width:216px}
  .prw figcaption{font:400 13px/18px var(--ui);color:var(--mute);margin-top:12px}
  .prw figcaption b{color:var(--ink);font-weight:600}
  .prw figcaption.ok,.prw figcaption.no{position:relative;padding-left:18px}
  .prw figcaption.ok:before,.prw figcaption.no:before{content:"";position:absolute;left:0;top:4px;width:10px;height:10px;background:center/contain no-repeat}
  .prw figcaption.ok:before{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.5 6.4l3 3L10.5 2.8' fill='none' stroke='%23111214' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
  .prw figcaption.no:before{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 2.5l7 7M9.5 2.5l-7 7' fill='none' stroke='%23111214' stroke-width='1.1' stroke-linecap='round'/%3E%3C/svg%3E")}
  .lee code{font:400 17px/28px ui-monospace,Menlo,monospace}
  .uu-t,.sp,.fr-t,.ct-s,.tec,.sw2 i,.vt-t,.cl{border-radius:18px}
  .vt{display:grid;grid-template-columns:1fr 1fr;gap:24px 16px} .vt figure{margin:0}
  .vt-t{position:relative;height:236px;display:grid;place-items:center;overflow:hidden}
  .vt-t img{position:relative;width:52%} .vt-v{position:absolute;inset:0;background:rgba(0,0,0,.35)}
  .vt figcaption,.tz .d{font:400 13px/18px var(--ui);color:var(--soft)} .vt figcaption{margin-top:10px}
  .cl{background:var(--bg)} .cl>span{position:absolute;box-sizing:border-box}
  .cl-o{border:1px dashed rgba(17,18,20,.36)} .cl-v{width:0;border-left:1px dashed rgba(17,18,20,.36)} .cl-h{height:0;border-top:1px dashed rgba(17,18,20,.36)}
  .cl-x{display:grid;place-items:center;font:600 13px/18px var(--ui);color:var(--accent)}
  .cl-c{width:0;border-left:1px solid var(--accent)} .cl-c:before,.cl-c:after{content:"";position:absolute;left:-4px;width:7px;height:1px;background:var(--accent)} .cl-c:before{top:0} .cl-c:after{bottom:0}
  .cl-l{font:600 13px/18px var(--ui);color:var(--ink)}
  .tz-r{display:grid;grid-template-columns:480px 150px 120px 1fr;align-items:center;gap:0 16px;padding:16px 0;border-top:.5px solid rgba(17,18,20,.14);font:400 15px/20px var(--ui);color:var(--ink)}
  .tz-h{padding:0 0 12px;border-top:0;font:600 13px/18px var(--ui)} .tz .gl{margin:0;padding:0 0 8px}
  .tz-p img{display:block}
  .pal .sws{position:static;display:grid;grid-template-columns:repeat(4,1fr);gap:24px 16px}
  .pal .sw2 i{height:96px;box-shadow:inset 0 0 0 1px rgba(17,18,20,.12)}
  .pal .propbar{position:static;margin-top:40px}
  .ty{display:grid;grid-template-columns:1fr 1fr;gap:16px;height:520px}
  .ty .alpha,.ty .weights{position:static;width:auto;height:auto;border-radius:18px}
  .ty .alpha{padding:36px 32px} .ty .alpha .u{font:400 48px/58px var(--brand)} .ty .alpha .l{font:400 24px/32px var(--brand)}
  .ty .weights{padding:12px 32px} .ty .weights .w{height:124px} .ty .weights .w p{font-size:96px}
  .vz-1{font:400 72px/80px var(--brand);color:#fff} .vz-2{font:400 44px/54px var(--brand);color:var(--accent);margin-top:32px}
  .rd3,.rd4{display:flex;gap:16px;align-items:flex-start} .rd3 figure,.rd4 figure{margin:0}
  .rd3 figure{width:296px} .rd3 img{width:296px;height:370px;object-fit:cover;object-position:left top;box-shadow:0 0 0 .5px rgba(17,18,20,.14);display:block}
  .rd4 figure{width:216px} .rd4 img{width:216px;height:270px;object-fit:cover;object-position:left top;box-shadow:0 0 0 .5px rgba(17,18,20,.14);display:block}
  .rd4 figure.st{width:152px;margin:0} .rd4 .st img{width:152px;height:270px}
  .dk .lee .in{color:#fff} .dk .lee .rl li{color:rgba(255,255,255,.7);border-color:rgba(255,255,255,.2)} .dk .lee .rl li b{color:#fff}
  .lee .tagx{margin:0 0 20px}
  .sc .scale2{position:static} .sc .scale2 .r{grid-template-columns:128px 1fr 112px 96px 120px}
  .prw.grp{gap:32px} .prw.grp .gl{margin:0 0 12px}
  .wr-s{width:calc(100% - 40px);box-sizing:border-box;padding:12px 16px;border-radius:12px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line);font:400 15px/20px var(--ui);color:var(--ink);text-align:left}
  .wr-s b{font-weight:600}
  .gt.g2{grid-template-columns:1fr 1fr;gap:24px 16px} .gt.g2 .spc{margin-top:10px}
  .tb.t2{grid-template-columns:200px 1fr 1fr 96px} .tb.t2>*{padding:8px 0}
  .tb.t2>.g{grid-column:1/-1;font:600 13px/18px var(--ui);color:var(--ink);border-top:0;padding:16px 0 4px}
  .tb.t2>.g+p,.tb.t2>.g+p+p,.tb.t2>.g+p+p+p,.tb.t2>.g+p+p+p+p{border-top:0}
  .prw .screen>img{width:290px;height:628px;display:block;object-fit:cover}
  .dtl{margin:0} .dt-b{position:relative;overflow:hidden;border-radius:18px;background:var(--bg)}
  .dt-g{position:absolute;top:0;bottom:0;width:1px;background:rgba(17,18,20,.22);z-index:2} .dt-g.on{width:2px;background:var(--accent)}
  .dt-n{position:absolute;bottom:8px;margin-left:6px;font:400 12px/16px var(--ui);color:var(--mute);z-index:3}
  .dtl figcaption{font:400 13px/18px var(--ui);color:var(--soft);margin-top:12px} .dtl figcaption b{color:var(--ink);font-weight:600}
  .cellg.c3n{left:560px;top:236px;width:920px;gap:24px 16px} .cellg.c3n .sp>*{zoom:.82}
  #n-fb .cellg.c3n .sp{height:156px}
  .avg.a2{display:grid;grid-template-columns:1fr 1fr;gap:16px} .avg.a2>div{grid-column:1}
  .avg.a2>div:nth-child(3){grid-column:2;grid-row:1/4;display:flex;flex-direction:column}
  .avg.a2 .sp{height:124px} .avg.a2>div:nth-child(3) .sp{flex:1;height:auto} .avg.a2 .npost{width:290px;margin:0 auto}
  .prw .shf{margin:0;width:216px} .shf .sh-p{zoom:.96;margin-top:0}
  .rc{display:grid;grid-template-columns:1fr 1fr;gap:0 32px} .rc .gl{margin:0 0 8px}
  .rc-r{display:grid;grid-template-columns:22px 1fr auto;gap:0 12px;align-items:start;padding:12px 0;border-top:.5px solid rgba(17,18,20,.14)}
  .rc-r i{width:22px;height:22px;display:grid;place-items:center;border-radius:50%;font:400 12px/16px var(--ui);color:var(--mute);font-style:normal}
  .rc-r.k i{background:var(--ink);color:#fff}
  .rc-r b{display:block;font:600 16px/22px var(--ui);color:var(--ink)} .rc-r p{font:400 13px/18px var(--ui);color:var(--soft);margin:2px 0 0}
  .rc-r code{font:400 11px/22px ui-monospace,Menlo,monospace;color:var(--mute)}
  .inv2[data-g]{left:560px;right:auto;width:920px;top:236px;columns:3;column-gap:24px}
  .inv-l li b .dot{margin-right:8px;vertical-align:1px}
  .cal-h,.cal-w{display:grid;grid-template-columns:96px repeat(7,32px);gap:0 16px;align-items:center}
  .cal-h span{font:600 13px/18px var(--ui);color:var(--ink);text-align:center} .cal-h span:first-child{text-align:left}
  .cal-w{padding:12px 0;border-top:.5px solid rgba(17,18,20,.14)} .cal-w span{font:400 13px/18px var(--ui);color:var(--soft)}
  .cal i{display:block;width:20px;height:20px;border-radius:50%;margin:0 auto;box-sizing:border-box}
  .cal .cal-p{background:var(--ink)} .cal .cal-g{box-shadow:inset 0 0 0 1.5px var(--ink)} .cal .cal-x{width:12px;height:1.5px;border-radius:1px;background:var(--mute)}
  .cal-l{display:flex;gap:24px;margin-top:20px;padding-top:16px;border-top:.5px solid rgba(17,18,20,.14);font:400 13px/18px var(--ui);color:var(--soft)}
  .cal-l span{display:flex;align-items:center;gap:8px} .cal-l i{margin:0}
  .cal-t{margin-top:40px;font:400 15px/20px var(--ui);color:var(--soft)} .cal-t b{display:block;margin-top:4px;font:400 32px/39px var(--ui);color:var(--ink)}
  .pz-tac.t2{top:236px} .pz-tac.t2 .pz-t{grid-template-columns:1fr}
  .rd3 figcaption,.rd4 figcaption{font:400 13px/18px var(--ui);color:var(--soft);margin-top:12px} .rd3 figcaption b,.rd4 figcaption b{display:block;color:var(--ink);font-weight:600}
'''
h = h.replace('</style>\n</head>', CSS + '</style>\n</head>', 1)

if __name__ == '__main__':
    BOOK.write_text(h)
    print('ok')
