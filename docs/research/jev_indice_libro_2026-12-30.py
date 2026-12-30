#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe): ¿en qué orden debe ir el libro del sistema de Patio? (2026-12-30).
Panel propio: las personas que van a usar el libro (diseño, código, redes, socios), no el panel de la app.
    source ~/.zshrc && python3 docs/research/jev_indice_libro_2026-12-30.py
"""
import json, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import elegir

OUT = Path(__file__).with_name("jev-indice-libro-2026-12-30.json")
APP = ("El libro del sistema de diseño de una app mexicana de comida de barrio: dice cómo se ve, cómo se escribe y cómo "
       "se arma cada pantalla y cada pieza de redes, y también cómo cobra y cómo crece. Tiene unas 100 páginas.")
LECTORES = [
    ("d1", "diseno", "un diseñador de producto de 29 años que entra al equipo y tiene que diseñar una pantalla nueva esta semana"),
    ("d2", "diseno", "una diseñadora senior de 38 años que viene de un banco con un sistema de diseño grande"),
    ("d3", "diseno", "un diseñador junior de 23 años, recién egresado, que nunca ha usado un sistema de diseño"),
    ("e1", "codigo", "una desarrolladora de React Native de 31 años que tiene que construir un botón y una hoja nuevos"),
    ("e2", "codigo", "un desarrollador de 27 años que busca rápido una medida exacta mientras programa"),
    ("e3", "codigo", "un ingeniero de 40 años que revisa que lo programado cumpla el sistema"),
    ("r1", "redes", "una diseñadora de redes de 26 años de una agencia que hará los posts y flyers del mes"),
    ("r2", "redes", "un community manager de 30 años que escribe los textos de los posts"),
    ("s1", "socio", "un socio de 45 años que quiere entender la marca y el negocio en una tarde"),
    ("s2", "socio", "una inversionista de 50 años que hojea el libro antes de una junta"),
    ("q1", "qa", "una persona de QA de 28 años que revisa pantallas contra el libro antes de publicar"),
    ("f1", "fundador", "el fundador de 34 años que decide todo y quiere que nadie se pierda en el libro"),
]
ORDEN = {
    "atomico": "Marca → Medidas → Piezas chicas (botón, campo) → Piezas juntas (fila, barra, hoja) → Cómo se comportan → Pantallas armadas → Recorridos → Piezas de redes → Planes → Cómo crece",
    "actual": "Marca (incluye flyers y redes) → Medidas → Cómo se comportan → Componentes → Producto (pantallas, recorridos y planes mezclados) → Inventario → Planes → Cómo crece",
    "arriba_abajo": "Marca → Recorridos → Pantallas → Componentes → Medidas → Piezas de redes → Planes → Cómo crece",
    "por_quien": "Marca → La app de quien come → La app del negocio → Piezas de redes → El negocio de la app (planes y crecimiento) → Medidas y componentes al final, como apéndice",
}
PREG = [
    ("orden", "Vas a usar este libro para tu trabajo. ¿En qué orden te sirve más que vaya?", ORDEN),
    ("buscar", "Necesitas encontrar en menos de un minuto cuánto mide un botón y cómo se ve apagado. ¿Con qué orden lo encuentras más rápido?", ORDEN),
    ("componentes", "Las piezas de la app (botón, campo, fila, barra, hoja) se pueden presentar de dos formas. ¿Cuál entiendes mejor?",
     {"dos": "Dos partes: primero las piezas más chicas (botón, campo, interruptor) y después las que juntan varias (fila, barra, hoja)",
      "una": "Una sola parte llamada Componentes, de la más chica a la más grande"}),
    ("negocio", "El libro también explica cómo cobra la app (planes) y cómo crece (invitaciones, fórmula). ¿Dónde te sirve más?",
     {"dentro": "Dentro del mismo libro, al final", "aparte": "En un documento aparte; el libro solo trae diseño", "inicio": "Al principio del libro, antes del diseño"}),
    ("oscuro", "La app tiene modo claro y oscuro. ¿Cómo prefieres verlo en el libro?",
     {"junto": "En la misma página: la pieza en claro y en oscuro lado a lado", "aparte": "Una sección aparte con todo en oscuro", "solo_claro": "Solo en claro, con una página que dice qué cambia en oscuro"}),
    ("escritura", "La guía de cómo escribir (tono, palabras, mayúsculas) ¿dónde la buscarías?",
     {"marca": "En Marca, junto al logo y la voz", "medidas": "En Medidas, junto a la tipografía y los espacios", "aparte": "En su propia parte"}),
]

def leer(p):
    pid, sub, desc = p
    out = {}
    for i, (qid, texto, ops) in enumerate(PREG):
        out[qid] = elegir(APP, desc, ops, texto + " Contesta con la de las `opciones` que de verdad te sirve más.", sum(map(ord, pid)) + i, vueltas=4)
    return pid, out

with ThreadPoolExecutor(8) as pool:
    res = dict(pool.map(leer, LECTORES))
json.dump({"lectores": LECTORES, "preguntas": [(q, t, o) for q, t, o in PREG], "respuestas": res}, open(OUT, "w"), ensure_ascii=False, indent=1)
for qid, texto, ops in PREG:
    tot = {k: sum(res[p[0]][qid]["probabilidades"][k] for p in LECTORES) / len(LECTORES) for k in ops}
    print(f"\n{qid}: " + " · ".join(f"{k} {v*100:.0f}%" for k, v in sorted(tot.items(), key=lambda x: -x[1])))
    for p in LECTORES:
        pr = res[p[0]][qid]["probabilidades"]
        print(f"   {p[0]} {p[1]}: " + " ".join(f"{k} {pr[k]*100:.0f}" for k in ops))
