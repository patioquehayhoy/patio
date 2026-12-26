#!/usr/bin/env python3
"""25 dic 2026: referencias de letra en pantallas concretas. Parco vio que YouTube cambió la letra de los títulos y
pidió «pantallas concretas sueltas para referencias con typo» (ya habíamos probado Monument y Neue Montreal).
Dos pantallas reales (la ficha con el nombre más largo, en claro, y Hoy del negocio, en oscuro) con tres letras:
A · Monument Black en la marca + Neue Montreal (lo de hoy en desarrollo)
B · Solo Neue Montreal (la marca en Semibold, como YouTube: una familia y el peso hace la jerarquía)
C · La del sistema, SF Pro (lo que se ve hoy en un build, sin las licencias)
Medidas de Type (lib/theme.tsx): marca 32/39, 26/32, 21/26; 17/22, 16/21, 15/20, 13/18, 12/16.
Uso: python3 tipo.py && zsh render.sh (lo hace solo: Chrome sin ventana)."""
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'redes-2026-12-24'))
from comun import BEZEL, DARK, LIGHT, css, ion, nw, statusbar, homebar  # noqa: E402

ROOT = HERE.parents[2]
IMG = ROOT / 'artifacts/img/listas'
LIB = Path.home() / 'Library/Fonts'
K = 0.82

OPTS = {
    'A': ('A · Monument + Neue Montreal', 'Lo de hoy en desarrollo: la marca en Monument Black (≥ 20), lo demás en Neue Montreal. Monument es más ancha: el nombre largo baja a 21.',
          "font-family:Monument;font-weight:400", 'NM'),
    'B': ('B · Solo Neue Montreal', 'Como YouTube: una sola familia y el peso hace la jerarquía. La marca en Neue Montreal Semibold, mismos tamaños.',
          "font-family:NM;font-weight:600", 'NM'),
    'C': ('C · La del sistema (SF Pro)', 'Lo que hoy ve cualquiera en un build sin las licencias: SF Pro, la marca en Bold.',
          "font-family:SFP;font-weight:700", 'SFP'),
}


def brand(size, lh, style, color, extra=''):
    return f'<div style="{style};font-size:{size}px;line-height:{lh}px;color:{color};{extra}">{nw(extra and "" or "")}'


def B(text, size, lh, style, color, extra=''):
    return f'<div style="{style};font-size:{size}px;line-height:{lh}px;color:{color};{extra}">{nw(text)}</div>'


def T(text, size, lh, weight, color, extra=''):
    return f'<div style="font-size:{size}px;line-height:{lh}px;font-weight:{weight};color:{color};{extra}">{nw(text)}</div>'


