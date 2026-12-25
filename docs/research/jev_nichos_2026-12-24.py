#!/usr/bin/env python3
"""Jev, 24 dic 2026: nichos de arranque y contenido para redes. Al panel de siempre se suman comensales de nicho
(oficina en Polanco, cafés, vegetariano, garnachero, home office, gimnasio) para ver quién usaría «¿Qué hay hoy?» a
diario y qué pieza en redes le haría descargar la app; a los negocios, qué pieza compartirían.
Uso: source ~/.zshrc && cd docs/research && python3 jev_nichos_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import jev_panel  # noqa: E402
from jev_panel import correr, reporte  # noqa: E402

NICHOS = [
    ("x01", "nicho_polanco", "una analista de 29 años que trabaja en Plaza Carso, Nuevo Polanco, y sale a comer entre la 1 y las 3 con su equipo"),
    ("x02", "nicho_polanco", "un ejecutivo de ventas de 38 años en Granada, Miguel Hidalgo, que come comida corrida casi diario con 150 pesos"),
    ("x03", "nicho_polanco", "una recepcionista de 45 años de un corporativo en Polanco que trae poco tiempo y busca menú del día barato"),
    ("x04", "nicho_cafe", "una diseñadora de 27 años de la Roma que sigue cuentas de café de especialidad y busca cafés para trabajar"),
    ("x05", "nicho_cafe", "un barista aficionado de 33 años de la Condesa que colecciona cafeterías nuevas y las recomienda en historias"),
    ("x06", "nicho_vegetariano", "una mujer vegetariana de 30 años de la Narvarte a la que le cuesta encontrar menú del día sin carne"),
    ("x07", "nicho_garnacha", "un garnachero de 34 años de la Doctores que sigue a creadores de comida callejera en TikTok"),
    ("x08", "nicho_homeoffice", "un programador de 31 años que trabaja desde casa en Del Valle y sale a comer cerca todos los días"),
    ("x09", "nicho_gym", "una mujer de 28 años de Polanco que va al gimnasio y busca comida casera saludable cerca"),
]
for pid, sub, desc in NICHOS:
    jev_panel.PANEL[pid] = {"id": pid, "grupo": "comensal", "subgrupo": sub, "peso": 1, "descripcion": desc}

APP = ("Patio, una app mexicana de celular para saber qué hay hoy en fondas, cocinas económicas, taquerías, cafés y bares "
       "cercanos: un mapa con los lugares, la ficha de cada lugar con su menú del día y precio, listas de lugares que arma "
       "la gente y avisos cuando tu lugar publica. Gratis para quien come; el negocio publica su menú desde el celular.")

PIEZA = {
    "a": "Un video corto recorriendo tres fondas de una colonia a mediodía: la cocinera, el menú del día en el pizarrón y el precio, y al final «¿Qué hay hoy? Saaaaaaabes.»",
    "b": "Una lista de una creadora de comida: «5 cafés para trabajar en Polanco», con fotos y el enlace a la lista en el mapa de la app.",
    "c": "Un video de la historia de una cocinera: cuántos años lleva, su guisado estrella y cómo ahora publica su menú del día en la app.",
    "d": "Un meme chilango sobre la comida corrida de la oficina («cuando el de la fonda de siempre ya no tiene pechuga»), con el logo de la app.",
    "e": "Una captura de la app: el mapa de tu colonia con los menús de hoy y sus precios, con el texto «Mira qué hay hoy cerca».",
}
DESCUBRE = {
    "a": "Caminando o porque ya lo conozco",
    "b": "Por recomendación en WhatsApp de amigos o compañeros",
    "c": "En TikTok o Instagram",
    "d": "Buscando en Google Maps",
    "e": "En apps de comida a domicilio",
}
COMPARTE = {
    "a": "Una imagen con mi menú de hoy y el precio, lista para mis estados de WhatsApp.",
    "b": "Un video corto mío cocinando que la app me ayuda a hacer.",
    "c": "Un cartel con QR para la puerta: «Síguenos en Patio y entérate qué hay hoy».",
    "d": "Una publicación de la app presentándome como negocio fundador de mi colonia.",
}

estudio = {"nombre": "nichos", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "frecuencia", "grupos": ["comensal"], "tipo": "escala",
     "texto": "¿Qué tan seguido abrirías esta app entre semana para decidir dónde comer? (0 nunca, 4 casi todos los días)"},
    {"id": "seguir", "grupos": ["comensal"], "tipo": "escala",
     "texto": "¿Qué tan probable es que sigas a 3 o más lugares cerca de tu trabajo o casa para que te avisen su menú del día?"},
    {"id": "descubre", "grupos": ["comensal"], "tipo": "elegir", "opciones": DESCUBRE,
     "texto": "¿Cómo encuentras normalmente un lugar nuevo para comer?"},
    {"id": "pieza", "grupos": ["comensal"], "tipo": "elegir", "opciones": PIEZA,
     "texto": "Ves estas piezas en redes. ¿Con cuál de las `opciones` es más probable que descargues la app esta semana?"},
    {"id": "comparte", "grupos": ["negocio"], "tipo": "elegir", "opciones": COMPARTE,
     "texto": "¿Cuál de las `opciones` compartirías tú con tus clientes para que te sigan en la app?"},
    {"id": "publicar", "grupos": ["negocio"], "tipo": "escala",
     "texto": "¿Qué tan probable es que publiques tu menú del día en la app al menos 4 días a la semana?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-nichos-2026-12-24.json"))
