#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2026-11-28, cuarta vuelta: logo y portada del negocio.

Parco: «en los patios sí deberían tener su ícono en recuadro… no sé si ahí les
permitamos tener su logo o no… es muy importante también como la imagen de portada».
1. Negocios: si tienen logo, qué pondrían en el cuadrito y arriba de su ficha, qué sale si no
   tienen, y qué tanto les importa, les cuesta o les da pena.
2. Comensales: con qué reconocen un lugar en la lista, qué les da confianza, si se ve ordenada
   la lista donde unos llevan logo y otros dibujo, y qué foto grande los hace ir.
Un criterio por pregunta, dos órdenes por pregunta, sin nombres de marca.

Uso: python3 docs/research/jev_logo_y_portada_2026-11-28.py docs/research/jev-logo-y-portada-2026-11-28.json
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
    "Quien busca dónde comer ve una lista de lugares; a la izquierda de cada nombre hay un cuadrito del tamaño de una uña. "
    "Al tocar un lugar se abre su página, con una foto grande arriba.")
APP_COMENSAL = (
    "Una app mexicana de celular para saber qué hay hoy en lugares de comida cercanos. La persona ve una lista de lugares; a la izquierda "
    "de cada nombre hay un cuadrito del tamaño de una uña. Al tocar un lugar se abre su página, con una foto grande arriba.")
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
N_TIENE = {
    "listo": "Sí tengo logo y está en mi celular o computadora, listo para subir.",
    "letrero": "Tengo un letrero, lona o cartel pintado con mi nombre, pero no un logo para subir.",
    "no": "No tengo logo.",
}
N_CUADRO = {
    "logo": "El logo de mi negocio.",
    "fachada": "Una foto de mi fachada o de mi puesto.",
    "platillo": "Una foto de mi mejor platillo.",
    "persona": "Una foto mía o de mi equipo.",
    "dibujo": "Nada; que la app ponga un dibujo del tipo de negocio (una olla, un taco, una taza).",
}
N_PORTADA = {
    "fachada": "Una foto de mi fachada o de mi puesto.",
    "platillo": "Una foto de mi mejor platillo.",
    "pizarron": "Una foto de mi pizarrón o de mi menú de hoy.",
    "persona": "Una foto mía o de mi equipo.",
    "logo": "Mi logo grande.",
}
N_SIN_LOGO = {
    "dibujo": "Un dibujo del tipo de negocio: una olla, un taco, una taza.",
    "iniciales": "Las iniciales de mi negocio.",
    "foto": "La foto que ya subí de mi fachada o de mi platillo, recortada en cuadrito.",
    "vacio": "El cuadrito vacío.",
}
N_ESCALAS = {
    "importa_logo": "¿Qué tanto te importa poder poner el logo de tu negocio en la app?",
    "importa_portada": "¿Qué tanto te importa que, al abrir tu página, se vea arriba una foto grande tuya?",
    "ganas": "Si tu negocio se ve en la lista con su logo o su foto, ¿qué tanto te dan más ganas de publicar tu menú seguido?",
    "pena": "Si en la lista otros negocios tienen logo y tú no, ¿qué tanto te daría pena o te sentirías menos?",
    "obligatorio": "Si para darte de alta te pidieran subir a fuerza un logo, ¿qué tanto dejarías el registro a la mitad?",
    "dificil_foto": "¿Qué tan difícil te sería hoy tomar una buena foto de tu fachada o de tu mejor platillo con tu celular?",
}

