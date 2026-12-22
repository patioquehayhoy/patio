#!/usr/bin/env python3
"""Jev, 22 dic 2026 (tercera vuelta): Parco no quiere decidir. Con el still de la C con todos los casos
(docs/design/likes-menu-c-casos-2026-12-22.png) y el de Actividad (docs/design/actividad-me-gusta-2026-12-21.png):
la C contra lo que está (sin número), con su costo real en un platillo sin descripción; qué ve el negocio
en su propia ficha; y cómo se ve y a dónde lleva un «me gusta» en Actividad.
Uso: source ~/.zshrc && cd docs/research && python3 jev_likes_menu_3_2026-12-22.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican lo que venden hoy y la gente "
                "cercana lo ve en un mapa. En el menú de cada lugar, la gente puede darle «me gusta» a un platillo, y el "
                "negocio ve en su pantalla de Actividad a quién le gustó qué."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas. En el "
                 "menú de cada lugar puedes darle «me gusta» a un platillo."),
}

MENU = {
    "sin_numero": ("A la derecha de cada platillo va el precio y un corazón para darle «me gusta», sin número. Los dos o "
                   "tres que más gustan llevan abajo, chico y en gris, «Lo que más gusta». Todos los renglones miden "
                   "parejo, pero no sabes cuántos «me gusta» tiene cada platillo."),
    "numero_debajo": ("A la derecha va el precio y el corazón; el número de «me gusta» va chico y en gris justo debajo del "
                      "corazón, como en TikTok: «$95 ♡» y debajo «412». Sin «me gusta», no sale número. Si el platillo no "
                      "tiene descripción («Arroz rojo»), el número le agrega un renglón y queda más aire debajo de él."),
}

SIN_DESCRIPCION = {
    "debajo_siempre": ("El número va siempre debajo del corazón, también en «Arroz rojo», aunque ese platillo quede con "
                       "un renglón de aire. Todos los números están en el mismo lugar."),
    "junto_si_no_hay": ("Si el platillo no tiene descripción, el número va junto al corazón, en el renglón del precio: "
                        "«Arroz rojo  $45  7 ♡»; si tiene descripción, debajo. No queda aire, pero el número cambia de lugar."),
}

TU_FICHA = {
    "con_numero": ("En tu ficha ves tu menú como lo ve la gente, con el número de «me gusta» de cada platillo debajo de "
                   "un corazón gris que no se toca (tú no te das «me gusta»)."),
    "sin_numero": ("En tu ficha ves tu menú solo con nombres y precios, sin corazones ni números; cuántos «me gusta» "
                   "tiene cada platillo lo ves en Hoy y en Actividad."),
}

MIO = {
    "numero_naranja": "Cuando ya le diste «me gusta», el corazón se pone naranja y el número también.",
    "numero_gris": "Cuando ya le diste «me gusta», el corazón se pone naranja y el número se queda gris, como los demás.",
}

FILA = {
    "sin_foto": ("Las caras de quienes le dieron «me gusta» y el texto «Sofía R., Diego M. y 16 más le dieron like a tu "
                 "Enchiladas verdes · Hoy». No ves la foto del platillo."),
    "con_foto": ("Como en Instagram: las caras, el texto «Sofía R., Diego M. y 16 más le dieron me gusta a Enchiladas "
                 "verdes · Hoy» y la foto del platillo chiquita a la derecha. Si el platillo no tiene foto, va sin ella."),
}

TOQUE = {
    "siempre_lista": ("Tocarlo siempre abre la lista de quiénes le dieron «me gusta» a ese platillo y en qué menú (por "
                      "ejemplo, «Menú del martes · 15 dic»)."),
    "ficha_si_esta": ("Si ese platillo está hoy en tu menú, tocarlo abre tu ficha justo en ese platillo, iluminado; si "
                      "hoy no está o lo borraste, abre la lista de quiénes le dieron «me gusta» y en qué menú."),
}

BORRADO = {
    "se_queda": ("El aviso se queda en Actividad: el platillo puede volver otro día y sus «me gusta» lo siguen. Tocarlo "
                 "abre quiénes le dieron «me gusta» y en qué menú."),
    "se_quita": ("El aviso desaparece de Actividad, como en Instagram cuando borras una foto. Si el platillo vuelve otro "
                 "día, sus «me gusta» de antes ya no se ven ahí."),
}

estudio = {
    "nombre": "likes-menu-3",
    "app": APP,
    "preguntas": [
        {"id": "menu", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MENU,
         "texto": ("Piensa en un menú de verdad: platillos con y sin descripción, nombres cortos y largos, alguno que se "
                   "acabó, precios de $25 a $1,250 y platillos con 0, 7, 412 o 12.5k «me gusta». Pensando en todo (leer "
                   "rápido qué hay y cuánto cuesta, y saber qué gusta), ¿cuál de las `opciones` prefieres?")},
        {"id": "sin_descripcion", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": SIN_DESCRIPCION,
         "texto": ("Si el número de «me gusta» va debajo del corazón, ¿qué prefieres en un platillo sin descripción como "
                   "«Arroz rojo», que tiene 7? Escoge entre las `opciones`.")},
        {"id": "tu_ficha", "grupos": ["negocio"], "tipo": "elegir", "opciones": TU_FICHA,
         "texto": "Abres tu propia ficha para ver cómo la ve la gente. ¿Cuál de las `opciones` prefieres?"},
        {"id": "mio", "grupos": ["comensal"], "tipo": "elegir", "opciones": MIO,
         "texto": "Le diste «me gusta» al mole y ahora ves «♥ 412» debajo. ¿Cuál de las `opciones` prefieres?"},
        {"id": "fila", "grupos": ["negocio"], "tipo": "elegir", "opciones": FILA,
         "texto": ("En Actividad te avisan que a varias personas les gustó un platillo. ¿Con cuál de las `opciones` "
                   "entiendes más rápido de qué platillo se trata?")},
        {"id": "toque", "grupos": ["negocio"], "tipo": "elegir", "opciones": TOQUE,
         "texto": "Tocas ese aviso de «me gusta» en Actividad. ¿Cuál de las `opciones` te sirve más?"},
        {"id": "borrado", "grupos": ["negocio"], "tipo": "elegir", "opciones": BORRADO,
         "texto": ("Quitaste las enchiladas de tu menú y tenían «me gusta» de la semana. ¿Qué prefieres que pase con ese "
                   "aviso en Actividad? Escoge entre las `opciones`.")},
        {"id": "aire_molesta", "grupos": ["comensal", "negocio"], "tipo": "escala",
         "texto": ("En un menú, «Sopa de fideo» y «Arroz rojo» no tienen descripción. «Arroz rojo» tiene 7 «me gusta» y su "
                   "número va chico debajo del corazón, así que debajo de él queda un renglón más de aire que debajo de "
                   "«Sopa de fideo». ¿Qué tanto te molesta ese aire desigual?")},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-likes-menu-3-2026-12-22.json"))
