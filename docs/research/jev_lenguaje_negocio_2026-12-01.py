#!/usr/bin/env python3
"""Jev, 1 dic 2026: encaje lenguaje/mercado en el modo negocio (panel amplio, 24 negocios).

Sale de la investigación de «Hacking Growth» (James Currier: «guardar fotos» → «compartir
fotos»; el beneficio va en el mensaje, el verbo de la plataforma en el botón). Jev filtra;
lo decide la gente real. Un criterio por pregunta, mismo tono y largo en las opciones.

1. Nombre de la primera pestaña, segunda vuelta con «Del día» (palabra de las fondas).
2. Qué decir cuando aún no publicas (con y sin el beneficio).
3. El aviso de la mañana.

Uso: source ~/.zshrc && cd docs/research && python3 jev_lenguaje_negocio_2026-12-01.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular donde fondas, cocinas económicas, taquerías y personas que venden comida publican su menú del día; "
       "la gente que los sigue recibe el aviso y los ve en su lista, y quien busca comer cerca los encuentra en un mapa. Abajo hay tres botones: "
       "el primero trae tu menú de hoy (o el botón para publicarlo) y los números del día; el segundo se llama «Menús»; el tercero «Mi Patio» (tu página).")

NOMBRES = {
    "hoy": "El primer botón se llama «Hoy».",
    "del_dia": "El primer botón se llama «Del día».",
    "inicio": "El primer botón se llama «Inicio».",
    "resumen": "El primer botón se llama «Resumen».",
    "mi_dia": "El primer botón se llama «Mi día».",
}

VACIO = {
    "estado": "Dice «Todavía no publicas el menú de hoy.» y abajo un botón «Publicar el menú de hoy».",
    "beneficio": "Dice «Todavía no publicas el menú de hoy.» y debajo, en gris, «Al publicarlo, lo ven quienes te siguen y quien busca comer cerca.» Abajo, el botón «Publicar el menú».",
    "coloquial": "Dice «El menú de hoy todavía no sale.» y debajo, en gris, «Al publicarlo, lo ven quienes te siguen y quien busca comer cerca.» Abajo, el botón «Publicar el menú».",
}

AVISO = {
    "pregunta": "Llega un aviso a las 10 de la mañana: «Menú de hoy · ¿Ya publicaste lo de hoy?».",
    "seguidores": "Llega un aviso a las 10 de la mañana: «Menú de hoy · Tus 186 seguidores todavía no ven el menú de hoy».",
    "ayer": "Llega un aviso a las 10 de la mañana: «Menú de hoy · Ayer 128 personas vieron tu menú. ¿Publicas lo de hoy?».",
}

estudio = {
    "nombre": "lenguaje-negocio",
    "app": APP,
    "preguntas": [
        {"id": "nombre_claridad", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRES,
         "texto": "Sin abrirlo, ¿con cuál de las `opciones` sabes mejor qué vas a encontrar en ese primer botón?"},
        {"id": "nombre_como_hablo", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRES,
         "texto": "¿Cuál de las `opciones` se parece más a como tú hablas de tu negocio?"},
        {"id": "vacio_ganas", "grupos": ["negocio"], "tipo": "elegir", "opciones": VACIO,
         "texto": "Abres la app a las 11 y aún no publicas. ¿Con cuál de las `opciones` te dan más ganas de publicar en ese momento?"},
        {"id": "vacio_entiende", "grupos": ["negocio"], "tipo": "elegir", "opciones": VACIO,
         "texto": "¿Con cuál de las `opciones` entiendes mejor qué pasa cuando tocas el botón?"},
        {"id": "aviso_publica", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO,
         "texto": "¿Con cuál de las `opciones` es más probable que abras la app y publiques el menú antes de abrir tu negocio?"},
        {"id": "aviso_molesta", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO,
         "texto": "Te llega todos los días que abres y aún no publicas. ¿Con cuál de las `opciones` es menos probable que apagues los avisos?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio, grupos=("negocio",)), str(Path(__file__).parent / "jev-lenguaje-negocio-2026-12-01.json"))
