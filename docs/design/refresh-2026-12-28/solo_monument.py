"""28 dic 2026: Parco quiere ver la app solo con Monument y sus pesos. Las mismas pantallas del still
que-hay-hoy (Patios con lo de hoy y Hoy publicado), en tres letras: la de hoy (Neue Montreal + Monument Black en
marca) y dos repartos de Monument Normal (archivos de prueba: Light, Regular y Black; la versión gratuita no trae
Medium ni Bold). Mismos tamaños de la app (`Type`)."""
import re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
src = (HERE / 'que_hay_hoy.py').read_text().split('\nc1 = ')[0]
ns = {'__file__': str(HERE / 'que_hay_hoy.py')}
exec(compile(src, 'que_hay_hoy', 'exec'), ns)
D, patios, hoy, CSS = ns['D'], ns['patios'], ns['hoy'], ns['CSS']
OUT = D.ROOT / 'docs/design/solo-monument-2026-12-28.png'
F = D.ROOT / 'design-source/fuentes-prueba'

faces = ''.join(f"@font-face{{font-family:{fam};src:url('file://{F}/PPMonumentNormal-{cut}.otf');font-weight:{w}}}"
                for fam, cut, w in (('MA', 'Light', 400), ('MA', 'Regular', 700), ('MB', 'Regular', 400), ('MB', 'Black', 700)))
faces += f"@font-face{{font-family:MK;src:url('file://{F}/PPMonumentNormal-Black.otf')}}"
EXTRA = faces + """
.fa *:not(.ic){font-family:MA !important}.fb *:not(.ic){font-family:MB !important}
.fa .tt,.fb .tt{font-family:MK !important}
.grid3{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px}
"""
COLS = [('', '<b>Ahora</b> Neue Montreal en la interfaz y Monument Black en títulos de 20 o más.'),
        ('fa', '<b>Solo Monument · A</b> Light en el texto, Regular en nombres, etiquetas y botones, Black en títulos.'),
        ('fb', '<b>Solo Monument · B</b> Regular en el texto, Black en nombres, etiquetas, botones y títulos.')]

def hoy_publicado():
    html = hoy(False)
    return re.sub(r'<div class="gl"[^>]*>Tu menú</div>.*?</div></div>(?=</div></div>$)',
                  f'<div class="gl" style="color:{ns["t"]}">Tu menú</div><div class="g p"><div class="ct">'
                  f'<span style="color:{ns["t"]}">Ya lo ven.</span> <span style="color:{ns["sec"]}">Menú del día · $85</span></div>'
                  f'<div class="det" style="color:{ns["t"]};margin-top:8px">Sopa de fideo, mole con pollo, arroz rojo y 3 más</div>'
                  f'<div class="acts"><span style="color:{ns["acc"]};font-weight:700">Se acabó algo</span>'
                  f'<span style="color:{ns["sec"]}">Compartir</span></div></div>', html, flags=re.S)

grid = lambda phone: '<div class="grid3">' + ''.join(f'<div><div class="{cls}">{phone}</div><div class="lab">{cap}</div></div>' for cls, cap in COLS) + '</div>'
html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}{EXTRA}</style></head><body>'
        '<h1>Patio solo con Monument</h1>'
        f'<h2>Comensal · Patios</h2>{grid(patios(True))}<h2>Negocio · Hoy</h2>{grid(hoy_publicado())}'
        '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
page = HERE / 'solo-monument.html'; page.write_text(html)
width = 48*2 + 393*3 + 80 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
