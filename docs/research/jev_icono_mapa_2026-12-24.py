#!/usr/bin/env python3
"""Jev, 24 dic 2026: el botón del perfil que lleva sus lugares al Mapa (still docs/design/boton-mapa-perfil-2026-12-24.png).
Uso: source ~/.zshrc && cd docs/research && python3 jev_icono_mapa_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y bares cercanos: un mapa con los "
       "lugares, la ficha de cada lugar con su menú del día y perfiles de personas con sus reseñas y listas.")
BOTON = {
    "a": "Junto al botón naranja «Seguir», un botón cuadrado gris con el dibujo de un mapa doblado.",
    "b": "Junto al botón naranja «Seguir», un botón cuadrado gris con el dibujo de un pin de ubicación.",
    "c": "Junto al botón naranja «Seguir», un botón gris con el dibujo de un mapa doblado y la palabra «Mapa».",
    "d": "Junto al botón naranja «Seguir», un botón gris con la palabra «Ver en el mapa», sin dibujo.",
}
estudio = {"nombre": "icono_mapa", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "boton", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": BOTON,
     "texto": "En el perfil de una persona hay un botón que abre el mapa de la app con todos los lugares que ella reseñó o puso en sus listas. ¿Con cuál de las `opciones` entiendes mejor, sin tocarlo, qué hace?"},
    {"id": "estorba", "grupos": ["comensal"], "tipo": "escala",
     "texto": "¿Qué tanto te estorba ver junto a «Seguir» un segundo botón en el perfil de alguien? (0 nada, 4 mucho)"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-icono-mapa-2026-12-24.json"))
