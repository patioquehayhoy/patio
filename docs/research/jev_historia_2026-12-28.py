#!/usr/bin/env python3
"""Jev, 28 dic 2026: la historia del lugar (still docs/design/historia-del-lugar-2026-12-28.png). Parco quiere la B (por
años) y pregunta cuál es menos tediosa. Uso: source ~/.zshrc && cd docs/research && python3 jev_historia_2026-12-28.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

PANTALLA = ("En la ficha de cada lugar dice «Abrió en 1998». Si el negocio escribió su historia, al tocarlo se abre una "
            "pantalla completa con esa historia y sus fotos. Es opcional: el negocio la escribe cuando quiera, en «Editar mi negocio».")
APP = {
    "comensal": "Una app mexicana de celular que se llama «Patio»: ves en un mapa las fondas, taquerías y cafés de tu colonia y lo que sirven hoy. " + PANTALLA,
    "negocio": "Una app mexicana de celular que se llama «Patio»: tu negocio publica ahí su menú del día y la gente de la colonia lo ve en un mapa. " + PANTALLA,
}
VER = {
    "A_nota": ("Una nota: el título «Desde 1998», una foto grande y luego el texto corrido, como lo cuenta el dueño "
               "(«Empezamos con cuatro mesas en la cochera de mi mamá, en la Obregón…»), con otra foto en medio."),
    "B_anios": ("Por años: el título «Desde 1998» y debajo cada momento con su año grande, dónde fue y dos renglones: "
                "«1998 · Cochera en la Obregón», «2009 · La esquina de siempre», «2020 · Cocina Lupita», cada uno con su foto."),
}
ESCRIBIR = {
    "A_nota": ("Una nota: un solo cuadro de texto donde escribes la historia como la contarías, de corrido, y si quieres "
               "agregas fotos en medio. Se guarda solo."),
    "B_anios": ("Por años: agregas cada momento por separado; en cada uno pones el año, dónde fue, dos renglones y una foto. "
                "Agregas tantos momentos como quieras. Se guarda solo."),
}
estudio = {"nombre": "historia", "app": APP, "preguntas": [
    {"id": "ganas_de_ir", "tipo": "elegir", "opciones": VER, "grupos": ["comensal"],
     "texto": "¿Con cuál de las `opciones` te dan más ganas de ir a ese lugar?"},
    {"id": "se_lee", "tipo": "elegir", "opciones": VER,
     "texto": "¿Cuál de las `opciones` lees completa con más gusto, sin que te dé flojera?"},
    {"id": "menos_tedioso", "tipo": "elegir", "opciones": ESCRIBIR, "grupos": ["negocio"],
     "texto": "Eres el dueño. ¿Cuál de las `opciones` te da menos flojera de llenar?"},
    {"id": "la_llenarias", "tipo": "elegir", "opciones": ESCRIBIR, "grupos": ["negocio"],
     "texto": "Siendo honesto, ¿con cuál de las `opciones` sí la llenarías este mes y no la dejarías para después?"},
    {"id": "fotos", "tipo": "escala", "grupos": ["negocio"],
     "texto": "¿Qué tan fácil te sería juntar una foto de cada época de tu negocio (cuando abrió, cuando cambió de lugar, hoy)?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-historia-2026-12-28.json"))
