#!/usr/bin/env python3
"""Jev, 24 dic 2026: el repaso panorámico de Parco. Orden del renglón de datos de la ficha, si el aviso
«Guardada en tus listas» se va solo, cómo se confirma copiar la CLABE, qué hace tocar la lista de alguien en
el mapa, ver en el mapa los lugares de una persona, cómo llega un lugar compartido, qué significa el naranja
en el mapa y cuándo pedir la cuenta.
Uso: source ~/.zshrc && cd docs/research && python3 jev_panoramico_2026-12-24.py
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y bares cercanos: un mapa con los "
       "lugares, la ficha de cada lugar con su menú del día, listas de lugares que arma la gente, perfiles de "
       "personas con sus reseñas y avisos de los negocios. Se puede compartir por WhatsApp.")

DATOS = {
    "a": ("Bajo el nombre del lugar, un renglón: a la izquierda el horario («13:00 – 22:00 ⌄», se toca para ver la "
          "semana), en medio cómo se paga («Tarjeta y transferencia ⌄») y a la derecha desde cuándo abrió («Abrió en 2014»)."),
    "b": ("Bajo el nombre del lugar, un renglón: a la izquierda desde cuándo abrió («Abrió en 2014»), en medio cómo se "
          "paga («Tarjeta y transferencia ⌄») y a la derecha el horario («13:00 – 22:00 ⌄», se toca para ver la semana)."),
}
AVISO = {
    "a": "El aviso «Guardada en tus listas» se queda abajo hasta que lo cierras con la ✕ o te desplazas por la pantalla.",
    "b": "El aviso «Guardada en tus listas» se va solo a los 4 segundos; antes lo puedes cerrar con la ✕.",
}
COPIAR = {
    "a": "El botón «Copiar» cambia a «Copiado» y el teléfono da un golpecito. No sale nada más.",
    "b": "El botón se queda igual y abajo de la pantalla sale un aviso «CLABE copiada» que se va solo.",
    "c": "El botón cambia a «Copiado», el teléfono da un golpecito y además abajo sale el aviso «CLABE copiada».",
}
LISTA = {
    "a": ("Se abre la lista en otra pantalla: su título, quién la armó y sus lugares en renglones. Para verlos en el "
          "mapa hay que regresar y buscar cada uno."),
    "b": ("El mapa enseña solo los lugares de esa lista, como cuando tocas una lista tuya, con su nombre arriba para "
          "quitarla. Para ver la lista en renglones, se toca su nombre."),
}
PERSONA = {
    "a": "Su perfil se queda como está: sus reseñas, sus fotos y sus listas.",
    "b": ("En su perfil, un botón «Ver en el mapa» abre el mapa de Patio con todos los lugares que ha reseñado o puesto "
          "en sus listas; arriba eliges una de sus listas o un tipo (bares, tacos…)."),
    "c": ("Su perfil tiene una cuarta pestaña «Mapa»: un mapa chico adentro del perfil con todos sus lugares y, arriba, "
          "sus listas y los tipos (bares, tacos…) para elegir."),
}
COMPARTIR = {
    "a": ("Llega un enlace con una vista previa grande: la foto del lugar, su nombre y «Menú de hoy». Al tocarlo se abre "
          "su página con el menú, aunque no tengas la app."),
    "b": ("Llega una imagen con el menú de hoy y el nombre del lugar y, debajo, el texto con el enlace. Al tocar el "
          "enlace se abre su página con el menú, aunque no tengas la app."),
    "c": ("Llega una imagen con el menú de hoy y el nombre del lugar, con la dirección de la página escrita dentro de la "
          "imagen para que la teclees."),
}
NARANJA = {
    "a": "En el mapa, el naranja marca los lugares que sigues; los demás van en gris.",
    "b": "En el mapa, el naranja marca los lugares que publicaron su menú hoy; los demás van en gris.",
    "c": "En el mapa, el naranja marca los lugares abiertos ahorita; los demás van en gris.",
}
CUENTA = {
    "a": "Al abrir la app por primera vez te pide crear tu cuenta antes de ver el mapa.",
    "b": ("Ves el mapa, los menús y las fichas sin cuenta; te la pide al seguir tu primer lugar, guardar una lista o "
          "reseñar, para avisarte cuando publiquen y no perder lo tuyo si cambias de teléfono."),
    "c": "Todo funciona sin cuenta, también seguir y guardar; solo te la pide para reseñar o comentar.",
}

estudio = {"nombre": "panoramico", "app": {"comensal": APP, "negocio": APP}, "preguntas": [
    {"id": "datos_orden", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": DATOS,
     "texto": "Alguien abre la ficha de una fonda a las 2 de la tarde. ¿Con cuál de las `opciones` sabe más rápido si puede ir ahorita?"},
    {"id": "aviso_tiempo", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": AVISO,
     "texto": "Guardas la lista de otra persona y sale un aviso abajo. ¿Cuál de las `opciones` prefieres?"},
    {"id": "aviso_molesta", "grupos": ["comensal", "negocio"], "tipo": "escala",
     "texto": "Guardas la lista de otra persona y abajo sale «Guardada en tus listas». ¿Qué tanto te molesta que se quede ahí hasta que lo cierres o te desplaces?"},
    {"id": "copiar", "grupos": ["comensal"], "tipo": "elegir", "opciones": COPIAR,
     "texto": "Vas a pagar con transferencia y copias la CLABE de la ficha (en los Android nuevos el teléfono además enseña su propia burbuja de copiado). ¿Con cuál de las `opciones` estás más seguro de que se copió para pegarla en tu banco?"},
    {"id": "lista_en_mapa", "grupos": ["comensal"], "tipo": "elegir", "opciones": LISTA,
     "texto": "En el mapa abres «Listas» y tocas «Bares de la Roma», una lista de otra persona que guardaste. ¿Cuál de las `opciones` esperas que pase?"},
    {"id": "mapa_persona", "grupos": ["comensal"], "tipo": "elegir", "opciones": PERSONA,
     "texto": "Abres el perfil de alguien a quien le crees en comida y bares. ¿Con cuál de las `opciones` te sirve más su perfil?"},
    {"id": "compartir", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": COMPARTIR,
     "texto": "A alguien le mandan por WhatsApp una fonda para comer hoy. ¿Con cuál de las `opciones` es más probable que la abra?"},
    {"id": "naranja", "grupos": ["comensal", "negocio"], "tipo": "elegir", "opciones": NARANJA,
     "texto": "Abres el mapa a mediodía para decidir dónde comer hoy. ¿Con cuál de las `opciones` el color te ayuda más a decidir?"},
    {"id": "cuenta", "grupos": ["comensal"], "tipo": "elegir", "opciones": CUENTA,
     "texto": "Un amigo te manda una fonda por WhatsApp y descargas la app. ¿Con cuál de las `opciones` es más probable que la sigas usando la semana siguiente?"},
    {"id": "cuenta_antes", "grupos": ["comensal"], "tipo": "escala",
     "texto": "¿Qué tanto te molestaría que la app te pida crear tu cuenta antes de dejarte ver el menú que te mandó un amigo?"},
]}
if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-panoramico-2026-12-24.json"))
