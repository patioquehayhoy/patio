# Still: perfil, qué pestaña va primero (22 dic 2026). Copia de app/foodie/[id].tsx.
import json, pathlib
ROOT = pathlib.Path('/Users/parco/Patio')
GLYPHS = json.loads((ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json').read_text())
def ion(name, size, color, extra=''):
    return f'<i class="ion" style="font-size:{size}px;color:{color};{extra}">&#x{GLYPHS[name]:x};</i>'
INK, SOFT, MUTE, ACCENT, BG, FILL = '#111214', '#4A4A47', '#8A8A85', '#F2612F', '#F8F8F5', 'rgba(118,118,128,0.12)'
def photo(pid, w=600): return f'https://images.unsplash.com/photo-{pid}?w={w}&q=70'
PHOTOS = ['1565299585323-38d6b0865b47', '1613514785940-daed07799d9b', '1599974579688-8dbdd335c77f',
          '1551504734-5ee1c4a1479b', '1624300629298-e9de39c13be5', '1604908176997-125f25cc6f3d',
          '1565958011703-44f9829ba187', '1640719028782-8230f1bdc42a', '1625944230945-1b7dd3b949ab',
          '1547592180-85f173990554', '1611250188496-e966043a0629', '1600891964092-4316c288032e']
FACES = 'file:///Users/parco/Patio/artifacts/img/listas/'
NAME, HANDLE = 'Luis Ortega', 'luis.ortega'
BIO = 'Comida corrida entre semana y tacos el&nbsp;sábado.'

def grid_glyph(color):
    cell = (18 - 1.375 * 4) / 3
    lines = ''.join(
        f'<i style="position:absolute;top:0;bottom:0;left:{x:.3f}px;width:1.375px;background:{color}"></i>' for x in (cell, cell * 2 + 1.375)
    ) + ''.join(
        f'<i style="position:absolute;left:0;right:0;top:{y:.3f}px;height:1.375px;background:{color}"></i>' for y in (cell, cell * 2 + 1.375)
    )
    return f'<span class="gg"><span class="gf" style="border-color:{color}">{lines}</span></span>'

ICONS = {
    'fotos': lambda on: grid_glyph(INK if on else SOFT),
    'resenas': lambda on: ion('star' if on else 'star-outline', 22, INK if on else SOFT),
    'listas': lambda on: ion('list' if on else 'list-outline', 22, INK if on else SOFT),
}

def tabs(order, on):
    return '<div class="tabs">' + ''.join(
        f'<div class="tab">{ICONS[k](k == on)}{"<i class=mark></i>" if k == on else ""}</div>' for k in order) + '</div>'

def header(stats):
    st = ''.join(f'<div class="stat"><b>{v}</b><span>{l}</span></div>' for v, l in stats)
    return f'''<div class="sb"><span>13:18</span><span class="sbi">{ion('cellular', 17, INK)}{ion('wifi', 17, INK)}{ion('battery-full', 24, INK)}</span></div>
<div class="nav"><span class="side">{ion('chevron-back', 20, INK)}</span><span class="nt">{HANDLE}</span><span class="side r">{ion('ellipsis-horizontal', 22, INK)}</span></div>
<div class="head"><div class="identity"><img class="av" src="{FACES}cara-2.jpg"><div class="who"><p class="nm">{NAME}</p><div class="stats">{st}</div></div></div>
<p class="bio">{BIO}</p><div class="follow">Seguir</div></div>'''

def grid(ids):
    cells = ''.join(f'<div class="tile" style="background-image:url({photo(p)})"></div>' for p in ids)
    pad = (-len(ids)) % 3
    cells += '<div class="tile e"></div>' * pad
    return f'<div class="grid">{cells}</div>'

def post(place, stars, note, likes, comments, date, pid=None, dish=None, count=None):
    st = ''.join(ion('star' if i < stars else 'star-outline', 16, ACCENT) for i in range(5))
    actions = f'''<div class="acts"><span class="act">{ion('heart-outline', 20, INK)}<em>{likes}</em></span><span class="act">{ion('chatbubble-outline', 20, INK)}<em>{comments}</em></span><span class="act">{ion('arrow-redo-outline', 20, INK)}</span></div>'''
    ph = ''
    if pid:
        right = f'<span class="cnt">{count}</span>' if count else ''
        ph = f'''<div class="pp" style="background-image:url({photo(pid, 900)})"><div class="fade"><span class="dish">{dish} {ion('chevron-forward', 12, '#FFFFFF')}</span>{right}</div></div>'''
    body = f'<div class="stars">{st}</div><p class="cap"><b>{NAME}</b> {note}</p>'
    tail = f'<p class="all">Ver los {comments} comentarios</p>' if comments > 1 else ''
    head = f'<div class="ph"><img class="pav" src="{FACES}cara-2.jpg"><div><p class="pn">{NAME}</p><p class="pl">{place}</p></div></div>'
    middle = f'{ph}{actions}{body}' if pid else f'{body}{actions}'
    return f'<div class="post">{head}{middle}{tail}<p class="date">{date}</p></div>'

def lists():
    def ed(count, title, desc, thumbs, names, faces, who):
        th = ''.join(f'<img src="{FACES}{t}">' for t in thumbs)
        fc = ''.join(f'<img src="{FACES}{f}">' for f in faces)
        return f'''<div class="ed"><small>{count}</small><p class="et">{title}</p><p class="ds">{desc}</p>
<div class="pl2"><span class="th">{th}</span>{names}</div><div class="fl"><span class="fc">{fc}</span>{who}</div></div>'''
    return '<div class="lists">' + ed('8 lugares', 'Comida corrida de menos de&nbsp;$100', 'Donde como entre semana sin gastar de&nbsp;más.',
        ['lugar-1.jpg', 'lugar-2.jpg', 'lugar-3.jpg'], 'Fonda Poblana, Cocina Carmelita y 6&nbsp;más',
        ['cara-1.jpg', 'cara-3.jpg', 'cara-4.jpg'], 'Ana, Luis y 3 más siguen estos&nbsp;lugares') + ed(
        '4 lugares', 'Tacos que sí valen la&nbsp;pena', 'Pastor, suadero y campechanos, de la Narvarte a la&nbsp;Doctores.',
        ['lugar-3.jpg', 'lugar-1.jpg'], 'Tacos El Güero, Fondita Dev y 2&nbsp;más', ['cara-5.jpg'], 'Toño sigue 2 de estos&nbsp;lugares') + '</div>'

EARLY = [('3', 'reseñas'), ('12', 'seguidores'), ('18', 'seguidos')]
ACTIVE = [('14', 'reseñas'), ('128', 'seguidores'), ('64', 'seguidos')]
EARLY_POSTS = (post('Cocina Carmelita · Doctores', 5, 'Te sirven doble arroz si pides. Las tortitas de los viernes valen la&nbsp;vuelta.', 4, 1, '18 dic')
               + post('Fonda Poblana · Narvarte', 4, 'La milanesa, enorme. El agua de jamaica sin tanta&nbsp;azúcar.', 9, 2, '15 dic', PHOTOS[0], 'Milanesa de res'))
ACTIVE_POSTS = post('Fonda Poblana · Narvarte', 5, 'El mole de los jueves. Llega antes de la una o se&nbsp;acaba.', 31, 4, '20 dic', PHOTOS[3], 'Mole poblano', '1/3')

ORDERS = {'A': ['fotos', 'resenas', 'listas'], 'B': ['listas', 'fotos', 'resenas'], 'C': ['resenas', 'fotos', 'listas']}
def screen(opt, case):
    order = ORDERS[opt]
    have = {'fotos': True, 'resenas': True, 'listas': case == 'active'}
    on = next(k for k in order if have[k])
    content = {
        ('fotos', 'early'): grid(PHOTOS[:1]), ('fotos', 'active'): grid(PHOTOS[1:12]),
        ('resenas', 'early'): f'<div class="posts">{EARLY_POSTS}</div>', ('resenas', 'active'): f'<div class="posts">{ACTIVE_POSTS}</div>',
        ('listas', 'active'): lists(),
    }[(on, case)]
    return f'<div class="screen">{header(EARLY if case == "early" else ACTIVE)}{tabs(order, on)}{content}</div>', on

NAMES = {'fotos': 'Fotos', 'resenas': 'Reseñas', 'listas': 'Listas'}
CAPS = {
    ('A', 'early'): 'Abre en Fotos: una foto; las otras dos reseñas no se&nbsp;ven.', ('B', 'early'): 'Listas vacía: abre en Fotos, igual que&nbsp;A.', ('C', 'early'): 'Abre en Reseñas: las tres, una con&nbsp;foto.',
    ('A', 'active'): 'Abre en Fotos: la&nbsp;cuadrícula.', ('B', 'active'): 'Abre en Listas: cada lugar con su menú de&nbsp;hoy.', ('C', 'active'): 'Abre en Reseñas; la cuadrícula, a un&nbsp;toque.',
}
HEADS = [
    ('A · Fotos primero', 'Como está hoy, como Instagram. Ahí cada publicación es una foto; en Patio la foto de una reseña es&nbsp;opcional.'),
    ('B · Listas primero', 'Lo más de Patio: cada lugar con su menú de hoy. Hoy ningún perfil real puede tener listas (falta «Agregar al&nbsp;perfil»).'),
    ('C · Reseñas primero <span class=rec>· la que recomiendo</span>', 'Lo que hay al salir: cada reseña, con o sin foto. Es lo que cuenta el primer número del&nbsp;perfil.'),
]
ROWS = [('early', 'Al salir, lo típico · 3 reseñas, 1 con foto, ninguna lista'), ('active', 'Una persona activa · 14 reseñas, 11 fotos, 2 listas en su perfil')]

CSS = (pathlib.Path(__file__).parent / 'still.css').read_text()
html = [f'<!doctype html><html><head><meta charset="utf-8"><title>Perfil: qué pestaña va primero</title><style>{CSS}</style></head><body><div class="wrap">']
html.append('<p class="title">Perfil · qué pestaña va primero</p><p class="lead">Las mismas tres pestañas; solo cambia el orden. Abre en la primera que tiene&nbsp;algo.</p>')
html.append('<div class="row heads">' + ''.join(f'<div class="col"><p class="label">{a}</p><p class="sub">{b}</p></div>' for a, b in HEADS) + '</div>')
for case, label in ROWS:
    html.append(f'<p class="rowlabel">{label}</p><div class="row">')
    for opt in 'ABC':
        sc, on = screen(opt, case)
        html.append(f'<div class="col">{sc}<p class="cap2">{CAPS[(opt, case)]}</p></div>')
    html.append('</div>')
html.append('</div></body></html>')
(pathlib.Path(__file__).parent / 'still.html').write_text('\n'.join(html))
print('ok')
