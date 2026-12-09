#!/usr/bin/env python3
"""Jev, 6 dic 2026: ¿la hojita vegetariana sale con el MVP o se quita de toda la app hasta después?

Parco (5 dic): «no le preguntes nada al fondero, nosotros tenemos que analizar la info
automáticamente». Desde ese día Patio marca solo los platillos sin carne, leyendo el nombre
y la descripción con IA; ante la duda no marca. Ahora pregunta si la función vale la pena
para salir o se quita y entra después. Opciones con su costo; un criterio por pregunta.

Quien no come carne casi no está en el panel: se suman seis personas para esta pregunta
(subgrupo «sin_carne», peso 1) y se reportan aparte.

Uso: source ~/.zshrc && cd docs/research && python3 jev_hojita_vegetariana_2026-12-06.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import PANEL, correr, reporte  # noqa: E402

EXTRA = [
    ("v01", "sin_carne", 1, "una vegetariana de 28 años de la Roma que no come carne desde hace cinco años y come fuera casi a diario"),
    ("v02", "sin_carne", 1, "un vegetariano de 36 años que trabaja en una oficina en Benito Juárez y busca comida corrida sin carne"),
    ("v03", "sin_carne", 1, "una estudiante vegana de 22 años en Coyoacán con poco dinero para comer"),
    ("v04", "sin_carne", 1, "una mamá de 41 años de Tlalpan cuya hija de 12 años es vegetariana"),
    ("v05", "sin_carne", 1, "un señor de 61 años de la Narvarte que dejó la carne por indicación de su médico"),
    ("v06", "sin_carne", 1, "una enfermera de 33 años de Iztapalapa que no come carne los viernes de Cuaresma"),
]
for pid, sub, peso, desc in EXTRA:
    PANEL[pid] = {"id": pid, "grupo": "comensal", "subgrupo": sub, "peso": peso, "descripcion": desc}

APP = {
    "comensal": ("Una app mexicana de celular para saber qué hay hoy de comer en fondas, taquerías y cocinas económicas cercanas: "
                 "cada lugar publica su menú del día y en el mapa buscas un platillo o un lugar."),
    "negocio": ("Una app mexicana de celular donde tu negocio publica su menú del día, con una foto o escribiéndolo, y la gente "
                "de la zona lo ve en un mapa y en la página de tu lugar."),
}

HOJITA = ("En la página de cada lugar, los platillos sin carne llevan una hojita verde junto a su nombre, y en el mapa hay un "
          "filtro «Vegetariano» que deja solo los lugares con al menos un platillo así. La hojita la pone la app sola, leyendo el "
          "nombre y la descripción de cada platillo; si no está segura, no la pone (por ejemplo, una sopa que suele hacerse con "
          "caldo de pollo).")

LANZAR = {
    "ahora": ("La app sale desde el primer día con la hojita en los platillos sin carne y el filtro «Vegetariano» en el mapa. "
              "La pone la app sola y a veces puede equivocarse."),
    "despues": ("La app sale sin hojita ni filtro «Vegetariano»; llegan unos meses después, cuando haya más lugares. Mientras, "
                "para saber si un platillo lleva carne hay que leer su descripción o preguntar en el lugar."),
}

CONTROL = {
    "sola_corregir": ("La app pone la hojita sola y tú puedes ponerla o quitarla con un toque si se equivocó. Es un botón más "
                      "en la pantalla donde escribes tu menú."),
    "sola": "La app pone la hojita sola y tú no tocas nada. Si se equivoca, no lo puedes cambiar.",
    "sin_hojita": "La app no tiene hojita. Quien no come carne tiene que leer cada platillo o preguntarte.",
}

estudio = {
    "nombre": "hojita-vegetariana",
    "app": APP,
    "preguntas": [
        {"id": "util", "grupos": ["comensal"], "tipo": "escala",
         "texto": f"{HOJITA} ¿Qué tanto te serviría a ti para decidir dónde comer?"},
        {"id": "estorba", "grupos": ["comensal"], "tipo": "escala",
         "texto": "En el menú de un lugar, algunos platillos llevan una hojita verde junto a su nombre. ¿Qué tanto te estorba al leer el menú?"},
        {"id": "confia", "grupos": ["comensal"], "tipo": "escala",
         "texto": f"{HOJITA} Comes un platillo con hojita y resulta que tenía caldo de pollo. ¿Qué tanto seguirías confiando en la hojita?"},
        {"id": "lanzar", "grupos": ["comensal"], "tipo": "elegir", "opciones": LANZAR,
         "texto": "Piensa en el primer mes de la app. ¿Con cuál de las `opciones` te sería más útil?"},
        {"id": "negocio_util", "grupos": ["negocio"], "tipo": "escala",
         "texto": ("La app marca sola con una hojita verde los platillos sin carne de tu menú, leyendo lo que escribiste; tú no "
                   "haces nada. ¿Qué tanto crees que te ayuda a que te encuentre gente nueva?")},
        {"id": "negocio_error", "grupos": ["negocio"], "tipo": "escala",
         "texto": ("La app marcó con hojita tu arroz, que tú haces con caldo de pollo, y un cliente que no come carne se queja "
                   "contigo. ¿Qué tanto te molestaría?")},
        {"id": "negocio_control", "grupos": ["negocio"], "tipo": "elegir", "opciones": CONTROL,
         "texto": "¿Cuál de las `opciones` prefieres para tu negocio?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-hojita-vegetariana-2026-12-06.json"))
