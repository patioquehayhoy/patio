"""Libro del sistema (30 dic 2026): usos incorrectos con su motivo escrito, foto saturada,
sale «En pantalla» y entran Dónde jugamos, Lo que cambiamos, Leyes de la marca, Leyes de la red
y Promesas. Corre una vez sobre el libro anterior."""
import pathlib, re

BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts' / 'patio-sistema.html'
h = BOOK.read_text()


def section(pid):
    m = re.search(r'<section class="pg[^"]*" id="%s".*?</section>\n\n?' % pid, h, re.S)
    assert m, pid
    return m


def motivos(pid):
    """Cambia el número de cada uso incorrecto por su motivo y quita la lista numerada."""
    global h
    m = section(pid)
    s = m.group(0)
    items = re.findall(r'<li>(.*?)</li>', re.search(r'<ol class="nl">(.*?)</ol>', s).group(1))
    s = re.sub(r'<ol class="nl">.*?</ol>', '', s)
    for i, t in enumerate(items, 1):
        s = s.replace('<figcaption class="nn">%d</figcaption>' % i, '<figcaption class="no">%s</figcaption>' % t, 1)
    assert 'class="nn"' not in s, pid
    h = h[:m.start()] + s + h[m.end():]


# Logotipo: el patrón de la P sale (vive en «La P sola»); entra la foto saturada.
m = section('p-m03')
s = m.group(0)
s = re.sub(r'<figure><div class="uu-t x " style="background:var\(--bg\)"><div style="display:flex;gap:10px.*?</figure>',
           '<figure><div class="uu-t x lt" style="background:url(\'img/fotos/1613514785940-daed07799d9b.jpg\') 30% 70%/cover">'
           '<img src="../assets/images/logo-blanco.png" alt="" style="width:62%;"></div><figcaption class="nn">4</figcaption></figure>',
           s, count=1, flags=re.S)
s = s.replace('<li>No hacer patrones con la&nbsp;P.</li>', '<li>No ponerlo sobre una foto&nbsp;saturada.</li>')
s = s.replace('ni baja de 24&nbsp;px.</p>', 'ni baja de 24&nbsp;px. Sobre una foto, va donde la foto&nbsp;descansa.</p>')
h = h[:m.start()] + s + h[m.end():]
assert 'foto&nbsp;saturada' in h

# La P sola: los motivos en positivo de lo que se ve.
m = section('p-m02b')
s = m.group(0)
for a, b in [('<li>Tinta sobre una foto&nbsp;oscura.</li>', '<li>No ponerla en tinta sobre una foto&nbsp;oscura.</li>'),
             ('<li>Cambiarle el&nbsp;color.</li>', '<li>No cambiarle el&nbsp;color.</li>'),
             ('<li>Girarla o&nbsp;inclinarla.</li>', '<li>No girarla ni&nbsp;inclinarla.</li>'),
             ('<li>Meterla en una forma&nbsp;inventada.</li>', '<li>No meterla en una forma&nbsp;inventada.</li>'),
             ('<li>Ponerla junto al&nbsp;logotipo.</li>', '<li>No ponerla junto al&nbsp;logotipo.</li>')]:
    assert a in s, a
    s = s.replace(a, b)
h = h[:m.start()] + s + h[m.end():]

for pid in ('p-m02b', 'p-m03', 'p-m04'):
    motivos(pid)

# «En pantalla» no es una regla: sale.
m = section('p-m08')
h = h[:m.start()] + h[m.end():]


def page(pid, title, lee, fig, dk=False):
    return ('<section class="pg%s" id="%s" data-part="1">\n'
            '  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            '  <div class="head"><p class="ey"></p><h2 class="hl">%s</h2></div>\n'
            '  <div class="lee"><p class="in">%s</p></div>\n'
            '  <div class="a" style="left:560px;top:236px;width:920px">%s</div>\n'
            '  <span class="pn"></span>\n</section>\n\n') % (' dk' if dk else '', pid, title, lee, fig)


def cols(groups, n):
    out = '<div class="es-c" style="grid-template-columns:repeat(%d,1fr)">' % n
    for head, rows in groups:
        out += '<div><p class="gl">%s</p>' % head
        out += ''.join('<p class="es-r"><b>%s</b>%s</p>' % r for r in rows)
        out += '</div>'
    return out + '</div>'


