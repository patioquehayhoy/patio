#!/usr/bin/env python3
"""28 dic 2026 · Patio sabe. en la calle y en redes, con la letra combinada: Editorial New en lo que se cuenta y Neue Montreal
en lo que se usa; los números en Neue Montreal Regular (la A de combinada-numeros). Parco: «hazlo mucho mejor… salidas en
redes, pósters», «audita como lo hace el New York Times… y como lo hace Claude».
Reglas que se toman de ellos: una sola cosa grande por pieza y lo demás chico y callado; la serif en regular, sin negritas;
una frase por bloque y mucho aire; la firma abajo (logo y una línea, como «Claude · The AI for problem solvers»).
Cuidado de tipógrafo: el interlineado de la Editorial se mide con la tinta de cada renglón (la «¿», los acentos y las colas
de la g y la y nunca se tocan), la «¿» y las comillas cuelgan fuera del margen y cada renglón grande empieza donde empieza el
texto chico (margen óptico). Primera letra en mayúscula siempre, cero viudas.
Solo se usa lo que ya existe: el par de marca, la bio aprobada («Descubre qué comer cerca de ti.»), «Escanea: menú de hoy,
horario y cómo llegar» y contenido de ejemplo de la app (lugares, menús, la reseña de Sofía R. y la lista de Arturo V.).
Cada pieza se dibuja a su tamaño real; el tablero las junta.
Uso: ftenv/bin/python combinada_redes.py   (necesita fontTools para revisar anchos; las fotos de comida son las de Unsplash de
la app de ejemplo y se bajan a PATIO_TRABAJO/fotos si faltan)"""
import json
import os
import re
import subprocess
from pathlib import Path

from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / 'docs/design/combinada-redes-2026-12-28.png'
WORK = Path(os.environ.get('PATIO_TRABAJO', '/private/tmp/claude-501/s/594130025509/scratchpad/redes'))
PIEZAS, FOTOS = WORK / 'piezas', WORK / 'fotos'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FP = ROOT / 'assets/fonts/prueba'
VI = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((VI / 'glyphmaps/Ionicons.json').read_text())
LOGO_W, LOGO_K = ROOT / 'assets/images/logo-blanco.png', ROOT / 'assets/images/logo-negro.png'  # 880 × 161, el de la app
WM = 880 / 161
P_W, P_K = ROOT / 'docs/design/redes-2026-12-24/logo/p-white.png', ROOT / 'docs/design/redes-2026-12-24/logo/p-ink.png'  # 1464 × 668
PM = 1464 / 668
QR = ROOT / 'docs/design/contenido-redes-2026-12-24/qr.png'
BEZEL = ROOT / 'docs/design/redes-2026-12-24/iphone-17-black.png'
APPICON = ROOT / 'assets/images/p-icon.png'
MARIGOLD = ROOT / 'assets/hero/botanica-5.jpg'
UNSPLASH = {'enchiladas': '1534352956036-cd81e27dd615', 'tacos': '1599974579688-8dbdd335c77f', 'chilaquiles': '1640719028782-8230f1bdc42a'}

ORANGE, INK, BONE, INK2 = '#F2612F', '#111214', '#F8F8F5', '#4A4A47'
MUTE = 'rgba(248,248,245,0.62)'

# ── Anchos de verdad (fontTools) para que ningún renglón grande se salga ─────────────────────────────────────────────
FACES = {'ED': FP / 'EditorialNew-Regular.ttf', 'EDI': FP / 'EditorialNew-Italic.ttf', 'NM': FP / 'NeueMontreal-Regular.otf',
         'NMS': FP / 'NeueMontreal-Semibold.otf'}
_fonts = {}


def advance(face, text):
    font = _fonts.setdefault(face, TTFont(FACES[face]))
    cmap, hmtx = font.getBestCmap(), font['hmtx']
    clean = re.sub(r'<[^>]+>', '', text).replace('&nbsp;', ' ')
    return sum(hmtx[cmap[ord(ch)]][0] for ch in clean if ord(ch) in cmap) / font['head'].unitsPerEm


def fits(face, size, lines, width, where):
    for line in lines:
        w = advance(face, line) * size
        if w > width:
            raise SystemExit(f'{where}: «{line}» mide {w:.0f} y caben {width}')


def ensure_photos():
    FOTOS.mkdir(parents=True, exist_ok=True)
    for key, uid in UNSPLASH.items():
        out = FOTOS / f'{uid}.jpg'
        if not out.exists():
            subprocess.run(['curl', '-s', '-L', '-o', str(out), f'https://images.unsplash.com/photo-{uid}?w=1600&q=80'], check=True)
    return {key: FOTOS / f'{uid}.jpg' for key, uid in UNSPLASH.items()}


# ── Piezas de HTML ────────────────────────────────────────────────────────────────────────────────────────────────────
def ln(text, cls=''):
    return f'<span class="ln {cls}">{text}</span>'


