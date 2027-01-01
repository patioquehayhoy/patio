#!/usr/bin/env python3
"""Lectura de Jev (TypeSafe), 2027-01-01: el ícono del menú en Hoy, cómo se llama dejar el menú puesto y los subtítulos
de las pantallas completas. Solo negocios; el panel y el método son los de jev_hoy_web_2027-01-01.
    source ~/.zshrc && python3 docs/research/jev_icono_menu_2027-01-01.py
"""
import sys
from pathlib import Path
AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI))
sys.dont_write_bytecode = True
import importlib
base = importlib.import_module("jev_hoy_web_2027-01-01")
from jev_panel import correr, reporte
q = base.q
PREGUNTAS = [
    q("p01_icono", "En tu pantalla de hoy hay un renglón con tu menú publicado. ¿Con cuál de los dibujos de las `opciones` entiendes más rápido que ahí está tu menú?", {
        "a": "Un tenedor y un cuchillo cruzados.",
        "b": "Un libro abierto, el mismo dibujo que tiene la sección «Menús» de la app.",
        "c": "Una hoja con renglones y precios, como un menú de mesa.",
        "d": "Un pizarrón de fonda con renglones escritos."}),
    q("p02_confunde", "En tu pantalla de hoy hay un renglón con tu menú publicado. ¿Cuál de los dibujos de las `opciones` podrías confundir más con otra cosa?", {
        "a": "Un tenedor y un cuchillo cruzados.",
        "b": "Un libro abierto, el mismo dibujo que tiene la sección «Menús» de la app.",
        "c": "Una hoja con renglones y precios, como un menú de mesa.",
        "d": "Un pizarrón de fonda con renglones escritos."}),
    q("p03_nombre", "Tu menú es el mismo todos los días y quieres que se quede publicado sin volver a hacerlo. ¿Cuál de los botones de las `opciones` entiendes mejor?", {
        "a": "Fijar menú", "b": "Anclar menú", "c": "Siempre es igual", "d": "Dejar puesto"}),
    q("p04_sub_fijo", "Tocaste el botón y tu menú se quedó publicado todos los días. La pantalla dice «Tu menú quedó fijo.» ¿Qué renglón de las `opciones` prefieres leer debajo?", {
        "a": "Sale todos los días que abres.", "b": "Se ve hasta que lo cambies.", "c": "Cámbialo cuando quieras en Menús.", "d": "Ninguno: con el título basta."}),
    q("p05_sub_vieron", "Abres la app y una pantalla completa dice «18 personas ya te vieron.» con una gráfica de las horas del día. ¿Qué renglón de las `opciones` prefieres leer debajo?", {
        "a": "Tu mejor hora: 13:00 a 14:00.", "b": "La mayoría llegó a la hora de la comida.", "c": "En tus primeros dos días.", "d": "Ninguno: con el título y la gráfica basta."}),
]
if __name__ == "__main__":
    est = {"nombre": "icono-menu", "app": base.APP, "preguntas": PREGUNTAS}
    res = correr(est, grupos=("negocio",), vueltas=4)
    res["estudio"] = est
    reporte(res, str(AQUI / "jev-icono-menu-2027-01-01.json"))
