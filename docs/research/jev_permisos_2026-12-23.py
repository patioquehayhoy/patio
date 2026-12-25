#!/usr/bin/env python3
"""Jev, 23 dic 2026: íconos de la pantalla «Permisos» de la bienvenida (A hoy, B como Leica, C recuadro + palomita)
y si el título y la frase van al centro o a la izquierda. Stills: docs/design/permisos-iconos-2026-12-23.png y
permisos-c-estados-2026-12-23.png. Uso: source ~/.zshrc && cd docs/research && python3 jev_permisos_2026-12-23.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas y taquerías cercanas. Al abrirla por primera vez, "
       "después de unas fotos de bienvenida, sale la pantalla «Permisos» con dos renglones que se tocan para dar cada "
       "permiso: Ubicación («Para mostrarte lo que hay cerca») y Notificaciones («Para avisarte cuando publican tus "
       "lugares»). Cada renglón tiene a la izquierda un ícono (un pin, una campana).")
ICONOS = {
    "a": ("El ícono va en un recuadro gris. Al dar el permiso, el recuadro se vuelve blanco y el ícono cambia por una "
          "palomita. Si lo niegas, solo cambia el texto gris a «Actívalo en Ajustes»."),
    "b": ("El ícono va suelto, sin recuadro. Al dar el permiso aparece una palomita naranja a la derecha y el ícono se "
          "queda. Si lo niegas, dice «No la diste» y a la derecha «Ajustes ›», que abre los ajustes del teléfono."),
    "c": ("El ícono va en un recuadro gris. Al dar el permiso aparece una palomita naranja a la derecha y el ícono se "
          "queda. Si lo niegas, dice «No la diste» y a la derecha «Ajustes ›», que abre los ajustes del teléfono."),
}
ALINEA = {
    "centro": "El título «Permisos» y la frase de abajo van centrados, arriba de los renglones.",
    "izquierda": "El título «Permisos» y la frase de abajo van a la izquierda, alineados con los íconos de los renglones.",
}
estudio = {"nombre": "permisos", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "iconos_claro", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": ICONOS,
     "texto": "Ya diste la ubicación y no las notificaciones. ¿Con cuál de las `opciones` sabes más rápido cuál diste y cuál falta?"},
    {"id": "negado", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": ICONOS,
     "texto": "Negaste las notificaciones por error. ¿Con cuál de las `opciones` sabes mejor qué hacer para activarlas?"},
    {"id": "alineacion", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": ALINEA,
     "texto": "¿Con cuál de las `opciones` lees más fácil la pantalla?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-permisos-2026-12-23.json"))
