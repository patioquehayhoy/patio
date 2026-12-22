#!/usr/bin/env python3
"""Jev, 21 dic 2026 (segunda vuelta): Parco pide pensar de nuevo dónde va el número de «me gusta»
con cantidades chicas y enormes (7, 412, 1.3k, 12.5k, 1.2M). Tres maneras, con su costo: sin número,
el número junto al corazón (en el renglón del precio) y el número chico bajo el corazón.
Uso: source ~/.zshrc && cd docs/research && python3 jev_likes_menu_2_2026-12-21.py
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
    "sin_numero": ("A la derecha de cada platillo va el precio y un corazón para darle «me gusta», sin número. Los dos o "
                   "tres que más gustan llevan abajo una marca chica: «Lo que más gusta». De los demás no sabes cuántos tienen."),
    "junto": ("A la derecha va el precio y, en el mismo renglón, el número de «me gusta» y el corazón: «$95  412 ♡», "
              "«$1,250  12.5k ♡». Todo en columnas, pero en el renglón del precio hay dos números."),
    "debajo": ("A la derecha va el precio y el corazón; el número de «me gusta» va chico y en gris justo debajo del "
               "corazón, como en TikTok, fuera del renglón del precio: «$95 ♡» y debajo del corazón «412»; con muchos, «12.5k» o «1.2M»."),
}

estudio = {
    "nombre": "likes-menu-2",
    "app": APP,
    "preguntas": [
        {"id": "leer", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Estás viendo el menú de una fonda en la app para decidir si vas a comer ahí. ¿Con cuál de las `opciones` lees más rápido qué hay y cuánto cuesta?"},
        {"id": "escoger", "grupos": ["comensal"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Ya decidiste ir. ¿Con cuál de las `opciones` te es más fácil escoger qué pedir?"},
        {"id": "en_general", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Pensando en todo (leer el precio rápido y saber qué gusta), ¿cuál de las `opciones` prefieres en el menú?"},
        {"id": "ficha", "grupos": ["negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Así se vería el menú de tu negocio para tus clientes. ¿Cuál de las `opciones` prefieres que vean?"},
        {"id": "claro_debajo", "grupos": ["comensal", "negocio"], "tipo": "escala",
         "texto": "En el menú ves «Mole con pollo  $95 ♡» y, chico y en gris debajo del corazón, «412». ¿Qué tan claro te queda, sin que nadie te lo explique, que 412 es cuántas personas le dieron «me gusta» y no otro precio?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-likes-menu-2-2026-12-21.json"))
