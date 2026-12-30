#!/usr/bin/env python3
"""Jev (TypeSafe), 29 dic 2026, noche: lo que Parco preguntó al ver «la mezcla» auditada.
Negocios (los mismos ocho de jev-planes-tres):
  D · la regla del Fundador: 3 días por semana, cada día que abres, cada día que abres con un día de gracia, o 20 días.
  C · invitar a tus clientes (idea de Parco): por cliente, a los 10, a los 10 y a los 100, o a los 100.
  NC y NB · cómo se llaman las filas de invitar (a Parco no le gusta «el negocio de al lado»).
  Z · Pro que «se abre» a los 300 (Parco no lo entendió), Pro desde el primer día, o Pro gratis mientras la zona crece.
  R · «30 lecturas con foto al día» (Parco: «¿lecturas de qué?»), dicho de otra forma, o igual para todos.
Comensales (seis; el de Neza es el caso de Parco):
  FE · lo que ve el cliente al abrir el enlace que le manda su fonda.
  FI · qué lo anima a invitar a su fonda.
  FZ · cómo sabe qué hay en una colonia donde no vive.
Cada opción dice lo que cuesta o lo que no hace."""
import json, random, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# Mismas personas, mismo texto de la app y misma escala que el estudio de las tres formas (sin correrlo otra vez).
_src = (Path(__file__).parent / "jev_planes_tres_2026-12-29.py").read_text(encoding="utf-8").rsplit("\nmain()", 1)[0]
_ns = {"__name__": "tres"}
exec(compile(_src, "jev_planes_tres", "exec"), _ns)
APP, NEGOCIOS, GRADO, con_reintento = (_ns[k] for k in ("APP", "NEGOCIOS", "GRADO", "con_reintento"))

OUT = Path(sys.argv[1])

COMENSALES = {
    "oficinista": "un oficinista de 28 años que trabaja en Polanco, cerca de Plaza Carso, y todos los días le pide el menú por "
                  "WhatsApp a la fonda de la esquina",
    "neza": "una mujer de 34 años que vive en Nezahualcóyotl y los fines de semana va a comer a la Roma y la Condesa",
    "estudiante": "un estudiante de 22 años que busca comida barata y decide con sus amigos a dónde ir",
    "mama": "una mamá de 40 años que compra comida corrida para llevar casi diario en su colonia",
    "foodie": "una mujer de 28 años que busca fondas escondidas, sigue a influencers de comida y siempre pregunta «¿y dónde es?»",
    "jubilada": "una señora jubilada de 66 años que va casi siempre a la misma fonda",
}

PLAN = (APP + " Para el negocio, Patio es gratis: su ficha, su menú del día, la hoja de su menú para WhatsApp y el aviso a sus "
        "seguidores. El plan de pago, Pro, cuesta $89 al mes: hace que su menú y sus promociones lleguen a gente que mira su zona "
        "y todavía no lo sigue, y le dice cuántos llegaron.")

D = {
    "tres": "Publica tu menú 3 días por semana durante 4 semanas.",
    "abres": "Publica tu menú cada día que abres durante 4 semanas. Patio sabe tu horario: el día que cierras no cuenta. "
             "Si un día que abres no publicas, vuelves a empezar.",
    "gracia": "Publica tu menú cada día que abres durante 4 semanas; puedes fallar un día por semana sin perderlo. Patio sabe "
              "tu horario: el día que cierras no cuenta.",
    "veinte": "Publica tu menú 20 días en tus primeras 4 semanas, los que tú quieras.",
}
D_CTX = PLAN + " Si cumples la regla de `opcion`, eres Fundador: Pro gratis 12 meses y un sello en tu ficha."
P_D = {
    "diario": "Con la regla de `opcion`, ¿qué tanto te anima a publicar tu menú todos los días que abres?",
    "lograr": "Con la regla de `opcion`, ¿qué tan fácil te sería cumplirla aunque algún día no puedas o te dé flojera?",
    "justo": "Con la regla de `opcion`, ¿qué tan justa te parece?",
}

C = {
    "cada": "Por cada cliente que cuenta, ganas 3 días de Pro gratis: 10 clientes son un mes.",
    "diez": "Cuando 10 clientes cuentan, ganas un mes de Pro gratis.",
    "escalera": "Con 10 clientes que cuentan, ganas un mes de Pro gratis; con 100, un año.",
    "cien": "Cuando 100 clientes cuentan, ganas un año de Pro gratis.",
}
C_CTX = (PLAN + " Desde la app puedes mandarles a tus clientes, por WhatsApp, un enlace para que te sigan en Patio y vean tu menú "
         "cada día. Solo cuenta el cliente que entra con tu enlace, te sigue y abre Patio en dos días distintos.")
