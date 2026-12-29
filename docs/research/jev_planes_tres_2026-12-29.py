#!/usr/bin/env python3
"""Jev (TypeSafe), 29 dic 2026: las tres formas de planes que pidió Parco después de contar cómo nació Patio.
A, con todo el contexto (Pro llega con la gente y vende alcance); B, desde cero (gratis todo, después herramientas
que ahorran trabajo); C, la mezcla (Pro se gana antes de venderse y junta alcance y herramientas). Cada opción dice
lo que no hace. Ocho negocios, seis preguntas de 0 a 4 y la elección repetida 3 veces con el orden revuelto."""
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


APP = ("Una app mexicana de celular donde fondas, cocinas económicas, taquerías, puestos de calle, cafeterías y cocinas en casa "
       "publican su menú del día. La gente cercana lo ve en un mapa, busca por antojo, sigue sus lugares, arma listas para decidir "
       "con sus amigos y recibe un aviso cuando publican. El comensal nunca paga. La app arranca en una sola colonia y crece de "
       "colonia en colonia.")
NEGOCIOS = {
    "fondera": "una señora de 52 años dueña de una fonda de comida corrida en la colonia Narvarte, CDMX",
    "callejon": "una persona de 45 años que atiende sola, sin empleados, una cocina chica en un callejón",
    "cocina": "una persona de 34 años que tiene una cocina económica con dos empleados y quiere atraer oficinistas",
    "casa": "una mujer de 29 años que vende comida desde su casa por WhatsApp",
    "taquero": "un taquero de 40 años con un puesto fijo",
    "tortas": "una joven de 24 años que puso un puesto de tortas junto al puesto de tacos de su papá; los influencers le cobran "
              "mucho y casi todos sus clientes llegan de boca en boca",
    "cafeteria": "un hombre de 31 años con una cafetería de barrio cuyos clientes vuelven casi diario",
    "restaurante": "una restaurantera de 38 años con carta fija y 2 sucursales",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]

OPCIONES = {
    "A": ("Gratis siempre: tu perfil, tu menú del día sin límite, la imagen de tu menú para mandar por WhatsApp, el aviso a tus "
          "seguidores cuando publicas, las reseñas y cuánta gente te vio hoy y esta semana. Los primeros 10 negocios de la colonia "
          "reciben el plan de pago, Pro, sin costo por 6 meses. Pro se abre en tu colonia cuando ya hay 300 personas usando la app a "
          "1 km de tu negocio; antes no se puede contratar y la app te dice cuántas van. Pro hace que tu menú y tus promociones "
          "también los vea gente que come cerca y todavía no te sigue, y te dice de dónde llegó. Cuesta $89 al mes o $890 al año, "
          "con 30 días gratis, o $49 una vez por 3 días. Si invitas a otro negocio y publica 3 días, los dos ganan un mes de Pro."),
    "B": ("Gratis siempre: tu perfil, tu menú del día con foto, marcar «ya se acabó», horario, formas de pago, un enlace y un cartel "
          "con QR para tu mostrador, y cuántas veces te vieron en la semana. También gratis: cuántas personas cerca buscaron un "
          "antojo, por ejemplo «14 buscaron enchiladas esta semana». Si publicas al menos 3 días por semana en tu primer mes, eres "
          "Fundador: lo de pago te sale gratis hasta 12 meses después de que empiece el cobro. El cobro empieza en tu colonia hasta "
          "que la app ya funciona ahí. Lo de pago son herramientas que te ahorran trabajo: programar la semana, repetir menús, varios "
          "puestos, tu historial y una tarjeta de visitas para premiar al cliente que vuelve. Todavía no tiene precio. Lo de pago "
          "no incluye llegar a gente nueva."),
    "C": ("Gratis siempre: tu perfil, tu menú del día sin límite, la imagen de tu menú para WhatsApp, el aviso a tus seguidores, las "
          "reseñas, cuánta gente te vio y cuántas personas cerca buscaron un antojo, por ejemplo «14 buscaron enchiladas esta "
          "semana». El plan de pago, Pro, se abre en tu colonia cuando ya hay 300 personas usando la app a 1 km; la app te dice "
          "cuántas van y cada cliente que te sigue suma. Antes, Pro se gana: si publicas al menos 3 días por semana en tu primer "
          "mes, eres Fundador y Pro te sale gratis hasta 12 meses después de que se abra; si invitas a otro negocio y publica 3 "
          "días, los dos ganan un mes. Pro junta que tu menú lo vea gente que come cerca y todavía no te sigue, programar la semana "
          "y una tarjeta de sellos para el cliente que vuelve. Después cuesta $89 al mes."),
}
PREGUNTAS = {
    "claro": "Con los planes como dice `opcion`, ¿qué tan claro te queda qué es gratis, qué se paga y cuándo?",
    "cree": "Con los planes como dice `opcion`, ¿qué tanto le crees a lo que te promete?",
    "alta": "Con los planes como dice `opcion`, ¿qué tantas ganas te dan de darte de alta esta semana?",
    "diario": "Con los planes como dice `opcion`, ¿qué tanto te anima a publicar tu menú casi todos los días?",
    "invitar": "Con los planes como dice `opcion`, ¿qué tanto te anima a invitar a tus clientes o al negocio de al lado?",
    "pagar": "Con los planes como dice `opcion`, cuando ya haya gente en tu colonia, ¿qué tan probable es que pagues?",
}


