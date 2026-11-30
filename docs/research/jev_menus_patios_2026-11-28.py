#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-11-28: cómo se ven Menús (negocio) y Patios (comensal).

Parco pidió consultar a Jev porque varias de las maquetas de hoy reabrían
decisiones suyas: título grande, menús sin nombre, tarjetas, índice de letras,
calificación en la fila, «De quienes sigues», mantener presionado.

Negocios: título, cómo se identifica un menú, qué va en el cuadrito de fecha,
agrupación y mantener presionado. Comensales: título, agrupación, ícono,
calificación, letras, «De quienes sigues» y mantener presionado.
Cada elección se pregunta dos veces con el orden de opciones al azar y se
promedia. Opciones en texto, sin nombres de marca. Solo texto.

Uso: python3 docs/research/jev_menus_patios_2026-11-28.py docs/research/jev-menus-patios-2026-11-28.json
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


APP_NEGOCIO = (
    "Una app mexicana de celular donde fondas, cocinas económicas, taquerías y personas que venden comida publican su menú del día. "
    "El negocio tiene una pantalla con todos los menús que ha hecho: el que está a la vista hoy, los programados, los borradores y los de días "
    "anteriores. Desde ahí vuelve a usar uno. Abajo hay una barra fija con las partes de la app y la que está abierta se ve en naranja y con su "
    "nombre escrito: Menús, Actividad, Crear, Mi negocio, Ajustes.")
APP_COMENSAL = (
    "Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos: fondas, taquerías, cafés. La persona tiene una pantalla "
    "con los lugares que sigue (entre 10 y 70). Abajo hay una barra fija con las partes de la app y la que está abierta se ve en naranja y con su "
    "nombre escrito: Mapa, Lugares, Perfil.")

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

# ── Negocio ──────────────────────────────────────────────────────────────────
N_TITULO = {
    "grande": "Arriba de la pantalla, en letras muy grandes, dice «Menús». Debajo vienen un buscador y la lista de menús.",
    "sin_titulo": "Arriba no dice nada: la pantalla empieza directo con un buscador y la lista de menús. Que estás en «Menús» se ve abajo, en la barra.",
    "chico": "Arriba, centrado y en letra normal, dice «Menús». Debajo vienen un buscador y la lista de menús.",
}
N_FILA = {
    "mes_y_dia": "A la izquierda, un cuadrito como hoja de calendario con el mes y el número: «NOV 28». Al lado, en negritas, el nombre que le pusiste o, si no le pusiste, el día de la semana: «Sábado». Abajo, «14 platillos».",
    "dia_semana": "A la izquierda, un cuadrito con el día de la semana y el número: «SÁB 28». Al lado, en negritas, el nombre que le pusiste o, si no le pusiste, «Menú del día». Abajo, «14 platillos».",
    "texto": "Sin cuadrito. En negritas, «Menú del 28 de noviembre». Abajo, «Publicado · 28 de noviembre» y «14 platillos».",
    "platillos": "Sin cuadrito. En negritas, los primeros platillos: «Sopa de fideo, Consomé de pollo y 12 más». Abajo, la fecha y «14 platillos».",
}
N_CUADRO = {
    "dia_semana": "El cuadrito dice siempre el día de la semana y el número: «JUE 26».",
    "mes": "El cuadrito dice siempre el mes y el número: «NOV 26».",
    "cambia": "El cuadrito dice el día de la semana y el número si es de estos días («JUE 26»), y el mes y el número si es de antes («OCT 9»).",
}
N_GRUPO = {
    "cajas": "Los menús van en grupos, cada grupo dentro de una caja blanca redondeada y con su título arriba: «Lo que ven hoy», «Esta semana», «Este mes».",
    "titulos": "Los menús van uno tras otro separados por una línea fina, sin cajas, con un título chico arriba de cada grupo: «Lo que ven hoy», «Esta semana», «Este mes».",
    "corrida": "Una sola lista de menús, del más nuevo al más viejo, sin títulos de grupo ni cajas.",
}
N_MANTENER = {
    "menu": "Se abre un menú de ese menú con sus opciones: publicarlo hoy igual, editarlo, renombrarlo, seleccionar varios o eliminarlo.",
    "seleccionar": "Aparecen unos círculos a la izquierda para escoger varios menús a la vez.",
    "mover": "Se levanta y lo puedes arrastrar a otro lugar de la lista.",
    "nada": "No pasa nada; solo se abre con un toque normal.",
}

