#!/usr/bin/env python3
"""Jev (TypeSafe), 29 dic 2026: el renglón de abajo del botón «Probar 30 días gratis» en la mezcla de planes.
La confianza es lo más bajo de la mezcla (cree 1.92 de 4, jev-mezcla-2026-12-29.json). La ley ya pide avisar 5 días
naturales antes de cada renovación (LFPC 76 Bis VIII y IX, vigente desde el 13 dic 2025) y YouTube Premium lo dice junto
al botón («Te enviaremos un recordatorio 7 días antes…»). T · el renglón sin aviso, con «5 días antes» y con la fecha."""
import json, random, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# Mismas personas, mismo texto de la app y misma escala que el estudio de las tres formas (sin correrlo otra vez).
_src = (Path(__file__).parent / "jev_planes_tres_2026-12-29.py").read_text(encoding="utf-8").rsplit("\nmain()", 1)[0]
_ns = {"__name__": "tres"}
exec(compile(_src, "jev_planes_tres", "exec"), _ns)
APP, NEGOCIOS, GRADO, con_reintento = (_ns[k] for k in ("APP", "NEGOCIOS", "GRADO", "con_reintento"))

OUT = Path(sys.argv[1])

PANTALLA = ("La pantalla donde el negocio elige su plan dice arriba «Llega a quien come cerca y todavía no te conoce.». Tiene un "
            "interruptor «Mensual | Anual» con el anual elegido, dos recuadros (Gratis $0 siempre, y Pro $890 al año, que sale en "
            "$74 al mes y ahorras $178) y una tarjeta: «1,240 personas usan Patio cerca y todavía no te siguen». Abajo, un botón "
            "naranja «Probar 30 días gratis» y, debajo del botón, en letra chica, el renglón de `opcion`.")
RENGLON = {
    "sin": "«Gratis hasta el 28 de enero; luego $890 al año. Cancela cuando quieras.»",
    "cinco": "«Gratis hasta el 28 de enero; luego $890 al año. Te avisamos 5 días antes y cancelas cuando quieras.»",
    "fecha": "«Gratis hasta el 28 de enero. El 23 te avisamos, antes de cobrar $890 al año. Cancela cuando quieras.»",
}
P = {
    "cree": "Con el renglón de `opcion` debajo del botón, ¿qué tanto le crees a lo que dice la pantalla sobre el cobro?",
    "tranquilo": "Con el renglón de `opcion`, ¿qué tan tranquilo te deja probar Pro sin miedo a un cobro que no esperabas?",
    "prueba": "Con el renglón de `opcion`, ¿qué tan probable es que toques «Probar 30 días gratis»?",
}


def score_job(persona, state):
    return (state, {n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"} for n, t in P.items()})


def choice_job(persona, rnd):
    orden = list(RENGLON); rnd.shuffle(orden)
    return ({"app": APP, "pantalla": PANTALLA, "opciones": {k: RENGLON[k] for k in orden}}, {"elige": {
        "type": "choice", "criteria": {k: f"El renglón `opciones.{k}`." for k in orden},
        "instructions": f"Piensa como {persona}. ¿Cuál de los renglones de `opciones` preferirías ver debajo del botón?"}})


def main():
    rnd = random.Random(202612295)
    jobs = {}
    for p, persona in NEGOCIOS.items():
        for k, o in RENGLON.items():
            jobs[("T", p, k)] = score_job(persona, {"app": APP, "pantalla": PANTALLA, "opcion": o})
        for r in range(3):
            jobs[("Tc", p, r)] = choice_job(persona, rnd)
    print("llamadas:", len(jobs), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(jobs, ex.map(con_reintento, jobs.values())))
    OUT.write_text(json.dumps({"app": APP, "negocios": NEGOCIOS, "pantalla": PANTALLA, "renglon": RENGLON,
                               "llamadas": [{"clave": list(k), "state": jobs[k][0], "preguntas": jobs[k][1], "answers": resp[k]} for k in jobs]},
                              indent=1, ensure_ascii=False), encoding="utf-8")

    print("\n== T · el renglón: " + " / ".join(P))
    for k in RENGLON:
        print(f"  {k:6}", "/".join(f"{sum(resp[('T', p, k)][n]['score'] for p in NEGOCIOS) / len(NEGOCIOS):.2f}" for n in P))
    tot = {k: 0.0 for k in RENGLON}
    for p in NEGOCIOS:
        rs = [resp[("Tc", p, r)]["elige"] for r in range(3)]
        pr = {k: round(sum(x["probabilities"].get(k, 0) for x in rs) / 3, 2) for k in RENGLON}
        for k in RENGLON:
            tot[k] += pr[k] / len(NEGOCIOS)
        print(f"  Tc {p:11}", [x["choice"] for x in rs], pr)
    print("  Tc todos", {k: round(v, 2) for k, v in tot.items()})


main()
