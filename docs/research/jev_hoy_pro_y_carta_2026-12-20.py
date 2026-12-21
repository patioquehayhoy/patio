#!/usr/bin/env python3
"""Jev, 20 dic 2026: (1) qué de la gráfica de vistas va gratis y qué en Pro, pensando en el arranque;
(2) si «Se acabó» se puede marcar también en platillos de la carta.
Uso: source ~/.zshrc && cd docs/research && python3 jev_hoy_pro_y_carta_2026-12-20.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente "
                "cercana lo ve en un mapa. Es gratis; hay un plan Pro de $99 al mes con más herramientas. La primera "
                "pantalla del negocio, «Hoy», dice cuánta gente abrió su ficha y lo que pasó en el día."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas, "
                 "con su menú del día y su carta (lo que venden siempre)."),
}

GRAFICA = {
    "todo_gratis": "Gratis ves una gráfica de a qué hora te abrieron hoy, comparada con un día normal, y qué día y hora te buscan más.",
    "hoy_gratis": "Gratis ves la gráfica de a qué hora te abrieron hoy. La comparación con un día normal y qué día y hora te buscan más son del plan Pro.",
    "todo_pro": "Gratis solo ves cuánta gente te abrió hoy. La gráfica por hora, la comparación y qué día y hora te buscan más son del plan Pro.",
}

CARTA = {
    "marcar": "Puedes marcar «Se acabó» en un platillo de tu carta; la gente lo ve en gris y al día siguiente vuelve solo a la normalidad.",
    "aviso": "Tu carta siempre se ve completa. Si algo se acabó, mandas un aviso de un renglón a quienes te siguen.",
    "nada": "Tu carta siempre se ve completa y no hay forma de decir que algo se acabó.",
}

estudio = {
    "nombre": "hoy-pro-y-carta",
    "app": APP,
    "preguntas": [
        {"id": "grafica_usar", "grupos": ["negocio"], "tipo": "elegir", "opciones": GRAFICA,
         "texto": "Acabas de entrar a la app y todavía no te conocen. ¿Con cuál de las `opciones` abrirías la app y publicarías más seguido?"},
        {"id": "grafica_pagar", "grupos": ["negocio"], "tipo": "elegir", "opciones": GRAFICA,
         "texto": "Después de un par de meses usándola, ¿con cuál de las `opciones` es más probable que pagues los $99 al mes?"},
        {"id": "grafica_justo", "grupos": ["negocio"], "tipo": "elegir", "opciones": GRAFICA,
         "texto": "¿Cuál de las `opciones` te parece más justa para un negocio que apenas empieza en la app?"},
        {"id": "candado", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si en tu pantalla de «Hoy» ves algo con un candado que dice «Pro», ¿qué tanto te desanima a seguir usando la app?"},
        {"id": "carta_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": CARTA,
         "texto": "Imagina que vendes casi siempre lo mismo (tu carta) y a media tarde se te acaba algo. ¿Cuál de las `opciones` prefieres?"},
        {"id": "carta_olvido", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si marcas que se acabó un platillo de tu carta, ¿qué tanto te preocupa que se quede marcado y la gente crea que ya no lo vendes?"},
        {"id": "carta_comensal", "grupos": ["comensal"], "tipo": "elegir", "opciones": CARTA,
         "texto": "Vas por un platillo que sale en la carta de un lugar. ¿Con cuál de las `opciones` confías más en lo que ves en la app?"},
        {"id": "carta_sirve", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Si en la carta de un lugar un platillo sale en gris con «Se acabó», ¿qué tanto te sirve para decidir si vas?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hoy-pro-y-carta-2026-12-20.json"))
