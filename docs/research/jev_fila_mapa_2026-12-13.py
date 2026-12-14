#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-12-13: qué datos de la fila del Mapa ayudan a decidir.

Parco: «¿esa información le sirve al comensal? ¿y la distancia? ¿a qué le damos más
jerarquía?». Cada dato se califica en tres situaciones y luego se escoge la fila completa.
Cada opción dice lo que cuesta (renglones, cuántos caben). Dos vueltas con orden al azar.

Uso: python3 docs/research/jev_fila_mapa_2026-12-13.py docs/research/jev-fila-mapa-2026-12-13.json
"""
import json, os, random, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(sys.argv[1])
VUELTAS = 2


def preguntar(state, questions):
    cuerpo = json.dumps({"model": "jev-latest", "state": state, "questions": questions}).encode()
    for intento in range(4):
        try:
            req = urllib.request.Request(
                "https://api.typesafe.ai/v1/systemone", data=cuerpo,
                headers={"Authorization": f"Bearer {os.environ['TYPESAFE_API_KEY']}", "Content-Type": "application/json"})
            return json.load(urllib.request.urlopen(req, timeout=180))["answers"]
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError):
            if intento == 3:
                raise
            time.sleep(3 * (intento + 1))


APP = (
    "Una app mexicana de celular para saber qué hay hoy en fondas, taquerías, cocinas económicas y cafés cercanos. Arriba hay un mapa con "
    "un punto por lugar y tu ubicación; abajo, una lista de los mismos lugares. Cada lugar de la lista lleva un punto verde si está abierto. "
    "Tocar un lugar abre su página, con el menú, la dirección completa y el horario.")
COMENSALES = {
    "oficina": "una persona de 30 años que trabaja en una oficina en Ciudad de México y decide a mediodía dónde comer",
    "senor": "un señor de 55 años en Ciudad de México que usa el celular para lo básico",
    "estudiante": "una estudiante de 21 años en Ciudad de México que busca algo rico y barato",
    "mama": "una mamá de 38 años en Ciudad de México que come seguido fuera con sus dos hijos",
    "foraneo": "un joven de 26 años que se mudó hace un mes a Ciudad de México y va conociendo lugares",
    "jubilada": "una señora jubilada de 67 años en Ciudad de México que come en fonditas de su colonia",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]
DATOS = {
    "precio": "el precio («$95»)",
    "calificacion": "la calificación y cuántas reseñas tiene («4.8 (126)»)",
    "distancia": "la distancia desde donde estás («300 m»)",
    "colonia": "el nombre de la colonia («Narvarte»)",
    "cierre": "la hora a la que cierra («Cierra a las 6 pm»)",
    "caras": "las fotos de los amigos que sigues y que van a ese lugar",
}
SITUACION = {
    "hambre": "Son las 2 de la tarde, tienes hambre y buscas a dónde ir cerca, ahora.",
    "otra_zona": "Estás en tu casa y buscas dónde comer mañana en otra zona de la ciudad, a 9 km.",
    "noche": "Son las 8 de la noche y apenas vas a salir a cenar.",
}
FILA = {
    "sin_colonia": "Dos renglones. Arriba: nombre y precio. Abajo: calificación, fotos de amigos que van y, a la derecha, la distancia. La colonia y la hora de cierre se leen en la página del lugar; si cierra en menos de media hora, la fila dice «Cierra pronto». Todas las filas miden igual. Caben 5 lugares.",
    "con_colonia": "Arriba: nombre y precio. Abajo: calificación, colonia y, a la derecha, la distancia. Si la colonia es larga, baja a un tercer renglón, así que unas filas son más altas que otras. Caben entre 4 y 5 lugares. No dice la hora de cierre.",
    "todo": "Tres renglones siempre. Nombre y precio; colonia y distancia; calificación, fotos de amigos y la hora a la que cierra. Caben 4 lugares.",
}


def elegir(persona, pregunta, seed):
    suma = {k: 0.0 for k in FILA}
    for v in range(VUELTAS):
        orden = list(FILA)
        random.Random(seed + 97 * v).shuffle(orden)
        r = preguntar({"app": APP, "opciones": {k: FILA[k] for k in orden}}, {
            "elige": {"type": "choice", "criteria": {k: f"`opciones.{k}`" for k in orden},
                      "instructions": f"Piensa como {persona}. {pregunta}"}})["elige"]
        for k in FILA:
            suma[k] += r["probabilities"].get(k, 0.0) / VUELTAS
    return suma


def leer(par):
    p, persona = par
    b = sum(map(ord, p))
    datos = {s: preguntar({"app": APP}, {
        d: {"type": "score", "criteria": GRADO,
            "instructions": f"Piensa como {persona}. {texto} Estás viendo la lista. ¿Qué tanto te ayuda {DATOS[d]} a decidir qué lugar abrir?"}
        for d in DATOS}) for s, texto in SITUACION.items()}
    filas = {
        "hambre": elegir(persona, SITUACION["hambre"] + " ¿Con cuál de las `opciones` decides más rápido?", b + 1),
        "otra_zona": elegir(persona, SITUACION["otra_zona"] + " ¿Con cuál de las `opciones` decides mejor?", b + 2),
        "noche": elegir(persona, SITUACION["noche"] + " ¿Con cuál de las `opciones` es menos probable que llegues y esté cerrado?", b + 3),
        "sencillez": elegir(persona, "¿Cuál de las `opciones` se te hace más fácil de leer de un vistazo?", b + 4),
    }
    return p, {"datos": {s: {d: x["score"] for d, x in r.items()} for s, r in datos.items()}, "filas": filas}


with ThreadPoolExecutor(max_workers=6) as pool:
    todo = dict(pool.map(leer, COMENSALES.items()))
OUT.write_text(json.dumps({"app": APP, "datos": DATOS, "situaciones": SITUACION, "filas": FILA, "comensales": todo}, indent=1, ensure_ascii=False), encoding="utf-8")
n = len(todo)
for s in SITUACION:
    print(s, {d: round(sum(r["datos"][s][d] for r in todo.values()) / n, 2) for d in DATOS})
for q in ("hambre", "otra_zona", "noche", "sencillez"):
    print("fila", q, {k: round(sum(r["filas"][q][k] for r in todo.values()) / n, 2) for k in FILA})
