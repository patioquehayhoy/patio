#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-11-28, segunda vuelta.

La primera (jev_menus_patios_2026-11-28.py) preguntaba «ves más rápido lo que buscas y
sabes dónde estás»: «sabes dónde estás» empuja hacia un título. Aquí el título se pregunta
por separado con tres criterios (rapidez, sencillez y no equivocarse de pantalla), y cada
opción dice lo que cuesta. Lo mismo con los íconos, la fila de tres renglones y la fila de
«De quienes sigues», que en la primera vuelta no decían cuánto espacio ocupan.

Uso: python3 docs/research/jev_titulo_e_iconos_2026-11-28.py docs/research/jev-titulo-e-iconos-2026-11-28.json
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
    "El negocio tiene una pantalla con todos los menús que ha hecho. Abajo hay una barra fija con las partes de la app y la que está abierta "
    "se ve en naranja y con su nombre escrito: Menús, Actividad, Crear, Mi negocio, Ajustes.")
APP_COMENSAL = (
    "Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos. La persona tiene una pantalla con los lugares que sigue "
    "(entre 10 y 70). Abajo hay una barra fija con las partes de la app y la que está abierta se ve en naranja y con su nombre escrito: "
    "Mapa, Lugares, Perfil.")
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


def titulos(nombre, que):
    return {
        "grande": f"Arriba, en letras muy grandes, dice «{nombre}»; por ese espacio se ve {que} menos en la pantalla. Debajo empieza la lista.",
        "chico": f"Arriba, centrado y en letra normal, dice «{nombre}»; ocupa poco. Debajo empieza la lista.",
        "sin_titulo": f"Arriba no dice nada y la lista empieza más arriba. Que estás en «{nombre}» se ve abajo, en la barra.",
    }


ICONO = {
    "pin_y_punto": "A la izquierda de cada lugar hay siempre el mismo dibujo de ubicación con un puntito verde, amarillo o gris según si está abierto. El nombre empieza un poco más a la derecha.",
    "tipo_y_punto": "A la izquierda de cada lugar hay un dibujo distinto según el tipo (olla, taco, taza, pescado) con el mismo puntito. El nombre empieza un poco más a la derecha.",
    "solo_punto": "No hay dibujo: solo el puntito antes del nombre.",
    "sin_nada": "No hay dibujo ni puntito. Los abiertos y los cerrados se separan con un título: «Abiertos ahora» y «Cerrados ahora».",
}
FILA = {
    "tres_renglones": "Cada lugar tiene tres renglones: nombre y precio; colonia y distancia; calificación y a qué hora cierra. Caben menos lugares en la pantalla.",
    "dos_renglones": "Cada lugar tiene dos renglones: nombre y precio; colonia y distancia con la hora a la que cierra. La calificación se ve al abrir el lugar. Caben más lugares en la pantalla.",
}
SIGUES = {
    "arriba": "Arriba de tus lugares hay una fila de tarjetas con lo reciente de las personas que sigues; ocupa como una quinta parte de la pantalla antes de tu primer lugar.",
    "aparte": "Lo reciente de las personas que sigues está en otra pantalla, en la campanita de novedades; tus lugares empiezan de una vez.",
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


CRITERIOS_TITULO = {
    "rapidez": "¿Con cuál de las `opciones` llegas más rápido a lo que buscas?",
    "sencillez": "¿Cuál de las `opciones` se ve más sencilla y con lo justo, sin repetir información?",
    "no_equivocarse": "A veces tocas con prisa y te equivocas de pantalla. ¿Con cuál de las `opciones` te das cuenta antes de que estás en otra?",
}


def leer_negocio(par):
    p, persona = par
    b = sum(map(ord, p))
    ops = titulos("Menús", "un menú")
    return p, {f"titulo_{c}": elegir(APP_NEGOCIO, persona, ops, f"Quieres volver a usar un menú de otro día. {q}", b + i)
               for i, (c, q) in enumerate(CRITERIOS_TITULO.items())}


def leer_comensal(par):
    p, persona = par
    b = sum(map(ord, p))
    ops = titulos("Lugares", "un lugar")
    r = {f"titulo_{c}": elegir(APP_COMENSAL, persona, ops, f"Quieres decidir a qué lugar ir hoy. {q}", b + i)
         for i, (c, q) in enumerate(CRITERIOS_TITULO.items())}
    r["icono_encontrar_abiertos"] = elegir(APP_COMENSAL, persona, ICONO, "Son las 2 de la tarde y quieres ver cuáles están abiertos. ¿Con cuál de las `opciones` los encuentras más rápido?", b + 10)
    r["icono_sencilla"] = elegir(APP_COMENSAL, persona, ICONO, "¿Cuál de las `opciones` se ve más sencilla, sin distraerte?", b + 11)
    r["fila_decidir"] = elegir(APP_COMENSAL, persona, FILA, "Son las 2 de la tarde y ves los lugares que sigues. ¿Con cuál de las `opciones` decides más rápido a cuál ir?", b + 12)
    r["sigues_decidir"] = elegir(APP_COMENSAL, persona, SIGUES, "Son las 2 de la tarde, tienes hambre y abres la pantalla de los lugares que sigues. ¿Con cuál de las `opciones` decides más rápido?", b + 13)
    return p, r


def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        negocios = dict(pool.map(leer_negocio, NEGOCIOS.items()))
        comensales = dict(pool.map(leer_comensal, COMENSALES.items()))
    crudo = {"app_negocio": APP_NEGOCIO, "app_comensal": APP_COMENSAL, "vueltas": VUELTAS,
             "opciones": {"titulo_negocio": titulos("Menús", "un menú"), "titulo_comensal": titulos("Lugares", "un lugar"),
                          "icono": ICONO, "fila": FILA, "sigues": SIGUES},
             "criterios_titulo": CRITERIOS_TITULO, "negocios": negocios, "comensales": comensales}
    OUT.write_text(json.dumps(crudo, indent=1, ensure_ascii=False), encoding="utf-8")
    for lado, datos in (("NEGOCIOS", negocios), ("COMENSALES", comensales)):
        tot = {}
        for r in datos.values():
            for k, v in r.items():
                for o, pr in v["probabilidades"].items():
                    tot.setdefault(k, {}).setdefault(o, []).append(pr)
        print(f"\n=== {lado} (promedio de 6 personas) ===")
        for k, ops in tot.items():
            print(f"  {k}: {({o: round(sum(ps) / len(ps), 2) for o, ps in ops.items()})}")
        print("  por persona, título:", {p: {k.replace('titulo_', ''): v["elige"] for k, v in r.items() if k.startswith("titulo_")} for p, r in datos.items()})


main()
