#!/usr/bin/env python3
"""Jev, 15 dic 2026: tres dudas de Parco en la página del lugar.

1. El aviso que pone la app sola, «Se acabó por hoy»: ¿sirve? ¿igual a los del negocio o de otro color?
2. La ruta: ¿dentro de la app o abrir Mapas?
3. Las sucursales: hoy un renglón propio «Otras 12 sucursales»; Parco lo siente invasivo.

Un criterio por pregunta y el costo de cada opción.
Uso: source ~/.zshrc && cd docs/research && python3 jev_avisos_ruta_sucursales_2026-12-15.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from jev_panel import correr, reporte  # noqa: E402

APP = ("Una app mexicana de celular para saber qué hay hoy en fondas, taquerías y cafeterías cercanas. La página de cada lugar trae "
       "su menú del día, reseñas, horario, un mapita y la dirección. Arriba del menú pueden salir avisos en una caja de color naranja "
       "suave: los que escribe el negocio («Pastel de zanahoria, 20 % de descuento», «Hoy cerramos temprano, 4 pm»).")

AVISO = {
    "igual": "La app pone sola una caja igual a la de los avisos del negocio (naranja suave, mismo ícono de reloj): «Se acabó por hoy. Mañana abre 10 am. Síguelo y te avisamos cuando publique». El menú se ve atenuado. Ocupa unos tres renglones.",
    "gris": "La app pone sola una caja gris, distinta a la naranja de los avisos del negocio: «Se acabó por hoy. Mañana abre 10 am. Síguelo y te avisamos cuando publique». El menú se ve atenuado. Ocupa unos tres renglones.",
    "renglon": "Sin caja: un renglón chico en gris justo arriba del menú, «Se acabó por hoy · mañana abre 10 am». El menú se ve atenuado. Ocupa un renglón.",
    "nada": "No sale ningún aviso: solo el menú atenuado y los platillos tachados.",
}

RUTA = {
    "dibujada": "En el mapa de la app se dibuja la ruta por las calles con los minutos a pie y en auto; si quieres que te guíe vuelta por vuelta, un botón abre Mapas o Google Maps.",
    "opciones": "En el mapa de la app se dibujan dos o tres rutas para escoger, cada una con sus minutos; si quieres que te guíe vuelta por vuelta, un botón abre Mapas o Google Maps. Ocupa más espacio abajo del mapa.",
    "guia": "La app te guía ahí mismo vuelta por vuelta, sin salirte, con la pantalla prendida mientras caminas o manejas.",
    "afuera": "La app solo dice a cuántos minutos está; un botón abre Mapas o Google Maps con la ruta.",
}

SUCURSALES = {
    "renglon": "Un renglón propio en la página, debajo de la dirección: «Otras 12 sucursales · la más cercana a 800 m». Al tocarlo se abre el mapa grande para escoger. Ocupa un renglón entero con su ícono y su flecha.",
    "mapita": "En el mapita de la página se ven las sucursales cercanas como puntos; al tocar el mapita se abre en grande y escoges ahí. Sin renglón extra.",
    "texto": "Al final de la dirección, en el mismo renglón, un texto chico «+12 sucursales» que abre el mapa grande. No agrega renglones.",
    "nada": "En la página solo sale la sucursal más cercana; las demás se ven en el mapa principal de la app.",
}

estudio = {
    "nombre": "avisos-ruta-sucursales",
    "app": APP,
    "preguntas": [
        {"id": "aviso_sirve", "grupos": ["comensal"], "tipo": "escala",
         "texto": "Son las 6 de la tarde, abres la página de una pastelería y ya no hay nada de lo de hoy. ¿Qué tanto te sirve que arriba del menú diga «Se acabó por hoy. Mañana abre 10 am. Síguelo y te avisamos cuando publique»?"},
        {"id": "aviso_entender", "grupos": ["comensal"], "tipo": "elegir", "opciones": AVISO,
         "texto": "Ya no hay nada de lo de hoy en ese lugar. ¿Con cuál de las `opciones` entiendes más rápido que hoy ya no hay?"},
        {"id": "aviso_distinguir", "grupos": ["comensal"], "tipo": "elegir", "opciones": AVISO,
         "texto": "¿Con cuál de las `opciones` distingues mejor lo que escribió el negocio de lo que dice la app?"},
        {"id": "aviso_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": AVISO,
         "texto": "Es la página de tu negocio y ya se acabó lo de hoy. ¿Cuál de las `opciones` te conviene más?"},
        {"id": "ruta_usar", "grupos": ["comensal"], "tipo": "elegir", "opciones": RUTA,
         "texto": "Decidiste ir a una fonda que no conoces. ¿Cuál de las `opciones` usarías de verdad para llegar?"},
        {"id": "ruta_decidir", "grupos": ["comensal"], "tipo": "elegir", "opciones": RUTA,
         "texto": "Todavía no decides si ir. ¿Con cuál de las `opciones` decides más rápido si te queda cerca?"},
        {"id": "suc_encontrar", "grupos": ["comensal"], "tipo": "elegir", "opciones": SUCURSALES,
         "texto": "Abriste la página de una cafetería que tiene 13 sucursales. ¿Con cuál de las `opciones` encuentras más rápido la que te queda más cerca?"},
        {"id": "suc_ordenada", "grupos": ["comensal"], "tipo": "elegir", "opciones": SUCURSALES,
         "texto": "¿Con cuál de las `opciones` la página del lugar se ve más ordenada y menos cargada?"},
        {"id": "suc_negocio", "grupos": ["negocio"], "tipo": "elegir", "opciones": SUCURSALES,
         "texto": "Tu negocio tiene varias sucursales. ¿Cuál de las `opciones` te conviene más en la página?"},
    ],
}

if __name__ == "__main__":
    reporte(correr(estudio), str(Path(__file__).parent / "jev-avisos-ruta-sucursales-2026-12-15.json"))