jugamos = page('p-e01', '<b>Dónde jugamos.</b> Lo de hoy, a pie, en tu&nbsp;colonia.',
    'La comida en el teléfono ya tiene dueños: mapas, redes y reparto pelean la misma búsqueda. Patio se queda con la pregunta que ninguno contesta: qué sirven hoy aquí&nbsp;cerca.',
    cols([('Océano rojo', [('Mapas', 'Dónde está, a qué hora abre y qué opinan. Google&nbsp;Maps.'),
                           ('Redes', 'El antojo y el alcance de la cuenta. Instagram y&nbsp;TikTok.'),
                           ('Reparto', 'La comida a la puerta, con comisión. Rappi, Uber Eats y&nbsp;DiDi.')]),
          ('Lo que juega Patio', [('El menú de hoy', 'Lo que sirven hoy, con su precio, antes de&nbsp;salir.'),
                                  ('A pie', 'Los lugares de tu colonia, del más cercano al más&nbsp;lejano.'),
                                  ('Lo que sigues', 'El aviso cuando tu lugar publica su&nbsp;menú.')]),
          ('El rival de verdad', [('El estado de WhatsApp', 'El negocio ya sube su menú ahí; se pierde en 24&nbsp;horas.'),
                                  ('El perfil de Google', 'Puede copiar «lo de hoy» cuando quiera; gana quien tenga la colonia&nbsp;primero.')])], 3))

errc = page('p-e02', '<b>Lo que cambiamos.</b> Cuatro movimientos sobre la&nbsp;categoría.',
    'Patio quita lo que cobra o estorba, baja lo que pesa, sube lo que decide la comida de hoy y crea lo que nadie&nbsp;ofrece.',
    cols([('Eliminar', [('Comisión', 'El negocio no paga por&nbsp;venta.'), ('Reparto', 'Se va a pie o se&nbsp;llama.'), ('Anuncios en el orden', 'Manda la&nbsp;cercanía.')]),
          ('Reducir', [('Estrellas y reseñas', 'Cuentan menos que lo de&nbsp;hoy.'), ('Foto de catálogo', 'Vale la foto del&nbsp;día.'), ('Búsqueda abierta', 'Primero lo&nbsp;cercano.')]),
          ('Incrementar', [('Lo de hoy', 'El menú del día, con&nbsp;precio.'), ('Cercanía', 'Del más cercano al más&nbsp;lejano.'), ('Abierto ahora', 'Lo que sí está&nbsp;sirviendo.')]),
          ('Crear', [('Menú que se sigue', 'Como una cuenta de&nbsp;redes.'), ('El aviso', 'Llega cuando el lugar&nbsp;publica.'), ('Herramienta gratis', 'Foto del pizarrón → menú listo y&nbsp;compartible.')])], 4))

ley = lambda n, t, d: ('<b>%s</b>%s' % (t, d), n)
leyes_marca = page('p-e03', '<b>Leyes de la marca.</b> Lo que vale en cada pantalla y cada&nbsp;pieza.',
    'Nueve reglas que no cambian por pantalla ni por campaña. Cada una salió de una decisión de Parco y la cuidan el libro, el copy y las&nbsp;pruebas.',
    '<ol class="es-l">' + ''.join('<li><b>%s</b>%s</li>' % r for r in [
        ('Afirma', 'Patio dice lo que es y lo que da, sin&nbsp;compararse.'),
        ('No me hagas pensar', 'Declaraciones y opciones fáciles, con verbos sin&nbsp;fricción.'),
        ('Tono de barrio', 'Cercano y con mesura; invita, nunca&nbsp;«saca».'),
        ('Cero viudas', 'Ningún renglón termina con una palabra&nbsp;sola.'),
        ('Casos de largo', 'Se diseña con el texto corto, el típico, el largo y el&nbsp;límite.'),
        ('Un naranja', 'Una acción destacada por pantalla; lo demás, en&nbsp;neutro.'),
        ('Funciona sola', 'La pantalla explica la acción presente y su beneficio, sin&nbsp;contexto.'),
        ('Con nombre', 'Lo propio lleva el nombre público, como en las&nbsp;redes.'),
        ('Se deduce', 'Lo que Patio puede saber solo no se le pregunta al&nbsp;negocio.')]) + '</ol>')