def ficha(t, bstyle):
    """La ficha arriba: foto con el nombre encima (dos renglones en 32 → 26 → 21), seguidores, «Seguir», datos y el menú."""
    name = 'Cocina Económica Doña Mary de Jardines del Pedregal'
    hero = (f'<div style="position:relative;height:430px;background:url(\'file://{IMG}/lugar-2.jpg\') center/cover">'
            f'<div style="position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.35),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 45%,rgba(0,0,0,.62))"></div>'
            f'{statusbar("#fff")}'
            f'<div style="position:absolute;top:58px;left:16px;right:16px;display:flex;justify-content:space-between">'
            f'<div class="gl">{ion("chevron-back", 22, "#fff")}</div><div style="display:flex;gap:8px"><div class="gl">{ion("arrow-redo-outline", 20, "#fff")}</div>'
            f'<div class="gl">{ion("bookmark-outline", 20, "#fff")}</div></div></div>'
            f'<div style="position:absolute;left:16px;right:16px;bottom:16px">'
            f'{B(name, *((21, 26) if "Monument" in bstyle else (26, 32)), bstyle, "#fff")}'
            f'<div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">'
            f'<div style="font-size:15px;line-height:20px;color:rgba(255,255,255,.86)"><b style="color:#fff;font-weight:700">12,480</b> seguidores · 450 m</div>'
            f'<div style="width:112px;height:36px;border-radius:9px;background:{t["accent"]};display:flex;align-items:center;justify-content:center;'
            f'font-size:15px;font-weight:700;color:#fff">Seguir</div></div></div></div>')
    facts = (f'<div style="display:flex;justify-content:space-between;align-items:center;height:44px;padding:0 16px;color:{t["mute"]};font-size:12px;line-height:16px">'
             f'<span style="display:flex;gap:4px;align-items:center">{ion("time-outline", 14, t["mute"])}8:00&nbsp;–&nbsp;18:00{ion("chevron-down", 12, t["mute"])}</span>'
             f'<span style="display:flex;gap:4px;align-items:center">Tarjeta y transferencia{ion("chevron-down", 12, t["mute"])}</span>'
             f'<span style="display:flex;gap:4px;align-items:center">{ion("calendar-outline", 14, t["mute"])}Abrió en 2012</span></div>')
    dish = lambda n, d, p: (f'<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:12px"><div style="flex:1">'
                            f'{T(n, 16, 21, 700, t["text"])}{T(d, 13, 18, 400, t["sec"], "margin-top:2px")}</div>'
                            f'<div style="font-size:16px;line-height:21px;font-weight:700;color:{t["text"]}">{p}</div></div>')
    menu = (f'<div style="padding:12px 16px 0">'
            f'<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">{B("MENÚ DEL DÍA", 21, 26, bstyle, t["text"])}'
            f'<div style="font-size:17px;line-height:22px;font-weight:700;color:{t["text"]}">$110</div></div>'
            + dish('Sopa de fideo', 'Con limón y chile pasilla', '')
            + dish('Enchiladas suizas', 'Con arroz y frijoles de la olla', '')
            + dish('Pozole rojo', 'Grande, con tostadas y crema', '$95')
            + f'<div style="border-top:0.5px solid {t["line"]};padding-top:16px;margin:4px 0 16px">{B("CARTA", 26, 32, bstyle, t["text"])}</div>'
            + f'<div style="margin-bottom:12px">{B("TACOS", 21, 26, bstyle, t["text"])}</div>'
            + dish('Taco de bistec', 'Tortilla hecha a mano', '$28')
            + dish('Gringa al pastor', 'Con piña y queso Oaxaca', '$65') + '</div>')
    return f'<div style="background:{t["bg"]};height:100%">{hero}{facts}{menu}</div>'


def hoy(t, bstyle):
    """Hoy del negocio: título, el número grande contra un día igual y el menú de hoy."""
    photos = ''.join(f'<div style="flex:1;aspect-ratio:1;border-radius:12px;background:url(\'file://{IMG}/lugar-{i}.jpg\') center/cover"></div>' for i in (1, 2, 3))
    photos += f'<div style="flex:1;aspect-ratio:1;border-radius:12px;background:{t["fill"]};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:{t["sec"]}">+5</div>'
    return (f'<div style="background:{t["bg"]};height:100%">{statusbar(t["text"])}'
            f'<div style="padding:54px 16px 0">'
            f'<div style="height:44px"></div>{B("Hoy", 32, 39, bstyle, t["text"])}'
            f'<div style="padding:16px 12px 0">{T("lunes 25 de diciembre", 13, 18, 700, t["sec"])}'
            f'<div style="display:flex;align-items:baseline;gap:8px;margin-top:2px;flex-wrap:wrap">{B("1,286", 32, 39, bstyle, t["text"])}'
            f'<span style="font-size:17px;line-height:22px;font-weight:600;color:{t["sec"]}">personas</span></div>'
            f'{T("abrieron tu ficha hoy", 16, 21, 400, t["text"])}'
            f'<div style="font-size:15px;line-height:20px;color:{t["sec"]};margin-top:2px">↑ 18 % más que un lunes normal</div></div>'
            f'<div style="margin-top:24px;background:{t["surface"]};border-radius:18px;box-shadow:inset 0 0 0 1px {t["line"]}">'
            f'<div style="padding:12px">{T("Menú del día · $110", 16, 21, 700, t["text"])}{T("Publicado a las 9:12 · 8 platillos", 13, 18, 400, t["sec"], "margin-top:2px")}</div>'
            f'<div style="padding:0 12px 12px"><div style="display:flex;gap:4px">{photos}</div>'
            f'<div style="margin-top:12px;display:inline-flex;height:36px;padding:0 14px;border-radius:9px;background:{t["fill"]};align-items:center;'
            f'font-size:15px;font-weight:700;color:{t["text"]}">Se acabó algo</div></div></div>'
            f'<div style="margin:24px 0 8px 12px;font-size:13px;line-height:18px;font-weight:700;color:{t["sec"]}">para hoy</div>'
            f'<div style="background:{t["surface"]};border-radius:18px;box-shadow:inset 0 0 0 1px {t["line"]};padding:12px;display:flex;gap:12px;align-items:center">'
            f'<div style="width:44px;height:44px;border-radius:11px;background:{t["fill"]};display:flex;align-items:center;justify-content:center">{ion("star-outline", 20, t["text"])}</div>'
            f'<div style="flex:1">{T("Contesta a Sofía R.", 16, 21, 400, t["text"])}{T("5 estrellas · «El mejor pozole de la colonia»", 13, 18, 400, t["sec"], "margin-top:2px")}</div>{ion("chevron-forward", 16, t["mute"])}</div>'
            f'<div style="margin-top:32px">{B("A qué hora te abren", 21, 26, bstyle, t["text"])}</div>'
            f'<div style="margin-top:8px">{T("Los lunes, tu hora pico es de 13:00 a 14:00", 16, 21, 400, t["text"])}</div></div>{homebar(t["text"])}</div>')


