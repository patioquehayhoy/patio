#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe) sobre precios y planes de Patio: Van Westendorp, qué trae Pro, cómo se ofrece, tácticas y comensales. Solo texto."""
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
       "tomándole una foto; la app lee la foto y arma el menú. La gente cercana lo ve en un mapa, sigue sus lugares y recibe aviso cuando publican. "
       "Es gratis para el negocio: perfil, menú sin límite, 3 lecturas con foto al día, compartir el menú como imagen, aviso a tus seguidores al publicar, "
       "reseñas y ver quién te sigue. El comensal nunca paga.")
NEGOCIOS = {
    "fondera": "una señora de 52 años dueña de una fonda de comida corrida en la colonia Narvarte, CDMX",
    "callejon": "una persona de 45 años que atiende sola, sin empleados, una cocina chica en un callejón",
    "cocina": "una persona de 34 años que tiene una cocina económica con dos empleados y quiere atraer oficinistas",
    "casa": "una mujer de 29 años que vende comida desde su casa por WhatsApp",
    "taquero": "un taquero de 40 años con un puesto fijo",
    "restaurante": "una restaurantera de 38 años con carta fija y 2 sucursales",
}
COMENSALES = {
    "oficinista": "una persona de 28 años que trabaja en oficina y come fuera a diario",
    "estudiante": "una persona de 21 años que estudia y tiene poco dinero",
    "mama": "una mamá de 41 años que compra comida para llevar",
    "creador": "una persona de 30 años que crea contenido sobre comida",
}
GRADO = ["Nada.", "Poco.", "A medias.", "Bastante.", "Del todo."]

PRO = ("Un plan de pago mensual opcional, Pro, que trae: promociones a tus seguidores, que tu promoción llegue a gente cercana que no te sigue, "
       "salir marcado como Destacado en las búsquedas de tu colonia, estadísticas de la semana y mejor hora, y 30 lecturas con foto al día.")
PRECIOS = [29, 49, 79, 99, 149, 199, 249]
VW = {
    "muy_barato": "¿A qué precio al mes te parecería tan barato que dudarías de que sirva?",
    "ganga": "¿A qué precio al mes te parecería una ganga, muy buena compra por lo que trae?",
    "caro": "¿A qué precio al mes empieza a ser caro, pero todavía lo pensarías?",
    "muy_caro": "¿A qué precio al mes es tan caro que no lo pagarías?",
}
PAQUETES = {
    "1": "Plan Pro de $99 al mes: más lecturas con foto al día, un platillo destacado en tu ficha y saber a qué hora hay más interés.",
    "2": "Plan Pro de $99 al mes, con 30 días gratis para empezar: promociones a tus seguidores y a gente cercana, salir marcado como Destacado en las búsquedas y estadísticas.",
    "3": "Sin mensualidad: compras paquetes de promociones cuando las necesites (5 por $49 o 15 por $119).",
    "4": "Plan Pro de $99 al mes, con 30 días gratis para empezar (promociones a seguidores y a gente cercana, Destacado en búsquedas y estadísticas), y además paquetes de promociones sueltas (5 por $49 o 15 por $119) para quien no quiere mensualidad.",
}
OFERTAS = {
    "1": "Al armar una promoción, ahí mismo aparece un recuadro enmarcado que dice «Pro», con lo que logras («llega a 1,200 personas cerca de ti») y un botón «Probar 30 días gratis». Después cuesta $99 al mes.",
    "2": "Al querer mandar una promoción ves un candado; al tocarlo se abre una pantalla completa con los planes. Pro cuesta $99 al mes.",
    "3": "Pro no aparece mientras usas la app: solo se ve si entras a Ajustes y luego a Plan. Cuesta $99 al mes.",
    "4": "Tu primera promoción es gratis; cuando quieres mandar la segunda, se te ofrece Pro por $99 al mes.",
    "5": "Empiezas con Pro completo gratis durante 30 días; si después no pagas los $99 al mes, vuelves al plan gratis.",
}
TACTICAS = {
    "base": "Se muestra así: «Pro, $99 al mes».",
    "por_dia": "El precio se muestra así: «Pro, $3.30 al día» (se cobran $99 al mes).",
    "whatsapp": "Junto a «Pro, $99 al mes» se compara con lo que te costaría mandar esos mismos mensajes de promoción por WhatsApp.",
    "prueba_social": "Junto a «Pro, $99 al mes» dice «120 negocios de tu colonia usan Pro» (es un dato verdadero).",
    "plan_alto": "Se muestran juntos dos planes: «Pro 10», de $249 al mes, con diez veces más lecturas y promociones, y «Pro», de $99 al mes.",
    "anual": "Se muestra «Pro, $99 al mes» y también la opción anual de $990 («2 meses gratis»), sin ninguna seleccionada de antemano.",
    "volumen": "Se venden paquetes de promociones donde cada una sale más barata entre más compras: 5 por $49, 15 por $119, 40 por $249.",
    "creditos": "En lugar de pesos usas créditos de la app: compras 100 créditos por $99; cada promoción cuesta 8 créditos y cada lectura extra 1.",
}
# comensales: (texto, criterios)
RESULTADOS = {
    "destacado": "Al buscar ves algunos lugares marcados «Destacado» porque pagan; siempre van marcados y nunca aparecen encima de los que sí tienen menú hoy.",
    "promo_cerca": "Recibes una promoción de un lugar que no sigues pero está cerca de ti (máximo una al día).",
}
DOSIS = {
    "desbloqueo": "Algunas funciones gratis se abren conforme usas la app; por ejemplo, puedes hacer listas públicas después de escribir tu primera reseña.",
    "insignias": "Ganas logros o insignias gratis por escribir reseñas.",
    "exclusivas": "Hay promociones gratis que solo reciben quienes siguen al lugar.",
    "pago_29": "Hay un plan opcional para comensales de $29 al mes con extras que no son esenciales; todo lo de buscar y ver menús sigue gratis.",
}

