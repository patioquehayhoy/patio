"""28 dic 2026: Parco quiere sentir la marca «neoyorquina», como el periódico y la revista del NYT y como Claude, por dos
caminos: Neue Montreal + Editorial New (combinada) o solo Neue Montreal. Arriba, lo que hacen ellos (reglas, no su look);
abajo, cada camino en la app (ficha e historia) y en redes (post 4:5, historia 9:16 y cuadro de número). Casos largos
incluidos. Interlineado de la serif medido para que «¿», acentos y descendentes no se encimen (1.12).
Uso: python3 marca_ny.py"""
import re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / 'docs/design/marca-ny-2026-12-28.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FP, FS = ROOT / 'assets/fonts/prueba', ROOT / 'design-source/fuentes-prueba'
POR, IMG = ROOT / 'design-source/portadas-2026-11-28', ROOT / 'artifacts/img/listas'
CHILES, JAMAICA, CACAO, CAFE = (POR / n for n in ('1-tacos-chile-guajillo.jpg', '2-fonda-jamaica.jpg', '3-postres-cacao.jpg', '4-cafeteria-flor-de-cafe.jpg'))
LUGAR = IMG / 'lugar-1.jpg'
LOGO_W, LOGO_K = ROOT / 'assets/images/logo-blanco.png', ROOT / 'assets/images/logo-negro.png'
INK, BONE, ACC, MUTE = '#111214', '#F8F8F5', '#F2612F', '#8A8A85'
BG, SURF, LINE, SEC = '#0B0C0E', '#1B1C1F', 'rgba(255,255,255,.12)', '#A1A1A6'

def nw(s):
    h, _, l = s.rpartition(' ')
    return f'{h}&nbsp;{l}' if h else s

CSS = f"""
@font-face{{font-family:NM;src:url('file://{FP}/NeueMontreal-Regular.otf')}}
@font-face{{font-family:NMs;src:url('file://{FP}/NeueMontreal-Semibold.otf')}}
@font-face{{font-family:ED;src:url('file://{FP}/EditorialNew-Variable.woff2');font-weight:100 900}}
@font-face{{font-family:EDI;src:url('file://{FP}/EditorialNew-ItalicVariable.woff2');font-weight:100 900}}
*{{box-sizing:border-box;margin:0}}body{{background:#E6E4DE;font-family:NM;color:#141310;padding:48px;width:max-content}}
h1{{font-family:NMs;font-size:40px;line-height:48px}}.lead{{font-size:17px;line-height:24px;color:#4A4843;max-width:1100px;margin-top:8px}}
h2{{font-family:NMs;font-size:28px;line-height:34px;margin-top:56px}}.h2s{{font-size:15px;line-height:21px;color:#4A4843;max-width:1100px;margin-top:6px}}
.refs{{display:grid;grid-template-columns:repeat(3,420px);gap:24px;margin-top:24px}}
.ref{{background:#fff;border-radius:18px;padding:20px}}.ref b{{font-family:NMs;font-size:17px;display:block}}.ref ul{{padding-left:18px;margin-top:8px}}
.ref li{{font-size:14px;line-height:20px;color:#333;margin-top:4px}}.ref .src{{font-size:12px;color:#8a8a85;margin-top:10px}}
.row{{display:flex;gap:28px;align-items:flex-start;margin-top:24px}}.cap{{font-family:NMs;font-size:14px;margin-top:10px;color:#4A4843}}
.ph{{width:393px;height:852px;border-radius:44px;background:{BG};overflow:hidden;position:relative;color:#fff}}
.pc{{padding:0 16px}}.top{{height:98px;display:flex;align-items:flex-end;padding:0 16px 12px;font-size:22px}}
.eyb{{font-family:NMs;font-size:13px;line-height:18px;color:{SEC}}}.rule{{height:1px;background:{LINE};margin:12px 0}}
.body{{font-size:17px;line-height:24px}}.small{{font-size:13px;line-height:18px;color:{SEC}}}
.dn{{font-family:NMs;font-size:16px;line-height:21px;margin-top:12px}}
.pz{{position:relative;overflow:hidden;color:#fff}}.full{{position:absolute;inset:0;background-size:cover;background-position:center}}
.veil{{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,.7))}}
.in{{position:absolute;left:28px;right:28px}}.wm{{height:20px;display:block}}
.c-dis{{font-family:ED;font-weight:400;line-height:1.12}}.c-it{{font-family:EDI;font-weight:400}}
.m-dis{{font-family:NM;line-height:1.1;letter-spacing:-0.02em}}
"""

def dis(path, size, text, color='#fff', extra=''):
    cls = 'c-dis' if path == 'c' else 'm-dis'
    return f'<div class="{cls}" style="font-size:{size}px;color:{color};{extra}">{text}</div>'

