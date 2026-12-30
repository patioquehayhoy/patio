#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): supuestos de la fórmula de liquidez de una colonia (2026-12-30).
Ocho preguntas de opción (4 a comensales, 4 a negocios) con todo el panel de `jev_panel`,
opciones en orden al azar (4 vueltas por persona). Las fondas y negocios pequeños pesan más.
    source ~/.zshrc && python3 docs/research/jev_formula_red_2026-12-30.py
"""
from pathlib import Path
from jev_panel import correr, reporte

OUT = Path(__file__).with_name("jev-formula-red-2026-12-30.json")

APP = {
    "comensal": ("Una app de celular donde las fondas, cocinas económicas, taquerías y personas que venden comida en una "
                 "colonia de la Ciudad de México publican su menú del día; la gente cercana lo ve en un mapa."),
    "negocio": ("Una app de celular donde un negocio de comida publica su menú del día; la gente cercana lo ve en un mapa "
                "y el negocio puede mandar el enlace de su menú a quien quiera."),
}

def q(id, grupo, texto, *opciones):
    return {"id": id, "grupos": [grupo], "tipo": "elegir", "texto": texto + " Contesta con la de las `opciones` que más se parece a lo que de verdad harías.",
            "opciones": {f"o{i}": o for i, o in enumerate(opciones, 1)}}

PREGUNTAS = [
    q("c1_dias", "comensal", "Una app te muestra el menú de hoy de las fondas a pie de donde estás. ¿Cuántos días por semana la abrirías?",
      "0 o 1 día", "2 o 3 días", "4 o 5 días", "Todos los días hábiles"),
    q("c2_menus_minimos", "comensal", "¿Cuántos menús de hoy cerca de ti necesitas ver para sentir que vale la pena abrirla?",
      "1 o 2", "3 o 4", "De 5 a 7", "8 o más"),
    q("c3_fichas", "comensal", "La abres una vez y ves los menús de hoy cerca. ¿Cuántos abrirías a detalle en esa visita?",
      "1", "2 o 3", "4 o 5", "Más de 5"),
    q("c4_whatsapp", "comensal", "Tu fonda de siempre te manda por WhatsApp el enlace de su menú del día. ¿Qué harías?",
      "Lo ignoro", "Lo abro y ya", "Lo abro y sigo a la fonda", "Lo abro, sigo a la fonda y lo reenvío"),
    q("n5_vistas", "negocio", "¿Cuántas personas tendrían que ver tu menú el día que lo publicas para que sigas publicando diario?",
      "Menos de 10", "De 10 a 20", "De 20 a 40", "Más de 40"),
    q("n6_enlace", "negocio", "¿A cuántas personas (clientes, amigos, familia) les mandarías el enlace de tu menú en el primer mes?",
      "De 0 a 5", "De 5 a 15", "De 15 a 40", "Más de 40"),
    q("n7_dias_publica", "negocio", "Publicar tu menú no te toma más de un minuto. ¿Cuántos días de la semana lo publicarías?",
      "1 o 2 días", "3 días", "4 o 5 días", "Todos los días que abro"),
    q("n8_semanas", "negocio", "¿Cuántas semanas seguidas tendrías que ver que la gente mira tu menú antes de que publicarlo se te vuelva costumbre?",
      "1 semana", "2 semanas", "3 o 4 semanas", "Más de 4 semanas"),
]

estudio = {"nombre": "formula-red", "app": APP, "preguntas": PREGUNTAS}
res = correr(estudio, vueltas=4)
reporte(res, OUT)

print("\n=== Por persona ===")
for pid, r in sorted(res["respuestas"].items()):
    p = res["panel"][pid]
    print(f"{pid} {p['subgrupo']}: " + " | ".join(
        f"{k} " + "/".join(f"{v['probabilidades'][o]*100:.0f}" for o in sorted(v["probabilidades"])) for k, v in sorted(r["elegir"].items())))