def main():
    random.seed(20261229)
    trabajos = {}  # clave -> (state, questions)

    def elegir(clave, persona, textos, instruccion, pro=None):
        for r in range(3):
            orden = list(textos); random.shuffle(orden)
            estado = {"app": APP, "opciones": {k: textos[k] for k in orden}}
            if pro: estado["pro"] = pro
            trabajos[clave + (r,)] = (estado, {"elige": {"type": "choice", "criteria": {k: f"La opción `opciones.{k}`." for k in orden},
                "instructions": f"Piensa como {persona}. {instruccion}"}})

    def puntuar(clave, persona, opcion, preguntas, pro=None):
        estado = {"app": APP, "opcion": opcion}
        if pro: estado["pro"] = pro
        trabajos[clave] = (estado, {n: {"type": "score", "criteria": GRADO, "instructions": f"Piensa como {persona}. {t}"} for n, t in preguntas.items()})

    for p, persona in NEGOCIOS.items():
        for r in range(3):
            preguntas = {}
            for n, t in VW.items():
                orden = list(PRECIOS); random.shuffle(orden)
                preguntas[n] = {"type": "choice", "criteria": {f"p{x}": f"${x} pesos al mes." for x in orden},
                                "instructions": f"Piensa como {persona}, que tiene ese negocio. Sobre el plan descrito en `pro`: {t}"}
            trabajos[("A", p, r)] = ({"app": APP, "pro": PRO}, preguntas)
        for k, o in PAQUETES.items():
            puntuar(("B", p, k), persona, o, {
                "pagaria": "Si el pago se ofreciera como dice `opcion`, ¿qué tan probable es que pagaras en algún momento?",
                "confia": "Si el pago se ofreciera como dice `opcion`, ¿qué tanta confianza te daría la app?",
                "presion": "Si el pago se ofreciera como dice `opcion`, ¿qué tan presionado o engañado te sentirías?"})
        elegir(("Bc", p), persona, PAQUETES, "¿Cuál de las `opciones` preferirías que ofreciera la app a tu negocio?")
        for k, o in OFERTAS.items():
            puntuar(("C", p, k), persona, o, {
                "ganas": "Si la app lo hiciera como dice `opcion`, ¿qué tantas ganas te darían de probar Pro?",
                "molestia": "Si la app lo hiciera como dice `opcion`, ¿qué tanto te molestaría?",
                "confia": "Si la app lo hiciera como dice `opcion`, ¿qué tanta confianza te daría la app?"}, PRO)
        elegir(("Cc", p), persona, OFERTAS, "¿De cuál de las formas en `opciones` preferirías enterarte de Pro?", PRO)
        for k, o in TACTICAS.items():
            puntuar(("D", p, k), persona, o, {
                "confia": "Al ver lo que dice `opcion`, ¿qué tanta confianza te daría la app?",
                "ganas": "Al ver lo que dice `opcion`, ¿qué tantas ganas te darían de pagar?"}, PRO)
    for p, persona in COMENSALES.items():
        for k, o in RESULTADOS.items():
            puntuar(("E", p, k), persona, o, {
                "confia": "Si pasa lo que dice `opcion`, ¿qué tanto confiarías en lo que te muestra la app?",
                "molestia": "Si pasa lo que dice `opcion`, ¿qué tanto te molestaría?"})
        for k, o in DOSIS.items():
            puntuar(("E", p, k), persona, o, {"ganas": "Si la app hiciera lo que dice `opcion`, ¿qué tantas ganas te darían de usarla más?"})

    print("llamadas:", len(trabajos), flush=True)
    with ThreadPoolExecutor(max_workers=6) as ex:
        resp = dict(zip(trabajos, ex.map(con_reintento, trabajos.values())))

    crudo = {"app": APP, "pro": PRO, "negocios": NEGOCIOS, "comensales": COMENSALES,
             "textos": {"B": PAQUETES, "C": OFERTAS, "D": TACTICAS, "E_resultados": RESULTADOS, "E_dosis": DOSIS},
             "llamadas": [{"clave": list(k), "state": trabajos[k][0], "preguntas": trabajos[k][1], "answers": resp[k]} for k in trabajos]}
    OUT.write_text(json.dumps(crudo, indent=1, ensure_ascii=False), encoding="utf-8")

    # Van Westendorp: distribución media de las 3 repeticiones, curvas acumuladas e intersecciones interpoladas
    def cruce(a, b):
        d = [x - y for x, y in zip(a, b)]
        for i in range(len(d) - 1):
            if d[i] == 0: return PRECIOS[i]
            if d[i] * d[i + 1] <= 0:
                return PRECIOS[i] + (PRECIOS[i + 1] - PRECIOS[i]) * d[i] / (d[i] - d[i + 1])
        return None
    fmt = lambda x: "s/c" if x is None else f"${x:.0f}"
    print("\n== A")
    medias = {}
    for p in NEGOCIOS:
        m = medias[p] = {n: [sum(resp[("A", p, r)][n]["probabilities"].get(f"p{x}", 0) for r in range(3)) / 3 for x in PRECIOS] for n in VW}
        print(f"\n{p}")
        for n in VW:
            print(f"  {n:11}", [round(v, 2) for v in m[n]], "elige", [resp[("A", p, r)][n]["choice"] + f"({resp[('A', p, r)][n]['confidence']:.2f})" for r in range(3)])
    medias["todos"] = {n: [sum(medias[p][n][i] for p in NEGOCIOS) / len(NEGOCIOS) for i in range(7)] for n in VW}
    for p, m in medias.items():
        barato = [sum(m["muy_barato"][i:]) for i in range(7)]
        ganga = [sum(m["ganga"][i:]) for i in range(7)]
        caro = [sum(m["caro"][:i + 1]) for i in range(7)]
        muy = [sum(m["muy_caro"][:i + 1]) for i in range(7)]
        print(f"VW {p:12} OPP {fmt(cruce(barato, muy))}  IPP {fmt(cruce(ganga, caro))}  PMC {fmt(cruce(barato, [1 - v for v in ganga]))}  PME {fmt(cruce(muy, [1 - v for v in caro]))}")

    def tabla(bloque, personas, textos, metricas):
        print(f"\n== {bloque}: {' / '.join(metricas)}")
        for p in personas:
            print(" ", p, " | ".join(f"{k} " + "/".join(f"{resp[(bloque, p, k)][m]['score']:.2f}" for m in metricas if m in resp[(bloque, p, k)]) for k in textos))
        for k in textos:
            print("  media", k, "/".join(f"{sum(resp[(bloque, p, k)][m]['score'] for p in personas) / len(personas):.2f}" for m in metricas if m in resp[(bloque, list(personas)[0], k)]))
    def elecciones(bloque, textos):
        print(f"\n== {bloque}")
        for p in NEGOCIOS:
            rs = [resp[(bloque, p, r)]["elige"] for r in range(3)]
            print(" ", p, [f"{r['choice']}({r['confidence']:.2f})" for r in rs], {k: round(sum(r["probabilities"].get(k, 0) for r in rs) / 3, 2) for k in textos})

    tabla("B", NEGOCIOS, PAQUETES, ["pagaria", "confia", "presion"]); elecciones("Bc", PAQUETES)
    tabla("C", NEGOCIOS, OFERTAS, ["ganas", "molestia", "confia"]); elecciones("Cc", OFERTAS)
    tabla("D", NEGOCIOS, TACTICAS, ["confia", "ganas"])
    tabla("E", COMENSALES, RESULTADOS, ["confia", "molestia"]); tabla("E", COMENSALES, DOSIS, ["ganas"])

main()
