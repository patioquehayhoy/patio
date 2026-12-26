#!/usr/bin/env python3
"""25 dic 2026, segunda versión (salida2): Parco pidió opciones que no sean patiohoy (patiosaaaabes, patio.quehay,
patiopatio, patiove, enpatio, patio_mx…) y «nuestro lenguaje tampoco es como de barrio». Jev, cuarta vuelta:
docs/research/jev-marca-salida-2-2026-12-25.json. Cada opción tiene su usuario de redes y su dominio.
Primera versión: cómo salimos con nombre. Parco: «así como viste las salidas, muéstrame cómo salimos ya con nombres, y
correo también, migración». Tres opciones del añadido único (como «ganas de vicio» de Vicio), cada una en los frentes
de salida: perfil de Instagram, la tienda, el enlace de WhatsApp, el pie del cartel con QR y el correo.
Tagline con 4 «a» («Saaaabes.»), la propuesta de Parco. Marca en Monument Condensed (le gustó, 25 dic).
Jev: docs/research/jev-marca-salida-2026-12-25.json. Uso: python3 salida.py"""
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
F = ROOT / 'design-source/fuentes-prueba'
IMG = ROOT / 'assets/images'
HERO = ROOT / 'artifacts/img/listas/lugar-2.jpg'
ACC = '#F2612F'
TAG = 'Saaaabes.'
R = json.loads((ROOT / 'docs/research/jev-marca-salida-2-2026-12-25.json').read_text())['resumen']
pct = lambda g, q, k: round(R[g]['elegir'][q][k][0] * 100)

OPTS = [('patiohoy', 'patiohoy', 'patiohoy', 'A · patiohoy en todo', 'La referencia: la más práctica y la de menos personalidad.'),
        ('patiosaaaabes', 'patiosaaaabes', 'patiosaaaabes', 'B · patiosaaaabes en todo', 'El nombre y la firma juntos: la de más personalidad.'),
        ('patiosaaaabes', 'patiohoy', 'mixta', 'C · Mixta', 'Redes con personalidad; enlaces y correo con confianza.'),
        ('patiomx', 'patiomx', 'patiomx', 'D · patiomx en todo', 'Neutra, como las marcas que agregan su país.')]


def jev(k, dom=None):
    dom = dom or k
    rows = [('Personalidad', 'fuerza', k), ('Se sabe que es Patio', 'nombre', k), ('Se recuerda', 'recordar', k),
            ('Tono: ni formal ni de la calle', 'tono', k), ('Confianza del enlace', 'confiar', dom)]
    out = ''.join(f'<tr><td>{a}</td><td>{pct("COMENSAL", q, o)} %</td><td>{pct("NEGOCIO", q, o)} %</td></tr>' for a, q, o in rows)
    out += f'<tr><td>Se dicta (negocios)</td><td></td><td>{pct("NEGOCIO", "dictar", dom)} %</td></tr>'
    note = f'<div class="jn">Redes: Jev de @{k}; enlace y dictado: Jev de {dom}.com</div>' if dom != k else ''
    return f'<table class="jv"><tr><th>Jev</th><th>comensales</th><th>negocios</th></tr>{out}</table>{note}'


def col(k, d, key, title, sub):
    ig = (f'<div class="card"><div class="lab">instagram y tiktok</div><div class="ig"><div class="av"><img src="file://{IMG}/p-icon.png"></div>'
          f'<div><div class="h">@{k}</div><div class="nm">Patio</div></div></div>'
          f'<div class="bio">Dónde comer hoy, cerca de ti. {TAG}</div>'
          f'<div class="link">{d}.com</div></div>')
    store = (f'<div class="card"><div class="lab">app store y google play</div><div class="st"><img src="file://{IMG}/p-icon.png" class="ic">'
             f'<div><div class="sn">Patio</div><div class="ss">Dónde comer hoy, cerca de ti</div></div><div class="get">Obtener</div></div></div>')
    wa = (f'<div class="card"><div class="lab">el enlace por whatsapp</div><div class="wa"><div class="wimg" style="background-image:url(\'file://{HERO}\')">'
          f'<span class="wp">Patio</span></div><div class="wt"><b>Cocina Doña Mary</b><span>{d}.com</span></div></div>'
          f'<div class="wl">https://{d}.com/l/cocina-dona-mary</div></div>')
    cartel = (f'<div class="card k"><div class="lab" style="color:rgba(255,255,255,.6)">el pie del cartel con qr</div>'
              f'<div class="cz"><div class="qr"></div><div><div class="b" style="font-size:30px;line-height:32px;color:#fff">Patio</div>'
              f'<div class="b" style="font-size:22px;line-height:26px;color:{ACC}">{TAG}</div>'
              f'<div style="font-size:15px;color:#fff;margin-top:6px">@{k}</div></div></div></div>')
    mail = (f'<div class="card"><div class="lab">correo</div><div class="ml"><b>hola@{d}.com</b> · lo que manda la app (códigos, avisos)</div>'
            f'<div class="ml"><b>ayuda@{d}.com</b> · Soporte y Plan</div><div class="ml"><b>quehayhoy.patio@gmail.com</b> · se queda para administrar '
            f'y reenvía lo que llegue</div></div>')
    return (f'<div class="col"><div class="oh">{title}</div><div class="os">{sub}</div>{ig}{store}{wa}{cartel}{mail}'
            f'<div class="card">{jev(k, d)}</div></div>')


