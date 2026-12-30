"""Esquinas con la pieza real y su medida; Contorno solo con lo que lleva línea (30 dic 2026)."""
import pathlib, re
BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts' / 'patio-sistema.html'
h = BOOK.read_text()
K = 1.15
def row(alto, esq, piece, name):
    return ('<div class="eq-r"><div class="eq-p">%s</div><span class="eq-n">%s</span><span class="eq-n">%s</span><span class="eq-d">%s</span></div>'
            % (piece, alto, esq, name))
def pz(alto, w, txt, st):
    return '<span class="eq-z" style="height:%gpx;border-radius:%gpx;width:%gpx;%s">%s</span>' % (alto*K, alto/4*K, w*K, st, txt)
LINE = 'background:var(--surface);box-shadow:inset 0 0 0 1px var(--line);'
rows = [
    row('50', '12.5', pz(50, 200, 'Publicar menú', 'background:var(--accent);color:#fff;font-weight:600'), 'Botón y campo'),
    row('44', '11', pz(44, 140, 'Comida corrida', LINE), 'Elegir y&nbsp;días'),
    row('40', '10', pz(40, 124, 'Abierto ahora', LINE), 'Filtros'),
    row('36', '9', pz(36, 92, 'Editar', 'background:var(--fill);font-weight:600'), 'Compacto'),
    row('32', '8', '<span class="eq-z" style="height:%gpx;border-radius:%gpx;width:%gpx;background:var(--fill);padding:%gpx;justify-content:stretch;align-items:stretch;gap:0"><i style="flex:1;border-radius:%gpx;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-style:normal;font-weight:600">Hoy</i><i style="flex:1;display:grid;place-items:center;font-style:normal">Semana</i></span>' % (32*K, 8*K, 150*K, 2*K, 7*K), 'Sección'),
    row('24', '6', pz(24, 56, 'Nuevo', 'background:var(--fill);font-size:%gpx' % (12*K)), 'Etiqueta'),
    row('', 'Redondo', '<span class="eq-o" style="width:%gpx;height:%gpx">A</span><span class="eq-sw" style="width:%gpx;height:%gpx"><i style="width:%gpx;height:%gpx"></i></span>' % (44*K, 44*K, 51*K, 31*K, 27*K, 27*K), 'Personas e&nbsp;interruptor'),
]
esq = ('<div class="a eq" style="left:560px;top:236px;width:920px"><div class="eq-r eq-h"><span></span><span class="eq-n">Alto</span><span class="eq-n">Esquina</span><span class="eq-d">Dónde vive</span></div>'
       + ''.join(rows) + '</div>')
a = h.index('<div class="a eq"') if '<div class="a eq"' in h else h.index('<div class="a esq e3"'); b = h.index('\n  <span class="pn">', a)
h = h[:a] + esq + h[b:]
h = h.replace('<p class="in">Un botón de 50 lleva una esquina de 12.5; uno de 36, de&nbsp;9.</p>',
              '<p class="in">La esquina de lo que se toca es su alto entre cuatro. Cada pieza, con su&nbsp;medida.</p>')

h = h.replace('Cada pieza, a su tamaño&nbsp;real.', 'Cada pieza, con su&nbsp;medida.')
# Contorno: sale el diagrama de aire (vive en Retícula); quedan las cuatro piezas con su línea.
DO = 'ct2' not in h
if DO: i = h.index('id="p-f04b"'); a = h.index('<div class="a" style="left:560px;top:236px"><div class="uiv"', i); b = h.index('\n  <span class="pn">', a)
ct = ('<div class="a ct2" style="left:560px;top:236px;width:920px">'
      '<figure><div class="ct-s"><div class="ct-box"><div class="ct-row">Notificaciones</div><div class="ct-row">Mis menús</div></div></div><figcaption><b>Caja</b>Línea de 1&nbsp;pt al 12&nbsp;%</figcaption></figure>'
      '<figure><div class="ct-s"><div style="width:100%"><p class="ct-l">Nombre del lugar</p><div class="ct-f">Fonda Poblana</div></div></div><figcaption><b>Campo suelto</b>Línea de 1&nbsp;pt al 12&nbsp;%</figcaption></figure>'
      '<figure><div class="ct-s" style="background:url(\'../assets/hero/botanica-6.jpg\') center/cover"><div class="ct-fl"><i class="ion">&#xf443;</i><i class="ion on">&#xf1a9;</i><i class="ion">&#xf4ac;</i></div></div><figcaption><b>Lo que flota</b>Filo de 1&nbsp;pt al 20&nbsp;%</figcaption></figure>'
      '<figure><div class="ct-s"><div class="ct-box" style="box-shadow:none"><div class="ct-row lt">Mis menús</div></div></div><figcaption><b>Lo iluminado</b>Sin línea: un solo gris</figcaption></figure>'
      '</div>\n')
