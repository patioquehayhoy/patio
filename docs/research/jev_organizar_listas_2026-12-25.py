#!/usr/bin/env python3
"""Jev, 25 dic 2026: arriba del panel de Listas. Parco: «el botón de organizar o la palabra podríamos ponerla
con puntitos… siento que está muy escondido el botón de + para crear lista y es de las más relevantes…
organizar pues meh, es segundo plano, quizá hasta quitarlo; audita con Apple y Jev».
Hoy: ✕ · Listas · «Organizar» (palabra en gris) y «+» (ícono, sin palabra).
Still: docs/design/organizar-listas-2026-12-25.png.
Uso: source ~/.zshrc && cd docs/research && python3 jev_organizar_listas_2026-12-25.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import PANEL, correr, reporte  # noqa: E402

COMENSAL = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y bares cercanos. En el mapa, el "
            "botón «Listas» abre un panel con tus listas de lugares (por ejemplo «Para el antojo» o «Fondas de la "
            "semana»); tocar una enseña en el mapa solo sus lugares. Cada lista tiene a su derecha tres puntitos «···» "
            "con sus opciones (ver la lista, compartirla, renombrarla, borrarla). Arriba del panel, al centro, dice "
            "«Listas» y a la izquierda hay una ✕ para cerrarlo.")

ARRIBA = {
    "hoy": "Arriba a la derecha, la palabra «Organizar» en gris y junto a ella un «+» en gris, sin palabra. «Organizar» abre un modo para elegir varias listas y fijarlas, compartirlas o borrarlas juntas; el «+» crea una lista nueva.",
    "a": "Arriba a la derecha, dos íconos en gris, sin palabras: tres puntitos «···» y un «+». Los tres puntitos abren un menú con «Seleccionar listas», para fijar, compartir o borrar varias juntas; el «+» crea una lista nueva.",
    "b": "Arriba a la derecha, un solo «+» en naranja, sin palabra, que crea una lista nueva. Para fijar, compartir o borrar varias listas juntas, abres los tres puntitos «···» de cualquier lista y eliges «Seleccionar varias».",
    "c": "Arriba a la derecha, «+ Nueva lista» en naranja, con su palabra, que crea una lista nueva. Para fijar, compartir o borrar varias listas juntas, abres los tres puntitos «···» de cualquier lista y eliges «Seleccionar varias».",
}

estudio = {"nombre": "organizar_listas", "app": {"comensal": COMENSAL}, "preguntas": [
    {"id": "crear", "grupos": ["comensal"], "tipo": "elegir", "opciones": ARRIBA,
     "texto": "Quieres armar una lista nueva para guardar las taquerías que te recomendaron. Abres el panel de Listas. ¿Con cuál de las `opciones` encuentras más rápido cómo crearla?"},
    {"id": "entender", "grupos": ["comensal"], "tipo": "elegir", "opciones": ARRIBA,
     "texto": "Es la primera vez que abres el panel de Listas. ¿Con cuál de las `opciones` entiendes mejor, sin tener que probar, qué hace lo que hay arriba?"},
    {"id": "borrar_varias", "grupos": ["comensal"], "tipo": "elegir", "opciones": ARRIBA,
     "texto": "Tienes 8 listas y quieres borrar 3 viejas de una vez. ¿Con cuál de las `opciones` lo logras con menos problemas?"},
    {"id": "frecuencia", "grupos": ["comensal"], "tipo": "escala",
     "texto": "Tienes 8 listas de lugares en la app. ¿Qué tanto necesitarías elegir varias listas a la vez para fijarlas hasta arriba, compartirlas juntas o borrarlas juntas?"},
]}
if __name__ == "__main__":
    # Las listas son de quien come: los negocios no las ven.
    comensales = [pid for pid, persona in PANEL.items() if persona["grupo"] == "comensal"]
    reporte(correr(estudio, personas=comensales), str(Path(__file__).parent / "jev-organizar-listas-2026-12-25.json"))
