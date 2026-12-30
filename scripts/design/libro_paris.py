"""Acomodo de la guía de París 2024 en el libro (30 dic 2026): texto fijo a la izquierda, figura arriba a la
derecha desde 560, anatomía con números al margen y la definición en la columna, y los usos agrupados
(«Uso correcto» arriba, «Uso incorrecto» abajo, con una raya diagonal fina y su número).
Corre una vez sobre el libro que dejó libro_fundamentos.py."""
import re, pathlib
BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts/patio-sistema.html'
s = BOOK.read_text(encoding='utf-8')

def sec(sid):
    i = s.index(f'<section class="pg" id="{sid}"'); j = s.index('</section>', i) + len('</section>')
    return i, j, s[i:j]
def put(sid, new):
    global s
    i, j, _ = sec(sid); s = s[:i] + new + s[j:]
def head(pid, part, b, rest):
    return (f'<section class="pg" id="{pid}" data-part="{part}">\n  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>\n'
            f'  <div class="head"><p class="ey"></p><h2 class="hl"><b>{b}</b> {rest}</h2></div>\n')
END = '  <span class="pn"></span>\n</section>'

def usos(sid, b, rest, intro_html):
    """Los usos: correctos arriba, incorrectos abajo con raya y número; la lista de los incorrectos a la izquierda."""
    _, _, m = sec(sid)
    figs = re.findall(r'<figure>.*?</figure>', m, re.S)
    half = len(figs) // 2
    ok = [f.replace('<span class="uu-b ok" aria-label="Uso correcto"></span>', '') for f in figs[:half]]
    bad, names = [], []
    for k, f in enumerate(figs[half:], 1):
        names.append(re.search(r'<figcaption>(.*?)</figcaption>', f).group(1))
        dark = 'botanica' in f or 'var(--ink)' in f.split('</div>')[0][:120]
        f = f.replace('<span class="uu-b no" aria-label="Uso incorrecto"></span>', '').replace('class="uu-t ', 'class="uu-t x' + (' lt' if dark else '') + ' ')
        bad.append(re.sub(r'<figcaption>.*?</figcaption>', f'<figcaption class="nn">{k}</figcaption>', f))
    ol = ''.join(f'<li>{n}</li>' for n in names)
    put(sid, head(sid, 1, b, rest) +
        f'  <div class="lee">{intro_html}<ol class="nl">{ol}</ol></div>\n'
        f'  <div class="a gp" style="left:560px;top:236px;width:920px"><p class="gl">Uso correcto</p><div class="uu-g">{"".join(ok)}</div>'
        f'<p class="gl" style="margin-top:40px">Uso incorrecto</p><div class="uu-g">{"".join(bad)}</div></div>\n' + END)

usos('p-m03', 'Logotipo.', 'Se usa como se entrega; cualquier cambio invalida la&nbsp;pieza.',
     '<p class="in">Si el fondo no da contraste, cambia la versión, tinta o blanco. Nunca se recorta, se transparenta ni baja de 24&nbsp;px.</p>')
usos('p-m04', 'Color.', 'El naranja señala; no&nbsp;decora.',
     '<p class="in">Neutros para el contenido y un solo acento, #F2612F, en lo que se espera, lo elegido y lo de&nbsp;ahora.</p>'
     '<div class="uu-sw"><i style="background:var(--ink)"></i><i style="background:var(--bg);box-shadow:inset 0 0 0 1px var(--line)"></i><i style="background:var(--accent)"></i></div>')

def anat(stage, w, h, pts, left=560, top=236):
    """La pieza con números al margen: cada punto (x, y) va con una línea fina a su número, a la derecha
    (o a la izquierda si `side` es 'l'), a la altura `ny`."""
    lines, nums = [], []
    for k, (x, y, side, ny) in enumerate(pts, 1):
        nx = w + 16 if side == 'r' else -16
        lines.append(f'<line x1="{nx}" y1="{ny}" x2="{x}" y2="{y}"/><circle cx="{x}" cy="{y}" r="2.5"/>')
        nums.append(f'<span class="n2" style="{"left" if side == "r" else "right"}:{(w + 24) if side == "r" else (24 + 0) + 0}px;top:{ny - 10}px">{k}</span>'
                    if side == 'r' else f'<span class="n2" style="left:-34px;top:{ny - 10}px">{k}</span>')
    return (f'<div class="an2" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px"><div class="st" style="width:{w}px;height:{h}px">{stage}</div>'
            f'<svg width="{w}" height="{h}">{"".join(lines)}</svg>{"".join(nums)}</div>')
def legend(items): return '<ol class="nl d">' + ''.join(f'<li><b>{b}</b>{t}</li>' for b, t in items) + '</ol>'

