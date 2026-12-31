"""Tablero de «Su colección» en el perfil de otra persona (30 dic 2026). Las pantallas son capturas reales de
/foodie/demo-dev1-1 con coleccion.tpl.js encima (scripts/design/capturas.mjs, PATIO_TELEFONO=1 y PATIO_JS).
Uso: python3 tablero.py <carpeta con oscuro/ y claro/>  → tablero.html, que Chrome sin ventana vuelve PNG."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FONTS = HERE.parents[2] / 'assets/fonts/prueba'
SRC = Path(sys.argv[1])
OPTIONS = [
    ('A', 'En su renglón', 'Bajo su nombre, como la categoría en Instagram. No agrega nada nuevo a la pantalla.'),
    ('B', 'Una franja arriba', 'Los dos números grandes y los lugares que tienen en común, en una caja entre Siguiendo y sus lugares.'),
    ('C', 'Una pestaña «Probados»', 'Una cuarta pestaña con su colección: por giro, cada lugar y cuántos platillos probó ahí.'),
]
cols = ''.join(f'''<div class="col"><div class="k">{k}</div><div class="t">{t}</div><div class="d">{d}</div>
<img src="{SRC}/oscuro/{k}-tipico.png"><div class="c">Oscuro · caso típico</div>
<img src="{SRC}/claro/{k}-largo.png"><div class="c">Claro · caso largo</div></div>''' for k, t, d in OPTIONS)
html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:M;src:url({FONTS}/NeueMontreal-Regular.otf)}}@font-face{{font-family:M;font-weight:600;src:url({FONTS}/NeueMontreal-Semibold.otf)}}
@font-face{{font-family:E;src:url({FONTS}/EditorialNew-Regular.ttf)}}
body{{margin:0;padding:48px;background:#EDEDEA;font-family:M;color:#111214;width:1287px}}
h1{{font-family:E;font-weight:400;font-size:44px;line-height:54px;margin:0}}
.sub{{font-size:17px;line-height:22px;color:#6F6F6A;margin-top:8px;max-width:900px}}
.row{{display:flex;gap:54px;margin-top:40px}}.col{{width:393px}}
.k{{font-size:13px;line-height:18px;font-weight:600;color:#6F6F6A}}.t{{font-size:21px;line-height:26px;margin-top:2px}}
.d{{font-size:15px;line-height:20px;color:#6F6F6A;margin-top:4px;height:60px}}
img{{width:393px;display:block;border-radius:44px;margin-top:16px;box-shadow:0 0 0 1px rgba(0,0,0,.08)}}
.c{{font-size:13px;line-height:18px;color:#6F6F6A;margin-top:8px}}
</style></head><body><h1>Su colección, en el perfil de otra persona</h1>
<div class="sub">Lugares con al menos una reseña suya y platillos con foto en una reseña. Los cuenta el servidor; nadie los puede editar.</div>
<div class="row">{cols}</div></body></html>'''
(HERE / 'tablero.html').write_text(html)
print('ok', HERE / 'tablero.html')
