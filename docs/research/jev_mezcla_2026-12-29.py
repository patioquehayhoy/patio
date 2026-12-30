#!/usr/bin/env python3
"""Jev (TypeSafe), 29 dic 2026: auditoría de «la mezcla» de planes que Parco aprobó con dudas.
M · la mezcla con las mismas seis preguntas y los mismos ocho negocios que A, B y C (jev-planes-tres-2026-12-29.json),
para ver si mejoró. X · la mezcla contra C (la que ganó) y A. G · dónde va «ahorras $178» del anual (a Parco no le
gusta arriba del interruptor). F · la regla del Fundador. Cada opción dice lo que cuesta o lo que no hace."""
import json, os, random, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# Mismas personas, mismo texto de la app y mismas preguntas que el estudio de las tres formas (sin correrlo otra vez).
_src = (Path(__file__).parent / "jev_planes_tres_2026-12-29.py").read_text(encoding="utf-8").rsplit("\nmain()", 1)[0]
_ns = {"__name__": "tres"}
exec(compile(_src, "jev_planes_tres", "exec"), _ns)


class tres:  # noqa: N801
    APP, NEGOCIOS, GRADO, PREGUNTAS, OPCIONES = (_ns[k] for k in ("APP", "NEGOCIOS", "GRADO", "PREGUNTAS", "OPCIONES"))
    con_reintento = staticmethod(_ns["con_reintento"])


OUT = Path(sys.argv[1])
APP, NEGOCIOS, GRADO, PREGUNTAS = tres.APP, tres.NEGOCIOS, tres.GRADO, tres.PREGUNTAS
con_reintento = tres.con_reintento

MEZCLA = ("Gratis siempre: tu perfil, tu menú del día sin límite, la imagen de tu menú para WhatsApp, el aviso a tus seguidores, "
          "cuánta gente te vio, en qué listas de tu colonia sales y cuántas personas cerca buscaron un antojo. El plan de pago, Pro, "
          "se abre en tu colonia cuando ya hay 300 personas usando la app a 1 km; antes nadie paga y la app te dice cuántas van. "
          "Antes de que se abra, Pro se gana: si publicas al menos 3 días por semana en tu primer mes, eres Fundador y Pro te sale "
          "gratis 12 meses desde que se abra; si invitas a otro negocio y publica 3 días, los dos ganan un mes. Pro hace que tu menú "
          "y tus promociones los vea gente que come cerca y todavía no te sigue, te dice de dónde llegaron y te da una tarjeta de "
          "sellos para quien vuelve. Cuesta $89 al mes o $890 al año, con 30 días gratis.")
X_OPC = {"mezcla": MEZCLA, "C": tres.OPCIONES["C"], "A": tres.OPCIONES["A"]}

PANTALLA = ("La pantalla donde el negocio elige su plan tiene arriba un interruptor «Mensual | Anual» con el anual elegido, dos "
            "recuadros de precio (Gratis $0 y Pro $890 al año, que sale en $74 al mes) y un botón naranja abajo. Con el anual "
            "ahorras $178 contra pagar 12 meses de $89.")
AHORRO = {
    "arriba": "Justo encima de la palabra «Anual» del interruptor, fuera de él, un texto chico en naranja: «Ahorras $178».",
    "recuadro": "Dentro del recuadro de Pro, abajo del precio grande «$890», en letra chica gris: «al año · $74 al mes · ahorras $178».",
    "segmento": "Dentro del interruptor, la opción dice «Anual −16 %». No dice cuántos pesos ahorras.",
    "renglon": "Abajo de los dos recuadros de precio, un renglón chico gris: «Con el anual ahorras $178 al año.»",
}
P_AHORRO = {
    "ves": "Con el ahorro como dice `opcion`, ¿qué tan fácil ves cuánto ahorras con el anual?",
    "pagas": "Con el ahorro como dice `opcion`, ¿qué tan claro te queda cuánto vas a pagar?",
    "ruido": "Con el ahorro como dice `opcion`, ¿qué tanto ruido o distracción te causa en la pantalla?",
}
FUNDADOR = {
    "doce": "Si publicas al menos 3 días por semana en tu primer mes, eres Fundador: Pro te sale gratis 12 meses desde que se abra "
            "en tu colonia. Después, si lo quieres, lo pagas.",
    "siempre": "Si publicas al menos 3 días por semana en tu primer mes, eres Fundador: Pro te sale gratis mientras sigas publicando "
               "3 días por semana. La semana que no llegues a 3, Pro se pausa hasta que vuelvas a publicar.",
    "diez": "Los primeros 10 negocios de la colonia son Fundadores: los dan de alta en persona y Pro les sale gratis 6 meses. "
            "Los demás lo pagan cuando se abra.",
}
P_FUND = {
    "diario": "Con la regla como dice `opcion`, ¿qué tanto te anima a publicar tu menú casi todos los días?",
    "cree": "Con la regla como dice `opcion`, ¿qué tanto le crees?",
    "justo": "Con la regla como dice `opcion`, ¿qué tan justo te parece?",
}
FUND_CTX = APP + " El plan de pago, Pro, se abre en tu colonia cuando ya hay 300 personas usando la app a 1 km; cuesta $89 al mes."


