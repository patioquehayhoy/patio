#!/usr/bin/env python3
"""Jev, 5 dic 2026: el tono, con los textos reales y no con una frase de muestra.

El 4 dic (jev_afinacion_2026-12-04.py) se preguntó el tono con una sola frase por
opción: de barrio 54 %, práctico 39 %, calmado 6 %. Parco no quiere caer en lo
coloquial. Aquí, los mismos tres momentos de la app (bienvenida, búsqueda sin
resultados y notificación) escritos en cuatro tonos: el de hoy (calmado), cercano y
concreto, de barrio y práctico. Ganas, claridad, confianza del negocio y cuál se
siente forzada. Jev orienta; decide Parco.

Segunda vuelta («mezcla»): de barrio ganó ganas (58 %) pero 38 % la sintió forzada
(45 % de los comensales); cercano casi nunca (5 %). La mezcla lleva el calor de barrio
(«la fonda de la esquina», «¡Ya hay menú!») sin palabras de la calle ni diminutivos.

Uso: source ~/.zshrc && cd docs/research && python3 jev_tono_2026-12-05.py [mezcla]
"""
import importlib.util
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

# El contexto de la app, del archivo de opciones (su nombre lleva guiones).
_spec = importlib.util.spec_from_file_location("opciones", Path(__file__).parent / "jev_opciones_2026-12-05.py")
_opciones = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_opciones)
APP = _opciones.APP


def _tono(bienvenida: str, vacio: str, aviso: str) -> str:
    return f"Bienvenida: «{bienvenida}» Búsqueda sin resultados: «{vacio}» Notificación: «{aviso}»"


TONO = {
    "calmado": _tono(
        "Lo de hoy, en el mapa. Cada punto es un lugar que ya publicó hoy, con sus precios y su horario.",
        "No hay coincidencias cerca. Mueve el mapa o cambia tu búsqueda.",
        "Cocina Doña Mary. Publicó su menú de hoy.",
    ),
    "cercano": _tono(
        "La comida de hoy, a unas cuadras. Las fondas, taquerías y puestos de tu zona publican su menú del día, con precio y horario.",
        "Hoy nadie tiene chilaquiles cerca. Mueve el mapa o prueba con algo de lo que sí hay: pozole, tacos de guisado, enchiladas.",
        "Cocina Doña Mary. Hoy hay pozole rojo y enchiladas verdes. Menú del día, $85.",
    ),
    "barrio": _tono(
        "La fondita de la esquina, en tu cel. Checa qué guisaron hoy, cuánto cuesta y a qué hora cierran.",
        "Uy, por aquí no hay chilaquiles. Dale una vuelta al mapa o échate otro antojo: pozole, tacos de guisado, enchiladas.",
        "Doña Mary. ¡Ya hay menú! Hoy toca pozolito rojo, ¿te lo vas a perder?",
    ),
    "practico": _tono(
        "Menús del día cerca de ti. Consulta precios, horarios y ubicación de los lugares que publicaron hoy.",
        "0 resultados para «chilaquiles». Amplía el área de búsqueda o modifica los términos.",
        "Cocina Doña Mary. Nuevo menú del día disponible. Toca para ver detalles.",
    ),
}

estudio = {
    "nombre": "tono",
    "app": APP,
    "preguntas": [
        {"id": "ganas", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": TONO,
         "texto": "Son cuatro formas de escribir los mismos textos de la app. ¿Con cuál de las `opciones` te dan más ganas de usarla?"},
        {"id": "claro", "grupos": ["comensal"], "tipo": "elegir", "opciones": TONO,
         "texto": "¿Con cuál de las `opciones` entiendes más rápido qué puedes hacer en la app?"},
        {"id": "confianza", "grupos": ["negocio"], "tipo": "elegir", "opciones": TONO,
         "texto": "¿Con cuál de las `opciones` confiarías más en publicar ahí el menú de tu negocio?"},
        {"id": "forzado", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": TONO,
         "texto": "¿Cuál de las `opciones` se siente más forzada o fuera de lugar para una app?"},
    ],
}

MEZCLA = {
    "cercano": TONO["cercano"],
    "barrio": TONO["barrio"],
    "mezcla": _tono(
        "La fonda de la esquina, en el mapa. Mira qué cocinaron hoy en tu zona, cuánto cuesta y hasta qué hora abren.",
        "Hoy nadie tiene chilaquiles por aquí. Mueve el mapa o prueba con lo que sí hay: pozole, tacos de guisado, enchiladas.",
        "Cocina Doña Mary. ¡Ya hay menú! Pozole rojo y enchiladas verdes, $85.",
    ),
}

if __name__ == "__main__":
    if sys.argv[1:] == ["mezcla"]:
        estudio["nombre"] = "tono_mezcla"
        estudio["preguntas"] = [{**pregunta, "opciones": MEZCLA} for pregunta in estudio["preguntas"]]
        reporte(correr(estudio), str(Path(__file__).parent / "jev-tono-mezcla-2026-12-05.json"))
    else:
        reporte(correr(estudio), str(Path(__file__).parent / "jev-tono-2026-12-05.json"))
