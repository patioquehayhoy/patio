"""28 dic 2026: Parco eligió entre A (Neue Montreal Semibold en títulos) y C (Editorial New en títulos) y quiere verlas en
más pantallas, o dejar Editorial solo para posteos y campañas. Seis pantallas con letra de marca, en A y en C, y abajo
una pieza de campaña con Editorial. Las secciones del menú van en Neue Montreal en las dos (en C, Editorial en
mayúsculas se veía apretada)."""
import re, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
src = (HERE / 'que_hay_hoy.py').read_text().split('\nc1 = ')[0]
ns = {'__file__': str(HERE / 'que_hay_hoy.py')}
exec(compile(src, 'que_hay_hoy', 'exec'), ns)
D, patios, CSS, T, ic, nw = ns['D'], ns['patios'], ns['CSS'], ns['T'], ns['ic'], ns['nw']
t, sec, mute, acc, line, surf, fill = T['text'], T['sec'], T['mute'], T['accent'], T['line'], T['surface'], T['fill']
OUT = D.ROOT / 'docs/design/letra-pantallas-2026-12-28.png'
F = D.ROOT / 'design-source/fuentes-prueba'

faces = (f"@font-face{{font-family:TA;src:url('file://{F}/PPNeueMontreal-Semibold.otf')}}"
         f"@font-face{{font-family:ED;src:url('file://{D.ROOT}/assets/fonts/prueba/EditorialNew-Variable.woff2');font-weight:100 900}}"
         f"@font-face{{font-family:EDI;src:url('file://{D.ROOT}/assets/fonts/prueba/EditorialNew-ItalicVariable.woff2');font-weight:100 900}}")
EXTRA = faces + f"""
.fa .tt,.fa .br{{font-family:TA !important}}.fc .tt,.fc .br{{font-family:ED !important;font-weight:400}}
.strip{{display:grid;grid-template-columns:repeat(6,393px);gap:32px;margin-top:24px}}
.xc{{padding:8px 16px 0}}.xtop{{height:44px;display:flex;align-items:center;color:{t}}}
.xsec{{font-size:21px;line-height:26px;font-weight:700;color:{t}}}
.xd{{display:flex;gap:12px;padding:12px}}.xdt{{width:44px;height:44px;border-radius:11px;background:{fill};display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none}}
.xdt b{{font-size:15px;line-height:17px;color:{t}}}.xdt span{{font-size:11px;line-height:13px;color:{sec}}}
.xn{{font-size:16px;line-height:21px;font-weight:700;color:{t}}}.xs{{font-size:13px;line-height:18px;color:{sec}}}
.xp{{font-size:17px;line-height:24px;color:{t};margin-top:12px}}
.xr{{display:flex;align-items:center;gap:12px;padding:12px}}.xi{{width:44px;height:44px;border-radius:11px;background:{fill};display:flex;align-items:center;justify-content:center;flex:none}}
.xrt{{flex:1;font-size:17px;line-height:22px;color:{t}}}
.camp{{width:540px;height:675px;border-radius:12px;background:linear-gradient(160deg,#3b2f26,#14110f);position:relative;overflow:hidden}}
.camp .in{{position:absolute;left:40px;right:40px;bottom:44px}}
.xlab{{font-size:17px;line-height:22px;font-weight:700;color:#141310;margin:40px 0 0}}
"""

def phone(inner, top=54):
    return f'<div class="ph"><div style="height:{top}px"></div><div class="xc">{inner}</div></div>'

def ficha():
    dishes = [('Sopa de fideo', 'Con limón y chile pasilla'), ('Mole con pollo', 'Con arroz rojo y frijoles de la olla'), ('Enchiladas suizas', 'Gratinadas, con crema')]
    rows = ''.join(f'<div class="xn" style="margin-top:12px">{n}</div><div class="xs">{d}</div>' for n, d in dishes)
    return (f'<div class="ph"><div style="height:300px;background:linear-gradient(#3a3631,#1d1b19)"></div><div style="padding:16px 28px 0">'
            f'<div class="br" style="font-size:32px;line-height:39px;color:{t}">Cocina Económica Doña&nbsp;Mary</div>'
            f'<div style="font-size:15px;line-height:20px;color:{sec};margin-top:8px"><b style="color:{t}">12,480</b> seguidores · 450&nbsp;m</div>'
            f'<div style="border-top:1px solid {line};margin-top:24px;padding-top:24px;display:flex;align-items:baseline;gap:8px">'
            f'<span class="xsec">MENÚ DEL DÍA</span><span style="font-size:17px;font-weight:700;color:{t}">$110</span></div>{rows}</div></div>')

