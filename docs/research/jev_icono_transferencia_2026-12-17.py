#!/usr/bin/env python3
"""Jev, 17 dic 2026: qué dibujo dice «acepta transferencia» junto al billete y la tarjeta de la ficha.
Jev no ve imágenes: cada ícono va descrito como se ve (símbolos del sistema de iPhone).
Uso: source ~/.zshrc && cd docs/research && python3 jev_icono_transferencia_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve. Cada negocio tiene su ficha: nombre, horario, formas de pago y menú."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y puestos cercanos. "
                 "Cada lugar tiene su ficha: nombre, horario, formas de pago y menú."),
}

RENGLON = ("En la ficha, en un renglón chico, van tres íconos grises sin texto que dicen cómo se puede pagar: "
           "un billete (efectivo), una tarjeta (tarjeta) y un tercero que debe decir «transferencia».")

ICONO = {
    "flechas": "Dos flechas horizontales, una hacia la derecha arriba y otra hacia la izquierda abajo (⇄).",
    "banco": "Un edificio de banco: techo triangular y columnas.",
    "celular": "Un celular con una flecha que sale hacia la derecha.",
    "pesos_circulo": "Un signo de pesos ($) rodeado por dos flechas que dan la vuelta en círculo.",
}

estudio = {
    "nombre": "icono-transferencia",
    "app": APP,
    "preguntas": [
        {"id": "entiende", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": ICONO,
         "texto": RENGLON + " ¿Cuál de las `opciones` entiendes más rápido como «aquí aceptan transferencia»?"},
        {"id": "confunde", "grupos": ["comensal"], "tipo": "elegir", "opciones": ICONO,
         "texto": RENGLON + " ¿Cuál de las `opciones` podrías confundir con otra cosa (cambiar, compartir, enviar, un banco cerca)?"},
        {"id": "tocaria", "grupos": ["comensal"], "tipo": "elegir", "opciones": ICONO,
         "texto": RENGLON + " Ya comiste y quieres pagar por transferencia. ¿Cuál de las `opciones` te daría más ganas de tocarlo para ver la cuenta?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-icono-transferencia-2026-12-17.json"))
