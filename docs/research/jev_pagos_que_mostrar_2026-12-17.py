#!/usr/bin/env python3
"""Jev, 17 dic 2026: qué pagos vale la pena mostrar en la ficha. Parco: si todos aceptan efectivo,
¿se quita el efectivo y se dice solo tarjeta y transferencia? ¿Las marcas de tarjeta ayudan o ya es mucho?
Uso: source ~/.zshrc && cd docs/research && python3 jev_pagos_que_mostrar_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida (fondas, taquerías, puestos, cafés) "
                "publican su menú del día y la gente cercana lo ve. Cada negocio tiene su ficha."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías, puestos y cafés cercanos. "
                 "Cada lugar tiene su ficha con horario, formas de pago y menú."),
}

FICHA = "En la ficha de cada lugar, en un renglón chico, se dice cómo se puede pagar."

FORMA = {
    "tres": "Siempre tres íconos grises cuando aplica: billete (efectivo), tarjeta y transferencia.",
    "sin_efectivo": ("No se pone efectivo porque se da por hecho. Solo se dice «Tarjeta» y «Transferencia» si los "
                     "aceptan; si no aceptan ninguno, dice «Solo efectivo»; si no aceptan efectivo, «Sin efectivo»."),
    "marcas": ("Como la anterior, pero en lugar de «Tarjeta» van los logos chiquitos de las tarjetas que aceptan "
               "(Visa, Mastercard, American Express)."),
}

estudio = {
    "nombre": "pagos-que-mostrar",
    "app": APP,
    "preguntas": [
        {"id": "sirve_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " ¿Cuál de las `opciones` te sirve más para decidir si vas y cómo vas a pagar?"},
        {"id": "prefiere_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Es tu negocio; para la última opción tendrías que marcar qué tarjetas aceptas. ¿Cuál de las `opciones` prefieres?"},
        {"id": "efectivo_hecho_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto das por hecho que una fonda, taquería o puesto acepta efectivo sin que te lo digan?"},
        {"id": "solo_efectivo_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto te sirve saber antes de ir que un lugar es «solo efectivo»?"},
        {"id": "marcas_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto te importa saber qué marcas de tarjeta acepta un lugar (Visa, Mastercard, American Express) y no solo que acepta tarjeta?"},
        {"id": "vales_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tanto te importa saber si un lugar acepta vales o tarjeta de vales de comida (Edenred, Sí Vale)?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-pagos-que-mostrar-2026-12-17.json"))
