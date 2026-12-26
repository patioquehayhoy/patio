#!/usr/bin/env python3
"""Jev, 25 dic 2026, cuarta vuelta: el añadido único de Patio para redes y dirección web. Parco: «dame varias
propuestas que no sean patiohoy: patiosaaaabes, patio.quehay o quehaypatio, patiopatio, patiove, enpatio, patio_mx,
patio.saaabes…» y «nuestro lenguaje tampoco es como de barrio, chale, a huevo, mijo». patiohoy va solo como referencia
(la ganadora práctica de la tercera vuelta). Disponibilidad del 25 dic: .com libres patiosaaaabes, patioquehay,
quehaypatio, patiomx, patioya, lovienpatio; ocupados patiopatio.com, enpatio.com y patiove.com (registrado el 16 dic
2026), por eso esos van con .mx, libres.
Uso: source ~/.zshrc && cd docs/research && python3 jev_marca_salida_2_2026-12-25.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular que se llama «Patio». Ves en un mapa los negocios de tu colonia y lo que "
                 "tienen hoy. La app usa un mismo nombre de usuario en Instagram y TikTok y la misma dirección web."),
    "negocio": ("Una app mexicana de celular que se llama «Patio». Tu negocio publica ahí lo que tiene hoy y la gente de "
                "la colonia lo ve en un mapa. La app usa un mismo nombre de usuario en Instagram y TikTok y la misma "
                "dirección web, que va en el cartel con QR de tu negocio."),
}
USUARIOS = {
    "patiohoy": "@patiohoy y patiohoy.com",
    "patiosaaaabes": "@patiosaaaabes y patiosaaaabes.com (la frase de la app es «Saaaabes.»)",
    "patioquehay": "@patio.quehay y patioquehay.com (en Colima existe otra app llamada «¿Qué hay hoy?»)",
    "quehaypatio": "@quehaypatio y quehaypatio.com (en Colima existe otra app llamada «¿Qué hay hoy?»)",
    "patiopatio": "@patiopatio y patiopatio.mx",
    "enpatio": "@enpatio y enpatio.mx",
    "patiove": "@patiove y patiove.mx",
    "patiomx": "@patiomx y patiomx.com",
    "patioya": "@patioya y patioya.com",
    "lovienpatio": "@lovienpatio y lovienpatio.com",
}

estudio = {"nombre": "marca_salida_2", "app": APP, "preguntas": [
    {"id": "fuerza", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Ves el nombre de usuario en un cartel o en un Reel. ¿Cuál de las `opciones` se siente más como una marca con personalidad?"},
    {"id": "tono", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "¿Cuál de las `opciones` suena a una app de tu ciudad hecha con cuidado: ni muy formal ni muy de la calle?"},
    {"id": "recordar", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Lo viste una vez. Dos días después quieres buscarlo en Instagram. ¿Cuál de las `opciones` recuerdas y escribes bien más fácil?"},
    {"id": "nombre", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Ves el usuario solo, sin el logo. ¿Con cuál de las `opciones` sabes mejor que es de la app «Patio»?"},
    {"id": "confiar", "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Te mandan por WhatsApp un enlace con esa dirección. ¿Con cuál de las `opciones` confías más en abrirlo?"},
    {"id": "dictar", "grupos": ["negocio"], "tipo": "elegir", "opciones": USUARIOS,
     "texto": "Un cliente te pregunta en voz alta cómo encuentra tu menú. ¿Cuál de las `opciones` le dictas más fácil sin que se equivoque?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-marca-salida-2-2026-12-25.json"))