# ── Comensal ─────────────────────────────────────────────────────────────────
C_TITULO = {
    "grande": "Arriba de la pantalla, en letras muy grandes, dice «Lugares». Debajo vienen un buscador, unos filtros y la lista.",
    "sin_titulo": "Arriba no dice nada: la pantalla empieza directo con un buscador, unos filtros y la lista. Que estás en «Lugares» se ve abajo, en la barra.",
    "chico": "Arriba, centrado y en letra normal, dice «Lugares». Debajo vienen un buscador, unos filtros y la lista.",
}
C_GRUPO = {
    "abierto": "Los lugares van en dos grupos: primero «Abiertos ahora» y después «Cerrados ahora». Dentro de cada grupo van por orden alfabético.",
    "alfabetico": "Una sola lista de la A a la Z. Cada fila dice si está abierto y a qué hora cierra.",
    "cerca": "Una sola lista, del más cercano al más lejano. Cada fila dice si está abierto y a qué hora cierra.",
}
C_ICONO = {
    "pin": "A la izquierda de cada lugar hay siempre el mismo dibujo de ubicación, con un puntito verde, amarillo o gris según si está abierto.",
    "tipo": "A la izquierda de cada lugar hay un dibujo distinto según el tipo: una olla para fonda, un taco, una taza, un pescado. Lleva un puntito verde, amarillo o gris según si está abierto.",
    "punto": "No hay dibujo: solo un puntito verde, amarillo o gris antes del nombre según si está abierto.",
    "nada": "No hay dibujo ni puntito. Si está abierto lo dice en texto: «Cierra 17:00».",
}
C_FILA = {
    "tres": "Cada lugar tiene tres renglones: nombre y precio; colonia y distancia; y su calificación con la hora a la que cierra.",
    "dos": "Cada lugar tiene dos renglones: nombre y precio; y colonia y distancia con la hora a la que cierra. La calificación se ve al abrir el lugar.",
}
C_LETRAS = {
    "letras": "A la derecha hay una tira con las letras del abecedario; tocas una y la lista salta a esa letra.",
    "buscador": "No hay tira de letras; si quieres uno en particular escribes su nombre en el buscador.",
}
C_SIGUES = {
    "arriba": "Arriba de tus lugares hay una fila de tarjetas con lo reciente de las personas que sigues: «Caro armó la lista Tacos de canasta».",
    "aparte": "Eso no va con tus lugares: está en otra pantalla, en la campanita de novedades, junto a comentarios y me gusta.",
    "nada": "Eso no aparece en ninguna parte.",
}
C_MANTENER = {
    "menu": "Se abre un menú de ese lugar con sus opciones: añadirlo a una lista, compartirlo, seleccionar varios o dejar de seguirlo.",
    "seleccionar": "Aparecen unos círculos a la izquierda para escoger varios lugares a la vez.",
    "nada": "No pasa nada; solo se abre con un toque normal.",
}


def elegir(app, persona, opciones, pregunta, seed):
    """Pregunta VUELTAS veces con órdenes distintos y promedia las probabilidades."""
    suma = {k: 0.0 for k in opciones}
    ordenes = []
    for v in range(VUELTAS):
        orden = list(opciones)
        random.Random(seed + 97 * v).shuffle(orden)
        ordenes.append(orden)
        r = preguntar({"app": app, "opciones": {k: opciones[k] for k in orden}}, {
            "elige": {"type": "choice", "criteria": {k: f"`opciones.{k}`" for k in orden},
                      "instructions": f"Piensa como {persona}. {pregunta}"}})["elige"]
        for k in opciones:
            suma[k] += r["probabilities"].get(k, 0.0) / VUELTAS
    return {"probabilidades": suma, "elige": max(suma, key=suma.get), "ordenes": ordenes}