def dsp(lines, size, color, it=False, lead=1.0, gap=0.08, hang=True, fit=None, style=''):
    """Un bloque grande en Editorial: un renglón por elemento. El interlineado final lo mide el navegador con la tinta."""
    attrs = f'data-lead="{lead}" data-gap="{gap}"' + (' data-hang="1"' if hang else '') + (f' data-fit="{fit}"' if fit else '')
    body = ''.join(x if x.startswith('<span class="ln') else ln(x) for x in lines)
    return (f'<div class="dsp{" it" if it else ""}" {attrs} style="font-size:{size}px;line-height:{size * lead:.1f}px;'
            f'color:{color};{style}">{body}</div>')


def nw(text):
    """Cero viudas: el último espacio fuera de una etiqueta pasa a ser duro («pollo,&nbsp;$90»)."""
    depth = 0
    for i in range(len(text) - 1, -1, -1):
        ch = text[i]
        if ch == '>':
            depth += 1
        elif ch == '<':
            depth -= 1
        elif ch == ' ' and depth == 0:
            return text[:i] + '&nbsp;' + text[i + 1:]
        elif text.endswith('&nbsp;', 0, i + 1) and depth == 0:
            return text
    return text


def tx(text, size, lh, color, face='NM', style=''):
    return f'<div style="font-family:{face};font-size:{size}px;line-height:{lh}px;color:{color};{style}">{nw(text)}</div>'


def at(x, y, w, inner, style=''):
    return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;{style}">{inner}</div>'


def atb(x, bottom, w, inner, style=''):
    return f'<div class="a" style="left:{x}px;bottom:{bottom}px;width:{w}px;{style}">{inner}</div>'


def img(path, w, style=''):
    return f'<img src="file://{path}" style="width:{w}px;display:block;{style}">'


def photo(path, x, y, w, h, pos='center', flip=False, size='cover'):
    return (f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:url(file://{path}) {pos}/{size} no-repeat;'
            f'{"transform:scaleX(-1);" if flip else ""}"></div>')


def ion(name, size, color, style=''):
    return f'<span style="font-family:Ion;font-size:{size}px;line-height:{size}px;color:{color};{style}">&#x{GLYPHS[name]:x};</span>'


def stars(n, size, color):
    return ''.join(ion('star', size, color, 'margin-right:6px') for _ in range(n))


def wordmark(path, w):
    return img(path, w)


def pmark(path, w):
    return img(path, w)


CSS = f"""
@font-face{{font-family:ED;src:url('file://{FACES['ED']}')}}
@font-face{{font-family:EDI;src:url('file://{FACES['EDI']}')}}
@font-face{{font-family:NM;src:url('file://{FACES['NM']}')}}
@font-face{{font-family:NMS;src:url('file://{FACES['NMS']}')}}
@font-face{{font-family:Ion;src:url('file://{VI / 'Fonts/Ionicons.ttf'}')}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#000;width:max-content;-webkit-font-smoothing:antialiased}}
.pz{{position:relative;overflow:hidden;font-family:NM;font-kerning:normal}}
.a{{position:absolute}}
.dsp{{font-family:ED;font-weight:400;white-space:nowrap}}.dsp.it{{font-family:EDI}}
.ln{{display:block}}.ln.it{{font-family:EDI}}
.tab{{font-variant-numeric:tabular-nums}}
.row{{display:flex;justify-content:space-between;align-items:baseline;gap:24px}}
"""

# Lo que mide el navegador, ya con las letras cargadas: (1) el renglón más ancho mide lo que pide data-fit, (2) la tinta de cada
# renglón grande empieza en el margen y la «¿» o la comilla cuelgan afuera, (3) el interlineado deja aire entre la tinta del
# renglón de arriba y la del de abajo (data-gap, en em) y nunca baja de data-lead.
JS = r"""
(async () => {
  await document.fonts.ready;
  await Promise.all(['ED', 'EDI', 'NM', 'NMS'].map((f) => document.fonts.load(`100px ${f}`)));
  const ctx = document.createElement('canvas').getContext('2d');
  const fontOf = (el) => { const c = getComputedStyle(el); return `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; };
  const ink = (el, text) => { ctx.font = fontOf(el); return ctx.measureText(text ?? el.textContent); };
  const HANG = '¿¡«“';
  const lead = (ln) => { const t = ln.textContent; let i = 0; if (ln.closest('[data-hang]') && !ln.closest('[data-fit]')) while (i < t.length && HANG.includes(t[i])) i++; return i; };
  for (const b of document.querySelectorAll('[data-fit]')) {
    for (let k = 0; k < 3; k++) {
      const size = parseFloat(getComputedStyle(b).fontSize);
      const w = Math.max(...[...b.querySelectorAll('.ln')].map((ln) => { const m = ink(ln, ln.textContent.slice(lead(ln))); return m.actualBoundingBoxLeft + m.actualBoundingBoxRight; }));
      b.style.fontSize = `${size * Number(b.dataset.fit) / w}px`;
    }
  }
  // Dónde empieza la tinta de la primera letra entre la línea base y la altura de las mayúsculas: la cola de una «y» o de una «f»
  // en itálica se va a la izquierda por debajo de la base y, si se alinea la cola, el cuerpo de la letra se ve metido.
  const bodyLeft = (el, ch) => {
    const size = parseFloat(getComputedStyle(el).fontSize), W = Math.ceil(size * 2), H = Math.ceil(size * 1.6);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.font = fontOf(el); g.textBaseline = 'alphabetic';
    const ox = size * 0.5, base = size * 1.2; g.fillText(ch, ox, base);
    const px = g.getImageData(0, 0, W, H).data;
    let min = Infinity;
    for (let y = Math.floor(base - size * 0.8); y < Math.floor(base); y++)
      for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 96) { min = Math.min(min, x); break; }
    return min === Infinity ? null : min - ox;
  };
  for (const ln of document.querySelectorAll('.dsp .ln')) {
    if (ln.closest('[data-center]')) continue;
    const i = lead(ln);
    const hung = i ? ink(ln).width - ink(ln, ln.textContent.slice(i)).width : 0;  // con el kerning de «¿Q»
    const rest = ln.textContent.slice(i);
    const left = bodyLeft(ln, rest[0]) ?? -ink(ln, rest).actualBoundingBoxLeft;
    ln.style.marginLeft = `${-(hung + left)}px`;
  }
  const report = [];
  for (const b of document.querySelectorAll('.dsp')) {
    const lines = [...b.querySelectorAll('.ln')];
    const size = parseFloat(getComputedStyle(b).fontSize);
    let need = 0;
    for (let k = 0; k + 1 < lines.length; k++) need = Math.max(need, ink(lines[k]).actualBoundingBoxDescent + ink(lines[k + 1]).actualBoundingBoxAscent);
    const lh = Math.max(Number(b.dataset.lead) * size, need + Number(b.dataset.gap) * size);
    b.style.lineHeight = `${lh}px`;
    if (lines.length > 1) report.push(`${Math.round(size)}:${(lh / size).toFixed(3)}:${(need / size).toFixed(3)}`);
  }
  document.body.dataset.report = report.join(' ');
  document.body.dataset.ok = '1';
})();
"""


def page(w, h, bg, inner):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<div class="pz" style="width:{w}px;height:{h}px;background:{bg}">{inner}</div><script>{JS}</script></body></html>')


def render(name, w, h, bg, inner):
    PIEZAS.mkdir(parents=True, exist_ok=True)
    html = PIEZAS / f'{name}.html'
    html.write_text(page(w, h, bg, inner))
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=6000',
                          f'--window-size={w},{h}', f'file://{html}'], capture_output=True, text=True).stdout
    report = re.search(r'data-report="([^"]*)"', dom)
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', f'--screenshot={PIEZAS / f"{name}.png"}',
                    f'--window-size={w},{h}', '--virtual-time-budget=6000', f'file://{html}'], check=True, capture_output=True)
    print(f'{name:14} {w}×{h}  interlineado (tamaño:usado:mínimo) {report.group(1) if report else "—"}')


