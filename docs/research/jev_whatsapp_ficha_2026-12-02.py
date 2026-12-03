#!/usr/bin/env python3
"""Jev, 2 dic 2026: dónde va WhatsApp en la página del lugar (panel amplio).

Parco: el ícono chico de WhatsApp a la derecha de la dirección «queda flotando» y le
causa TOC. Opciones con su costo; un criterio por pregunta.

Uso: source ~/.zshrc && cd docs/research && python3 jev_whatsapp_ficha_2026-12-02.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas y taquerías cercanas. La página de cada lugar trae su menú del día, "
       "reseñas, horario, un mapita y la dirección. Algunos lugares tienen WhatsApp para dudas o apartar.")

OPCIONES = {
    "icono": "Un ícono chico de WhatsApp, sin texto, a la derecha de la dirección.",
    "renglon": "Un renglón propio debajo de la dirección, con el logo de WhatsApp y el texto «Escribir por WhatsApp», como los demás renglones de la app. Ocupa un renglón más.",
    "arriba": "Un botón «WhatsApp» arriba, junto a «Seguir», en la parte de la foto del lugar.",
    "nada": "No hay WhatsApp en la página del lugar.",
}

estudio = {
    "nombre": "whatsapp-ficha",
    "app": APP,
    "preguntas": [
        {"id": "encontrar", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPCIONES,
         "texto": "Quieres preguntarle al lugar si todavía hay pozole. ¿Con cuál de las `opciones` lo encuentras más rápido?"},
        {"id": "ordenado", "grupos": ["comensal"], "tipo": "elegir", "opciones": OPCIONES,
         "texto": "¿Con cuál de las `opciones` la página se ve más ordenada y clara?"},
        {"id": "negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPCIONES,
         "texto": "Es la página de tu negocio. ¿Con cuál de las `opciones` te conviene más?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-whatsapp-ficha-2026-12-02.json"))
