#!/usr/bin/env python3
"""Jev, 25 dic 2026. Parco, ante las vistas previas al compartir (la imagen que sale en WhatsApp):
«a o d, pregúntale a Jev, y ve también si en lugar de Patio sea la P».
A = la foto arriba y una tira negra abajo con el nombre y la marca a la derecha; D = la tira solo con el texto
y la marca arriba a la izquierda, encima de la foto. La marca: la palabra «Patio» o solo la P.
Uso: source ~/.zshrc && cd docs/research && python3 jev_vista_previa_2026-12-25.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

AQUI = Path(__file__).parent
NUEVA = "Una app mexicana de celular que se llama Patio. Acaba de salir: nunca la has visto ni has oído de ella."
CTX = ("Un amigo te manda por WhatsApp un enlace a una fonda en una app. WhatsApp muestra una imagen: la foto del "
       "lugar y su nombre con «Menú de hoy · comida corrida». ")
COMP = {"a": "La foto arriba y, abajo, una franja negra con el nombre del lugar y la marca de la app a la derecha, a la "
             "misma altura que el nombre",
        "d": "La foto arriba con la marca de la app en su esquina superior izquierda, encima de la foto, y abajo una franja "
             "negra solo con el nombre del lugar"}
MARCA = {"a": "La palabra «Patio» completa", "b": "Solo una letra P"}
COMBO = {"a_patio": "La marca abajo a la derecha, junto al nombre, como la palabra «Patio»",
         "a_p": "La marca abajo a la derecha, junto al nombre, como solo una letra P",
         "d_patio": "La marca arriba a la izquierda sobre la foto, como la palabra «Patio»",
         "d_p": "La marca arriba a la izquierda sobre la foto, como solo una letra P"}

estudio = {"nombre": "vista_previa", "app": {"comensal": NUEVA, "negocio": NUEVA}, "preguntas": [
    {"id": "comp_abrir", "grupos": ["comensal"], "tipo": "elegir", "opciones": COMP,
     "texto": CTX + "Puede verse de dos formas: las `opciones`. ¿Con cuál te darían más ganas de abrirlo?"},
    {"id": "comp_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": COMP,
     "texto": "Un cliente comparte tu fonda por WhatsApp desde una app nueva; sale una imagen con la foto de tu fonda y su "
              "nombre. Puede verse de dos formas: las `opciones`. ¿Con cuál se ve mejor tu fonda?"},
    {"id": "marca_saber", "grupos": ["comensal"], "tipo": "elegir", "opciones": MARCA,
     "texto": CTX + "La imagen firma con la marca de la app: las `opciones`. Si no lo abres ahorita, ¿con cuál sabrías qué app buscar después?"},
    {"id": "marca_confianza", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MARCA,
     "texto": CTX + "La imagen firma con la marca de la app: las `opciones`. ¿Con cuál te da más confianza que es un enlace de verdad y no spam?"},
    {"id": "combo", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": COMBO,
     "texto": CTX + "Entre las `opciones`, ¿cuál prefieres?"},
]}

if __name__ == "__main__":
    reporte(correr(estudio), str(AQUI / "jev-vista-previa-2026-12-25.json"))