# ── Las piezas ────────────────────────────────────────────────────────────────────────────────────────────────────────
def mupi():
    """Cartel en la calle, 1.20 × 1.76 m (a 1 px por mm) · Reconocimiento. La pregunta llena el ancho en dos renglones; la
    respuesta, en la itálica de la voz, también; la firma abajo, chica."""
    w, h, m = 1200, 1760, 96
    cw = w - 2 * m
    q = dsp(['¿Qué hay', 'hoy?'], 250, BONE, lead=0.98, fit=cw)
    a = dsp(['Saaaaaaabes.'], 170, BONE, it=True, fit=cw, style='margin-top:64px')
    sign = (wordmark(LOGO_W, 330) + tx('Descubre qué comer cerca de&nbsp;ti.', 34, 46, INK, style='margin-top:28px')
            + tx('patiosabe.com', 34, 46, INK))
    render('mupi', w, h, ORANGE, at(m, 110, cw, q + a) + atb(m, m, cw, sign))


def espectacular():
    """Espectacular de 12.9 × 7.2 m: las cuatro palabras y la firma; se lee en tres segundos desde un coche."""
    w, h, m = 2150, 1200, 128
    fits('ED', 300, ['¿Qué hay hoy?'], w - 2 * m, 'espectacular')
    block = dsp([ln('¿Qué hay hoy?'), ln('Saaaaaaabes.', 'it')], 300, BONE, lead=1.0)
    sign = f'<div style="display:flex;flex-direction:column;align-items:flex-end">{wordmark(LOGO_W, 420)}' \
           + tx('patiosabe.com', 44, 56, INK, style='margin-top:20px') + '</div>'
    inner = at(m, 150, w - 2 * m, block) + atb(w - m - 600, m - 10, 600, sign)
    render('espectacular', w, h, ORANGE, inner)


def resena(tag='resena', lines=('«El mole está', 'muy bien servido', 'y las tortillas', 'llegan calientes.', 'Regresaría por', 'las enchiladas.»'),
           who='Sofía R., sobre Fonda Doña&nbsp;Rosa', n=5, size=104):
    """Post 4:5 · Interacción. Lo que dijo una persona, en la itálica de la voz, sobre el naranja; quién y de dónde, chico."""
    w, h, m = 1080, 1350, 100
    fits('EDI', size, [x.lstrip('«') for x in lines], w - 2 * m, tag)
    rate = ''.join(ion('star' if i < n else 'star-outline', 30, INK, 'margin-right:6px') for i in range(5))
    foot = f'<div>{rate}</div>' + tx(who, 34, 46, INK, style='margin-top:14px')
    inner = at(m, m, 80, pmark(P_W, 70)) + at(m, 236, w - 2 * m, dsp(list(lines), size, BONE, it=True, lead=1.04)) + atb(m, m, w - 2 * m, foot)
    render(tag, w, h, ORANGE, inner)