# Materiales · vidrio
_, _, m = sec('n-mat')
where = re.search(r'<div class="where">.*?</p></div></div>', m, re.S).group(0).replace('class="where"', 'class="where" style="right:auto;left:944px"')
glass = ('<div class="ph" style="background-image:url(\'img/fotos/1599974579688-8dbdd335c77f.jpg\')"></div>'
         '<span class="gc" style="left:64px;top:184px"><i class="ion">&#xf1a9;</i></span>'
         '<svg class="cota" width="260" height="500"><line x1="64" y1="340" x2="196" y2="340"/><line x1="64" y1="334" x2="64" y2="346"/><line x1="196" y1="334" x2="196" y2="346"/></svg>')
put('n-mat', head('n-mat', 2, 'Materiales.', 'El vidrio es para&nbsp;navegar.') +
    '  <div class="lee"><p class="in">Lo que flota sobre una foto va en vidrio claro, con un velo de 35&nbsp;% detrás.</p>' +
    legend([('Vidrio claro', 'Blanco al 10&nbsp;%; desenfoca lo de&nbsp;atrás.'), ('Ícono', '20&nbsp;pt, en&nbsp;blanco.'),
            ('Contorno', '1&nbsp;pt, blanco al 38&nbsp;%.'), ('Círculo', '44&nbsp;pt, lo que mide el&nbsp;dedo.')]) + '</div>\n  ' +
    anat(glass, 260, 500, [(172, 210, 'r', 210), (146, 262, 'r', 262), (177, 297, 'r', 297), (196, 340, 'r', 340)]) + '\n  ' + where + '\n' + END)

# Materiales · contenido
bar = ('<div class="ph lt" style="background-image:url(\'img/tel/favoritos.jpg\');background-position:center 58%;background-size:590px auto"></div>'
       '<div class="tb"><span class="on"><i class="ion">&#xf443;</i><em>Mapa</em></span><span><i class="ion">&#xf5e4;</i><em>Hoy</em></span>'
       '<span><i class="ion">&#xf5a8;</i><em>Patios</em></span><span><i class="ion">&#xf4ac;</i><em>Perfil</em></span></div>'
       '<svg class="cota" width="440" height="500"><line x1="412" y1="198" x2="412" y2="282"/><line x1="406" y1="198" x2="418" y2="198"/><line x1="406" y1="282" x2="418" y2="282"/></svg>')
put('n-mat2', head('n-mat2', 2, 'Materiales.', 'El contenido va sobre&nbsp;papel.') +
    '  <div class="lee"><p class="in">Filas, cajas y fotos van sobre una superficie lisa; lo que flota encima lleva vidrio, filo y&nbsp;sombra.</p>' +
    legend([('Vidrio normal', 'Desenfoque de 20 en claro, 16 en&nbsp;oscuro.'), ('Filo', '1&nbsp;pt al 20&nbsp;%, encima del&nbsp;vidrio.'),
            ('Pestaña elegida', 'Cápsula gris a 4 de la orilla; ícono y nombre en&nbsp;acento.'),
            ('Sombra', '8&nbsp;% en claro, 14&nbsp;% en oscuro; radio 12, 4 hacia&nbsp;abajo.'), ('Alto', '56&nbsp;pt, redonda.')]) + '</div>\n  ' +
    anat(bar, 440, 500, [(300, 204, 'r', 150), (396, 230, 'r', 196), (120, 262, 'r', 242), (300, 296, 'r', 300), (412, 260, 'r', 352)]) + '\n' + END)

# Fundamentos: toda figura empieza en 560, arriba en 236
for sid, a, b in [('p-f01', 'left:851px;top:236px', 'left:560px;top:236px'), ('p-f01', 'left:851px;top:260px', 'left:560px;top:260px'),
                  ('p-f01b', 'left:700px;top:236px', 'left:560px;top:236px'), ('p-f01b', 'left:1343px;top:236px', 'left:1203px;top:236px'),
                  ('p-f04', 'left:896px;top:236px', 'left:560px;top:236px'),
                  ('n-acc', 'left:760px;top:236px;width:720px', 'left:560px;top:236px;width:720px'),
                  ('n-acc2', 'left:760px;top:236px;width:720px', 'left:560px;top:236px;width:720px'),
                  ('n-acc3', 'left:760px;top:236px;width:720px', 'left:560px;top:236px;width:720px')]:
    i, j, m = sec(sid); assert a in m, (sid, a); put(sid, m.replace(a, b, 1))

# Escritura: los correctos en un renglón, los incorrectos en otro, con raya
def escritura(sid):
    _, _, m = sec(sid)
    cols = re.findall(r'<div><h4>(.*?)</h4><p class="ok">(.*?)</p><p class="no"(.*?)>(.*?)</p></div>', m)
    hs = ''.join(f'<h4>{h}</h4>' for h, *_ in cols)
    oks = ''.join(f'<p class="ok">{o}</p>' for _, o, _, _ in cols)
    nos = ''.join(f'<p class="no x"{st}>{n}</p>' for _, _, st, n in cols)
    fig = (f'<div class="a wr2" style="left:560px;top:236px;width:920px"><div class="r3">{hs}</div><p class="gl">Uso correcto</p><div class="r3">{oks}</div>'
           f'<p class="gl" style="margin-top:32px">Uso incorrecto</p><div class="r3">{nos}</div></div>')
    m2 = re.sub(r'<div class="a wr w3".*?\n  </div>', fig, m, flags=re.S)
    put(sid, m2)
