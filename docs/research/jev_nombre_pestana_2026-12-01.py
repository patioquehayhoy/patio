#!/usr/bin/env python3
"""Jev, 1 dic 2026: nombre de la primera pestaña del modo negocio (panel amplio, 24 negocios).

Parco no quiere que se llame «Hoy». Encaje lenguaje/mercado (Hacking Growth, James
Currier): probar las palabras con quien las va a usar. Candidatos de las plataformas
(Inicio: Instagram/YouTube/Facebook; Hoy: Airbnb anfitrión; Resumen: Salud de Apple;
Panel: Instagram profesional/YouTube Studio) y de las fondas (Mi día, Pizarrón, Mi negocio).
Un criterio por pregunta. Solo negocios.

Uso: source ~/.zshrc && cd docs/research && python3 jev_nombre_pestana_2026-12-01.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular donde fondas, cocinas económicas, taquerías y personas que venden comida publican su menú del día; "
       "la gente los sigue, les deja reseñas y les da me gusta a los platillos. En la app del negocio hay tres botones abajo. El primero abre "
       "una pantalla con tu menú de hoy (o un botón para publicarlo si aún no lo haces) y los números del día: cuántas personas vieron tu menú, "
       "seguidores nuevos, me gusta y reseñas. El segundo se llama «Menús» (todos tus menús). El tercero se llama «Mi Patio» (tu página como la ve la gente).")

NOMBRES = {
    "inicio": "El primer botón se llama «Inicio».",
    "hoy": "El primer botón se llama «Hoy».",
    "resumen": "El primer botón se llama «Resumen».",
    "panel": "El primer botón se llama «Panel».",
    "mi_dia": "El primer botón se llama «Mi día».",
    "pizarron": "El primer botón se llama «Pizarrón».",
    "mi_negocio": "El primer botón se llama «Mi negocio».",
}

estudio = {
    "nombre": "nombre-pestana",
    "app": APP,
    "preguntas": [
        {"id": "claridad", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRES,
         "texto": "Sin abrirlo, ¿con cuál de las `opciones` sabes mejor qué vas a encontrar en ese primer botón?"},
        {"id": "ganas", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRES,
         "texto": "¿Con cuál de las `opciones` te dan más ganas de entrar a ese botón cada mañana antes de abrir?"},
        {"id": "como_hablo", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRES,
         "texto": "¿Cuál de las `opciones` se parece más a como tú hablas de tu negocio y de tu día?"},
        {"id": "confusion", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRES,
         "texto": "Junto a «Menús» y «Mi Patio», ¿con cuál de las `opciones` es menos probable que confundas a dónde lleva cada botón?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio, grupos=("negocio",)), str(Path(__file__).parent / "jev-nombre-pestana-2026-12-01.json"))
