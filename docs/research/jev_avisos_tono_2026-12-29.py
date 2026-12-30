#!/usr/bin/env python3
"""Jev, 29 dic 2026, noche: el tono de los avisos nuevos de compartir, después de que Parco dijo que se leían «fríos y secos».

Tres avisos que le llegan al negocio (título = quién; cuerpo = qué, como los de siempre):
1. Alguien empezó a seguirte con tu enlace (cuenta para «Trae a tu clientela»: 10 seguidores, un mes de Pro).
2. El negocio que invitaste entró a Patio (cuando publique tres días, los dos ganan un mes de Pro).
3. El último día para ser Fundador (4 semanas publicando cada día que abres).
Cada uno en tres tonos del mismo largo: el seco de los tableros, uno alegre y uno de barrio (la voz B+C del 25 dic: local y
cálida, sin jerga pesada). Un criterio por pregunta: gusto, claridad y qué tan forzado suena.
Mismo panel (jev_panel). Uso: source ~/.zshrc && cd docs/research && python3 jev_avisos_tono_2026-12-29.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente cercana lo ve "
                "en un mapa y los sigue. Si 10 clientes te siguen con tu enlace, ganas un mes del plan de pago, Patio Pro. "
                "Si invitas a otro negocio y publica tres días, los dos ganan un mes de Pro. Si publicas cada día que abres "
                "durante tus primeras 4 semanas, eres Fundador: Pro gratis 12 meses y un sello en tu ficha."),
    "comensal": "Una app mexicana de celular para saber qué hay hoy en fondas y taquerías cercanas.",
}

SEGUIDOR_CTX = ("Compartiste por WhatsApp el enlace de tu ficha. Una clienta lo abrió y empezó a seguirte. Te llega este "
                "aviso al celular; arriba, en negritas, dice «Ana R.» y abajo el texto.")
SEGUIDOR = {
    "seco": "«Empezó a seguirte con tu enlace. Vas 8 de 10 para un mes de Pro.»",
    "alegre": "«¡Ya te sigue gracias a tu enlace! Vas 8 de 10: con 2 más, el mes de Pro es tuyo.»",
    "barrio": "«¡Tu clientela crece! Llegó por tu enlace y ya te sigue. Te faltan 2 para tu mes de Pro.»",
}

INVITADO_CTX = ("Invitaste por WhatsApp a la taquería de un conocido. Hoy se unió a la app con tu invitación. Te llega este "
                "aviso al celular; arriba, en negritas, dice «Tacos El Güero» y abajo el texto.")
INVITADO = {
    "seco": "«Se unió a Patio con tu invitación. Cuando publique su menú tres días, los dos ganan un mes de Pro.»",
    "alegre": "«¡Ya está en Patio gracias a ti! En cuanto publique su menú tres días, los dos se llevan un mes de Pro.»",
    "barrio": "«¡Llegó con tu invitación! Échale porras: cuando publique su menú tres días, los dos ganan un mes de Pro.»",
}

FUNDADOR_CTX = ("Llevas casi 4 semanas publicando tu menú cada día que abres. Hoy es el último día para ser Fundador. Te "
                "llega este aviso al celular a la hora de siempre; arriba, en negritas, dice «Menú de hoy» y abajo el texto.")
FUNDADOR = {
    "seco": "«Hoy cumples 4 semanas: publica tu menú y eres Fundador.»",
    "alegre": "«¡Hoy es el día! Publica tu menú y te vuelves Fundador de Ampliación Granada.»",
    "barrio": "«¡Último jalón! Publica hoy tu menú y el sello de Fundador de Ampliación Granada es tuyo.»",
}

AVISOS = {"seguidor": (SEGUIDOR_CTX, SEGUIDOR), "invitado": (INVITADO_CTX, INVITADO), "fundador": (FUNDADOR_CTX, FUNDADOR)}

preguntas = []
for clave, (ctx, opciones) in AVISOS.items():
    preguntas += [
        {"id": f"{clave}_gusto", "grupos": ["negocio"], "tipo": "elegir", "opciones": opciones,
         "texto": f"{ctx} ¿Con cuál de las `opciones` te da más gusto recibirlo?"},
        {"id": f"{clave}_claro", "grupos": ["negocio"], "tipo": "elegir", "opciones": opciones,
         "texto": f"{ctx} ¿Con cuál de las `opciones` entiendes a la primera qué pasó y qué sigue?"},
    ]
    preguntas += [
        {"id": f"{clave}_forzado_{tono}", "grupos": ["negocio"], "tipo": "escala",
         "texto": f"{ctx} El texto dice: {texto} ¿Qué tan forzado o falso te suena?"}
        for tono, texto in opciones.items()
    ]

estudio = {"nombre": "avisos_tono", "app": APP, "preguntas": preguntas}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-avisos-tono-2026-12-29.json"))