def main():
    random.seed(20261229)
    trabajos = {}
    for p, persona in NEGOCIOS.items():
        for k, o in OPCIONES.items():
            trabajos[("S", p, k)] = ({"app": APP, "opcion": o}, {
                n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"} for n, t in PREGUNTAS.items()})
        for r in range(3):
            orden = list(OPCIONES); random.shuffle(orden)
            trabajos[("C", p, r)] = ({"app": APP, "opciones": {k: OPCIONES[k] for k in orden}}, {"elige": {
                "type": "choice", "criteria": {k: f"La opción `opciones.{k}`." for k in orden},
                "instructions": f"Piensa como {persona}. ¿Con cuál de las `opciones` de planes te quedarías para tu negocio?"}})
    print("llamadas:", len(trabajos), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(trabajos, ex.map(con_reintento, trabajos.values())))
    OUT.write_text(json.dumps({"app": APP, "negocios": NEGOCIOS, "opciones": OPCIONES, "preguntas": PREGUNTAS,
                               "llamadas": [{"clave": list(k), "state": trabajos[k][0], "preguntas": trabajos[k][1], "answers": resp[k]}
                                            for k in trabajos]}, indent=1, ensure_ascii=False), encoding="utf-8")
    print("\n== " + " / ".join(PREGUNTAS))
    for p in NEGOCIOS:
        print(f"  {p:11}", " | ".join(f"{k} " + "/".join(f"{resp[('S', p, k)][n]['score']:.2f}" for n in PREGUNTAS) for k in OPCIONES))
    for k in OPCIONES:
        print(f"  media {k}", "/".join(f"{sum(resp[('S', p, k)][n]['score'] for p in NEGOCIOS) / len(NEGOCIOS):.2f}" for n in PREGUNTAS))
    tot = {k: 0.0 for k in OPCIONES}
    for p in NEGOCIOS:
        rs = [resp[("C", p, r)]["elige"] for r in range(3)]
        pr = {k: round(sum(r["probabilities"].get(k, 0) for r in rs) / 3, 2) for k in OPCIONES}
        for k in OPCIONES:
            tot[k] += pr[k] / len(NEGOCIOS)
        print(f"  elige {p:11}", [r["choice"] for r in rs], pr)
    print("  elige todos", {k: round(v, 2) for k, v in tot.items()})


main()
