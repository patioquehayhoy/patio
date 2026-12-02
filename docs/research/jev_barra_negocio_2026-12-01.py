#!/usr/bin/env python3
"""Jev, 1 dic 2026: la barra del modo negocio, con el panel amplio (jev_panel, 24 negocios).

Parco: el modo negocio se enreda (Actividad trae «Hoy», «Hoy» trae «Reseñas nuevas»
que abre Actividad otra vez; Ajustes repite Hoy y Mis menús). Opciones salidas de la
investigación (Airbnb anfitrión, Instagram profesional, DoorDash, Apple HIG) y la de
Parco. Un criterio por pregunta; cada opción dice cuántas pestañas tiene y dónde vive
cada cosa. Solo negocios.

Uso: source ~/.zshrc && cd docs/research && python3 jev_barra_negocio_2026-12-01.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular donde fondas, cocinas económicas, taquerías y personas que venden comida publican su menú del día. "
       "La gente los sigue, les deja reseñas con estrellas y fotos, y les da me gusta a los platillos. Abajo hay una barra fija con las partes "
       "de la app; la que está abierta se ve en naranja y con su nombre escrito.")

BARRAS = {
    "hoy": "Cinco botones: Menús · Actividad · Crear · Mi Patio · Ajustes. En Actividad están las reseñas y un renglón «Hoy» que abre los números del día; "
           "en Ajustes también están «Hoy» y «Mis menús». Crear es un botón en medio.",
    "espejo": "Tres botones: Hoy · Menús · Mi Patio. Hoy trae tu menú de hoy y los números del día. Menús trae todos tus menús y un «+» arriba para hacer uno nuevo. "
              "Mi Patio es tu página como la ve la gente, con una campanita arriba para reseñas, me gusta y seguidores nuevos, y un engrane para los ajustes.",
    "opiniones": "Cuatro botones: Hoy · Menús · Opiniones · Mi Patio. Opiniones trae las reseñas y fotos para contestarlas, con un puntito cuando hay nuevas. "
                 "Mi Patio es tu página con un engrane para los ajustes. Para hacer un menú nuevo, un «+» arriba en Menús.",
    "minima": "Dos botones: Menús · Mi Patio. Menús empieza con una tarjeta de hoy (si ya publicaste y cuántos lo vieron) y abajo todos tus menús, con «+» arriba. "
              "Mi Patio es tu página con campanita para reseñas y engrane para ajustes.",
    "parco": "Cinco botones: Mi Patio · Actividad · Crear · Menús · Ajustes. Actividad trae reseñas, me gusta, seguidores y los números del día, todo junto. "
             "Ajustes solo trae ajustes (equipo, plan, avisos). Crear es un botón en medio.",
}
CREAR = {
    "centro": "Un botón Crear en medio de la barra de abajo, siempre a la vista, con relieve.",
    "arriba": "Un «+» arriba a la derecha en Menús y en Hoy, y un botón grande «Publicar el menú de hoy» cuando aún no publicas.",
}

estudio = {
    "nombre": "barra-negocio",
    "app": APP,
    "preguntas": [
        {"id": "publicar", "grupos": ["negocio"], "tipo": "elegir", "opciones": BARRAS,
         "texto": "Son las 11 y quieres publicar el menú de hoy. ¿Con cuál de las `opciones` llegas más rápido a hacerlo?"},
        {"id": "como_me_fue", "grupos": ["negocio"], "tipo": "elegir", "opciones": BARRAS,
         "texto": "En la noche quieres saber cuántas personas vieron tu menú hoy. ¿Con cuál de las `opciones` lo encuentras más rápido?"},
        {"id": "resena", "grupos": ["negocio"], "tipo": "elegir", "opciones": BARRAS,
         "texto": "Te llegó una reseña de 2 estrellas y quieres contestarla. ¿Con cuál de las `opciones` la encuentras y la contestas más rápido?"},
        {"id": "no_perderse", "grupos": ["negocio"], "tipo": "elegir", "opciones": BARRAS,
         "texto": "¿Con cuál de las `opciones` es menos probable que te pierdas o no sepas en qué parte estás?"},
        {"id": "sencilla", "grupos": ["negocio"], "tipo": "elegir", "opciones": BARRAS,
         "texto": "¿Cuál de las `opciones` se te hace más sencilla de entender la primera vez?"},
        {"id": "crear", "grupos": ["negocio"], "tipo": "elegir", "opciones": CREAR,
         "texto": "¿Con cuál de las `opciones` haces un menú nuevo más rápido sin equivocarte?"},
        {"id": "falta_ajustes_tab", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tanto te hace falta que Ajustes sea un botón de la barra de abajo, en lugar de un engrane arriba en tu página?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio, grupos=("negocio",)), str(Path(__file__).parent / "jev-barra-negocio-2026-12-01.json"))
