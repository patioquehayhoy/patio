#!/usr/bin/env python3
"""Panel de personas sintéticas de la Ciudad de México para Jev (TypeSafe, `jev-latest`).

CÓMO USARLO
    source ~/.zshrc            # carga TYPESAFE_API_KEY
    from jev_panel import correr, reporte      # desde docs/research
    estudio = {
        "nombre": "ejemplo",
        "app": "Descripción de la app (o {'comensal': ..., 'negocio': ...}).",
        "preguntas": [
            {"id": "rapidez", "grupos": ["comensal"], "tipo": "elegir",
             "opciones": {"a": "Texto de la opción A, con su costo.", "b": "..."},
             "texto": "Son las 2 de la tarde y buscas pozole. ¿Con cuál de las `opciones` decides más rápido?"},
            {"id": "necesita", "grupos": ["comensal", "negocio"], "tipo": "escala",
             "texto": "¿Qué tanto necesitas que el resultado diga el precio?"},
        ],
    }
    resultados = correr(estudio)                      # todo el panel, 8 hilos
    resultados = correr(estudio, personas=[...ids])   # solo algunas personas
    reporte(resultados, "docs/research/jev-ejemplo.json")
    Línea de comandos: python3 docs/research/jev_panel.py --lista   (resumen del panel)

PESO: las fondas y los negocios pequeños pesan más al promediar (peso 2 o 3; el
resto 1). El reporte muestra el promedio ponderado y, entre paréntesis, el simple.

LECCIONES (de las lecturas del 28 nov y 1 dic)
  - No empujar la respuesta: la pregunta no sugiere cuál opción es «mejor»;
    las opciones se redactan con el mismo tono y largo.
  - Un criterio por pregunta (rapidez, o claridad, o no equivocarse; nunca dos).
  - Decir el costo de cada opción (renglones, cuántos caben, toques extra); sin
    costo, todo gana.
  - Cada elección se pregunta `vueltas` veces con el orden al azar y se promedia.
  - Jev orienta, no decide: sirve para descartar y ordenar; lo cierra Parco
    con lo que ya decidió y con las personas reales.
  - Límite de concurrencia: max_workers=8; no subirlo.
"""
import json, os, random, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]