# ---------- la app ----------
def ficha(path):
    name = 'Cocina Económica Doña Mary de Jardines del&nbsp;Pedregal'
    title = (dis('c', 32, name) if path == 'c' else f'<div style="font-family:NMs;font-size:32px;line-height:39px">{name}</div>')
    dishes = [('Sopa de fideo', 'Con limón y chile pasilla'), ('Mole con pollo', 'Con arroz rojo y frijoles de la olla'), ('Enchiladas suizas', 'Gratinadas, con crema')]
    rows = ''.join(f'<div class="dn">{n}</div><div class="small">{d}</div>' for n, d in dishes)
    return (f'<div class="ph"><div style="height:330px;background:url(file://{LUGAR}) center/cover;position:relative">'
            f'<div class="veil"></div><div class="in" style="bottom:20px;left:16px;right:16px">{title}'
            f'<div style="font-size:15px;line-height:20px;margin-top:8px;color:rgba(255,255,255,.85)"><b style="font-family:NMs;color:#fff">12,480</b> seguidores · 450&nbsp;m</div></div></div>'
            f'<div class="pc" style="padding-top:24px"><div style="display:flex;gap:8px;align-items:baseline"><span style="font-family:NMs;font-size:21px">MENÚ DEL DÍA</span>'
            f'<span style="font-family:NMs;font-size:17px">$110</span></div>{rows}</div></div>')

def historia(path):
    big = (dis('c', 32, 'Desde 1998') if path == 'c' else '<div style="font-family:NMs;font-size:32px;line-height:39px">Desde 1998</div>')
    year = (dis('c', 21, '2004') if path == 'c' else '<div style="font-family:NMs;font-size:21px;line-height:26px">2004</div>')
    return (f'<div class="ph"><div class="top">‹</div><div class="pc">{big}<div class="small" style="margin-top:6px">Cocina Económica Doña Mary · Narvarte&nbsp;Poniente</div>'
            f'<div class="body" style="margin-top:16px">Doña Mary empezó con una olla de frijoles y una mesa en la cochera. Los vecinos de la cuadra fueron los primeros en&nbsp;volver.</div>'
            f'<div style="margin-top:24px">{year}</div><div class="body" style="margin-top:8px">Abrió el local de la esquina. La sopa de fideo sigue siendo la misma&nbsp;receta.</div>'
            f'<div style="height:220px;margin-top:24px;margin-left:-16px;margin-right:-16px;background:url(file://{JAMAICA}) center/cover"></div></div></div>')

# ---------- redes (a 2/5 de su tamaño: 1080 → 432) ----------
def post(path):
    return (f'<div class="pz" style="width:432px;height:540px"><div class="full" style="background-image:url(file://{JAMAICA})"></div><div class="veil"></div>'
            f'<img class="wm" src="file://{LOGO_W}" style="position:absolute;left:28px;top:28px">'
            f'<div class="in" style="bottom:32px"><div class="eyb" style="color:rgba(255,255,255,.8)">Martes 13 de enero · Narvarte</div>'
            f'<div class="rule" style="background:rgba(255,255,255,.35)"></div>'
            + dis(path, 44, 'Cocina Doña&nbsp;Mary') +
            f'<div style="font-size:15px;line-height:21px;margin-top:12px">Mole de olla, enchiladas verdes y agua de jamaica. Comida corrida,&nbsp;$95.</div></div></div>')

def story(path):
    name = 'Mariscos y Cocteles Dev&nbsp;Cinco'
    items = ''.join(f'<div style="display:flex;justify-content:space-between;font-size:15px;line-height:20px;padding:8px 0;border-top:1px solid rgba(255,255,255,.18)"><span>{a}</span><span style="font-family:NMs">{b}</span></div>'
                    for a, b in (('Coctel de camarón', '$140'), ('Tostada de atún', '$65'), ('Aguachile verde', '$150')))
    pair = (f'<div style="display:flex;align-items:baseline;gap:8px;margin-top:20px">'
            + (f'<span class="c-dis" style="font-size:22px">¿Qué hay hoy?</span><span class="c-it" style="font-size:22px">Saaaaaaabes.</span>' if path == 'c'
               else f'<span class="m-dis" style="font-size:22px;font-family:NMs">¿Qué hay hoy?</span><span class="m-dis" style="font-size:22px">Saaaaaaabes.</span>')
            + '</div>')
    return (f'<div class="pz" style="width:360px;height:640px;background:{INK}"><div style="position:absolute;left:0;right:0;top:0;height:300px;background:url(file://{CHILES}) center/cover"></div>'
            f'<div class="in" style="top:330px"><div class="eyb" style="color:rgba(255,255,255,.75)">Lo de hoy · Portales Norte</div><div class="rule" style="background:rgba(255,255,255,.35)"></div>'
            + dis(path, 34, name) + f'<div style="margin-top:12px">{items}</div>{pair}</div></div>')

