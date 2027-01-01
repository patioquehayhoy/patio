#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2027-01-01: la pantalla de cada día del negocio (publicar, celebrar, lectura de la foto)
y qué enseña primero la página web a comensales y a negocios. Personas propias (6 tipos de negocio y 4 de comensal,
5 de cada uno, todas con peso 1); cada elección se pregunta 6 veces con el orden al azar. Misma forma que jev_panel.
    source ~/.zshrc && python3 docs/research/jev_hoy_web_2027-01-01.py
"""
import json
import sys
from pathlib import Path
AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI))
sys.dont_write_bytecode = True
import jev_panel
from jev_panel import correr, reporte

VUELTAS = 6

NEGOCIOS = {
    "fondera": [
        "una señora de 52 años con una fonda de menú del día en la Doctores; cambia los guisados cada día",
        "una cocinera de 60 años con una fonda de menú del día en Iztapalapa que atiende con su hija",
        "un señor de 57 años con una fonda de menú del día en Azcapotzalco, con celular básico",
        "una mujer de 46 años con una fonda de menú del día en la GAM que se llena a la hora de la comida",
        "una señora de 39 años que heredó una fonda de menú del día en Coyoacán y usa bien el celular"],
    "cocina_economica": [
        "una mujer de 45 años con una cocina económica junto a oficinas en Benito Juárez; cambia la comida cada día",
        "un hombre de 34 años con una cocina económica y dos empleados en Tlalpan; cambia la comida cada día",
        "una señora de 55 años con una cocina económica cerca de un hospital en Venustiano Carranza",
        "una señora de 63 años con una cocina económica en Tláhuac que casi no teclea",
        "un señor de 48 años con una cocina económica para llevar en Miguel Hidalgo"],
    "taquero_fijo": [
        "un taquero de 38 años con un puesto en Iztapalapa; su carta es la misma todos los días",
        "un taquero de 50 años de tacos al pastor en Álvaro Obregón, con carta fija, que casi no usa apps",
        "una joven de 27 años con un puesto de tacos de canasta en Tláhuac, con los mismos sabores siempre",
        "un taquero de 44 años con un local de suadero en la GAM y carta fija",
        "un taquero de 31 años de birria en Azcapotzalco, con carta fija, que usa mucho el celular"],
    "cafeteria_fija": [
        "una barista de 31 años dueña de una cafetería pequeña en la Roma, con carta fija",
        "un emprendedor de 36 años con una cafetería de dos sucursales en Benito Juárez, con carta fija",
        "una señora de 54 años con una cafetería de barrio en Coyoacán, con la misma carta todo el año",
        "un joven de 25 años que abrió una barra de café en la Narvarte, con carta fija",
        "un dueño de 47 años de una cafetería junto a una universidad en Tlalpan, con carta fija"],
    "restaurantera_fija": [
        "una restaurantera de 44 años de Coyoacán con seis empleados y una carta fija bien hecha, con fotos y precios",
        "una restaurantera de 58 años de la Condesa cuya carta fija está diseñada y casi nunca cambia",
        "un restaurantero de 53 años de Miguel Hidalgo con quince empleados y una carta fija ya impresa",
        "una restaurantera de 36 años de comida oaxaqueña en la Roma, con carta fija cuidada",
        "un restaurantero de 41 años de mariscos en la GAM, con carta fija completa y ordenada"],
    "vende_desde_casa": [
        "una mujer de 29 años que vende comida hecha en su casa a vecinos por mensaje, en la GAM",
        "una señora de 48 años que vende comida corrida desde su casa en Xochimilco por WhatsApp",
        "un hombre de 33 años que cocina desde su departamento en Iztacalco y vende por encargo",
        "una señora de 61 años que vende guisados desde la ventana de su casa en Tláhuac",
        "una estudiante de 24 años que vende comidas desde casa en Coyoacán algunos días de la semana"],
}
COMENSALES = {
    "oficinista": [
        "una persona de 30 años que trabaja en una oficina en Cuauhtémoc y come fuera a diario",
        "una contadora de 41 años de Benito Juárez que come fuera a diario y come rápido",
        "un programador de 27 años de la Nápoles que come fuera a diario",
        "una secretaria de 49 años de Miguel Hidalgo que busca comida corrida a diario",
        "un abogado de 55 años del Centro que come fuera todos los días de trabajo"],
    "estudiante": [
        "una estudiante de 21 años de la UNAM con poco presupuesto",
        "un estudiante de 18 años de preparatoria en Iztapalapa con 60 pesos al día para comer",
        "una estudiante de 23 años del Poli que usa el celular para todo y cuida cada peso",
        "un estudiante de posgrado de 28 años en Tlalpan con poco presupuesto",
        "una estudiante de 20 años de la UAM Azcapotzalco que come con poco dinero"],
    "familia": [
        "una mamá de 38 años que sale a comer con sus dos hijos los fines de semana",
        "un papá de 40 años de la GAM que lleva a su familia a comer los domingos",
        "una mamá soltera de 33 años de Álvaro Obregón que sale con su hijo los sábados y cuida el gasto",
        "un abuelo de 66 años de Coyoacán que organiza la comida familiar del domingo",
        "una pareja con un bebé; responde la mamá, de 31 años, que vive en Benito Juárez y sale el fin de semana"],
    "descubridor": [
        "una persona de 31 años de Coyoacán a la que le gusta descubrir lugares, armar listas y recomendar",
        "un aficionado de 45 años que prueba lugares nuevos cada semana y los recomienda a sus amigos",
        "un chef joven de 29 años que busca puestos de barrio y los recomienda",
        "un joven de 26 años recién llegado a la Roma al que le gusta conocer lugares y contarlo",
        "una señora de 57 años a la que sus vecinos le preguntan dónde comer y le gusta recomendar"],
}
panel = {}
for grupo, tipos in (("negocio", NEGOCIOS), ("comensal", COMENSALES)):
    for sub, filas in tipos.items():
        for n, desc in enumerate(filas, 1):
            pid = f"{sub}_{n}"
            panel[pid] = {"id": pid, "grupo": grupo, "subgrupo": sub, "peso": 1, "descripcion": desc}
jev_panel.PANEL = panel
FIJOS = [i for i, p in panel.items() if p["subgrupo"] in ("taquero_fijo", "cafeteria_fija", "restaurantera_fija")]

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden ese día y la gente cercana "
                "lo ve en un mapa y va al lugar."),
    "comensal": ("Una app mexicana de celular que muestra qué venden hoy las fondas, taquerías y cafeterías de la Ciudad de "
                 "México. Estás viendo su página web y todavía no la has descargado."),
}

PUBLICAR = {
    "a": ("Ves completo tu menú de ayer; tocas los platillos que hoy no hay y abajo publicas. Ocupa casi toda la pantalla; "
          "1 toque por cada platillo que quitas y 1 para publicar."),
    "b": ("Ves una tarjeta chica que dice que hoy no has publicado; un botón abre tu último menú en el editor, ahí cambias y "
          "publicas. Ocupa un cuarto de pantalla; pide 1 toque más y un cambio de pantalla."),
    "c": ("Ves tu menú de ayer tal como lo ve la gente, con dos botones: publicarlo igual o cambiarlo. Ocupa media pantalla; "
          "1 toque si es igual, 2 o más si cambia."),
}
PAGINA = {
    "a": "Un mapa con lo que está abierto a esta hora y su precio. Ocupa la primera pantalla; lo demás se ve al bajar.",
    "b": "Fotos grandes de lo que se guisó hoy con su precio. Ocupa la primera pantalla; lo demás se ve al bajar.",
    "c": "Listas de lugares hechas por gente como tú. Ocupa la primera pantalla; lo demás se ve al bajar.",
    "d": "La historia de por qué existe la app. Ocupa la primera pantalla; lo demás se ve al bajar.",
}

def q(i, texto, opciones, grupo="negocio"):
    return {"id": i, "grupos": [grupo], "tipo": "elegir", "opciones": opciones, "texto": texto}

PREGUNTAS = [
    q("p01_rapidez", "Ayer publicaste tu menú y hoy abres la app en la mañana. ¿Con cuál de las `opciones` terminas más rápido?", PUBLICAR),
    q("p02_error", ("Ayer publicaste tu menú y hoy abres la app en la mañana. ¿Con cuál de las `opciones` es menos probable que "
                    "publiques por error algo que hoy no hay?"), PUBLICAR),
    q("p03_primera_vez", "Publicas tu menú por primera vez y ya apareces en el mapa. ¿Cuál de las `opciones` prefieres ver?", {
        "a": ("Una pantalla completa que te enseña tu lugar encendido en el mapa; la cierras y regresas a tu pantalla de "
              "siempre. Ocupa toda la pantalla; 1 toque más."),
        "b": "Un aviso chico abajo que se va solo. Ocupa un renglón; ningún toque.",
        "c": "Nada: regresas a tu pantalla de siempre con tu menú ya publicado. No ocupa espacio; ningún toque."}),
    q("p04_cada_cuando", ("Al publicar puede salir una pantalla completa que te enseña tu lugar encendido en el mapa y se cierra "
                          "con 1 toque. ¿Cada cuándo te gustaría verla?"), {
        "a": "Solo la primera vez que publicas (1 toque una sola vez).",
        "b": "Cada vez que publicas (1 toque en cada publicación).",
        "c": "La primera vez y cuando logras algo importante (1 toque en cada una de esas ocasiones)."}),
    q("p05_quitar", ("Al publicar sale una pantalla completa que te enseña tu lugar encendido en el mapa. ¿Cómo prefieres "
                     "que se quite?"), {
        "a": "Cuando tocas un botón (1 toque; se queda el tiempo que quieras).",
        "b": "Sola a los tres segundos (ningún toque; dura siempre tres segundos).",
        "c": "Sola a los tres segundos, pero la puedes tocar antes (ningún toque o 1)."}),
    q("p06_lectura", ("Le tomaste foto a tu menú escrito a mano y la app lo está leyendo; tarda unos 8 segundos. ¿Con cuál de "
                      "las `opciones` confías más en que lo leyó bien?"), {
        "a": "Marcos que van encontrando cada platillo y su precio encima de tu foto. Ocupa la pantalla; ningún toque.",
        "b": "Una luz que recorre tu foto de arriba abajo. Ocupa la pantalla; ningún toque.",
        "c": "Una rueda con la palabra «Leyendo». Ocupa el centro de la pantalla; ningún toque."}),
    q("p07_primero", "Ya publicaste tu menú de hoy y hay movimiento. ¿Cuál de las `opciones` quieres ver primero?", {
        "a": "Cuántas personas te vieron. Va arriba; lo demás queda más abajo.",
        "b": "Tu menú publicado en un renglón que se toca para cambiarlo. Va arriba; lo demás queda más abajo.",
        "c": "Lo que te falta hacer: contestar reseñas. Va arriba; lo demás queda más abajo."}),
    q("p08_carta_fija", ("Tu menú casi no cambia. En la pantalla que abres cada día, ¿cuál de las `opciones` prefieres sobre "
                         "tu menú?"), {
        "a": "Un renglón con tu menú que se toca para cambiarlo. Ocupa un renglón; 1 toque para cambiarlo.",
        "b": "Nada: tu menú está en su propia sección. No ocupa espacio; 2 toques para cambiarlo.",
        "c": ("Solo un aviso cuando a un platillo le falta foto. Ocupa un renglón solo cuando falta; para cambiar tu menú vas "
              "a su sección, 2 toques.")}),
    q("p09_convence", "¿Cuál de las `opciones` de la página te convencería más de bajar la app?", PAGINA, "comensal"),
    q("p10_primero", "¿Cuál de las `opciones` esperarías ver primero al abrir la página?", PAGINA, "comensal"),
    q("p11_registrar", ("Estás viendo la página web de la app. ¿Cuál de las `opciones` de la página te convencería más de "
                        "registrar tu negocio?"), {
        "a": "Ver cómo una foto de tu menú a mano se vuelve tu menú publicado. Ocupa una sección de la página.",
        "b": "Ver cuánta gente te vio y a qué hora. Ocupa una sección de la página.",
        "c": "Cuánto cuesta. Ocupa una sección de la página.",
        "d": "Ver a otros negocios que ya están. Ocupa una sección de la página."}),
]

# Para medir sesgo de posición: probabilidad que recibe lo que sale en cada lugar del orden.
POSICION = []
_preguntar = jev_panel.preguntar
def _anotar(state, questions):
    r = _preguntar(state, questions)
    if "elige" in questions:
        orden = list(state["opciones"])
        POSICION.append((len(orden), [r["elige"]["probabilities"].get(k, 0.0) for k in orden]))
    return r
jev_panel.preguntar = _anotar


def estudio(preguntas):
    return {"nombre": "hoy-web", "app": APP, "preguntas": preguntas}


if __name__ == "__main__":
    salida = AQUI / "jev-hoy-web-2027-01-01.json"
    res = correr(estudio([p for p in PREGUNTAS if p["id"] != "p08_carta_fija"]), vueltas=VUELTAS)
    fija = correr(estudio([p for p in PREGUNTAS if p["id"] == "p08_carta_fija"]), grupos=("negocio",), personas=FIJOS, vueltas=VUELTAS)
    for pid, r in fija["respuestas"].items():
        res["respuestas"][pid]["elegir"].update(r["elegir"])
    res["estudio"] = estudio(PREGUNTAS)
    reporte(res, str(salida))

    datos = json.loads(salida.read_text(encoding="utf-8"))
    datos["posicion"] = {str(n): [sum(p[j] for m, p in POSICION if m == n) / sum(m == n for m, _ in POSICION) for j in range(n)]
                         for n in sorted({n for n, _ in POSICION})}
    datos["gana_por_persona"] = {}
    for p in PREGUNTAS:
        votos = [r["elegir"][p["id"]]["elige"] for r in res["respuestas"].values() if p["id"] in r["elegir"]]
        datos["gana_por_persona"][p["id"]] = {o: votos.count(o) for o in p["opciones"]}
    datos["respuestas_por_persona"] = {i: {"preguntas": len(r["elegir"]), "llamadas": len(r["elegir"]) * VUELTAS}
                                       for i, r in res["respuestas"].items()}
    salida.write_text(json.dumps(datos, indent=1, ensure_ascii=False), encoding="utf-8")

    print("\n===== TABLA (%) =====")
    for p in PREGUNTAS:
        i = p["id"]
        print(f"\n{i}  votos por persona: {datos['gana_por_persona'][i]}")
        for nombre, s in datos["resumen"].items():
            if i in s["elegir"]:
                print(f"  {nombre:32} n={s['n']:2}  " + " ".join(f"{o.upper()} {v[1]*100:.0f}" for o, v in sorted(s["elegir"][i].items())))
    print("\nposición:", {n: [round(x * 100) for x in v] for n, v in datos["posicion"].items()})
    print("respuestas por persona:", sorted({(panel[i]["subgrupo"], v["preguntas"], v["llamadas"])
                                           for i, v in datos["respuestas_por_persona"].items()}))
    print("llamadas con respuesta:", len(POSICION))
