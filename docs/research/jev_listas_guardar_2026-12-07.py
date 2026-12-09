#!/usr/bin/env python3
"""Jev, 7 dic 2026: guardar la lista de alguien — ¿se le avisa a quien la armó, pide permiso, se cobra?

Parco: «me imagino quien quiere copiar la lista de lugares de Arturo para conocer los mejores
bares y pues sí la guarda con el nombre que le haya puesto Arturo y con arroba de él. No sé si se
le deba notificar a Arturo o a quien cree la lista y la permita o se cobre por ello… hay que
pensar muy bien en esos casos porque es un bucle de viralidad y compromiso».

Lo que ya está decidido y no se reabre aquí sin evidencia: quién guarda es privado, solo totales
(negocio: 1–2 nov 2026; «me gusta» en avisos: 3 dic); el Foodie y el Creador no pagan en arranque
y, después, «listas para suscriptores» las cobra el creador si quiere (PLANES_CREADORES_Y_RED,
2 nov). Aquí se mide qué tanto pesa cada opción, con su costo dicho.

Panel: los 36 comensales de siempre, 6 que guardan recomendaciones de creadores (subgrupo
«listas») y 8 creadores de comida (grupo «creador»: chicos de colonia, medianos y grandes).

Uso: source ~/.zshrc && cd docs/research && python3 jev_listas_guardar_2026-12-07.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import PANEL, correr, reporte  # noqa: E402

SALIDA = Path(__file__).parent / "jev-listas-guardar-2026-12-07.json"

LISTAS = [
    ("l01", "listas", 1, "una joven de 26 años de la Narvarte que sigue a creadores de comida en TikTok y guarda sus recomendaciones para ir el fin de semana"),
    ("l02", "listas", 1, "un oficinista de 32 años de Polanco que guarda en su celular los lugares que recomiendan los creadores que sigue"),
    ("l03", "listas", 1, "una estudiante de 20 años de Coyoacán que guarda listas de bares y cafés para salir con sus amigas"),
    ("l04", "listas", 1, "un señor de 48 años de la Del Valle que sigue a un creador de garnachas y va a los lugares que recomienda"),
    ("l05", "listas", 1, "una mujer de 35 años de Iztacalco muy cuidadosa de su privacidad, que casi no da «me gusta» para que no sepan qué ve"),
    ("l06", "listas", 1, "un joven de 23 años de Iztapalapa que manda por WhatsApp a sus amigos las listas de lugares que encuentra"),
]
CREADORES = [
    ("k01", "grande", 1, "un creador de comida de 34 años de la Ciudad de México con 2 millones de seguidores en TikTok e Instagram que recorre puestos y fondas y recomienda lugares"),
    ("k02", "grande", 1, "un creador de 41 años con 500 mil seguidores en YouTube que hace rutas de garnachas por toda la ciudad"),
    ("k03", "mediano", 1, "una periodista gastronómica de 45 años que escribe guías de fondas y tiene 120 mil seguidores"),
    ("k04", "mediano", 1, "una mamá de 37 años con 60 mil seguidores que recomienda lugares para ir a comer con niños"),
    ("k05", "chico", 1, "una creadora de 28 años de la Roma con 40 mil seguidores en Instagram que hace guías de cafés y bares de su colonia"),
    ("k06", "chico", 1, "un creador de 25 años de Iztapalapa con 15 mil seguidores en TikTok que reseña las garnachas de su zona"),
    ("k07", "chico", 1, "un joven de 30 años con 8 mil seguidores que recomienda taquerías de Coyoacán en sus historias"),
    ("k08", "chico", 1, "una chef de 33 años con 25 mil seguidores que recomienda puestos de barrio auténticos"),
]
for grupo, filas in (("comensal", LISTAS), ("creador", CREADORES)):
    for pid, sub, peso, desc in filas:
        PANEL[pid] = {"id": pid, "grupo": grupo, "subgrupo": sub, "peso": peso, "descripcion": desc}

APP = {
    "comensal": ("Una app mexicana de celular para saber qué hay hoy de comer cerca y guardar tus lugares. Cualquiera puede armar "
                 "listas de lugares, por ejemplo «Los mejores bares de la Roma», y compartirlas por WhatsApp o dejarlas en su "
                 "perfil. Si alguien te comparte una lista, puedes guardarla: queda en tus listas con el nombre y la @ de quien la "
                 "armó, y si esa persona le agrega o le quita lugares, a ti también te cambia. Guardar y ver listas no cuesta."),
    "creador": ("Una app mexicana de celular para saber qué hay hoy de comer cerca. Puedes armar listas de lugares, por ejemplo "
                "«Los mejores bares de la Roma», y compartirlas con tu audiencia por WhatsApp, Instagram o TikTok, o dejarlas en tu "
                "perfil. Quien abre tu lista puede guardarla: queda en sus listas con tu nombre y tu @, y si tú le agregas o le "
                "quitas lugares, a esa persona también le cambia. Quien la guarda también puede seguirte, y eso sí te llega con su "
                "nombre."),
}

GUARDAR = {
    "solo_cuantos": "Arturo ve cuántas personas guardaron su lista, pero nunca quiénes. No sabe que fuiste tú.",
    "con_nombre": "A Arturo le llega un aviso con tu nombre cuando la guardas: «Ana guardó tu lista». Sabe que fuiste tú.",
    "con_permiso": "Para guardarla le pides permiso a Arturo; cuando él acepta, queda en tus listas. Mientras, no la tienes.",
}
COPIAR = {
    "guardar": ("Guardarla: queda en tus listas con el nombre y la @ de Arturo y cambia cuando él la cambia. Tú no le puedes "
                "agregar ni quitar lugares."),
    "copiar": ("Copiarla: se hace una lista tuya con esos lugares, que tú cambias como quieras. Ya no dice que es de Arturo y no "
               "cambia cuando él la cambia."),
}
PREMIO = {
    "nada": "En tu lista ves cuántas personas la guardaron. No te llega ningún aviso; lo ves cuando entras a tu lista.",
    "hitos": ("En tu lista ves cuántas personas la guardaron, y te llega un aviso cuando llega a 10, 50, 100, 500…: «Tu lista ya "
              "la guardaron 100 personas». Sin nombres."),
    "cada_uno": ("Te llega un aviso con el nombre de cada persona que la guarda: «Ana guardó tu lista». Con 300 personas, 300 "
                 "avisos; quien la guarda sabe que tú lo ves."),
}
PERMISO = {
    "abierta": ("Quien abre tu lista la guarda sin pedirte nada. Si ya no quieres que la vean, la haces privada y desaparece para "
                "todos, también para quien la guardó."),
    "con_permiso": ("Quien quiere guardar tu lista te pide permiso y tú aceptas o rechazas cada solicitud. Si llegan 300 "
                    "solicitudes, revisas 300."),
}
COBRAR = {
    "gratis": "Tus listas se ven y se guardan gratis. Más gente las ve y te sigue; no ganas dinero por ellas.",
    "de_pago": ("Cobras por ver y guardar tus listas, por ejemplo 29 pesos; la app se queda una parte. Ganas por cada persona que "
                "paga; menos gente las ve."),
    "una_especial": ("Tus listas son gratis y, si quieres, una lista especial es de pago, por ejemplo 29 pesos; la app se queda "
                     "una parte. Ganas por esa lista; esa la ven menos personas."),
}

estudio = {
    "nombre": "listas-guardar",
    "app": APP,
    "preguntas": [
        # Quien guarda (comensal).
        {"id": "guardar_si", "grupos": ["comensal"], "tipo": "elegir", "opciones": GUARDAR,
         "texto": ("Arturo, un creador de comida, compartió su lista «Los mejores bares de la Roma» y te llegó por WhatsApp. ¿Con "
                   "cuál de las `opciones` es más probable que la guardes?")},
        {"id": "copiar_o_guardar", "grupos": ["comensal"], "tipo": "elegir", "opciones": COPIAR,
         "texto": ("Quieres ir este fin de semana a los bares de la lista de Arturo. ¿Cuál de las `opciones` te sirve más para "
                   "eso?")},
        {"id": "molesta_nombre", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("Guardaste la lista de un creador de comida y después te enteras de que él ve tu nombre entre quienes la "
                   "guardaron. ¿Qué tanto te molestaría?")},
        {"id": "pagarias", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("Si para guardar las listas de los creadores de comida que sigues tuvieras que pagar 29 pesos al mes, ¿qué tanto "
                   "lo pagarías?")},
        # Quien arma la lista (creador).
        {"id": "premio", "grupos": ["creador"], "tipo": "elegir", "opciones": PREMIO,
         "texto": ("Compartiste tu lista «Los mejores bares de la Roma» y la gente la empieza a guardar. ¿Con cuál de las "
                   "`opciones` te dan más ganas de armar tu siguiente lista?")},
        {"id": "permiso", "grupos": ["creador"], "tipo": "elegir", "opciones": PERMISO,
         "texto": "¿Con cuál de las `opciones` compartirías más tus listas con tu audiencia?"},
        {"id": "cobrar", "grupos": ["creador"], "tipo": "elegir", "opciones": COBRAR,
         "texto": "Vas empezando a usar la app. ¿Con cuál de las `opciones` te conviene más tener tus listas?"},
        {"id": "saber_quien", "grupos": ["creador"], "tipo": "escala",
         "texto": "¿Qué tanto necesitas saber quiénes guardaron tu lista, con su nombre, y no solo cuántas personas?"},
        {"id": "copia_molesta", "grupos": ["creador"], "tipo": "escala",
         "texto": ("Alguien copia tu lista como suya: los mismos lugares, en una lista con su nombre, sin tu nombre ni tu @. ¿Qué "
                   "tanto te molestaría?")},
    ],
}

if __name__ == "__main__":
    resultados = correr(estudio, grupos=("comensal", "creador"))
    reporte(resultados, SALIDA)
