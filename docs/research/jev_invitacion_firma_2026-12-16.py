#!/usr/bin/env python3
"""Jev, 16 dic 2026 (segunda vuelta): el mensaje de la invitación, ¿más corto y con firma?

En la primera vuelta (`jev_entrar_invitar_2026-12-16.py`) el mensaje de hoy, con los dos enlaces
oficiales de las tiendas y dónde va el código, ganó en confianza (62 % negocios, 76 % comensales)
contra uno corto con un solo enlace de quehayhoy.mx (2–4 %); la firma con el nombre ayudó y la de
la marca no. Aquí todas las versiones llevan las dos tiendas y la instrucción; cambia el largo del
texto y si lleva el nombre de quien invita.
Uso: source ~/.zshrc && cd docs/research && python3 jev_invitacion_firma_2026-12-16.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve en un mapa. Se puede invitar a otros con un código."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas, "
                 "y seguir los lugares y a las personas que te gustan. Se puede invitar a otros con un código."),
}

TIENDAS = ("iPhone: https://apps.apple.com/mx/app/id6760884735 Android: "
           "https://play.google.com/store/apps/details?id=com.parcomx.patio")
PASO = "Al abrir Patio, toca «Tengo un código»."

FONDA = {
    "largo": ("Te busqué en Patio para ver tu menú del día. Ahí publicas gratis lo que hay hoy y te encuentra la "
              "gente de la colonia. Entra con mi código K7M2QX: cuando publiques tu menú tres días, ganas un mes "
              f"de Patio Pro. {TIENDAS} {PASO}"),
    "largo_nombre": ("Te busqué en Patio para ver tu menú del día. Ahí publicas gratis lo que hay hoy y te encuentra "
                     "la gente de la colonia. Entra con mi código K7M2QX: cuando publiques tu menú tres días, ganas "
                     f"un mes de Patio Pro. {TIENDAS} {PASO} — Ana"),
    "corto": ("Te busqué en Patio para ver tu menú del día. Publícalo gratis ahí y te encuentra la colonia. Con mi "
              f"código K7M2QX ganas un mes de Patio Pro. {TIENDAS} {PASO}"),
    "corto_nombre": ("Te busqué en Patio para ver tu menú del día. Publícalo gratis ahí y te encuentra la colonia. "
                     f"Con mi código K7M2QX ganas un mes de Patio Pro. {TIENDAS} {PASO} — Ana"),
}

AMIGOS = {
    "largo": ("Estoy en Patio: ahí veo qué hay hoy para comer cerca y los lugares que recomiendan mis amigos. "
              f"Entra con mi código K7M2QX y nos seguimos. {TIENDAS} {PASO}"),
    "largo_nombre": ("Estoy en Patio: ahí veo qué hay hoy para comer cerca y los lugares que recomiendan mis "
                     f"amigos. Entra con mi código K7M2QX y nos seguimos. {TIENDAS} {PASO} — Ana"),
    "corto": f"Ando en Patio viendo qué hay hoy para comer cerca. Entra con mi código K7M2QX y nos seguimos. {TIENDAS} {PASO}",
    "corto_nombre": (f"Ando en Patio viendo qué hay hoy para comer cerca. Entra con mi código K7M2QX y nos seguimos. "
                     f"{TIENDAS} {PASO} — Ana"),
}

estudio = {
    "nombre": "invitacion-firma",
    "app": APP,
    "preguntas": [
        {"id": "confio_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": FONDA,
         "texto": ("Una clienta te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` confías más en que "
                   "no es un engaño?")},
        {"id": "entiendo_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": FONDA,
         "texto": "Una clienta te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` entiendes mejor qué hacer?"},
        {"id": "confio_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": AMIGOS,
         "texto": ("Un conocido te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` confías más en que "
                   "no es un engaño?")},
        {"id": "entiendo_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": AMIGOS,
         "texto": "Un conocido te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` entiendes mejor qué hacer?"},
        {"id": "mando_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": AMIGOS,
         "texto": ("La app arma el mensaje y tú lo mandas desde tu WhatsApp a tus amigos. ¿Cuál de las `opciones` "
                   "mandarías sin cambiarle nada?")},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-invitacion-firma-2026-12-16.json"))
