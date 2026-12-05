#!/usr/bin/env python3
"""Jev, 4 dic 2026: ¿qué debe verse en «Qué tan lleno» cuando todavía no hay datos?

Parco: «Qué tan lleno» debe ser 100 % automático (visitas reales de una parte de los
celulares, sin preguntar nada). Al lanzar casi ningún lugar tendrá datos: ¿qué se ve?
Opciones con su costo; un criterio por pregunta.

Uso: source ~/.zshrc && cd docs/research && python3 jev_lleno_sin_datos_2026-12-04.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cocinas económicas cercanas. La página de cada lugar trae su menú del día, "
       "reseñas, horario y un mapita. Cuando hay suficientes visitas, trae también una tarjeta «Qué tan lleno» con barras por hora, como la de Google Maps, "
       "que se calcula sola con visitas reales, sin preguntarle nada a nadie. Muchos lugares todavía no tienen suficientes visitas.")

VACIO = {
    "nada": "La tarjeta no aparece: la página pasa del horario directo al mapita. No ocupa espacio.",
    "honesto": "Aparece una tarjeta de un renglón que dice «Todavía no sabemos qué tan lleno se pone». Ocupa un renglón.",
    "zona": "Aparece una tarjeta con lo que pasa en lugares parecidos de la zona: «Las fondas de por aquí suelen llenarse de 2 a 4 pm». No es de este lugar. Ocupa dos renglones.",
    "barras_vacias": "Aparece la tarjeta con las barras en gris claro, vacías, y abajo «Pocas visitas todavía». Ocupa el mismo espacio que la tarjeta llena.",
}

estudio = {
    "nombre": "lleno-sin-datos",
    "app": APP,
    "preguntas": [
        {"id": "decidir", "grupos": ["comensal"], "tipo": "elegir", "opciones": VACIO,
         "texto": "Vas a comer en 15 minutos y abres la página de una fonda que todavía no tiene visitas suficientes. ¿Con cuál de las `opciones` decides más rápido si vas?"},
        {"id": "confiar", "grupos": ["comensal"], "tipo": "elegir", "opciones": VACIO,
         "texto": "Pensando solo en si le crees al resto de la app (menú, horario, reseñas), ¿con cuál de las `opciones` le crees más?"},
        {"id": "equivocarse", "grupos": ["comensal"], "tipo": "elegir", "opciones": VACIO,
         "texto": "¿Con cuál de las `opciones` es más fácil que creas algo que no es cierto sobre este lugar?"},
        {"id": "roto", "grupos": ["comensal"], "tipo": "elegir", "opciones": VACIO,
         "texto": "¿Con cuál de las `opciones` pensarías que la app está incompleta o que algo falló?"},
        {"id": "negocio_prefiere", "grupos": ["negocio"], "tipo": "elegir", "opciones": VACIO,
         "texto": "Tu negocio todavía no tiene visitas suficientes. ¿Cuál de las `opciones` prefieres que vean tus clientes en la página de tu lugar?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-lleno-sin-datos-2026-12-04.json"))