def portada(fotos):
    """Post 4:5 · Interacción. Primera plana, como el periódico: la cabecera, la fecha entre filetes, la foto en la caja y el
    titular. La foto del negocio nunca lleva letras encima (no se sabe cómo viene); las letras van en el papel."""
    w, h, m = 1080, 1350, 100
    cw = w - 2 * m
    fits('ED', 100, ['Fonda Doña Rosa'], cw, 'portada')
    rule = lambda t: f'<div style="height:{t}px;background:{INK}"></div>'
    head = (f'<div style="display:flex;justify-content:center">{wordmark(LOGO_K, 420)}</div>'
            + f'<div style="margin-top:26px">{rule(2)}</div>'
            + '<div class="row" style="padding:9px 0 8px">' + tx('Lunes 28 de diciembre de 2026', 26, 34, INK)
            + tx('Ciudad de México', 26, 34, INK) + '</div>' + rule(1))
    story = (tx('Hoy en Irrigación', 28, 38, INK, 'NMS') + dsp(['Fonda Doña Rosa'], 100, INK, style='margin-top:10px')
             + tx('Sopa de fideo, mole con pollo y enchiladas verdes. Comida corrida, <span class="tab">$85</span>.', 32, 44, INK2,
                  style='margin-top:16px;width:760px'))

    def also(place, where, dishes):
        return (f'<div style="width:{(cw - 40) // 2}px">' + tx(where, 26, 34, INK, 'NMS') + dsp([place], 48, INK, style='margin-top:6px')
                + tx(dishes, 28, 38, INK2, style='margin-top:8px') + '</div>')

    more = (rule(1) + '<div style="display:flex;gap:40px;margin-top:22px">'
            + also('Cocina Carmelita', 'También en Irrigación', 'Enchiladas verdes y tinga de pollo, <span class="tab">$90</span>')
            + also('Pozolería Jalisco', 'En Legaria', 'Pozole rojo grande, <span class="tab">$120</span>') + '</div>')
    inner = (at(m, 74, cw, head) + photo(fotos['enchiladas'], m, 268, cw, 500, pos='center 58%')
             + at(m, 800, cw, story) + atb(m, m - 8, cw, more))
    render('portada', w, h, BONE, inner)


def ficha(path, tag='ficha', where='Hoy en Polanco', name='Antojitos Doña Chela', dish='Taco de suadero y taco de tripa',
          meta='<span class="tab">$22–26</span> · Cierra 22:00', pos='center 40%'):
    """Post 4:5 · Interacción. La ficha en un cuadro: la foto arriba y, en tinta, el lugar, lo de hoy y el precio."""
    w, h, m = 1080, 1350, 100
    fits('ED', 96, [name], w - 2 * m, tag)
    body = (tx(where, 30, 40, MUTE, 'NMS') + dsp([name], 96, BONE, style='margin-top:12px')
            + tx(dish, 36, 48, BONE, style='margin-top:20px') + tx(meta, 32, 44, MUTE, style='margin-top:4px'))
    inner = photo(path, 0, 0, w, 820, pos=pos) + at(m, 880, w - 2 * m, body) + atb(w - m - 58, m, 58, pmark(P_W, 58))
    render(tag, w, h, INK, inner)


def reel():
    """Portada de Reel 9:16 · Reconocimiento. Las palabras llenan el ancho, como «The Lives They Lived» de la revista del NYT;
    el cempasúchil abajo, donde Instagram pone sus botones. Lo que se lee va entre los 270 de arriba y los 670 de abajo."""
    w, h, side = 1080, 1920, 96
    cw = w - 2 * side
    q = dsp(['¿Qué hay', 'hoy?'], 240, BONE, lead=0.98, fit=cw)
    a = dsp(['Saaaaaaabes.'], 150, ORANGE, it=True, fit=cw, style='margin-top:56px')
    inner = photo(MARIGOLD, 0, 1190, w, 1240, pos='center top', size='100% auto') + at(side, 290, cw, q + a)
    render('reel', w, h, '#000', inner)


