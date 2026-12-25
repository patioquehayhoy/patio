#!/usr/bin/env python3
"""Stills del 24 dic 2026: el vidrio de la ficha en claro (hoy, propuesto, oscuro) y el orden del renglón de datos."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
ION = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'
FOTO = ROOT / 'artifacts/img/listas/lugar-1.jpg'
HERE = Path(__file__).parent
BASE = f"""@font-face{{font-family:Ion;src:url('file://{ION}')}}
body{{margin:0;background:#e9e7e2;font-family:-apple-system,'Helvetica Neue',sans-serif}}.i{{font-family:Ion}}
.wrap{{padding:28px 32px}}.cap{{margin-top:10px}}.ct{{font-size:14px;font-weight:600;color:#292929}}.cs{{font-size:12px;line-height:16px;color:#5a5a55;margin-top:3px}}"""

# ── Vidrio ──
def circle(kind, icon):
    if kind == 'hoy-claro':
        st = "background:rgba(255,255,255,0.62);backdrop-filter:blur(14px) saturate(1.2);box-shadow:inset 0 0 0 1px rgba(0,0,0,0.20),0 6px 16px rgba(0,0,0,.2);color:#111214"
    elif kind == 'hoy-oscuro':
        st = "background:rgba(20,20,22,0.55);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.20),0 6px 16px rgba(0,0,0,.2);color:#F8F8F5"
    else:
        st = "background:rgba(255,255,255,0.10);backdrop-filter:blur(3px) saturate(1.6) brightness(1.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.38),inset 0 1px 1px rgba(255,255,255,.35),0 6px 16px rgba(0,0,0,.18);color:#FFFFFF"
    return f'<div class="gc" style="{st}"><span class="i">{icon}</span></div>'

def pill(kind):
    if kind == 'hoy-claro': st = "background:rgba(255,255,255,0.62);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(0,0,0,0.20);color:#111214"
    elif kind == 'hoy-oscuro': st = "background:rgba(20,20,22,0.55);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.20);color:#F8F8F5"
    else: st = "background:rgba(255,255,255,0.10);backdrop-filter:blur(3px) saturate(1.6) brightness(1.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.38);color:#FFFFFF"
    return f'<div class="pill" style="{st}">Siguiendo <span class="i" style="font-size:14px;margin-left:4px">&#xf47f;</span></div>'

def ficha(kind, card):
    scrim = '<div class="scrim"></div>' if kind == 'nuevo' else ''
    return (f'<div class="ph"><div class="hero" style="background-image:url(\'file://{FOTO}\')">{scrim}<div class="grad"></div>'
            f'<div class="top">{circle(kind, "&#xf229;")}{circle(kind, "&#xf13d;")}</div>'
            f'<div class="id"><div class="nm">Fonda Doña Mary</div><div class="meta"><span>1,248 seguidores · 4.7 ★ · 350 m</span>{pill(kind)}</div></div></div>'
            f'<div class="card" style="background:{card}"></div></div>')

css = BASE + """.row{display:flex;gap:24px}.ph{width:300px;height:380px;border-radius:28px;overflow:hidden;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.hero{position:absolute;left:0;right:0;top:0;height:300px;background-size:cover;background-position:center}
.grad{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.02) 0%,rgba(0,0,0,.08) 62%,rgba(0,0,0,.48) 100%)}
.scrim{position:absolute;left:0;right:0;top:0;height:110px;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,0))}
.top{position:absolute;left:16px;right:16px;top:44px;display:flex;justify-content:space-between}
.gc{width:44px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:20px}
.id{position:absolute;left:16px;right:16px;bottom:14px;color:#fff}.nm{font-size:26px;font-weight:800;line-height:32px}
.meta{display:flex;justify-content:space-between;align-items:center;font-size:13px;margin-top:6px}
.pill{height:32px;border-radius:8px;padding:0 12px;display:flex;align-items:center;font-size:13px;font-weight:600}
.card{position:absolute;left:0;right:0;top:300px;bottom:0}"""
cols = [('hoy-claro', '#FFFFFF', 'A · Claro, hoy', 'Vidrio con 62 % de blanco y fuerza 40: sobre la foto se ve blanco, otro botón que en oscuro.'),
        ('hoy-oscuro', '#1B1C20', 'B · Oscuro, hoy', 'Vidrio oscuro con fuerza 24: se ve la foto a través. Es lo que se siente «liquid».'),
        ('nuevo', '#FFFFFF', 'C · Claro y oscuro, propuesto', 'Sobre una foto, el vidrio transparente de Apple («clear») con el ícono en blanco, igual en los dos modos; arriba, el velo de 35 % que pide Apple si la foto es clara.')]
html = [f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body data-size="{64+300*3+48}x{56+380+90}"><div class="wrap"><div class="row">']
for kind, card, t, d in cols:
    html.append(f'<div>{ficha(kind, card)}<div class="cap" style="width:300px"><div class="ct">{t}</div><div class="cs">{d}</div></div></div>')
html.append('</div></div></body></html>')
(HERE / 'vidrio.html').write_text(''.join(html))

# ── Renglón de datos ──
CASES = [('Típico', '13:00 – 22:00', 'Tarjeta', 'Abrió en 2014', 390), ('Largo', '10:30 – 23:30', 'Tarjeta y transferencia', 'Abrió en 2014', 390),
         ('Sin año', '8:00 – 17:00', 'Solo efectivo', None, 390), ('Largo en un SE', '10:30 – 23:30', 'Tarjeta y transferencia', 'Abrió en 2014', 375)]
def fact(text, chev, color):
    return f'<span class="f" style="color:{color}">{text}{" <span class=\"i ch\">&#xf232;</span>" if chev else ""}</span>'
def facts(order, hours, pay, year, width, dark=False):
    mute = 'rgba(248,248,245,0.5)' if dark else '#8A8A85'
    h, p = fact(hours, True, mute), fact(pay, pay != 'Solo efectivo', mute)
    y = fact(year, False, mute) if year else '<span class="f"></span>'
    left, right = (h, y) if order == 'A' else (y, h)
    bg = '#1B1C20' if dark else '#FFFFFF'; ink = '#F8F8F5' if dark else '#111214'
    return (f'<div class="fr" style="width:{width}px;background:{bg}"><div class="nm2" style="color:{ink}">Fonda Doña Mary</div>'
            f'<div class="line"><div class="l">{left}</div><div class="c">{p}</div><div class="r">{right}</div></div></div>')
css2 = BASE + """.grid{display:grid;grid-template-columns:150px 390px 390px;gap:14px 24px;align-items:center}.hd{font-size:15px;font-weight:600;color:#292929}
.lbl{font-size:13px;color:#5a5a55}.fr{border-radius:18px;padding:12px 16px;box-sizing:border-box;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.nm2{font-size:21px;font-weight:800;line-height:26px}.line{display:flex;align-items:center;min-height:44px;margin-top:2px}
.l,.c,.r{display:flex;align-items:center;white-space:nowrap}.l{flex:1;justify-content:flex-start}.c{justify-content:center;padding:0 8px}.r{flex:1;justify-content:flex-end}
.f{font-size:12px;line-height:16px}.ch{font-size:12px;margin-left:2px}"""
rows = ['<div></div><div class="hd">A · Hoy: horario a la izquierda (Jev 97 %)</div><div class="hd">B · «Abrió en» a la izquierda (Jev 3 %)</div>']
for name, hours, pay, year, width in CASES:
    rows.append(f'<div class="lbl">{name} · {width}</div><div>{facts("A", hours, pay, year, width)}</div><div>{facts("B", hours, pay, year, width)}</div>')
rows.append(f'<div class="lbl">Oscuro · largo</div><div>{facts("A", "10:30 – 23:30", "Tarjeta y transferencia", "Abrió en 2014", 390, True)}</div><div>{facts("B", "10:30 – 23:30", "Tarjeta y transferencia", "Abrió en 2014", 390, True)}</div>')
html2 = f'<!doctype html><html><head><meta charset="utf-8"><style>{css2}</style></head><body data-size="{64+150+390*2+48}x{56+40+5*104}"><div class="wrap"><div class="grid">{"".join(rows)}</div></div></body></html>'
(HERE / 'datos.html').write_text(html2)
print('ok')
