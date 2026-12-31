#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): dónde va la pestaña de «Lo de hoy» en Hoy del negocio (2026-12-31).
Still: docs/design/contestar-hoy-variantes-a-2026-12-31.png.
    source ~/.zshrc && python3 docs/research/jev_contestar_hoy_2026-12-31.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte

APP = ("La app que usa tu negocio para publicar su menú del día. En la pantalla «Hoy» hay dos cajas: una dice «Contesta 2 "
       "reseñas» con la última reseña, y otra «caro.mtz, ivan.rmz y 7 más empezaron a seguirte». Tocar la caja entera abre "
       "las reseñas para contestarlas, o la lista de seguidores. Cada caja lleva una pestaña de color que dice lo pendiente.")

OPS = {
    "afuera_izq": "La pestaña sale por fuera de la caja, arriba a la izquierda, como separador de carpeta («2 sin contestar» en naranja). La caja queda un poco más abajo; el texto usa todo el ancho.",
    "adentro_der": "La pestaña cuelga del borde de arriba hacia adentro de la caja, arriba a la derecha, como separador de libro. El texto deja ese lugar y la frase se parte en un renglón más.",
    "esquina_der": "La pestaña va pegada a la esquina de arriba a la derecha y sigue su curva. El texto deja ese lugar y la frase se parte en un renglón más.",
    "liston": "Un listón chico de color arriba a la derecha, sin palabra: lo pendiente lo dice la frase. Ocupa menos y el texto casi no pierde ancho.",
}

estudio = {
    "nombre": "contestar-hoy",
    "app": APP,
    "preguntas": [
        {"id": "tocar", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "Abres «Hoy» a las 11 de la mañana entre pedidos. ¿Con cuál de las `opciones` se entiende más rápido que tocas la caja para contestar?"},
        {"id": "pendiente", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "¿Con cuál de las `opciones` ves más rápido cuántas reseñas te faltan por contestar?"},
        {"id": "gusto", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
         "texto": "Pensando solo en cómo se ve, ¿cuál de las `opciones` te gusta más?"},
        {"id": "boton", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si la caja no tiene un botón y solo lleva la pestaña y una flechita, ¿qué tan claro te queda que se toca?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio, grupos=("negocio",)), str(Path(__file__).with_name("jev-contestar-hoy-2026-12-31.json")))
