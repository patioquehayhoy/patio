#!/usr/bin/env python3
"""Jev (TypeSafe) sobre el interruptor Mensual/Anual de la pantalla de planes, 29 dic 2026: A, lo elegido en gris (la
pieza que tiene la app) contra B, lo elegido al revés del fondo (blanco en oscuro, negro en claro), como Higgsfield.
Un criterio por pregunta y el costo de cada opción dicho. Solo texto."""
import json, os, random, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(sys.argv[1])


def preguntar(state, questions):
    req = urllib.request.Request("https://api.typesafe.ai/v1/systemone",
        data=json.dumps({"model": "jev-latest", "state": state, "questions": questions}).encode(),
        headers={"Authorization": f"Bearer {os.environ['TYPESAFE_API_KEY']}", "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=180))["answers"]


def con_reintento(trabajo):
    for intento in range(5):
        try:
            return preguntar(*trabajo)
        except Exception as e:
            print("reintento", intento + 1, e, file=sys.stderr, flush=True)
            if intento == 4:
                raise
            time.sleep(5 * (intento + 1))


APP = ("Una app mexicana de celular donde fondas, cocinas económicas, taquerías y cocinas en casa publican su menú del día. "
       "La pantalla donde el negocio elige su plan tiene arriba un interruptor de dos opciones, «Mensual» y «Anual · ahorras $178». "
       "Debajo hay tres recuadros con los precios de los planes y, abajo del todo, un botón naranja para empezar.")
NEGOCIOS = {
    "fondera": "una señora de 52 años dueña de una fonda de comida corrida en la colonia Narvarte, CDMX",
    "callejon": "una persona de 45 años que atiende sola, sin empleados, una cocina chica en un callejón",
    "cocina": "una persona de 34 años que tiene una cocina económica con dos empleados y quiere atraer oficinistas",
    "casa": "una mujer de 29 años que vende comida desde su casa por WhatsApp",
    "taquero": "un taquero de 40 años con un puesto fijo",
    "restaurante": "una restaurantera de 38 años con carta fija y 2 sucursales",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]
MODOS = {
    "oscuro": {
        "A": "La pantalla está en modo oscuro, con fondo casi negro. La opción elegida del interruptor se marca con un fondo gris medio "
             "y letra blanca en negritas, sobre un riel gris oscuro. Se distingue de la otra opción y no brilla más que los precios.",
        "B": "La pantalla está en modo oscuro, con fondo casi negro. La opción elegida del interruptor se marca con un fondo blanco "
             "y letra negra en negritas, sobre un riel gris oscuro. Es lo más brillante de la parte de arriba, más que los precios.",
    },
    "claro": {
        "A": "La pantalla está en modo claro, con fondo blanco hueso. La opción elegida del interruptor se marca con un fondo blanco "
             "y letra negra en negritas, sobre un riel gris claro. Se distingue de la otra opción con poco contraste.",
        "B": "La pantalla está en modo claro, con fondo blanco hueso. La opción elegida del interruptor se marca con un fondo negro "
             "y letra blanca en negritas, sobre un riel gris claro. Es lo que más contrasta de la parte de arriba, más que los precios.",
    },
}
PREGUNTAS = {
    "ver": "Con el interruptor como dice `opcion`, ¿qué tan fácil te sería ver cuál opción está elegida?",
    "ruido": "Con el interruptor como dice `opcion`, ¿qué tanto ruido o distracción te causaría en la pantalla?",
    "precios": "Con el interruptor como dice `opcion`, ¿qué tan fácil te sería fijarte primero en los precios?",
}


def main():
    random.seed(202612293)
    trabajos = {}
    for p, persona in NEGOCIOS.items():
        for modo, ops in MODOS.items():
            for k, o in ops.items():
                trabajos[("S", p, modo, k)] = ({"app": APP, "opcion": o}, {
                    n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"} for n, t in PREGUNTAS.items()})
            for r in range(3):
                orden = list(ops); random.shuffle(orden)
                trabajos[("C", p, modo, r)] = ({"app": APP, "opciones": {k: ops[k] for k in orden}}, {"elige": {
                    "type": "choice", "criteria": {k: f"La opción `opciones.{k}`." for k in orden},
                    "instructions": f"Piensa como {persona}. ¿Cuál de las `opciones` preferirías ver en tu celular?"}})
    print("llamadas:", len(trabajos), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(trabajos, ex.map(con_reintento, trabajos.values())))
    OUT.write_text(json.dumps({"app": APP, "negocios": NEGOCIOS, "modos": MODOS,
                               "llamadas": [{"clave": list(k), "state": trabajos[k][0], "preguntas": trabajos[k][1], "answers": resp[k]}
                                            for k in trabajos]}, indent=1, ensure_ascii=False), encoding="utf-8")
    for modo in MODOS:
        print(f"\n== {modo}: ver / ruido / precios")
        for p in NEGOCIOS:
            print(f"  {p:11}", " | ".join(f"{k} " + "/".join(f"{resp[('S', p, modo, k)][n]['score']:.2f}" for n in PREGUNTAS) for k in "AB"))
        for k in "AB":
            print(f"  media {k}", "/".join(f"{sum(resp[('S', p, modo, k)][n]['score'] for p in NEGOCIOS) / len(NEGOCIOS):.2f}" for n in PREGUNTAS))
        tot = {k: 0.0 for k in "AB"}
        for p in NEGOCIOS:
            rs = [resp[("C", p, modo, r)]["elige"] for r in range(3)]
            pr = {k: round(sum(r["probabilities"].get(k, 0) for r in rs) / 3, 2) for k in "AB"}
            for k in "AB":
                tot[k] += pr[k] / len(NEGOCIOS)
            print(f"  elige {p:11}", [r["choice"] for r in rs], pr)
        print("  elige todos", {k: round(v, 2) for k, v in tot.items()})


main()
