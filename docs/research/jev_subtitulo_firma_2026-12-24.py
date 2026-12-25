#!/usr/bin/env python3
"""Jev, 24 dic 2026 (tercera vuelta). Parco, al ver las cinco decisiones:
- Subtítulo: «me late la de elige, pero hay que cuidar… que los verbos incentiven y no creen una fricción…
  que el lenguaje no recaiga en hacerle pensar al usuario». Se mide la de «Elige» contra una declaración sin verbo
  («Dónde comer hoy, cerca de ti»), un verbo de premio («Encuentra…») y la A de la vuelta anterior.
- Firma del cartel: «la P sola pero sin encapsularla en un recuadro»; la vuelta anterior midió la P dentro de su
  cuadrito (2 % sabría qué buscar). Aquí va la P sin cuadro contra «Patio» y contra la P en su cuadrito.
Uso: source ~/.zshrc && cd docs/research && python3 jev_subtitulo_firma_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

AQUI = Path(__file__).parent
NUEVA = "Una app mexicana de celular que se llama Patio. Acaba de salir: nunca la has visto ni has oído de ella."

SUB = {"a": "«Patio · Menús del día cerca de ti»", "c": "«Patio · Elige dónde comer hoy»",
       "e": "«Patio · Dónde comer hoy, cerca de ti»", "f": "«Patio · Encuentra dónde comer hoy»"}
FIRMA = {"a": "Solo una P negra, sin cuadro ni nada alrededor",
         "b": "La palabra «Patio», escrita en grande",
         "c": "Solo una P negra dentro de un cuadrito de esquinas redondas, como la manzanita de Apple"}
EN_TIENDA = "En la App Store ves el nombre de una app y, debajo, una línea corta: las `opciones`."

estudio = {"nombre": "subtitulo_firma", "app": {"comensal": NUEVA, "negocio": NUEVA}, "preguntas": [
    {"id": "sub_ganas", "grupos": ["comensal"], "tipo": "elegir", "opciones": SUB,
     "texto": f"{EN_TIENDA} ¿Con cuál te darían más ganas de bajarla?"},
    {"id": "sub_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": SUB,
     "texto": f"{EN_TIENDA} ¿Con cuál te animarías más a poner ahí tu negocio?"},
    *[{"id": f"claro_{k}", "grupos": ["comensal"], "tipo": "escala",
       "texto": f"Solo con leer {v} en la App Store, ¿qué tan claro te queda para qué sirve la app?"} for k, v in SUB.items()],
    *[{"id": f"esfuerzo_{k}", "grupos": ["comensal", "negocio"], "tipo": "escala",
       "texto": f"Solo con leer {v} en la App Store, ¿qué tanto sientes que te pide hacer algo o te pone a pensar?"}
      for k, v in SUB.items()],
    *[{"id": f"amplio_{k}", "grupos": ["comensal", "negocio"], "tipo": "escala",
       "texto": f"Solo con leer {v} en la App Store, ¿qué tanto esperas encontrar ahí de todo: cafés, bares, "
                f"taquerías y restaurantes, además de fondas?"} for k, v in SUB.items()],
    {"id": "firma", "grupos": ["comensal"], "tipo": "elegir", "opciones": FIRMA,
     "texto": "En la puerta de una fonda ves por primera vez un cartel con un código QR para ver su menú de hoy. Abajo, "
              "el cartel firma con la marca de la app: las `opciones`. Si no escaneas, ¿con cuál sabrías qué app buscar después?"},
    {"id": "firma_recuerdo", "grupos": ["comensal"], "tipo": "elegir", "opciones": FIRMA,
     "texto": "Durante un mes ves ese cartel en varias fondas, firmado con una de las `opciones`. Luego, en Instagram, "
              "aparece una publicación firmada solo con la P negra, sin cuadro. ¿Con cuál firma en el cartel la "
              "reconocerías como la misma app?"},
    {"id": "firma_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": FIRMA,
     "texto": "Una app nueva te manda un cartel con un código QR para tu puerta, para que tus clientes vean tu menú de hoy. "
              "¿Con cuál firma de las `opciones` crees que más clientes bajarían la app?"},
]}

if __name__ == "__main__":
    reporte(correr(estudio), str(AQUI / "jev-subtitulo-firma-2026-12-24.json"))
