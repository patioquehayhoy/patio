#!/usr/bin/env python3
"""Jev, 25 dic 2026. Parco, sobre el tip de la primera vez: «¿Como Apple pero más visual, sin puro texto? No sé si
spotlight o qué, que sea visual pues». Se miden cuatro formas del mismo tip, junto al botón que explica:
solo texto (Apple), con dibujo, con dibujo y el botón iluminado, y spotlight (todo oscuro menos el botón).
Uso: source ~/.zshrc && cd docs/research && python3 jev_tips_visuales_2026-12-25.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

AQUI = Path(__file__).parent
APP = ("Patio, una app mexicana de celular para ver qué hay hoy de comer cerca: fondas, taquerías y cafés publican su "
       "menú del día y la gente los sigue.")
MAPA = ("Abres Patio y estás en el mapa. Arriba están los botones Abierto, Filtros y Listas. Es la primera vez que entras "
        "desde que guardaste una lista de una amiga, y Patio te enseña, una sola vez, que con el botón Listas ves en el "
        "mapa solo los lugares de esa lista. ")
TIPS = {"texto": "Un globito blanco pegado al botón Listas, con su flechita, un título y una frase. El mapa sigue igual y lo puedes usar",
        "dibujo": "El mismo globito, con un dibujito arriba que enseña lo que pasa: eliges una lista y en el mapa salen sus lugares en naranja. El mapa sigue igual y lo puedes usar",
        "aro": "El globito con dibujito y, además, el botón Listas se ilumina con un aro naranja que late dos veces y se queda quieto. El mapa sigue igual y lo puedes usar",
        "spotlight": "Todo se oscurece menos el botón Listas, que queda iluminado, con el globito con dibujito debajo. Para seguir usando el mapa tocas Listas o la ✕"}
HOY = ("Tienes una fonda y usas Patio para publicar tu menú del día. Es la primera vez que abres la pantalla Hoy y Patio "
       "te enseña, una sola vez, que con «Partir del último» publicas el menú de hoy cambiando solo lo que no hay. ")
TIPS_NEGOCIO = {k: v.replace("botón Listas", "botón «Partir del último»").replace("eliges una lista y en el mapa salen sus lugares en naranja",
                                                                                   "tu menú de ayer y una palomita en lo que cambiaste")
                .replace("El mapa sigue igual y lo puedes usar", "Lo demás de la pantalla sigue igual y lo puedes usar")
                .replace("Para seguir usando el mapa", "Para seguir") for k, v in TIPS.items()}

estudio = {"nombre": "tips_visuales", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "tip_entiendo", "grupos": ["comensal"], "tipo": "elegir", "opciones": TIPS,
     "texto": MAPA + "Puede verse de cuatro formas: las `opciones`. ¿Con cuál entiendes más rápido qué hace el botón Listas?"},
    {"id": "tip_pruebo", "grupos": ["comensal"], "tipo": "elegir", "opciones": TIPS,
     "texto": MAPA + "Entre las `opciones`, ¿con cuál es más probable que de verdad toques Listas y lo pruebes?"},
    *[{"id": f"tip_estorba_{k}", "grupos": ["comensal"], "tipo": "escala",
       "texto": MAPA + f"Se ve así: {v}. Si solo querías ver qué hay abierto cerca, ¿qué tanto te estorba?"} for k, v in TIPS.items()],
    {"id": "tip_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": TIPS_NEGOCIO,
     "texto": HOY + "Puede verse de cuatro formas: las `opciones`. ¿Con cuál entiendes más rápido qué hace ese botón?"},
    {"id": "tip_negocio_estorba", "grupos": ["negocio"], "tipo": "escala",
     "texto": HOY + f"Se ve así: {TIPS_NEGOCIO['spotlight']}. Si abriste Hoy con prisa, a media comida, ¿qué tanto te estorba?"},
]}

if __name__ == "__main__":
    reporte(correr(estudio), str(AQUI / "jev-tips-visuales-2026-12-25.json"))
