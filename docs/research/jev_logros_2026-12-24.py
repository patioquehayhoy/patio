#!/usr/bin/env python3
"""Jev, 24 dic 2026: ¿«sus lugares» como logros? Parco: «como el perfil del wey de Halo»: sellos, banderas o un rango
en vez de «26 lugares», y qué pasa con más de mil lugares. ¿Es un plus o nos olvidamos de enseñar todos sus lugares?
Uso: source ~/.zshrc && cd docs/research && python3 jev_logros_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías, cafés y bares cercanos, con el menú del "
       "día y sus precios. Las personas tienen un perfil como el de Instagram: su foto, sus números (reseñas, seguidores, "
       "seguidos), su descripción, el botón naranja «Seguir» y sus reseñas, fotos y listas de lugares.")
PERFIL = {
    "a": "Un mapa chico con todos los lugares que ha probado; con muchos, se juntan en círculos con un número por ciudad («820» en CDMX, «12» en Oaxaca).",
    "b": "Sellos por tipo de lugar, como medallas que suben de nivel: «Fondas 120 · oro», «Bares 48 · plata», «Cafés 30 · bronce».",
    "c": "Círculos con la bandera o el nombre de las ciudades y países donde ha probado lugares: «CDMX», «Oaxaca», «Tokio».",
    "d": "Un rango, como en los videojuegos, que sube con sus reseñas: «Fondero · nivel 7».",
    "e": "Nada de eso: solo sus reseñas, fotos y listas, como en Instagram.",
}
estudio = {"nombre": "logros", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "tu_perfil", "grupos": ["comensal"], "tipo": "elegir", "opciones": PERFIL,
     "texto": "¿Cuál de las `opciones` te gustaría que tuviera TU perfil en la app?"},
    {"id": "seguir", "grupos": ["comensal"], "tipo": "elegir", "opciones": PERFIL,
     "texto": "Abres el perfil de alguien que no conoces. ¿Con cuál de las `opciones` es más probable que lo sigas para saber a dónde ir a comer?"},
    {"id": "creer", "grupos": ["comensal"], "tipo": "escala",
     "texto": "Si una reseña la escribe alguien con el sello «Fondas 120 · oro», ¿qué tanto más le creerías que a alguien sin sello? (0 nada, 4 mucho más)"},
    {"id": "resenar", "grupos": ["comensal"], "tipo": "escala",
     "texto": "Si tus reseñas te dieran sellos y un rango que otros ven, ¿qué tanto reseñarías más? (0 nada, 4 mucho más)"},
    {"id": "pena", "grupos": ["comensal"], "tipo": "escala",
     "texto": "¿Qué tanto te molestaría o te daría pena que otros vieran todos los lugares que has probado? (0 nada, 4 mucho)"},
    {"id": "trampa", "grupos": ["comensal", "negocio"], "tipo": "escala",
     "texto": "Si reseñar da sellos y rango, ¿qué tanto crees que la gente haría reseñas sin haber ido, solo por subir? (0 nada, 4 mucho)"},
    {"id": "negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": {
        "a": "Que en las reseñas de mi lugar se vean los sellos de quien las escribe («Fondas 120 · oro»).",
        "b": "Saber quiénes son mis clientes de cepa (los que más vienen) para darles algo, como el «alcalde» de Foursquare.",
        "c": "Las dos.",
        "d": "Ninguna: me da igual o me preocupa.",
     }, "texto": "¿Cuál de las `opciones` te serviría más para tu negocio?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-logros-2026-12-24.json"))