escritura('n-esc'); escritura('n-esc2')

# Agrupación: el ejemplo incorrecto lleva la raya
i, j, m = sec('n-agr'); put('n-agr', m.replace('<div class="screen"><div class="agx">', '<div class="screen xs"><div class="agx">', 1))

CSS = '''
  /* Acomodo de París 2024 (30 dic 2026) */
  .gl{font:600 13px/18px var(--ui);color:var(--ink);margin:0 0 12px}
  .gp .uu-g{gap:16px} .gp figcaption{font:400 13px/18px var(--ui);color:var(--soft);margin-top:10px}
  .uu-t.x:after,.wr2 p.x:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top right,transparent calc(50% - .5px),rgba(17,18,20,.8) calc(50% - .5px),rgba(17,18,20,.8) calc(50% + .5px),transparent calc(50% + .5px))}
  .uu-t.x.lt:after{background:linear-gradient(to top right,transparent calc(50% - .5px),rgba(255,255,255,.9) calc(50% - .5px),rgba(255,255,255,.9) calc(50% + .5px),transparent calc(50% + .5px))}
  .gp figcaption.nn{display:flex;flex-direction:column;align-items:center;margin-top:8px;font:400 15px/20px var(--ui);color:var(--soft)}
  .gp figcaption.nn:before{content:"";width:1px;height:16px;background:rgba(17,18,20,.3);margin-bottom:6px}
  .nl{list-style:none;counter-reset:n;margin:0;padding:0}
  .nl li{counter-increment:n;position:relative;padding:0 0 12px 28px;font:400 15px/22px var(--ui);color:var(--soft)}
  .nl li:before{content:counter(n);position:absolute;left:0;top:0;color:var(--ink)}
  .nl.d li{padding-bottom:16px} .nl li b{display:block;color:var(--ink);font-weight:600}
  .lee .uu-sw{margin:-16px 0 32px}
  .an2{position:absolute} .an2 .st{position:absolute;left:0;top:0;border-radius:18px;overflow:hidden;background:var(--bg)}
  .an2 .ph{position:absolute;inset:0;background-size:cover;background-position:center} .an2 .ph:not(.lt):before{content:"";position:absolute;inset:0;background:rgba(0,0,0,.35)}
  .an2 .gc{position:absolute;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.10);backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);box-shadow:inset 0 0 0 3px rgba(255,255,255,.38);display:grid;place-items:center;color:#fff;font-size:60px}
  .an2 .tb{position:absolute;left:24px;top:198px;height:84px;padding:6px;border-radius:42px;display:flex;gap:4px;background:rgba(255,255,255,.62);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1.5px rgba(17,18,20,.2),0 6px 18px rgba(0,0,0,.08)}
  .an2 .tb span{width:87px;border-radius:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#6B6B66}
  .an2 .tb span.on{background:rgba(17,18,20,.06);color:var(--accent)} .an2 .tb i{font-size:33px} .an2 .tb em{font:600 15px/18px var(--ui);font-style:normal}
  .an2>svg{position:absolute;left:0;top:0;overflow:visible} .an2>svg line{stroke:#A8A8A2;stroke-width:.75} .an2>svg circle{fill:#A8A8A2}
  .an2 .st svg.cota{position:absolute;left:0;top:0} .an2 .cota line{stroke:rgba(255,255,255,.9);stroke-width:.75}
  .an2 .ph.lt~svg.cota line{stroke:rgba(17,18,20,.6)}
  .an2 .n2{position:absolute;font:400 15px/20px var(--ui);color:var(--soft)}
  .wr2 .r3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
  .wr2 h4{font:600 17px/22px var(--ui);margin:0 0 20px}
  .wr2 p.ok,.wr2 p.no{position:relative;min-height:76px;padding:16px 20px;border-radius:18px;font:400 16px/22px var(--ui);display:flex;align-items:center;overflow:hidden}
  .wr2 p.ok{background:var(--surface);box-shadow:inset 0 0 0 1px var(--line)} .wr2 p.no{background:var(--bg);color:var(--soft)}
  .screen.xs{position:relative} .screen.xs:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(to top right,transparent calc(50% - .5px),rgba(17,18,20,.8) calc(50% - .5px),rgba(17,18,20,.8) calc(50% + .5px),transparent calc(50% + .5px))}
'''
s = s.replace('</style>', CSS + '</style>', 1)
BOOK.write_text(s, encoding='utf-8')
print('ok')
