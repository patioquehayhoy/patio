#!/usr/bin/env python3
"""Jev, 28 dic 2026: las barritas de las gráficas (still docs/design/barritas-2026-12-28.png). Hoy cada hora trae tres
barritas que repiten el mismo número; Parco prefiere la B (cada 30 min) pero duda si es lo mejor para la gente.
Uso: source ~/.zshrc && cd docs/research && python3 jev_barritas_2026-12-28.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular que se llama «Patio»: ves en un mapa las fondas, taquerías y cafés de tu colonia y lo "
                 "que sirven hoy. En la ficha de cada lugar hay una gráfica de barras «Qué tan lleno»: de 9:00 a 19:00, qué tan "
                 "lleno suele estar a cada hora, sin números, y una barra naranja en la hora de ahora."),
    "negocio": ("Una app mexicana de celular que se llama «Patio»: tu negocio publica ahí su menú del día y la gente de la colonia lo "
                "ve en un mapa. En la pantalla «Hoy» hay una gráfica de barras «Cuándo te buscan»: de 9:00 a 19:00, cuántas personas "
                "abrieron tu ficha a cada hora, comparado con un día normal, y la hora de ahora en naranja. Si pones el dedo en una "
                "barra, te dice el número de personas de ese rato."),
}
OPCIONES = {
    "A_por_hora": "Una barra por hora: diez barras anchas. Con el dedo: «13:00 a 14:00 · 22 personas».",
    "B_cada_30": "Dos barras por hora, una por cada media hora: veinte barras delgadas. Con el dedo: «13:00 a 13:30 · 22 personas».",
    "C_cada_20": "Tres barritas por hora, una por cada 20 minutos: treinta barritas muy delgadas. Con el dedo: «13:00 a 13:20 · 22 personas».",
}
estudio = {"nombre": "barritas", "app": APP, "preguntas": [
    {"id": "se_entiende", "tipo": "elegir", "opciones": OPCIONES,
     "texto": "¿Con cuál de las `opciones` entiendes la gráfica más rápido, de un vistazo?"},
    {"id": "decidir_negocio", "tipo": "elegir", "opciones": OPCIONES, "grupos": ["negocio"],
     "texto": "¿Con cuál de las `opciones` decides mejor a qué hora tener lista la comida o publicar tu menú?"},
    {"id": "decidir_comensal", "tipo": "elegir", "opciones": OPCIONES, "grupos": ["comensal"],
     "texto": "¿Con cuál de las `opciones` decides mejor a qué hora ir para encontrar lugar?"},
    {"id": "media_hora_importa", "tipo": "escala",
     "texto": "¿Qué tanto te importa saber si la gente llega a la 1:00 o a la 1:30, y no solo «entre 1 y 2»?"},
    {"id": "zoom", "tipo": "escala",
     "texto": "¿Qué tan útil te sería poder acercar la gráfica con dos dedos, como una foto, para ver más detalle?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-barritas-2026-12-28.json"))