faces = (f"@font-face{{font-family:MC;src:url('file://{F}/PPMonumentCondensed-Black.otf')}}"
         f"@font-face{{font-family:NM;src:url('file://{F}/PPNeueMontreal-Regular.otf');font-weight:400}}"
         f"@font-face{{font-family:NM;src:url('file://{F}/PPNeueMontreal-Semibold.otf');font-weight:600 900}}")
css = faces + f"""
body{{margin:0;background:#ecebe6;font-family:NM;color:#111214}}.w{{padding:32px}}.t{{font-size:26px;font-weight:600}}.s{{font-size:15px;color:#5a5a55;margin:6px 0 22px;max-width:1100px}}
.cols{{display:flex;gap:18px}}.col{{width:330px}}.jn{{font-size:12px;color:#8a8a85;margin-top:6px}}.oh{{font-size:21px;font-weight:700}}.os{{font-size:14px;color:#5a5a55;margin:2px 0 12px;min-height:40px}}
.card{{background:#fff;border-radius:18px;padding:14px 16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);margin-bottom:12px}}.card.k{{background:#111214}}
.lab{{font-size:13px;font-weight:700;color:#8a8a85;margin-bottom:8px}}.b{{font-family:MC}}
.ig{{display:flex;gap:12px;align-items:center}}.av{{width:64px;height:64px;border-radius:32px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.1)}}.av img{{width:100%}}
.h{{font-size:17px;font-weight:700}}.nm{{font-size:15px;color:#4a4a47}}.bio{{font-size:15px;line-height:20px;margin-top:10px}}.link{{font-size:15px;color:#2d5bd7;margin-top:4px}}
.st{{display:flex;gap:12px;align-items:center}}.ic{{width:56px;height:56px;border-radius:13px}}.sn{{font-size:17px;font-weight:700}}.ss{{font-size:13px;color:#6b6b66}}
.st>div:nth-child(2){{flex:1}}.get{{background:#ececed;color:#0a64e0;font-weight:700;font-size:15px;border-radius:15px;padding:5px 16px}}
.wa{{border-radius:12px;overflow:hidden;background:#dcf8c6}}.wimg{{height:120px;background-size:cover;background-position:center;position:relative}}
.wp{{position:absolute;left:10px;top:8px;font-family:MC;color:#fff;font-size:20px;text-shadow:0 1px 6px rgba(0,0,0,.4)}}
.wt{{padding:8px 10px;display:flex;flex-direction:column;font-size:14px}}.wt span{{color:#6b6b66;font-size:13px}}.wl{{font-size:13px;color:#2d5bd7;margin-top:6px;word-break:break-all}}
.cz{{display:flex;gap:14px;align-items:center}}.qr{{width:84px;height:84px;border-radius:8px;background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/14px 14px;flex:none}}
.ml{{font-size:14px;line-height:20px;margin-bottom:4px}}.jv{{width:100%;font-size:14px;border-collapse:collapse}}.jv th{{text-align:left;color:#8a8a85;font-size:13px}}
.jv th:not(:first-child),.jv td:not(:first-child){{text-align:right}}.jv td{{padding:3px 0}}
.mig{{margin-top:8px;background:#fff;border-radius:18px;padding:18px 20px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);max-width:1240px}}
.mig h3{{margin:0 0 8px;font-size:19px}}.mig ol{{margin:0;padding-left:20px;font-size:15px;line-height:23px;columns:2;column-gap:36px}}.mig li{{break-inside:avoid;margin-bottom:6px}}
"""
mig = """<div class="mig"><h3>Las que se descartan y por qué</h3><ol>
<li><b>patio.quehay y quehaypatio:</b> Jev 2–4 % en todo; «QUE HAY» y «QUE.HAY» ya están registradas en el IMPI y en Colima está «¿Qué hay hoy?».</li>
<li><b>patiopatio:</b> patiopatio.com está ocupado desde 2009; Jev 2–11 %.</li>
<li><b>enpatio:</b> enpatio.com está ocupado desde 2024; Jev 1–14 %.</li>
<li><b>patiove:</b> patiove.com lo registró alguien el 16 dic 2026; Jev 1–2 %, y al dictarlo se confunde con «be».</li>
<li><b>lovienpatio:</b> Jev 1–11 %; largo para el cartel.</li>
<li><b>patioya:</b> queda en medio (8–16 %) sin ganar nada.</li>
<li><b>patio_mx:</b> el guion bajo no existe en una dirección web y nadie lo dicta; si va, sin guion: patiomx (D).</li></ol></div>"""
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="w">'
        f'<div class="t">Cómo salimos, segunda vuelta: opciones que no son patiohoy</div>'
        f'<div class="s">El nombre es Patio en todas partes. Jev (36 comensales y 24 negocios) comparó diez: estas son las cuatro que valen. '
        f'En el cartel va el @ y el QR, que se escanea: la dirección se ve en los enlaces y el correo.</div>'
        f'<div class="cols">{"".join(col(*o) for o in OPTS)}</div>{mig}</div></body></html>')
out = HERE / 'salida2.html'
out.write_text(html)
png = HERE.parent / 'salida-nombres-2-2026-12-25.png'
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
                '--allow-file-access-from-files', '--force-device-scale-factor=2', f'--screenshot={png}', '--window-size=1460,1610', f'file://{out}'],
               check=True, capture_output=True)
print(png)
