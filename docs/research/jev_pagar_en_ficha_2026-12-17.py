#!/usr/bin/env python3
"""Jev, 17 dic 2026: dónde va «pagar con transferencia» en la ficha (abrir ahí, ícono que se toca o renglón aparte).
Uso: source ~/.zshrc && cd docs/research && python3 jev_pagar_en_ficha_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve. Cada negocio tiene su ficha: nombre, estrellas, horario, formas de pago y menú."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y puestos cercanos. "
                 "Cada lugar tiene su ficha: nombre, estrellas, horario, formas de pago y menú."),
}

FICHA = ("En la ficha, debajo del nombre, hay un renglón chico: a la izquierda el horario con una flechita hacia abajo "
         "(al tocarlo se abre el horario de la semana ahí mismo), al centro tres íconos grises de pago (billete, tarjeta "
         "y flechas de transferencia) y a la derecha «Abrió en 1998». Queremos que quien ya comió pueda copiar la CLABE "
         "del negocio para pagarle por transferencia.")

FORMA = {
    "abre_ahi": ("Los tres íconos de pago llevan una flechita hacia abajo, igual que el horario. Al tocarlos se abre ahí "
                 "mismo la lista: Efectivo, Tarjeta y Transferencia con la CLABE, el botón «Copiar» y a nombre de quién. "
                 "Al tocar otra vez se cierra."),
    "icono_naranja": ("Solo el ícono de transferencia va en naranja. Al tocarlo se abre debajo la CLABE con «Copiar» y a nombre de quién."),
    "renglon": ("Debajo del renglón de horario y pagos aparece un renglón nuevo «Pagar con transferencia ›» que abre otra "
                "pantalla con la CLABE, «Copiar» y a nombre de quién."),
    "boton": ("Un botón gris «Pagar» del mismo tamaño que los demás botones de la ficha, junto a «Seguir». Abre la CLABE con «Copiar»."),
}

estudio = {
    "nombre": "pagar-en-ficha",
    "app": APP,
    "preguntas": [
        {"id": "encuentra_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Ya comiste y quieres pagar. ¿Con cuál de las `opciones` encuentras más rápido la cuenta?"},
        {"id": "limpia_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Casi siempre abres la ficha para ver qué hay hoy, no para pagar. ¿Cuál de las `opciones` estorba menos?"},
        {"id": "prefiere_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Es tu negocio. ¿Cuál de las `opciones` quieres que vean tus clientes?"},
        {"id": "adivina_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": FICHA + " Si los íconos de pago llevan una flechita hacia abajo como el horario, ¿qué tan claro te queda que al tocarlos se abre algo?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-pagar-en-ficha-2026-12-17.json"))