P_C = {
    "invitar": "Con el premio de `opcion`, ¿qué tanto te anima a mandarles el enlace a tus clientes?",
    "lograr": "Con el premio de `opcion`, ¿qué tan fácil sería lograrlo con tus clientes?",
    "claro": "¿Qué tan claro te queda el premio de `opcion`?",
}

NC = {
    "invita": "Una fila que dice «Invita a tus clientes» y abajo «Con 10, un mes de Pro gratis».",
    "trae": "Una fila que dice «Trae a tu clientela» y abajo «Con 10, un mes de Pro gratis».",
    "siguen": "Una fila que dice «Que tus clientes te sigan» y abajo «Con 10, un mes de Pro gratis».",
}
NB = {
    "lado": "Una fila que dice «Invita al negocio de al lado» y abajo «Un mes de Pro para los dos».",
    "amigo": "Una fila que dice «Invita a un negocio amigo» y abajo «Un mes de Pro para los dos».",
    "otro": "Una fila que dice «Invita a otro negocio» y abajo «Un mes de Pro para los dos».",
}

Z = {
    "abre": "Pro no se puede contratar hasta que 300 personas usan Patio cerca de tu negocio; la app te dice cuántas van. "
            "Mientras, todo es gratis y Pro se puede ganar publicando o invitando; lo que ganes empieza a correr cuando se abra.",
    "siempre": "Pro se puede contratar desde el primer día, con 30 días gratis; la pantalla te dice cuántas personas miran tu "
               "zona para que decidas si te conviene. También se gana publicando o invitando.",
    "crece": "Mientras tu zona junta 300 personas que usan Patio, Pro es gratis para todos los negocios. Cuando llega a 300, "
             "Pro cuesta $89 al mes, salvo para los Fundadores y para quien lo ganó invitando.",
}
P_Z = {
    "claro": "¿Qué tan claro te queda cuándo puedes tener Pro y cuándo pagas con la forma de `opcion`?",
    "cree": "Con la forma de `opcion`, ¿qué tanto le crees a Patio?",
    "justo": "Con la forma de `opcion`, ¿qué tan justa te parece?",
}

R = {
    "lecturas": "En el recuadro de Pro dice «30 lecturas con foto al día» y en el de Gratis, «3 lecturas con foto al día».",
    "fotos": "En el recuadro de Pro dice «Patio escribe tu menú desde una foto, 30 veces al día» y en el de Gratis, «3 veces al día».",
    "todos": "Escribir tu menú desde una foto es igual para todos, con o sin Pro: hasta 5 fotos al día. Pro solo hace que te "
             "conozca más gente.",
}
R_CTX = PLAN + " Patio puede escribir tu menú si le tomas foto a tu pizarrón o a tu hoja."
P_R = {
    "entiendes": "Con lo que dice `opcion`, ¿qué tan claro te queda qué es y para qué te sirve?",
    "justo": "Con lo que dice `opcion`, ¿qué tan justo te parece?",
}

FE = {
    "comparte": "«Doña Mary te comparte su menú de cada día. Síguela y te llega a la hora que publica.»",
    "antes": "«Sigue a Doña Mary en Patio: ves su menú del día antes de ir.»",
    "ya": "«Doña Mary ya publica su menú en Patio. Entra para verlo.»",
}
FE_CTX = (APP + " Tu fonda de siempre, la de Doña Mary, te manda por WhatsApp un enlace. Al abrirlo, la pantalla dice el texto "
          "de `opcion` y tiene un botón «Seguir».")
P_FE = {
    "unirte": "Con el texto de `opcion`, ¿qué tan probable es que toques «Seguir» y sigas usando Patio?",
    "claro": "Con el texto de `opcion`, ¿qué tan claro te queda qué ganas?",
}

FI = {
    "solo": "Eso es todo: tú no ganas nada.",
    "avisa": "Cuando publique su primer menú, te avisamos a ti primero.",
    "trajo": "En su ficha sale que llegó por ti, con tu nombre público: «La trajo Ana R.».",
}
FI_CTX = (APP + " Tu fonda favorita no está en Patio. Puedes mandarle una invitación por WhatsApp: publica gratis y, cuando "
          "publique su menú tres días, gana un mes de Pro, el plan de pago que hace que la conozca más gente. `opcion`")
P_FI = {
    "invitar": "Con lo que dice `opcion`, ¿qué tanto te anima a mandarle la invitación a tu fonda?",
    "cree": "Con lo que dice `opcion`, ¿qué tanto le crees a Patio?",
}