# ── Panel ────────────────────────────────────────────────────────────────────
# (id, subgrupo, peso, descripción)
_COMENSALES = [
    ("c01", "oficina", 1, "una persona de 30 años que trabaja en una oficina en Cuauhtémoc y decide a mediodía dónde comer"),
    ("c02", "oficina", 1, "una contadora de 41 años que trabaja en Benito Juárez, come rápido y paga con tarjeta"),
    ("c03", "oficina", 1, "un programador de 27 años de la colonia Nápoles que come casi siempre en su escritorio"),
    ("c04", "oficina", 1, "una secretaria de 49 años que trabaja en Miguel Hidalgo y busca comida corrida con menos de 100 pesos"),
    ("c05", "estudiante", 1, "una estudiante de 21 años de la UNAM en Coyoacán que busca algo rico y barato"),
    ("c06", "estudiante", 1, "un estudiante de 18 años de preparatoria en Iztapalapa con 60 pesos al día para comer"),
    ("c07", "estudiante", 1, "una estudiante de 23 años del Poli en Gustavo A. Madero que usa el celular para todo"),
    ("c08", "estudiante", 1, "un estudiante de posgrado de 28 años en Tlalpan que cocina poco y come fuera"),
    ("c09", "senor", 1, "un señor de 55 años de Azcapotzalco que usa el celular para lo básico, llamadas y WhatsApp"),
    ("c10", "senor", 1, "un taxista de 58 años de Venustiano Carranza que come donde lo agarre el hambre y casi no teclea"),
    ("c11", "senor", 1, "un albañil de 44 años de Tláhuac con un celular sencillo y poco saldo de datos"),
    ("c12", "jubilada", 1, "una señora jubilada de 67 años en Coyoacán que come en fonditas de su colonia"),
    ("c13", "jubilado", 1, "un jubilado de 72 años de la Narvarte que lee con lentes y desconfía de las apps nuevas"),
    ("c14", "jubilada", 1, "una abuela de 75 años de Xochimilco que su nieta le configuró el celular"),
    ("c15", "mama", 1, "una mamá de 38 años que come seguido fuera con sus dos hijos en Iztapalapa"),
    ("c16", "mama", 1, "una mamá soltera de 33 años de Álvaro Obregón que cuida cada peso y busca menús del día"),
    ("c17", "mama", 1, "un papá de 40 años de la GAM que lleva a su familia a comer los domingos"),
    ("c18", "foraneo", 1, "un joven de 26 años que se mudó hace un mes a la colonia Roma y va conociendo lugares"),
    ("c19", "foraneo", 1, "una joven de 24 años de Oaxaca que trabaja en Santa Fe y extraña la comida de su tierra"),
    ("c20", "foraneo", 1, "un extranjero de 35 años en Condesa que lee español pero no conoce los nombres de los guisados"),
    ("c21", "foodie", 1, "una foodie de 31 años de Coyoacán que sigue cuentas de comida y arma listas de lugares"),
    ("c22", "foodie", 1, "un crítico aficionado de 45 años de Benito Juárez que prueba lugares nuevos cada semana"),
    ("c23", "foodie", 1, "un chef joven de 29 años de Miguel Hidalgo que busca puestos de barrio auténticos"),
    ("c24", "obrero", 1, "un obrero de 36 años de una fábrica en Azcapotzalco con una hora para comer"),
    ("c25", "obrero", 1, "un repartidor en moto de 25 años de Iztapalapa que come entre pedido y pedido"),
    ("c26", "comerciante", 1, "una comerciante de 50 años de Tepito que come rápido sin dejar su puesto"),
    ("c27", "comerciante", 1, "un vendedor de seguros de 47 años que recorre Cuauhtémoc y Benito Juárez y come donde le toque"),
    ("c28", "salud", 1, "una enfermera de 34 años de un hospital en Tlalpan que sale a comer a deshoras"),
    ("c29", "salud", 1, "un médico residente de 30 años en Doctores que duerme poco y come lo que haya cerca"),
    ("c30", "docente", 1, "una maestra de primaria de 43 años en Tláhuac que come cerca de la escuela"),
    ("c31", "docente", 1, "un profesor universitario de 52 años de Coyoacán que usa bien el celular"),
    ("c32", "turista", 1, "una turista mexicana de 39 años de Guadalajara que pasa tres días en el Centro"),
    ("c33", "turista", 1, "un visitante de 60 años de Puebla que viene a una cita médica y no conoce la zona"),
    ("c34", "experto", 1, "un diseñador de 32 años de la Roma que usa todas las apps y critica cada detalle"),
    ("c35", "experto", 1, "una joven de 22 años de Venustiano Carranza que vive en TikTok y pide comida por apps a diario"),
    ("c36", "basico", 1, "un señor de 63 años de Álvaro Obregón que solo usa el celular para llamar y no sabe instalar apps"),
]
_NEGOCIOS = [
    ("n01", "fonda", 3, "una señora de 52 años con una fonda de comida corrida en la colonia Doctores (Cuauhtémoc); cambia los guisados cada día"),
    ("n02", "fonda", 3, "una cocinera de 60 años con una fonda de comida corrida en Iztapalapa que atiende con su hija"),
    ("n03", "fonda", 3, "un señor de 57 años con una fonda de comida corrida en Azcapotzalco, con celular básico"),
    ("n04", "fonda", 3, "una mujer de 46 años con una fonda de comida corrida en la GAM; llena a la hora de la comida"),
    ("n05", "cocina_economica", 3, "una mujer de 45 años con una cocina económica en un callejón junto a oficinas en Benito Juárez; hace todo con prisa antes de abrir"),
    ("n06", "cocina_economica", 3, "un hombre de 34 años con una cocina económica y dos empleados en Tlalpan"),
    ("n07", "cocina_economica", 3, "una señora de 55 años con una cocina económica en Venustiano Carranza, cerca de un hospital"),
    ("n08", "taqueria", 2, "un taquero de 38 años con un puesto en Iztapalapa"),
    ("n09", "taqueria", 2, "un taquero de 50 años de tacos al pastor con puesto en Álvaro Obregón, que nunca ha usado apps"),
    ("n10", "taqueria", 2, "una joven de 27 años con un puesto de tacos de canasta en Tláhuac"),
    ("n11", "casa", 3, "una mujer de 29 años que vende comida hecha en su casa a vecinos por mensaje, en la GAM"),
    ("n12", "casa", 3, "una señora de 48 años que vende comida corrida desde su casa en Xochimilco por WhatsApp"),
    ("n13", "tianguis", 2, "un comerciante de 42 años con un puesto de comida en un tianguis de Iztapalapa"),
    ("n14", "tianguis", 2, "una señora de 58 años con un local de comida en un mercado de Coyoacán"),
    ("n15", "cafeteria", 1, "una barista de 31 años dueña de una cafetería pequeña en la Roma (Cuauhtémoc)"),
    ("n16", "cafeteria", 1, "un emprendedor de 36 años con una cafetería con dos sucursales en Benito Juárez"),
    ("n17", "restaurante", 1, "una restaurantera de 44 años con una cocina de comida corrida y seis empleados en Coyoacán"),
    ("n18", "restaurante", 1, "un dueño de 53 años de un restaurante con quince empleados en Miguel Hidalgo"),
    ("n19", "antojitos", 2, "una señora de 40 años que vende elotes y esquites afuera de una secundaria en Azcapotzalco"),
    ("n20", "antojitos", 2, "un hombre de 35 años con un carrito de tamales y atole en la Venustiano Carranza"),
    ("n21", "panaderia", 1, "una repostera de 37 años con una panadería de barrio en Tlalpan"),
    ("n22", "panaderia", 1, "un joven de 26 años que vende postres por encargo desde Xochimilco"),
    ("n23", "mariscos", 2, "un señor de 49 años con un puesto de mariscos y cocteles en la Nueva Viga, GAM"),
    ("n24", "mariscos", 2, "una mujer de 44 años con una marisquería familiar en Tláhuac"),
]


