#!/usr/bin/env python3
"""Jev, 16 dic 2026: regresar después de encadenar lugares desde «Parecidos cerca».

Parco: «cuando se entra en un patio de la lista de Parecidos cerca, y se entra a otro y otro…
¿deberíamos tener algún gesto para regresar hasta el inicio?». Y que ayude al lado difícil
(el negocio que publica su menú diario). Un criterio por pregunta y el costo de cada opción.
Uso: source ~/.zshrc && cd docs/research && python3 jev_parecidos_regreso_2026-12-16.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas. Buscas en un mapa y "
       "abres la página de un lugar (menú del día, reseñas, dirección). Al final de cada página sale «Parecidos cerca»: hasta "
       "3 lugares parecidos, primero los que ya publicaron su menú de hoy. Tocar uno abre su página encima de la anterior.")

REGRESO = {
    "uno": "Regresas de uno en uno: la flecha de arriba o deslizar desde la orilla izquierda te regresa al lugar anterior. Si abriste 6 lugares, son 6 regresos para volver al mapa.",
    "cerrar": "La flecha de arriba regresa al lugar anterior y, además, jalar la página hacia abajo la cierra toda y te deja en el mapa o la búsqueda donde empezaste, de un gesto. Un gesto más que aprender.",
    "mantener": "La flecha de arriba regresa al lugar anterior; si la mantienes presionada, sale la lista de los lugares que abriste y el mapa, y tocas a cuál volver. Un gesto escondido que hay que descubrir.",
    "reemplaza": "El lugar nuevo reemplaza al anterior en lugar de abrirse encima: la flecha siempre te regresa al mapa o la búsqueda de un toque, pero ya no puedes volver al lugar anterior sin buscarlo otra vez.",
}

estudio = {
    "nombre": "parecidos-regreso",
    "app": APP,
    "preguntas": [
        {"id": "pasa", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto te pasaría abrir un lugar, luego uno de «Parecidos cerca», luego otro y otro, cuatro o más seguidos?"},
        {"id": "volver_inicio", "grupos": ["comensal"], "tipo": "elegir", "opciones": REGRESO,
         "texto": "Abriste 6 lugares seguidos desde «Parecidos cerca» y ya quieres volver al mapa. ¿Con cuál de las `opciones` vuelves más rápido?"},
        {"id": "volver_uno", "grupos": ["comensal"], "tipo": "elegir", "opciones": REGRESO,
         "texto": "Abriste 6 lugares seguidos y te acordaste de que el segundo era el bueno. ¿Con cuál de las `opciones` vuelves a él con menos trabajo?"},
        {"id": "sin_perderse", "grupos": ["comensal"], "tipo": "elegir", "opciones": REGRESO,
         "texto": "¿Con cuál de las `opciones` te equivocas menos y sabes siempre dónde estás?"},
        {"id": "explorar", "grupos": ["comensal"], "tipo": "elegir", "opciones": REGRESO,
         "texto": "¿Con cuál de las `opciones` te animarías a abrir más lugares parecidos, sin miedo a perderte?"},
        {"id": "negocio_sirve", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Tu negocio sale en «Parecidos cerca» al final de la página de otros lugares, más arriba si ya publicaste tu menú de hoy. ¿Qué tanto te anima eso a publicar tu menú temprano?"},
        {"id": "negocio_opcion", "grupos": ["negocio"], "tipo": "elegir", "opciones": REGRESO,
         "texto": "Quieres que la gente llegue a tu página desde «Parecidos cerca» de otros lugares. ¿Cuál de las `opciones` te conviene más?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-parecidos-regreso-2026-12-16.json"))
