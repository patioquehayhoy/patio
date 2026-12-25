#!/usr/bin/env python3
"""Jev, 25 dic 2026. Parco:
- Las caras de una lista: «cuando dice al lado del autor "3 y más siguen estos lugares"… ¿no deberíamos poner el
  carácter +? ¿o un círculo de número al lado de las personas que indique +? Y lo de "siguen estos lugares" no sé…
  sintetizar info». Se miden cuatro formas del renglón.
- El horario de la ficha: «para que no haya tanto hueco entre el día y el horario, ¿podríamos meter una descripción,
  "miércoles de pozole" o algún ícono…? o mejor lo dejamos así». Patio lo sacaría solo de los menús que publica
  el negocio (nunca se le pregunta).
Uso: source ~/.zshrc && cd docs/research && python3 jev_caras_horario_2026-12-25.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

AQUI = Path(__file__).parent
APP = ("Patio, una app mexicana de celular para ver qué hay hoy de comer cerca: fondas, taquerías y cafés publican su "
       "menú del día y la gente los sigue.")
LISTA = ("En Patio abres la lista «Fondas de la Narvarte» que armó Caro M. Debajo de su nombre hay un renglón con las "
         "caritas de tres personas que tú sigues y que también siguen esos lugares; en total son cinco personas. ")
CARAS = {"a": "Las tres caritas y, junto, un circulito con «+2». Sin texto",
         "b": "Las tres caritas, un circulito con «+2» y el texto «los siguen»",
         "c": "Las tres caritas y el texto «Los siguen Ana, Luis y 3 más», como «Seguido por…» en Instagram",
         "d": "Las tres caritas y el texto «Ana, Luis y 3 más siguen estos lugares»"}
HORARIO = ("En la ficha de una fonda, el horario de la semana va en una caja: el día a la izquierda («Miércoles») y la "
           "hora a la derecha («8:00 – 17:00»). En medio queda espacio vacío. ")

estudio = {"nombre": "caras_horario", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "caras_entiendo", "grupos": ["comensal"], "tipo": "elegir", "opciones": CARAS,
     "texto": LISTA + "Ese renglón puede verse de cuatro formas: las `opciones`. ¿Con cuál entiendes más rápido quiénes son y por qué están ahí?"},
    {"id": "caras_confio", "grupos": ["comensal"], "tipo": "elegir", "opciones": CARAS,
     "texto": LISTA + "Entre las `opciones`, ¿con cuál te dan más ganas de ir a esos lugares?"},
    {"id": "caras_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": CARAS,
     "texto": "Un cliente armó una lista con tu fonda en Patio. Debajo de su nombre, a quien la abre le sale un renglón "
              "con las caritas de personas que sigue y que también siguen esos lugares. Entre las `opciones`, ¿con cuál "
              "crees que más gente iría a tu fonda?"},
    *[{"id": f"caras_pensar_{k}", "grupos": ["comensal"], "tipo": "escala",
       "texto": LISTA + f"El renglón dice: {v}. ¿Qué tanto te pone a pensar qué significa?"} for k, v in CARAS.items()],
    {"id": "horario_dia", "grupos": ["comensal"], "tipo": "escala",
     "texto": HORARIO + "Si en ese espacio, junto al día, dijera lo que suele haber ese día («Pozole», «Mariscos»), sacado "
                        "de los menús que la fonda publicó las últimas semanas, ¿qué tanto te serviría?"},
    {"id": "horario_hueco", "grupos": ["comensal"], "tipo": "escala",
     "texto": HORARIO + "¿Qué tanto te molesta ese espacio vacío entre el día y la hora?"},
    {"id": "horario_negocio", "grupos": ["negocio"], "tipo": "escala",
     "texto": HORARIO.replace("una fonda", "tu negocio") + "Si Patio pusiera solo, junto al día, lo que sueles servir ese "
              "día («Pozole»), sacado de los menús que publicaste, sin preguntarte nada, ¿qué tanto lo querrías?"},
    {"id": "horario_error", "grupos": ["negocio"], "tipo": "escala",
     "texto": "Si Patio pusiera junto al miércoles «Pozole» porque lo serviste tres miércoles seguidos, y este miércoles no "
              "hay, ¿qué tanto te preocuparía que un cliente llegue esperándolo?"},
]}

if __name__ == "__main__":
    reporte(correr(estudio), str(AQUI / "jev-caras-horario-2026-12-25.json"))
