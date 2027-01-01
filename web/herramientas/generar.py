#!/usr/bin/env python3
"""Genera las páginas de patiosabe.com. Los textos legales salen completos de docs/legal.

Uso, desde cualquier carpeta: python3 web/herramientas/generar.py
"""
import html
import re
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent
LEGAL = WEB.parent / 'docs' / 'legal'
SITIO = 'https://patiosabe.com'
NBSP = '\u00a0'
RUTAS_MD = {'AVISO_DE_PRIVACIDAD.md': '/privacidad', 'TERMINOS_Y_CONDICIONES.md': '/terminos',
            'ELIMINAR_CUENTA.md': '/eliminar-cuenta'}


def sin_viuda(texto):
    """Une las dos últimas palabras de un bloque, sin tocar lo que va dentro de etiquetas."""
    partes = re.split(r'(<[^>]+>)', texto)
    for i in range(len(partes) - 1, -1, -1):
        if partes[i].startswith('<'):
            continue
        en = partes[i].rstrip().rfind(' ')
        if en >= 0:
            partes[i] = partes[i][:en] + NBSP + partes[i][en + 1:]
            break
    return ''.join(partes)


def en_linea(texto):
    texto = html.escape(texto.replace('quehayhoy.mx', 'patiosabe.com'), quote=False)
    texto = re.sub(r'\[([^\]]+)\]\(([^)]+)\)',
                   lambda m: f'<a href="{RUTAS_MD.get(m[2], m[2])}">{m[1]}</a>', texto)
    texto = re.sub(r'`([^`]+)`', r'\1', texto)
    texto = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', texto)
    return re.sub(r'([\w.+-]+@patiosabe\.com)', r'<a href="mailto:\1">\1</a>', texto)


def md_a_html(md):
    lineas = md.split('\n')
    # La cita inicial es la nota interna del borrador: no se publica.
    lineas = [l for l in lineas if not l.startswith('>')]
    salida, i = [], 0
    item = re.compile(r'^(- |\d+\. )')
    while i < len(lineas):
        linea = lineas[i]
        if not linea.strip():
            i += 1
        elif linea.startswith('#'):
            nivel = len(linea) - len(linea.lstrip('#'))
            salida.append(f'<h{nivel}>{sin_viuda(en_linea(linea[nivel:].strip()))}</h{nivel}>')
            i += 1
        elif linea.startswith('|'):
            filas = []
            while i < len(lineas) and lineas[i].startswith('|'):
                celdas = [c.strip() for c in lineas[i].strip('|').split('|')]
                if not all(set(c) <= set('-: ') for c in celdas):
                    filas.append(celdas)
                i += 1
            cabeza = ''.join(f'<th scope="col">{en_linea(c)}</th>' for c in filas[0])
            cuerpo = ''.join('<tr>' + ''.join(f'<td>{sin_viuda(en_linea(c))}</td>' for c in f) + '</tr>'
                             for f in filas[1:])
            salida.append(f'<table><thead><tr>{cabeza}</tr></thead><tbody>{cuerpo}</tbody></table>')
        elif item.match(linea):
            etiqueta = 'ul' if linea.startswith('- ') else 'ol'
            items = []
            while i < len(lineas) and item.match(lineas[i]):
                texto = item.sub('', lineas[i])
                i += 1
                while i < len(lineas) and lineas[i].startswith('  '):
                    texto += ' ' + lineas[i].strip()
                    i += 1
                items.append(f'<li>{sin_viuda(en_linea(texto))}</li>')
                if i + 1 < len(lineas) and not lineas[i].strip() and item.match(lineas[i + 1]):
                    i += 1
            salida.append(f'<{etiqueta}>{"".join(items)}</{etiqueta}>')
        else:
            parrafo = []
            while i < len(lineas) and lineas[i].strip() and not item.match(lineas[i]) \
                    and lineas[i][0] not in '#|':
                parrafo.append(lineas[i].strip())
                i += 1
            salida.append(f'<p>{sin_viuda(en_linea(" ".join(parrafo)))}</p>')
    return '\n'.join(salida)


CREDITOS = f'''<span>Los lugares y precios de esta página son{NBSP}ejemplos.</span><span>Mapa: <a href="https://www.openstreetmap.org/copyright" rel="noopener">© OpenStreetMap contributors</a></span>'''
FOTOS = (f'<p class="colofon-fotos">Fotos en Unsplash: Marie Volkert, Alora Griffiths, Francis Ledger, Tim Mossholder, Tricia Timney, '
         f'Joshua Soliz, Fernando Andrade, Summer Time, Daniel Lloyd Blunk-Fernández, José Pablo Domínguez, Roman Lopez, mana5280 y{NBSP}Jarritos.</p>')


def pie(creditos='', fotos=''):
    """El colofón es el mismo en todas; la portada agrega los créditos de su mapa y de sus fotos."""
    return f'''<footer class="colofon" data-tono="oscuro">
<div class="colofon-reja">
<div><p class="colofon-lema">Descubre qué comer cerca de{NBSP}ti.</p><p class="colofon-pronto">Muy pronto en iPhone y{NBSP}Android</p></div>
<nav aria-label="Ayuda y legales"><a href="/soporte">Soporte</a><a href="/privacidad">Privacidad</a><a href="/terminos">Términos</a><a href="/eliminar-cuenta">Eliminar cuenta</a></nav>
<div class="colofon-contacto"><p>¿Tienes un{NBSP}negocio?</p><a href="mailto:hola@patiosabe.com">hola@patiosabe.com</a><a href="https://www.instagram.com/patiosabe" rel="noopener">@patiosabe</a></div>
</div>
<div class="colofon-fin"><span>Hecho en la Ciudad de{NBSP}México</span>{creditos}</div>
{fotos}
</footer>'''


