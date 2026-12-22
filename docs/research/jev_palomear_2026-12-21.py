#!/usr/bin/env python3
"""Jev, 21 dic 2026: ¿sirve palomear lo de hoy? Parco duda tras ver «Lo de hoy»: solo se palomea
y no se puede corregir un platillo. Cuatro maneras de poner el menú diario, cada una con lo que
cuesta (la lectura del 20 dic no lo decía y el recetario ganó sin costo). Solo negocios.
Uso: source ~/.zshrc && cd docs/research && python3 jev_palomear_2026-12-21.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente "
                "cercana lo ve en un mapa."),
    "comensal": "Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas.",
}

MANERAS = {
    "palomear": ("Ves la lista de todos los platillos que has hecho, con lo de la última vez ya palomeado; tocas cada uno "
                 "para ponerlo o quitarlo y publicas. Para cambiar un precio o un nombre, o poner algo que nunca has hecho, "
                 "tienes que abrir otra pantalla y escribirlo ahí."),
    "editar": ("Se abre tu último menú tal como lo publicaste; borras lo que no hay, tocas un precio o un nombre para "
               "cambiarlo y escribes lo nuevo en un renglón vacío, todo en la misma pantalla. Cada cambio lo tecleas."),
    "foto": ("Le tomas foto al pizarrón o la hoja donde ya escribes el menú del día y la app lo convierte en menú en unos "
             "20 segundos; revisas lo que leyó, corriges si se equivocó y publicas. Primero tienes que tener el pizarrón escrito."),
    "mensaje": ("Escribes o dices en voz alta lo de hoy como un mensaje de WhatsApp («hoy hay sopa de fideo, arroz, mole con "
                "pollo, comida a 85») y la app lo acomoda en menú; revisas lo que entendió, corriges y publicas."),
}

estudio = {
    "nombre": "palomear",
    "app": APP,
    "preguntas": [
        {"id": "rapidez", "grupos": ["negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Son las 11 de la mañana y tienes que poner lo de hoy antes de que llegue la gente. ¿Con cuál de las `opciones` lo harías más rápido todos los días?"},
        {"id": "sin_error", "grupos": ["negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Lo que más te importa es no publicar algo que hoy no hay o un precio viejo. ¿Con cuál de las `opciones` te equivocas menos?"},
        {"id": "precio", "grupos": ["negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Hoy subiste la comida de 85 a 90 pesos y cambiaste un guisado. ¿Con cuál de las `opciones` haces esos dos cambios más fácil?"},
        {"id": "usaria", "grupos": ["negocio"], "tipo": "elegir", "opciones": MANERAS,
         "texto": "Piensa en tu negocio tal como es. ¿Cuál de las `opciones` seguirías usando después de un mes?"},
        {"id": "cambia", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tanto cambia lo que vendes de un día a otro (guisados, precios, especiales)?"},
        {"id": "repite", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tanto repites los mismos platillos de una semana a otra, con el mismo nombre y precio?"},
        {"id": "ya_escribe", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tanto ya escribes cada día tu menú en un pizarrón, una hoja o un mensaje para tus clientes?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-palomear-2026-12-21.json"))
