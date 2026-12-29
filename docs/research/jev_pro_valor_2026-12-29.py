#!/usr/bin/env python3
"""Jev (TypeSafe) sobre tres preguntas de Pro, 29 dic 2026: qué vende Pro, cuándo se ofrece en una colonia y qué
promesa va arriba de la pantalla de planes. Una sola cosa por pregunta; cada opción dice lo que cuesta. Solo texto."""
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


APP = ("Una app mexicana de celular donde fondas, cocinas económicas, taquerías, puestos de tianguis y cocinas en casa publican su menú del día "
       "tomándole una foto; la app lee la foto y arma el menú. La gente cercana lo ve en un mapa, sigue sus lugares y recibe un aviso cuando publican. "
       "Gratis para el negocio, siempre: aparecer en el mapa, publicar el menú sin límite, 3 lecturas con foto al día, compartir el menú como imagen "
       "por WhatsApp, avisar a tus seguidores cada vez que publicas, reseñas, ver quién te sigue y ver cuánta gente te vio hoy y esta semana. "
       "El comensal nunca paga. Hay un plan de pago opcional, Pro, de $89 al mes.")
NEGOCIOS = {
    "fondera": "una señora de 52 años dueña de una fonda de comida corrida en la colonia Narvarte, CDMX",
    "callejon": "una persona de 45 años que atiende sola, sin empleados, una cocina chica en un callejón",
    "cocina": "una persona de 34 años que tiene una cocina económica con dos empleados y quiere atraer oficinistas",
    "casa": "una mujer de 29 años que vende comida desde su casa por WhatsApp",
    "taquero": "un taquero de 40 años con un puesto fijo",
    "restaurante": "una restaurantera de 38 años con carta fija y 2 sucursales",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]

# 1 · Qué vende Pro: cada cosa sola, con lo que cuesta o lo que no hace
FUNCIONES = {
    "alcance": "Que tu menú del día y tus promociones también las vea gente que come cerca de tu negocio y todavía no te sigue. "
               "La app te dice cuántas personas nuevas te vieron. Al principio, mientras poca gente de tu colonia usa la app, serán pocas.",
    "seguimiento": "Tus números de 30 y 90 días: cuánta gente te vio, qué días y a qué horas, y de dónde llegó (del mapa, del aviso a tus "
                   "seguidores o de tu enlace de WhatsApp). Hoy y esta semana ya los ves gratis.",
    "promociones": "8 promociones al mes para avisarles a tus seguidores de una oferta, por ejemplo «hoy el café va gratis con la comida». "
                   "Solo les llegan a quienes ya te siguen.",
    "recomendado": "Un platillo recomendado que se ve primero en tu ficha.",
    "lecturas": "10 lecturas con foto al día en vez de 3, para cuando publicas varias veces o tienes varios menús.",
}
# 2 · Cuándo se ofrece Pro en una colonia
CUANDO = {
    "desde_ya": "Desde que te das de alta puedes contratar Pro por $89 al mes. Como al principio poca gente de tu colonia usa la app, "
                "tu promoción les llegaría a unas 40 personas cerca.",
    "con_gente": "Pro se abre en tu colonia hasta que ya hay suficiente gente cerca usando la app, por ejemplo 1,000 personas. Mientras tanto "
                 "todo es gratis, y la app te dice cuánta gente de tu colonia ya la usa.",
}
# 3 · La promesa arriba de la pantalla de planes
PROMESAS = {
    "conozca": "«Que te conozca más gente de tu colonia.»",
    "llega": "«Llega a quien come cerca y todavía no te conoce.»",
    "vera": "«Más gente cerca verá lo que cocinas hoy.»",
    "mira": "«Mira cuánta gente nueva te ve y de dónde llega.»",
    "mesas": "«Llena tus mesas en los días flojos.»",
}


