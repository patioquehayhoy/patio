#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-11-28, tercera vuelta: dos dudas de Parco.

El costo de las tarjetas se corrigió a «una séptima parte»: miden 122 de 844 puntos (14 %);
en la segunda vuelta se dijo «una quinta parte» (era el 21 % del área que queda de la lista).

1. «Sin títulos pero sí agrupaciones»: ¿los grupos en caja llevan etiqueta arriba
   («Esta semana», «Abiertos ahora») o basta la caja, con el cuadrito de fecha o el puntito?
2. «Lo de los que sigues, no sé»: ¿fila de tarjetas arriba (como hoy), una sola línea o en la
   campanita de novedades? Cada opción dice cuánto ocupa.
Un criterio por pregunta; dos órdenes por pregunta.

Uso: python3 docs/research/jev_etiquetas_y_seguidos_2026-11-28.py docs/research/jev-etiquetas-y-seguidos-2026-11-28.json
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


APP_NEGOCIO = (
    "Una app mexicana de celular donde fondas, cocinas económicas, taquerías y personas que venden comida publican su menú del día. "
    "El negocio tiene una pantalla con todos los menús que ha hecho.")
APP_COMENSAL = (
    "Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos. La persona tiene una pantalla con los lugares que sigue "
    "(entre 10 y 70).")
NEGOCIOS = {
    "fonda": "una señora de 52 años con una fonda de comida corrida en la colonia Doctores; cambia los guisados cada día",
    "callejon": "una mujer de 45 años con una cocina económica en un callejón junto a oficinas; hace todo con prisa antes de abrir",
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

E_MENUS = {
    "con_etiqueta": "Los menús van en grupos, cada uno dentro de su caja blanca. Arriba de cada caja dice en letra chica qué es: «Lo que ven hoy», «Esta semana», «Este mes», «Anteriores». A la izquierda de cada menú va un cuadrito con su fecha: «SÁB 28».",
    "sin_etiqueta": "Los menús van en grupos, cada uno dentro de su caja blanca, sin nada escrito arriba. A la izquierda de cada menú va un cuadrito con su fecha: «SÁB 28», y lo de antes «OCT 9». El de hoy se ve en naranja y dice «Lo ven hoy».",
}
E_PATIOS = {
    "con_etiqueta": "Los lugares van en grupos, cada uno dentro de su caja blanca. Arriba de cada caja dice en letra chica qué es: «Abiertos ahora», «Cerrados ahora». Además, un puntito verde, amarillo o gris antes del nombre dice cómo está cada uno.",
    "sin_etiqueta": "Los lugares van en grupos, cada uno dentro de su caja blanca, sin nada escrito arriba: primero los abiertos y después los cerrados. Un puntito verde, amarillo o gris antes del nombre dice cómo está cada uno.",
}
SIGUES = {
    "tarjetas": "Arriba de tus lugares hay una fila de tarjetas con lo reciente de las personas que sigues («Caro armó la lista Tacos de canasta»); ocupa como una séptima parte de la pantalla antes de tu primer lugar. Si no sigues a nadie, no sale.",
    "linea": "Arriba de tus lugares hay una sola línea con lo más reciente de las personas que sigues: «Caro armó la lista Tacos de canasta · y 3 más». Al tocarla se ve todo. Ocupa lo que una fila delgada. Si no sigues a nadie, no sale.",
    "campanita": "Lo reciente de las personas que sigues está en otra pantalla, en la campanita de novedades; tus lugares empiezan de una vez.",
}
C_ETIQUETA_NEG = {
    "rapidez": "Quieres volver a usar el menú de la semana pasada. ¿Con cuál de las `opciones` lo encuentras más rápido?",
    "sencillez": "¿Cuál de las `opciones` se ve más sencilla y con lo justo?",
}
C_ETIQUETA_COM = {
    "abiertos": "Son las 2 de la tarde y quieres ver cuáles están abiertos. ¿Con cuál de las `opciones` los encuentras más rápido?",
    "sencillez": "¿Cuál de las `opciones` se ve más sencilla y con lo justo?",
    "sin_explicacion": "Es la primera vez que ves esta pantalla y nadie te explica nada. ¿Con cuál de las `opciones` entiendes antes qué significa cada grupo?",
}
C_SIGUES = {
    "decidir": "Son las 2 de la tarde, tienes hambre y abres la pantalla de los lugares que sigues. ¿Con cuál de las `opciones` decides más rápido a dónde ir?",
    "sencillez": "¿Cuál de las `opciones` se ve más sencilla y con lo justo?",
    "enterarte": "Quieres enterarte de vez en cuando de lo que hacen las personas que sigues. ¿Con cuál de las `opciones` te enteras sin que te estorbe?",
}


def elegir(app, persona, opciones, pregunta, seed):
    suma = {k: 0.0 for k in opciones}
    for v in range(VUELTAS):
        orden = list(opciones)
        random.Random(seed + 97 * v).shuffle(orden)
        r = preguntar({"app": app, "opciones": {k: opciones[k] for k in orden}}, {
            "elige": {"type": "choice", "criteria": {k: f"`opciones.{k}`" for k in orden},
                      "instructions": f"Piensa como {persona}. {pregunta}"}})["elige"]
        for k in opciones:
            suma[k] += r["probabilities"].get(k, 0.0) / VUELTAS
    return {"probabilidades": suma, "elige": max(suma, key=suma.get)}


def leer_negocio(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {f"etiqueta_{c}": elegir(APP_NEGOCIO, persona, E_MENUS, q, b + i) for i, (c, q) in enumerate(C_ETIQUETA_NEG.items())}


def leer_comensal(par):
    p, persona = par
    b = sum(map(ord, p))
    r = {f"etiqueta_{c}": elegir(APP_COMENSAL, persona, E_PATIOS, q, b + i) for i, (c, q) in enumerate(C_ETIQUETA_COM.items())}
    r |= {f"sigues_{c}": elegir(APP_COMENSAL, persona, SIGUES, q, b + 20 + i) for i, (c, q) in enumerate(C_SIGUES.items())}
    r["interes"] = preguntar({"app": APP_COMENSAL}, {"x": {"type": "score", "criteria": GRADO,
        "instructions": f"Piensa como {persona}. ¿Qué tanto te interesa ver qué lugares siguen o qué listas arman las personas que conoces, mientras decides dónde comer?"}})["x"]["score"]
    return p, r


def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        negocios = dict(pool.map(leer_negocio, NEGOCIOS.items()))
        comensales = dict(pool.map(leer_comensal, COMENSALES.items()))
    OUT.write_text(json.dumps({"opciones": {"menus": E_MENUS, "patios": E_PATIOS, "sigues": SIGUES}, "vueltas": VUELTAS,
                               "negocios": negocios, "comensales": comensales}, indent=1, ensure_ascii=False), encoding="utf-8")
    for lado, datos in (("NEGOCIOS", negocios), ("COMENSALES", comensales)):
        tot = {}
        for r in datos.values():
            for k, v in r.items():
                if k == "interes":
                    tot.setdefault("interes", []).append(v)
                    continue
                for o, pr in v["probabilidades"].items():
                    tot.setdefault(k, {}).setdefault(o, []).append(pr)
        print(f"\n=== {lado} (promedio de 6) ===")
        for k, ops in tot.items():
            if k == "interes":
                print("  interes (0–4):", round(sum(ops) / len(ops), 2))
            else:
                print(f"  {k}: {({o: round(sum(ps) / len(ps), 2) for o, ps in ops.items()})}")
        print("  por persona:", {p: {k: v["elige"] for k, v in r.items() if k != "interes"} for p, r in datos.items()})


main()
