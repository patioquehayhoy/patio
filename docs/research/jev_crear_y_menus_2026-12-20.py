#!/usr/bin/env python3
"""Jev, 20 dic 2026: Crear («+») y Menús desde cero. Tres conceptos completos:
la vuelta de la imagen 8, un recetario de platillos (Square, Uber Eats) y el «+» con modos
(Instagram). Solo negocios.
Uso: source ~/.zshrc && cd docs/research && python3 jev_crear_y_menus_2026-12-20.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente "
                "cercana lo ve en un mapa. Abajo tiene tres pestañas (Hoy, Menús y Mi Patio) y un botón «+» para crear."),
    "comensal": "Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas.",
}

CONCEPTOS = {
    "lista": ("El «+» abre una pantalla con opciones: arriba «Partir del último» (tu último menú con fotos, cambias lo que "
              "no hay y publicas), luego tomar foto o escribir a mano, y abajo avisos y promociones. La pestaña Menús es la "
              "lista de tus menús por fecha, con tu carta en su propio grupo."),
    "recetario": ("La pestaña Menús se vuelve «Tus platillos»: todos los que has hecho alguna vez, con su foto y su precio. "
                  "Para lo de hoy, el «+» abre esa lista con lo de ayer ya palomeado: palomeas lo que hay, quitas lo que no y "
                  "publicas; lo nuevo lo escribes o le tomas foto. Tu carta son los platillos marcados «siempre»."),
    "modos": ("El «+» abre directo tu último menú listo para cambiar y publicar, y abajo cambias entre Menú, Aviso y "
              "Promoción, como Instagram cambia entre publicación, historia y reel. La pestaña Menús es la lista de tus "
              "menús por fecha."),
}

estudio = {
    "nombre": "crear-y-menus",
    "app": APP,
    "preguntas": [
        {"id": "diario", "grupos": ["negocio"], "tipo": "elegir", "opciones": CONCEPTOS,
         "texto": "Son las 11 de la mañana y tienes que poner lo de hoy en la app antes de que llegue la gente. ¿Con cuál de las `opciones` lo harías más rápido todos los días?"},
        {"id": "entiendo", "grupos": ["negocio"], "tipo": "elegir", "opciones": CONCEPTOS,
         "texto": "Es tu primera vez en la app y nadie te explica nada. ¿Cuál de las `opciones` entiendes sin ayuda?"},
        {"id": "carta", "grupos": ["negocio"], "tipo": "elegir", "opciones": CONCEPTOS,
         "texto": "Piensa en un negocio que vende casi siempre lo mismo (una carta) y a veces un especial. ¿Cuál de las `opciones` le sirve más?"},
        {"id": "recetario_util", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tanto te serviría ver juntos todos los platillos que has hecho alguna vez, con su foto y su precio, para armar el menú de cada día?"},
        {"id": "modos_confunde", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si al tocar «+» se abre directo tu menú y para mandar un aviso tienes que cambiar abajo a «Aviso», ¿qué tanto te confundiría?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-crear-y-menus-2026-12-20.json"))
