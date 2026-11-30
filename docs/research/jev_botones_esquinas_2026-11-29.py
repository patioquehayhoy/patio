#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-11-29: forma de los botones, esquinas, canto y letra.

Parco: «los botones la verdad no me gustan su diseño redondo, lo quisiera Tahoe» y «son también
las esquinas de las cards… un ajuste mínimo, pero como está aplicado a todo se siente diferente».
Un criterio por pregunta, opciones en orden al azar, sin nombres de marca y diciendo lo que
cuesta cada una.

Límite: Jev lee palabras, no ve imágenes. Orienta sobre rapidez, seriedad y claridad; el gusto
lo decide el ojo de Parco con la hoja.

Uso: python3 docs/research/jev_botones_esquinas_2026-11-29.py docs/research/jev-botones-esquinas-2026-11-29.json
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


# Las preguntas del botón van sin hablar de la forma de lo demás, para no empujar la respuesta;
# «boton_junto» es la única que sí la dice, a propósito, para ver si cambia.
APP_NEUTRA = (
    "Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos; los negocios publican ahí su menú del día. "
    "Fondo casi blanco, letras negras y un color naranja para lo más importante.")
APP = (
    "Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos; los negocios publican ahí su menú del día. "
    "Fondo casi blanco. Los lugares y los menús salen en cajas blancas con las esquinas suaves; cada renglón empieza con un cuadrito "
    "de esquinas suaves (una fecha, un dibujo o una foto). Los campos donde se escribe también son cuadros de esquinas suaves.")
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

BOTON = {
    "capsula": "Un botón naranja con los dos lados completamente redondos, como una pastilla.",
    "cuadro": "Un botón naranja rectangular con las cuatro esquinas apenas redondeadas, como el ícono de una app del celular.",
    "medio": "Un botón naranja con las esquinas muy redondeadas, entre rectángulo y pastilla.",
}
SEGUNDO = {
    "contorno": "El segundo botón es solo una línea fina alrededor de las letras, sin relleno.",
    "gris": "El segundo botón está relleno de gris claro, sin línea.",
    "texto": "El segundo botón son solo letras, sin relleno ni línea.",
}
OPCIONES = {
    "negro": "Dos opciones en un renglón; la elegida está rellena de negro con letras blancas.",
    "riel": "Dos opciones en un renglón sobre una franja gris; la elegida es un cuadrito blanco encima de la franja.",
    "naranja": "Dos opciones en un renglón; la elegida está rellena de naranja con letras blancas.",
}
CAJAS = {
    "altas": "Cajas con esquinas muy redondeadas, que se notan desde lejos.",
    "bajas": "Cajas con esquinas poco redondeadas, apenas suavizadas.",
    "rectas": "Cajas con esquinas rectas, sin redondear.",
}
CANTO = {
    "sin": "Las cajas son blancas sobre fondo casi blanco, sin ninguna línea alrededor.",
    "linea": "Las cajas blancas llevan alrededor una línea gris muy delgada. Se agrega una línea más en la pantalla por cada caja.",
    "sombra": "Las cajas blancas llevan una sombra suave debajo.",
    "fondo": "Las cajas son blancas, sin línea ni sombra, y el fondo de toda la app es un gris claro en lugar de casi blanco.",
}
ETIQUETA = {
    "mayusculas": "El título chico de cada grupo va en MAYÚSCULAS, con letra muy pequeña y separada: «ABIERTOS AHORA».",
    "normal": "El título chico de cada grupo va en minúsculas normales, con letra un poco más grande: «Abiertos ahora». Ocupa un poco más de alto.",
}
LETRA = {
    "gruesa": "Los nombres de los lugares y los títulos van con una letra muy gruesa, como de letrero; lo demás con una letra delgada y limpia.",
    "media": "Los nombres y los títulos van con una letra gruesa pero no tanto; lo demás con una letra delgada y limpia.",
    "telefono": "Todo va con la misma letra que usa el celular en sus ajustes y mensajes.",
}

