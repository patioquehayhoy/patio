"""28 dic 2026: Parco quiere ver la app solo con Neue Montreal y sus pesos (sin Monument). Las mismas pantallas del still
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
OUT = D.ROOT / 'docs/design/letra-neoyorquina-2026-12-28.png'
F = D.ROOT / 'design-source/fuentes-prueba'

faces = f"@font-face{{font-family:TA;src:url('file://{F}/PPNeueMontreal-Semibold.otf')}}@font-face{{font-family:TR;src:url('file://{F}/PPNeueMontreal-Regular.otf')}}"
faces += f"@font-face{{font-family:ED;src:url('file://{D.ROOT}/assets/fonts/prueba/EditorialNew-Variable.woff2');font-weight:100 900}}"
EXTRA = faces + """
.fa .tt,.fa .br{font-family:TA !important}.fb .tt,.fb .br{font-family:TR !important}.fc2 .tt,.fc2 .br{font-family:ED !important;font-weight:400}
.br{font-family:MO}.hero{height:300px;background:linear-gradient(#3a3631,#1d1b19)}.fc{padding:16px 28px 0}.dish{display:flex;justify-content:space-between;font-size:16px;line-height:21px;font-weight:700;margin-top:12px}.dd{font-size:13px;line-height:18px;font-weight:400}
.grid3{display:grid;grid-template-columns:repeat(3,393px);gap:40px;margin-top:24px}
"""
COLS = [('fa', '<b>A · Neue Montreal Semibold</b> Títulos, nombre del lugar y secciones en seminegrita. Sólido, de app.'),
        ('fb', '<b>B · Neue Montreal Regular</b> Los mismos textos en regular, grandes y con aire, como el número de Hoy. Sobrio, de revista suiza.'),
        ('fc2', '<b>C · Editorial New + Neue Montreal</b> Títulos y nombre del lugar en la serif; todo lo demás igual. La más neoyorquina.')]

def hoy_publicado():
    html = hoy(False)
    return re.sub(r'<div class="gl"[^>]*>Tu menú</div>.*?</div></div>(?=</div></div>$)',
                  f'<div class="gl" style="color:{ns["t"]}">Tu menú</div><div class="g p"><div class="ct">'
                  f'<span style="color:{ns["t"]}">Ya lo ven.</span> <span style="color:{ns["sec"]}">Menú del día · $85</span></div>'
                  f'<div class="det" style="color:{ns["t"]};margin-top:8px">Sopa de fideo, mole con pollo, arroz rojo y 3 más</div>'
                  f'<div class="acts"><span style="color:{ns["acc"]};font-weight:700">Se acabó algo</span>'
                  f'<span style="color:{ns["sec"]}">Compartir</span></div></div>', html, flags=re.S)

def ficha():
    t, sec, line = ns['t'], ns['sec'], ns['line']
    dishes = [('Sopa de fideo', 'Con limón y chile pasilla'), ('Mole con pollo', 'Con arroz rojo y frijoles de la olla'), ('Enchiladas suizas', 'Gratinadas, con crema')]
    rows = ''.join(f'<div class="dish" style="color:{t}"><span>{n}</span></div><div class="dd" style="color:{sec}">{d}</div>' for n, d in dishes)
    return (f'<div class="ph"><div class="hero"></div><div class="fc">'
            f'<div class="br" style="font-size:32px;line-height:39px;color:{t}">Cocina Económica Doña&nbsp;Mary</div>'
            f'<div style="font-size:15px;line-height:20px;color:{sec};margin-top:8px"><b style="color:{t}">12,480</b> seguidores · 450&nbsp;m</div>'
            f'<div style="border-top:1px solid {line};margin-top:24px;padding-top:24px;display:flex;align-items:baseline;gap:8px">'
            f'<span class="br" style="font-size:21px;line-height:26px;color:{t}">MENÚ DEL DÍA</span>'
            f'<span style="font-size:17px;font-weight:700;color:{t}">$110</span></div>{rows}</div></div>')

grid = lambda phone: '<div class="grid3">' + ''.join(f'<div><div class="{cls}">{phone}</div><div class="lab">{cap}</div></div>' for cls, cap in COLS) + '</div>'
html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}{EXTRA}</style></head><body>'
        '<h1>¿Qué letra para los títulos?</h1>'
        f'<h2>Comensal · Ficha</h2>{grid(ficha())}<h2>Comensal · Patios</h2>{grid(patios(True))}'
        '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
page = HERE / 'letra-ny.html'; page.write_text(html)
width = 48*2 + 393*3 + 80 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