def phone(screen):
    return (f'<div style="position:relative;width:{450 * K:.1f}px;height:{920 * K:.1f}px;flex:none">'
            f'<div style="position:absolute;left:0;top:0;width:450px;height:920px;transform:scale({K});transform-origin:0 0">'
            f'<div class="scr">{screen}<div class="island"></div></div><img class="bez" src="file://{BEZEL}"></div></div>')


def main():
    extra = (f"@font-face{{font-family:NM;src:url('file://{LIB}/PPNeueMontreal-Semibold.otf');font-weight:600}}"
             f"@font-face{{font-family:SFP;src:url('file://{LIB}/SF-Pro.ttf')}}"
             ".gl{width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center}"
             ".col{width:390px}.oh{font-size:21px;line-height:26px;font-weight:700;color:#111214;margin-bottom:4px}.os{font-size:14px;line-height:20px;color:#5a5a55;margin-bottom:14px;min-height:60px}")
    cols = []
    for key, (title, sub, bstyle, body) in OPTS.items():
        bodyfont = f'font-family:{body},-apple-system,sans-serif'
        cols.append(f'<div class="col"><div class="oh">{nw(title)}</div><div class="os">{nw(sub)}</div>'
                    f'<div style="{bodyfont};display:flex;flex-direction:column;gap:18px">{phone(ficha(LIGHT, bstyle))}{phone(hoy(DARK, bstyle))}</div></div>')
    ref = Path('/private/tmp/claude-501/-Users-parco-Patio/3b06e7fb-73a6-4783-91d6-2eb4e2cb10bb/images/1.png')
    refimg = f'<img src="file://{ref}" style="height:140px;border-radius:12px;display:block;margin:0 0 6px">' if ref.exists() else ''
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css()}{extra}</style></head><body>'
            f'<div class="wrap"><div class="title">La letra de Patio en pantallas reales</div>'
            f'<div class="sub">{nw("La ficha con el nombre más largo, en claro, y Hoy del negocio, en oscuro. Mismos tamaños, mismas piezas; solo cambia la letra. Abajo, la referencia de YouTube que mandaste.")}</div>'
            f'<div style="display:flex;gap:28px">{"".join(cols)}</div>'
            f'<div class="sub" style="margin-top:22px">Referencia: el título nuevo de YouTube</div>{refimg}</div></body></html>')
    out = HERE / 'tipo.html'
    out.write_text(html)
    png = HERE.parent / 'tipo-referencias-2026-12-25.png'
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
                    '--allow-file-access-from-files', '--force-device-scale-factor=2', f'--screenshot={png}', '--window-size=1300,2060',
                    f'file://{out}'], check=True, capture_output=True)
    print(png)


if __name__ == '__main__':
    main()
