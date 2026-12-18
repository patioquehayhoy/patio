#!/usr/bin/env python3
"""Jev, 17 dic 2026 (segunda vuelta): cómo se llega a la CLABE en la ficha. Parco: la flechita junto a
los íconos parecía abrir los íconos; ¿caja siempre a la vista, tocar el ícono y que se descubra,
ícono en naranja o un botón «Transferir» junto a «Seguir»?
Uso: source ~/.zshrc && cd docs/research && python3 jev_cuenta_en_ficha_2026-12-17.py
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

FICHA = ("Arriba de la ficha va el nombre del lugar y un botón «Seguir». Más abajo hay un renglón chico: a la "
         "izquierda el horario, al centro tres íconos grises de pago (billete, tarjeta y flechas de transferencia) "
         "y a la derecha «Abrió en 1998». El negocio puso su CLABE para que quien ya comió le pague por "
         "transferencia.")

FORMA = {
    "siempre": ("Debajo de ese renglón hay una caja siempre a la vista: «Transferencia · CLABE Banorte», el número en "
                "grande, a nombre de quién y un botón gris «Copiar». No hay que abrir nada."),
    "tocar_icono": ("No se ve nada más: los íconos siguen grises y sin flechita. Si tocas el ícono de transferencia, "
                    "se abre ahí debajo la caja con la CLABE, a nombre de quién y «Copiar»."),
    "icono_naranja": ("El ícono de transferencia va en naranja (los otros dos en gris), sin flechita. Al tocarlo se "
                      "abre ahí debajo la caja con la CLABE, a nombre de quién y «Copiar»."),
    "boton_transferir": ("Junto a «Seguir», arriba, hay un botón gris «Transferir» del mismo tamaño. Al tocarlo se "
                         "abre ahí mismo la caja con la CLABE, a nombre de quién y «Copiar»."),
}

estudio = {
    "nombre": "cuenta-en-ficha",
    "app": APP,
    "preguntas": [
        {"id": "encuentra_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Ya comiste y quieres pagar. ¿Con cuál de las `opciones` llegas más rápido a copiar la CLABE?"},
        {"id": "solo_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Es la primera vez y nadie te explica nada. ¿Con cuál de las `opciones` descubrirías tú solo cómo pagar por transferencia?"},
        {"id": "estorba_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Casi siempre abres la ficha para ver qué hay hoy, no para pagar. ¿Cuál de las `opciones` estorba menos?"},
        {"id": "prefiere_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": FORMA,
         "texto": FICHA + " Es tu negocio y le dices al cliente «búscame en la app y ahí está mi cuenta». ¿Cuál de las `opciones` quieres?"},
        {"id": "descubre_gris_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": FICHA + " Si los tres íconos se ven iguales, grises y sin flechita, ¿qué tan probable es que se te ocurra tocar el de transferencia para ver la cuenta?"},
        {"id": "descubre_naranja_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": FICHA + " Si el ícono de transferencia va en naranja y los otros en gris, ¿qué tan probable es que se te ocurra tocarlo para ver la cuenta?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-cuenta-en-ficha-2026-12-17.json"))
