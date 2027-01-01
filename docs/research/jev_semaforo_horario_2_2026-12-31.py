#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2.ª ronda del punto de horario (2026-12-31): sin frases de costo y con la opción E
(verde, naranja, gris). Sale C. Mismas 60 personas y método que jev_semaforo_horario_2026-12-31.py.
    source ~/.zshrc && python3 docs/research/jev_semaforo_horario_2_2026-12-31.py
"""
import importlib.util
import json
import sys
from pathlib import Path
AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI))
sys.dont_write_bytecode = True
from jev_panel import correr, reporte, _resumir

_s = importlib.util.spec_from_file_location("ronda1", AQUI / "jev_semaforo_horario_2026-12-31.py")
r1 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(r1)

# Las de la 1.ª ronda sin su frase de costo, más E.
CORTES = {"a": " Suma dos colores", "b": " Usa el mismo naranja", "d": " Para saber"}
OPS = {k: r1.OPS[k].split(c)[0] for k, c in CORTES.items()}
OPS["e"] = ("Un punto chico en la esquina de arriba a la derecha de la foto: verde si está abierto, naranja si cierra pronto, gris "
            "si está cerrado. En modo claro y en modo oscuro son los mismos tres colores.")

PREGUNTAS = [{**q, "opciones": OPS} for q in r1.PREGUNTAS if q["tipo"] == "elegir"] + [
    {"id": f"confunde_{k}", "tipo": "escala",
     "texto": (f"Las listas se ven así: «{OPS[k]}» ¿Qué tanto te confundiría el color del punto con otra cosa de la app (por "
               "ejemplo, con los lugares que sigues, que van en naranja en el mapa)?")}
    for k in ("a", "b", "e")
]
estudio = {"nombre": "semaforo-horario-2", "app": r1.APP, "preguntas": PREGUNTAS}

if __name__ == "__main__":
    salida = AQUI / "jev-semaforo-horario-2-2026-12-31.json"
    res = correr(estudio)
    reporte(res, str(salida))
    ids = [i for i, p in res["panel"].items() if p["subgrupo"] in r1.FONDAS]
    datos = json.loads(salida.read_text(encoding="utf-8"))
    datos["resumen"]["FONDAS (fonda, cocina económica, casa)"] = _resumir(ids, res["panel"], res["respuestas"])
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