PREGUNTAS = [
    ("boton_gusto", BOTON, "En una app que usas casi diario, ¿cuál de las `opciones` prefieres?"),
    ("boton_rapido", BOTON, "¿Con cuál de las `opciones` te das cuenta más rápido de que eso se toca?"),
    ("boton_serio", BOTON, "¿Con cuál de las `opciones` la app se ve más seria y bien hecha?"),
    ("boton_junto", BOTON, "Todo lo demás en la pantalla son cuadros de esquinas suaves. ¿Con cuál de las `opciones` se ve más parejo?"),
    ("boton_dedo", BOTON, "Vas con prisa y con una mano. ¿Con cuál de las `opciones` es más fácil atinarle? Las tres miden lo mismo de alto y de ancho."),
    ("segundo", SEGUNDO, "Junto al botón naranja «Continuar» hay un segundo botón «Después». ¿Con cuál de las `opciones` entiendes más rápido que también se toca, sin confundirlo con el principal?"),
    ("opciones", OPCIONES, "En la pantalla también hay un botón naranja grande para guardar. ¿Con cuál de las `opciones` sabes más rápido cuál está elegida, sin confundirla con el botón de guardar?"),
    ("cajas", CAJAS, "¿Con cuál de las `opciones` la lista se ve más ordenada y bien hecha?"),
    ("canto", CANTO, "¿Con cuál de las `opciones` distingues más fácil dónde empieza y termina cada grupo?"),
    ("canto_limpio", CANTO, "¿Con cuál de las `opciones` la pantalla se siente más limpia?"),
    ("etiqueta", ETIQUETA, "¿Con cuál de las `opciones` lees más fácil el título del grupo?"),
    ("letra_lugar", LETRA, "¿Con cuál de las `opciones` encuentras más rápido el nombre de un lugar en la lista?"),
    ("letra_caracter", LETRA, "¿Con cuál de las `opciones` la app se siente con más personalidad, de aquí y no genérica?"),
]
ESCALAS = {
    "importa_forma": "¿Qué tanto cambia para ti usar o no la app según si los botones son redondos o de esquinas suaves?",
    "importa_parejo": "¿Qué tanto te da confianza que en todas las pantallas los botones, cajas y letras sean iguales?",
}


CON_FORMA = {"boton_junto", "cajas", "canto", "canto_limpio", "etiqueta"}


def elegir(persona, opciones, pregunta, seed, app):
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


def leer(par):
    p, persona = par
    b = sum(map(ord, p))
    salida = {nombre: elegir(persona, op, q, b + 13 * k, APP if nombre in CON_FORMA else APP_NEUTRA) for k, (nombre, op, q) in enumerate(PREGUNTAS)}
    r = preguntar({"app": APP_NEUTRA}, {k: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {q}"} for k, q in ESCALAS.items()})
    salida["escalas"] = {k: v["score"] for k, v in r.items()}
    return p, salida


def promedio(datos, nombre, opciones):
    return {k: round(sum(d[nombre]["probabilidades"][k] for d in datos.values()) / len(datos), 3) for k in opciones}


with ThreadPoolExecutor(6) as ex:
    negocios = dict(ex.map(leer, NEGOCIOS.items()))
    comensales = dict(ex.map(leer, COMENSALES.items()))
res = {"modelo": "jev-latest", "vueltas": VUELTAS, "negocios": negocios, "comensales": comensales}
res["promedios"] = {q: {"negocios": promedio(negocios, q, op), "comensales": promedio(comensales, q, op)} for q, op, _ in PREGUNTAS}
res["escalas"] = {g: {k: round(sum(d["escalas"][k] for d in datos.values()) / len(datos), 2) for k in ESCALAS} for g, datos in (("negocios", negocios), ("comensales", comensales))}
OUT.write_text(json.dumps(res, ensure_ascii=False, indent=1))
for q, _, texto in PREGUNTAS:
    print(f"\n{q}: {texto}")
    for g in ("negocios", "comensales"):
        print("  ", g, {k: f"{v:.0%}" for k, v in sorted(res["promedios"][q][g].items(), key=lambda x: -x[1])})
    print("   fonda elige:", negocios["fonda"][q]["elige"])
print("\nescalas (0 a 4):", res["escalas"])
