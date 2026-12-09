#!/usr/bin/env python3
"""Jev, 5 dic 2026: el manifiesto, segunda vuelta.

En la primera (jev_opciones_2026-12-05.py) «dia» ganó en ganas (48 %) y «oficio» en
honestidad (49 %; 61 % en negocios), pero «oficio» fue también el más presumido (45 %).
Aquí «dia» contra «dia» con la línea de la clientela de «oficio». Mismos tres criterios.

Uso: source ~/.zshrc && cd docs/research && python3 jev_manifiesto_2026-12-05.py
"""
import importlib.util
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

# Los textos de la primera vuelta, del mismo archivo (su nombre lleva guiones).
_spec = importlib.util.spec_from_file_location("opciones", Path(__file__).parent / "jev_opciones_2026-12-05.py")
_opciones = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_opciones)
APP, MANIFIESTO = _opciones.APP, _opciones.MANIFIESTO

OPCIONES = {
    "dia": MANIFIESTO["dia"],
    "dia_clientela": ("Todos los días, alguien en tu colonia empieza a cocinar antes de que salga el sol. Conoce a su clientela por su nombre "
                      "y sabe quién pide la sopa sin cebolla. A mediodía, la ciudad entera se pregunta lo mismo. Patio está hecho para ese momento: "
                      "para saber qué hay hoy, cerca, antes de salir; para que quien cocina llegue a más gente con una foto; para que comer bien "
                      "sea parte de cualquier día. Hecho en la Ciudad de México."),
}

estudio = {
    "nombre": "manifiesto",
    "app": APP,
    "preguntas": [
        {"id": "ganas", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": OPCIONES,
         "texto": "Este texto presenta la app. ¿Con cuál de las `opciones` te dan más ganas de usarla?"},
        {"id": "honesto", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": OPCIONES,
         "texto": "¿Cuál de las `opciones` se siente más honesta?"},
        {"id": "presumido", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": OPCIONES,
         "texto": "¿Cuál de las `opciones` se siente más exagerada o presumida?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-manifiesto-2026-12-05.json"))
