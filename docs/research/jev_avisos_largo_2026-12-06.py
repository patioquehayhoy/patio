#!/usr/bin/env python3
"""Jev, 6 dic 2026: ¿cuánto se deja escribir en un aviso que llega como notificación?

Parco: «como que nos estábamos inventando todo un discurso cuando es solo un renglón y entonces
si es así pues no darle falsa libertad de escribir». Hoy: «Aviso» de operación con texto libre
hasta 60 letras (`lib/operation-notice.ts`, FRESH_MAX) y «Aviso especial» (promoción, Pro) hasta
140 (`app/aviso-especial.tsx`). La notificación lleva el nombre del negocio de título y el texto
de cuerpo.

Hechos que se le dan al panel (fuentes en docs/AVISOS_LARGO_2026-12-06.md): en Android la
notificación cerrada muestra un renglón de texto (Android Developers); en iPhone, 4 renglones con
la pantalla bloqueada y 2 mientras se usa (Braze, iOS rich notifications; Apple no publica el
número); Android es 3 de cada 4 celulares en México (StatCounter, nov 2026). Cada opción dice lo
que cuesta. Un criterio por pregunta; cada elección dos vueltas con el orden al azar.

Panel: 24 negocios y 42 comensales (los 36 de siempre y 6 que ya siguen lugares y leen sus
notificaciones, subgrupo «sigue_lugares», peso 1, uno con la letra grande).

Uso: source ~/.zshrc && cd docs/research && python3 jev_avisos_largo_2026-12-06.py
     python3 jev_avisos_largo_2026-12-06.py --repeticion   (preguntas repetidas por sesgo)
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import PANEL, correr, reporte  # noqa: E402

SALIDA = Path(__file__).parent / "jev-avisos-largo-2026-12-06.json"

EXTRA = [
    ("r01", "sigue_lugares", 1, "una oficinista de 29 años de la Narvarte con un celular Android que sigue 15 lugares de comida y lee sus notificaciones en la pantalla bloqueada, entre juntas, casi sin abrirlas"),
    ("r02", "sigue_lugares", 1, "un señor de 64 años de Iztacalco con un celular Android que tiene la letra en tamaño grande porque no ve bien de cerca; sigue la fonda de su calle"),
    ("r03", "sigue_lugares", 1, "un estudiante de 20 años de Iztapalapa con un Android sencillo de pantalla chica que sigue 5 fondas cerca de su escuela"),
    ("r04", "sigue_lugares", 1, "una contadora de 37 años con iPhone que sigue 8 lugares cerca de su oficina en la Del Valle y lee las notificaciones sin abrirlas"),
    ("r05", "sigue_lugares", 1, "un vigilante de 50 años de la GAM con un Android que usa el celular para WhatsApp y Facebook y sigue la fonda de su colonia"),
    ("r06", "sigue_lugares", 1, "una mamá de 35 años de Coyoacán con iPhone que sigue 20 lugares y quita las notificaciones deslizándolas sin abrirlas"),
]
for pid, sub, peso, desc in EXTRA:
    PANEL[pid] = {"id": pid, "grupo": "comensal", "subgrupo": sub, "peso": peso, "descripcion": desc}

COMO_LLEGA = ("Cuánto se lee sin abrirla depende del celular: en Android (3 de cada 4 celulares en México) se ve un renglón; "
              "en iPhone, unos 4 renglones con la pantalla bloqueada y unos 2 mientras se usa. Lo que no cabe se corta con «…».")
APP = {
    "comensal": ("Una app mexicana de celular para saber qué hay hoy de comer en fondas, taquerías y cocinas económicas cercanas. "
                 "Puedes seguir lugares; cuando un lugar que sigues manda un aviso, te llega como notificación: arriba, en negritas y "
                 f"en un renglón, el nombre del lugar; debajo, lo que escribió el lugar. {COMO_LLEGA} Al tocarla se abre la página "
                 "del lugar, con el aviso completo."),
    "negocio": ("Una app mexicana de celular donde tu negocio publica su menú del día y la gente de la zona lo ve en un mapa. "
                "Quienes siguen tu negocio reciben tus avisos como notificación: arriba, en negritas y en un renglón, el nombre de tu "
                f"negocio; debajo, lo que tú escribes. {COMO_LLEGA} Al tocarla se abre la página de tu negocio, con tu aviso completo."),
}

# «Aviso» de operación con texto libre: lo que acaba de salir, lo que se acabó, lo de hoy.
AVISO_NEGOCIO = {
    "un_renglon": ("Escribes un renglón, hasta 40 letras: «Recién salió la sopa de fideo». Cabe una sola cosa. Llega completo en "
                   "cualquier celular, sin abrirlo. Lo que no quepa en 40 letras no se puede mandar."),
    "dos_renglones": ("Escribes hasta dos renglones, 60 letras: «Recién salió la sopa de fideo y ya hay agua de jamaica». Cabe un poco "
                      "más. En iPhone llega completo, sin abrirlo; en Android se ve el primer renglón y lo demás queda en «…» hasta "
                      "que lo abren."),
    "cuatro_renglones": ("Escribes hasta cuatro renglones, 140 letras: «Recién salió la sopa de fideo, ya hay agua de jamaica y chiles "
                         "rellenos de queso; vengan antes de las 2 porque se acaban». Cabe todo el detalle. En iPhone con la pantalla "
                         "bloqueada llega completo; en Android, y en iPhone mientras lo usan, se ve el primer renglón o dos y lo demás "
                         "queda en «…» hasta que lo abren."),
}
AVISO_COMENSAL = {
    "un_renglon": ("Los avisos son de un renglón, hasta 40 letras: «Recién salió la sopa de fideo». Dicen una sola cosa. Te llegan "
                   "completos en cualquier celular, sin abrirlos."),
    "dos_renglones": ("Los avisos pueden ser de hasta dos renglones, 60 letras: «Recién salió la sopa de fideo y ya hay agua de "
                      "jamaica». Dicen un poco más. En iPhone te llegan completos; en Android ves el primer renglón y lo demás en «…» "
                      "hasta que lo abres."),
    "cuatro_renglones": ("Los avisos pueden ser de hasta cuatro renglones, 140 letras: «Recién salió la sopa de fideo, ya hay agua de "
                         "jamaica y chiles rellenos de queso; vengan antes de las 2 porque se acaban». Dicen todo el detalle. En iPhone "
                         "con la pantalla bloqueada te llegan completos; en Android, y en iPhone mientras lo usas, ves el primer "
                         "renglón o dos y lo demás en «…» hasta que lo abres."),
}

# Promoción (aviso especial, Pro): llega a quien activó Promociones y se ve 24 horas en la página.
PROMO_NEGOCIO = {
    "un_renglon": ("Tu promoción es un renglón, hasta 40 letras, con tu imagen si quieres: «2×1 en aguas frescas de 2 a 4». Llega "
                   "completa en cualquier celular, sin abrirla, y así se ve en tu página 24 horas. Los detalles no caben."),
    "cuatro_renglones": ("Tu promoción es de hasta cuatro renglones, 140 letras, con tu imagen si quieres: «2×1 en aguas frescas de 2 a "
                         "4; de jamaica, horchata o limón con chía, solo para comer aquí y enseñando la app al pagar». En iPhone con "
                         "la pantalla bloqueada llega completa; en Android, y en iPhone mientras lo usan, se ve el primer renglón o "
                         "dos y lo demás queda en «…» hasta que la abren. En tu página se ve completa 24 horas."),
    "dos_partes": ("Tu promoción tiene dos partes: un renglón de hasta 40 letras que llega completo en cualquier celular, «2×1 en "
                   "aguas frescas de 2 a 4», y un texto más largo con tu imagen si quieres, «De jamaica, horchata o limón con chía; "
                   "solo para comer aquí y enseñando la app al pagar», que se ve al abrirla, en tu página, 24 horas. Escribes dos "
                   "textos en vez de uno."),
}
PROMO_COMENSAL = {
    "un_renglon": ("Las promociones son de un renglón, hasta 40 letras: «2×1 en aguas frescas de 2 a 4». Te llegan completas en "
                   "cualquier celular, sin abrirlas. Los detalles no vienen."),
    "cuatro_renglones": ("Las promociones pueden ser de hasta cuatro renglones, 140 letras: «2×1 en aguas frescas de 2 a 4; de jamaica, "
                         "horchata o limón con chía, solo para comer aquí y enseñando la app al pagar». En iPhone con la pantalla "
                         "bloqueada te llegan completas; en Android, y en iPhone mientras lo usas, ves el primer renglón o dos y lo "
                         "demás en «…» hasta que la abres."),
    "dos_partes": ("Las promociones tienen dos partes: un renglón que te llega completo en cualquier celular, «2×1 en aguas frescas "
                   "de 2 a 4», y los detalles con una foto, «De jamaica, horchata o limón con chía; solo para comer aquí y enseñando "
                   "la app al pagar», que ves al abrirla, en la página del lugar."),
}

# Cómo avisa el límite la caja donde se escribe.
LIMITE = {
    "tope": ("Al llegar al límite, la caja ya no acepta letras y el contador se pone en naranja; no tienes que borrar nada. Si "
             "pegas un texto más largo, solo entra lo que cabe y lo demás se pierde."),
    "sobra": ("Puedes seguir escribiendo después del límite; lo que ya no cabe se marca en la caja y el botón dice «Quita 12 "
              "letras» hasta que cabe. Tú borras lo que sobra; no se pierde nada sin que lo veas."),
}

estudio = {
    "nombre": "avisos-largo",
    "app": APP,
    "preguntas": [
        # Negocios (lado difícil: la fonda que publica a diario).
        {"id": "aviso_escribir", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO_NEGOCIO,
         "texto": ("Son la 1 de la tarde, acaba de salir algo de tu cocina y quieres avisar a quienes te siguen. ¿Con cuál de las "
                   "`opciones` te es más fácil escribir tu aviso?")},
        {"id": "aviso_vengan", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO_NEGOCIO,
         "texto": "Quieres que quienes te siguen vengan por lo que acaba de salir. ¿Con cuál de las `opciones` crees que vendría más gente?"},
        {"id": "promo_escribir", "grupos": ["negocio"], "tipo": "elegir", "opciones": PROMO_NEGOCIO,
         "texto": "Vas a mandar una promoción a quienes te siguen. ¿Con cuál de las `opciones` te es más fácil escribirla?"},
        {"id": "promo_vengan", "grupos": ["negocio"], "tipo": "elegir", "opciones": PROMO_NEGOCIO,
         "texto": "Quieres llenar tu lugar en la hora floja con una promoción. ¿Con cuál de las `opciones` crees que vendría más gente?"},
        {"id": "limite_error", "grupos": ["negocio"], "tipo": "elegir", "opciones": LIMITE,
         "texto": ("Escribes tu aviso con prisa y te pasas de lo que cabe. ¿Con cuál de las `opciones` es menos probable que mandes "
                   "algo distinto de lo que querías decir?")},
        {"id": "limite_rapido", "grupos": ["negocio"], "tipo": "elegir", "opciones": LIMITE,
         "texto": "Escribes tu aviso con prisa y te pasas de lo que cabe. ¿Con cuál de las `opciones` terminas más rápido?"},
        {"id": "alcanza_renglon", "grupos": ["negocio"], "tipo": "escala",
         "texto": ("Piensa en los avisos que mandarías a quienes te siguen: que acaba de salir algo, que se acabó algo, que hoy hay "
                   "algo especial. ¿Qué tanto te alcanza un renglón de 40 letras para decirlo?")},
        {"id": "molesta_corte", "grupos": ["negocio"], "tipo": "escala",
         "texto": ("La app te dejó escribir un aviso de cuatro renglones. Después ves que en Android solo se vio el primer renglón y "
                   "lo demás quedó en «…». ¿Qué tanto te molestaría?")},
        # Comensales (quien recibe).
        {"id": "aviso_entender", "grupos": ["comensal"], "tipo": "elegir", "opciones": AVISO_COMENSAL,
         "texto": "Te llega un aviso de un lugar que sigues. ¿Con cuál de las `opciones` entiendes más rápido lo que te quiere decir?"},
        {"id": "aviso_nada", "grupos": ["comensal"], "tipo": "elegir", "opciones": AVISO_COMENSAL,
         "texto": ("Te llega un aviso de un lugar que sigues. ¿Con cuál de las `opciones` es menos probable que te pierdas algo de lo "
                   "que el lugar quiso decir?")},
        {"id": "promo_nada", "grupos": ["comensal"], "tipo": "elegir", "opciones": PROMO_COMENSAL,
         "texto": ("Un lugar que sigues manda una promoción. ¿Con cuál de las `opciones` es menos probable que te pierdas algo "
                   "importante de la promoción?")},
        {"id": "promo_confianza", "grupos": ["comensal"], "tipo": "elegir", "opciones": PROMO_COMENSAL,
         "texto": "Un lugar que sigues manda una promoción. ¿Con cuál de las `opciones` confías más en el lugar?"},
        {"id": "lees_sin_abrir", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Cuando te llega una notificación de una app de comida, ¿qué tanto la lees ahí mismo, sin abrirla?"},
        {"id": "abrir_cortado", "grupos": ["comensal"], "tipo": "escala",
         "texto": ("Te llega un aviso de un lugar que sigues y el texto se corta con «…» a media frase. ¿Qué tanto lo abrirías para "
                   "leer el resto?")},
    ],
}

# ── Repetición por sesgo ─────────────────────────────────────────────────────
# En la primera vuelta, «lo demás se pierde» / «no se pierde nada sin que lo veas» decidían
# `limite_error` (98 %), y «Cabe una sola cosa» / «Cabe todo el detalle» (o «Dicen…») podían
# empujar las preguntas de largo. Se repiten todas las elecciones con las opciones sin esas
# frases de valor: solo lo que se escribe, cómo llega y su costo mecánico.
NEUTRO = {
    "aviso_negocio": {
        "un_renglon": ("Escribes un renglón, hasta 40 letras: «Recién salió la sopa de fideo». Llega completo en cualquier celular, "
                       "sin abrirlo. Si no cabe en 40 letras, no se puede mandar."),
        "dos_renglones": ("Escribes hasta dos renglones, 60 letras: «Recién salió la sopa de fideo y ya hay agua de jamaica». En "
                          "iPhone llega completo, sin abrirlo; en Android se ve el primer renglón y lo demás queda en «…» hasta que "
                          "lo abren."),
        "cuatro_renglones": ("Escribes hasta cuatro renglones, 140 letras: «Recién salió la sopa de fideo, ya hay agua de jamaica y "
                             "chiles rellenos de queso; vengan antes de las 2 porque se acaban». En iPhone con la pantalla bloqueada "
                             "llega completo; en Android, y en iPhone mientras lo usan, se ve el primer renglón o dos y lo demás "
                             "queda en «…» hasta que lo abren."),
    },
    "aviso_comensal": {
        "un_renglon": ("Los avisos son de un renglón, hasta 40 letras: «Recién salió la sopa de fideo». Te llegan completos en "
                       "cualquier celular, sin abrirlos; el lugar no puede escribir más que eso."),
        "dos_renglones": ("Los avisos pueden ser de hasta dos renglones, 60 letras: «Recién salió la sopa de fideo y ya hay agua de "
                          "jamaica». En iPhone te llegan completos; en Android ves el primer renglón y lo demás en «…» hasta que lo "
                          "abres."),
        "cuatro_renglones": AVISO_COMENSAL["cuatro_renglones"].replace(" Dicen todo el detalle.", ""),
    },
    "promo_negocio": {
        "un_renglon": ("Tu promoción es un renglón, hasta 40 letras, con tu imagen si quieres: «2×1 en aguas frescas de 2 a 4». "
                       "Llega completa en cualquier celular, sin abrirla, y así se ve en tu página 24 horas. Si no cabe en 40 "
                       "letras, no se puede mandar."),
        "cuatro_renglones": PROMO_NEGOCIO["cuatro_renglones"],
        "dos_partes": PROMO_NEGOCIO["dos_partes"],
    },
    "promo_comensal": {
        "un_renglon": ("Las promociones son de un renglón, hasta 40 letras: «2×1 en aguas frescas de 2 a 4». Te llegan completas "
                       "en cualquier celular, sin abrirlas; el lugar no puede escribir más que eso."),
        "cuatro_renglones": PROMO_COMENSAL["cuatro_renglones"],
        "dos_partes": PROMO_COMENSAL["dos_partes"],
    },
    "limite": {
        "tope": ("Al llegar al límite, la caja ya no acepta más letras y el contador se pone en naranja. Si pegas un texto más "
                 "largo, entra solo el principio, hasta el límite."),
        "sobra": ("Puedes seguir escribiendo después del límite; lo que pasa del límite se marca en la caja y el botón dice «Quita "
                  "12 letras» hasta que tú borras lo que sobra."),
    },
}
assert "Dicen" not in NEUTRO["aviso_comensal"]["cuatro_renglones"]
_CUAL = {"aviso_escribir": "aviso_negocio", "aviso_vengan": "aviso_negocio", "promo_escribir": "promo_negocio",
         "promo_vengan": "promo_negocio", "limite_error": "limite", "limite_rapido": "limite",
         "aviso_entender": "aviso_comensal", "aviso_nada": "aviso_comensal", "promo_nada": "promo_comensal",
         "promo_confianza": "promo_comensal"}
estudio_neutro = {
    "nombre": "avisos-largo-neutro",
    "app": APP,
    "preguntas": [{**q, "opciones": NEUTRO[_CUAL[q["id"]]]} for q in estudio["preguntas"] if q["tipo"] == "elegir"],
}

if __name__ == "__main__":
    if "--repeticion" in sys.argv:
        datos = json.loads(SALIDA.read_text(encoding="utf-8"))
        repeticion = correr(estudio_neutro)
        datos["repeticion"] = {**repeticion, "resumen": reporte(repeticion)}
        SALIDA.write_text(json.dumps(datos, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"\nRepetición agregada a {SALIDA}")
    else:
        reporte(correr(estudio), str(SALIDA))
