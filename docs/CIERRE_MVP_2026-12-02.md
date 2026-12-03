# Cierre del MVP (2 dic 2026)

Parco: «cerrar ya la aplicación… homogéneo, cerrado, concreto, funcional, sin bugs ni
hilos sueltos… hacer las pruebas con gente real… sin tener que estar iterando». Este
documento congela qué sale, qué no se reabre y qué falta para salir.

Lado difícil hoy: **el negocio que publica su menú diario.** La prueba con gente real
empieza por los primeros diez negocios de la microzona (GOAL.md).

## 1. Lo que sale en el MVP (congelado)

**Comensal**: Mapa (buscar platillo o lugar; resultado con el platillo primero; Abierto,
Filtros, Listas) · Patios (lo que sigues) · Perfil (fotos, reseñas, listas, seguidores,
campana y engrane) · Ficha (menú de hoy y carta, fotos de platillos, sostener para ver la
foto, reseñas con comentarios, seguir con campana, compartir, «Qué tan lleno» con «Ahora»,
horario, mapita, cómo llegar) · Reseñar con hasta 5 fotos.

**Negocio**: Hoy (menú de hoy o publicarlo, vistas, seguidores, me gusta, reseñas) ·
Menús (colección; seleccionar, eliminar, reusar) · Mi Patio (su ficha; campana = Actividad,
engrane = Ajustes; Editar perfil) · «+» Crear (foto del menú y lectura, Fotos, a mano,
partir del último, avisos) · Editor (todo arriba: ‹ · ··· · Programar · Publicar) ·
Equipo, Plan, Notificaciones, Apariencia, Ayuda, Manifiesto.

**Avisos**: menú de hoy (quién se lo pierde), resumen de la mañana, campana por lugar
(Todas / Personalizadas / Ninguna), comentarios y seguidores.

## 2. Decisiones cerradas (no se reabren antes de salir)

| Tema | Queda así | Fuente |
|---|---|---|
| Barra del negocio | Hoy · Menús · Mi Patio + «+» aparte | Jev 24 negocios, Apple, Parco |
| Nombre de la primera pestaña | «Hoy» | Jev 45–60 % en 4 criterios |
| Qué tan lleno: «Ahora» | «¿Hay lugar ahorita?» estando ahí | Jev 53 % confía (la fuente más creída) |
| Qué tan lleno: gráfica | Solo visitas reales (geocercas); vuelve después de salir | Jev: abrir la app cerca 0 % |
| Botón del negocio «Hay mesa / Está lleno» | Fuera | Comensales le creen 1.8/4; Google no deja al negocio editarlo |
| Recuadro de 44 | Esquina 11 | Apple: concéntrico es lo que envuelve |
| Póster | B, con medidas del sistema | Parco |
| Aviso de publicar | «Tus N seguidores todavía no ven el menú de hoy» | Jev 52 % contra 25 % |

## 3. Para salir (bloquea)

1. **QA de Parco, una sola pasada** (guion abajo). Lo que salga se corrige en un solo
   lote, sin rediseños.
2. **Licencia de Monument Black y Neue Montreal** (≈ USD 240) antes del build de tienda.
3. **Aviso de privacidad**: agregar las respuestas anónimas de «¿Hay lugar ahorita?»
   (identificador que cambia cada día, sin nombre ni ubicación) y el **registro de uso**
   (`app_events`, 2 dic): qué se busca, abre, sigue, gusta y publica, con un identificador
   de la instalación, la zona redondeada (~5 km) y la cuenta si hay sesión; para mejorar
   Patio y dar a cada negocio lo que buscan cerca. A terceros, solo cifras agregadas.
4. **Build** (EAS) con lo de hoy: quita la ubicación «Siempre» y trae el texto nuevo del
   permiso. **App Store**: «Resubmit» con la cuenta de revisión y sus notas (Consolas §6–7).
5. **Google Play**: la prueba cerrada pide 12 personas durante 14 días antes de producción.
   Es la misma prueba con gente real: arrancarla en cuanto esté el build.

No bloquea: `quehayhoy.mx` (enlace y QR del póster), mapa de flujos en FigJam.

## 4. Después de salir (en orden)

1. **Gráfica de «Qué tan lleno» con geocercas** (el sistema del CDF ya está en
   `lib/visits.ts` y en el servidor): permiso pedido en contexto, con beneficio propio
   («¿Te avisamos al salir para que digas qué te pareció?»; Jev 27 % acepta) y la
   declaración de ubicación en segundo plano de Google Play.
2. **Buscar personas** en el buscador (Instagram: nombre o @usuario junto a lugares).
3. **«Los mejores elotes de la Pensil»** cuando haya reseñas ([plan](BUSQUEDA_LOS_MEJORES_2026-12-01.md)).
4. Sucursales (fase 2), flyers Pro, «De quienes sigues», portadas por giro, artistas.

## 5. Guion de QA (una pasada, iPhone, claro y oscuro)

**Negocio** (entrada → «Fondero» de desarrollo, o tu cuenta)
1. Abre en **Hoy**: sin menú, «Publicar el menú» → Crear.
2. **«+»** → Foto del menú → Leer → Editor → Publicar → vuelve a Menús con «Publicado».
3. **Hoy** ya dice «Lo que ven hoy»; tocarlo abre el editor; cambiar algo → Actualizar.
4. **Menús**: el de hoy en su grupo; deslizar (Ficha, Imagen, Eliminar); «···» Seleccionar.
5. **Imagen del menú** (póster B) → compartir.
6. **Mi Patio**: campana → Actividad (responder una reseña) → «‹»; engrane → Ajustes →
   Equipo y Plan → «‹»; «Editar perfil».
7. **Editor**: «···» (Vista previa, Seleccionar); Se acabó al deslizar; Programar.

**Comensal** (entrada → «Foodie»)
8. **Mapa**: buscar «pozole» → fila con el platillo → sostener (foto si tiene) → tocar →
   ficha abierta en el platillo.
9. **Ficha**: sostener un platillo con foto; tocarlo (fotos en su lugar); seguir (campana);
   reseña con foto; comentario (12 abajo).
10. **Perfil** (Valeria): campana → solicitudes y comentarios; seguidores y siguiendo →
    otro perfil → sus listas → seguir.
11. **Patios** y **Listas**; letra grande en una pantalla de cada rol.
