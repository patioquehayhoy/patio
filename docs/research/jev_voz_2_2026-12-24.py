#!/usr/bin/env python3
"""Jev, 24 dic 2026 (segunda vuelta de la voz). Parco: «le pondría un poquito más de coloquialismo o diversión…
no tan estricto, formal, corporativo», «¿qué podría hacer que no nos encapsule?» (el subtítulo es el primer anclaje),
«decía tus fonditas» (la bienvenida) y «pregunta y audita a Jev si debe ir la P» en el cartel.

Dos estudios:
- primer_contacto: nadie conoce Patio (el lanzamiento). Subtítulo de la App Store (ganas, qué tan amplio, qué tan
  claro) y la firma del cartel (P sola, Patio, o la P con Patio).
- voz: tres niveles de la misma voz (como hoy, con chispa, suelto) y el título de la bienvenida.
Las frases son borrador para medir el nivel; las de marca las escribe Parco.
Uso: source ~/.zshrc && cd docs/research && python3 jev_voz_2_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

AQUI = Path(__file__).parent
NUEVA = "Una app mexicana de celular que se llama Patio. Acaba de salir: nunca la has visto ni has oído de ella."
APP = ("Una app mexicana de celular que se llama Patio: las fondas, taquerías, cafés y postrerías publican su menú del día "
       "con precios y la gente los encuentra en un mapa, los sigue y los reseña. Su lema es «¿Qué hay hoy? Saaaaaaabes.»")

SUB = {"a": "«Patio · Menús del día cerca de ti»", "b": "«Patio · Lo de hoy, cerca de ti»",
       "c": "«Patio · Elige dónde comer hoy»", "d": "«Patio · Comida de hoy, cerca de ti»"}
FIRMA = {"a": "Solo una P negra dentro de un cuadrito de esquinas redondas, como la manzanita de Apple",
         "b": "La palabra «Patio», escrita en grande",
         "c": "La P en su cuadrito y, al lado, la palabra «Patio»"}
EN_TIENDA = "En la App Store ves el nombre de una app y, debajo, una línea corta: las `opciones`."

primer_contacto = {"nombre": "primer_contacto", "app": {"comensal": NUEVA, "negocio": NUEVA}, "preguntas": [
    {"id": "sub_ganas", "grupos": ["comensal"], "tipo": "elegir", "opciones": SUB,
     "texto": f"{EN_TIENDA} ¿Con cuál te darían más ganas de bajarla?"},
    {"id": "sub_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": SUB,
     "texto": f"{EN_TIENDA} ¿Con cuál te animarías más a poner ahí tu negocio?"},
    *[{"id": f"amplio_{k}", "grupos": ["comensal", "negocio"], "tipo": "escala",
       "texto": f"Solo con leer {v} en la App Store, ¿qué tanto esperas encontrar ahí de todo: cafés, bares, "
                f"taquerías y restaurantes, además de fondas?"} for k, v in SUB.items()],
    *[{"id": f"claro_{k}", "grupos": ["comensal"], "tipo": "escala",
       "texto": f"Solo con leer {v} en la App Store, ¿qué tan claro te queda para qué sirve la app?"} for k, v in SUB.items()],
    {"id": "firma", "grupos": ["comensal"], "tipo": "elegir", "opciones": FIRMA,
     "texto": "En la puerta de una fonda ves por primera vez un cartel con un código QR para ver su menú de hoy. Abajo, "
              "el cartel firma con la marca de la app: las `opciones`. Si no escaneas, ¿con cuál sabrías qué app buscar después?"},
    {"id": "firma_recuerdo", "grupos": ["comensal"], "tipo": "elegir", "opciones": FIRMA,
     "texto": "Durante un mes ves ese cartel en varias fondas, firmado con una de las `opciones`. Luego, en Instagram, "
              "aparece una publicación firmada solo con la P en su cuadrito. ¿Con cuál firma en el cartel la reconocerías "
              "como la misma app?"},
    {"id": "firma_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": FIRMA,
     "texto": "Una app nueva te manda un cartel con un código QR para tu puerta, para que tus clientes vean tu menú de hoy. "
              "¿Con cuál firma de las `opciones` crees que más clientes bajarían la app?"},
]}

VOZ = {
    "a": "«Checa qué guisaron hoy, cuánto cuesta y a qué hora cierran.» / «Uy, por aquí no hay chilaquiles.» / "
         "«Fonda Lupita, Narvarte. Comida corrida de $95 con agua del día.»",
    "b": "«Checa qué guisaron hoy y a qué hora cierran, antes de que se acabe.» / «Uy, por aquí no hay chilaquiles. "
         "¿Le das chance a otro antojo?» / «Fonda Lupita, Narvarte: comida corrida de $95, agua del día y sazón de la buena.»",
    "c": "«¿Hambre? Checa qué guisaron hoy y lánzate antes de que vuele.» / «Cero chilaquiles por aquí… ¿y si te avientas "
         "otro antojo?» / «La corrida de $95 en Fonda Lupita es ley. Agua del día incluida, obvio.»",
}
TRES = "Son tres maneras de escribir de la misma app, cada una con tres frases: las `opciones`."
BIEN = {"a": "«La fondita de la esquina, en tu cel»", "b": "«Tu colonia, con todo y menú»",
        "c": "«Lo de hoy, a la vuelta»", "d": "«Lo que guisaron hoy, en tu cel»"}

voz = {"nombre": "voz", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "voz_ganas", "grupos": ["comensal"], "tipo": "elegir", "opciones": VOZ,
     "texto": f"{TRES} ¿Con cuál te darían más ganas de usarla?"},
    {"id": "voz_confianza", "grupos": ["comensal"], "tipo": "elegir", "opciones": VOZ,
     "texto": f"{TRES} ¿Con cuál le creerías más el menú y el precio de hoy?"},
    {"id": "voz_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": VOZ,
     "texto": f"{TRES} ¿Con cuál te gustaría que la app hablara de tu negocio?"},
    *[{"id": f"forzado_{k}", "grupos": ["comensal", "negocio"], "tipo": "escala",
       "texto": f"¿Qué tan forzado o falso te suena que una app escriba así: {v}?"} for k, v in VOZ.items()],
    *[{"id": f"frio_{k}", "grupos": ["comensal", "negocio"], "tipo": "escala",
       "texto": f"¿Qué tan frío, formal o de empresa grande te suena que una app escriba así: {v}?"} for k, v in VOZ.items()],
    {"id": "bienvenida", "grupos": ["comensal"], "tipo": "elegir", "opciones": BIEN,
     "texto": "Es la primera pantalla al abrir la app, sobre una foto, con el mapa de los lugares cerca. ¿Con cuál título "
              "de las `opciones` te darían más ganas de seguir?"},
    *[{"id": f"bien_amplio_{k}", "grupos": ["comensal"], "tipo": "escala",
       "texto": f"Si la primera pantalla de una app dice {v}, ¿qué tanto esperas encontrar ahí de todo: cafés, bares, "
                f"taquerías y restaurantes, además de fondas?"} for k, v in BIEN.items()],
]}

if __name__ == "__main__":
    reporte(correr(primer_contacto), str(AQUI / "jev-primer-contacto-2026-12-24.json"))
    reporte(correr(voz), str(AQUI / "jev-voz-2-2026-12-24.json"))
