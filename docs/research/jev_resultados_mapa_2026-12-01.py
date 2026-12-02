#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-12-01: qué dice un resultado del Mapa al buscar un platillo.

Hoy, al buscar «pozole» en el Mapa, cada fila dice el lugar (nombre, colonia,
distancia) y no el platillo que coincidió; si un lugar tiene dos pozoles sale
dos veces igual. Parco pidió preguntar a Jev cómo identificarlo: fila del
lugar, platillo en un renglón, platillo primero o separar Platillos y Lugares.
Cada opción dice lo que cuesta (renglones, cuántos caben). Un criterio por
pregunta (lección del 28 nov). Dos vueltas con orden al azar.

Uso: python3 docs/research/jev_resultados_mapa_2026-12-01.py docs/research/jev-resultados-mapa-2026-12-01.json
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
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as error:
            if intento == 3:
                raise
            time.sleep(3 * (intento + 1))



APP = (
    "Una app mexicana de celular para saber qué hay hoy en fondas, taquerías, cocinas económicas y cafés cercanos. Arriba hay un mapa con "
    "puntos de los lugares y abajo una hoja con una lista. En la hoja hay un buscador: puedes escribir un platillo («pozole») o un lugar. "
    "Al buscar, el mapa deja solo los puntos que coinciden y la lista muestra los resultados. Tocar un resultado abre la página del lugar.")
APP_NEGOCIO = APP + (" Los negocios publican ahí su menú del día; la gente que busca un platillo puede encontrar el suyo.")

COMENSALES = {
    "oficina": "una persona de 30 años que trabaja en una oficina en Ciudad de México y decide a mediodía dónde comer",
    "senor": "un señor de 55 años en Ciudad de México que usa el celular para lo básico",
    "estudiante": "una estudiante de 21 años en Ciudad de México que busca algo rico y barato",
    "mama": "una mamá de 38 años en Ciudad de México que come seguido fuera con sus dos hijos",
    "foraneo": "un joven de 26 años que se mudó hace un mes a Ciudad de México y va conociendo lugares",
    "jubilada": "una señora jubilada de 67 años en Ciudad de México que come en fonditas de su colonia",
}
NEGOCIOS = {
    "fonda": "una señora de 52 años con una fonda de comida corrida en la colonia Doctores; cambia los guisados cada día",
    "taquero": "un taquero de 38 años con un puesto en Iztapalapa",
    "restaurantera": "una restaurantera de 44 años con una cocina de comida corrida y seis empleados en Coyoacán",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]

FILA = {
    "lugar": "Cada resultado es la fila del lugar, igual que sin buscar: nombre del lugar, colonia y distancia, y si está abierto. No dice el platillo. Si un lugar tiene dos platillos que coinciden, sale una sola vez. Caben 5 resultados en la hoja.",
    "renglon": "Cada resultado es la fila del lugar con un renglón más abajo con el platillo que coincidió y su precio: «Pozole rojo · $120». Si coinciden dos, «Pozole rojo · $120 y 1 más». Cada fila es un renglón más alta: caben 4 resultados en la hoja.",
    "platillo_primero": "Cada resultado empieza por el platillo en negritas y su precio («Pozole rojo   $120») y abajo el lugar, colonia y distancia. Un lugar con dos pozoles sale dos veces, una por platillo. Caben 4 resultados en la hoja.",
    "dos_listas": "Arriba de la lista hay dos pestañas, «Platillos» y «Lugares». En Platillos, cada resultado empieza por el platillo; en Lugares, la fila del lugar sin platillo. Hay que elegir la pestaña; caben 4 resultados en la hoja.",
}
TOQUE = {
    "ficha": "Al tocar el resultado se abre la página del lugar desde arriba, y buscas el platillo en su menú.",
    "platillo": "Al tocar el resultado se abre la página del lugar ya bajada hasta ese platillo, que se ve resaltado un momento.",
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


def escalas(app, persona, preguntas):
    return preguntar({"app": app}, {
        k: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {p}"} for k, p in preguntas.items()})


def leer_comensal(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {
        "rapidez": elegir(APP, persona, FILA, "Son las 2 de la tarde y escribes «pozole». ¿Con cuál de las `opciones` decides más rápido a dónde ir?", b + 1),
        "no_equivocarse": elegir(APP, persona, FILA, "Escribes «chiles en nogada». ¿Con cuál de las `opciones` es menos probable que vayas a un lugar que no lo tiene o que cuesta más de lo que pensabas?", b + 2),
        "sencillez": elegir(APP, persona, FILA, "¿Cuál de las `opciones` se te hace más sencilla de entender la primera vez?", b + 3),
        "lugar_por_nombre": elegir(APP, persona, FILA, "Escribes «Fonda Lupita», el nombre de un lugar que ya conoces. ¿Con cuál de las `opciones` lo encuentras más rápido?", b + 4),
        "toque": elegir(APP, persona, TOQUE, "Buscaste «pozole» y tocas un resultado. ¿Qué esperas que pase, según las `opciones`?", b + 5),
        "escalas": escalas(APP, persona, {
            "necesita_platillo": "Buscaste «pozole». ¿Qué tanto necesitas que cada resultado diga el nombre del pozole y su precio, aunque por eso quepa un resultado menos?",
            "duda_lugar": "Si el resultado solo dice el nombre del lugar, ¿qué tanto dudarías de que ahí haya pozole hoy?",
        }),
    }


def leer_negocio(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {
        "te_conviene": elegir(APP_NEGOCIO, persona, FILA, "Alguien cerca busca un platillo que tú vendes hoy. ¿Con cuál de las `opciones` es más probable que escoja tu lugar?", b + 1),
        "escalas": escalas(APP_NEGOCIO, persona, {
            "precio_visible": "¿Qué tanto te conviene que el precio de tu platillo se vea en el resultado, antes de que abran tu página?",
        }),
    }


def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        comensales = dict(pool.map(leer_comensal, COMENSALES.items()))
        negocios = dict(pool.map(leer_negocio, NEGOCIOS.items()))
    crudo = {"app": APP, "vueltas": VUELTAS, "opciones": {"fila": FILA, "toque": TOQUE}, "comensales": comensales, "negocios": negocios}
    OUT.write_text(json.dumps(crudo, indent=1, ensure_ascii=False), encoding="utf-8")

    for lado, datos in (("COMENSALES", comensales), ("NEGOCIOS", negocios)):
        print(f"\n=== {lado} ===")
        tot, esc = {}, {}
        for p, r in datos.items():
            print(f"\n{p}")
            for k, v in r.items():
                if k == "escalas":
                    print("  escalas:", {n: round(x["score"], 2) for n, x in v.items()})
                    for n, x in v.items():
                        esc.setdefault(n, []).append(x["score"])
                    continue
                print(f"  {k}: {v['elige']} {({a: round(b, 2) for a, b in v['probabilidades'].items()})}")
                for o, pr in v["probabilidades"].items():
                    tot.setdefault(k, {}).setdefault(o, []).append(pr)
        print("\nPromedio por pregunta:")
        for k, ops in tot.items():
            print(f"  {k}: {({o: round(sum(ps) / len(ps), 2) for o, ps in ops.items()})}")
        print("Promedio escalas (0–4):", {n: round(sum(v) / len(v), 2) for n, v in esc.items()})


main()
