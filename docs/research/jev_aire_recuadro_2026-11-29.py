#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-11-29: el aire alrededor del recuadro en las listas.

Parco: «a mí me gusta más opción B, se siente más alineado… ¿qué dice Jev y Apple?». Opciones en
orden al azar, sin nombres de marca, diciendo lo que cuesta cada una. Jev lee palabras, no imágenes.

Uso: python3 docs/research/jev_aire_recuadro_2026-11-29.py docs/research/jev-aire-recuadro-2026-11-29.json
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


APP = ("Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos; los negocios publican ahí su menú del día. "
       "Los lugares salen en una caja blanca con las esquinas suaves, uno por renglón. Cada renglón empieza con un cuadrito de esquinas "
       "suaves con un dibujo o una foto, y a su derecha el nombre, la colonia y la calificación.")
NEGOCIOS = {
    "fonda": "una señora de 52 años con una fonda de comida corrida en la colonia Doctores",
    "callejon": "una mujer de 45 años con una cocina económica en un callejón junto a oficinas",
    "cocina": "un hombre de 34 años con una cocina económica y dos empleados",
    "casa": "una mujer de 29 años que vende comida hecha en su casa a vecinos por mensaje",
    "taquero": "un taquero de 38 años con un puesto en Iztapalapa",
    "restaurantera": "una restaurantera de 44 años con una cocina de comida corrida y seis empleados en Coyoacán",
}
COMENSALES = {
    "oficina": "una persona de 30 años que trabaja en una oficina en Ciudad de México y decide a mediodía dónde comer",
    "senor": "un señor de 55 años en Ciudad de México que usa el celular para lo básico",
    "estudiante": "una estudiante de 21 años en Ciudad de México que busca algo rico y barato",
    "mama": "una mamá de 38 años en Ciudad de México que come seguido fuera con sus dos hijos",
    "foraneo": "un joven de 26 años que se mudó hace un mes a Ciudad de México y va conociendo lugares",
    "jubilada": "una señora jubilada de 67 años en Ciudad de México que come en fonditas de su colonia",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]

AIRE = {
    "amplio": "El cuadrito queda a casi 3 milímetros de la orilla de la caja, igual a la izquierda que arriba; del cuadrito al texto hay 2 milímetros. La caja queda un poco más alta.",
    "justo": "El cuadrito queda a 2 milímetros de la orilla de la caja, igual a la izquierda, arriba y abajo, y también 2 milímetros hasta el texto. La caja queda un poco más baja y el texto gana un poquito de ancho.",
    "disparejo": "El cuadrito queda a casi 3 milímetros de la orilla izquierda y a 2 milímetros de la de arriba; del cuadrito al texto hay 2 milímetros.",
}
PREGUNTAS = [
    ("alineado", "¿Con cuál de las `opciones` se ve más alineado y parejo?"),
    ("bien_hecha", "¿Con cuál de las `opciones` la lista se ve más ordenada y bien hecha?"),
    ("comoda", "¿Con cuál de las `opciones` se lee más a gusto, sin que se sienta amontonado?"),
    ("rapido", "Tienes prisa y hay muchos lugares en la lista. ¿Con cuál de las `opciones` encuentras más rápido el que buscas?"),
]
ESCALA = "¿Qué tanto notarías la diferencia entre 2 y 3 milímetros de aire alrededor del cuadrito?"


def leer(par):
    p, persona = par
    b = sum(map(ord, p))
    salida = {}
    for k, (nombre, q) in enumerate(PREGUNTAS):
        suma = {o: 0.0 for o in AIRE}
        for v in range(VUELTAS):
            orden = list(AIRE)
            random.Random(b + 13 * k + 97 * v).shuffle(orden)
            r = preguntar({"app": APP, "opciones": {o: AIRE[o] for o in orden}}, {
                "elige": {"type": "choice", "criteria": {o: f"`opciones.{o}`" for o in orden},
                          "instructions": f"Piensa como {persona}. {q}"}})["elige"]
            for o in AIRE:
                suma[o] += r["probabilities"].get(o, 0.0) / VUELTAS
        salida[nombre] = {"probabilidades": suma, "elige": max(suma, key=suma.get)}
    salida["nota"] = preguntar({"app": APP}, {"nota": {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {ESCALA}"}})["nota"]["score"]
    return p, salida


with ThreadPoolExecutor(6) as ex:
    grupos = {"negocios": dict(ex.map(leer, NEGOCIOS.items())), "comensales": dict(ex.map(leer, COMENSALES.items()))}
res = {"modelo": "jev-latest", "vueltas": VUELTAS, **grupos}
todos = {**grupos["negocios"], **grupos["comensales"]}
prom = lambda datos, q: {o: round(sum(d[q]["probabilidades"][o] for d in datos.values()) / len(datos), 3) for o in AIRE}
res["promedios"] = {q: {"todos": prom(todos, q), **{g: prom(d, q) for g, d in grupos.items()}} for q, _ in PREGUNTAS}
res["nota"] = round(sum(d["nota"] for d in todos.values()) / len(todos), 2)
OUT.write_text(json.dumps(res, ensure_ascii=False, indent=1))
for q, texto in PREGUNTAS:
    print(f"\n{q}: {texto}")
    for g in ("todos", "negocios", "comensales"):
        print("  ", g, {o: f"{v:.0%}" for o, v in sorted(res["promedios"][q][g].items(), key=lambda x: -x[1])})
    print("   fonda elige:", todos["fonda"][q]["elige"])
print("\nnota (0 a 4):", res["nota"])