FZ = {
    "mapa": "Mueves el mapa a la Roma y ves lo que publicaron hoy.",
    "colonia": "Sigues la colonia Roma: el día que tú eliges te llega lo que hay hoy ahí, sin seguir cada lugar.",
    "lugares": "Guardas lugares de la Roma y te avisan cuando publican.",
}
FZ_CTX = (APP + " Quieres saber qué hay hoy para comer en una colonia donde no vives, por ejemplo la Roma, porque vas el fin de "
          "semana. Patio te deja hacerlo así: `opcion`")
P_FZ = {
    "util": "Con lo que dice `opcion`, ¿qué tan útil te es para planear dónde comer en otra colonia?",
    "usarias": "Con lo que dice `opcion`, ¿qué tanto lo usarías?",
}


def score_job(persona, ctx, opcion, preguntas):
    return ({"app": ctx, "opcion": opcion},
            {n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"} for n, t in preguntas.items()})


def choice_job(persona, ctx, opciones, pregunta, rnd):
    orden = list(opciones); rnd.shuffle(orden)
    return ({"app": ctx, "opciones": {k: opciones[k] for k in orden}}, {"elige": {
        "type": "choice", "criteria": {k: f"La opción `opciones.{k}`." for k in orden},
        "instructions": f"Piensa como {persona}. {pregunta}"}})


TESTS = [  # etiqueta, personas, contexto, opciones, preguntas, pregunta para elegir, veces que elige
    ("D", NEGOCIOS, D_CTX, D, P_D, "¿Con cuál regla de `opciones` te gustaría ganarte Fundador?", 3),
    ("C", NEGOCIOS, C_CTX, C, P_C, "¿Con cuál premio de `opciones` les mandarías el enlace a tus clientes?", 3),
    ("NC", NEGOCIOS, PLAN, NC, None, "¿Cuál fila de `opciones` te dan más ganas de tocar?", 3),
    ("NB", NEGOCIOS, PLAN, NB, None, "¿Cuál fila de `opciones` te dan más ganas de tocar?", 3),
    ("Z", NEGOCIOS, PLAN, Z, P_Z, "¿Con cuál forma de `opciones` te quedarías?", 3),
    ("R", NEGOCIOS, R_CTX, R, P_R, "¿Cuál de las `opciones` preferirías ver en la pantalla de planes?", 2),
    ("FE", COMENSALES, FE_CTX, FE, P_FE, "¿Con cuál texto de `opciones` es más probable que sigas a Doña Mary?", 3),
    ("FI", COMENSALES, FI_CTX, FI, P_FI, "¿Con cuál de las `opciones` le mandarías la invitación a tu fonda?", 3),
    ("FZ", COMENSALES, FZ_CTX, FZ, P_FZ, "¿Cuál de las `opciones` usarías para la colonia donde no vives?", 3),
]


def main():
    rnd = random.Random(202612296)
    jobs = {}
    for tag, gente, ctx, opciones, preguntas, pregunta, veces in TESTS:
        for p, persona in gente.items():
            if preguntas:
                for k, o in opciones.items():
                    jobs[(tag, p, k)] = score_job(persona, ctx, o, preguntas)
            for r in range(veces):
                jobs[(tag + "c", p, r)] = choice_job(persona, ctx, opciones, pregunta, rnd)
    print("llamadas:", len(jobs), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(jobs, ex.map(con_reintento, jobs.values())))
    OUT.write_text(json.dumps({"app": APP, "negocios": NEGOCIOS, "comensales": COMENSALES,
                               "pruebas": {t[0]: {"contexto": t[2], "opciones": t[3], "preguntas": t[4], "elige": t[5]} for t in TESTS},
                               "llamadas": [{"clave": list(k), "state": jobs[k][0], "preguntas": jobs[k][1], "answers": resp[k]} for k in jobs]},
                              indent=1, ensure_ascii=False), encoding="utf-8")

    for tag, gente, ctx, opciones, preguntas, pregunta, veces in TESTS:
        print(f"\n== {tag}" + (": " + " / ".join(preguntas) if preguntas else ""))
        if preguntas:
            for k in opciones:
                print(f"  {k:9}", "/".join(f"{sum(resp[(tag, p, k)][n]['score'] for p in gente) / len(gente):.2f}" for n in preguntas))
        tot = {k: 0.0 for k in opciones}
        for p in gente:
            rs = [resp[(tag + "c", p, r)]["elige"] for r in range(veces)]
            pr = {k: round(sum(x["probabilities"].get(k, 0) for x in rs) / veces, 2) for k in opciones}
            for k in opciones:
                tot[k] += pr[k] / len(gente)
            print(f"  {tag}c {p:11}", [x["choice"] for x in rs], pr)
        print(f"  {tag}c todos", {k: round(v, 2) for k, v in tot.items()})


main()
