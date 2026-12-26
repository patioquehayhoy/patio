#!/usr/bin/env python3
"""Jev, 25 dic 2026: la firma de Patio sin «¿Qué hay hoy?». Parco: «ahora sin pensar en el sabes… si creamos otro o la
pura salida sin tagline, ya más crudo, ¿sería lo mismo?». Tres firmas para el cartel, el cierre de los Reels y el
póster del menú: con «Saaaabes.», solo el logo (cruda) o con la línea que ya describe la app en la tienda.
Still: docs/design/firma-carteles-2026-12-25.png. Uso: source ~/.zshrc && cd docs/research && python3 jev_firma_2026-12-25.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

PIEZA = ("Es el cartel que un negocio pega en su puerta: arriba una foto, el nombre del negocio, un QR con «Escanea: "
         "menú de hoy, horario y cómo llegar» y, hasta abajo, la firma de la app «Patio». La misma firma cierra sus "
         "videos en Instagram y el menú que el negocio comparte por WhatsApp.")
APP = {
    "comensal": "Una app mexicana de celular que se llama «Patio»: ves en un mapa los negocios de tu colonia y lo que tienen hoy. " + PIEZA,
    "negocio": "Una app mexicana de celular que se llama «Patio»: tu negocio publica ahí lo que tiene hoy y la gente de la colonia lo ve en un mapa. " + PIEZA,
}
FIRMAS = {
    "saaaabes": "El logo de Patio y, debajo, «Saaaabes.» (la palabra «sabes», alargada).",
    "cruda": "Solo el logo de Patio, sin ninguna frase.",
    "describe": "El logo de Patio y, debajo, «Dónde comer hoy, cerca de ti».",
}
estudio = {"nombre": "firma", "app": APP, "preguntas": [
    {"id": "escanear", "tipo": "elegir", "opciones": FIRMAS,
     "texto": "Pasas por la puerta y ves el cartel. ¿Con cuál de las `opciones` te dan más ganas de escanear el QR?"},
    {"id": "entender", "tipo": "elegir", "opciones": FIRMAS,
     "texto": "Nunca has oído de la app. ¿Con cuál de las `opciones` entiendes mejor qué es y para qué te sirve?"},
    {"id": "personalidad", "tipo": "elegir", "opciones": FIRMAS,
     "texto": "¿Cuál de las `opciones` se siente más como una marca con personalidad, que recordarías?"},
    {"id": "tono", "tipo": "elegir", "opciones": FIRMAS,
     "texto": "¿Cuál de las `opciones` suena a una app de tu ciudad hecha con cuidado: ni muy formal ni muy de la calle?"},
    {"id": "puerta", "grupos": ["negocio"], "tipo": "elegir", "opciones": FIRMAS,
     "texto": "Vas a pegar el cartel en la puerta de tu negocio, junto a tu nombre. ¿Cuál de las `opciones` prefieres que lleve?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-firma-2026-12-25.json"))