def _panel():
    p = {}
    for grupo, filas in (("comensal", _COMENSALES), ("negocio", _NEGOCIOS)):
        for pid, sub, peso, desc in filas:
            p[pid] = {"id": pid, "grupo": grupo, "subgrupo": sub, "peso": peso, "descripcion": desc}
    return p


PANEL = _panel()


# ── API ──────────────────────────────────────────────────────────────────────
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


def elegir(app, persona, opciones, pregunta, seed, vueltas=2):
    """Pregunta `vueltas` veces con el orden al azar y promedia las probabilidades."""
    suma = {k: 0.0 for k in opciones}
    ordenes = []
    for v in range(vueltas):
        orden = list(opciones)
        random.Random(seed + 97 * v).shuffle(orden)
        ordenes.append(orden)
        r = preguntar({"app": app, "opciones": {k: opciones[k] for k in orden}}, {
            "elige": {"type": "choice", "criteria": {k: f"`opciones.{k}`" for k in orden},
                      "instructions": f"Piensa como {persona}. {pregunta}"}})["elige"]
        for k in opciones:
            suma[k] += r["probabilities"].get(k, 0.0) / vueltas
    return {"probabilidades": suma, "elige": max(suma, key=suma.get), "ordenes": ordenes}


def escalas(app, persona, preguntas):
    """preguntas: {id: texto}. Devuelve {id: {'score': 0–4, ...}} (Nada … Del todo)."""
    return preguntar({"app": app}, {
        k: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {p}"} for k, p in preguntas.items()})


# ── Estudio ──────────────────────────────────────────────────────────────────
def _app(estudio, grupo):
    app = estudio["app"]
    return app[grupo] if isinstance(app, dict) else app


def _leer(args):
    estudio, persona, vueltas = args
    app, desc = _app(estudio, persona["grupo"]), persona["descripcion"]
    base = sum(map(ord, persona["id"]))
    salida = {"elegir": {}, "escalas": {}}
    esc = {}
    for i, q in enumerate(estudio["preguntas"]):
        if persona["grupo"] not in q.get("grupos", ("comensal", "negocio")):
            continue
        if q["tipo"] == "elegir":
            salida["elegir"][q["id"]] = elegir(app, desc, q["opciones"], q["texto"], base + i + 1, vueltas)
        else:
            esc[q["id"]] = q["texto"]
    if esc:
        r = escalas(app, desc, esc)
        salida["escalas"] = {k: {"score": v["score"]} for k, v in r.items()}
    return persona["id"], salida


def correr(estudio, grupos=("comensal", "negocio"), max_workers=8, personas=None, vueltas=2):
    """Corre el estudio en paralelo. `personas`: ids a usar (por defecto, todo el panel de `grupos`)."""
    max_workers = min(max_workers, 8)
    elegidas = [p for p in PANEL.values() if p["grupo"] in grupos and (personas is None or p["id"] in personas)]
    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        datos = dict(pool.map(_leer, [(estudio, p, vueltas) for p in elegidas]))
    return {"estudio": estudio, "vueltas": vueltas, "panel": {i: PANEL[i] for i in datos}, "respuestas": datos}


def _pm(pares):
    """Promedio ponderado y simple de [(valor, peso)]."""
    pesos = sum(w for _, w in pares)
    return sum(v * w for v, w in pares) / pesos, sum(v for v, _ in pares) / len(pares)


def reporte(resultados, salida=None):
    """Imprime promedio por pregunta (total y por subgrupo, ponderado; simple entre paréntesis) y guarda JSON."""
    panel, resp = resultados["panel"], resultados["respuestas"]
    cortes = {"TOTAL": lambda p: True}
    for g in sorted({p["grupo"] for p in panel.values()}):
        cortes[g.upper()] = lambda p, g=g: p["grupo"] == g
    resumen = {}
    for nombre, filtro in cortes.items():
        ids = [i for i in resp if filtro(panel[i])]
        if ids:
            resumen[nombre] = _resumir(ids, panel, resp)
    for g in sorted({(p["grupo"], p["subgrupo"]) for p in panel.values()}):
        ids = [i for i in resp if (panel[i]["grupo"], panel[i]["subgrupo"]) == g]
        if ids:
            resumen[f"{g[0]}/{g[1]}"] = _resumir(ids, panel, resp)
    for nombre, r in resumen.items():
        print(f"\n== {nombre}  (n={r['n']}, peso={r['peso']}) ==")
        for q, ops in r["elegir"].items():
            print(f"  {q}: " + ", ".join(f"{o} {pon:.2f} ({sim:.2f})" for o, (pon, sim) in ops.items()))
        for q, (pon, sim) in r["escalas"].items():
            print(f"  {q} (0–4): {pon:.2f} ({sim:.2f})")
    if salida:
        Path(salida).write_text(json.dumps({**resultados, "resumen": resumen}, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"\nGuardado en {salida}")
    return resumen


def _resumir(ids, panel, resp):
    r = {"n": len(ids), "peso": sum(panel[i]["peso"] for i in ids), "elegir": {}, "escalas": {}}
    for q in {q for i in ids for q in resp[i]["elegir"]}:
        con = [i for i in ids if q in resp[i]["elegir"]]
        for o in resp[con[0]]["elegir"][q]["probabilidades"]:
            r["elegir"].setdefault(q, {})[o] = _pm([(resp[i]["elegir"][q]["probabilidades"][o], panel[i]["peso"]) for i in con])
    for q in {q for i in ids for q in resp[i]["escalas"]}:
        con = [i for i in ids if q in resp[i]["escalas"]]
        r["escalas"][q] = _pm([(resp[i]["escalas"][q]["score"], panel[i]["peso"]) for i in con])
    return r


if __name__ == "__main__":
    if "--lista" in sys.argv:
        from collections import Counter
        for g in ("comensal", "negocio"):
            c = Counter(p["subgrupo"] for p in PANEL.values() if p["grupo"] == g)
            print(g, sum(c.values()), dict(c))
