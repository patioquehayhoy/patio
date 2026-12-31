#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): ¿el brillo de atrás va siempre, con una opción para apagarlo o sin brillo? (2026-12-30).
    source ~/.zshrc && python3 docs/research/jev_brillo_opcion_2026-12-30.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte

APP = ("Una app mexicana para ver qué sirven hoy las fondas, taquerías y cafés de tu colonia. En modo oscuro tiene un "
       "brillo naranja suave que sale de la orilla de abajo de la pantalla y se ve a través de las cajas, que son un poco "
       "transparentes. En la ficha de un lugar, el menú va sobre negro liso y el brillo aparece al llegar a la gráfica y "
       "las reseñas.")

OPS = {
    "siempre": "El brillo va siempre en modo oscuro, sin opción para quitarlo.",
    "opcion_on": "El brillo va en modo oscuro y en Ajustes › Apariencia hay un interruptor «Brillo» para apagarlo. Viene prendido.",
    "opcion_off": "En Ajustes › Apariencia hay un interruptor «Brillo» para prenderlo. Viene apagado: la app abre en negro liso.",
    "nunca": "Sin brillo: el modo oscuro es negro liso, sin opción.",
}

estudio = {
    "nombre": "brillo-opcion",
    "app": APP,
    "preguntas": [
        {"id": "prefiere", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "Usas la app en modo oscuro. ¿Cuál de las `opciones` prefieres?"},
        {"id": "calidad", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "¿Con cuál de las `opciones` la app se siente más cuidada y de buena calidad?"},
        {"id": "apagaria", "grupos": ["comensal", "negocio"], "tipo": "escala",
         "texto": "Si hubiera un interruptor «Brillo» en Ajustes, ¿qué tan probable es que lo apagues?"},
        {"id": "estorba_opcion", "grupos": ["comensal", "negocio"], "tipo": "escala",
         "texto": "¿Qué tanto te estorba encontrar una opción más en Ajustes que no necesitas?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).with_name("jev-brillo-opcion-2026-12-30.json")))
