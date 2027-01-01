import sys, importlib.util
sys.path.insert(0, "/Users/parco/Patio/docs/research")
sys.dont_write_bytecode = True
from jev_panel import correr, reporte
s = importlib.util.spec_from_file_location("m", "/Users/parco/Patio/docs/research/jev_semaforo_horario_2026-12-31.py")
m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
CORTES = {"a": " Suma dos colores", "b": " Usa el mismo naranja", "c": " Abierto y cierra pronto se", "d": " Para saber"}
ops = {k: v.split(CORTES[k])[0] for k, v in m.OPS.items()}
qs = [{**q, "opciones": ops} for q in m.PREGUNTAS if q["tipo"] == "elegir"]
r = reporte(correr({"nombre": "control", "app": m.APP, "preguntas": qs}), sys.argv[1])
