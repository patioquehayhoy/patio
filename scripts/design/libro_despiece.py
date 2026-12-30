"""Despiece (exploded UI anatomy) de Materiales: la pieza separada en sus capas, en isométrico, sobre fondo
técnico de puntos, con números al margen. Y los usos sin raya: palomita o tache finos junto al texto."""
import re, math, pathlib
BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts/patio-sistema.html'
s = BOOK.read_text(encoding='utf-8')
C, S = math.cos(math.radians(30)), math.sin(math.radians(30))

def sec(sid):
    i = s.index(f'<section class="pg" id="{sid}"'); j = s.index('</section>', i) + len('</section>'); return i, j, s[i:j]
def put(sid, new):
    global s
    i, j, _ = sec(sid); s = s[:i] + new + s[j:]

def proj(x, y, tx, ty): return (tx + C * (x - y), ty + S * (x + y))

def despiece(layers, W, H, tx, ty0, gap, labels_x):
    """layers: de abajo hacia arriba, (svg plano, punto (x, y) para su número). Devuelve el svg y los números,
    numerados de arriba hacia abajo."""
    g, lines, nums = [], [], []
    n = len(layers)
    for k, (body, pt) in enumerate(layers):
        ty = ty0 - k * gap
        g.append(f'<g transform="matrix({C:.4f},{S:.4f},{-C:.4f},{S:.4f},{tx},{ty})">{body}</g>')
    for k, (body, pt) in enumerate(layers):
        ty = ty0 - k * gap
        px, py = proj(pt[0], pt[1], tx, ty)
        num = n - k
        lines.append(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{labels_x - 8}" y2="{py:.1f}"/><circle cx="{px:.1f}" cy="{py:.1f}" r="2.5"/>')
        nums.append(f'<text x="{labels_x}" y="{py + 5:.1f}">{num}</text>')
    # guías verticales punteadas entre capas (centro)
    cx, cy = proj(100, 100, tx, ty0)
    guide = f'<line class="gd" x1="{cx:.1f}" y1="{cy:.1f}" x2="{cx:.1f}" y2="{cy - (n - 1) * gap:.1f}"/>'
    return (f'<svg class="xp" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{guide}{"".join(g)}'
            f'<g class="ld">{"".join(lines)}</g><g class="nm">{"".join(nums)}</g></svg>')

INK = '#111214'
# Materiales · vidrio: foto, velo, vidrio, contorno, ícono
photo = ('<defs><clipPath id="cpv"><rect width="200" height="200" rx="14"/></clipPath></defs>'
         '<image href="img/fotos/1599974579688-8dbdd335c77f.jpg" width="200" height="200" preserveAspectRatio="xMidYMid slice" clip-path="url(#cpv)"/>'
         f'<rect width="200" height="200" rx="14" fill="none" stroke="{INK}" stroke-opacity=".25"/>')
velo = f'<rect width="200" height="200" rx="14" fill="#000" fill-opacity=".35" stroke="{INK}" stroke-opacity=".25"/>'
vidrio = f'<circle cx="100" cy="100" r="66" fill="#fff" fill-opacity=".55" stroke="{INK}" stroke-opacity=".25"/>'
contorno = f'<circle cx="100" cy="100" r="66" fill="none" stroke="{INK}" stroke-width="1.5"/>'
icono = f'<text x="100" y="100" font-family="Ionicons" font-size="56" text-anchor="middle" dominant-baseline="central" fill="{INK}" transform="rotate(0)">&#xf1a9;</text>'
edge = (147, 53)  # punto del borde del círculo que queda a la derecha en isométrico
v = despiece([(photo, (200, 0)), (velo, (200, 0)), (vidrio, edge), (contorno, edge), (icono, (112, 88))],
             560, 520, 200, 250, 62, 520)
LEG_V = [('Ícono', '20&nbsp;pt, en&nbsp;blanco.'), ('Contorno', '1&nbsp;pt, blanco al 38&nbsp;%.'),
         ('Vidrio claro', 'Blanco al 10&nbsp;%; desenfoca lo de&nbsp;atrás. Mide 44&nbsp;pt.'),
         ('Velo', 'Negro al 35&nbsp;%, para que el vidrio se lea sobre una foto&nbsp;clara.'), ('Foto', 'El contenido, abajo de&nbsp;todo.')]

# Materiales · contenido: lista, sombra, vidrio de la barra, filo, pestaña elegida e íconos
W2 = 260
lista = ('<defs><clipPath id="cpl"><rect width="260" height="200" rx="14"/></clipPath></defs>'
         '<image href="img/tel/favoritos.jpg" x="-20" y="-150" width="300" preserveAspectRatio="xMidYMin slice" height="650" clip-path="url(#cpl)"/>'
         f'<rect width="260" height="200" rx="14" fill="none" stroke="{INK}" stroke-opacity=".25"/>')
sombra = '<defs><filter id="bl"><feGaussianBlur stdDeviation="8"/></filter></defs><rect x="14" y="74" width="232" height="60" rx="30" fill="#000" fill-opacity=".3" filter="url(#bl)"/>'
barv = f'<rect x="14" y="70" width="232" height="56" rx="28" fill="#fff" fill-opacity=".7" stroke="{INK}" stroke-opacity=".25"/>'
filo = f'<rect x="14" y="70" width="232" height="56" rx="28" fill="none" stroke="{INK}" stroke-width="1.5"/>'
tab = (f'<rect x="18" y="74" width="58" height="48" rx="24" fill="{INK}" fill-opacity=".08" stroke="{INK}" stroke-opacity=".25"/>'
       + ''.join(f'<text x="{47 + k * 57}" y="98" font-family="Ionicons" font-size="22" text-anchor="middle" dominant-baseline="central" fill="{"#F2612F" if k == 0 else "#6B6B66"}">{g}</text>'
                 for k, g in enumerate(['&#xf443;', '&#xf5e4;', '&#xf5a8;', '&#xf4ac;'])))
m2 = despiece([(lista, (200, 200)), (sombra, (246, 104)), (barv, (246, 98)), (filo, (246, 98)), (tab, (76, 74))],
              560, 520, 190, 222, 66, 520)
LEG_C = [('Pestaña elegida', 'Cápsula gris a 4 de la orilla; ícono y nombre en&nbsp;acento.'), ('Filo', '1&nbsp;pt al 20&nbsp;%, encima del&nbsp;vidrio.'),
         ('Vidrio normal', 'Desenfoque de 20 en claro, 16 en oscuro. 56&nbsp;pt de alto,&nbsp;redonda.'),
         ('Sombra', '8&nbsp;% en claro, 14&nbsp;% en oscuro; radio 12, 4 hacia&nbsp;abajo.'), ('Lista', 'El contenido, sobre superficie&nbsp;lisa.')]

def legend(items): return '<ol class="nl d">' + ''.join(f'<li><b>{b}</b>{t}</li>' for b, t in items) + '</ol>'

for sid, svg, leg, intro in [('n-mat', v, LEG_V, 'Lo que flota sobre una foto va en vidrio claro, con un velo detrás.'),
                             ('n-mat2', m2, LEG_C, 'Filas, cajas y fotos van sobre una superficie lisa; lo que flota encima lleva vidrio, filo y&nbsp;sombra.')]:
    i, j, m = sec(sid)
    m = re.sub(r'<div class="lee">.*?</div>\n', f'<div class="lee"><p class="in">{intro}</p>{legend(leg)}</div>\n', m, count=1, flags=re.S)
    m = re.sub(r'  <div class="an2".*?</div></div>\n|  <div class="an2".*?</svg>(<span class="n2"[^>]*>\d</span>)*</div>\n', '', m, count=1, flags=re.S)
    m = m.replace('  <span class="pn">', f'  <div class="a tec" style="left:560px;top:236px;width:560px;height:520px">{svg}</div>\n  <span class="pn">', 1)
    put(sid, m)

CSS = '''
  /* Despiece y usos sin raya (30 dic 2026) */
  .tec{background-image:radial-gradient(rgba(17,18,20,.14) 1px,transparent 1.2px);background-size:16px 16px;border-radius:18px}
  .tec svg{display:block;overflow:visible} .tec .ld line{stroke:#9A9A94;stroke-width:.75} .tec .ld circle{fill:#9A9A94}
  .tec .gd{stroke:#9A9A94;stroke-width:.75;stroke-dasharray:3 4}
  .tec .nm text{font:400 15px var(--ui);fill:var(--soft)}
  .uu-t.x:after,.wr2 p.x:after,.screen.xs:after{display:none}
  .gp figcaption,.wr2 p.ok,.wr2 p.no{position:relative}
  .gp .uu-g:first-of-type figcaption{padding-left:18px}
  .gp .uu-g:first-of-type figcaption:before{content:"";position:absolute;left:0;top:4px;width:11px;height:11px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.5 6.4l3 3L10.5 2.8' fill='none' stroke='%23111214' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat}
  .gp figcaption.nn{flex-direction:row;justify-content:center;gap:6px} .gp figcaption.nn:before{width:9px;height:9px;margin:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2 2l8 8M10 2l-8 8' fill='none' stroke='%23111214' stroke-width='1.1' stroke-linecap='round'/%3E%3C/svg%3E") center/contain no-repeat}
  .wr2 p.ok{padding-left:40px} .wr2 p.no{padding-left:40px}
  .wr2 p.ok:before,.wr2 p.no:before{content:"";position:absolute;left:18px;top:50%;margin-top:-6px;width:12px;height:12px;background:center/contain no-repeat}
  .wr2 p.ok:before{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.5 6.4l3 3L10.5 2.8' fill='none' stroke='%23111214' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
  .wr2 p.no:before{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 2.5l7 7M9.5 2.5l-7 7' fill='none' stroke='%236B6B66' stroke-width='1.1' stroke-linecap='round'/%3E%3C/svg%3E")}
'''
s = s.replace('</style>', CSS + '</style>', 1)
BOOK.write_text(s, encoding='utf-8'); print('ok')
