#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): de qué color es el punto de horario sobre la foto de cada lugar en las listas (2026-12-31).
A semáforo, B tinta y naranja, C solo tinta, D sin punto. El estado ya lo dice el segundo renglón.
    source ~/.zshrc && python3 docs/research/jev_semaforo_horario_2026-12-31.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte, _resumir

BASE = ("En las listas (resultados de búsqueda, los lugares que sigues, una lista de lugares) cada lugar es un renglón con su "
        "foto cuadrada, su nombre y un segundo renglón en texto que dice colonia, distancia y horario, por ejemplo «Narvarte · "
        "450 m · Abierto · cierra 18:00», «Del Valle · 1.1 km · Cierra 15:30» (cierra en menos de 2 horas) o «San Pedro de los "
        "Pinos · 2 km · Abre mañana 8:00» (está cerrado). La app es en blanco, negro y gris con un solo color de acento, naranja: "
        "en otras pantallas marca lo que pasa ahorita (la hora actual en las gráficas) y el botón principal, y en el mapa van "
        "en naranja los lugares que sigues. La app tiene modo claro y modo oscuro.")
APP = {
    "comensal": "Una app mexicana de celular que muestra qué venden hoy las fondas, taquerías y cafeterías de tu colonia. " + BASE,
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente cercana lo ve "
                "y va al lugar. " + BASE),
}

OPS = {
    "a": ("Un punto chico en la esquina de arriba a la derecha de la foto: verde si está abierto, ámbar si cierra pronto, gris si "
          "está cerrado. En modo claro y en modo oscuro son los mismos tres colores. Suma dos colores que la app no usa en otra "
          "parte, y quien no distingue bien los colores tiene que leer el segundo renglón."),
    "b": ("Un punto chico en la esquina de arriba a la derecha de la foto: negro si está abierto, naranja si cierra pronto, gris "
          "tenue si está cerrado. En modo oscuro el de abierto es blanco y los otros dos siguen igual. Usa el mismo naranja que "
          "los lugares que sigues en el mapa y que el botón principal."),
    "c": ("Un punto chico en la esquina de arriba a la derecha de la foto, sin color: negro si está abierto, gris a medias si "
          "cierra pronto y sin punto si está cerrado. En modo oscuro el de abierto es blanco. Abierto y cierra pronto se "
          "distinguen solo por qué tan fuerte es el tono."),
    "d": ("Las fotos no llevan punto, ni en modo claro ni en oscuro: el horario solo lo dice el texto del segundo renglón. Para "
          "saber cuáles están abiertos hay que leer ese renglón en cada lugar."),
}
CON_PUNTO = ("a", "b", "c")

PREGUNTAS = [
    {"id": "rapidez", "tipo": "elegir", "opciones": OPS,
     "texto": "Viendo una lista de 10 lugares de un vistazo, ¿con cuál de las `opciones` sabes más rápido a cuáles puedes ir ahorita?"},
    {"id": "error", "tipo": "elegir", "opciones": OPS,
     "texto": "¿Con cuál de las `opciones` te equivocarías menos (creer que un lugar está abierto y llegar cuando ya cerró)?"},
    {"id": "entender", "tipo": "elegir", "opciones": OPS,
     "texto": "¿Cuál de las `opciones` entiendes sin que nadie te explique qué quiere decir lo que ves?"},
    {"id": "preferencia", "tipo": "elegir", "opciones": OPS,
     "texto": "¿Cuál de las `opciones` prefieres ver en las listas de la app?"},
    {"id": "ayuda_punto", "tipo": "escala",
     "texto": ("Imagina un punto chico en la esquina de la foto de cada lugar que indica si está abierto, cierra pronto o está "
               "cerrado. ¿Qué tanto te ayuda ese punto, además del texto del segundo renglón?")},
] + [
    {"id": f"confunde_{k}", "tipo": "escala",
     "texto": (f"Las listas se ven así: «{OPS[k]}» ¿Qué tanto te confundiría el color del punto con otra cosa de la app (por "
               "ejemplo, con los lugares que sigues, que van en naranja en el mapa)?")}
    for k in CON_PUNTO
] + [
    {"id": "mi_lugar", "grupos": ["negocio"], "tipo": "elegir", "opciones": OPS,
     "texto": "Pensando en tu negocio, ¿con cuál de las `opciones` prefieres que se vea tu lugar en las listas?"},
]

estudio = {"nombre": "semaforo-horario", "app": APP, "preguntas": PREGUNTAS}
FONDAS = ("fonda", "cocina_economica", "casa")

if __name__ == "__main__":
    salida = Path(__file__).with_name("jev-semaforo-horario-2026-12-31.json")
    res = correr(estudio)
    reporte(res, str(salida))
    import json
    ids = [i for i, p in res["panel"].items() if p["subgrupo"] in FONDAS]
    r = _resumir(ids, res["panel"], res["respuestas"])
    datos = json.loads(salida.read_text(encoding="utf-8"))
    datos["resumen"]["FONDAS (fonda, cocina económica, casa)"] = r
    salida.write_text(json.dumps(datos, indent=1, ensure_ascii=False), encoding="utf-8")
    print("\n===== TABLA (ponderado / simple) =====")
    for nombre in ("COMENSAL", "NEGOCIO", "FONDAS (fonda, cocina económica, casa)", "TOTAL"):
        s = datos["resumen"][nombre]
        print(f"\n== {nombre} n={s['n']}")
        for q in PREGUNTAS:
            i = q["id"]
            if i in s["elegir"]:
                print(f"  {i}: " + ", ".join(f"{o.upper()} {p*100:.0f}% ({x*100:.0f}%)" for o, (p, x) in sorted(s["elegir"][i].items())))
            elif i in s["escalas"]:
                print(f"  {i}: {s['escalas'][i][0]:.2f} ({s['escalas'][i][1]:.2f})")