def menus():
    def r(d, m, n, s):
        return f'<div class="xd"><div class="xdt"><span>{d}</span><b>{m}</b></div><div><div class="xn">{n}</div><div class="xs">{s}</div></div></div>'
    return phone(f'<div class="tt" style="color:{t}">Menús</div>'
                 f'<div class="gl" style="color:{t}">Lo que ven hoy</div><div class="g">{r("lun", "28", "Menú del día · $85", "Sopa de fideo, mole con pollo y 3&nbsp;más")}</div>'
                 f'<div class="gl" style="color:{t}">Esta semana</div><div class="g">{r("dom", "27", "Menú del domingo · $95", "Barbacoa, consomé y 2&nbsp;más")}'
                 f'{r("sáb", "26", "Menú del día · $85", "Chiles rellenos, tinga y 4&nbsp;más")}{r("vie", "25", "Navidad · $120", "Bacalao, romeritos y&nbsp;pozole")}</div>')

def lista():
    return phone(f'<div class="xtop">{ic("chevron-back", 24, t)}</div>'
                 f'<div class="br" style="font-size:32px;line-height:39px;color:{t};margin-top:8px">Para el domingo con mi&nbsp;abuela</div>'
                 f'<div class="xs" style="margin-top:8px"><b style="color:{t}">Fer G.</b> · 12 lugares</div>'
                 f'<div class="xp">Fondas donde todavía sirven el caldo como en casa, con tortillas a mano y sin prisa. Las fui juntando los domingos de este&nbsp;año.</div>'
                 f'<div class="g" style="margin-top:24px">' + ''.join(ns['row'](p, True) for p in ns['PLACES'][:2]) + '</div>')

def historia():
    return phone(f'<div class="xtop">{ic("chevron-back", 24, t)}</div>'
                 f'<div class="br" style="font-size:32px;line-height:39px;color:{t};margin-top:8px">Desde 1998</div>'
                 f'<div class="xs" style="margin-top:4px">Cocina Económica Doña Mary · Narvarte&nbsp;Poniente</div>'
                 f'<div class="xp">Doña Mary empezó con una olla de frijoles y una mesa en la cochera. Los vecinos de la cuadra fueron los primeros en&nbsp;volver.</div>'
                 f'<div class="br" style="font-size:21px;line-height:26px;color:{t};margin-top:24px">2004</div>'
                 f'<div class="xp" style="margin-top:8px">Abrió el local de la esquina. La sopa de fideo sigue siendo la misma&nbsp;receta.</div>')

def ajustes():
    rows = [('people-outline', 'Equipo'), ('star-outline', 'Plan'), ('person-outline', 'Tu cuenta'), ('notifications-outline', 'Notificaciones')]
    body = ''.join(f'<div class="xr"><div class="xi">{ic(i, 20, t)}</div><div class="xrt">{n}</div>{ic("chevron-forward", 16, mute)}</div>' for i, n in rows)
    return phone(f'<div class="xtop">{ic("chevron-back", 24, t)}</div><div class="tt" style="color:{t}">Ajustes</div>'
                 f'<div class="gl" style="color:{t}">Tu negocio</div><div class="g">{body}</div>')

SCREENS = [ficha(), patios(True), menus(), lista(), historia(), ajustes()]
strip = lambda cls: f'<div class="strip {cls}">' + ''.join(SCREENS) + '</div>'
camp = (f'<div class="camp"><div class="in"><div style="font-family:ED;font-size:96px;line-height:96px;color:#fff">¿Qué<br>hay&nbsp;hoy?</div>'
        f'<div style="font-family:NM;font-size:28px;line-height:34px;color:#fff;margin-top:20px">Saaaaaaabes.</div></div></div>')
html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}{EXTRA}</style></head><body>'
        '<h1>Títulos en seis pantallas: A o C</h1>'
        '<div class="xlab">A · Neue Montreal Semibold en títulos, nombres de lugar, listas e historia</div>' + strip('fa') +
        '<div class="xlab">C · Editorial New en esos mismos textos; todo lo demás en Neue Montreal</div>' + strip('fc') +
        '<div class="xlab">Otra salida: la app en A y Editorial solo en posteos y campañas</div><div style="margin-top:24px">' + camp + '</div>'
        '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
page = HERE / 'letra-pantallas.html'; page.write_text(html)
width = 48*2 + 393*6 + 32*5 + 20
dom = subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--allow-file-access-from-files','--dump-dom','--virtual-time-budget=3000',f'--window-size={width},900',f'file://{page}'],capture_output=True,text=True).stdout
h = int(re.search(r'data-h="(\d+)"', dom).group(1)) + 48
subprocess.run([D.CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=2',f'--screenshot={OUT}',f'--window-size={width},{h}','--virtual-time-budget=3000',f'file://{page}'],check=True,capture_output=True)
page.unlink(); print('ok')
