"""Página nueva de Marca: la P sola, sus contrastes y lo que no se hace (30 dic 2026)."""
import pathlib
BOOK = pathlib.Path(__file__).resolve().parents[2] / 'artifacts/patio-sistema.html'
s = BOOK.read_text(encoding='utf-8')
BOT = "url('../assets/hero/botanica-6.jpg') center 42%/cover"
def tile(bg, img, w='30%', style='', cls=''):
    return f'<div class="uu-t {cls}" style="background:{bg}"><img src="{img}" alt="" style="width:{w};{style}"></div>'
ok = [
    (tile('var(--bg)', 'img/p-negro.png'), 'Tinta sobre&nbsp;lienzo.'),
    (tile('var(--ink)', 'img/p-blanco.png'), 'Blanca sobre&nbsp;tinta.'),
    (tile(BOT, 'img/p-blanco.png'), 'Blanca sobre foto, con&nbsp;velo.'),
    (tile('var(--bg)', 'img/p-app.png', '44%', 'border-radius:22%'), 'Ícono de la app, en su&nbsp;archivo.'),
    (tile('#fff;box-shadow:inset 0 0 0 1px var(--line)', 'img/p-negro.png', '16%'), 'Firma de una pieza, con 16&nbsp;pt o&nbsp;más.'),
]
bad = [
    (tile(BOT, 'img/p-negro.png'), 'Tinta sobre una foto&nbsp;oscura.'),
    (tile('var(--bg)', 'img/p-negro.png', cls='x-color'), 'Cambiarle el&nbsp;color.'),
    (tile('var(--bg)', 'img/p-negro.png', style='transform:rotate(-18deg)'), 'Girarla o&nbsp;inclinarla.'),
    ('<div class="uu-t" style="background:var(--bg)"><span style="width:84px;height:84px;border-radius:50%;background:var(--accent);display:grid;place-items:center"><img src="img/p-blanco.png" alt="" style="width:44px"></span></div>', 'Meterla en una forma&nbsp;inventada.'),
    ('<div class="uu-t" style="background:var(--bg)"><span style="display:flex;align-items:center;gap:10px"><img src="img/p-negro.png" alt="" style="width:30px"><img src="../assets/images/logo-negro.png" alt="" style="width:96px"></span></div>', 'Ponerla junto al&nbsp;logotipo.'),
]
fig_ok = ''.join(f'<figure>{t}<figcaption>{c}</figcaption></figure>' for t, c in ok)
fig_bad = ''.join(f'<figure>{t}<figcaption class="nn">{k}</figcaption></figure>' for k, (t, _) in enumerate(bad, 1))
ol = ''.join(f'<li>{c}</li>' for _, c in bad)
page = f'''<section class="pg" id="p-m02b" data-part="1">
  <span class="rt r1"></span><span class="rt r2">Patio · Sistema</span>
  <div class="head"><p class="ey"></p><h2 class="hl"><b>La P sola.</b> Firma donde ya se sabe que es&nbsp;Patio.</h2></div>
  <div class="lee"><p class="in">La P va sola en el ícono de la app y en la firma de una pieza. Si el fondo no da contraste, cambia de tinta a&nbsp;blanca.</p><ol class="nl">{ol}</ol></div>
  <div class="a gp" style="left:560px;top:236px;width:920px"><p class="gl">Uso correcto</p><div class="uu-g">{fig_ok}</div>
  <p class="gl" style="margin-top:40px">Uso incorrecto</p><div class="uu-g">{fig_bad}</div></div>
  <span class="pn"></span>
</section>
'''
i = s.index('<section class="pg" id="p-m03"')
s = s[:i] + page + s[i:]
BOOK.write_text(s, encoding='utf-8'); print('ok')