def main():
    random.seed(202612292)
    trabajos = {}

    def puntuar(clave, persona, opcion, preguntas, extra=None):
        estado = {"app": APP, "opcion": opcion, **(extra or {})}
        trabajos[clave] = (estado, {n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"}
                                    for n, t in preguntas.items()})

    def elegir(clave, persona, textos, instruccion, extra=None):
        for r in range(3):
            orden = list(textos); random.shuffle(orden)
            estado = {"app": APP, "opciones": {k: textos[k] for k in orden}, **(extra or {})}
            trabajos[clave + (r,)] = (estado, {"elige": {"type": "choice", "criteria": {k: f"La opción `opciones.{k}`." for k in orden},
                                                         "instructions": f"Piensa como {persona}. {instruccion}"}})

    pro_ctx = {"pantalla": "Esta frase va arriba de la pantalla donde el negocio elige su plan (Gratis o Pro de $89 al mes). "
                           "Pro trae que tu menú y tus promociones las vea gente que come cerca y todavía no te sigue, y tus números "
                           "de 30 y 90 días con de dónde llegó la gente."}
    for p, persona in NEGOCIOS.items():
        for k, o in FUNCIONES.items():
            puntuar(("F", p, k), persona, o, {
                "sirve": "¿Qué tanto le serviría a tu negocio lo que dice `opcion`?",
                "pagaria": "¿Qué tan probable es que pagaras $89 al mes sobre todo por lo que dice `opcion`?"})
        elegir(("Fc", p), persona, FUNCIONES, "Si pagaras $89 al mes por Pro, ¿cuál de las `opciones` sería tu razón principal para pagar?")
        for k, o in CUANDO.items():
            puntuar(("W", p, k), persona, o, {
                "confia": "Si la app lo hiciera como dice `opcion`, ¿qué tanta confianza te daría?",
                "pagaria": "Si la app lo hiciera como dice `opcion`, ¿qué tan probable es que pagaras Pro cuando se te ofrezca?",
                "molestia": "Si la app lo hiciera como dice `opcion`, ¿qué tanto te molestaría?"})
        elegir(("Wc", p), persona, CUANDO, "¿Cuál de las `opciones` preferirías que hiciera la app en tu colonia?")
        for k, o in PROMESAS.items():
            puntuar(("P", p, k), persona, o, {
                "cree": "¿Qué tanto te crees lo que promete la frase de `opcion`?",
                "claro": "¿Qué tan claro te queda, con la frase de `opcion`, qué ganas con Pro?",
                "ganas": "¿Qué tantas ganas te da la frase de `opcion` de ver el plan Pro?"}, pro_ctx)
        elegir(("Pc", p), persona, PROMESAS, "¿Cuál de las frases en `opciones` dice con más claridad lo que ganas con Pro?", pro_ctx)

    print("llamadas:", len(trabajos), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(trabajos, ex.map(con_reintento, trabajos.values())))
    OUT.write_text(json.dumps({"app": APP, "negocios": NEGOCIOS, "textos": {"F": FUNCIONES, "W": CUANDO, "P": PROMESAS},
                               "llamadas": [{"clave": list(k), "state": trabajos[k][0], "preguntas": trabajos[k][1], "answers": resp[k]}
                                            for k in trabajos]}, indent=1, ensure_ascii=False), encoding="utf-8")

    def tabla(bloque, textos, metricas):
        print(f"\n== {bloque}: {' / '.join(metricas)}")
        for p in NEGOCIOS:
            print(f"  {p:11}", " | ".join(f"{k} " + "/".join(f"{resp[(bloque, p, k)][m]['score']:.2f}" for m in metricas) for k in textos))
        for k in textos:
            print(f"  media {k:12}", "/".join(f"{sum(resp[(bloque, p, k)][m]['score'] for p in NEGOCIOS) / len(NEGOCIOS):.2f}" for m in metricas))

    def elecciones(bloque, textos):
        print(f"\n== {bloque}")
        total = {k: 0.0 for k in textos}
        for p in NEGOCIOS:
            rs = [resp[(bloque, p, r)]["elige"] for r in range(3)]
            pr = {k: round(sum(r["probabilities"].get(k, 0) for r in rs) / 3, 2) for k in textos}
            for k in textos:
                total[k] += pr[k] / len(NEGOCIOS)
            print(f"  {p:11}", [r["choice"] for r in rs], pr)
        print("  todos", {k: round(v, 2) for k, v in total.items()})

    tabla("F", FUNCIONES, ["sirve", "pagaria"]); elecciones("Fc", FUNCIONES)
    tabla("W", CUANDO, ["confia", "pagaria", "molestia"]); elecciones("Wc", CUANDO)
    tabla("P", PROMESAS, ["cree", "claro", "ganas"]); elecciones("Pc", PROMESAS)


main()