def numero(path):
    big = (f'<div class="c-dis" style="font-size:200px;line-height:1;color:{ACC}">3</div>' if path == 'c'
           else f'<div class="m-dis" style="font-size:200px;line-height:1;color:{ACC};letter-spacing:-0.04em">3</div>')
    return (f'<div class="pz" style="width:432px;height:540px;background:{BONE};color:{INK}">'
            f'<img class="wm" src="file://{LOGO_K}" style="position:absolute;left:28px;top:28px">'
            f'<div class="in" style="top:96px">{big}<div class="rule" style="background:rgba(0,0,0,.15);margin-top:20px"></div>'
            + dis(path, 40, 'fondas con mole los&nbsp;miércoles', INK) +
            f'<div style="font-size:15px;line-height:21px;margin-top:12px;color:#4A4843">Lista de Fer G. · 3&nbsp;lugares</div></div></div>')

def lista(path):
    return (f'<div class="pz" style="width:432px;height:540px"><div class="full" style="background-image:url(file://{CAFE})"></div><div class="veil"></div>'
            f'<img class="wm" src="file://{LOGO_W}" style="position:absolute;left:28px;top:28px">'
            f'<div class="in" style="bottom:32px"><div class="eyb" style="color:rgba(255,255,255,.8)">Lista de Fer G. · 5 lugares</div>'
            f'<div class="rule" style="background:rgba(255,255,255,.35)"></div>' + dis(path, 44, '5 cafés para trabajar en&nbsp;Polanco') + '</div></div>')

def fila(path):
    cells = [(ficha(path), 'La ficha, nombre más largo'), (historia(path), 'Su historia'), (post(path), 'Post 4:5'),
             (lista(path), 'Carrusel · una lista'), (numero(path), 'Cuadro de número'), (story(path), 'Historia 9:16, nombre largo')]
    return '<div class="row">' + ''.join(f'<div>{c}<div class="cap">{t}</div></div>' for c, t in cells) + '</div>'

REFS = [('The New York Times · el periódico',
         ['Serif para la voz: titulares en Cheltenham, en varios pesos; texto en Imperial.',
          'Sans (Franklin) solo para lo que ubica: etiquetas, pies de foto, navegación.',
          'La jerarquía sale del tamaño y de la familia, no de poner todo en negritas.'],
         'Fuentes: Fonts In Use, Roger Black, LAPL'),
        ('The New York Times Magazine · la revista',
         ['Rediseño de 2015 (Gail Bichler y Matt Willey) con letras propias de Henrik Kubel: serif y sans de muchos cortes.',
          'Escala dramática: un titular enorme y todo lo demás chico y callado.',
          'Mucho aire y pocas cosas por página: «tocar muchos instrumentos», pero uno a la vez.'],
         'Fuentes: Creative Bloq, It\'s Nice That, AIGA Eye on Design'),
        ('Claude · Anthropic',
         ['Una sans (Styrene) y una serif (Tiempos) desde 2024; en campaña, la serif manda en lo grande.',
          'La serif se usa para sonar humana y pensada, distinta de las sans geométricas de la tecnología.',
          'Fondos cálidos, mucho espacio y letra en regular: calma, no grito.'],
         'Fuentes: type.today, Creative Bloq, Asia Design Prize (secundarias)')]
def main():
    refs = '<div class="refs">' + ''.join(f'<div class="ref"><b>{t}</b><ul>' + ''.join(f'<li>{x}</li>' for x in li) + f'</ul><div class="src">{s}</div></div>' for t, li, s in REFS) + '</div>'
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            '<h1>La marca, neoyorquina</h1><div class="lead">Lo que tienen en común: una letra que habla (serif o una sans grande en regular) y otra que ordena (sans chica). '
            'El contraste es de tamaño, no de peso; arriba de cada titular, una etiqueta chica y un filo.</div>' + refs +
            '<h2>Combinada · Editorial New + Neue Montreal</h2><div class="h2s">Editorial en regular para lo que se cuenta: el nombre del lugar, su historia, los titulares de redes y «Saaaaaaabes.» en itálica. '
            'Neue Montreal en todo lo que se usa. En la app, los títulos de pantalla siguen en Neue Montreal Semibold.</div>' + fila('c') +
            '<h2>Solo Neue Montreal, afinada</h2><div class="h2s">En la app, como la A (Semibold). En redes, lo grande en Regular y más apretado (−2 %), como la revista: es lo que le faltaba para sentirse de Nueva York. '
            'En la app, apretar la letra sería una excepción a «ningún texto lleva letterSpacing».</div>' + fila('m') +
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page = HERE / 'marca-ny.html'; page.write_text(html)
    width = 48*2 + 393*2 + 432*3 + 360 + 28*5 + 20
    dom = subprocess.run([CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=4000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
    subprocess.run([CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=4000',f'file://{page}'],check=True,capture_output=True)
    page.unlink(); print('ok')


if __name__ == '__main__':
    main()
