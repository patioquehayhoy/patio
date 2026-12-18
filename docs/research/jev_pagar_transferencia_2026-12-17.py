#!/usr/bin/env python3
"""Jev, 17 dic 2026: pagar por transferencia en el puesto (copiar la cuenta, avisar que pagaste, confirmar que llegó).
Uso: source ~/.zshrc && cd docs/research && python3 jev_pagar_transferencia_2026-12-17.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = {
    "negocio": ("Una app mexicana de celular donde los negocios de comida publican su menú del día y la gente "
                "cercana lo ve. Muchos clientes te pagan por transferencia al terminar de comer."),
    "comensal": ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y puestos cercanos. "
                 "A veces pagas por transferencia al terminar de comer."),
}

ESCENA = ("En un puesto de tacos de guisado, varios terminan a la vez y quieren pagar por transferencia. "
          "Hoy la señora pasa un papelito con el número de cuenta de mano en mano, los números se leen mal, "
          "y ella revisa su banco para cada pago mientras cobra al siguiente.")

AVISO = {
    "sin_aviso": "La app solo muestra la cuenta para copiarla de un toque. Nadie avisa nada: el negocio revisa su banco como siempre.",
    "aviso_por_confirmar": ("La app muestra la cuenta para copiarla y el cliente toca «Ya transferí» con cuánto pagó. "
                            "Al negocio le llega «Juan · $85 · por confirmar» y lo marca como «Llegó» cuando lo ve en su banco."),
    "confirma_banxico": ("La app muestra la cuenta para copiarla; el cliente pega la clave de rastreo que le da su banco y la "
                         "app la revisa con Banxico. Al negocio le llega «Juan · $85 · Llegó ✓» solo si Banxico lo confirma (puede tardar unos minutos)."),
}

LETRERO = {
    "qr": "Un letrero con código QR en el mostrador: cada quien lo escanea con su cámara y ve la cuenta con «Copiar». No necesita tener la app.",
    "ficha": "Sin letrero: el cliente busca el lugar en la app y en su ficha toca «Pagar con transferencia».",
    "papel": "Como hoy: un papel con el número de cuenta escrito.",
}

estudio = {
    "nombre": "pagar-transferencia",
    "app": APP,
    "preguntas": [
        {"id": "usaria_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO,
         "texto": ESCENA + " ¿Cuál de las `opciones` usarías en tu negocio?"},
        {"id": "confia_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO,
         "texto": ESCENA + " ¿Con cuál de las `opciones` confiarías en que sí te pagaron sin revisar tu banco?"},
        {"id": "haria_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": AVISO,
         "texto": ESCENA + " Tú eres quien paga. ¿Cuál de las `opciones` sí harías cada vez?"},
        {"id": "letrero_n", "grupos": ["negocio"], "tipo": "elegir", "opciones": LETRERO,
         "texto": ESCENA + " ¿Cuál de las `opciones` pondrías en tu puesto?"},
        {"id": "letrero_c", "grupos": ["comensal"], "tipo": "elegir", "opciones": LETRERO,
         "texto": ESCENA + " ¿Con cuál de las `opciones` pagas más rápido?"},
        {"id": "clave_c", "grupos": ["comensal"], "tipo": "escala",
         "texto": "¿Qué tan dispuesto estarías a copiar la clave de rastreo de tu banco y pegarla en otra app para que el negocio vea que sí pagaste?"},
        {"id": "datos_n", "grupos": ["negocio"], "tipo": "escala",
         "texto": "¿Qué tan a gusto pondrías tu CLABE y el nombre del titular en una app para que tus clientes la copien?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-pagar-transferencia-2026-12-17.json"))