# ── Comensal ─────────────────────────────────────────────────────────────────
C_RECONOCER = {
    "logo": "El logo del lugar.",
    "fachada": "Una foto de la fachada o del puesto.",
    "platillo": "Una foto de un platillo del lugar.",
    "dibujo": "Un dibujo del tipo de lugar: una olla, un taco, una taza.",
    "iniciales": "Las iniciales del lugar.",
}
C_CONFIANZA = {k: v for k, v in C_RECONOCER.items() if k != "iniciales"}
C_MEZCLA = {
    "todos_igual": "Todos los lugares llevan el mismo tipo de dibujo en su cuadrito: una olla, un taco, una taza, según el tipo.",
    "cada_quien": "Cada lugar lleva su logo o su foto en el cuadrito; el que no tiene, lleva el dibujo de su tipo.",
    "solo_foto": "Cada lugar lleva una foto suya (fachada o platillo) en el cuadrito; el que no tiene, lleva el dibujo de su tipo. No hay logos.",
}
C_PORTADA = {
    "fachada": "Una foto de la fachada o del puesto.",
    "platillo": "Una foto de un platillo del lugar.",
    "pizarron": "Una foto del pizarrón o del menú de hoy.",
    "logo": "El logo del lugar, grande.",
    "generica": "Una foto bonita de plantas e ingredientes, que no es del lugar.",
}
C_ESCALAS = {
    "importa_logo": "¿Qué tanto te ayuda ver el logo de un lugar en la lista?",
    "importa_foto_real": "¿Qué tanto te ayuda ver una foto real del lugar o de su comida en la lista?",
    "generica_molesta": "Si al abrir un lugar la foto grande de arriba no es del lugar, ¿qué tanto te hace desconfiar?",
    "logo_borroso": "¿Qué tanto te molesta que un logo se vea borroso o con muchas letras en un cuadrito chico?",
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
    r = preguntar({"app": app}, {k: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {p}"} for k, p in preguntas.items()})
    return {k: v["score"] for k, v in r.items()}


def leer_negocio(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {
        "tiene_logo": elegir(APP_NEGOCIO, persona, N_TIENE, "¿Cuál de las `opciones` describe tu caso?", b + 1),
        "cuadrito": elegir(APP_NEGOCIO, persona, N_CUADRO, "En el cuadrito que está junto al nombre de tu negocio, ¿cuál de las `opciones` pondrías?", b + 2),
        "portada": elegir(APP_NEGOCIO, persona, N_PORTADA, "En la foto grande de arriba de tu página, ¿cuál de las `opciones` pondrías para que la gente vaya?", b + 3),
        "sin_logo": elegir(APP_NEGOCIO, persona, N_SIN_LOGO, "No tienes logo. ¿Cuál de las `opciones` prefieres que salga en tu cuadrito?", b + 4),
        "escalas": escalas(APP_NEGOCIO, persona, N_ESCALAS),
    }


def leer_comensal(par):
    p, persona = par
    b = sum(map(ord, p))
    return p, {
        "reconocer": elegir(APP_COMENSAL, persona, C_RECONOCER, "Quieres volver al lugar donde comiste la semana pasada y buscas en tu lista. ¿Con cuál de las `opciones` en el cuadrito lo reconoces más rápido?", b + 1),
        "confianza": elegir(APP_COMENSAL, persona, C_CONFIANZA, "Ves un lugar que no conoces. ¿Con cuál de las `opciones` en el cuadrito te da más confianza de ir?", b + 2),
        "mezcla_orden": elegir(APP_COMENSAL, persona, C_MEZCLA, "¿Con cuál de las `opciones` se ve más ordenada la lista?", b + 3),
        "mezcla_encontrar": elegir(APP_COMENSAL, persona, C_MEZCLA, "¿Con cuál de las `opciones` encuentras más rápido un lugar que ya conoces?", b + 4),
        "portada": elegir(APP_COMENSAL, persona, C_PORTADA, "Abres la página de un lugar que no conoces. En la foto grande de arriba, ¿cuál de las `opciones` te da más ganas de ir?", b + 5),
        "escalas": escalas(APP_COMENSAL, persona, C_ESCALAS),
    }


def main():
    with ThreadPoolExecutor(max_workers=6) as pool:
        negocios = dict(pool.map(leer_negocio, NEGOCIOS.items()))
        comensales = dict(pool.map(leer_comensal, COMENSALES.items()))
    OUT.write_text(json.dumps({"vueltas": VUELTAS, "negocios": negocios, "comensales": comensales,
                               "opciones": {"negocio": {"tiene": N_TIENE, "cuadrito": N_CUADRO, "portada": N_PORTADA, "sin_logo": N_SIN_LOGO},
                                            "comensal": {"reconocer": C_RECONOCER, "mezcla": C_MEZCLA, "portada": C_PORTADA}}}, indent=1, ensure_ascii=False), encoding="utf-8")
    for lado, datos in (("NEGOCIOS", negocios), ("COMENSALES", comensales)):
        tot, esc = {}, {}
        for r in datos.values():
            for k, v in r.items():
                if k == "escalas":
                    for n, x in v.items():
                        esc.setdefault(n, []).append(x)
                    continue
                for o, pr in v["probabilidades"].items():
                    tot.setdefault(k, {}).setdefault(o, []).append(pr)
        print(f"\n=== {lado} (promedio de 6) ===")
        for k, ops in tot.items():
            print(f"  {k}: {({o: round(sum(ps) / len(ps), 2) for o, ps in ops.items()})}")
        print("  por persona:", {p: {k: v["elige"] for k, v in r.items() if k != "escalas"} for p, r in datos.items()})
        print("  escalas (0–4):", {n: round(sum(v) / len(v), 2) for n, v in esc.items()})


main()