leyes_red = page('p-e04', '<b>Leyes de la red.</b> Cómo crece Patio, colonia por&nbsp;colonia.',
    'Patio vale más mientras más negocios publican cerca. El lado difícil es el negocio que publica cada día: todo se decide pensando en&nbsp;él.',
    cols([('Arranque', [('Red atómica', 'Una colonia con sus negocios publicando a&nbsp;diario.'), ('Lado difícil', 'El negocio que publica cada&nbsp;día.'), ('Momento mágico', 'Abres y ves el menú de hoy de tus&nbsp;lugares.')]),
          ('Despegue', [('Primero la herramienta', 'El menú en imagen sirve aunque nadie más use&nbsp;Patio.'), ('A mano', 'Alta en persona y los primeros menús con el&nbsp;negocio.'), ('Por colonia', 'Se abre una colonia a la&nbsp;vez.')]),
          ('Techo', [('Saturación', 'Colonia llena, se abre la&nbsp;siguiente.'), ('Los canales se gastan', 'Nunca un solo canal de&nbsp;llegada.'), ('Demasiada oferta', 'Orden por cercanía y abiertos&nbsp;hoy.')]),
          ('Foso', [('El ciclo', 'Densidad por colonia antes que la&nbsp;competencia.'), ('Proteger al lado difícil', 'Herramienta gratis y&nbsp;buena.'), ('El chico gana el nicho', 'Fondas y venta en casa, que las apps grandes no&nbsp;atienden.')])], 4)
    + '<p class="es-f">Fuente: Andrew Chen, <i>The Cold Start Problem</i> (2021). Detalle en docs/DECISIONES_2026-11-07.md.</p>')

promesas = page('p-e05', '<b>Promesas.</b> Cada frase dice lo que la persona&nbsp;gana.',
    'Una promesa es un beneficio que la app cumple en una pantalla. Se dice el beneficio; la competencia no se&nbsp;nombra.',
    cols([('Para quien come', [('Sabes qué hay hoy', 'El menú del día antes de salir. Mapa y&nbsp;ficha.'),
                               ('Cerca de ti', 'A pie, en tu colonia. El orden del&nbsp;mapa.'),
                               ('Sin sorpresas', 'Precio y horario a la vista. La&nbsp;ficha.'),
                               ('Te avisa', 'Sigues el menú y te llega cuando publica.&nbsp;Avisos.')]),
          ('Para el negocio', [('Gratis y sin comisión', 'Publicar es gratis; Patio no cobra por&nbsp;venta.'),
                               ('En un minuto', 'Foto del pizarrón y el menú queda listo.&nbsp;Crear.'),
                               ('Tu gente te sigue', 'Tus clientes reciben tu menú cada día.&nbsp;Seguidores.'),
                               ('Listo para compartir', 'La imagen del menú para WhatsApp y&nbsp;redes.')]),
          ('Cómo se escribe', [('Afirma el beneficio', 'Lo que ganas, en tus&nbsp;palabras.'),
                               ('Un beneficio por frase', 'Y la pantalla que lo&nbsp;cumple.'),
                               ('La firma', '«Descubre qué comer cerca de&nbsp;ti.»'),
                               ('El remate', '«Patio saaaabe.»')])], 3))

# Las cuatro de estrategia abren Marca; Promesas va después de Voz.
i = h.index('<section class="pg" id="p-m01"')
h = h[:i] + jugamos + errc + leyes_marca + leyes_red + h[i:]
m = section('p-m09')
h = h[:m.end()] + promesas + h[m.end():]
h = h.replace('<p class="ch-l">Logotipo, la P, usos, color, tipografía, voz y aplicaciones.</p>',
              '<p class="ch-l">Dónde jugamos, leyes, logotipo, la P, color, tipografía, voz y&nbsp;promesas.</p>')

css = '''
  /* Estrategia y motivos (30 dic 2026) */
  .gp figcaption.no{padding-left:18px} .gp figcaption.no:before{content:"";position:absolute;left:0;top:4px;width:10px;height:10px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 2.5l7 7M9.5 2.5l-7 7' fill='none' stroke='%23111214' stroke-width='1.1' stroke-linecap='round'/%3E%3C/svg%3E") center/contain no-repeat}
  .es-c{display:grid;gap:0 32px} .es-c .gl{padding-bottom:12px;border-bottom:.5px solid rgba(17,18,20,.14);margin:0}
  .es-r{margin:0;padding:16px 0;box-sizing:border-box;min-height:98px;font:400 15px/22px var(--ui);color:var(--soft)} .es-r b{display:block;color:var(--ink);font-weight:600}
  .es-l{list-style:none;counter-reset:n;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:0 32px}
  .es-l li{counter-increment:n;position:relative;padding:16px 0 16px 32px;border-top:.5px solid rgba(17,18,20,.14);font:400 15px/22px var(--ui);color:var(--soft);min-height:112px}
  .es-l li:before{content:counter(n);position:absolute;left:0;top:16px;color:var(--ink)} .es-l li b{display:block;color:var(--ink);font-weight:600}
  .es-f{margin:32px 0 0;font:400 13px/18px var(--ui);color:var(--mute)}
'''
h = h.replace('</style>\n</head>', css + '</style>\n</head>', 1)
BOOK.write_text(h)
print('ok')
