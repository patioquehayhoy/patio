#!/usr/bin/env python3
"""Jev, 24 dic 2026: la voz de Patio en los textos que faltan (subtítulo de la App Store, cierre de un video y la línea
del QR del cartel). Parco: «me ayudas a crear un voice para ello»; la voz sale de sus palabras y de lo aprobado
(«De barrio», 5 dic; «aspiracional pero genuino, sin ser pretencioso», 5 dic). Las opciones son borrador para que él elija.
Uso: source ~/.zshrc && cd docs/research && python3 jev_voz_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular que se llama Patio: las fondas, taquerías, cafés y postrerías publican su menú del día "
       "con precios y la gente los encuentra en un mapa, los sigue y los reseña. Su lema es «¿Qué hay hoy? Saaaaaaabes.»")
SUB = {"a": "«Menús del día cerca de ti»", "b": "«La fondita de la esquina»", "c": "«Fondas, tacos y cafés de hoy»"}
estudio = {"nombre": "voz", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "subtitulo", "grupos": ["comensal"], "tipo": "elegir", "opciones": SUB,
     "texto": "En la App Store, debajo del nombre «Patio», va una línea corta. ¿Con cuál de las `opciones` te darían más ganas de bajarla?"},
    {"id": "subtitulo_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": SUB,
     "texto": "En la App Store, debajo del nombre «Patio», va una línea corta. ¿Con cuál de las `opciones` te animarías más a poner ahí tu negocio?"},
    {"id": "cierre", "grupos": ["comensal"], "tipo": "elegir", "opciones": {
        "a": "«Gratis en App Store y Google Play»", "b": "«Búscanos como Patio»", "c": "«quehayhoy.mx»",
     }, "texto": "Al final de un video de esta app en Instagram, debajo de «¿Qué hay hoy? Saaaaaaabes.», va una sola línea. ¿Con cuál de las `opciones` sí la buscarías?"},
    {"id": "qr", "grupos": ["comensal"], "tipo": "elegir", "opciones": {
        "a": "«Apunta la cámara de tu celular»", "b": "«Su menú de hoy, con la cámara de tu cel»",
        "c": "«Escanea: menú de hoy, horario y cómo llegar»",
     }, "texto": "En la puerta de una fonda hay un cartel de esta app con un código QR y una línea al lado. ¿Con cuál de las `opciones` sí lo escanearías?"},
    {"id": "forzado", "grupos": ["comensal", "negocio"], "tipo": "escala",
     "texto": "Del 0 al 4, ¿qué tan forzado o falso te suena que una app diga «La fondita de la esquina» para describirse? (0 nada forzado, 4 muy forzado)"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-voz-2026-12-24.json"))
