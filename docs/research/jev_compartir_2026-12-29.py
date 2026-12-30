#!/usr/bin/env python3
"""Jev, 29 dic 2026, noche: compartir de punta a punta, después de que Parco pidió pensarlo de forma panorámica.

1. El mensaje de la invitación a otro negocio. El 16 dic (jev_entrar_invitar) ganó en confianza el de las dos tiendas
   y el código (62 % negocios) contra uno corto con un solo enlace de quehayhoy.mx (2–4 %), sin tarjeta. Ahora el enlace
   sería de patiosabe.com y WhatsApp lo muestra con su tarjeta (logo, quién invita y la dirección). ¿Se sostiene?
2. El momento del Fundador: «Reclamar mi sello» (la idea de Parco), la pantalla que ya lo da, o solo un aviso.
3. En iPhone, el enlace no sobrevive a la instalación sin pagar un servicio. ¿Qué tanto se pierde quien baja la app desde
   la página de su fonda si tiene que volver a tocar el enlace, pegarlo o buscarla?
Mismo panel que el 16 dic (jev_panel). Uso: source ~/.zshrc && cd docs/research && python3 jev_compartir_2026-12-29.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente cercana lo ve "
                "en un mapa y los sigue. Se puede invitar a otro negocio: cuando el invitado publica su menú tres días, los "
                "dos ganan un mes del plan de pago, Patio Pro."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas y seguir los "
                 "lugares que te gustan: cuando publican su menú, te llega un aviso. Es gratis."),
}

TIENDAS = ("iPhone: https://apps.apple.com/mx/app/id6760884735 Android: "
           "https://play.google.com/store/apps/details?id=com.parcomx.patio")
CUERPO = "Publico mi menú del día en Patio y la gente de la colonia lo ve."
TARJETA = ("Arriba del texto, WhatsApp muestra una tarjeta con el logo de Patio, el título «Fonda Doña Mary te invita a "
           "Patio» y la dirección patiosabe.com.")

MSG = {
    "tiendas": (f"{CUERPO} Entra con mi código K7M2QX: cuando publiques tu menú tres días, los dos ganamos un mes de Patio "
                f"Pro. {TIENDAS} Al abrir Patio, toca «Tengo un código». — Fonda Doña Mary. Arriba del texto, WhatsApp "
                "muestra la vista previa del primer enlace: Patio en la App Store. Al abrir la app, el código lo escribes tú."),
    "tarjeta": (f"{CUERPO} Entra con mi invitación: cuando publiques tu menú tres días, los dos ganamos un mes de Patio Pro. "
                f"https://patiosabe.com/invita/K7M2QX — Fonda Doña Mary. {TARJETA} Si no tienes la app, el enlace abre una "
                "página con la invitación y el botón para bajarla; si ya la tienes, abre la app con la invitación puesta. En "
                "iPhone, si la bajas desde esa página, escribes el código que ahí aparece."),
    "ambos": (f"{CUERPO} Entra con mi invitación: cuando publiques tu menú tres días, los dos ganamos un mes de Patio Pro. "
              f"https://patiosabe.com/invita/K7M2QX También está en las tiendas: {TIENDAS} Mi código: K7M2QX. — Fonda Doña "
              f"Mary. {TARJETA} Es el mensaje más largo de los tres."),
}

FUNDADOR = {
    "reclamar": ("Al publicar ese último día, la app te abre una pantalla: «¡Felicidades!», el sello en grande y «Fundador», y "
                 "un botón «Reclamar mi sello». Al tocarlo, el sello cae con una vibración y ya sale en tu ficha; abajo, "
                 "«Compartir». Es un toque más."),
    "directo": ("Al publicar ese último día, la app te abre una pantalla: «¡Felicidades!», el sello en grande y «Fundador», y "
                "te dice que ya sale en tu ficha. Abajo, «Compartir» y «Listo»."),
    "aviso": ("Al publicar ese último día, te llega un aviso: «Ya eres Fundador: tu sello ya sale en tu ficha». No hay "
              "pantalla aparte; lo ves cuando abres tu ficha."),
}
FUNDADOR_CTX = ("Llevas 4 semanas publicando tu menú cada día que abres. La app cuenta sola los días y, con eso, eres "
                "Fundador: el plan de pago gratis 12 meses y un sello en tu ficha que dice «Fundador · tu colonia · 2027».")

BAJAR = ("Tu fonda de siempre, la de Doña Mary, te manda por WhatsApp un enlace con su menú de hoy. No tienes la app. Al "
         "tocarlo se abre una página con su menú y un botón «Seguir en Patio» que te lleva a la tienda. La bajas y la abres.")
DESPUES = {
    "volver": ("La app abre en el mapa. Para seguir a Doña Mary, regresas a WhatsApp y vuelves a tocar su enlace: ahora se "
               "abre en la app, con el botón «Seguir»."),
    "pegar": ("La app abre con un aviso: «¿Vienes del enlace de Doña Mary?» y un botón «Pegar». Al tocarlo, el celular te "
              "pregunta si dejas que la app pegue lo que copiaste; aceptas y la ves en la app, con el botón «Seguir»."),
    "buscar": "La app abre en el mapa. Para seguir a Doña Mary, la buscas por su nombre y tocas «Seguir».",
}
SOLA = "La app abre directo en Doña Mary, con el botón «Seguir»."

estudio = {
    "nombre": "compartir",
    "app": APP,
    "preguntas": [
        {"id": "msg_confio", "grupos": ["negocio"], "tipo": "elegir", "opciones": MSG,
         "texto": "Un negocio de comida que conoces te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` confías más en que no es un engaño?"},
        {"id": "msg_entiendo", "grupos": ["negocio"], "tipo": "elegir", "opciones": MSG,
         "texto": "Un negocio de comida que conoces te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` entiendes mejor qué hacer?"},
        {"id": "msg_alta", "grupos": ["negocio"], "tipo": "elegir", "opciones": MSG,
         "texto": ("Un negocio de comida que conoces te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` es más "
                   "probable que esta semana termines publicando tu menú en la app?")},
        {"id": "fund_gano", "grupos": ["negocio"], "tipo": "elegir", "opciones": FUNDADOR,
         "texto": f"{FUNDADOR_CTX} ¿Con cuál de las `opciones` sientes más que te lo ganaste?"},
        {"id": "fund_comparto", "grupos": ["negocio"], "tipo": "elegir", "opciones": FUNDADOR,
         "texto": f"{FUNDADOR_CTX} ¿Con cuál de las `opciones` es más probable que se lo compartas a tus clientes?"},
        {"id": "bajar_facil", "grupos": ["comensal"], "tipo": "elegir", "opciones": DESPUES,
         "texto": f"{BAJAR} ¿Con cuál de las `opciones` te enredas menos para terminar siguiendo a Doña Mary?"},
        *({"id": f"sigue_{k}", "grupos": ["comensal"], "tipo": "escala",
           "texto": f"{BAJAR} {v} ¿Qué tan probable es que termines siguiendo a Doña Mary?"}
          for k, v in {**DESPUES, "sola": SOLA}.items()),
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-compartir-2026-12-29.json"))
