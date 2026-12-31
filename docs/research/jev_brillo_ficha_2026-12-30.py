#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): el brillo de atrás en la ficha, en oscuro (2026-12-30).
    source ~/.zshrc && python3 docs/research/jev_brillo_ficha_2026-12-30.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte

APP = ("Una app mexicana para ver qué sirven hoy las fondas, taquerías y cafés de tu colonia. La ficha de cada lugar "
       "tiene, de arriba abajo: su foto, el menú de hoy con platillos y precios, una gráfica de qué tan lleno está en vivo, "
       "y las reseñas. En modo oscuro el fondo es casi negro y las cajas son un poco transparentes. Se está probando un "
       "brillo naranja suave que sale desde la orilla de abajo de la pantalla y se ve a través de las cajas.")

OPS = {
    "siempre": "El brillo está desde que abres la ficha, abajo de la pantalla, y se ve detrás del menú mientras lees platillos y precios.",
    "despues": "El brillo aparece solo cuando bajas y ya pasaste el menú, al llegar a la gráfica en vivo y a las reseñas. Mientras lees el menú, el fondo es negro liso.",
    "nunca": "Sin brillo en la ficha: el fondo es negro liso todo el tiempo, también en la gráfica y las reseñas.",
    "destello": "Sin brillo de fondo. Solo la gráfica en vivo se ilumina un instante la primera vez que llega a la pantalla y luego queda lisa.",
}

estudio = {
    "nombre": "brillo-ficha",
    "app": APP,
    "preguntas": [
        {"id": "leer", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPS,
         "texto": "Son la 1:30 y estás decidiendo dónde comer con la ficha abierta. ¿Con cuál de las `opciones` lees el menú más cómodo?"},
        {"id": "gusto", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPS,
         "texto": "Pensando solo en cómo se ve la app, ¿cuál de las `opciones` te gusta más?"},
        {"id": "negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "Así se ve tu ficha para tus clientes. ¿Con cuál de las `opciones` se lee mejor tu menú del día?"},
        {"id": "estorba", "grupos": ["comensal", "negocio"], "tipo": "escala",
         "texto": "Si el brillo naranja se ve detrás del menú mientras lees platillos y precios, ¿qué tanto te estorba?"},
        {"id": "vivo", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Si el brillo aparece justo al llegar a la gráfica de qué tan lleno está en vivo, ¿qué tanto te ayuda a notarla?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).with_name("jev-brillo-ficha-2026-12-30.json")))
