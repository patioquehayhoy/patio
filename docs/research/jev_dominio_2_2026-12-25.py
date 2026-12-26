#!/usr/bin/env python3
"""Jev, 25 dic 2026: la dirección web de Patio (QR del cartel, enlaces que se comparten, vistas previas).
Segunda vuelta: patio.com.mx ganó la primera pero NO está disponible (NIC México). Parco propone
quehayhoypatio.com («me late») y patioquehayhoy.com. Todas libres hoy salvo quehayhoy.com (en venta).
Primera vuelta: Parco: «pensando en futuro, no encapsular y que sea general: Instagram no dice vetusfotos.com…
evita los de comida, pregúntale a Jev». Todas las opciones están libres hoy salvo quehayhoy.com, que
está en venta con un revendedor. Sin opciones de comida.
Uso: source ~/.zshrc && cd docs/research && python3 jev_dominio_2_2026-12-25.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular que se llama «Patio». Su frase es «¿Qué hay hoy?». Ves en un mapa "
                 "los negocios de tu colonia y lo que tienen hoy. Su página web es la que abre cuando alguien te "
                 "manda un lugar por WhatsApp o cuando escaneas el QR de un cartel en un negocio."),
    "negocio": ("Una app mexicana de celular que se llama «Patio». Su frase es «¿Qué hay hoy?». Tu negocio publica "
                "ahí lo que tiene hoy y la gente de la colonia lo ve en un mapa. Su página web va impresa en el "
                "cartel con QR que pegas en tu negocio y en los enlaces que mandas por WhatsApp."),
}

DOMINIOS = {
    "quehayhoypatio_com": "quehayhoypatio.com",
    "patioquehayhoy_com": "patioquehayhoy.com",
    "quehayhoy_mx": "quehayhoy.mx",
    "patiohoy_com": "patiohoy.com",
    "abrepatio_com": "abrepatio.com",
    "quehayhoy_com": "quehayhoy.com (hay que comprársela a un revendedor; cuesta miles de pesos y puede tardar)",
}

estudio = {"nombre": "dominio_2", "app": APP, "preguntas": [
    {"id": "recordar", "tipo": "elegir", "opciones": DOMINIOS,
     "texto": "Viste la dirección web de la app una vez, en un cartel. Dos días después quieres escribirla de memoria. ¿Cuál de las `opciones` recuerdas y escribes bien más fácil?"},
    {"id": "confiar", "tipo": "elegir", "opciones": DOMINIOS,
     "texto": "Te llega por WhatsApp un enlace de alguien que no conoces bien. ¿Con cuál de las `opciones` confías más en abrirlo, sin pensar que es una estafa?"},
    {"id": "nombre", "tipo": "elegir", "opciones": DOMINIOS,
     "texto": "Ves la dirección sola, sin el logo. ¿Con cuál de las `opciones` sabes mejor que es de la app «Patio»?"},
    {"id": "futuro", "tipo": "elegir", "opciones": DOMINIOS,
     "texto": "Imagina que en unos años la app sirve para todo tipo de negocios del barrio y también en otros países de Latinoamérica. ¿Cuál de las `opciones` le sigue quedando bien a la app?"},
    {"id": "dictar", "grupos": ["negocio"], "tipo": "elegir", "opciones": DOMINIOS,
     "texto": "Un cliente te pregunta en voz alta dónde ve tu menú. ¿Cuál de las `opciones` le dictas más fácil sin que se equivoque?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-dominio-2-2026-12-25.json"))
