#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): seis maneras de usar el brillo de atrás en la ficha, en oscuro (2026-12-30).
Segunda vuelta: Parco pidió comparar «siempre», «solo al llegar abajo» y cómo lo usan estudios de diseño de punta.
    source ~/.zshrc && python3 docs/research/jev_brillo_variantes_2026-12-30.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte

APP = ("Una app mexicana para ver qué sirven hoy las fondas, taquerías y cafés de tu colonia. La ficha de cada lugar "
       "tiene, de arriba abajo: su foto, el menú de hoy con platillos y precios, una gráfica de qué tan lleno está en vivo, "
       "y las reseñas. En modo oscuro el fondo es casi negro y las cajas son un poco transparentes. Se prueba un brillo "
       "naranja suave, sin orillas, que se ve a través de las cajas.")

OPS = {
    "siempre": "Fijo en la orilla de abajo de la pantalla desde que abres la ficha: se ve detrás del menú, la gráfica y las reseñas mientras bajas.",
    "despues": "Aparece solo cuando ya pasaste el menú, al llegar a la gráfica en vivo y a las reseñas. Mientras lees el menú, el fondo es negro liso.",
    "final": "Aparece solo al llegar hasta el final de la ficha, en las últimas reseñas. Todo lo demás, negro liso.",
    "detras_accion": "Sin brillo de fondo. Solo un brillo chico pegado detrás del botón principal (Seguir), como si el botón alumbrara lo de alrededor.",
    "al_tocar": "Sin brillo de fondo. Los botones se iluminan por dentro un instante cuando los tocas y se apagan al soltar.",
    "nunca": "Sin ningún brillo: fondo negro liso todo el tiempo.",
}

estudio = {
    "nombre": "brillo-variantes",
    "app": APP,
    "preguntas": [
        {"id": "leer", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPS,
         "texto": "Son la 1:30 y estás decidiendo dónde comer con la ficha abierta. ¿Con cuál de las `opciones` lees el menú más cómodo?"},
        {"id": "gusto", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPS,
         "texto": "Pensando solo en cómo se ve la app, ¿cuál de las `opciones` te gusta más?"},
        {"id": "calidad", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPS,
         "texto": "¿Con cuál de las `opciones` la app se siente más cuidada y de buena calidad?"},
        {"id": "negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "Así se ve tu ficha para tus clientes. ¿Con cuál de las `opciones` se lee mejor tu menú del día?"},
        {"id": "negocio_gusto", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "¿Con cuál de las `opciones` te gusta más cómo se ve tu negocio en la app?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).with_name("jev-brillo-variantes-2026-12-30.json")))