def carrusel():
    """Carrusel · Interacción. La lista de Arturo V. como reportaje: la portada con el número grande (Montreal Regular, la A) y
    un cuadro por lugar con su nota, en la itálica de la voz, y lo de hoy con sus precios."""
    w, h, m = 1080, 1350, 100

    def cover(tag, n, title, desc, who):
        fits('ED', 116, title, w - 2 * m, tag)
        foot = (tx(desc, 34, 46, INK2) if desc else '') + tx(who, 30, 40, INK2, style='margin-top:14px' if desc else '')
        render(tag, w, h, BONE, at(m, m, 80, pmark(P_K, 70)) + at(m, 150, 600, dsp([n], 600, ORANGE, hang=False, style='font-family:NM'))
               + at(m, 760, w - 2 * m, dsp(title, 116, INK)) + atb(m, m, w - 2 * m, foot))

    cover('carrusel-1', '3', ['Antojitos', 'de la tarde'], 'Elotes, esquites y algo dulce para cerrar.', 'Lista de Arturo V. · 3 lugares')
    cover('carrusel-moles', '2', ['Moles que extraño', 'de mi abuela'], '', 'Lista de Sofía R. · 2 lugares')

    def lugar(n, name, meta, note, dishes):
        fits('ED', 116, name, w - 2 * m, 'carrusel')
        menu = ''.join(f'<div class="row">{tx(d, 34, 50, INK)}{tx(p, 34, 50, INK, style="flex:none", )}</div>' for d, p in dishes)
        return (at(m, m, 200, dsp([str(n)], 200, ORANGE, hang=False, style='font-family:NM'))
                + at(m, 340, w - 2 * m, dsp(name, 116, INK) + tx(meta, 30, 40, INK2, style='margin-top:20px'))
                + at(m, 720, w - 2 * m, dsp(note, 60, INK, it=True, lead=1.12) + tx('Arturo V.', 30, 40, INK2, style='margin-top:18px'))
                + atb(m, m, w - 2 * m, tx('Menú de hoy', 30, 40, INK, 'NMS', 'margin-bottom:10px') + menu))
    render('carrusel-2', w, h, BONE, lugar(1, ['Elotes', 'Doña Lupita'], 'Irrigación · 17:00 – 22:00',
                                            ['«Esquite con tuétano.', 'Pídelo con poquito chile.»'],
                                            [('Elote con mayonesa y queso', '$35'), ('Esquite grande', '$45'), ('Esquite con tuétano', '$65')]))
    render('carrusel-3', w, h, BONE, lugar(2, ['Pastelería', 'La Nube'], 'Irrigación · 10:00 – 19:00',
                                            ['«El tres leches', 'de los viernes.»'],
                                            [('Rebanada de tres leches', '$55'), ('Concha con nata', '$28'), ('Flan napolitano', '$40')]))


def historia(fotos):
    """Historia con enlace 9:16 · Tráfico. El menú de hoy como carta impresa, entre las zonas seguras; el enlace abajo."""
    w, h, side = 1080, 1920, 96
    cw = w - 2 * side
    fits('ED', 108, ['Fonda Doña Rosa'], cw, 'historia')

    def sec(name, price, rows):
        head = f'<div class="row">{tx(name, 36, 50, BONE, "NMS")}{tx(price, 36, 50, BONE, style="flex:none")}</div>'
        body = ''.join(f'<div class="row">{tx(a, 36, 50, BONE)}{tx(b, 36, 50, BONE, style="flex:none")}</div>' for a, b in rows)
        return f'<div style="margin-top:28px">{head}{body}</div>'

    menu = (tx('Menú de hoy · Lunes 28 de diciembre', 30, 40, MUTE, 'NMS') + dsp(['Fonda Doña Rosa'], 108, BONE, style='margin-top:14px')
            + tx('Irrigación · 8:00 – 17:00', 30, 40, MUTE, style='margin-top:16px')
            + '<div style="height:1px;background:rgba(248,248,245,.2);margin-top:30px"></div>'
            + sec('Comida corrida', '$85', [(d, '') for d in ('Sopa de fideo', 'Arroz rojo', 'Mole con pollo', 'Enchiladas verdes', 'Pollo a la mexicana')])
            + sec('A la carta', '', [('Bistec con papas', '$120'), ('Chilaquiles rojos con pollo', '$95'), ('Arrachera', '$155')])
            + sec('Aguas', '$25', [('Jamaica y horchata', '')]))
    sticker = (f'<div style="display:inline-flex;align-items:center;gap:14px;background:#fff;border-radius:16px;padding:18px 26px">'
               f'{ion("link", 34, "#1F6FEB")}{tx("patiosabe.com/fonda-dona-rosa", 30, 36, "#1F6FEB", "NMS")}</div>')
    inner = (at(side, 270, cw, menu) + photo(fotos['enchiladas'], 0, 1390, w, 530, pos='center 62%')
             + at(side, 1290, cw, sticker))
    render('historia', w, h, INK, inner)


