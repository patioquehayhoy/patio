#!/usr/bin/env python3
"""Jev, 5 dic 2026: reloj de 12 o de 24 horas, preguntado directo.

En jev_opciones_2026-12-05.py se preguntó cuál se lee más rápido: «1 pm» 71 %,
«13:00» 11 %, la mezcla de hoy 18 %. Parco pidió preguntar la preferencia tal cual:
¿la gente prefiere ver la hora como reloj de 12 o de 24 horas? Solo esas dos.

Uso: source ~/.zshrc && cd docs/research && python3 jev_hora_2026-12-05.py
"""
import importlib.util
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

# El contexto de la app, del archivo de opciones (su nombre lleva guiones).
_spec = importlib.util.spec_from_file_location("opciones", Path(__file__).parent / "jev_opciones_2026-12-05.py")
_opciones = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_opciones)
APP = _opciones.APP

RELOJ = {
    "doce": "Reloj de 12 horas: «Abre a la 1 pm · Cierra a las 11 pm», «Se llena de 2 a 3 pm», «Mañana abre a las 8:30 am».",
    "veinticuatro": "Reloj de 24 horas: «Abre 13:00 · Cierra 23:00», «Se llena de 14:00 a 15:00», «Mañana abre a las 8:30».",
}

estudio = {
    "nombre": "hora",
    "app": APP,
    "preguntas": [
        {"id": "prefiere", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": RELOJ,
         "texto": "En la app, ¿cómo prefieres ver las horas? Elige una de las `opciones`."},
        {"id": "celular", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": RELOJ,
         "texto": "¿Cuál de las `opciones` se parece más a como tienes la hora en tu celular?"},
        {"id": "error", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": RELOJ,
         "texto": "¿Con cuál de las `opciones` sería más fácil equivocarte y llegar cuando ya cerró?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hora-2026-12-05.json"))
