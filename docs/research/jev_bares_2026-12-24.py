#!/usr/bin/env python3
"""Jev, 24 dic 2026: ¿bares y antros en Patio? Parco: «si hay un nicho fuerte de los mejores bares de tal… ya cambia
completamente el giro»: atacamos las fonditas, pero ¿abarcamos también los lugares por conocer, como los bares de la Roma,
y con eso qué imágenes metemos (no solo comida)? Hoy los bares y cantinas entran en el giro «Bebidas».
Uso: source ~/.zshrc && cd docs/research && python3 jev_bares_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy cerca: las fondas, taquerías, cafés y postrerías publican su "
       "menú del día con precios; la gente los encuentra en un mapa, los sigue, los reseña y arma listas para compartir "
       "(«5 cafés para trabajar en Polanco»). Hoy los bares y cantinas entran en un giro general, «Bebidas».")
estudio = {"nombre": "bares", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "usar", "grupos": ["comensal"], "tipo": "escala",
     "texto": "¿Qué tanto usarías esta app para decidir a qué bar, cantina o antro ir hoy (sus promociones, quién toca, si hay lugar)? (0 nada, 4 mucho)"},
    {"id": "lista", "grupos": ["comensal"], "tipo": "elegir", "opciones": {
        "a": "Fondas y comida corrida", "b": "Cafés", "c": "Tacos y antojitos",
        "d": "Bares, cantinas y mezcalerías", "e": "Postres y panaderías",
     }, "texto": "Si armaras una lista de lugares para compartir con tus amigos, ¿de cuál de las `opciones` sería?"},
    {"id": "abrir", "grupos": ["comensal"], "tipo": "elegir", "opciones": {
        "a": "Las mejores fondas de la Narvarte", "b": "5 cafés para trabajar en Polanco",
        "c": "Los mejores bares de la Roma", "d": "Tacos de madrugada en la Del Valle",
     }, "texto": "Te mandan estas listas de alguien que no conoces. ¿Cuál de las `opciones` abrirías y guardarías primero?"},
    {"id": "patio_es", "grupos": ["comensal"], "tipo": "elegir", "opciones": {
        "a": "Más útil: una app para salir, de día y de noche.",
        "b": "Igual de útil.",
        "c": "Menos clara: ya no sabría si es para comer bien en mi barrio.",
     }, "texto": "Si esta app enseñara también bares y antros junto a las fondas, para ti sería… (elige de las `opciones`)"},
    {"id": "fotos", "grupos": ["comensal"], "tipo": "elegir", "opciones": {
        "a": "Solo platillos del día, bien fotografiados.",
        "b": "Los lugares y su gente: la fonda, la barra, la calle.",
        "c": "La noche: bares, mezcal, música.",
        "d": "Una mezcla de comida, lugares y gente.",
     }, "texto": "¿Qué fotos en el Instagram de esta app te harían seguirla? Elige de las `opciones`."},
    {"id": "negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": {
        "a": "Bueno: más gente abre la app y también me ve a mí.",
        "b": "Me da igual.",
        "c": "Malo: se mezcla con lo que no es comida o deja de ser para familias.",
     }, "texto": "Si esta app enseñara también bares y antros, para tu negocio sería… (elige de las `opciones`)"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-bares-2026-12-24.json"))