COLOR_NOCHE = '<meta name="theme-color" content="#0A0B0D">'
COLOR_DOS = ('<meta name="color-scheme" content="light dark">\n<meta name="theme-color" content="#F8F8F5" media="(prefers-color-scheme: light)">\n'
             '<meta name="theme-color" content="#0A0B0D" media="(prefers-color-scheme: dark)">')

TOPE = '''<header class="tope">
<a class="tope-marca" href="/" aria-label="Patio, ir al inicio"><span class="logo"></span></a>
<nav aria-label="Secciones"><a href="/#mapa">Mapa</a><a href="/#hoy">Hoy</a><a href="/#listas">Listas</a><a href="/#negocios">Negocios</a></nav>
</header>'''


def en_temas(cuerpo):
    """Cada título de un legal queda a la izquierda de lo suyo."""
    entrada, *temas = re.split(r'(?=<h2>)', cuerpo)
    return entrada + ''.join(f'<section>{t.replace("</h2>", "</h2><div>", 1)}</div></section>' for t in temas)


def pagina(ruta, titulo, descripcion, cuerpo, clase='interior', cabeza='', arriba=TOPE, abajo=None, indexar=True):
    url = SITIO + ruta
    meta = f'<link rel="canonical" href="{url}">' if indexar else '<meta name="robots" content="noindex">'
    return f'''<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{descripcion}">
{COLOR_NOCHE if 'legales' not in clase else COLOR_DOS}
{meta}
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Patio">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{descripcion}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITIO}/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Patio. Descubre qué comer cerca de ti.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/estilos.css">
{cabeza}</head>
<body class="{clase}">
<a class="saltar" href="#contenido">Ir al contenido</a>
{arriba}
<main id="contenido">
{cuerpo}
</main>
{abajo or pie()}
</body>
</html>
'''


def escribir(destino, contenido):
    archivo = WEB / destino
    archivo.parent.mkdir(parents=True, exist_ok=True)
    archivo.write_text(contenido, encoding='utf-8')
    print(destino)


# Portada: su contenido vive en herramientas/portada.html; lo demás, en portada.css, lectura.js y portada.js.
escribir('index.html', pagina(
    '/', 'Patio. Descubre qué comer cerca de ti.', 'Descubre qué comer cerca de ti.', (WEB / 'herramientas' / 'portada.html').read_text(encoding='utf-8'),
    clase='inicio', arriba='', abajo=pie(CREDITOS, FOTOS),
    cabeza='<link rel="stylesheet" href="/portada.css">\n' + ''.join(f'<script src="/{s}.js" defer></script>\n' for s in ['calles', 'lectura', 'portada'])))

for ruta, archivo, titulo, descripcion in [
    ('/privacidad', 'AVISO_DE_PRIVACIDAD.md', 'Aviso de privacidad | Patio', 'Aviso de privacidad integral de Patio.'),
    ('/terminos', 'TERMINOS_Y_CONDICIONES.md', 'Términos y condiciones | Patio', 'Términos y condiciones de uso de Patio.'),
    ('/eliminar-cuenta', 'ELIMINAR_CUENTA.md', 'Eliminar tu cuenta | Patio', 'Cómo eliminar tu cuenta de Patio y qué se borra.'),
]:
    cuerpo = en_temas(md_a_html((LEGAL / archivo).read_text(encoding='utf-8').replace(' — Patio\n', '\n', 1)))
    assert 'quehayhoy' not in cuerpo, archivo
    escribir(f'{ruta[1:]}/index.html', pagina(ruta, titulo, descripcion, f'<article class="legal">\n{cuerpo}\n</article>', clase='interior legales'))

planta = '<img class="planta" src="/img/rec/{}.webp" alt="" width="941" height="1672">'
escribir('soporte/index.html', pagina('/soporte', 'Soporte | Patio', 'Escribe a soporte de Patio.', f'''<h1>Soporte</h1>
<p>{sin_viuda('Escríbenos desde el correo de tu cuenta.')}</p>
<p class="correo"><a href="mailto:soporte@patiosabe.com">soporte@patiosabe.com</a></p>
<p><a href="/eliminar-cuenta">Cómo eliminar tu{NBSP}cuenta</a></p>
{planta.format('b5')}''', clase='interior una soporte'))

escribir('404.html', pagina('/404', 'Página no encontrada | Patio', 'No encontramos esta página.', f'''<h1>No encontramos <br>esta{NBSP}página.</h1>
<p><a class="boton" href="/">Ir al inicio</a></p>
{planta.format('b7')}''', clase='interior una perdida', indexar=False))

urls = ''.join(f'  <url><loc>{SITIO}{r}</loc></url>\n' for r in ['/', '/privacidad', '/terminos', '/eliminar-cuenta', '/soporte'])
escribir('sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
