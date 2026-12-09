#!/usr/bin/env python3
"""Jev, 4 dic 2026: afinación antes de salir (lista de Parco del 4 dic).

Bienvenida (qué vende, recorrido o aprender usando, la pregunta del principio y el tono),
perfil vacío, soporte, números de las reseñas, reconocimientos para quien reseña y
«Parecidos cerca». Opciones con su costo, un criterio por pregunta, sin decir cuál es
la «buena». Jev orienta; decide Parco.

Uso: source ~/.zshrc && cd docs/research && python3 jev_afinacion_2026-12-04.py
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

QUE_VENDE = {
    "mapa_hoy": "Un mapa con los lugares cercanos que ya publicaron su menú de hoy, con precio y horario.",
    "listas_gente": "Listas de lugares que arman personas conocidas de la comida en la ciudad y gente que sigues, como «Las mejores quesadillas del sur».",
    "avisos": "Seguir tus lugares favoritos y que te avise cuando publican su menú o tienen una promoción.",
    "fotos": "Fotos y reseñas de platillos hechas por gente como tú, para saber qué pedir antes de llegar.",
}

FORMATO = {
    "recorrido": "Antes de entrar, tres pantallas con fotos que explican la app; se pueden saltar. Toma unos 20 segundos.",
    "aprender_usando": "Entras directo al mapa y, la primera vez que usas cada cosa, sale un mensaje corto junto a ese botón. No toma tiempo antes de entrar.",
    "guiado": "Entras al mapa y un recorrido guiado oscurece la pantalla y señala los botones uno por uno, en 5 pasos; se puede saltar. Toma unos 30 segundos.",
}

ROL = {
    "pregunta": "La primera pantalla pregunta «¿Cómo vas a usar Patio?» con dos opciones: «Ver qué hay hoy» o «Publicar lo que preparo». Un toque.",
    "boton_mapa": "La app abre directo en el mapa y arriba hay un botón «¿Tienes un negocio?» para darlo de alta. Sin pregunta al principio.",
    "en_perfil": "La app abre directo en el mapa; dar de alta un negocio está en tu perfil, en «Agregar mi negocio». Sin pregunta al principio.",
}

TONO = {
    "calmado": "Frase corta y tranquila, con mucho espacio y fotos grandes: «Lo de hoy, cerca de ti».",
    "barrio": "Frase de barrio, en confianza: «¿Qué hay hoy? Ve qué tiene la fondita de la esquina».",
    "practico": "Frase directa que dice qué hace: «Menús del día, precios y horarios de los lugares cerca de ti».",
}

PERFIL = {
    "actual": "Bajo «Tu perfil» dice: «Ponle tu nombre y tu foto para reseñar y armar listas».",
    "asi_te_ven": "Bajo «Tu perfil» dice: «Así te ven en tus reseñas y en tus listas».",
    "tuyas": "Bajo «Tu perfil» dice: «Con tu nombre y tu foto, tus reseñas y tus listas llevan tu firma».",
    "sin_texto": "Sin texto: el círculo vacío de la foto, «Tu perfil» y el botón «Editar perfil», como en Instagram.",
}

SOPORTE = {
    "correo": "El botón dice «Enviar por correo»: se abre tu app de correo con el mensaje ya escrito y ahí tú lo mandas.",
    "enviar": "El botón dice «Enviar»: se manda desde la misma app y abajo dice «Te respondemos a tu correo».",
}

CONTEO = {
    "con_numero": "Junto a cada barra de 5 a 1 estrellas, cuántas reseñas tiene esa estrella (1, 1, 0, 0, 0).",
    "sin_numero": "Solo las barras de 5 a 1 estrellas, sin números a un lado, como en la tienda de apps del iPhone o en Google Maps.",
}

RECONOCER = {
    "insignias": "Insignias en tu perfil por lo que haces: «Primera reseña de un lugar», «Conoce 10 colonias», «50 fotos».",
    "impacto": "Un dato en tu perfil: a cuántas personas les sirvieron tus reseñas este mes.",
    "nivel": "Un nivel que sube con cada reseña y foto: nivel 1, 2, 3…",
    "nada": "Nada de eso: tu perfil muestra solo tus reseñas, tus listas y a quién sigues.",
}

PARECIDOS = {
    "tres_filas": "Tres lugares en lista, uno debajo del otro, con nombre, colonia, estrellas y precio. Ocupa media pantalla.",
    "carrusel": "Tarjetas con foto que se deslizan hacia la derecha, una y media a la vista, con nombre y precio. Ocupa un tercio de pantalla.",
    "nada": "No aparecen: para ver otros lugares regresas al mapa.",
}

estudio = {
    "nombre": "afinacion",
    "app": APP,
    "preguntas": [
        {"id": "vende_ganas", "grupos": ["comensal"], "tipo": "elegir", "opciones": QUE_VENDE,
         "texto": "Acabas de bajar la app. Antes de entrar te enseña una sola idea. ¿Cuál de las `opciones` te da más ganas de probarla hoy?"},
        {"id": "formato_rapidez", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMATO,
         "texto": "¿Con cuál de las `opciones` empiezas a usar la app más rápido?"},
        {"id": "formato_entender", "grupos": ["comensal"], "tipo": "elegir", "opciones": FORMATO,
         "texto": "¿Con cuál de las `opciones` entiendes mejor para qué sirve la app?"},
        {"id": "formato_molesta", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": FORMATO,
         "texto": "¿Cuál de las `opciones` te molestaría más?"},
        {"id": "rol_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": ROL,
         "texto": "Bajaste la app porque te dijeron que ahí publicas tu menú. ¿Con cuál de las `opciones` llegas más rápido a dar de alta tu negocio?"},
        {"id": "rol_comensal", "grupos": ["comensal"], "tipo": "elegir", "opciones": ROL,
         "texto": "Bajaste la app para ver dónde comer hoy. ¿Con cuál de las `opciones` llegas más rápido a lo que buscas?"},
        {"id": "tono", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": TONO,
         "texto": "Es la primera pantalla de la app. ¿Con cuál de las `opciones` te dan más ganas de seguir?"},
        {"id": "perfil", "grupos": ["comensal"], "tipo": "elegir", "opciones": PERFIL,
         "texto": "Abres tu perfil por primera vez y todavía no tiene tu nombre ni tu foto. ¿Con cuál de las `opciones` te dan más ganas de ponerlos?"},
        {"id": "soporte_confianza", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": SOPORTE,
         "texto": "Escribiste un problema en la sección de ayuda de la app. ¿Con cuál de las `opciones` estás más seguro de que tu mensaje llegó?"},
        {"id": "soporte_rapidez", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": SOPORTE,
         "texto": "Escribiste un problema en la sección de ayuda de la app. ¿Con cuál de las `opciones` terminas más rápido?"},
        {"id": "conteo", "grupos": ["comensal"], "tipo": "elegir", "opciones": CONTEO,
         "texto": "La página de un lugar muestra 4.5 estrellas de 2 reseñas y unas barras de 5 a 1 estrellas. ¿Con cuál de las `opciones` decides más rápido si le crees a la calificación?"},
        {"id": "reconocer", "grupos": ["comensal"], "tipo": "elegir", "opciones": RECONOCER,
         "texto": "¿Cuál de las `opciones` te animaría más a escribir reseñas y subir fotos de lo que comes?"},
        {"id": "parecidos", "grupos": ["comensal"], "tipo": "elegir", "opciones": PARECIDOS,
         "texto": "Al final de la página de un lugar que no te convenció, ¿con cuál de las `opciones` encuentras más rápido otro lugar?"},
        {"id": "negocio_insignias", "grupos": ["negocio"], "tipo": "escala",
         "texto": "Si la gente que reseña en la app tuviera insignias por reseñar mucho, ¿qué tanto confiarías más en las reseñas de tu negocio?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-afinacion-2026-12-04.json"))
