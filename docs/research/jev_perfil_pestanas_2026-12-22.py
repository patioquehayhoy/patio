#!/usr/bin/env python3
"""Jev, 22 dic 2026: qué pestaña del perfil va primero (Fotos, Reseñas o Listas). Parco: «no todos hacen
reseñas… decídelo tú, con una vista panorámica y con Jev». Still: docs/design/perfil-pestanas-2026-12-22.png.
Tres partes: qué hace de verdad la gente (lo que tendrá cada perfil), qué quiere ver primero quien abre un
perfil (desde una reseña, de un amigo y el propio) y qué le trae clientes al negocio (el lado difícil hoy).
Uso: source ~/.zshrc && cd docs/research && python3 jev_perfil_pestanas_2026-12-22.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas. Cada "
                 "persona tiene un perfil, como en Instagram: su foto, su nombre, cuántas reseñas tiene y cuántos la "
                 "siguen; debajo, tres pestañas con lo que ha hecho en la app."),
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente cercana "
                "lo ve en un mapa. La gente puede reseñar los lugares (estrellas, unas palabras y fotos opcionales) y "
                "armar listas de sus lugares favoritos."),
}

PRIMERO = {
    "fotos": ("Sus fotos de platillos en cuadrícula, nueve por pantalla, como en Instagram. Solo salen las reseñas que "
              "llevan foto; tocar una foto abre su reseña."),
    "resenas": ("Sus reseñas, una debajo de otra: el lugar, las estrellas, lo que escribió y su foto si subió. Caben una "
                "o dos por pantalla."),
    "listas": ("Sus listas de lugares: el nombre de cada lista, cuántos lugares tiene y cuáles. Solo si armó listas y "
               "las puso en su perfil."),
}

TRAE = {
    "fotos": "Que la gente suba fotos de tus platillos (también salen en tu menú, en ese platillo).",
    "resenas": "Que la gente escriba reseñas de tu negocio con estrellas y unas palabras.",
    "listas": "Que la gente meta tu lugar en sus listas de favoritos y las comparta por WhatsApp.",
}

estudio = {
    "nombre": "perfil-pestanas",
    "app": APP,
    "preguntas": [
        {"id": "hace_resena", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("Comiste en una fonda nueva y la app te pregunta qué tal estuvo. ¿Qué tan probable es que escribas una "
                   "reseña con estrellas y unas palabras?")},
        {"id": "sube_foto", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tan probable es que le tomes foto a tu platillo y la subas a la app?"},
        {"id": "arma_lista", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("¿Qué tan probable es que armes una lista con tus lugares favoritos (por ejemplo «Para comer cerca de la "
                   "oficina») y la pongas en tu perfil para que la vean quienes te siguen?")},
        {"id": "desde_resena", "grupos": ["comensal"], "tipo": "elegir", "opciones": PRIMERO,
         "texto": ("En una fonda lees la reseña de alguien que no conoces y tocas su nombre: se abre su perfil. Para decidir "
                   "si le crees, ¿cuál de las `opciones` te sirve más ver primero?")},
        {"id": "amigo", "grupos": ["comensal"], "tipo": "elegir", "opciones": PRIMERO,
         "texto": ("Abres el perfil de un amigo que sigues porque quieres saber a dónde ir a comer hoy. ¿Cuál de las "
                   "`opciones` te sirve más ver primero?")},
        {"id": "propio", "grupos": ["comensal"], "tipo": "elegir", "opciones": PRIMERO,
         "texto": "Abres tu propio perfil. ¿Cuál de las `opciones` prefieres ver primero?"},
        {"id": "trae_clientes", "grupos": ["negocio"], "tipo": "elegir", "opciones": TRAE,
         "texto": "Pensando en tu negocio, ¿cuál de las `opciones` crees que te trae más clientes nuevos?"},
        {"id": "perfil_cliente", "grupos": ["negocio"], "tipo": "elegir", "opciones": PRIMERO,
         "texto": ("Alguien dejó una reseña de tu negocio y tocas su nombre: se abre su perfil. ¿Cuál de las `opciones` te "
                   "sirve más ver primero para saber quién es?")},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-perfil-pestanas-2026-12-22.json"))
