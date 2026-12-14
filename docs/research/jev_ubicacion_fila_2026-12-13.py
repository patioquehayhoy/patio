#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-12-13: ¿lleva ubicación la fila del Mapa y cómo se escribe?

Parco: «si es conveniente que lleve la ubicación y redactada de qué forma». Cuatro
situaciones (cerca, zona conocida pero lejos, recién llegado, sin ubicación prendida), una
pregunta a la vez, orden al azar, tres vueltas. Cada opción se muestra como se leería, con
un caso corto y uno largo, y cuánto ocupa.

Uso: python3 docs/research/jev_ubicacion_fila_2026-12-13.py docs/research/jev-ubicacion-fila-2026-12-13.json
"""
import importlib.util, json, random, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(sys.argv[1])
# Mismas personas y misma llamada que el estudio de la fila; ese archivo corre al importarse,
# así que solo se toma su parte de definiciones.
fuente = (Path(__file__).parent / "jev_fila_mapa_2026-12-13.py").read_text(encoding="utf-8").split("GRADO = [")[0]
base = {}
exec(compile(fuente, "jev_fila_mapa", "exec"), base)
preguntar, APP, COMENSALES = base["preguntar"], base["APP"], base["COMENSALES"]
VUELTAS = 3

# Con ubicación prendida.
CON = {
    "nada": "No dice dónde está. Se ve en el mapa de arriba y en la página del lugar. No ocupa espacio.",
    "distancia": "«300 m» o «1.2 km». Siempre corto, en el mismo renglón de la calificación.",
    "minutos": "«5 min a pie» o «15 min a pie». Es un cálculo aproximado. Corto, en el mismo renglón de la calificación.",
    "colonia": "«Narvarte» o «Jardines del Pedregal de San Ángel». Ocupa un renglón más, así que cabe un lugar menos en la pantalla.",
    "colonia_distancia": "«Narvarte · 300 m» o «Jardines del Pedregal de San Ángel · 1.2 km». Ocupa un renglón más, así que cabe un lugar menos en la pantalla.",
    "calle": "«Dr. Vértiz 123» o «Av. División del Norte 2462, local 4». Ocupa un renglón más, así que cabe un lugar menos en la pantalla.",
}
# Sin ubicación: no hay distancia que dar.
SIN = {k: CON[k] for k in ("nada", "colonia", "calle")}
SITUACION = {
    "cerca": (CON, "Son las 2 de la tarde, tienes hambre y vas a ir a pie. Todos los lugares de la lista están a menos de 2 km de ti."),
    "lejos": (CON, "Estás en tu casa y buscas dónde comer el sábado. Moviste el mapa a otra parte de la ciudad, a 9 km."),
    "sin_ubicacion": (SIN, "Abriste la app y no le diste permiso de saber dónde estás, así que no puede decirte distancias."),
}
# La forma exacta de escribirlo.
TEXTO = {
    "distancia": {"300 m": "«300 m»", "a 300 m": "«a 300 m»", "A 300 m de ti": "«A 300 m de ti»"},
    "minutos": {"5 min a pie": "«5 min a pie», solo texto", "icono 5 min": "el dibujo de una persona caminando y «5 min»", "5 min": "«5 min», sin dibujo", "5 min a pie · 300 m": "«5 min a pie · 300 m»"},
    "colonia": {"Narvarte": "«Narvarte»", "En Narvarte": "«En Narvarte»", "Col. Narvarte": "«Col. Narvarte»", "Narvarte, Benito Juárez": "«Narvarte, Benito Juárez»"},
}


def elegir(persona, opciones, pregunta, seed):
    suma = {k: 0.0 for k in opciones}
    claves = {k: f"o{i}" for i, k in enumerate(opciones)}
    for v in range(VUELTAS):
        orden = list(opciones)
        random.Random(seed + 97 * v).shuffle(orden)
        r = preguntar({"app": APP, "opciones": {claves[k]: opciones[k] for k in orden}}, {
            "elige": {"type": "choice", "criteria": {claves[k]: f"`opciones.{claves[k]}`" for k in orden},
                      "instructions": f"Piensa como {persona}. {pregunta}"}})["elige"]
        for k in opciones:
            suma[k] += r["probabilities"].get(claves[k], 0.0) / VUELTAS
    return suma


def leer(par):
    p, persona = par
    b = sum(map(ord, p))
    r = {}
    for i, (s, (ops, texto)) in enumerate(SITUACION.items()):
        r[s] = elegir(persona, ops, f"{texto} Cada lugar de la lista ya trae nombre, precio y calificación. ¿Con cuál de las `opciones` decides mejor a qué lugar ir?", b + i)
        r[s + "_facil"] = elegir(persona, ops, f"{texto} ¿Con cuál de las `opciones` se te hace más fácil leer la lista de un vistazo?", b + 10 + i)
    for i, (t, ops) in enumerate(TEXTO.items()):
        r["texto_" + t] = elegir(persona, ops, "Cada lugar de la lista lleva este dato en letra chica. ¿Cuál de las `opciones` entiendes más rápido?", b + 20 + i)
    return p, r


with ThreadPoolExecutor(max_workers=6) as pool:
    todo = dict(pool.map(leer, COMENSALES.items()))
OUT.write_text(json.dumps({"app": APP, "con": CON, "sin": SIN, "situaciones": {k: v[1] for k, v in SITUACION.items()}, "texto": TEXTO, "comensales": todo}, indent=1, ensure_ascii=False), encoding="utf-8")
n = len(todo)
for q in next(iter(todo.values())):
    print(q, {k: round(sum(r[q][k] for r in todo.values()) / n, 2) for k in todo["oficina"][q]})
print("por persona, cerca:", {p: max(r["cerca"], key=r["cerca"].get) for p, r in todo.items()})
print("por persona, lejos:", {p: max(r["lejos"], key=r["lejos"].get) for p, r in todo.items()})
