#!/usr/bin/env python3
"""Jev, 24 dic 2026: dónde va «sus lugares en el mapa» en el perfil de alguien (segunda vuelta; el botón gris con el
mapa doblado repetía la pestaña «Mapa»). Still: docs/design/boton-mapa-perfil-2-2026-12-24.png.
Uso: source ~/.zshrc && cd docs/research && python3 jev_lugares_perfil_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y bares cercanos: abajo tiene tres "
       "pestañas, «Mapa», «Patios» y «Perfil». Las personas tienen un perfil como el de Instagram: su foto, sus números "
       "(reseñas, seguidores, seguidos), su descripción, el botón naranja «Seguir» y sus reseñas, fotos y listas de lugares.")
DONDE = {
    "a": "Bajo la descripción de la persona, un renglón con un pin: «Sus 26 lugares en el mapa ›». Debajo, el botón naranja «Seguir» y luego sus reseñas.",
    "b": "Bajo el botón naranja «Seguir», un mapa chico con los dibujos de sus lugares y, debajo, «Sus 26 lugares en el mapa ›». Luego sus reseñas.",
    "c": "En la pestaña «Listas» de su perfil (el perfil abre en «Reseñas»), la primera fila es «Todos sus lugares · 26 lugares en el mapa», con un mapita chiquito, antes de sus listas.",
    "d": "Junto a sus números (24 reseñas · 312 seguidores · 180 seguidos) aparece un cuarto número, «26 lugares», que se toca.",
}
estudio = {"nombre": "lugares_perfil", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "claro", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": DONDE,
     "texto": "Hay algo en el perfil de una persona que abre el mapa de la app solo con los lugares que ella reseñó o puso en sus listas. ¿Con cuál de las `opciones` entiendes mejor, sin tocarlo, que abre SUS lugares y no el mapa de siempre?"},
    {"id": "jerarquia", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": DONDE,
     "texto": "¿Con cuál de las `opciones` el perfil se lee más fácil y lo principal (seguir a la persona y ver sus reseñas) sigue siendo lo principal?"},
    {"id": "usar", "grupos": ["comensal"], "tipo": "elegir", "opciones": DONDE,
     "texto": "Abres el perfil de alguien a quien le crees en comida. ¿Con cuál de las `opciones` es más probable que de verdad abras sus lugares en el mapa para decidir a dónde ir?"},
    {"id": "donde_vive", "grupos": ["comensal"], "tipo": "escala",
     "texto": "Si en el perfil de alguien ves un mapa chico con dibujos de lugares, ¿qué tanto pensarías que enseña dónde vive o por dónde anda esa persona? (0 nada, 4 mucho)"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-lugares-perfil-2026-12-24.json"))
