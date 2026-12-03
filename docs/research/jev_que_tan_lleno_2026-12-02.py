#!/usr/bin/env python3
"""Jev, 2 dic 2026: ¿de dónde debe salir «Qué tan lleno»? (panel amplio: 36 comensales, 24 negocios).

Parco: las visitas reales con geocercas ya estaban «súper bien trabajadas» (3–240 min,
horario, casa/trabajo, «en vivo», «¿Qué te pareció?») y el 1–2 dic se armaron tres cosas
nuevas: visitas al abrir la app cerca, «¿Hay lugar ahorita?» y «Hay mesa / Está lleno» del
negocio. Pregunta si ayudan. Opciones con su costo; un criterio por pregunta.

Uso: source ~/.zshrc && cd docs/research && python3 jev_que_tan_lleno_2026-12-02.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cocinas económicas cercanas. La página de cada lugar trae su menú del día, "
       "reseñas, horario, un mapita y una tarjeta «Qué tan lleno» con barras por hora, como la de Google Maps.")

FUENTE = {
    "visitas": "Sale de visitas reales: la app nota cuándo alguien estuvo dentro del lugar más de 5 minutos, sin su nombre, como Google Maps. Necesita que algunas personas den permiso de ubicación también con la app cerrada.",
    "abrir_cerca": "Sale de cuántas personas abrieron la app a menos de 100 metros del lugar, sin su nombre. No sabe si entraron ni cuánto tiempo estuvieron; puede contar a quien pasaba por la calle o estaba en el local de al lado.",
    "negocio": "Lo dice el propio negocio con un botón: «Hay mesa» o «Está lleno». Vale dos horas.",
    "personas": "Lo dicen otras personas que están en el lugar, contestando «¿Hay lugar ahorita?» con un toque.",
}

PERMISO = {
    "si_beneficio": "La app te pregunta: «¿Te avisamos al salir de un lugar para que digas qué te pareció? Usa tu ubicación también con la app cerrada; lo apagas cuando quieras». Aceptas.",
    "no": "No aceptas: no quieres que la app use tu ubicación con la app cerrada.",
}

estudio = {
    "nombre": "que-tan-lleno",
    "app": APP,
    "preguntas": [
        {"id": "confianza", "grupos": ["comensal"], "tipo": "elegir", "opciones": FUENTE,
         "texto": "Vas a ir a comer en 15 minutos y quieres saber si habrá lugar. ¿En cuál de las `opciones` confías más?"},
        {"id": "permiso", "grupos": ["comensal"], "tipo": "elegir", "opciones": PERMISO,
         "texto": "¿Qué harías ante la pregunta de las `opciones`?"},
        {"id": "contestar", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Estás comiendo en el lugar y la app te pregunta «¿Hay lugar ahorita?» con tres botones. ¿Qué tanto contestarías?"},
        {"id": "negocio_honesto", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Si el propio negocio dice «Hay mesa», ¿qué tanto le crees?"},
        {"id": "negocio_presiona", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Tienes en la app dos botones, «Hay mesa» y «Está lleno», que dura dos horas. ¿Qué tanto los usarías en un día de trabajo?"},
        {"id": "negocio_valor", "grupos": ["negocio"], "tipo": "elegir", "opciones": {
            "horas": "Ver a qué horas y qué días se llena más tu lugar, sacado de visitas reales de clientes.",
            "boton": "Tener el botón «Hay mesa / Está lleno» para avisar cómo estás ahorita.",
            "nada": "Ninguna de las dos me sirve.",
        }, "texto": "¿Cuál de las `opciones` te sirve más para tu negocio?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-que-tan-lleno-2026-12-02.json"))
