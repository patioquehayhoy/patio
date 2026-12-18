#!/usr/bin/env python3
"""Jev, 16 dic 2026: la entrada del negocio, la invitación con código y cómo se llaman sus renglones.

Parco: el párrafo de la entrada del negocio va centrado y es largo («Publica lo que preparas y
aparece en el mapa… sin contraseñas»); ¿debe ir?, ¿la jerarquía es la mejor para el lado
difícil?; que nadie cree una segunda cuenta con otro correo sin querer; el mensaje de la
invitación, más corto, con una firma que no se vea falsa y un solo enlace según el teléfono;
dónde se escribe el código; y los renglones con la voz («Invita a tu fonda»…).
Un criterio por pregunta y el costo de cada opción.
Uso: source ~/.zshrc && cd docs/research && python3 jev_entrar_invitar_2026-12-16.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve en un mapa. Para publicar, el negocio toca «¿Tienes un negocio?» en la bienvenida "
                "o en Ajustes y llega a una pantalla para entrar. Se puede invitar a otros con un código."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas, "
                 "y seguir los lugares y a las personas que te gustan. Se puede invitar a otros con un código."),
}

LINK = "https://quehayhoy.mx/i/K7M2QX"
TIENDAS = ("iPhone: https://apps.apple.com/mx/app/id6760884735 Android: "
           "https://play.google.com/store/apps/details?id=com.parcomx.patio")

ENTRAR = {
    "largo": ("Debajo del título, un párrafo de tres renglones: «Publica lo que preparas y aparece en el mapa de "
              "quien busca dónde comer cerca. Entras con Apple, con Google o con tu correo, sin contraseñas.» "
              "Los botones quedan tres renglones más abajo."),
    "corto": ("Debajo del título, un renglón: «Publica tu menú del día y apareces en el mapa.» Los botones "
              "quedan un renglón más abajo."),
    "nada": ("Solo el título. Los botones para entrar van justo debajo, sin más texto entre el título y los "
             "botones."),
}

METODO = {
    "apple": "Tocas «Continuar con Apple» (solo en iPhone) y confirmas con tu cara o tu huella.",
    "google": "Tocas «Continuar con Google» y eliges tu cuenta de Gmail.",
    "correo": "Escribes tu correo, te llega un código de seis números y lo escribes en la app.",
    "whatsapp": "Escribes tu número de celular, te llega un código de seis números por WhatsApp y lo escribes.",
}

OTRA_CUENTA = {
    "soporte": ("Si entras con la que no era, se crea una cuenta nueva y vacía. Para recuperar tu negocio "
                "escribes a soporte y esperas a que te respondan."),
    "ultima": ("La pantalla para entrar marca con cuál entraste la última vez en ese celular («La última vez: "
               "Google»). Si eliges otra, te pregunta antes de crear una cuenta nueva."),
    "juntar": ("Si entras con la que no era, después puedes juntar las dos cuentas desde Ajustes con un código "
               "que te llega al correo de la otra."),
}

MSG_FONDA = {
    "ahora": ("Te busqué en Patio para ver tu menú del día. Ahí publicas gratis lo que hay hoy y te encuentra la "
              "gente de la colonia. Entra con mi código K7M2QX: cuando publiques tu menú tres días, ganas un mes "
              f"de Patio Pro. {TIENDAS} En Patio, escríbelo en Ajustes › Tengo un código."),
    "corto": ("Te busqué en Patio para ver tu menú del día. Ahí lo publicas gratis y te encuentra la gente de la "
              f"colonia. Con mi código K7M2QX ganas un mes de Patio Pro: {LINK}"),
    "nombre": ("Te busqué en Patio para ver tu menú del día. Ahí lo publicas gratis y te encuentra la gente de la "
               f"colonia. Con mi código K7M2QX ganas un mes de Patio Pro: {LINK} — Ana, tu clienta de los martes"),
    "marca": ("Te busqué en Patio para ver tu menú del día. Ahí lo publicas gratis y te encuentra la gente de la "
              f"colonia. Con mi código K7M2QX ganas un mes de Patio Pro: {LINK} Patio · ¿Qué hay hoy? Saaaaaaabes."),
}

MSG_AMIGOS = {
    "ahora": ("Estoy en Patio: ahí veo qué hay hoy para comer cerca y los lugares que recomiendan mis amigos. "
              f"Entra con mi código K7M2QX y nos seguimos. {TIENDAS} En Patio, escríbelo en Ajustes › Tengo un código."),
    "corto": f"Ando en Patio viendo qué hay hoy para comer cerca. Entra con mi código K7M2QX y nos seguimos: {LINK}",
    "nombre": f"Ando en Patio viendo qué hay hoy para comer cerca. Entra con mi código K7M2QX y nos seguimos: {LINK} — Ana",
    "marca": (f"Ando en Patio viendo qué hay hoy para comer cerca. Entra con mi código K7M2QX y nos seguimos: {LINK} "
              "Patio · ¿Qué hay hoy? Saaaaaaabes."),
}

CODIGO = {
    "ajustes": "Después de entrar, vas a Ajustes y tocas «Tengo un código». Quien no tiene código nunca ve ese paso.",
    "entrar": ("En la pantalla para entrar, debajo de los botones, hay un renglón «Tengo un código»; lo tocas y lo "
               "escribes antes de entrar. Quien no tiene código lo pasa de largo."),
    "inicio": ("Al abrir la app por primera vez, antes del mapa, te pregunta «¿Tienes un código de invitación?» con "
               "«Escribirlo» y «No tengo». Todos contestan esa pregunta."),
}

NOMBRE_NEGOCIO = {
    "otro": "«Invita a otro negocio»",
    "al_lado": "«Invita al negocio de al lado»",
    "fonda_lado": "«Invita a la fonda de al lado»",
    "vecinos": "«Invita a tus vecinos de negocio»",
}

NOMBRE_AMIGOS = {
    "amigos": "«Invita a tus amigos»",
    "compas": "«Invita a tus compas»",
    "banda": "«Invita a tu banda»",
    "patio": "«Invita a tu patio»",
}

estudio = {
    "nombre": "entrar-invitar",
    "app": APP,
    "preguntas": [
        # La entrada del negocio
        {"id": "entrar_entiendo", "grupos": ["negocio"], "tipo": "elegir", "opciones": ENTRAR,
         "texto": ("Tocaste «¿Tienes un negocio?» y llegaste a la pantalla para entrar: arriba el logo de la app, "
                   "abajo el título «Que te encuentren hoy.» y los botones para entrar con Apple, Google o tu correo. "
                   "¿Con cuál de las `opciones` entiendes mejor qué pasa al entrar?")},
        {"id": "entrar_animo", "grupos": ["negocio"], "tipo": "elegir", "opciones": ENTRAR,
         "texto": ("Tocaste «¿Tienes un negocio?» y llegaste a la pantalla para entrar: arriba el logo de la app, "
                   "abajo el título «Que te encuentren hoy.» y los botones para entrar con Apple, Google o tu correo. "
                   "¿Con cuál de las `opciones` te animas a entrar en ese momento?")},
        {"id": "metodo", "grupos": ["negocio"], "tipo": "elegir", "opciones": METODO,
         "texto": "Vas a entrar a la app para publicar tu menú. ¿Con cuál de las `opciones` entrarías tú?"},
        {"id": "otra_cuenta", "grupos": ["negocio"], "tipo": "elegir", "opciones": OTRA_CUENTA,
         "texto": ("Meses después cierras sesión y al volver a entrar no te acuerdas si usaste Google o tu correo. "
                   "¿Con cuál de las `opciones` no pierdes tu negocio ni haces una segunda cuenta sin querer?")},
        # El mensaje de la invitación
        {"id": "msg_confio_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": MSG_FONDA,
         "texto": ("Un cliente te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` confías más en que "
                   "no es un engaño?")},
        {"id": "msg_entiendo_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": MSG_FONDA,
         "texto": "Un cliente te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` entiendes mejor qué hacer?"},
        {"id": "msg_confio_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": MSG_AMIGOS,
         "texto": ("Un conocido te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` confías más en que "
                   "no es un engaño?")},
        {"id": "msg_entiendo_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": MSG_AMIGOS,
         "texto": "Un conocido te manda este mensaje por WhatsApp. ¿Con cuál de las `opciones` entiendes mejor qué hacer?"},
        {"id": "msg_mando_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": MSG_AMIGOS,
         "texto": ("La app arma el mensaje y tú lo mandas desde tu WhatsApp a tus amigos. ¿Cuál de las `opciones` "
                   "mandarías sin cambiarle nada?")},
        # Dónde se escribe el código
        {"id": "codigo_facil", "tipo": "elegir", "opciones": CODIGO,
         "texto": ("Bajaste la app por una invitación con código. ¿Con cuál de las `opciones` escribes el código "
                   "sin batallar?")},
        {"id": "codigo_estorba", "grupos": ["comensal"], "tipo": "elegir", "opciones": CODIGO,
         "texto": ("Bajaste la app por tu cuenta y nadie te invitó. ¿Con cuál de las `opciones` te estorba menos "
                   "lo del código?")},
        # Los renglones de invitar
        {"id": "nombre_n_entiendo", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRE_NEGOCIO,
         "texto": ("En Ajustes hay un renglón para invitar a otro negocio de comida a la app. ¿Cuál de las "
                   "`opciones` entiendes a la primera?")},
        {"id": "nombre_n_hablo", "grupos": ["negocio"], "tipo": "elegir", "opciones": NOMBRE_NEGOCIO,
         "texto": ("En Ajustes hay un renglón para invitar a otro negocio de comida a la app. ¿Cuál de las "
                   "`opciones` suena más a como hablas tú?")},
        {"id": "nombre_c_entiendo", "grupos": ["comensal"], "tipo": "elegir", "opciones": NOMBRE_AMIGOS,
         "texto": ("En Ajustes hay un renglón para invitar a tus amigos a la app. ¿Cuál de las `opciones` "
                   "entiendes a la primera?")},
        {"id": "nombre_c_hablo", "grupos": ["comensal"], "tipo": "elegir", "opciones": NOMBRE_AMIGOS,
         "texto": ("En Ajustes hay un renglón para invitar a tus amigos a la app. ¿Cuál de las `opciones` suena más "
                   "a como hablas tú?")},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-entrar-invitar-2026-12-16.json"))
