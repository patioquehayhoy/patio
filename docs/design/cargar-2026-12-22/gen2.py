"""El brillo, segunda vuelta (Parco, 22 dic 2026: «con brillo pero mejorarlo porque está medio
chafa»). El de ayer copiaba a Facebook en iOS: apagaba la forma a la mitad y pasaba una luz del
ancho de la pantalla, lenta (230 pt/s). El nuevo deja la forma entera y pasa una luz angosta,
inclinada 20° (la de Facebook en Android), que cruza toda la pantalla de una vez."""
import gen
from gen import W, H, HERO, CARD_Y, ID_BOTTOM, DARK, LIGHT, nb, ficha, nav_bar, text_bar, bar, SHAPE, ICON

LIGHT_OF = {'dark': ('rgba(248,248,245,0.14)', 'rgba(248,248,245,0.06)'), 'light': ('rgba(255,255,255,0.80)', 'rgba(255,255,255,0.34)')}

def skeleton(c):
    # La misma forma de ayer (gen.skeleton), con su posición para que la luz sea una sola.
    return gen.skeleton(c)

COLS = [
  ('c', 'Brillo · ayer', 'La forma se apaga a la mitad y una luz del ancho de la pantalla la cruza despacio.'),
  ('n', 'Brillo · nuevo', 'La forma se queda entera y una luz angosta e inclinada la cruza en 1.1 s; descansa 0.4 s.'),
  ('ok', 'Así abre', 'Todo llega junto, en 0.2 s, sin que nada se mueva.'),
]

def phone(kind, c, live):
    cls = f'screen {c["name"]} k-{kind}' + (' live' if live else '')
    if kind == 'ok': inner = f'<div class="layer content">{ficha(c)}</div>'
    else: inner = f'<div class="layer load">{skeleton(c)}</div>' + (f'<div class="layer content">{ficha(c)}</div>' if live else '')
    peak, half = LIGHT_OF[c['name']]
    style = f'background:{c["bg"]};--fill:{c["fill"]};--light:{peak};--light-half:{half}'
    return f'<div class="{cls}" style="{style}">{inner}</div>'

EXTRA = '''
@property --shift { syntax: '<length>'; inherits: true; initial-value: -420px; }
/* La luz nueva: una sola para toda la pantalla. Cada forma la dibuja en su lugar (--x, --y). */
.k-n .ph { background-image: linear-gradient(110deg, transparent 0%, transparent 41%, var(--light-half) 46%, var(--light) 50%, var(--light-half) 54%, transparent 59%, transparent 100%);
  background-size: 1179px 760px; background-repeat: no-repeat; background-position: calc(var(--shift) - var(--x)) calc(0px - var(--y)); }
.live.k-n .shapes { animation: sweep 1.5s ease-in-out infinite; }
@keyframes sweep { 0% { --shift: -800px; } 73.33%, 100% { --shift: 20px; } }
'''

def page(live):
    kinds = [k for k in COLS if not (live and k[0] == 'ok')]
    rows = ''
    for c in (DARK, LIGHT):
        cols = ''.join(f'<div class="col"><p class="label">{title}{" · oscuro" if c is DARK else " · claro"}</p>'
                       f'<p class="sub">{nb(sub)}</p>{phone(kind, c, live)}</div>' for kind, title, sub in kinds)
        rows += f'<div class="row">{cols}</div>'
    return (f'<!doctype html><html><head><meta charset="utf-8"><title>El brillo</title><style>{gen.CSS}{EXTRA}</style></head>'
            f'<body><div class="wrap">{rows}</div><script>{gen.JS}</script></body></html>')

if __name__ == '__main__':
    (gen.HERE / 'still-2.html').write_text(page(False))
    (gen.HERE / 'vivo-2.html').write_text(page(True))
    print('ok')