def puerta(name_lines, slug, size, tag):
    """Cartel de la puerta, tamaño carta (1275 × 1650 a 150 ppp) · Promoción de la app. El par arriba despierta la pregunta; el
    código la contesta. El nombre del negocio va junto a su código."""
    w, h, m = 1275, 1650, 110
    cw = w - 2 * m
    fits('ED', 150, ['¿Qué hay hoy?'], cw, 'puerta')
    col = cw - 400 - 56
    fits('ED', size, name_lines, col, 'puerta')
    pair = dsp([ln('¿Qué hay hoy?'), ln('Saaaaaaabes.', 'it')], 150, INK, lead=1.0, fit=cw)
    qr = f'<img src="file://{QR}" style="width:400px;height:400px;display:block;image-rendering:pixelated">'
    info = (dsp(name_lines, size, INK, lead=1.02) + tx('Escanea: menú de hoy, horario y cómo&nbsp;llegar', 38, 50, INK, style='margin-top:30px')
            + tx(f'patiosabe.com/{slug}', 30, 40, INK2, style='margin-top:12px'))
    inner = (at(m, 150, cw, pair) + f'<div class="a" style="left:{m}px;top:{h - m - 400 - 150}px;width:{cw}px;display:flex;gap:56px">'
             f'<div style="flex:none">{qr}</div><div style="width:{col}px">{info}</div></div>'
             + atb(m, m, cw, f'<div style="display:flex;justify-content:space-between;align-items:center">{wordmark(LOGO_K, 260)}'
                   + tx('Descubre qué comer cerca de&nbsp;ti.', 30, 40, INK2) + '</div>')
             + f'<div class="a" style="left:{m}px;right:{m}px;top:{h - m - 400 - 150 - 64}px;height:2px;background:{INK}"></div>')
    render(tag, w, h, BONE, inner)


def botanica():
    """Post 4:5 · Reconocimiento. La foto de marca (cempasúchil) abajo, fundida con su negro, y el par arriba, en lo vacío."""
    w, h, m = 1080, 1350, 100
    pair = dsp([ln('¿Qué hay hoy?'), ln(f'<span style="color:{ORANGE}">Saaaaaaabes.</span>', 'it')], 112, BONE, lead=1.0)
    fade = '-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 260px);'
    inner = (f'<div class="a" style="left:0;top:380px;width:{w}px;height:{h - 380}px;background:url(file://{MARIGOLD}) center top/100% auto no-repeat;{fade}"></div>'
             + at(m, m, w - 2 * m, pair) + atb(w - m - 70, m, 70, pmark(P_W, 70)))
    render('botanica', w, h, '#000', inner)


