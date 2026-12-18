#!/usr/bin/env python3
"""Jev, 17 dic 2026: la pestaña «Hoy» como Instagram (B′), videos y el botón «Seguir» del post.
Uso: source ~/.zshrc && cd docs/research && python3 jev_hoy_feed_video_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve en un mapa; la gente sigue lugares y personas, deja reseñas con fotos y arma listas."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas en "
                 "un mapa; sigues lugares y personas, dejas reseñas con fotos y armas listas."),
}

HOY = {
    "sin": "La app se queda como está: el mapa con los lugares y su menú de hoy. Lo de las personas que sigues se ve en su perfil.",
    "fotos": ("Además del mapa, una pestaña «Hoy» como Instagram: fotos de lo de hoy de lo que sigues (el menú del "
              "día con la foto de un platillo, reseñas, listas, promociones). Se acaba cuando ya viste todo lo de hoy."),
    "fotos_video": ("Además del mapa, una pestaña «Hoy» como Instagram con fotos y videos cortos de lo de hoy de lo "
                    "que sigues. Se acaba cuando ya viste todo lo de hoy. La app pesa más y gasta más datos."),
}

PUBLICAR = {
    "texto": "Publicar el menú escribiéndolo o con foto del pizarrón, como hoy. Toma 2 minutos.",
    "foto": "Publicar el menú y, si quieres, una foto de un platillo para salir más grande en «Hoy». Toma 3 minutos.",
    "video": "Publicar el menú y, si quieres, un video corto de la cocina para salir más grande en «Hoy». Toma 5 minutos.",
}

SEGUIR = {
    "boton": "Arriba de la foto, junto al nombre del lugar, un botón naranja grande que dice «Seguir».",
    "texto": "Arriba de la foto, junto al nombre del lugar, la palabra «Seguir» en naranja, sin botón, como Instagram.",
    "nada": "Sin «Seguir» arriba de la foto; para seguir, entras a la ficha del lugar.",
}

estudio = {
    "nombre": "hoy-feed-video",
    "app": APP,
    "preguntas": [
        {"id": "abro_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": HOY,
         "texto": "¿Con cuál de las `opciones` abrirías la app más seguido?"},
        {"id": "decido_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": HOY,
         "texto": "Es la 1 de la tarde y quieres decidir dónde comer. ¿Con cuál de las `opciones` decides más rápido?"},
        {"id": "me_voy_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": HOY,
         "texto": "¿Con cuál de las `opciones` te daría más flojera y dejarías de usar la app?"},
        {"id": "conviene_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": HOY,
         "texto": "Tú publicas tu menú del día. ¿Con cuál de las `opciones` te conviene más para que llegue gente?"},
        {"id": "publico_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": PUBLICAR,
         "texto": "¿Cuál de las `opciones` harías todos los días sin falta?"},
        {"id": "seguir_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": SEGUIR,
         "texto": "Ves la foto de un lugar que no sigues. ¿Con cuál de las `opciones` la foto te estorba menos?"},
        {"id": "seguir2_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": SEGUIR,
         "texto": "Ves la foto de un lugar que no sigues y te gustó. ¿Con cuál de las `opciones` lo sigues más fácil?"},
        {"id": "video_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto te importa ver videos de la comida antes de ir a un lugar?"},
        {"id": "video_n", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tanto subirías videos de tu cocina si la app te lo pidiera?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hoy-feed-video-2026-12-17.json"))
