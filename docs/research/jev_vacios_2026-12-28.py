#!/usr/bin/env python3
"""Jev, 28 dic 2026: los vacíos de toda la app (still docs/design/refresh-vacios-2026-12-28.png). Parco: «a la izquierda o
centrado… no sé si deba ir tanto texto obvio». Dos preguntas aparte: dónde va (arriba a la izquierda o al centro) y cuánto
texto lleva (completo, sin la frase o solo un renglón). Uso: source ~/.zshrc && cd docs/research && python3 jev_vacios_2026-12-28.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

PANTALLA = ("Abres por primera vez una pantalla de la app que todavía no tiene nada: la lista de lugares que sigues (comensal) "
            "o tus menús guardados (negocio). En vez de la lista sale un aviso con un ícono delgado, un texto y una acción en "
            "letra naranja, sin botón grande. El resto de la pantalla queda vacía y oscura.")
APP = {
    "comensal": "Una app mexicana de celular que se llama «Patio»: ves en un mapa las fondas, taquerías y cafés de tu colonia y lo que sirven hoy. " + PANTALLA,
    "negocio": "Una app mexicana de celular que se llama «Patio»: tu negocio publica ahí su menú del día y la gente de la colonia lo ve en un mapa. " + PANTALLA,
}
LUGAR = {
    "izquierda": "El aviso va arriba, a la izquierda, donde empezaría la lista; abajo queda la pantalla vacía.",
    "centro": "El aviso va en medio de la pantalla, centrado; arriba y abajo queda pantalla vacía.",
}
TEXTO = {
    "completo": ("Cuatro renglones: «Aquí salen los lugares que sigues.» en blanco, «Todavía no sigues ninguno.» en gris, "
                 "una frase chica «Síguelos desde su ficha y te dicen qué hay hoy.» y la acción «Buscar algo rico»."),
    "sin_frase": ("Tres renglones: «Aquí salen los lugares que sigues.» en blanco, «Todavía no sigues ninguno.» en gris y "
                  "la acción «Buscar algo rico»."),
    "un_renglon": "Dos renglones: «Todavía no sigues ningún lugar.» y la acción «Buscar algo rico».",
}
estudio = {"nombre": "vacios", "app": APP, "preguntas": [
    {"id": "lugar_entender", "tipo": "elegir", "opciones": LUGAR,
     "texto": "¿Con cuál de las `opciones` entiendes más rápido qué va en esa pantalla?"},
    {"id": "lugar_gusto", "tipo": "elegir", "opciones": LUGAR,
     "texto": "¿Cuál de las `opciones` se ve más cuidada y menos como pantalla rota o a medias?"},
    {"id": "texto_hacer", "tipo": "elegir", "opciones": TEXTO,
     "texto": "¿Con cuál de las `opciones` sabes más rápido qué hacer para llenar la pantalla?"},
    {"id": "texto_obvio", "tipo": "elegir", "opciones": TEXTO,
     "texto": "¿Cuál de las `opciones` te sobra menos, sin decirte cosas obvias que ya sabías?"},
    {"id": "texto_vuelta", "tipo": "elegir", "opciones": TEXTO,
     "texto": "Es la tercera vez que entras y sigue vacía. ¿Cuál de las `opciones` te estorba menos?"},
    {"id": "obvio", "tipo": "escala",
     "texto": "Si una pantalla vacía te explica qué va ahí («Aquí salen los lugares que sigues»), ¿qué tanto te parece obvio o de más?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-vacios-2026-12-28.json"))
