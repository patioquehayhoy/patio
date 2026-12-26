#!/usr/bin/env python3
"""Jev, 25 dic 2026, tercera vuelta: el añadido único de Patio para dirección web y redes (como «ganas de vicio» de
Vicio) y cuántas «a» lleva el tagline. Parco: «patiohoy lo siento demasiado débil… ¿dejar quehayhoy.patio, o
patioquehayhoy, o darle otro twist?» y «¿el sabes puede ser con 4 a, saaaabes?». En Colima existe «¿Qué hay hoy?»
(quehayhoy.com.mx, lanza el 18 ene 2027). Todos los .com propuestos estaban libres el 25 dic.
Uso: source ~/.zshrc && cd docs/research && python3 jev_marca_salida_2026-12-25.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular que se llama «Patio». Ves en un mapa los negocios de tu colonia y lo que "
                 "tienen hoy. La app usa un mismo nombre de usuario en Instagram y TikTok y la misma dirección web."),
    "negocio": ("Una app mexicana de celular que se llama «Patio». Tu negocio publica ahí lo que tiene hoy y la gente de "
                "la colonia lo ve en un mapa. La app usa un mismo nombre de usuario en Instagram y TikTok y la misma "
                "dirección web, que va en el cartel con QR de tu negocio."),
}
USUARIOS = {
    "quehayhoy_patio": "@quehayhoy.patio y quehayhoy.patio (en Colima ya existe otra app llamada «¿Qué hay hoy?»)",
    "patiohoy": "@patiohoy y patiohoy.com",
    "patiosabes": "@patiosabes y patiosabes.com",
    "enelpatio": "@enelpatio y enelpatio.com",
    "vamosalpatio": "@vamosalpatio y vamosalpatio.com",
    "patiodebarrio": "@patiodebarrio y patiodebarrio.com",
}
TAG = {"siete": "«Patio. Saaaaaaabes.» (7 «a»)", "cuatro": "«Patio. Saaaabes.» (4 «a»)", "tres": "«Patio. Saaabes.» (3 «a»)"}

estudio = {"nombre": "marca_salida", "app": APP, "preguntas": [
    {"id": "fuerza", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Ves el nombre de usuario en un cartel o en un Reel. ¿Cuál de las `opciones` se siente más como una marca con personalidad?"},
    {"id": "recordar", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Lo viste una vez. Dos días después quieres buscarlo en Instagram. ¿Cuál de las `opciones` recuerdas y escribes bien más fácil?"},
    {"id": "nombre", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Ves el usuario solo, sin el logo. ¿Con cuál de las `opciones` sabes mejor que es de la app «Patio»?"},
    {"id": "confiar", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Te mandan por WhatsApp un enlace con esa dirección. ¿Con cuál de las `opciones` confías más en abrirlo?"},
    {"id": "dictar", "grupos": ["negocio"], "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Un cliente te pregunta en voz alta cómo encuentra tu menú. ¿Cuál de las `opciones` le dictas más fácil sin que se equivoque?"},
    {"id": "tag_recordar", "tipo": "elegir", "opciones": TAG,
     "texto": "La frase de la app es «sabes» alargado, como se dice en la calle. ¿Cuál de las `opciones` escribirías bien de memoria?"},
    {"id": "tag_suena", "tipo": "elegir", "opciones": TAG,
     "texto": "¿Cuál de las `opciones` te suena más a como alguien de tu colonia lo diría en voz alta?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-marca-salida-2026-12-25.json"))
