"""Las pantallas sueltas para el libro del sistema (artifacts/patio-sistema.html, partes 7 y 8): cada teléfono de compartir.py
y de planes_casos.py, sin marco, a 393 × 852 y al doble, en JPEG. El libro los pone en su marco (.phone .screen), así que las
pantallas son las mismas de las imágenes que vio Parco. Uso: python3 libro_pantallas.py"""
import subprocess
import tempfile
from pathlib import Path

import planes_tarjetas as pt
import planes_alcance as pa
import planes_mezcla as pm
import planes_casos as pc
import compartir as c

OUT = pt.ROOT / 'artifacts/img'
TMP = Path(tempfile.mkdtemp(prefix='patio-libro-'))
ALONE = 'body{margin:0!important;padding:0!important;width:393px!important;background:#000!important}.ph{border-radius:0!important}'


def shot(html_body, css, out):
    page = TMP / f'{out.stem}.html'
    page.write_text(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}{ALONE}</style></head><body>{html_body}</body></html>',
                    encoding='utf-8')
    png = TMP / f'{out.stem}.png'
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=5000', '--window-size=393,852', f'--screenshot={png}', f'file://{page}'], capture_output=True)
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '86', str(png), '--out', str(out)], capture_output=True)
    png.unlink(missing_ok=True)
    page.unlink(missing_ok=True)
    print(out.relative_to(pt.ROOT))


def main():
    css_c = pt.CSS + pa.CSS + pm.CSS + pc.CSS + c.CSS
    for key, html in c.screens().items():
        shot(html, css_c, OUT / 'compartir' / f'{key}.jpg')
    css_p = pt.CSS + pa.CSS + pm.CSS + pc.CSS
    planes = {'mensual': pc.abierto(False), 'anual': pc.abierto(True, near='12,480'), 'gratis': pc.gratis(),
              'ganalo': pc.ganalo(), 'ganado': pc.ganado()}
    for key, html in planes.items():
        shot(html, css_p, OUT / 'planes' / f'{key}.jpg')


if __name__ == '__main__':
    main()
