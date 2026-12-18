#!/usr/bin/env python3
"""Jev, 17 dic 2026: cómo se ve «Seguir» arriba de un post de «Hoy» (lugar que no sigues).
Uso: source ~/.zshrc && cd docs/research && python3 jev_hoy_seguir_boton_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día; la gente lo ve "
                "en un mapa y en una pestaña «Hoy» como Instagram, con fotos de lo de hoy."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas; "
                 "tiene un mapa y una pestaña «Hoy» como Instagram, con fotos de lo de hoy."),
}

BOTON = {
    "naranja": "Arriba de la foto, junto al nombre del lugar, un botón naranja relleno que dice «Seguir». Si el nombre es largo, el nombre baja a dos renglones.",
    "trazo_naranja": "Arriba de la foto, junto al nombre, un botón transparente con solo el contorno naranja y «Seguir» en naranja. Si el nombre es largo, baja a dos renglones.",
    "trazo_blanco": "Arriba de la foto, junto al nombre, un botón transparente con un contorno blanco tenue y «Seguir» en blanco, como en los Reels. Si el nombre es largo, baja a dos renglones.",
    "gris": "Arriba de la foto, junto al nombre, un botón gris que dice «Seguir», como las sugerencias de Instagram. Si el nombre es largo, baja a dos renglones.",
    "palabra": "Arriba de la foto, junto al nombre, solo la palabra «Seguir» en naranja, sin caja. El nombre del lugar siempre cabe en un renglón.",
}

estudio = {
    "nombre": "hoy-seguir-boton",
    "app": APP,
    "preguntas": [
        {"id": "estorba_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": BOTON,
         "texto": "Vas pasando fotos en «Hoy». ¿Con cuál de las `opciones` la foto te estorba menos?"},
        {"id": "sigo_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": BOTON,
         "texto": "Ves la foto de un lugar que no sigues y te gustó. ¿Con cuál de las `opciones` lo sigues más fácil?"},
        {"id": "se_ve_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": BOTON,
         "texto": "¿Con cuál de las `opciones` la app se ve más bonita y cuidada?"},
        {"id": "conviene_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": BOTON,
         "texto": "Tu foto sale en «Hoy» a gente que todavía no te sigue. ¿Con cuál de las `opciones` te conviene más para ganar seguidores?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hoy-seguir-boton-2026-12-17.json"))
