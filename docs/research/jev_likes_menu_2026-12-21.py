#!/usr/bin/env python3
"""Jev, 21 dic 2026: ¿cuántos «me gusta» van en el menú de la ficha? Parco vio «$95 118 ♥» con el
negocio de ejemplo lleno de «me gusta» y no le gustó el número junto al precio. Cuatro maneras, cada
una con lo que cuesta. Comensales (leer y escoger) y negocios (lo que ven sus clientes).
Uso: source ~/.zshrc && cd docs/research && python3 jev_likes_menu_2026-12-21.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente "
                "cercana lo ve en un mapa. En el menú de cada lugar, la gente puede darle «me gusta» a un platillo."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas. En el "
                 "menú de cada lugar puedes darle «me gusta» a un platillo."),
}

MANERAS = {
    "numero_junto_precio": ("A la derecha de cada platillo va el precio y después cuántos «me gusta» tiene, con un corazón "
                            "que se toca: «Chilaquiles rojos con pollo  $95  118 ♥». Precios y números van en columna, pero "
                            "en cada renglón hay dos números juntos."),
    "solo_corazon": ("A la derecha de cada platillo va el precio y después solo un corazón para darle «me gusta», sin "
                     "número: «Chilaquiles rojos con pollo  $95  ♡». No sabes cuántos «me gusta» tiene cada platillo."),
    "numero_abajo": ("A la derecha va el precio y el corazón para darle «me gusta», sin número; cuántos tiene va abajo, en "
                     "gris, después de la descripción: «Con aguacate, crema y queso · 118 me gusta». Es un poco más de texto "
                     "en cada platillo."),
    "mas_gustados": ("A la derecha va el precio y el corazón para darle «me gusta», sin número. Solo los dos o tres "
                     "platillos que más gustan llevan abajo una marca chica: «Lo que más gusta». De los demás no sabes "
                     "cuántos «me gusta» tienen."),
}

DONDE = {
    "menu": "En el menú de mi ficha, junto a cada platillo, donde también lo ven mis clientes.",
    "resumen": "En mi resumen del día y en mi actividad, donde solo lo veo yo.",
    "ambos": "En los dos lugares.",
}

estudio = {
    "nombre": "likes-menu",
    "app": APP,
    "preguntas": [
        {"id": "leer", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Estás viendo el menú de una fonda en la app para decidir si vas a comer ahí. ¿Con cuál de las `opciones` lees más rápido qué hay y cuánto cuesta?"},
        {"id": "escoger", "grupos": ["comensal"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Ya decidiste ir. ¿Con cuál de las `opciones` te es más fácil escoger qué pedir?"},
        {"id": "ficha", "grupos": ["negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Así se vería el menú de tu negocio para tus clientes. ¿Cuál de las `opciones` prefieres que vean?"},
        {"id": "donde", "grupos": ["negocio"], "tipo": "elegir", "opciones": DONDE,
         "texto": "¿Dónde te sirve más ver cuántos «me gusta» tiene cada uno de tus platillos?"},
        {"id": "claro_118", "grupos": ["comensal", "negocio"], "tipo": "escala",
         "texto": "En el menú ves «Chilaquiles rojos con pollo  $95  118 ♥». ¿Qué tan claro te queda, sin que nadie te lo explique, que 118 es cuántas personas le dieron «me gusta» y no otro precio?"},
        {"id": "importa", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto te importa saber cuántas personas le dieron «me gusta» a cada platillo antes de ir?"},
        {"id": "molesta", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si tus clientes ven que un platillo tuyo tiene 3 «me gusta» y otro 412, ¿qué tanto te molestaría?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-likes-menu-2026-12-21.json"))