def score_job(persona, state, preguntas):
    return (state, {n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"} for n, t in preguntas.items()})


def choice_job(persona, ctx, opciones, pregunta, rnd):
    orden = list(opciones); rnd.shuffle(orden)
    return ({**ctx, "opciones": {k: opciones[k] for k in orden}}, {"elige": {
        "type": "choice", "criteria": {k: f"La opción `opciones.{k}`." for k in orden},
        "instructions": f"Piensa como {persona}. {pregunta}"}})


def main():
    rnd = random.Random(202612294)
    jobs = {}
    for p, persona in NEGOCIOS.items():
        jobs[("M", p)] = score_job(persona, {"app": APP, "opcion": MEZCLA}, PREGUNTAS)
        for r in range(3):
            jobs[("X", p, r)] = choice_job(persona, {"app": APP}, X_OPC, "¿Con cuál de las `opciones` de planes te quedarías para tu negocio?", rnd)
        for k, o in AHORRO.items():
            jobs[("G", p, k)] = score_job(persona, {"app": APP, "pantalla": PANTALLA, "opcion": o}, P_AHORRO)
        for r in range(3):
            jobs[("Gc", p, r)] = choice_job(persona, {"app": APP, "pantalla": PANTALLA}, AHORRO,
                                            "¿Cuál de las `opciones` para mostrar el ahorro del anual preferirías ver en tu celular?", rnd)
        for k, o in FUNDADOR.items():
            jobs[("F", p, k)] = score_job(persona, {"app": FUND_CTX, "opcion": o}, P_FUND)
        for r in range(3):
            jobs[("Fc", p, r)] = choice_job(persona, {"app": FUND_CTX}, FUNDADOR, "¿Cuál de las `opciones` de regla para ser Fundador te gustaría más?", rnd)
    print("llamadas:", len(jobs), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(jobs, ex.map(con_reintento, jobs.values())))
    OUT.write_text(json.dumps({"app": APP, "negocios": NEGOCIOS, "mezcla": MEZCLA, "ahorro": AHORRO, "fundador": FUNDADOR,
                               "llamadas": [{"clave": list(k), "state": jobs[k][0], "preguntas": jobs[k][1], "answers": resp[k]} for k in jobs]},
                              indent=1, ensure_ascii=False), encoding="utf-8")

    def media(tag, k, preguntas):
        return "/".join(f"{sum(resp[(tag, p, k) if k else (tag, p)][n]['score'] for p in NEGOCIOS) / len(NEGOCIOS):.2f}" for n in preguntas)

    def elige(tag, keys):
        tot = {k: 0.0 for k in keys}
        for p in NEGOCIOS:
            rs = [resp[(tag, p, r)]["elige"] for r in range(3)]
            pr = {k: round(sum(x["probabilities"].get(k, 0) for x in rs) / 3, 2) for k in keys}
            for k in keys:
                tot[k] += pr[k] / len(NEGOCIOS)
            print(f"  {tag} {p:11}", [x["choice"] for x in rs], pr)
        print(f"  {tag} todos", {k: round(v, 2) for k, v in tot.items()})

    print("\n== M · la mezcla: " + " / ".join(PREGUNTAS))
    for p in NEGOCIOS:
        print(f"  {p:11}", "/".join(f"{resp[('M', p)][n]['score']:.2f}" for n in PREGUNTAS))
    print("  media", media("M", None, PREGUNTAS))
    print("\n== X · mezcla, C o A"); elige("X", list(X_OPC))
    print("\n== G · el ahorro: " + " / ".join(P_AHORRO))
    for k in AHORRO:
        print(f"  {k:9}", media("G", k, P_AHORRO))
    elige("Gc", list(AHORRO))
    print("\n== F · Fundador: " + " / ".join(P_FUND))
    for k in FUNDADOR:
        print(f"  {k:9}", media("F", k, P_FUND))
    elige("Fc", list(FUNDADOR))


main()
