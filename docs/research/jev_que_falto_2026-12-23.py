#!/usr/bin/env python3
"""Jev, 23 dic 2026: ¿«¿Qué faltó?» (Mal trato, Poco limpio, Llegó frío…) sale en la reseña pública con
tu nombre, o solo lo ve el negocio, sin nombre, junto con lo de otros y un día después (como Uber)?
Uso: source ~/.zshrc && cd docs/research && python3 jev_que_falto_2026-12-23.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas. "
                 "Después de comer puedes reseñar el lugar: estrellas, unas palabras y fotos. Con 3 estrellas o menos "
                 "la app te pregunta «¿Qué faltó?» con botones de un toque: Tardaron mucho, Porción chica, Caro para lo "
                 "que es, Llegó frío, Poco limpio, Mal trato."),
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente cercana "
                "lo ve en un mapa. La gente reseña tu negocio con estrellas, unas palabras y fotos; con 3 estrellas o "
                "menos marca «¿Qué faltó?»: Tardaron mucho, Porción chica, Caro para lo que es, Llegó frío, Poco "
                "limpio, Mal trato."),
}
OPC = {
    "publico": ("Lo que marcas en «¿Qué faltó?» sale en tu reseña pública, con tu nombre, para todos y para el negocio "
                "en cuanto publicas."),
    "privado": ("Lo que marcas en «¿Qué faltó?» solo lo ve el negocio, sin tu nombre, junto con lo de otras personas y "
                "un día después. Tu reseña pública lleva estrellas, lo que escribas y tus fotos, con tu nombre."),
}
OPC_N = {
    "publico": "Lo que marcan en «¿Qué faltó?» sale en la reseña pública, con el nombre de quien lo marcó, al momento.",
    "privado": ("Lo que marcan en «¿Qué faltó?» solo lo ves tú, sin nombres, juntado por semana («Llegó frío · 3 "
                "personas») y un día después; no sale en tu ficha pública."),
}
estudio = {
    "nombre": "que-falto",
    "app": APP,
    "preguntas": [
        {"id": "marcaria_publico", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("Comiste en la fonda de tu cuadra, donde la señora te conoce, y la comida llegó fría. ¿Qué tan "
                   "probable es que marques «Llegó frío» si sale en tu reseña pública con tu nombre?")},
        {"id": "marcaria_privado", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("Comiste en la fonda de tu cuadra, donde la señora te conoce, y la comida llegó fría. ¿Qué tan "
                   "probable es que marques «Llegó frío» si solo lo ve el negocio, sin tu nombre, junto con lo de otros "
                   "y un día después?")},
        {"id": "comensal_prefiere", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPC,
         "texto": "¿Con cuál de las `opciones` dirías con más honestidad lo que faltó?"},
        {"id": "decidir", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPC,
         "texto": ("Estás buscando dónde comer y lees las reseñas de un lugar. ¿Con cuál de las `opciones` decides "
                   "mejor si ir?")},
        {"id": "negocio_prefiere", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPC_N,
         "texto": "Pensando en mejorar tu negocio y seguir publicando tu menú en la app, ¿cuál de las `opciones` prefieres?"},
        {"id": "negocio_miedo", "grupos": ["negocio"], "tipo": "escala",
         "texto": ("¿Qué tanto te preocupa que «Mal trato» o «Poco limpio» salgan en público, con el nombre de un "
                   "cliente, en tu ficha?")},
    ],
}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-que-falto-2026-12-23.json"))
