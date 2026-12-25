#!/usr/bin/env python3
"""Jev, 25 dic 2026: las notas de las listas. Parco: «el hecho de poder hacer una lista es crear una nota de
lugares curados, leer notas de personas sobre sus intereses… debemos darle su jerarquía, aun cuando no sé qué %
escribiría una gran nota, o si serían la parte dura de foodies». Hoy la descripción existe (240 letras) pero no
hay dónde escribirla. Still: docs/design/descripcion-de-lista-2026-12-25.png.
Uso: source ~/.zshrc && cd docs/research && python3 jev_notas_listas_2026-12-25.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

COMENSAL = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y bares cercanos. Puedes guardar "
            "lugares en listas tuyas (por ejemplo «Para el antojo» o «Fondas de la semana») y dejarlas privadas o "
            "ponerlas en tu perfil, como en Instagram, para que otras personas las vean y las guarden. Una lista lleva "
            "su nombre, sus lugares y, si quieres, una nota tuya que dice de qué va.")
NEGOCIO = ("Una app mexicana de celular donde los negocios de comida (fondas, cocinas económicas, taquerías) publican "
           "su menú del día y la gente los encuentra en un mapa. Las personas guardan lugares en listas que pueden "
           "poner en su perfil para que otros las vean, con una nota que dice de qué va la lista.")

LARGO = {
    "a": "Una frase corta, de unas 10 palabras.",
    "b": "Dos o tres frases, de unas 40 palabras.",
    "c": "Un párrafo completo, de unas 45 palabras: lo más que deja la app.",
    "d": "No le escribiría nota.",
}
INVITAR = {
    "a": "Nadie te lo pide: si quieres, la escribes desde el menú «···» de la lista, en «Editar». Cero pasos extra.",
    "b": "Al crear la lista, debajo del nombre hay un segundo renglón opcional, «de qué va». Un renglón más al crearla; puedes dejarlo vacío.",
    "c": "Cuando tu lista ya tiene 3 lugares, la app te sugiere una sola vez, arriba de la lista, «Cuenta de qué va», con un botón para escribirla. Un aviso, una vez.",
    "d": "Al poner la lista en tu perfil o al compartirla, si no tiene nota, la app te pregunta si quieres escribirle una antes. Una pregunta más; puedes saltarla.",
}
VER = {
    "a": "En el perfil, cada lista muestra su nombre, debajo su nota completa en gris y luego las fotitos de sus lugares. Una lista con nota larga ocupa hasta 5 renglones más.",
    "b": "En el perfil, cada lista muestra solo su nombre y las fotitos de sus lugares; la nota se lee al abrir la lista. Todas ocupan lo mismo.",
    "c": "En el perfil, cada lista muestra su nombre, los primeros 2 renglones de su nota y las fotitos; «más» la abre completa. Ocupa hasta 2 renglones más.",
}

estudio = {"nombre": "notas_listas", "app": {"comensal": COMENSAL, "negocio": NEGOCIO}, "preguntas": [
    {"id": "escribir", "grupos": ["comensal"], "tipo": "escala",
     "texto": "Armaste en la app una lista con 8 lugares que te gustan y la vas a poner en tu perfil. Escribirle una nota de de qué va te toma un minuto y es opcional. ¿Qué tanto le escribirías esa nota?"},
    {"id": "escribir_lugar", "grupos": ["comensal"], "tipo": "escala",
     "texto": "En esa misma lista, cada lugar puede llevar una nota corta tuya de por qué está ahí (por ejemplo «el pozole de los jueves»). Te toma unos segundos por lugar y es opcional. ¿Qué tanto escribirías esas notas?"},
    {"id": "leer", "grupos": ["comensal"], "tipo": "escala",
     "texto": "Abres en la app la lista de otra persona, con 8 lugares. ¿Qué tanto te ayuda a decidir a dónde ir que la lista traiga una nota, escrita por ella, de de qué va?"},
    {"id": "leer_lugar", "grupos": ["comensal"], "tipo": "escala",
     "texto": "En esa lista de otra persona, ¿qué tanto te ayuda a decidir a dónde ir que cada lugar traiga una nota corta de por qué está ahí?"},
    {"id": "largo", "grupos": ["comensal"], "tipo": "elegir", "opciones": LARGO,
     "texto": "Si a una lista tuya de lugares le escribieras una nota de de qué va, ¿cuál de las `opciones` se parece más a lo que de verdad escribirías?"},
    {"id": "invitar", "grupos": ["comensal"], "tipo": "elegir", "opciones": INVITAR,
     "texto": "Estas son formas en que la app podría pedirte la nota de tu lista. ¿Con cuál de las `opciones` es más probable que de verdad la escribas?"},
    {"id": "estorbo", "grupos": ["comensal"], "tipo": "elegir", "opciones": INVITAR,
     "texto": "Estas son formas en que la app podría pedirte la nota de tu lista. Cuando solo quieres guardar lugares rápido, ¿con cuál de las `opciones` sientes que la app te estorba menos?"},
    {"id": "ver", "grupos": ["comensal"], "tipo": "elegir", "opciones": VER,
     "texto": "Abres el perfil de una persona que tiene 5 listas. ¿Con cuál de las `opciones` decides más rápido cuál lista abrir?"},
    {"id": "clientes", "grupos": ["negocio"], "tipo": "escala",
     "texto": "Una persona puso tu negocio en una lista de su perfil, con una nota que dice por qué le gusta (por ejemplo «el mejor pozole de la colonia, los jueves»), y otras personas ven esa lista. ¿Qué tanto crees que eso te trae clientes nuevos?"},
    {"id": "enterarse", "grupos": ["negocio"], "tipo": "escala",
     "texto": "¿Qué tanto te gustaría que la app te avisara cuando alguien pone tu negocio en una lista que otras personas ven?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-notas-listas-2026-12-25.json"))
