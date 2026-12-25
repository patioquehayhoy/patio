"""Piezas comunes de los stills del 24 dic 2026: letra, íconos, el iPhone 17 oficial de Apple y la barra de estado.
El marco es el de los «Product Bezels» de Apple (iPhone 17, negro): pantalla de 402 × 874 pt en (24, 23)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DESIGN = ROOT / 'docs/design'
FONTS = ROOT / 'assets/fonts/prueba'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
IMG = ROOT / 'artifacts/img/listas'
HERO = ROOT / 'assets/hero'
LOGO_W, LOGO_K = ROOT / 'assets/images/logo-blanco.png', ROOT / 'assets/images/logo-negro.png'
MARK_K = ROOT / 'assets/images/p-mark-negro.png'
APPICON = ROOT / 'assets/images/p-icon.png'  # el ícono de verdad (app.json), la P
BEZEL = HERE / 'iphone-17-black.png'
QR = DESIGN / 'contenido-redes-2026-12-24/qr.png'
RENDER = '/private/tmp/claude-501/s/740262877868/scratchpad/render.sh'

INK, SOFT, MUTE, BONE, ACCENT = '#111214', '#4A4A47', '#8A8A85', '#F8F8F5', '#F2612F'
LIGHT = dict(land='#e9e8e0', road='#ffffff', park='#dde0d4', water='#cfe0e8', border='#c9c6ba', text=INK, sec=SOFT, mute=MUTE, accent=ACCENT,
             fill='rgba(118,118,128,0.12)', fillo='#ececed', line='rgba(0,0,0,0.12)', edge='rgba(0,0,0,0.20)', glass='rgba(255,255,255,0.62)',
             surface='#FFFFFF', bg=BONE, sheet='rgba(248,248,245,0.94)', drop='rgba(255,255,255,0.96)', shadow='rgba(0,0,0,0.14)', grab='rgba(0,0,0,0.10)')
DARK = dict(land='#191a1b', road='#262626', park='#232424', water='#0f1a20', border='#3a3a36', text='#F8F8F5', sec='rgba(248,248,245,0.7)',
            mute='rgba(248,248,245,0.5)', accent='#FF6A3D', fill='rgba(118,118,128,0.24)', fillo='#2a2a2e', line='rgba(255,255,255,0.12)',
            edge='rgba(255,255,255,0.20)', glass='rgba(20,20,22,0.55)', surface='#1B1C20', bg='#0A0B0D', sheet='rgba(16,17,20,0.94)',
            drop='rgba(18,19,22,0.92)', shadow='rgba(0,0,0,0.3)', grab='rgba(255,255,255,0.16)')
GIRO = {'fonditas': ('g', 0xe006), 'tacos': ('g', 0xe002), 'postres': ('g', 0xe004), 'bebidas': ('i', 0xf635), 'cafés': ('i', 0xf1ca),
        'antojitos': ('i', 0xf2f0), 'mariscos': ('i', 0xf30b)}


def nw(text):
    """Cero viudas: la última palabra nunca va sola y «80 %» no se parte."""
    text = text.replace(' %', '\u00a0%')
    head, sep, tail = text.rpartition(' ')
    return f'{head}\u00a0{tail}' if sep else text


def ion(name, size, color, extra=''):
    return f'<span class="i" style="font-size:{size}px;line-height:{size}px;color:{color};{extra}">&#x{GLYPHS[name]:x};</span>'


def giro(name, size, color):
    fam, code = GIRO[name]
    return f'<span class="{fam}" style="font-size:{size}px;line-height:{size}px;color:{color}">&#x{code:x};</span>'


def url(path):
    return f"url('file://{path}')"


def phone(screen, k):
    """El iPhone 17 de Apple a escala k; la pantalla se dibuja en puntos (402 × 874)."""
    return (f'<div class="phone" style="width:{450 * k:.1f}px;height:{920 * k:.1f}px"><div class="phin" style="transform:scale({k})">'
            f'<div class="scr">{screen}<div class="island"></div></div><img class="bez" src="file://{BEZEL}"></div></div>')


def statusbar(color):
    return (f'<div class="sb" style="color:{color}"><span>9:41</span><span class="sbi">{ion("cellular", 16, color)}{ion("wifi", 17, color)}'
            f'{ion("battery-full", 25, color)}</span></div>')


def homebar(color):
    return f'<div class="home" style="background:{color}"></div>'


def ctl(inner):
    return f'<div class="ctl">{inner}</div>'


CSS = """@font-face{font-family:Monument;src:url('file://@FONTS@/Monument-Black.otf')}
@font-face{font-family:NM;src:url('file://@FONTS@/NeueMontreal-Regular.otf');font-weight:400}
@font-face{font-family:NM;src:url('file://@FONTS@/NeueMontreal-Semibold.otf');font-weight:600 900}
@font-face{font-family:Ion;src:url('file://@ION@')}@font-face{font-family:Giros;src:url('file://@GIROS@')}
body{margin:0;background:#e9e7e2;font-family:NM,-apple-system,sans-serif;color:#111214}.i{font-family:Ion}.g{font-family:Giros}
.wrap{padding:28px 32px}.title{font-size:22px;line-height:28px;font-weight:700;color:#292929}.sub{font-size:14px;line-height:20px;color:#5a5a55;margin:6px 0 22px;max-width:1240px}
.b32{font-family:Monument;font-size:32px;line-height:39px}.b26{font-family:Monument;font-size:26px;line-height:32px}.b21{font-family:Monument;font-size:21px;line-height:26px}
.phone{position:relative;flex:none}.phin{position:absolute;left:0;top:0;width:450px;height:920px;transform-origin:0 0}
.scr{position:absolute;left:24px;top:23px;width:402px;height:874px;overflow:hidden;background:#000;border-radius:40px}
.island{position:absolute;left:138px;top:11px;width:126px;height:37px;border-radius:19px;background:#000;z-index:40}
.bez{position:absolute;left:0;top:0;width:450px;height:920px}
.sb{position:absolute;left:0;right:0;top:0;height:54px;display:flex;align-items:center;justify-content:space-between;padding:4px 30px 0 52px;font-size:17px;font-weight:600;z-index:30;box-sizing:border-box}
.sbi{display:flex;align-items:center;gap:6px}
.home{position:absolute;bottom:8px;left:131px;width:140px;height:5px;border-radius:3px;z-index:30}
.ctl{width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:none}
.cap{margin-top:14px}.ct{font-size:15px;line-height:20px;font-weight:700;color:#292929}.cs{font-size:13px;line-height:18px;color:#5a5a55;margin-top:4px}
.tag{display:inline-block;font-size:12px;line-height:16px;font-weight:700;color:#fff;background:#292929;border-radius:6px;padding:2px 8px;margin-bottom:8px}
.tag.on{background:#F2612F}"""


def css():
    return CSS.replace('@FONTS@', str(FONTS)).replace('@ION@', str(VI / 'Fonts/Ionicons.ttf')).replace('@GIROS@', str(ROOT / 'assets/fonts/PatioGiros.ttf'))


def cap(title, text):
    return f'<div class="cap"><div class="ct">{nw(title)}</div><div class="cs">{nw(text)}</div></div>'


# ── México en el mapa (contorno aproximado, lon/lat) ─────────────────────────────────────────────────────
MEX = [(-117.12, 32.53), (-114.72, 32.72), (-111.07, 31.33), (-108.21, 31.33), (-108.21, 31.78), (-106.51, 31.76), (-105.0, 30.68),
       (-104.45, 29.57), (-103.12, 28.98), (-102.4, 29.78), (-101.41, 29.77), (-100.3, 28.3), (-99.51, 27.5), (-99.1, 26.43), (-97.53, 25.84),
       (-97.14, 25.96), (-97.4, 24.5), (-97.7, 22.6), (-97.85, 22.2), (-97.3, 21.0), (-96.4, 19.9), (-96.1, 19.15), (-95.1, 18.6), (-94.4, 18.15),
       (-93.0, 18.42), (-91.9, 18.65), (-91.3, 18.85), (-90.75, 19.4), (-90.45, 20.5), (-90.35, 21.0), (-89.6, 21.3), (-88.2, 21.6), (-87.05, 21.55),
       (-86.8, 21.1), (-87.4, 20.3), (-87.8, 19.3), (-87.6, 18.4), (-88.05, 18.5), (-88.3, 18.48), (-89.15, 17.82), (-90.98, 17.82), (-90.98, 17.25),
       (-91.43, 17.25), (-90.45, 16.08), (-91.73, 16.07), (-92.2, 15.26), (-92.23, 14.54), (-93.4, 15.6), (-94.4, 16.2), (-95.2, 16.15), (-96.5, 15.66),
       (-98.0, 16.1), (-99.9, 16.8), (-101.5, 17.6), (-102.6, 17.95), (-103.6, 18.5), (-104.9, 19.3), (-105.6, 20.4), (-105.25, 21.5), (-105.7, 22.5),
       (-106.4, 23.2), (-107.4, 24.3), (-108.4, 25.2), (-109.3, 25.8), (-109.4, 26.6), (-110.2, 27.4), (-110.9, 27.9), (-111.6, 28.7), (-112.2, 29.4),
       (-112.8, 30.2), (-113.1, 31.2), (-113.9, 31.6), (-114.8, 31.8), (-114.6, 30.9), (-114.4, 30.0), (-113.6, 29.1), (-112.9, 28.4), (-112.3, 27.4),
       (-111.7, 26.4), (-111.1, 25.4), (-110.6, 24.3), (-109.8, 23.8), (-109.45, 23.2), (-109.9, 22.88), (-110.3, 23.5), (-111.4, 24.4), (-112.1, 24.8),
       (-112.2, 25.9), (-113.0, 26.6), (-114.0, 27.2), (-114.3, 27.8), (-114.1, 28.4), (-114.9, 29.3), (-115.7, 29.9), (-116.1, 30.5), (-116.6, 31.4),
       (-116.8, 31.9)]
USA = [(-117.12, 32.53), (-117.3, 33.1), (-118.5, 34.0), (-121, 35), (-121, 45), (-75, 45), (-75, 35), (-80.9, 32.0), (-80.0, 26.8), (-80.4, 25.2),
       (-81.1, 25.15), (-81.8, 26.4), (-82.7, 27.9), (-82.8, 29.1), (-84.1, 30.1), (-85.4, 29.7), (-86.6, 30.4), (-88.0, 30.4), (-89.4, 30.2),
       (-89.2, 29.2), (-90.3, 29.1), (-91.6, 29.6), (-93.4, 29.75), (-94.8, 29.3), (-96.6, 28.3), (-97.3, 27.4), (-97.4, 26.5)] + MEX[15::-1]
CAM = [(-88.3, 18.48), (-88.1, 17.4), (-88.25, 16.2), (-88.9, 15.85), (-87.6, 15.85), (-85.0, 16.0), (-83.3, 15.2), (-83.2, 10.0), (-88.0, 10.0),
       (-89.5, 13.4), (-91.0, 13.9), (-92.23, 14.54), (-92.2, 15.26), (-91.73, 16.07), (-90.45, 16.08), (-91.43, 17.25), (-90.98, 17.25),
       (-90.98, 17.82), (-89.15, 17.82)]
CUBA = [(-84.95, 21.86), (-84.4, 22.4), (-83.2, 22.9), (-82.0, 23.2), (-80.5, 23.1), (-79, 22.5), (-79, 21.5), (-81.5, 22.1), (-83.0, 22.0)]
CITIES = {'CDMX': (-99.13, 19.43), 'Guadalajara': (-103.35, 20.67), 'Puebla': (-98.2, 19.04), 'Oaxaca': (-96.72, 17.07), 'Mérida': (-89.62, 20.97),
          'Monterrey': (-100.31, 25.67), 'Tijuana': (-117.04, 32.52)}


def projector(box, bounds=(-117.3, -86.6, 14.4, 32.8)):
    """Mercator plano a la latitud media: encaja los límites en la caja (x, y, ancho, alto), centrado."""
    import math
    x, y, w, h = box
    lo0, lo1, la0, la1 = bounds
    c = math.cos(math.radians((la0 + la1) / 2))
    k = min(w / ((lo1 - lo0) * c), h / (la1 - la0))
    ox = x + (w - (lo1 - lo0) * c * k) / 2
    oy = y + (h - (la1 - la0) * k) / 2
    return lambda lon, lat: (ox + (lon - lo0) * c * k, oy + (la1 - lat) * k)


def path(points, proj):
    return 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in (proj(lo, la) for lo, la in points)) + ' Z'


def mexico_svg(t, w, h, proj, extra=''):
    """El país de tierra, sus vecinos en el mismo tono y el mar."""
    land = f'fill="{t["land"]}"'
    return (f'<svg width="{w}" height="{h}" style="position:absolute;left:0;top:0"><rect width="{w}" height="{h}" fill="{t["water"]}"/>'
            f'<path d="{path(USA, proj)}" {land}/><path d="{path(CAM, proj)}" {land}/><path d="{path(CUBA, proj)}" {land}/>'
            f'<path d="{path(MEX, proj)}" {land} stroke="{t["border"]}" stroke-width="1"/>{extra}</svg>')