if DO: h = h[:a] + ct.rstrip('\n') + h[b:]
css = '''
  /* Esquinas y contorno con la pieza (30 dic 2026) */
  .eq-r{display:grid;grid-template-columns:380px 100px 120px 1fr;align-items:center;min-height:%dpx;padding:6px 0;border-top:.5px solid rgba(17,18,20,.14)}
  .eq-h{min-height:0;border-top:0;padding:0 0 12px} .eq-h .eq-n,.eq-h .eq-d{font:600 13px/18px var(--ui);color:var(--ink)}
  .eq-p{display:flex;align-items:center;gap:16px}
  .eq-z{display:flex;align-items:center;justify-content:center;font:400 %dpx/1 var(--ui);color:var(--ink);box-sizing:border-box;border-curve:continuous}
  .eq-n{font:400 17px/22px var(--ui);color:var(--ink)} .eq-d{font:400 15px/20px var(--ui);color:var(--soft)}
  .eq-o{border-radius:50%%;background:var(--fill);display:grid;place-items:center;font:600 %dpx var(--ui)}
  .eq-sw{border-radius:999px;background:#34C759;position:relative} .eq-sw i{position:absolute;right:%gpx;top:%gpx;border-radius:50%%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.15)}
  .ct2{display:grid;grid-template-columns:repeat(4,1fr);gap:16px} .ct2 figure{margin:0}
  .ct-s{height:220px;border-radius:18px;background:var(--bg);display:grid;place-items:center;padding:0 20px;overflow:hidden}
  .ct-box{width:100%%;background:var(--surface);border-radius:18px;box-shadow:inset 0 0 0 1px var(--line);padding:4px 0}
  .ct-row{height:52px;display:flex;align-items:center;padding:0 16px;font:400 16px/21px var(--ui);position:relative}
  .ct-row.lt:before{content:"";position:absolute;inset:6px;border-radius:12px;background:var(--fill)} .ct-row.lt{color:var(--accent);z-index:0} .ct-row.lt:before{z-index:-1}
  .ct-l{font:600 13px/18px var(--ui);margin:0 0 6px} .ct-f{height:50px;border-radius:12.5px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line);display:flex;align-items:center;padding:0 16px;font:400 16px/21px var(--ui)}
  .ct-fl{display:flex;gap:6px;padding:6px;border-radius:999px;background:rgba(255,255,255,.62);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px rgba(17,18,20,.2)}
  .ct-fl i{width:52px;height:40px;border-radius:999px;display:grid;place-items:center;font-size:22px;color:#6B6B66} .ct-fl i.on{background:rgba(17,18,20,.06);color:var(--accent)}
  .ct2 figcaption{margin-top:12px;font:400 13px/18px var(--ui);color:var(--soft)} .ct2 figcaption b{display:block;color:var(--ink);font:600 15px/20px var(--ui)}
''' % (int(50*K)+16, int(16*K), int(17*K), 2*K, 2*K)
h = re.sub(r'\n  /\* Esquinas y contorno con la pieza.*?(?=</style>)', '', h, flags=re.S)
h = h.replace('</style>\n</head>', css + '</style>\n</head>', 1)
BOOK.write_text(h)
print('ok')
