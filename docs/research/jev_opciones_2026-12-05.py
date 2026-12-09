#!/usr/bin/env python3
"""Jev, 5 dic 2026: opciones que pidió Parco después de la afinación del 4 dic.

El mapa de la ficha (qué vende: dónde está, cuánto tardas o la ruta; qué pasa al
tocarlo; la marca; el tianguis), el precio junto al nombre, la frase de «Qué tan
lleno», el aviso del negocio (con o sin platillo del menú), el formato de la hora,
tres textos para el manifiesto y dónde se busca «Eliminar cuenta». Opciones con su
costo, un criterio por pregunta, sin decir cuál es la «buena». Jev orienta; decide Parco.

Uso: source ~/.zshrc && cd docs/research && python3 jev_opciones_2026-12-05.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "comensal": ("Una app mexicana de celular para saber qué hay hoy de comer cerca: fondas, taquerías, cocinas económicas, puestos y cafés publican "
                 "su menú del día con precios. Tiene un mapa, la página de cada lugar con su menú, reseñas y fotos, y puedes seguir lugares y "
                 "personas y guardar lugares en listas."),
    "negocio": ("Una app mexicana de celular donde fondas, taquerías, cocinas económicas y puestos publican su menú del día con una foto, y la gente "
                "de la zona lo ve en un mapa. Quien sigue tu negocio recibe un aviso cuando publicas. Darte de alta es gratis."),
}

MAPA_FICHA = {
    "punto": "Solo el punto del lugar en el mapa y, abajo, su dirección. Ocupa lo mismo que hoy.",
    "minutos": "El punto del lugar y el tuyo, y abajo «8 min a pie · 650 m» antes de la dirección. Un renglón más.",
    "ruta": "El punto del lugar y el tuyo unidos por la ruta por las calles, y abajo «8 min a pie». Un renglón más; tarda un segundo en dibujarse.",
}

MAPA_TOQUE = {
    "abre_mapas": "Se abre la app de Mapas de tu teléfono con la ruta. Sales de la app.",
    "grande_en_patio": "Se abre el mapa en grande dentro de la app, con tu ubicación, la ruta y los minutos; abajo, «Cómo llegar» abre la app de Mapas. Un toque más para empezar a caminar.",
}

MARCADOR = {
    "gota": "Una gota naranja con el dibujo de su giro (un taco, una taza), la misma que en el mapa grande de la app.",
    "circulo": "Un círculo naranja con el dibujo de su giro, sin pico.",
    "punto": "Un punto naranja con borde blanco, sin dibujo.",
}

TIANGUIS = {
    "hoy_y_puntos": "Donde está hoy, con la gota naranja; los demás días, puntos grises chicos. Para saber qué día es cada punto, ves el horario de abajo.",
    "todos_iguales": "Todos sus lugares con el mismo punto; el de hoy, en naranja. Para saber qué día es cada punto, ves el horario de abajo.",
    "solo_hoy": "Solo donde está hoy. Los demás días no salen en el mapa; están en el horario de abajo.",
}

PRECIO = {
    "numero": "«$60»: el precio típico de lo que vende, sin decir de qué es. Lo más corto.",
    "con_nombre": "Si tiene menú del día, «Menú $85»; si no, lo que cuestan sus platillos, «Platillos $35–$110». Dos palabras más.",
    "nivel": "«$$»: de uno a cuatro signos de pesos según qué tan caro es para la zona. Corto, sin cifra.",
    "por_persona": "«$100–200 por persona»: lo que dicen que gastaron quienes reseñaron. Mientras no haya reseñas, no aparece precio.",
    "desde": "«Desde $35»: lo más barato que vende. Corto.",
}

GRAFICA = {
    "barras": "Solo las barras de cada hora; la de ahora, en naranja.",
    "barras_frases": "Las barras y dos frases arriba: «Ahora: menos lleno de lo normal» y «Los viernes suele llenarse de 2 a 3 pm». Dos renglones más.",
    "barras_consejo": "Las barras y una frase arriba: «Con lugar antes de la 1 pm». Un renglón más.",
}

AVISO = {
    "caja_naranja": "En una tarjeta de color naranja claro arriba del menú, con el texto del aviso.",
    "letra": "Sin tarjeta: arriba del menú, la palabra «Aviso» en naranja y debajo el texto en letra más grande.",
    "con_platillo": "Sin tarjeta, como la anterior, y debajo el platillo del menú del que habla, con su precio; tocarlo te lleva a ese platillo. Un renglón más.",
}

AVISO_NEGOCIO = {
    "texto": "Solo escribes el texto del aviso (hasta 140 letras) y lo mandas.",
    "texto_platillo": "Escribes el texto y, si quieres, eliges uno de los platillos de tu menú publicado para que salga con su precio. Un paso más, que puedes saltar.",
}

HORA = {
    "doce": "«Abre 1 pm · Cierra 11 pm», «Se llena de 2 a 3 pm», «Mañana abre a las 8 am».",
    "veinticuatro": "«Abre 13:00 · Cierra 23:00», «Se llena de 14:00 a 15:00», «Mañana abre a las 8:00».",
    "mezcla": "«1pm–11pm», «Se llena de 2 a 3 pm», «Cierra 23:00».",
}

MANIFIESTO = {
    "dia": ("Todos los días, alguien en tu colonia empieza a cocinar antes de que salga el sol. Escribe el menú, prepara las ollas, abre la cortina. "
            "A mediodía, la ciudad entera se pregunta lo mismo. Patio está hecho para ese momento: para saber qué hay hoy, cerca, antes de salir; "
            "para que quien cocina llegue a más gente con una foto; para que comer bien sea parte de cualquier día. Hecho en la Ciudad de México."),
    "oficio": ("Hay quien cocina para cientos de personas cada día. Conoce a su clientela por su nombre y sabe quién pide la sopa sin cebolla. "
               "Ese oficio merece estar a la vista. En Patio, cada lugar publica lo que preparó hoy, con su precio y su horario. Tú lo encuentras "
               "en el mapa, lo guardas y lo compartes, y cada reseña ayuda a que alguien más elija bien. Hecho en la Ciudad de México."),
    "ciudad": ("A la una de la tarde, la ciudad huele a comida. Sale vapor de las ollas, se acomodan las mesas, se escribe el menú del día. "
               "Cada calle tiene un lugar al que vuelves. Patio los reúne en un mapa: lo que hay hoy, cerca de ti, con su precio y su horario. "
               "A quien cocina, una foto le basta para que la zona se entere; a quien come, cada día le trae algo por descubrir. Hecho en la Ciudad de México."),
}

ELIMINAR = {
    "lista": "En Ajustes, en la lista principal, junto a «Cerrar sesión».",
    "cuenta": "En Ajustes → Cuenta, al final de esa pantalla.",
    "soporte": "En Ayuda y soporte.",
}

estudio = {
    "nombre": "opciones",
    "app": APP,
    "preguntas": [
        {"id": "mapa_ficha", "grupos": ["comensal"], "tipo": "elegir", "opciones": MAPA_FICHA,
         "texto": "En la página de un lugar hay un mapa chico. ¿Con cuál de las `opciones` decides más rápido si vas?"},
        {"id": "mapa_toque", "grupos": ["comensal"], "tipo": "elegir", "opciones": MAPA_TOQUE,
         "texto": "Ya decidiste ir y tocas ese mapa chico. ¿Con cuál de las `opciones` llegas más fácil?"},
        {"id": "marcador", "grupos": ["comensal"], "tipo": "elegir", "opciones": MARCADOR,
         "texto": "En el mapa chico de la página de un lugar, ¿con cuál de las `opciones` ves más rápido dónde está?"},
        {"id": "tianguis", "grupos": ["comensal"], "tipo": "elegir", "opciones": TIANGUIS,
         "texto": "Un puesto de tianguis se pone en un lugar distinto cada día. En el mapa chico de su página, ¿con cuál de las `opciones` sabes más rápido dónde encontrarlo hoy?"},
        {"id": "precio", "grupos": ["comensal"], "tipo": "elegir", "opciones": PRECIO,
         "texto": "En la página de un lugar, junto a su nombre, hay un precio. ¿Con cuál de las `opciones` sabes mejor cuánto vas a gastar?"},
        {"id": "grafica", "grupos": ["comensal"], "tipo": "elegir", "opciones": GRAFICA,
         "texto": "La página de un lugar muestra qué tan lleno suele estar cada hora. ¿Con cuál de las `opciones` decides más rápido a qué hora ir?"},
        {"id": "aviso", "grupos": ["comensal"], "tipo": "elegir", "opciones": AVISO,
         "texto": "Un lugar publicó el aviso «Hoy hay pozole rojo, solo hasta las 5». ¿Con cuál de las `opciones` lo entiendes más rápido en la página del lugar?"},
        {"id": "aviso_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO_NEGOCIO,
         "texto": "Vas a mandar un aviso a quienes siguen tu negocio. ¿Con cuál de las `opciones` se entiende mejor lo que ofreces?"},
        {"id": "hora", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": HORA,
         "texto": "¿Cuál de las `opciones` lees más rápido?"},
        {"id": "manifiesto_ganas", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MANIFIESTO,
         "texto": "Este texto presenta la app. ¿Con cuál de las `opciones` te dan más ganas de usarla?"},
        {"id": "manifiesto_honesto", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MANIFIESTO,
         "texto": "¿Cuál de las `opciones` se siente más honesta?"},
        {"id": "manifiesto_presumido", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": MANIFIESTO,
         "texto": "¿Cuál de las `opciones` se siente más exagerada o presumida?"},
        {"id": "eliminar", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": ELIMINAR,
         "texto": "Quieres borrar tu cuenta de la app. ¿En cuál de las `opciones` la buscas primero?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-opciones-2026-12-05.json"))
