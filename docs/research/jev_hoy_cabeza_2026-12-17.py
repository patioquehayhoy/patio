#!/usr/bin/env python3
"""Jev, 17 dic 2026: la cabeza del post de un lugar que sigues en «Hoy» (solo el nombre o con colonia y distancia).
Uso: source ~/.zshrc && cd docs/research && python3 jev_hoy_cabeza_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve en un mapa y en una pestaña «Hoy» como Instagram, con fotos de lo de hoy de lo que sigue."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas; "
                 "tiene un mapa y una pestaña «Hoy» como Instagram, con fotos de lo de hoy de los lugares y personas que sigues."),
}

CABEZA = {
    "solo_nombre": "Arriba de la foto, el logo y solo el nombre del lugar («Fondita Doña Rosa»), como Instagram. Dónde está lo ves al tocarlo o en el mapa.",
    "colonia_distancia": "Arriba de la foto, el logo, el nombre del lugar y abajo, más chico, su colonia y qué tan lejos está («Narvarte · 1.2 km»).",
    "solo_distancia": "Arriba de la foto, el logo, el nombre del lugar y abajo, más chico, solo qué tan lejos está («1.2 km»).",
}

estudio = {
    "nombre": "hoy-cabeza",
    "app": APP,
    "preguntas": [
        {"id": "decido_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": CABEZA,
         "texto": "Es la 1 de la tarde y en «Hoy» ves la foto del menú de un lugar que ya sigues. ¿Con cuál de las `opciones` decides más rápido si vas?"},
        {"id": "limpio_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": CABEZA,
         "texto": "Vas pasando muchas fotos en «Hoy». ¿Con cuál de las `opciones` se siente menos cargado?"},
        {"id": "conviene_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": CABEZA,
         "texto": "Tu menú de hoy sale en «Hoy» a quienes te siguen. ¿Con cuál de las `opciones` te conviene más para que vengan?"},
        {"id": "falta_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Si arriba de la foto de un lugar que ya sigues solo dice su nombre, ¿qué tanto extrañarías ver qué tan lejos está?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hoy-cabeza-2026-12-17.json"))