def escalas(app, persona, preguntas):
    return preguntar({"app": app}, {
        k: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {p}"} for k, p in preguntas.items()})


def leer_negocio(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {
        "titulo": elegir(APP_NEGOCIO, persona, N_TITULO, "Abres la app para volver a usar el menú de otro día. ¿Con cuál de las `opciones` ves más rápido lo que buscas y sabes dónde estás?", b + 1),
        "fila": elegir(APP_NEGOCIO, persona, N_FILA, "Quieres volver a usar el menú que publicaste el sábado pasado. ¿Con cuál de las `opciones` lo encuentras más rápido en la lista?", b + 2),
        "cuadrito": elegir(APP_NEGOCIO, persona, N_CUADRO, "¿Con cuál de las `opciones` reconoces más rápido de qué día es cada menú de la lista?", b + 3),
        "agrupacion": elegir(APP_NEGOCIO, persona, N_GRUPO, "Tienes 20 menús guardados. ¿Con cuál de las `opciones` los encuentras más rápido y se ve más ordenado?", b + 4),
        "mantener": elegir(APP_NEGOCIO, persona, N_MANTENER, "Dejas el dedo presionado sobre un menú de la lista. ¿Qué esperas que pase, según las `opciones`?", b + 5),
        "escalas": escalas(APP_NEGOCIO, persona, {
            "falta_titulo": "La barra de abajo ya dice «Menús» en naranja. ¿Qué tanto te hace falta que además diga «Menús» en grande arriba?",
            "cuadro_ayuda": "Si cada menú trae a la izquierda un cuadrito con su fecha, ¿qué tanto te ayuda a encontrar el que buscas?",
            "buscador": "¿Qué tanto usarías un buscador de platillos en tus menús de días anteriores (por ejemplo, buscar «pozole»)?",
            "carpetas": "¿Qué tanto usarías carpetas para guardar tus menús por tipo (por ejemplo, Cuaresma o Desayunos)?",
        }),
    }


def leer_comensal(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {
        "titulo": elegir(APP_COMENSAL, persona, C_TITULO, "Abres la app para decidir a qué lugar de los que sigues vas a ir hoy. ¿Con cuál de las `opciones` ves más rápido lo que buscas y sabes dónde estás?", b + 1),
        "agrupa_hambre": elegir(APP_COMENSAL, persona, C_GRUPO, "Son las 2 de la tarde, tienes hambre y quieres decidir entre los lugares que sigues. ¿Con cuál de las `opciones` decides más rápido?", b + 2),
        "agrupa_buscar": elegir(APP_COMENSAL, persona, C_GRUPO, "Quieres volver a un lugar del que te acuerdas del nombre, entre 40 lugares que sigues. ¿Con cuál de las `opciones` lo encuentras más rápido?", b + 3),
        "icono": elegir(APP_COMENSAL, persona, C_ICONO, "¿Con cuál de las `opciones` ves la lista más ordenada y sin de más, y te basta para decidir?", b + 4),
        "fila": elegir(APP_COMENSAL, persona, C_FILA, "Ya sigues estos lugares y los conoces. ¿Con cuál de las `opciones` decides más rápido a cuál ir hoy?", b + 5),
        "letras": elegir(APP_COMENSAL, persona, C_LETRAS, "Tienes 40 lugares en orden alfabético. ¿Con cuál de las `opciones` encuentras más rápido el que buscas?", b + 6),
        "de_quienes_sigues": elegir(APP_COMENSAL, persona, C_SIGUES, "¿Con cuál de las `opciones` la pantalla de tus lugares te sirve más para decidir dónde comer?", b + 7),
        "mantener": elegir(APP_COMENSAL, persona, C_MANTENER, "Dejas el dedo presionado sobre un lugar de la lista. ¿Qué esperas que pase, según las `opciones`?", b + 8),
        "escalas": escalas(APP_COMENSAL, persona, {
            "falta_titulo": "La barra de abajo ya dice «Lugares» en naranja. ¿Qué tanto te hace falta que además diga «Lugares» en grande arriba?",
            "estorba_titulo": "¿Qué tanto te estorbaría un título en letras muy grandes arriba, si por eso se ve un lugar menos en la pantalla?",
            "calificacion_fila": "De un lugar que ya sigues y conoces, ¿qué tanto necesitas ver su calificación en la lista?",
        }),
    }


def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        negocios = dict(pool.map(leer_negocio, NEGOCIOS.items()))
        comensales = dict(pool.map(leer_comensal, COMENSALES.items()))
    crudo = {
        "app_negocio": APP_NEGOCIO, "app_comensal": APP_COMENSAL, "vueltas": VUELTAS,
        "opciones": {"negocio": {"titulo": N_TITULO, "fila": N_FILA, "cuadrito": N_CUADRO, "agrupacion": N_GRUPO, "mantener": N_MANTENER},
                     "comensal": {"titulo": C_TITULO, "agrupa": C_GRUPO, "icono": C_ICONO, "fila": C_FILA, "letras": C_LETRAS, "de_quienes_sigues": C_SIGUES, "mantener": C_MANTENER}},
        "negocios": negocios, "comensales": comensales,
    }
    OUT.write_text(json.dumps(crudo, indent=1, ensure_ascii=False), encoding="utf-8")

    for lado, datos in (("NEGOCIOS", negocios), ("COMENSALES", comensales)):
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
