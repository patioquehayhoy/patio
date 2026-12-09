# Cuánto se escribe en un aviso (6 dic 2026)

Parco: «como que nos estábamos inventando todo un discurso cuando es solo un renglón y
entonces si es así pues no darle falsa libertad de escribir». Hoy: «Aviso» con texto libre
(«Escribir»; en el código, `fresh`) hasta 60 letras y «Aviso especial» (promoción, Pro) hasta
140. La notificación lleva el nombre del negocio de título y el texto debajo.

Lado difícil hoy: el negocio que publica su menú diario (la fonda).

## 1. Qué se ve en la notificación

| Lo que se dijo | Qué es cierto | Fuente |
|---|---|---|
| iPhone: título en un renglón | **Sí.** La hora («ahora») va en ese renglón y lo puede acortar. Apple no publica el número. | [Braze, iOS](https://www.braze.com/docs/user_guide/channels/push/platform_specific_resources/ios/rich_notifications); [HIG, Notifications](https://developer.apple.com/design/human-interface-guidelines/notifications) («títulos breves») |
| iPhone: unos 4 renglones, luego «…» | **Sí, con la pantalla bloqueada** y en el Centro de notificaciones (≈160–180 letras). **Se corrige:** mientras se usa el iPhone, la que baja arriba muestra **2 renglones** (≈80). Números de proveedores; Apple no los publica. | [Braze, iOS](https://www.braze.com/docs/user_guide/channels/push/platform_specific_resources/ios/rich_notifications) y [tabla de largos](https://www.braze.com/docs/user_guide/channels/push/create_a_push_message/message_and_image_formats); [Batch](https://doc.batch.com/guides-and-best-practices/message/push-notifications/page-4) |
| iPhone: al abrirla se lee todo | **Matiz:** mantenerla presionada la expande; tocarla abre la app. En Patio abre la ficha, con el aviso completo (promoción 24 h; aviso del día, hasta medianoche; el que se escribe, 3 h). | [Manual del iPhone](https://support.apple.com/guide/iphone/view-and-respond-to-notifications-iph6534c01bc/ios); `patio_highlights` (migración 20261203120000) |
| Android: cerrada, un renglón de texto | **Sí:** «por omisión, el texto se corta para caber en un renglón». El título, también en uno, junto a la hora. Google no publica cuántas letras: ≈49–50 según proveedores. | [Android Developers](https://developer.android.com/develop/ui/compose/notifications); plantillas AOSP ([título](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/res/layout/notification_template_material_base.xml), [texto](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/res/layout/notification_template_text.xml): `singleLine`); Braze; Batch |
| Android: expandida, más | **Sí:** se jala hacia abajo. Patio la arma con `BigTextStyle`, así que se lee todo (≈600 letras). | [Android Developers](https://developer.android.com/develop/ui/views/notifications/expanded); expo-notifications 0.32.17, `ExpoNotificationBuilder.kt` l. 109; FCM, [`CommonNotificationBuilder`](https://github.com/firebase/firebase-android-sdk/blob/main/firebase-messaging/src/main/java/com/google/firebase/messaging/CommonNotificationBuilder.java) |
| El nombre puede ser largo (49 letras) | **Se corrige:** en Patio el nombre tiene **máximo 30** (la app y la base lo exigen); el caso límite es «Mariscos y Cocteles Dev Cinco» (29). Con pantalla chica o letra grande se puede cortar al final; lo corta el sistema. | `lib/fondita-name.ts`; migración 20261102140000 |
| (para pesar) | En México, **76 % Android y 24 % iPhone** (uso web en celular, nov 2026). | [StatCounter](https://gs.statcounter.com/os-market-share/mobile/mexico) |

Braze recomienda 30–40 letras por renglón. Apple pide textos breves y dice que no se recorten:
el sistema lo hace cuando hace falta (HIG, Notifications).

## 2. Jev

`docs/research/jev_avisos_largo_2026-12-06.py` → `jev-avisos-largo-2026-12-06.json`. 24
negocios (fondas, cocinas económicas y comida en casa pesan 3) y 42 comensales: los 36 de siempre y 6 que ya
siguen lugares (uno con letra grande). Cada opción dice lo que cuesta; un criterio por
pregunta; dos vueltas con el orden al azar.

**Sesgo, repetido:** en la primera vuelta, frases de valor en las opciones («Cabe una sola
cosa», «todo el detalle», «lo demás se pierde») empujaban. Se repitieron todas las elecciones
sin ellas. Cambiaron de ganador «aviso más fácil de escribir» (un renglón 50 → 39 %, cuatro
31 → 42 %) y «promoción, no perderte nada» (cuatro renglones 46 → 35 %, empate); bajaron sin
cambiar de ganador «no equivocarte» (98 → 82 %) y «entender rápido» (60 → 49 %). Abajo, la
repetición y, entre paréntesis, la primera vuelta.

Negocios (un renglón · dos · cuatro; en la promoción, un renglón · cuatro · dos partes):

| Pregunta | Fondas y cocinas (7) | 24 negocios |
|---|---|---|
| Aviso: más fácil de escribir | 44 (54) · 20 · 36 (27) | 39 (50) · 19 · 42 (31) |
| Aviso: vendría más gente | 33 · 25 · 42 | 31 · 26 · 44 |
| Promoción: más fácil de escribir | 62 · 26 · 12 | 60 · 28 · 12 |
| Promoción: vendría más gente | 31 · 38 · 30 | 30 · 39 · 31 |
| Límite: no equivocarte (tope · sin cortar) | 17 · 83 (2 · 98) | 18 · 82 (2 · 98) |
| Límite: terminar rápido (tope · sin cortar) | 80 · 20 | 79 · 21 |
| Un renglón de 40 alcanza (0–4) | 1.9 | 1.9 |
| Molesta escribir 4 y que se vea 1 (0–4) | 2.5 | 2.4 |

Por tipo: para escribir el aviso, comida en casa y restaurantes preferirían cuatro renglones
(54 y 46 %); las taquerías, la promoción en un renglón (69 %).

Comensales (un renglón · dos · cuatro; en la promoción, un renglón · cuatro · dos partes):

| Pregunta | Todos (42) | Ya siguen lugares (6) | Señores y jubilados (7) | Jóvenes y expertos (9) |
|---|---|---|---|---|
| Aviso: entender rápido | 49 (60) · 17 · 34 | 57 · 11 · 32 | 60 (72) · 15 · 25 | 44 · 19 · 37 |
| Aviso: no perderte nada | 41 · 9 · 50 (56) | 52 · 11 · 37 | 55 · 8 · 37 | 31 · 8 · 61 |
| Promoción: no perderte nada | 35 (21) · 35 (46) · 30 | 42 · 27 · 31 | 47 · 24 · 29 | 25 · 45 · 30 |
| Promoción: confías más en el lugar | 25 · 29 · 46 (48) | 34 · 23 · 43 | 42 · 22 · 36 | 16 · 37 · 47 |
| La lees sin abrirla (0–4) | 1.8 | 1.9 | 1.5 | 1.9 |
| Abres una cortada (0–4) | 2.4 | 2.2 | 1.7 | 2.7 |

Lo que dice: quien recibe entiende más rápido un renglón, y más los mayores, que son quienes
menos abren una cortada. Para no perderse nada, la mitad quiere más texto aunque se corte
(los jóvenes, 61 %); quienes ya siguen lugares y los mayores, el renglón (52–55 %).
El negocio está partido para escribir, cree que más texto trae más gente y le molestaría
escribir cuatro renglones y que se vea uno: esa es la falsa libertad. En la promoción, el
comensal confía más con dos partes. Jev orienta, no decide.

## 3. CDF

- **Jeff Bezos, trabajar hacia atrás.** Empezar por el cliente y retroceder hasta lo mínimo
  que hay que construir; primero el comunicado ([Werner Vogels, 2006](https://www.allthingsdistributed.com/2006/11/working_backwards.html)).
  Aquí el cliente es quien recibe y lo que ven 3 de cada 4 es un renglón: el límite y la vista
  previa salen de esa tira. Hoy se empezó por una caja de 140 y el sistema decide qué se ve.
- **Jeff Bezos, puertas de dos sentidos.** Lo reversible se decide rápido, entre pocos
  ([carta a accionistas 2015](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm)).
  El largo es una constante y una revisión del servidor: se decide hoy y se corrige con
  avisos reales.
- **Elon Musk, cinco pasos.** «Hacer los requisitos menos tontos», «intentar con fuerza borrar
  la pieza» y, si no se regresa al menos 10 % de lo borrado, no se borró suficiente
  ([Everyday Astronaut, 2021](https://everydayastronaut.com/starbase-tour-and-interview-with-elon-musk/)).
  El 140 es el mismo número de la descripción de platillo (`lib/text-limits.ts`); la pantalla
  de quien recibe muestra un renglón. Se borra de la notificación lo que casi nadie ve y se regresa donde sí se lee: los
  detalles de la promoción, en la ficha.
- **Andrej Karpathy, hacerse uno con los datos.** Antes de modelar, revisar muchos ejemplos,
  su distribución y los raros ([Recipe, 2019](http://karpathy.github.io/2019/04/25/recipe/)).
  El 40 sale de proveedores y de un panel sintético: con avisos reales se mira cuántos llegan
  a 38–40 y cuántos intentan pasarse, y se ajusta.
- **Steve Jobs, enfocarse es decir que no** ([WWDC 1997, charla de cierre](https://allaboutstevejobs.com/videos/misc/wwdc_1997_closing_chat)).
  Un renglón obliga a escoger lo que trae gente hoy («Recién salió la sopa de fideo»); lo demás
  ya está en el menú del día.

## 4. Recomendación (consenso)

1. **Aviso («Escribir»): un renglón, 40 letras** (hoy 60). Llega completo en cualquier
   celular con letra normal; quien recibe lo entiende más rápido. Patio ya había dicho
   «cuerpo = el hecho en una línea» (7 nov) y el texto libre del 6 dic se hizo como «una línea
   de hasta 60» (`lib/operation-notice.ts`), pero 60 no cabe en un renglón de Android. Costo: al negocio 40 le alcanza a medias; el detalle vive en el menú del día, que
   la notificación abre. Las opciones hechas ya caben («Hoy abrimos a las 12:30 pm.», 27).
2. **Promoción: dos partes.** «Tu aviso», un renglón de 40, obligatorio: lo único que va en
   la notificación y en el resumen. «Detalles · opcional», hasta 140, con la imagen, en la
   ficha 24 horas. El comensal confía más así (46–48 %). Costo: dos textos es lo más difícil
   de escribir (12 %); por eso los detalles son opcionales. Lo más simple, si Parco lo
   prefiere: solo el renglón y la imagen (lo más fácil, 60–64 %; la de menos confianza, 19–25 %).
3. **La tira mientras se escribe («Así les llega»)** dibuja lo que llega a la mayoría: el
   nombre en un renglón con «ahora» y el texto en uno, con «…» si no cabe, como el sistema.
   Nunca el texto completo en la tira. Abajo, «Así se ve en tu ficha». Es una excepción a
   «nunca cortar» y se anota en `docs/design/CONTENT_STRESS_CASES.md` §4.
4. **El límite se avisa sin cortar en silencio.** La caja acepta todo lo que se escribe o se
   pega; el contador que ya existe pasa al color de error («46/40»), lo que sobra se marca, la
   tira lo muestra cortado y el botón apagado dice «Quita 6 letras» (como hoy dice «Escribe tu
   aviso»). El servidor rechaza lo que pase, nunca recorta. VoiceOver: «6 letras de más».
   Jev: sin cortar gana para no equivocarse (82–98 %); el tope solo en rapidez (79–80 %), y
   con 40 casi nunca hay que borrar. El campo de texto de Material tiene ese mismo estado de
   contador «desbordado», en color de error ([TextInputLayout](https://developer.android.com/reference/com/google/android/material/textfield/TextInputLayout)).

Qué reabre: el «hasta 60» del aviso (6 dic) y el 140 de la promoción (Pro, 2 nov). Se quedan
la promoción como post con imagen (2–3 dic) y «el hecho en una línea» (7 nov).

## 5. Qué cambiaría en Patio (no se tocó código)

1. `lib/operation-notice.ts` y `supabase/functions/_shared/operation-notice.ts`: `FRESH_MAX`
   40; `freshNoticeText` deja de recortar (hoy `slice`): pasado el límite, 422 con el mensaje.
   `scripts/tests/operation-notice.test.cjs` hoy prueba que 80 se recorta a 60.
2. `components/notice-compose.tsx`: `NoticeField` sin `cut()` (hoy corta lo que se escribe o
   se pega); contador en error al pasarse. `NoticeBar`: nombre y texto con
   `numberOfLines={1}`; hoy dibuja todo y parte el nombre en dos renglones.
3. `app/avisar.tsx`: «Quita N letras» en el botón apagado; el ejemplo cabe en 40.
4. Promoción: `app/aviso-especial.tsx` (`MAX` 140 → 40 y detalles 140), migración con la
   columna de detalles (misma revisión de lenguaje), `send-special-notice`,
   `components/notice-card.tsx` y `lib/business-pro.ts`. La notificación y el resumen
   (`_shared/follower-digest.ts`) llevan solo el renglón.
5. Docs: `CONTENT_STRESS_CASES.md` (fila «Aviso (Pro)», hoy 140) y
   `NOTIFICATION_ARCHITECTURE.md` («una línea» = 40).
6. Medir: el largo en el evento `notice_sent`; a las 2–4 semanas, en `special_notices`,
   cuántos llegan a 38–40 y cuántos intentaron pasarse.

Casos de largo (letra normal y grande, claro y oscuro):

| | Corto | Típico | Largo | Límite |
|---|---|---|---|---|
| Aviso (40) | Ya hay pozole (13) | Recién salió la sopa de fideo (29) | Hoy hay chiles en nogada hasta las 5 pm (39) | 41: «Quita 1 letra» |
| Nombre (30) | Lupita | Fonda Poblana | Cocina Económica Doña Mary | Mariscos y Cocteles Dev Cinco (29) |

Con letra grande, 40 letras pueden ocupar dos renglones y Android corta el final: lo
importante va primero.
