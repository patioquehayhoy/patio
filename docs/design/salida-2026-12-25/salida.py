#!/usr/bin/env python3
"""25 dic 2026: cómo salimos con nombre. Parco: «así como viste las salidas, muéstrame cómo salimos ya con nombres, y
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
R = json.loads((ROOT / 'docs/research/jev-marca-salida-2026-12-25.json').read_text())['resumen']
pct = lambda g, q, k: round(R[g]['elegir'][q][k][0] * 100)

OPTS = [('patiohoy', 'A · patiohoy', 'La más práctica: se recuerda, se reconoce y se dicta.'),
        ('vamosalpatio', 'B · vamosalpatio', 'La de más personalidad para quien come: una invitación.'),
        ('patiodebarrio', 'C · patiodebarrio', 'La de más personalidad para los negocios: dice de dónde es.')]


def jev(k):
    rows = [('Se recuerda', 'recordar'), ('Se sabe que es Patio', 'nombre'), ('Da confianza', 'confiar'), ('Personalidad', 'fuerza')]
    out = ''.join(f'<tr><td>{a}</td><td>{pct("COMENSAL", q, k)} %</td><td>{pct("NEGOCIO", q, k)} %</td></tr>' for a, q in rows)
    out += f'<tr><td>Se dicta (negocios)</td><td></td><td>{pct("NEGOCIO", "dictar", k)} %</td></tr>'
    return f'<table class="jv"><tr><th>Jev</th><th>comensales</th><th>negocios</th></tr>{out}</table>'


def col(k, title, sub):
    ig = (f'<div class="card"><div class="lab">instagram y tiktok</div><div class="ig"><div class="av"><img src="file://{IMG}/p-icon.png"></div>'
          f'<div><div class="h">@{k}</div><div class="nm">Patio</div></div></div>'
          f'<div class="bio">Lo que hay hoy en las fondas, taquerías y cafés de tu colonia. {TAG}</div>'
          f'<div class="link">{k}.com</div></div>')
    store = (f'<div class="card"><div class="lab">app store y google play</div><div class="st"><img src="file://{IMG}/p-icon.png" class="ic">'
             f'<div><div class="sn">Patio</div><div class="ss">Dónde comer hoy, cerca de ti</div></div><div class="get">Obtener</div></div></div>')
    wa = (f'<div class="card"><div class="lab">el enlace por whatsapp</div><div class="wa"><div class="wimg" style="background-image:url(\'file://{HERO}\')">'
          f'<span class="wp">Patio</span></div><div class="wt"><b>Cocina Doña Mary</b><span>{k}.com</span></div></div>'
          f'<div class="wl">https://{k}.com/l/cocina-dona-mary</div></div>')
    cartel = (f'<div class="card k"><div class="lab" style="color:rgba(255,255,255,.6)">el pie del cartel con qr</div>'
              f'<div class="cz"><div class="qr"></div><div><div class="b" style="font-size:30px;line-height:32px;color:#fff">Patio</div>'
              f'<div class="b" style="font-size:22px;line-height:26px;color:{ACC}">{TAG}</div>'
              f'<div style="font-size:15px;color:#fff;margin-top:6px">{k}.com</div></div></div></div>')
    mail = (f'<div class="card"><div class="lab">correo</div><div class="ml"><b>hola@{k}.com</b> · lo que manda la app (códigos, avisos)</div>'
            f'<div class="ml"><b>ayuda@{k}.com</b> · Soporte y Plan</div><div class="ml"><b>quehayhoy.patio@gmail.com</b> · se queda para administrar '
            f'y reenvía lo que llegue</div></div>')
    return (f'<div class="col"><div class="oh">{title}</div><div class="os">{sub}</div>{ig}{store}{wa}{cartel}{mail}'
            f'<div class="card">{jev(k)}</div></div>')


faces = (f"@font-face{{font-family:MC;src:url('file://{F}/PPMonumentCondensed-Black.otf')}}"
         f"@font-face{{font-family:NM;src:url('file://{F}/PPNeueMontreal-Regular.otf');font-weight:400}}"
         f"@font-face{{font-family:NM;src:url('file://{F}/PPNeueMontreal-Semibold.otf');font-weight:600 900}}")
css = faces + f"""
body{{margin:0;background:#ecebe6;font-family:NM;color:#111214}}.w{{padding:32px}}.t{{font-size:26px;font-weight:600}}.s{{font-size:15px;color:#5a5a55;margin:6px 0 22px;max-width:1100px}}
.cols{{display:flex;gap:20px}}.col{{width:400px}}.oh{{font-size:21px;font-weight:700}}.os{{font-size:14px;color:#5a5a55;margin:2px 0 12px;min-height:20px}}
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
mig = """<div class="mig"><h3>La migración, en orden (igual para A, B o C)</h3><ol>
<li><b>Tú:</b> revisar en tu teléfono que el @ esté libre en Instagram y TikTok y apartarlo en TikTok, X y LinkedIn.</li>
<li><b>Tú:</b> comprar el .com y el .mx del mismo nombre (el .mx manda al .com).</li>
<li><b>Tú:</b> renombrar el Instagram de @quehayhoy.patio al nuevo: conserva seguidores y publicaciones.</li>
<li><b>Tú:</b> el abogado registra en el IMPI «Patio», el añadido y «Saaaabes.» (clases 9, 35, 42 y 43).</li>
<li><b>Yo:</b> correos hola@ y ayuda@ en el dominio; el Gmail se queda para administrar y reenvía. Cambio el remitente de los códigos (hoy «hola@quehayhoy.mx», que no existe) y la Ayuda de los correos.</li>
<li><b>Yo:</b> Soporte y Plan escriben a ayuda@; la cuenta de revisión de Apple sigue en el Gmail.</li>
<li><b>Yo:</b> la página web del lugar y la lista con su vista previa, y los enlaces universales: hoy lo que se comparte es patio:// y no abre sin la app.</li>
<li><b>Yo:</b> el tagline a 4 «a» en la app, el sistema, las piezas de redes y la regla del CLAUDE.md, y «¿Qué hay hoy?» fuera de la marca.</li>
<li><b>Yo:</b> reservar el nuevo @ para que nadie lo use como usuario en la app (hoy se reservan patio y quehayhoy).</li>
<li><b>Juntos:</b> la ficha de la tienda (nombre, subtítulo, enlace de soporte y privacidad) con el dominio nuevo.</li></ol></div>"""
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="w">'
        f'<div class="t">Cómo salimos: nombre, dirección, redes y correo</div>'
        f'<div class="s">El nombre es Patio en todas partes; lo que cambia es el añadido único de la dirección y las redes, como «ganas de vicio». '
        f'Tagline con 4 «a», como propusiste (Jev: con 4 y con 3 se escribe bien de memoria igual, 44–46 %; con 7, 11–12 %).</div>'
        f'<div class="cols">{"".join(col(*o) for o in OPTS)}</div>{mig}</div></body></html>')
out = HERE / 'salida.html'
out.write_text(html)
png = HERE.parent / 'salida-nombres-2026-12-25.png'
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
                '--allow-file-access-from-files', '--force-device-scale-factor=2', f'--screenshot={png}', '--window-size=1324,1720', f'file://{out}'],
               check=True, capture_output=True)
print(png)
