#!/usr/bin/env python3
"""Jev, 28 dic 2026: la firma de las hojas del menú que se comparten por WhatsApp (still docs/design/poster-hojas-firma-2026-12-28.png).
Parco: «fecha arriba en todas y firma abajo, ¿no?… innecesario el link… o más bien poner el @… hasta podríamos bajar a la pura P y
el tagline dividido, P | Descubre…».
Uso: source ~/.zshrc && cd docs/research && python3 jev_hojas_firma_2026-12-28.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

HOJAS = ("Un negocio manda su menú del día por WhatsApp en varias imágenes verticales, como hojas: cada hoja lleva arriba la fecha "
         "y su número («2/3») y luego los platillos con sus precios; la última hoja cierra con la firma de la app.")
APP = {
    "comensal": ("Una app mexicana de celular que se llama «Patio»: ves en un mapa las fondas, taquerías y cafés de tu colonia y lo que "
                 "sirven hoy. " + HOJAS),
    "negocio": ("Una app mexicana de celular que se llama «Patio»: tu negocio publica ahí su menú del día y la gente de la colonia lo ve "
                "en un mapa. Desde la app compartes tu menú por WhatsApp. " + HOJAS),
}
DONDE = {
    "al_final": "La firma va justo debajo del último platillo; el espacio que sobra queda en blanco hasta abajo de la hoja.",
    "abajo": "La firma va siempre hasta abajo de la hoja; el espacio que sobra queda en blanco entre el último platillo y la firma.",
}
LLEVA = {
    "enlace": ("El logo de Patio, «Descubre qué comer cerca de ti.» y la dirección de la página del lugar en Patio "
               "(patiosabe.com/nombre-del-lugar), escrita en la imagen, donde no se puede tocar."),
    "arroba": "El logo de Patio, «Descubre qué comer cerca de ti.» y @patiosabe, la cuenta de Patio en Instagram.",
    "sin_enlace": ("El logo de Patio y «Descubre qué comer cerca de ti.»; el enlace a la página del lugar va en el texto del mensaje de "
                   "WhatsApp que acompaña las imágenes, donde sí se puede tocar."),
}
MARCA = {
    "nombre": "El nombre «Patio» escrito con su logo, una rayita y «Descubre qué comer cerca de ti.», en un renglón.",
    "letra": "Solo la «P» del logo de Patio, una rayita y «Descubre qué comer cerca de ti.», en un renglón.",
}
estudio = {"nombre": "hojas-firma", "app": APP, "preguntas": [
    {"id": "orden", "tipo": "elegir", "opciones": DONDE,
     "texto": "¿Con cuál de las `opciones` se ve más ordenada la última hoja del menú?"},
    {"id": "llegar", "tipo": "elegir", "opciones": LLEVA, "grupos": ["comensal"],
     "texto": "Te llegan estas hojas y te da curiosidad la app. ¿Con cuál de las `opciones` llegarías más fácil a Patio?"},
    {"id": "volver", "tipo": "elegir", "opciones": LLEVA, "grupos": ["comensal"],
     "texto": "Otro día quieres volver a ver el menú de ese lugar o cómo llegar. ¿Con cuál de las `opciones` lo encuentras más fácil?"},
    {"id": "a_gusto", "tipo": "elegir", "opciones": LLEVA, "grupos": ["negocio"],
     "texto": "¿Con cuál de las `opciones` te sientes más a gusto mandando tu menú a tus clientes?"},
    {"id": "reconocer", "tipo": "elegir", "opciones": MARCA, "grupos": ["comensal"],
     "texto": "Nunca has usado Patio. ¿Con cuál de las `opciones` sabes de qué app viene el menú?"},
    {"id": "se_ve_mejor", "tipo": "elegir", "opciones": MARCA,
     "texto": "¿Cuál de las `opciones` se ve mejor al pie de un menú?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hojas-firma-2026-12-28.json"))