def perfil():
    """El perfil de @patiosabe con las piezas en su cuadrícula de 3:4 (Instagram, desde 2025), en el iPhone 17 de Apple.
    La interfaz es la de Instagram (letra del sistema); solo las piezas son de Patio."""
    tiles = ['portada', 'reel', 'resena', 'ficha', 'carrusel-1', 'botanica', 'resena-2', 'ficha-2', 'carrusel-moles']
    grid = ''.join(f'<div style="height:178px;background:url(file://{PIEZAS / f"{t}.png"}) center/cover"></div>' for t in tiles)
    sf = "font-family:-apple-system,'SF Pro Text',sans-serif"
    stat = lambda n, l: f'<div style="text-align:center"><div style="font-size:16px;font-weight:600">{n}</div><div style="font-size:13px">{l}</div></div>'
    screen = (f'<div style="position:absolute;inset:0;background:#fff;color:#000;{sf}">'
              '<div style="height:54px;display:flex;align-items:center;justify-content:space-between;padding:4px 30px 0 52px;font-size:17px;font-weight:600">'
              f'<span>9:41</span><span>{ion("cellular", 16, "#000")} {ion("wifi", 17, "#000")} {ion("battery-full", 25, "#000")}</span></div>'
              '<div style="height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 16px">'
              f'{ion("chevron-back", 26, "#000")}<span style="font-size:16px;font-weight:700">patiosabe</span>{ion("ellipsis-horizontal", 22, "#000")}</div>'
              '<div style="display:flex;align-items:center;gap:24px;padding:8px 16px 0">'
              f'<div style="width:86px;height:86px;border-radius:50%;overflow:hidden;flex:none;border:1px solid #ddd"><img src="file://{APPICON}" style="width:86px;height:86px"></div>'
              f'<div style="display:flex;justify-content:space-around;flex:1">{stat("48", "publicaciones")}{stat("12.4 mil", "seguidores")}{stat("180", "seguidos")}</div></div>'
              '<div style="padding:10px 16px 0;font-size:14px;line-height:19px"><div style="font-weight:600">Patio sabe</div>'
              '<div>Descubre qué comer cerca de&nbsp;ti.</div><div style="color:#00376b;font-weight:600">patiosabe.com</div></div>'
              '<div style="display:flex;gap:6px;padding:12px 16px 0">'
              '<div style="flex:1;height:32px;border-radius:8px;background:#0095f6;color:#fff;font-size:14px;font-weight:600;display:flex;align-items:center;justify-content:center">Seguir</div>'
              '<div style="flex:1;height:32px;border-radius:8px;background:#efefef;font-size:14px;font-weight:600;display:flex;align-items:center;justify-content:center">Mensaje</div></div>'
              '<div style="display:flex;justify-content:space-around;margin-top:14px;border-bottom:1px solid #dbdbdb">'
              f'<div style="padding:8px 0;border-bottom:1px solid #000;width:134px;text-align:center">{ion("grid-outline", 24, "#000")}</div>'
              f'<div style="padding:8px 0;width:134px;text-align:center">{ion("film-outline", 24, "#737373")}</div>'
              f'<div style="padding:8px 0;width:134px;text-align:center">{ion("person-circle-outline", 24, "#737373")}</div></div>'
              f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1px">{grid}</div></div>')
    return (f'<div style="position:relative;width:450px;height:920px"><div style="position:absolute;left:24px;top:23px;width:402px;height:874px;'
            f'overflow:hidden;border-radius:40px">{screen}<div style="position:absolute;left:138px;top:11px;width:126px;height:37px;border-radius:19px;'
            f'background:#000"></div></div><img src="file://{BEZEL}" style="position:absolute;left:0;top:0;width:450px;height:920px"></div>')


# ── El tablero ─────────────────────────────────────────────────────────────────────────────────────────────────────────
PIECES = {
    'mupi': ('Cartel en la calle · Reconocimiento', 'Mupi de 1.20 × 1.76 m. La pregunta llena el ancho; la respuesta, en la itálica de la voz.'),
    'espectacular': ('Espectacular · Reconocimiento', '12.9 × 7.2 m. Cuatro palabras y la firma: se lee en tres segundos desde un coche.'),
    'puerta': ('Cartel de la puerta · Promoción de la app', 'Tamaño carta. El par despierta la pregunta y el código la contesta.'),
    'puerta-larga': ('El mismo, con el nombre más largo', '«Chochilocos de Neza Iztapalapa y Antojitos de la Güera» baja de tamaño y va en tres renglones.'),
    'portada': ('Post · Interacción', 'Primera plana, como el periódico: cabecera, fecha entre filetes, la foto en su caja y lo de hoy.'),
    'ficha': ('Post · Interacción', 'La foto del negocio nunca lleva letras encima: va arriba y lo de hoy, en su panel.'),
    'resena': ('Post · Interacción', 'Lo que dijo alguien va en itálica, que es la voz; quién y dónde, chico.'),
    'botanica': ('Post · Reconocimiento', 'La foto de marca abajo, fundida con su negro, y el par en lo vacío.'),
    'carrusel-1': ('Carrusel · Interacción', 'Una lista como reportaje: el número grande en Montreal Regular, como pediste (la A).'),
    'carrusel-2': ('', 'Cada lugar con la nota de quien armó la lista y su menú de hoy, con precios alineados.'),
    'carrusel-3': ('', ''),
    'historia': ('Historia con enlace · Tráfico', 'El menú de hoy como carta impresa, dentro de las zonas seguras; el enlace abajo.'),
    'reel': ('Portada de Reel · Reconocimiento', 'Las palabras llenan el ancho, como «The Lives They Lived»; el cempasúchil va donde Instagram pone sus botones.'),
}


def piece(name, height):
    import struct
    with open(PIEZAS / f'{name}.png', 'rb') as f:
        f.read(16)
        w, h = struct.unpack('>II', f.read(8))
    width = round(w * height / h)
    title, note = PIECES[name]
    cap = (f'<div class="ct">{nw(title)}</div>' if title else '<div class="ct">&nbsp;</div>') + (f'<div class="cs">{nw(note)}</div>' if note else '')
    return (f'<div style="width:{width}px;flex:none"><img src="file://{PIEZAS / f"{name}.png"}" style="width:{width}px;height:{height}px;display:block;'
            f'box-shadow:0 1px 0 rgba(0,0,0,.06),0 8px 24px rgba(0,0,0,.10)"><div class="cap">{cap}</div></div>')


BOARD_CSS = f"""
@font-face{{font-family:ED;src:url('file://{FACES['ED']}')}}@font-face{{font-family:EDI;src:url('file://{FACES['EDI']}')}}
@font-face{{font-family:NM;src:url('file://{FACES['NM']}')}}@font-face{{font-family:NMS;src:url('file://{FACES['NMS']}')}}
@font-face{{font-family:Ion;src:url('file://{VI / 'Fonts/Ionicons.ttf'}')}}
*{{box-sizing:border-box;margin:0;padding:0}}body{{background:#E8E6E1;font-family:NM;color:#141310;padding:56px 64px 64px;width:2720px;-webkit-font-smoothing:antialiased}}
h1{{font-family:NMS;font-size:44px;line-height:52px}}.lead{{font-size:19px;line-height:28px;color:#4A4843;max-width:1500px;margin-top:10px}}
.rules{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 40px;margin-top:28px;max-width:2200px}}
.rules div{{font-size:16px;line-height:23px;color:#4A4843}}.rules b{{font-family:NMS;font-weight:400;color:#141310}}
.src{{font-size:14px;line-height:20px;color:#8A877F;margin-top:18px}}
h2{{font-family:NMS;font-size:28px;line-height:34px;margin-top:64px}}.h2s{{font-size:17px;line-height:24px;color:#4A4843;margin-top:4px}}
.row{{display:flex;gap:40px;align-items:flex-start;margin-top:24px}}.tight{{display:flex;gap:16px}}
.cap{{margin-top:14px}}.ct{{font-family:NMS;font-size:17px;line-height:22px}}.cs{{font-size:15px;line-height:21px;color:#5A5852;margin-top:3px}}
.i{{font-family:Ion}}
"""

RULES = [
    ('Dos letras con su papel.', 'Editorial New en regular para lo que se cuenta (nombres, titulares, el par); Neue Montreal para lo que se usa: datos, menús y la firma.'),
    ('La itálica es la voz.', '«Saaaaaaabes.» y lo que dice alguien (la reseña de Sofía, la nota de Arturo) van en itálica; Patio habla en redonda.'),
    ('Los números, en Montreal Regular.', 'El 3 de la lista, los precios y las horas; en las columnas de precios, cifras del mismo ancho.'),
    ('Una sola cosa grande.', 'Cada pieza tiene un tamaño grande y lo demás chico y callado, como la revista del NYT. Nada de tamaños medianos que compitan.'),
    ('Medido, no a ojo.', 'El interlineado sale de la tinta de cada renglón: la «¿», los acentos y las colas de la g y la y nunca se tocan (1.12 a 1.20 en lo grande).'),
    ('Margen óptico.', 'La «¿» y las comillas cuelgan fuera del margen; cada letra grande empieza donde empieza el texto chico. Primera letra en mayúscula y cero viudas.'),
]


def board():
    head = ('<h1>La marca en la calle y en redes, con la letra combinada</h1>'
            '<div class="lead">Lo que se tomó del New York Times (el periódico y la revista) y de la campaña de Claude, en las piezas de Patio. '
            'Las palabras son el par de marca, la bio aprobada, «Escanea: menú de hoy, horario y cómo llegar» y lo que ya está en la app de ejemplo: '
            'lugares, menús, la reseña de Sofía R. y la lista de Arturo&nbsp;V.</div>'
            '<div class="rules">' + ''.join(f'<div><b>{t}</b> {nw(d)}</div>' for t, d in RULES) + '</div>'
            '<div class="src">Fuentes: Fonts In Use y Roger Black (la letra del periódico), Creative Bloq y AIGA Eye on Design (el rediseño de la revista, 2015), '
            'Creative Bloq, type.today y Campaign (Claude, «Keep thinking», Mother, 2025). Zonas seguras y objetivos de Meta: los de T1. '
            'Las fotos de comida son las de la app de ejemplo; las fuentes de prueba no sirven para publicar.</div>')
    calle = ('<h2>En la calle</h2><div class="h2s">Como la campaña de Claude: el campo de color, una frase por bloque y la firma abajo. El naranja y el logo, los de siempre.</div>'
             f'<div class="row">{piece("mupi", 640)}{piece("espectacular", 640)}<div class="tight">{piece("puerta", 640)}{piece("puerta-larga", 640)}</div></div>')
    feed = ('<h2>En el feed</h2><div class="h2s">Cuatro maneras de un post: la primera plana, la ficha, la voz de alguien y la foto de marca. Al lado, cómo se ven juntas en el perfil.</div>'
            f'<div class="row">{piece("portada", 600)}{piece("ficha", 600)}{piece("resena", 600)}{piece("botanica", 600)}'
            f'<div style="flex:none"><div style="zoom:0.715">{perfil()}</div><div class="cap"><div class="ct">El perfil</div><div class="cs">{nw("Nueve publicaciones: papel, tinta y naranja se alternan; el par sale dos veces.")}</div></div></div></div>')
    listas = ('<h2>Listas, menús y Reels</h2><div class="h2s">El carrusel se lee como un índice de revista; la historia, como la carta del lugar.</div>'
              f'<div class="row"><div class="tight">{piece("carrusel-1", 600)}{piece("carrusel-2", 600)}{piece("carrusel-3", 600)}</div>'
              f'{piece("historia", 600)}{piece("reel", 600)}</div>')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{BOARD_CSS}</style></head><body>{head}{calle}{feed}{listas}'
            '<script>document.fonts.ready.then(()=>{document.body.dataset.h=document.body.scrollHeight})</script></body></html>')
    page_ = WORK / 'tablero-redes.html'
    page_.write_text(html)
    width = 2720 + 128
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=6000',
                          f'--window-size={width},1200', f'file://{page_}'], capture_output=True, text=True).stdout
    h = int(re.search(r'data-h="(\d+)"', dom).group(1))
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={width},{h}', '--virtual-time-budget=8000', f'file://{page_}'], check=True, capture_output=True)
    print('tablero', width, '×', h, '→', OUT)


def main():
    fotos = ensure_photos()
    mupi(); espectacular(); resena(); portada(fotos); ficha(fotos['tacos']); reel(); carrusel(); historia(fotos); botanica()
    resena('resena-2', ('«Comida sencilla', 'y rica. Al mediodía', 'se llena, pero', 'avanzan rápido.»'), 'Diego M., sobre Fonda Doña&nbsp;Rosa', 4)
    ficha(fotos['chilaquiles'], 'ficha-2', 'Hoy en Irrigación', 'Fonda Doña Rosa', 'Chilaquiles rojos',
          '<span class="tab">$95</span> · 8:00 – 17:00', 'center 55%')
    puerta(['Fonda', 'Doña Rosa'], 'fonda-dona-rosa', 84, 'puerta')
    puerta(['Chochilocos de Neza', 'Iztapalapa y Antojitos', 'de la Güera'], 'chochilocos-de-neza', 58, 'puerta-larga')
    board()


if __name__ == '__main__':
    main()
