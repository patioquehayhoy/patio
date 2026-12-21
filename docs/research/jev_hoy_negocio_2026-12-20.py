#!/usr/bin/env python3
"""Jev, 20 dic 2026: «Hoy» del negocio (concepto 1, la frase del día). Qué va arriba, qué hace volver cada día
y cómo pedir que publique, según cada cuánto cambia lo que vende.
Uso: source ~/.zshrc && cd docs/research && python3 jev_hoy_negocio_2026-12-20.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente "
                "cercana lo ve en un mapa y en una pestaña con fotos, como Instagram. La primera pantalla del negocio "
                "se llama «Hoy» y es la que ve cada vez que abre la app."),
}

CABEZA = {
    "frase": "Arriba, en letra muy grande, una frase completa: «86 personas vieron tu menú». Debajo, chico: «22 más que un domingo normal». Ocupa tres renglones grandes.",
    "numero": "Arriba, un número muy grande, «86», y a su lado «vistas hoy». Debajo, chico: «22 más que un domingo normal». Ocupa un renglón grande.",
    "tres_numeros": "Arriba, tres números en fila, cada uno con su palabra: «86 vistas · 2 seguidores nuevos · 8 me gusta». Sin comparación. Ocupa un renglón.",
}

VOLVER = {
    "cuantos": "Cuánta gente vio lo tuyo hoy.",
    "comparacion": "Si hoy te vieron más o menos que un día normal.",
    "personas": "Quién te empezó a seguir y qué te escribieron, con su foto y su nombre.",
    "platillos": "Cuáles de tus platillos gustaron más.",
    "hora": "A qué hora te buscan más.",
    "pendientes": "Lo que te falta hacer: contestar una reseña, dejar listo lo de mañana.",
}

SIN_PUBLICAR = {
    "boton": "Arriba, «Todavía no publicas el menú de hoy» en letra grande y un botón naranja ancho que dice «Publicar el menú».",
    "hueco": "Arriba, un recuadro vacío del tamaño de tus fotos que dice «Aquí va lo de hoy»; tocarlo abre para publicar. Sin botón naranja.",
    "renglon": "Un solo renglón arriba, «Publica lo de hoy ›», del tamaño de los demás, y debajo todo lo de siempre (cómo te fue ayer, tus seguidores).",
    "ayer": "Arriba, lo que publicaste la última vez con sus fotos y «Usar de nuevo»: se abre ya lleno para que cambies solo lo que no hay hoy.",
}

FIJO = {
    "fotos": "Tus platillos en fotos, como los ve la gente.",
    "se_acabo": "Marcar rápido lo que se acabó hoy o si hoy no abres.",
    "aviso": "Mandar un aviso o una promoción de hoy a quienes te siguen.",
    "numeros": "Cuánta gente te vio y si fue más que un día normal.",
}

CAMBIA = {
    "diario": "Cada día vendo cosas distintas.",
    "semana": "Cambio algunas cosas en la semana, no todos los días.",
    "fijo": "Vendo casi siempre lo mismo.",
}

estudio = {
    "nombre": "hoy-negocio",
    "app": APP,
    "preguntas": [
        {"id": "cambia", "grupos": ["negocio"], "tipo": "elegir", "opciones": CAMBIA,
         "texto": "¿Cuál de las `opciones` se parece más a tu negocio?"},
        {"id": "cabeza_rapido", "grupos": ["negocio"], "tipo": "elegir", "opciones": CABEZA,
         "texto": "Abres la app a la 1 de la tarde, con prisa. ¿Con cuál de las `opciones` entiendes más rápido cómo te va hoy?"},
        {"id": "cabeza_diario", "grupos": ["negocio"], "tipo": "elegir", "opciones": CABEZA,
         "texto": "Vas a ver esta pantalla todos los días. ¿Cuál de las `opciones` te cansaría menos de ver diario?"},
        {"id": "volver", "grupos": ["negocio"], "tipo": "elegir", "opciones": VOLVER,
         "texto": "De las `opciones`, ¿cuál es la que más te haría abrir la app todos los días?"},
        {"id": "publicar", "grupos": ["negocio"], "tipo": "elegir", "opciones": SIN_PUBLICAR,
         "texto": "Son las 11 y todavía no subes lo de hoy. ¿Con cuál de las `opciones` es más probable que lo subas en ese momento?"},
        {"id": "publicar_molesta", "grupos": ["negocio"], "tipo": "elegir", "opciones": SIN_PUBLICAR,
         "texto": "Hay días que no vas a subir nada nuevo. ¿Cuál de las `opciones` te molestaría menos ver esos días?"},
        {"id": "fijo_arriba", "grupos": ["negocio"], "tipo": "elegir", "opciones": FIJO,
         "texto": "Imagina que lo que vendes casi no cambia. ¿Cuál de las `opciones` te sirve más arriba en «Hoy»?"},
        {"id": "frase_larga", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si lo primero que ves cada día es una frase grande de tres renglones («86 personas vieron tu menú»), ¿qué tanto te estorba?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio, grupos=("negocio",)), str(Path(__file__).parent / "jev-hoy-negocio-2026-12-20.json"))
