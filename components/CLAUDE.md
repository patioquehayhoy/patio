## El perfil y sus reseñas, como Instagram (Parco, 2026-12-03)

«Lo único que te pido es que nos inspiremos de Instagram: el perfil, la colocación de la foto
y la jerarquía de la info.» Perfil (`app/foodie/[id].tsx`), el mismo para el tuyo y el de los
demás:
- Arriba, su usuario (si tiene). Su foto de 80 a la izquierda («que no quede tosca») y, a su
  lado, su nombre (17) y sus números (17 y 15). Debajo, su descripción y un solo botón a lo
  ancho (Seguir / Seguir también / Siguiendo / Editar perfil).
- Seguidores y seguidos (`app/foodie/seguidores.tsx`, 6 dic 2026), copia de Instagram: el
  nombre arriba, «128 seguidores» y «64 seguidos» como pestañas con rayita (`IconTabs` sin
  ícono), el buscador y las filas sin caja (`Group plain`: foto en 16, texto en 72). Cada fila
  lleva `FollowButton`, del mismo ancho en todas (lo de «Seguir también»). Los lugares van
  aparte, con su colonia. Sin deslizar ni «Eliminar» seguidor en la lista.
- Quitar a alguien de tus seguidores, bloquear y reportar van en el «···» de su perfil,
  como Instagram (6 dic 2026): «Eliminar seguidor» (solo si te sigue), «Bloquear» y
  «Reportar», cada uno con su confirmación y su nombre completo. A nadie se le avisa.
  Bloquear deja de seguir a los dos y quita lo pendiente (trigger `end_follows_on_block`,
  migración 20261206120000) y funciona de los dos lados, como Instagram (7 dic,
  20261207100000): quien fue bloqueado tampoco ve el contenido del perfil, las reseñas, las
  listas ni los comentarios de quien lo bloqueó. El negocio siempre ve las reseñas de su
  negocio y sus comentarios, para responder o reportar. Quitar a un seguidor es
  `removeFollower` (`lib/profile-privacy.ts`).
- Sus tres números con el mismo aire entre ellos y el último a la orilla del botón
  (`space-between`); con columnas iguales quedaban 35 y 13 entre ellos.
- Pestañas con ícono y rayita (`IconTabs` en `components/choice.tsx`): Reseñas (estrella), Fotos
  (la cuadrícula de 3 de Instagram, `'cuadricula'`, dibujada con el trazo de Ionicons porque
  Ionicons no la trae; `apps` es de nueve puntos y parecía un teclado) y Listas.
- **Reseñas primero** (Parco y Jev, 22 dic 2026; `docs/design/perfil-pestanas-2026-12-22.png`,
  `docs/research/jev_perfil_pestanas_2026-12-22.py`, 36 comensales y 24 negocios): cada foto sale
  de una reseña y la foto es opcional, así que una reseña sin foto no sale en Fotos y, al salir,
  un perfil con tres reseñas y una foto abría en un solo cuadro. Quien abre un perfil quiere ver
  primero sus reseñas: 80 % desde una reseña, 73 % el de un amigo, 50 % el propio y 83 % de los
  negocios (Fotos 18, 14, 32 y 16 %; Listas 2, 14, 18 y 1 %). Instagram abre en la cuadrícula
  porque ahí toda publicación lleva foto. Abre en la primera que tiene algo y, sin nada, en
  Reseñas; mientras carga, la forma enseña una reseña (`ProfileShape`).
- **Sus listas son las que puso en su perfil** («Agregar al perfil» / «Quitar del perfil», como
  Spotify, en el «···» de la lista y en el de Listas del mapa; `setCollectionOnProfile`): la lista
  queda pública para quien puede ver su perfil (perfil privado y bloqueos, `resolve_list`).
  Quitarla no la hace privada: su enlace sigue abriendo; «Hacer privada» la saca también del
  perfil y lo dice. Antes ningún perfil real tenía listas: nacían privadas y compartir las dejaba
  «con enlace». Jev: armar una lista es tan probable como reseñar (2.2 de 4) y más que subir una
  foto (1.9); es lo que tendrán muchos que no reseñan.
- «Guardar lista» (12 dic; `docs/LISTAS_VIRALES_2026-12-06.md` §3.5): la acción en acento de la
  lista de alguien; guardada, «Guardada» en gris. Sigue siendo de su autor y cambia con él.
  Vive en «Guardadas» (`components/saved-lists-group.tsx`, `lib/saved-lists.ts`). El autor ve
  cuántas personas, nunca quiénes. Una lista «con enlace» solo se abre con su código.
- Una lista de alguien (`app/coleccion-publica/[id].tsx`) no repite nada: «Seguir» solo si no
  la seguías al abrir (como el autor de un post en Instagram), sin «Lugares 3» encima (la fila
  del perfil ya lo dijo) y su foto en el mismo gris que en su perfil.
- Reseñas: las mismas publicaciones que se abren desde una foto.
- Fotos: cuadrícula de 3 de orilla a orilla, 2 entre cuadros, verticales de 3:4, sin esquinas.
- Listas: como índice de revista (16 dic); en tu perfil vacío, «Las listas que agregues a tu
  perfil se ven aquí.»

Cada reseña es un post (`components/review-post.tsx`), sin caja: arriba quién y, debajo, el
lugar (tocarlo abre la ficha arriba, la ficha nunca abre con foto grande); las fotos de orilla
a orilla en 4:5 con el platillo y su flecha (abre la ficha en ese platillo) y «2/3»; me
gusta · comentar · compartir; las estrellas; lo que escribió en dos renglones y «más»; «Ver
los 2 comentarios» (abre el panel de comentarios) y la fecha. Dos toques: me gusta
(`components/like-burst.tsx`). Lo propio no se da «me gusta». Los números salen de
`lib/use-review-posts.ts` (los de ejemplo, de `lib/demo-review-social.ts`, los mismos de la
ficha; la respuesta del negocio cuenta como comentario).

**Transición zoom** (Apple; Fotos e Instagram): tocar un cuadro abre
`app/foodie/publicaciones.tsx` encima del perfil (ruta transparente) y la foto crece desde su
cuadro; al cerrar (flecha, atrás de Android o desde la orilla izquierda en iOS) regresa al
cuadro de la reseña y la foto donde te quedaste, y la cuadrícula se desplaza si hace falta.
El registro vive en `lib/zoom-transition.ts` (cada pantalla con cuadros es una fuente) y el
vuelo en `components/zoom-flight.tsx`: Apple no publica los números de su zoom, así que va
con su resorte por defecto documentado (`smooth` de SwiftUI: 0.5 s, sin rebote; `ZOOM_SPRING`)
y, con Reducir movimiento, un desvanecido de 200 ms. Va donde una foto se abre en
grande; las filas (Guardados, Explorar), pestañas y Ajustes entran como en iOS, y la ficha
sigue subiendo desde abajo (ver «Personas a la derecha, lugares desde abajo»). Lo cuida `scripts/tests/profile-posts.test.cjs`.

**Parecidos cerca al final de la ficha** (`components/similar-places.tsx`; Parco, 3 dic):
los mismos lugares de después de reseñar (`similarPlaces`, `lib/recommendations.ts`), con
`todayFirst`: de los más parecidos, primero los que publicaron menú hoy. Hasta 3, en las
filas de lugar de siempre (`PlaceRow` en un `Group`), nunca un carrusel nuevo. El negocio no
los ve en su propia ficha. Sin parecidos, no se dibuja. Sin historias para el lanzamiento
(2 nov) y sin zoom en Guardados ni Explorar (abren de filas). Lo cuida
`scripts/tests/recommendations.test.cjs`.

## El sello de verificado, el círculo de vidrio y los íconos centrados (6 y 7 dic 2026)

- **Sello** (`components/verified-mark.tsx`, `VerifiedMark`): uno solo en toda la app. Va
  adentro del texto del nombre, pegado a la última palabra con un espacio duro (nunca baja
  solo a otro renglón), mide 0.72 de la letra del nombre (mínimo 10) y va en acento; sobre
  foto, en blanco. Lo usan el nombre del lugar en filas (`PlaceName`), la tarjeta del mapa,
  el título de la ficha y el autor de un comentario (Parco: el nombre ocupaba todo el ancho y
  empujaba el sello a la orilla). VoiceOver no lo lee aparte: el nombre dice «…, negocio
  verificado». Lo cuida `scripts/tests/interface-system.test.cjs`.
- **Círculo de vidrio** (`components/glass-icon.tsx`, `GlassIcon`): el de la ficha («‹»,
  compartir, campana, engrane). Compartir una lista, la tuya o la de alguien, usa el mismo
  botón en el mismo lugar (Parco: «que el botón de compartir dentro de una lista esté igual
  que en el de ficha»).
- **Íconos centrados por su dibujo** (`lib/icon-optics.ts`, 7 dic; Parco: «el de palomitas… en
  su recuadrito están desalineados»): React Native centra la caja de la letra y algunos dibujos
  van corridos dentro de ella (los giros de PatioGiros, hasta 3 pt a la izquierda, porque la
  fuente trae lsb 0; la olla, 1 pt abajo). Toda pieza que dibuja un ícono lo pasa por
  `iconCentering(nombre, tamaño)`, que lo mueve en píxeles enteros sin mover nada alrededor. La
  tabla se genera de las fuentes (`node scripts/design/icon-optics.mjs`; un ícono nuevo la pide)
  y `interface-system.test.cjs` falla si un ícono queda a medio punto o más de su centro.

## Me gusta en el menú y en Actividad (Parco y Jev, 22 dic 2026)

El 21 dic se quitaron los números («$95 118 ♥» se leía como otro precio y los precios se corrían) y
se puso «Lo que más gusta». Parco pidió verlo con todos los casos y que Jev decidiera
(`docs/design/likes-menu-c-casos-2026-12-22.png`, `docs/research/jev_likes_menu_3_2026-12-22.py`,
36 comensales y 24 negocios). Queda la opción C:
- **El número debajo del corazón**, como TikTok (`components/dish-like.tsx`): 79 % lo prefiere a no
  ver números (negocios 82 %). El corazón va en el renglón del nombre y la cuenta en el de la
  descripción (12/16, a 2), así el precio es el único número de su renglón. Sin «me gusta», sin
  número. Cuenta corta de la app (`lib/compact-count.ts`): 7 · 412 · 1.3k · 12.5k · 1.2M.
- **Siempre debajo** (63 %), también en un platillo sin descripción, aunque crezca un renglón: ese
  aire molesta poco (1.7 de 4). Nunca junto al precio.
- **Una columna para todo el menú** (`DishLikeMeasure`): mide la cuenta más ancha; con menos de mil
  por platillo mide 21, lo de siempre, y los precios no se mueven. El corazón de las fotos de un
  platillo cae en la misma (`DishGallery heartWidth`).
- Con tu «me gusta», corazón y número en naranja (57 %), como en las publicaciones.
- **Tu ficha** (77 % de los negocios): el número con el corazón lleno en gris que no se toca, como
  en tu aviso. Sin ningún «me gusta», sin columna: los precios van a la orilla.
- Se quitó «Lo que más gusta»: el número ya lo dice. **«Recomendado»** va bajo la descripción, en
  gris con su estrella de 12 (Parco: la leyenda naranja arriba del nombre «es horrible»; un solo
  naranja por pantalla). VoiceOver lo dice con el nombre.
- **Actividad**, como Instagram: «Sofía R. y 16 más le dieron me gusta a Enchiladas verdes Hoy»
  (antes «like a tu»), la hora al final en gris y pegada a la última palabra, y la foto del platillo
  a la derecha (87 %; sin foto, sin miniatura; `lib/liked-dish.ts` la busca por su identidad en tus
  menús). Tocarlo, si hoy está en tu ficha, la abre en ese platillo iluminado (`/mi-patio?platillo=`,
  56 %); si no está o lo quitaste, abre el panel «Me gusta» (`app/me-gusta.tsx`, pantalla completa
  como Comentarios; se borró la hoja de vidrio): el platillo arriba y quién le dio «me gusta» en qué
  menú. El aviso se queda aunque lo quites (Jev empató 48–52): el platillo vuelve otro día.
- **Tu promoción en Actividad** (22 dic 2026, `docs/design/actividad-promocion-sintetizado-2026-12-22.png`):
  «Ximena R., Paola H. y 184 más le dieron me gusta a tu promoción Hoy», con su imagen a la derecha,
  iluminado hasta que lo tocas (cada «me gusta» nuevo lo vuelve a iluminar), y la campana se prende.
  Tocarlo abre tu ficha en la promoción mientras dura (24 horas, si ningún aviso más nuevo la tapa;
  `/mi-patio?aviso=`); después, el panel «Me gusta» con quién (`/me-gusta?aviso=`). RPC
  `notice_like_events` (migración 20261222120000), solo para quien opera el negocio. El corazón de tu
  ficha se queda gris: el naranja quiere decir «le diste me gusta» (HIG, Color).
- **Las caras sin «+N»** (`LikeAvatarStack`): hasta tres; dos van en la otra diagonal para que el
  corazón no tape la segunda. «+184» no cabe en un círculo de 25 ni a 11, lo mínimo de Apple: cuántos
  lo dice la frase con la cuenta corta, «y 184 más», «y 1.2k más», «y 12.5k más» (`formatLikeAuthors`,
  que cuenta también a quien no tiene nombre público; VoiceOver dice el número completo). Igual en
  los platillos.
Lo cuidan `scripts/tests/dish-likes-menu.test.cjs` y `scripts/tests/notice-likes.test.cjs`.

## La gráfica «A qué hora te abren», como Apple (Parco, 22 dic 2026, opción A)

Auditada con la HIG («Charts» y «Charting data», leídas de developer.apple.com) y elegida en
`docs/design/grafica-hoy-opciones-2026-12-22.png` (casos en `…-casos-2026-12-22.png`). Pieza
`components/hour-chart.tsx`; reglas en `lib/hour-chart.ts`:
- **Titular** con lo importante (Apple: «Summarize the main message»), como las frases de «Lo de
  hoy» (opción B de `docs/design/grafica-hoy-titular-opciones-2026-12-22.png`, casos en
  `…-titular-casos-2026-12-22.png`): frase en regular con el dato en seminegrita y, debajo, el
  detalle en gris (Apple: «the data itself to be most prominent… without competing with the
  data»). Antes de la hora pico, «Los martes, tu hora pico es de **13:00 a 14:00**» · «Un martes
  normal, 58 personas»; ya pasada, «Hoy tu hora pico fue de…» con cuántos y un día igual. Una hora
  («13:00 a 14:00») y una cuenta («53 personas») nunca se parten. «Cuándo hay más interés» no se
  dibuja si dice lo mismo (`headlineRepeatsPeak`).
- Barras de hoy en tinta (24 como máximo, esquinas de 4 arriba) y la hora actual en acento. Un día
  igual es una línea continua de 2 con orilla de 5 del color de la caja, nunca rayitas sueltas; su
  gris va opaco (`opaque`) para que las uniones no se aclaren.
- Guías de un filo con su número a la derecha (Apple: «on its trailing side»), en pasos que se leen
  solos (`niceTicks`: 0 · 20 · 40 · 60; nunca media persona); las horas, cada tres. La leyenda
  nombra solo lo dibujado: Hoy, Ahora y un día igual (nunca solo el color).
- **Con pocas personas, sin números** (Parco, 22 dic 2026, opción B de
  `docs/design/grafica-eje-pocas-personas-2026-12-22.png`; él proponía un eje desde 10): con menos de
  10 personas en la hora más alta (`chartScale`, `FEW_PEOPLE`) no hay números ni guías, solo la línea
  de base, la gráfica usa todo el ancho y lo más alto llega arriba (Apple, Charts: el tope de Pasos
  en Salud). Un «0 · 1 · 2» hacía sentir que nadie te ve y un eje hasta 10 dejaba las barras bajitas;
  cuántas son lo dicen el titular y el dedo. Desde 10, las guías de siempre.
- **Colores** (medidos con el validador de gráficas, claro y oscuro): tinta, lo de hoy; el gris opaco
  de un día igual, lo de costumbre; el acento, ahora. Los tres pasan 3:1 contra la tarjeta y se
  distinguen con daltonismo. Lo mismo en «Qué tan lleno».
- **El dedo, como Bolsa:** deslizar de lado, o mantener 0.5 s y mover, cambia el titular a esa hora,
  con el golpecito de selección (HIG, Playing haptics): «De 10:00 a 11:00 te abrieron **22
  personas**», «De 12:00 a 13:00 van **53 personas**» (debajo, «36 en toda la hora») o «De 14:00 a
  15:00 suelen abrirte **47 personas**» («todavía no son las 14:00»); con uno, «te abrió **1
  persona**»; con cero, «no te abrió **nadie**». Un día igual es un promedio: lo que no es cero
  cuenta al menos una persona. Sin un día igual, el dedo llega hasta ahora.
- **Nada se mueve ni se oscurece** (Parco, 22 dic: «la información y los paneles se desplazan…
  esto se ve mal»): todos los casos del titular van encimados (sin tocar y cada hora que alcanza el
  dedo) y se ve uno, así mide lo que el más alto y la gráfica, la leyenda y «Cuándo hay más
  interés» se quedan quietas. Las barras no bajan de tono: la raya y el punto marcan la hora (Apple
  documenta el indicador de Bolsa, no oscurecer lo demás; el 35 % volvía café el naranja). La lista
  no se desplaza mientras el dedo está en la gráfica. Sin acercar con dos dedos: son diez horas. Se
  puede tocar, nunca hace falta (Apple).
- VoiceOver: un solo elemento ajustable con el tipo de gráfica, sus ejes y su tope; deslizar arriba
  o abajo dice cada hora. Los números de los ejes crecen con la letra hasta 1.5.
- El número grande compara contra un día igual **a esta hora** (`usualSoFar`): contra el día
  completo, cada mañana decía «menos». El ejemplo de desarrollo sigue el reloj.
- Sin SVG: cajas y tramos girados, sin build nuevo. Lo cuida `scripts/tests/hour-chart.test.cjs`.

**«Qué tan lleno» es la misma pieza** (`BusyChart` en `components/hour-chart.tsx`; Parco, 22 dic 2026,
`docs/design/que-tan-lleno-homologar-2026-12-22.png`): el titular encimado, el ancho de barra, la
línea de base, las horas cada tres (sin la primera ni la última), el dedo con su golpecito y
VoiceOver por hora salen de las mismas funciones que Hoy. Lo suyo: sin números (relativo, como
Google), 72 de alto, sin leyenda, y el dedo llega a todas las horas. Titular (`busyHeadline`, las
palabras de siempre en dos renglones): «Con lugar antes de las **13:00**» · «Se llena de 13:00 a
15:00»; «Se llena de **13:00 a 15:00**» si se llena desde que abre; «Suele estar lleno hasta las
**15:00**»; «Ya pasó lo más lleno» · «Suele ser de…»; en vivo, «En vivo:» en acento. Con el dedo
(`busyReadout`): «De 14:00 a 15:00 suele estar **lleno**» desde 3/4 de la hora más llena (la vara de
«se llena»), si no «suele haber **lugar**». Las barras de costumbre van en el gris de un día igual de
Hoy: el gris de las cajas (`fill`) quedaba a 1.15:1 de la tarjeta en claro y 1.33:1 en oscuro y casi
no se veía. Mientras el dedo está en ella, la ficha no se desplaza. Lo cuidan
`scripts/tests/hour-chart.test.cjs` y `scripts/tests/visits.test.cjs`.

## La ficha abre completa (Parco, 22 dic 2026)

«Que simplemente abra en la posición que es.» En sus videos la calificación llegaba después de los
seguidores y bajaba los datos a su renglón, el nombre se veía antes de que la foto creciera con él
(bajaba 12) y la promoción llegaba después, empujando el menú:
- El controlador (`usePatioDetailController`) pide todo junto y la ficha lo espera, hasta medio
  segundo después de llegar ella: el lugar al día (en desarrollo, con su menú publicado), seguidores,
  calificación, distancia, menú, promoción y recomendado, «me gusta» por platillo y la estrella de
  Pro. Lo que ya se sabía de ese lugar (seguidores, reseñas) sale de una vez; al volver, se pone al
  día en su lugar.
- Mientras llega y mientras se mide el encabezado con la forma que va a tener (la identidad se
  vuelve a montar con cada forma, así su alto es el de lo que se ve), el nombre con el tamaño que
  cabe, la columna de «me gusta» y el renglón de datos, la misma espera de «Cargar»: nada en medio
  si tarda menos de medio segundo y, si no, la forma de la ficha (`FichaShape`), que no se apaga al
  pasar de llegar a acomodarse (`since`). Luego se ve todo de una vez. Si algo no se midiera, al
  segundo se ve igual.
Lo cuida `scripts/tests/interface-system.test.cjs`.

## QA de Parco del 22 dic 2026: vidrio, buscador, ruedas y Ajustes

- **El contorno va encima del vidrio** («los botones vienen cortados»). Yoga mete a los hijos
  absolutos (el `BlurView`, el tinte) adentro del borde: con `overflow: 'hidden'` y el borde en la
  misma vista, el vidrio empezaba 1 pt adentro y en círculos y cápsulas se veían cortes planos con
  la foto atrás. Ahora el contorno es una vista al final y encima: `Edge` en lo que flota (`round`
  en círculos, `borderCurve: 'circular'`) y `Contour` en buscador, filtros y campos. Así van
  `GlassIcon`, `CompactButton` y `Button` de vidrio, «Siguiendo», «Editar perfil», «Volver a…» y
  el aviso de seguir de la ficha, el buscador, los filtros, el correo del negocio y la tarjeta de
  la bienvenida. `floatingEdge` solo donde la vista no recorta.
- **El buscador del mapa es una sola pieza**: «¿Qué se te antoja?» en reposo es `SearchField` con
  `onOpen`, con el mismo vidrio, contorno, lupa y letra que al escribir; al tocarlo nada se mueve
  (antes era otra cápsula con sombra, orilla al 20 % y el texto en otro lugar). Sin sombra, como
  los filtros. El botón de la derecha va a 3 de la orilla por los cuatro lados (`INSET`): cuadrado.
- **Una sola rueda**, la del sistema (`components/busy`), y nunca sola en una pantalla que va a
  llenarse: ver «Cargar». Se borraron `AgentSpinner` (letras que cambiaban) y `FoodieLoading` (un
  arco naranja).
- **Ajustes abre completo**, como la ficha: «Tu cuenta», «Perfil privado», «Invita» y el Plan
  llegaban cada uno por su lado y bajaban lo demás. `lib/settings-state.ts` pide todo junto y la
  pantalla lo espera hasta medio segundo, con el título y, si tarda, su forma; se recuerda, se pide antes
  desde tu perfil y Mi Patio, y se pide otra vez al entrar o salir de una cuenta. `InviteSettings`
  y `AccountSettings` ya no piden nada: reciben `state`.
Lo cuida `scripts/tests/interface-system.test.cjs`.

## Volver a una pestaña abre como la dejaste (Parco, 23 dic 2026)

- **El Mapa sale con sus puntos** («¿es cuestión de que carguen bien o es porque es lenta la
  app?»): las pestañas se vuelven a montar al cambiar (`router.replace`) y el Mapa empezaba sin
  ningún lugar y los pedía dos veces. Ahora los que ya se sabían salen de una vez y se ponen al día
  en su lugar, como piden Android («Build an offline-first app»: «Present users with local data
  immediately instead of waiting for the first network call to complete or fail») y Apple (HIG,
  Loading: «Show something as soon as possible»); web.dev lo llama stale-while-revalidate.
  `fetchPublicFonditas` (`lib/patios.ts`) recuerda la última respuesta (`knownPublicPlaces`),
  comparte una sola petición entre quienes piden a la vez y, si la respuesta es igual, deja los
  mismos lugares: los pines no se vuelven a dibujar. El Mapa parte de ellos, de los que sigues
  (`peekFavoritePatioIds`) y de sus filtros (`peekSavedMapCategories`), y pide una sola vez por
  visita; si la petición falla, se quedan los que había.
- **Mi Patio sale como la dejaste**: tu ficha se recuerda (`rememberedFichas` en
  `usePatioDetailController`) y se pone al día en su lugar, solo si en este teléfono no cambió
  ningún menú desde que se leyó (`lib/menu-changes.ts`: lo marcan publicar, actualizar, «Se
  acabó», programar, borrar, la carta y «Siguen igual»). La ficha de otro negocio sigue esperando
  su menú: pudo publicar desde otro teléfono.
- **Sin botón de «IA» en el buscador**, tampoco en desarrollo (Parco: «quítalo hasta que sí
  metamos un agente que conteste, pregunte y puedas conversar con él»). El motor de la búsqueda
  con IA se queda apagado en el controlador; el agente es para después del lanzamiento.
Lo cuidan `scripts/tests/patio-menu-availability.test.cjs`, `explore-sheet.test.cjs` e
`interface-system.test.cjs`.

## QA de Parco del 22 dic 2026, noche: brincos del mapa, engrane y fotitos

- **Filtros y Listas bajan con lo que enseñaban** (`LibrarySheet`): al cerrar, quien la abre ya
  cambió su estado y el panel pasaba a Listas (otro título, contenido y alto) uno o dos cuadros
  mientras bajaba. Ahora, al cerrarse, dibuja lo último que enseñó (`shown`); siguen vivos
  `visible`, `onClose`, `onClosed`, `dismissDisabled`, `overlay` y el tema. Cada vez que abre
  empieza arriba (`openings`); al cerrarse ya no se remonta ni vuelve arriba.
- **El panel de resultados sigue bajo el teclado** hasta la orilla, como Filtros y Listas: lo que
  sube con el teclado es su relleno de abajo. Terminaba sobre el teclado y sus esquinas redondeadas
  dejaban ver el mapa. El panel medio sube y baja con el teclado en su mismo tiempo (250 ms); con
  un resorte propio se aplastaba a una fila y luego crecía.
- **Una búsqueda abre completa** («Cargar»): la búsqueda que se pidió espera desde su primer
  cuadro (`searchUnanswered`), así nunca dice «Sin resultados» ni encuadra lo de antes. Si el
  panel no estaba arriba, espera la respuesta hasta medio segundo y sube una vez, ya en su altura;
  si tarda, sube con la forma de tres filas. La barra de abajo no se asoma mientras tanto. Si ya
  estaba arriba, se queda con lo de antes medio segundo y luego enseña la forma; tocar el buscador
  o buscar otra vez ya no lo vuelve a subir desde abajo. Lo que no encontró nada se queda alto
  hasta que la nueva conteste.
- **Las fotitos de una lista** encimadas van en el gris de siempre, opaco (`opaque` de
  `lib/colors.ts`, el mismo de la línea de un día igual): una se veía a través de la otra.
- **Guardar la lista de alguien dice a dónde fue** («no se sabe qué hace… ¿se guarda en…?»):
  «Guardada en tus listas», con el aviso de cuando sigues un lugar, que ahora es pieza
  (`components/toast.tsx`: ícono, frase, a lo mucho una acción y la ✕; VoiceOver lo dice). Se va al
  cerrarlo o al desplazarte, nunca por tiempo; quitarla no dice nada.
- **Tocar «reseñas» en un perfil baja a sus reseñas**, como «publicaciones» en Instagram; seguidores
  y seguidos siguen abriendo su lista. Nada de eso en un perfil privado que no sigues.
- **Lo que abre con «‹» entra desde la derecha** (`PUSHED` en `app/_layout.tsx`: Ajustes,
  Actividad y lo que se abre desde ellos): el push del sistema. Con el desvanecido de las
  pestañas, al tocar el engrane se veían las dos pantallas a la vez. Las pestañas siguen con su
  desvanecido; personas y listas, con `PushScreen`; comentarios y reseñas suben desde abajo.
Lo cuidan `scripts/tests/library-controls.test.cjs`, `explore-sheet.test.cjs`,
`push-navigation.test.cjs`, `community-flows.test.cjs`, `profile-posts.test.cjs` e
`interface-system.test.cjs`.

## Cargar: abre completa, su forma si tarda y la rueda donde tocaste (Parco, 22 dic 2026)

Todas las ruedas en `docs/design/ruedas-2026-12-22.png`; la luz aprobada («Brillo · nuevo») en
`docs/design/cargar-brillo-2026-12-22.png`; la página «Cargar» del sistema. Apple (HIG, Loading,
Feedback, Progress indicators y Launching, leídas de developer.apple.com). Sin librería de ruedas:
la del sistema alcanza (Apple deja lo propio para los juegos).
- **Una pantalla abre completa** (`Loading`, `components/loading.tsx`): si lo que falta llega en menos
  de medio segundo (`Motion.wait`; número de Patio, Apple no da uno) no se ve nada en medio; si
  tarda, aparece en 200 ms la forma de lo que viene y lo que llega la reemplaza de una vez. `shape`
  es obligatorio: ninguna pantalla se queda con una rueda sola. VoiceOver dice qué se carga y
  «ocupado»; nada dice «Cargando…» escrito.
- **La forma** (`components/placeholder.tsx`): renglones (3/4 de su letra, al centro de su
  interlineado), recuadros, círculos y fotos en el gris de siempre (`theme.fill`) y con las medidas
  de lo que va a llegar: `ListShape` (filas en cajas, con etiqueta o sin caja, con párrafo o
  buscador), `FormShape`, `ProfileShape`, `PostShape`, `CommentsShape`, `FichaShape` y `HoyShape`.
  Una luz angosta (246, inclinada 20°) la cruza en 1.1 s y descansa 0.4 s, en el hilo nativo; con
  Reducir movimiento no se dibuja. Es lo único de Patio que se repite solo.
- **Hoy, Actividad y la ficha abren completas.** Hoy espera tus menús, el día y si hoy cierras (antes
  el número salía en 0 y brincaba, y la tarjeta del menú llegaba después). Actividad junta reseñas y
  «me gusta» (antes decía «Todavía nada por aquí» y luego llegaba todo por partes). La ficha comparte
  su espera al llegar y al acomodarse.
- **La rueda va donde tocaste** (`components/busy.tsx`, la única `ActivityIndicator`): `BusySwap` en
  el lugar de un texto o un ícono y de su tamaño (Quitar, Desbloquear, «···», tu ubicación, enviar
  el código), `Row busy`, `IconTile busy`, `Button busyColor` (Google) y `MoreButton` para «Ver más»
  y «Ver anteriores», con la rueda en el acento de su palabra. Todas dicen «ocupado» (antes no:
  Quitar y «···» del equipo, Ver más, Ver anteriores, tu foto y Google).
- **Una foto que sube** (`PhotoBusy`): la que elegiste, con un velo al 32 % y la rueda blanca; igual en
  tu perfil, tu lugar y un platillo.
- **Sola, solo si no hay qué dibujar**: la lectura del menú (con su aviso si tarda y «Cancelar»), la
  cámara al abrir y la entrada por enlace.
- **El arranque** (`lib/launch.ts`): la pantalla de arranque se queda hasta la primera pantalla de
  verdad (el Mapa al estar listo, Hoy al estar completo, las demás al dibujarse) y a los 1.5 s se
  quita sola. El arranque y el puente ya no son negros con rueda; el Mapa ya no se tapa 0.9 s ni
  lleva la rueda de react-native-maps (enseña su retícula, como Apple Maps) y una búsqueda espera a
  los lugares antes de decir «Sin resultados». Lleva la P por decisión de Patio (Apple pide no poner
  logo).
- Jalar para actualizar sigue siendo el del sistema, sin título.
Lo cuida `scripts/tests/interface-system.test.cjs`.

## Llegar a un platillo (Parco, 7 dic 2026, opción A)

Desde buscar un platillo o la flecha del platillo en una reseña, la ficha baja hasta él y lo
deja a un tercio de la pantalla, con su sección arriba (antes quedaba pegado a la barra y había
que buscarlo con los ojos). Va iluminado con `Lit`, el gris de lo elegido, a 8 del texto a los
lados y a 6 arriba y abajo, como la fila a la que te lleva la búsqueda de Ajustes en iOS. Se
apaga en 200 ms con tu primer gesto (tocar o desplazar), nunca por tiempo, y VoiceOver lee ese
platillo. Se descartaron el contorno naranja (un segundo naranja) y el destello que se apaga
solo. Lo cuida `scripts/tests/interface-system.test.cjs`.

## Personas a la derecha, lugares desde abajo (Parco, 3 dic 2026)

«Algo así de simple, que no sea tan invasivo» (con un video de Blunt). Instagram donde hay
personas; Apple Maps donde hay lugares; nada que compita con «¿Qué hay hoy?» (sin feed ni
historias):
- Perfil, seguidores y una lista entran desde la derecha y regresan con «‹», atrás de
  Android o deslizando desde la orilla izquierda (`components/push-screen.tsx`). Antes subían
  como hoja con «‹»: dos señales contrarias y sin deslizar para regresar.
- Sus rutas son transparentes (`app/_layout`) porque la ficha es una hoja encima del mapa y lo
  que se abre desde ella debe quedar arriba (react-native-screens pone un «push» después de un
  modal debajo de él). El deslizamiento lo dibuja `PushScreen` con `ZOOM_SPRING` (Apple no
  publica el de su navegación) y, con Reducir movimiento, 200 ms de desvanecido.
- La orilla (16) y cuándo se suelta (30 % o 0.5) son `EDGE_BACK`, igual en el zoom.
- La ficha sigue subiendo desde abajo encima del mapa y se cierra jalando (como Apple Maps).
Lo cuida `scripts/tests/push-navigation.test.cjs`.

## La letra sin sus archivos (3 dic 2026)

Las fuentes de prueba (Neue Montreal y Monument) no viajan en git ni en los builds desde el
29 oct, así que en un build la letra es la del sistema. `components/app-text` la deja con
los dos cortes de la fuente (seminegrita desde 600, regular lo demás; la marca en negritas,
como el título grande de iOS); antes forzaba «normal» y todo salía en regular: nombres,
números, etiquetas y botones pesaban igual que el texto (Parco: «la jerarquía colapsó»).
En desarrollo, `lib/dev-fonts.ts` pide las de prueba al servidor de Metro antes del primer
texto (nunca se empaquetan). Con las licencias, los archivos entran a `assets/fonts`, se
cargan en `useFonts` y `lib/dev-fonts.ts` se borra. Lo cuidan
`scripts/tests/app-text.test.cjs` y `scripts/tests/push-navigation.test.cjs`.

## Escribir un aviso (still aprobado por Parco, 2026-12-08)

`components/notice-compose.tsx`, igual en «Aviso» (`app/avisar.tsx`) y en «Promoción»
(`app/aviso-especial.tsx`): arriba, fija, la tira como llega la notificación, y ahí mismo se
escribe; en medio, lo que se elige; abajo, fijo sobre el teclado, el botón (`ActionBar`, con su
filo: lo de en medio se corta en él). Nada se corta: lo
que pasa de 40 (detalles, 140) va en `danger` sobre `dangerSoft` y el botón dice «Quita N
letras». Repaso del 12 dic 2026 (Parco):
- **Nada viene elegido.** «Tu aviso» en gris arriba y el botón dice «Elige un aviso»; el
  naranja llega al elegir. «Hoy no abro» desde la notificación sí llega elegido.
- **Cómo queda va arriba y lo que se edita, abajo**: en «Aviso», «Así se ve en tu ficha» va
  fija bajo la tira (`pinned`). En «Promoción» sigue al final: lleva imagen y detalles.
- **Elegir no mueve lo que tocas**: lo de arriba mide igual vacío que lleno; las letras que
  van («40/40») toman el lugar de «ahora».
- **Enviado** (`NoticeSent`): se quita lo que se elegía, queda la confirmación en una fila y un
  solo botón, «Ver en tu ficha», en acento. Nunca un botón apagado con palomita.

## La promoción como un post (Parco, 2026-12-03)

`components/notice-card.tsx`, la misma tarjeta en la ficha, Mi Patio y la vista previa de
«Promoción»: la imagen de la marca de orilla a orilla (1080 × 1080), debajo la fila de
acciones y el texto. Dos toques en la imagen dan «me gusta» (nunca lo quitan) con el corazón
que salta. Solo en promociones (`promo`); la vista previa no dibuja controles.
- **Una sola fila de acciones** (`components/post-actions.tsx`), en el aviso y en cada
  reseña: Me gusta · Comentar · Compartir, en ese orden y a la izquierda (Instagram,
  Facebook, TikTok), íconos de 20 con su cuenta. El negocio ve cuántos «me gusta», sin
  corazón que se toque.
- **Compartir es la flecha curva** (`arrow-redo-outline`, la de YouTube, Facebook y TikTok)
  en toda la app. Parco rechazó la caja con flecha de iOS («es como de archivo»); el avión
  de papel ya significa «Enviar» en el campo de comentario. Lo cuida
  `scripts/tests/notice-comments.test.cjs`.
- **Comentar abre el panel de comentarios** (`components/comments-panel.tsx`; Parco, 3 dic:
  «detesto las cards, me late más como paneles completos», como Facebook): pantalla
  completa (`fullScreenModal`) con «Comentarios» y la ✕ arriba; solo la conversación, con
  sus burbujas (`components/comment-thread.tsx`: `CommentItem`, `CommentList`,
  `CommentReplies`, `CommentComposer`), sin repetir el post, y el campo fijo abajo. Nunca
  una hoja que sube a medias con vidrio encima del post (la probamos y Parco la rechazó).
  `app/aviso/[id].tsx` para el aviso y `app/comentarios/[id].tsx` para una reseña desde un
  perfil. Comenta quien tiene perfil; el negocio responde con su nombre y puede quitar
  comentarios de su aviso. Al negocio le llega «Comentó tu aviso» y la notificación abre el
  panel.
- «Me gusta» sin cuenta se queda en el teléfono, como los platillos (`lib/notice-likes.ts`).
  Con cuenta cuenta en el servidor y, desde el 22 dic 2026, el negocio ve quién en Actividad,
  como en Instagram (ver «Me gusta en el menú y en Actividad»). Compartir manda la imagen con el texto y el
  enlace (`lib/share-notice.ts`; en Android, la imagen sola). Sin «volver a publicar» (sin
  feed, 2 nov); las historias quedan para después del lanzamiento.

## Modo negocio: Hoy · Menús · Mi Patio y «+» aparte (Parco, 2026-12-01)

Decisión y datos: `docs/NAVEGACION_NEGOCIO_2026-12-01.md` (Jev, 24 negocios; Airbnb
anfitrión, Instagram profesional, Apple HIG). Cada cosa en un solo lugar y sin vueltas:
- **Hoy** (`app/hoy.tsx`, primera pestaña; rehecha desde cero el 20 dic 2026, still 7 de
  `docs/design/hoy-negocio-2026-12-20/`, decisión en `docs/HOY_NEGOCIO_2026-12-20.md`): arriba el
  número grande («86 personas · abrieron tu ficha hoy») contra un día igual; tu menú en fotos
  («Se acabó algo») o, sin publicar, lo de la última vez con «Partir del último» y «Hoy no abro»;
  «Hoy cierras» si avisaste; «Para hoy» (contestar reseñas, compartir el menú la primera semana,
  dejar listo lo de mañana con `nextPublishSlot`); «Lo de hoy» con usuarios; «A qué hora te
  abren» (la gráfica de arriba, 22 dic, y «Cuándo hay más interés», gratis en el arranque;
  RPC `business_today`, migración 20261220120000).
- **El «+»** abre el menú anclado (`ActionSheet`): Menú de hoy · Foto del menú · Aviso · Promoción.
- **El menú de hoy parte del último, en el editor** (Parco, 21 dic 2026; Jev: 77 % cambia así un
  precio y un guisado). Una sola puerta, `openLatestMenu` (`/menu-editar?desde=ultimo`,
  `latestMenuSeed`): «Menú de hoy» del «+», «Partir del último» de Hoy y de Crear, tu ficha sin
  menú de hoy y el aviso de publicar. Quitas lo que no hay, corriges un precio o un nombre ahí
  mismo y escribes lo nuevo; si hoy ya publicaste, se cambia en su lugar. «Deja listo lo de
  mañana» abre una copia del de hoy para el siguiente día que abres (`para=manana`, `menuCopy`,
  la hora de `nextPublishSlot`): arriba «Sale solo mañana…» y el botón en acento dice
  «Programar», así nunca se publica encima del de hoy. Sin ningún
  menú, el editor abre vacío; «Publicar mi primer menú» lleva a Crear. Se quitó la lista para
  palomear (`app/menu-hoy.tsx`, `lib/dish-library.ts`; en git, commit ddee9a2): no dejaba
  corregir nada. Lo cuida `scripts/tests/hoy-negocio.test.cjs`.
- **Menús**: solo la colección. El que ven hoy va solo, en el primer grupo («Lo que ven
  hoy», 6 dic 2026), y los demás por periodo; el «···» de organizar es uno para toda la
  lista y va en la etiqueta del primer grupo. Lo de cada menú, en su fila (deslizar o
  mantener presionado), como iOS.
- **Mi Patio**: la ficha como la ve la gente. Arriba: compartir a la izquierda; campana
  (Actividad, con su punto) y engrane (Ajustes) a la derecha, como el perfil del comensal.
  El botón del héroe es «Editar perfil» (`/perfil-editar`).
- **Actividad** (`/resenas`) y **Ajustes** (`/perfil`) se abren encima, con «‹»; ya no son
  pestañas ni llevan la barra. Ajustes solo trae ajustes (Equipo, Plan y los de la cuenta).
- **Crear** no es pestaña (Apple: las pestañas navegan): círculo de vidrio del alto de la
  barra, a 8 a su derecha, con sombra (relieve) y el «+» en acento (Parco: «el + abajo»).
  El par barra + «+» va centrado. El punto de novedades va en la pestaña Mi Patio.

## «Qué tan lleno», 100 % automático (Parco, 2026-12-04)

- Sale solo de visitas reales: geocercas de quien da la ubicación «Siempre» («Tus
  visitas», `lib/visits.ts`). Nadie contesta nada: se quitó «¿Hay lugar ahorita?».
- El permiso se ofrece al publicar la primera reseña, una vez, con su aviso propio
  (`lib/visits-offer.ts`; Google lo exige antes del permiso) y en Notificaciones.
- Sin visitas suficientes la tarjeta no aparece, como Google (Jev y CDF:
  `docs/QUE_TAN_LLENO_2026-12-01.md`). El negocio no la edita.
- `report_crowd`, `place_crowd_now`, `record_nearby` y `set_crowd_status` quedan en el
  servidor sin uso.

## Dónde vende en la ficha y el mapa (Parco, 2026-12-04)

- **Solo a domicilio:** no sale en el mapa, sin mapita y sin distancia (señalaría la casa de
  quien cocina); la ficha dice «Solo a domicilio · colonia». Se encuentra buscando o en
  Patios (`onMapToday`, `Patio.offMap`).
- **Tianguis o sobre ruedas:** el mapita alejado para que quepan todos sus lugares
  (`regionFor`), cada uno como circunferencia de 20 (`ring`); la de hoy en acento con su
  centro. Tocarlo abre las indicaciones a donde está hoy. En el mapa grande, solo los días
  que sale. (Se probó una «constelación» sin mapa y Parco la descartó, 4 dic.)
- **WhatsApp:** a la derecha de la dirección, bajo el mapa, chico y gris (ícono de 14 y la
  palabra), nunca en caja propia. Sin dirección, a la izquierda.
- **Colonia y año (4 dic, `negocios.colonia`, `negocios.abrio_en`):** la colonia la pone
  Patio sola al «Marcar en el mapa» (la del punto, sin calle); es lo único que dice dónde
  está quien vende a domicilio. El año lo escribe el negocio en «Editar mi negocio»
  (opcional, 1900 a este año); es su palabra, como en Google, y no se corrobora.
- **Ritmo de la ficha (4 dic):** 32 del menú a los detalles y de los detalles a «Reseñas»;
  16 entre bloques (reconocimientos, datos, «Qué tan lleno», mapa); 8 del mapa a su
  dirección. La fila de datos mide 48 para tocarse y su texto ya trae 16 arriba y abajo.
- **Reseñas:** las barras de 5 a 1 llevan cuántas tiene cada una (Jev, 4 dic: 97 % decide
  más rápido con el número), con el riel en el gris del sistema. Tu propia reseña cierra
  con los 12 de la caja (no lleva Me gusta · Comentar · Compartir).
- **«Qué tan lleno»:** desde el 22 dic 2026, la pieza de «A qué hora te abren» (ver arriba); el eje,
  cada 3 horas («9:00 · 12:00 · 15:00»), centrado bajo su barra y sin la primera ni la última.
- **Tianguis:** al abrir el horario, bajo cada día va dónde se pone; el día sin lugar dice
  «No sale».
- **Renglón de datos:** horario a la izquierda, pagos al centro, «Abrió en» a la derecha
  (Parco, 4 dic). Lugares fijos: con el horario anclado, lo que falta solo acorta el
  renglón. Los pagos van con palabra, sin íconos y sin el efectivo, que se da por
  hecho (Parco, 17 dic 2026; `lib/payment-summary.ts`): «Tarjeta», «Transferencia», «Tarjeta y
  transferencia» o «Solo efectivo»; nunca «Sin efectivo» (un negocio que no marcó efectivo casi
  siempre lo olvidó). Sin marcas de tarjeta (Jev: 1.9 de 4). Los filtros del mapa tampoco traen
  «Efectivo». El horario va con el reloj de 24 horas (Parco, 18 dic
  2026: sin am/pm, para que todo quepa; `lib/horario.ts`). **Nada se parte** y los anchos son
  fijos (`lib/facts-row.ts`): una copia invisible mide cada dato sin partirse. **La palabra de
  los pagos va en el centro exacto de la ficha y su flecha cuelga a la derecha** (Parco, 23 dic
  2026, `docs/design/pagos-al-centro-2026-12-22.png`: antes se centraba junto con su flecha y
  «Transferencia ⌄» quedaba 8 a la izquierda), a 8 de lo de los lados; si el horario o el año no
  le dejan su centro, se corre lo mínimo (medio punto en un SE con lo más largo). Sin pagos, el
  centro guarda su tercio. Nunca `flex` con mínimos: Yoga le suma a una columna flexible su mínimo y luego su parte,
  así que en el iPhone el horario se comía el renglón y los pagos y el año bajaban de renglón
  (QA de Parco, 18 dic; en web se veía bien). En un iPhone de 390 y en un SE, aun «10:30 – 23:30 ⌄
  · Tarjeta y transferencia ⌄ · Abrió en 2014» cabe en un renglón con la palabra al centro. Si con letra grande
  no caben, cada dato va en su renglón, a la izquierda, como Apple. Lo cuida
  `scripts/tests/facts-row.test.cjs`.
- **Pagar con transferencia** (Parco, 17 dic 2026, tras muchas vueltas de stills en
  `docs/design/pagar-*-2026-12-17.png`): si el negocio puso su CLABE o tarjeta en «Editar mi
  negocio», el centro del renglón de datos lleva la flecha, «Transferencia ⌄» o «Tarjeta y
  transferencia ⌄» (Parco y Codex, 18 dic: el renglón nombra cómo se paga, como la hora; la
  única acción es «Copiar»; antes decía «Transferir»), y se toca como el horario: despliega ahí mismo, bajo el renglón, la caja (`TransferAccountBox`):
  «Transferencia · CLABE banco», el número en 17, a nombre de quién y «Copiar» en gris (se queda
  en «Copiado», con un golpecito). Abrir uno cierra el otro. Parco: siempre arriba (nada bajo el
  mapa junto a WhatsApp) y desplegable (no siempre a la vista). Abierto, gris como el horario
  (Codex proponía naranja; el horario no cambia de color y «Seguir» ya es el naranja). Con letra grande «Copiar» baja a
  su renglón y el número nunca se parte (baja de tamaño). El banco sale de la CLABE
  (`lib/transfer-account.ts`), nunca se pregunta. Sin «Ya pagué»: Jev, 3 % de negocios confía en
  él. Descartados: íconos con ⌄ (parecía abrir los íconos), la caja siempre a la vista, abrir en
  otra pantalla (Uber, Airbnb), botones redondos, «Transferir» junto a «Seguir» o junto a
  WhatsApp. Copiar usa expo-clipboard (`lib/clipboard.ts`); en una app de desarrollo vieja abre
  compartir.

## Sucursales: una en la ficha, las demás en el mapa (Parco, 2026-12-13)

- Las reglas viven en `lib/place-map.ts`. Toda fila dice **una** sucursal, la más cercana a
  la persona, con la distancia de esa misma (`placeWhere`); en el Mapa, la de la zona que
  buscas o la que nombraste («toks roma»). Nunca la colonia de una y los metros de otra.
- La ficha enseña una sola: la que tocaste en el Mapa (`sucursal`), si no la más cercana y,
  sin ubicación, la principal.
- **Bajo el mapita, un solo renglón** (Parco, 15 dic 2026, opción B de
  `docs/design/direccion-ficha-2-2026-12-15.png`): la letra del renglón del horario (12/16
  regular, `textMute`, íconos de 14). A la izquierda 📍 y la dirección; a la derecha la tiendita
  con cuántas sucursales más hay (solo si tiene) y WhatsApp. El 17 dic se probó poner ahí
  «Transferir» y bajar las acciones a su renglón; Parco lo rechazó. Sin minutos ni km
  (la distancia ya va arriba, junto a los seguidores; «¿cómo sabes que voy en coche?»). Nada en
  negritas.
- Tocar el mapita abre Mapas (Google Maps en Android) directo, sin escoger a pie o en auto
  (`openInMaps`): la app de mapas usa el modo de la persona, como Google Maps.
- La tiendita regresa al Mapa de abajo buscando el lugar (`router.dismissTo` con `buscar` y `vez`;
  con `navigate` se abría otro Mapa encima de la ficha, enmarcado y sin buscador, QA del 22 dic
  2026): el buscador a la vista con el nombre y sin teclado, y el mapa encuadra todas sus
  sucursales. Desde tu ficha (Mi Patio es pestaña), el Mapa entra encima.
- Sin mapa en grande dentro de Patio ni ruta dibujada (16 dic 2026): Parco sintió esa pantalla a
  medias; se borraron `app/mapa/[id]`, `lib/route.ts`, `lib/travel.ts` y `modules/patio-rutas`
  (siguen en git, commit 71d58db).
- Dónde está la persona se sabe una sola vez para toda la app (`lib/use-known-location.ts`).
- Todas las sucursales comparten menú, horario y reseñas.
- Lo que dice Patio y no el negocio («Se acabó por hoy») usa la misma `NoticeCard` en gris
  (`system`): Jev, 15 dic, 94 % lo distingue así del naranja del negocio.
- Un vínculo de texto con flecha (› o ⌄) lleva la flecha de 12; la flecha de una fila, 16. La
  que apunta abajo abre ahí mismo; la de la derecha lleva a otro lado (como Apple).

## Editor: todo arriba, en una sola barra (Parco, 2026-12-01)

«‹» · «···» · Programar · Publicar. «···» trae Vista previa y Seleccionar platillos (con
dos o más). Un menú nuevo para otro día (lo de mañana) lleva un solo botón, «Programar», en
acento (21 dic 2026). Ya no hay renglón «Guardando… / Guardado / Sin publicar»: el borrador se
guarda solo y no se anuncia (Parco: «que no exista guardar»). Solo se dice lo que importa:
«Lo ven hoy», «Cambios sin publicar», «Programado · …» o «No se pudo guardar el borrador».
La etiqueta «Nombre del menú (opcional)» se queda por ahora (Parco: «déjalo»).

## Un solo sistema: las piezas (Parco, 2026-11-28 y 29)

Decisión, medidas y excepciones: `docs/HOMOLOGACION_2026-11-28.md` y, con lo oficial
de Apple (aire, esquinas, contorno, botones, sin líneas),
`docs/BOTONES_Y_ESQUINAS_2026-11-29.md`. Se ve en el sistema
(`artifacts/patio-sistema.html`, partes 2 a 4). Reglas al usarlas:

- `Group` dibuja el fondo y el contorno (encima, sin mover nada): `padded` si adentro no
  van filas, `outline={null}` si la caja va en color. Una caja que se toca entera es
  `BoxButton`; una que se arma por pedazos (Patios A–Z), `Contour` con `first` y `last`.
- `Row` no lleva línea: se ilumina al tocarla (`Lit`, a los 70 ms para que no parpadee al
  desplazar). `selected` = la opción elegida (iluminada y en acento); `lit` = seleccionada
  con su círculo (solo iluminada). Nunca `activeOpacity` para una fila: se ilumina.
  Lo que no es `Row` y también se ilumina usa `usePressed` + `Lit` (`MenuRow`).
- `Button` es el único botón de 50: `accent`, `ink`, `neutral` (gris), `danger`, `glass`
  (solo entrada y bienvenida); `disabled` con el texto de lo que falta; `dark` sobre foto.
- `ActionBar` (21 dic 2026; Parco: «no me gusta cómo se corta»): la barra fija de abajo con el
  botón de la pantalla. Va abajo de la lista, nunca encima, y su orilla lleva el filo de barra
  fija, así que lo que no cabe se corta en ese filo; la lista termina a 24. Adentro, 12 arriba y
  16 abajo, sobre el teclado o el área segura. Ninguna pantalla arma la suya (`ctaWrap`) ni
  desvanece lo de abajo. «Editar perfil» conserva su barra de vidrio (ya tenía filo).
- `Field` (adentro de `Group padded`): etiqueta, a 6 lo que se escribe, `first` el
  primero. El toque es de 44 con relleno y margen negativo (`fieldTouch`): no abre aire.
- `Edge` va al final y encima, en todo lo que flota (hoja: `sheet`; círculo: `round`);
  `floatingEdge(theme)` solo si la vista no recorta (ver «El contorno va encima del vidrio»).
- Esquinas solo de `Radius` y con `borderCurve: 'continuous'`; un gris, `theme.fill`.
- Viven con margen de 16: en un contenedor con `paddingHorizontal: Layout.screen`
  o con `marginHorizontal` propio (Menús y Patios, por la barra de letras).
- `Row`: `strong` si el título es el nombre de algo; `detail` para un dato en su
  renglón (correo, cuándo vence); `top` si puede pasar de dos renglones; `right`
  es un valor o control que no se toca aparte; `accessory` se toca aparte («···»)
  y VoiceOver lo lee aparte.
- `GroupLabel`: `right` con texto es una cuenta; con un control, va a la orilla de
  la caja (Menús).
- Todo lo que abre una fila mide `tileSize(fontScale)`: `Tile`, `IconTile`,
  `CheckTile`, `DateTile`, `PatioIdentityIcon`, `AvatarCircle` sin `size`. La
  inicial de una persona no escala aparte: el círculo ya creció.
- `PlaceRow` + `usePlaceActions(removal?)`: la fila de lugar y sus gestos. «Dejar
  de seguir» confirma en toda lista.
- La hora en la fila (13 dic 2026): «Cierra 19:00», sin «a las», y solo si faltan dos horas o
  menos (`rowClosingLabel`); antes basta el punto verde. VoiceOver la dice siempre y completa.
- `FriendFaces` (13 dic 2026): junto a las estrellas, hasta tres caras de 16 de personas que
  sigues y que siguen ese lugar (`lib/friends-by-place`, RPC `friends_by_place`). Solo con foto;
  se enciman 4 y la fila no crece. Si falta lugar, ceden las caras. Los nombres los dice
  VoiceOver. No van en la lista de alguien ni en el resultado de un platillo. Parco dejó
  fuera cambiar la ubicación de la fila y poner «Guardar» y «Compartir» en la ficha o en la fila.
- `Chip` (uno: `radio`; varios: `checkbox`; una sugerencia: `button`), `DayDots`
  (LU…DO, igual en el alta y en un día de tianguis), `Segmented` (`tab` para secciones, `radio` en un
  formulario), `CompactButton` (`accent`, `ink`, `neutral`).
- `LoadError` si la pantalla quedó vacía; `RetryLine` si ya hay contenido.
- `Loading` con la forma de lo suyo (`components/placeholder`) y la rueda en lo que tocaste
  (`components/busy`, `MoreButton`): ver «Cargar».
- El alto de una hoja sale de sus filas (`SHEET_CHROME` + filas en
  `foodie-filter-bar`): con un número fijo, Filtros escondía su tercera fila.
- Prueba: `scripts/tests/interface-system.test.cjs`. En pruebas de pantallas, las
  piezas salen de `scripts/tests/interface-mocks.cjs`.
- Para verlas sin teléfono: dibujarlas con react-native-web (como
  `scripts/design/card-preview.cjs`) en claro, oscuro y letra grande.

## Menús y Patios en cajas, recuadro de 44 y logo (Parco, 2026-11-28)

Decisiones, Jev y fuentes: `docs/MENUS_Y_PATIOS_2026-11-28.md`. Medidas:
`docs/DESIGN_SYSTEM.md`, «Bibliotecas en cajas».

- `DateTile` (Menús) y `PatioIdentityIcon` (lugares) comparten ancho
  (`tileSize`, `lib/menu-tile.ts`): 44, hasta 57 con letra grande. Nunca meter
  otro ícono en esa columna.
- `lib/place-tile.ts` decide qué va adentro (logo → foto chica → foto → dibujo)
  y `lib/place-groups.ts` los grupos de Patios. Reglas puras, con prueba en
  `scripts/tests/menu-tile.test.cjs`.
- La foto del lugar se sube con una chica de 264 px (`…-mini.jpg`) para el
  recuadro; las de antes usan la grande.
- `BusinessLogoPicker` («Editar mi negocio», nunca en el alta): recorte
  cuadrado, aviso si mide menos de 250 px, vista previa a 44 y se guarda aparte.
  Solo se muestran logos de `business-logos` (`isBusinessLogoUrl`); el servidor
  exige que sea de la carpeta de alguien del equipo.
- El menú de una fila se ancla con un `ref` fijo (`rowAnchor`), nunca con un
  objeto nuevo en cada render: el menú volvería a animarse al redibujarse.
- Una acción de dos palabras o más al deslizar lleva su salto en el texto
  («Dejar\nde seguir»): nunca una palabra sola abajo.
- `useNow`: la hora de lo que dice «ahora» u «hoy». Sin eso, al regresar a la
  app al día siguiente el menú de ayer seguía como «Lo que ven hoy».
- Seguir y dejar de seguir pasan siempre por `lib/favorites.ts`: el teléfono al
  momento y el servidor (seguidores y avisos) por `lib/sync-outbox.ts`, que
  reintenta si no hay red. Ninguna pantalla llama al servidor por su cuenta
  (5 dic 2026; antes cada pantalla lo intentaba una vez y lo perdido no volvía).

## Seleccionar varios platillos (Parco, 2026-11-28)

Arrastrar sirve con pocos; acomodar diez (cinco sopas, dos bebidas, dos
postres, uno sin saber) uno por uno se complica. «Seleccionar» (en «···» de la
barra de arriba desde el 1 dic, con 2 o más platillos) cambia la fila de estado por la
`SelectionHeader` de Menús y Guardados («3 platillos seleccionados»,
Todos/Cancelar) y abajo pone la misma `SelectionActions`, ordenada como
Mail (marcar, mover, eliminar): **Se acabó** (solo en el menú que ya ven),
**Vegetariano**, **Mover** y **Eliminar**.
- **Se acabó / Ya hay** (Parco, 28 nov: «para tachar varios»): como
  «Marcar» en Mail, si alguno de los de hoy sigue habiendo los marca a todos;
  si todos ya se acabaron, dice «Ya hay» y los regresa. Sale a la calle al
  instante en una sola escritura (`setSoldOut(ids, agotado)`); si falla, cada
  uno vuelve a como estaba. La carta no se acaba (igual que al deslizar):
  con solo platillos de la carta, se ve apagado.
- **Vegetariano**: la hojita llena si todos lo son, como el corazón de Fotos;
  tocarla entonces los quita (VoiceOver: «seleccionado»). Espera
  «Actualizar» como cualquier cambio (`patchDishes`).
- Después de marcar, mover o eliminar se sale de la selección, como Mail.
- Tocar un renglón lo elige (el cuadro de la foto muestra el círculo);
  tocar el título de una sección elige o suelta todos sus platillos. Sin
  deslizar, sin arrastrar, sin sugerencias, sin «+ Platillo» ni «+ Sección».
- «Mover» abre el menú anclado: «Sección nueva» arriba y luego cada sección
  (agrupadas Hoy/Carta si hay carta), menos donde ya están todos. Van al
  final de la sección, en su orden. «Sección nueva» entra antes de la carta
  (o al final de la carta si todos salen de ella) y deja el cursor en su
  título con los nombres sugeridos sobre el teclado.
- Una sección sin título ni precio que se queda vacía se va; una con título
  («MENÚ DEL DÍA $100») se queda: su precio sigue valiendo.
- «Eliminar» varios: un solo «Deshacer» («Se eliminaron 3 platillos»).
- **Mover también se deshace** (Parco, 28 nov), como Mail: «Se movieron 3
  platillos a BEBIDAS · Deshacer». Cada platillo vuelve a su lugar con lo que
  se le escribió después; regresa la sección sin título que se fue por
  quedar vacía y la sección nueva se va si se quedó sin platillos
  (`moveDishesIn` / `undoMoveIn`).

### Pulido del editor con los principios de Apple (2026-11-28)

- **Síntesis:** una sugerencia a la vez por platillo (mismo platillo →
  partir nombre). Vegetariano ya no se pregunta (5 dic): lo lee Patio.
- **Simetría de traslación:** «+ Platillo» repite la retícula del renglón
  (el «+» centrado en la columna de la foto, el texto donde empiezan los
  nombres); «+ Sección» a la orilla de los títulos.
- **Jerarquía de color:** «+ Platillo» y «+ Sección» en gris, peso 500, con
  el «+» en acento. El naranja de fondo queda solo en «Publicar».
- **Consistencia:** los vínculos secundarios («Vista previa»,
  «Seleccionar», «Tomar otra foto») son 13/500 gris con ícono de 16;
  «Programar» y «Publicar» comparten tamaño de letra (15) en su renglón.
- «‹», «×» y atrás de Android primero salen de la selección.
- Controlador: `moveDishes(ids, sectionId?)` y `removeDishes(ids)`.

## QA de Parco — lectura del pizarrón (2026-11-27)

- **Cada precio en su sección** (`boardFromMenu`): un precio que ya tiene
  sección va en ella («MENÚ $100» con «MENÚ DEL DÍA», «GUISADOS $85» con
  GUISADOS) y «CARTA $110» es el precio del encabezado de la carta, nunca otro
  encabezado arriba. Antes salía «MENÚ» vacío y el menú del día quedaba
  dentro de la carta. Solo con tiempos o varias formas de cobrar el precio es
  su encabezado arriba («MENÚ DEL DÍA $100» y luego 1ER TIEMPO…).
- **La única sección de hoy** se puede eliminar: deja una vacía en su lugar
  (con «Deshacer»; si nadie escribió ahí, se va al deshacer). Vacía, no
  ofrece «Eliminar». Ya no existe «Tu menú necesita una sección».
- **La duda de la lectura** va debajo del platillo, gris como las demás notas
  y con el ícono en acento; el modelo la escribe en 2 a 5 palabras
  (`REGLA DUDA`). Se va al corregir el platillo.
- **Tiempos** (`REGLA TIEMPOS`, cualquier giro): un menú del día sin
  encabezados que agrupa platillos distintos con llaves, colores o espacios
  sale en 1ER, 2DO y 3ER TIEMPO, uno por grupo que se ve. Una llave de
  opciones de un platillo («Enchiladas < verdes / rojas») o de un mismo
  precio no es tiempo. Por qué cualquier giro: en Google Maps, 28 de 32
  fondas, comidas corridas y cocinas económicas se llaman «Restaurante…»
  (`docs/research/menus-gmaps`). Llaves como único marcador de tiempos: 0 de
  157 fotos de menú; las 2 con llaves sin encabezado eran opciones.
- Propuesta que espera a Parco: el ruido general del editor después de
  leer. No construir sin su sí. (Vegetariano ya no se pregunta: 5 dic.)

## Corrección de Parco — publicar, nombre y secciones (2026-11-24)

- «Publicar» sale ahora, siempre; «Programar» solo ofrece días. Nunca dos
  botones que abran la misma lista.
- El menú vigente se llama «Lo que ven hoy» (encabezado en negritas,
  `Type.label`) y «Lo ven hoy» en la fila y el editor (Jev 43 %).
- Título de sección: con el teclado cerrado, una capa recibe el toque (el
  texto de iOS cancelaba el arrastre). Detalle y datos:
  `docs/AUDITORIA_JEV_APP_2026-11-24.md`.

## Continuación — lectura y menú público (2026-11-22)

Publicado hoy abre Mi Patio; Editar abre editor. Imagen para compartir está
al deslizar y en acciones VoiceOver. Los menús de biblioteca siguen editables.
Agotados conservan nombre tachado y texto secundario legible en ambas vistas,
con Se acabó explícito en lugar del precio. No opacidad sobre controles.
**Decidido 2026-11-23:** el tachado se queda (Apple, Jev y CDF en
`docs/AGOTADOS_Y_VARIOS_NEGOCIOS_2026-11-23.md`). No volver a proponer
quitarlo sin datos nuevos. Nunca tachar el precio, ni ocultar o reordenar el
platillo, ni dejarlo casi transparente.
Lectura: cancelar corta la red; el teléfono espera hasta 120 s
(`READ_DEADLINE_MS`), más que los 110 s del servidor. Medición en los logs de
`read-menu`.

## Corrección de Parco — sin manijas (2026-11-22)

Parco rechaza los iconos/manijas de arrastre: no los pidió ni los validó.
Retirados; se restaura mantener presionada la fila/título para mover, con
teclado cerrado. Pendiente resolver competencia con selección de texto sin
reintroducir manijas. QA visual exclusivamente de Parco.

## Corte vigente — editor continuo y menú publicado (2026-11-22, Parco/Codex)

Este corte sustituye la forma de tarjetas del 16 nov y programar por toque
sostenido. QA visual y de uso solo por Parco en su iPhone; no correr QA
visual en simulador ni darla por aprobada con pruebas de código.

- Editor continuo: fondo del lienzo, sin borde ni tarjeta por sección.
  Títulos `Type.section`, campos estables y columnas de foto/precio.
  Se conservan `collapsable={false}` y los dueños de los gestos de arrastre.
- «Actualizar» disponible si hay platillos; el detector de cambios solo
  informa y protege al salir, no bloquea el botón.
- Estado separado del botón: borrador (guardando/guardado/error), publicado
  hoy, cambios sin publicar o programado. Nunca confirmar guardado antes
  de la escritura real.
- «Programar» visible junto al estado del borrador. No depender de mantener
  presionado Publicar. Lo programado para hoy conserva su hora al editarlo.
- Menús separa «Publicado hoy» de la biblioteca y ofrece Ver menú y Editar.
  La fecha y `publish_at` determinan qué está publicado, nunca la posición.
- Crear es una sola hoja: grupos por contenido, sin tarjetas independientes.
- VoiceOver: el nombre del platillo y el título de sección ofrecen Subir y
  Bajar cuando hay destino dentro de su lista. Validación en iPhone pendiente.
- Quitar la hojita a mano se guarda (`false`) y manda sobre lo que lee Patio.
- Fecha por defecto y nombre opcional (Parco, 22 nov). El campo lo dice;
  estados del no publicado breves, sin explicar «se guarda solo» cada vez.
- Póster: agotado se expresa como Se acabó en la columna del precio, con
  nombre tachado y de menor énfasis, igual que la ficha. Mantener legibles
  descripción, estado y controles; no bajar la opacidad de la fila completa.
  Refrescar publicación antes de habilitar compartir.
- (22 dic 2026: el número de «me gusta» va debajo del corazón; ver «Me gusta en el menú y en
  Actividad».) La hojita del
  platillo conserva su significado vegetariano; no reservar casillas vacías
  para atributos que aún no existen.
- Segunda revisión de Parco (22 nov): nombre editable a todo el ancho al
  inicio del contenido, con título por fecha si no tiene uno; Publicar y
  Programar juntos en navegación. Publicado hoy es una sección continua
  (tercera revisión, 22 nov): encabezado discreto y Editar a la derecha;
  nombre en fila navegable, sin marco, barra lateral ni fondo propio. Sus
  ejes coinciden con la biblioteca. Los menús anteriores abren una copia sin contexto vivo;
  el editor se reinicia con el menú elegido al recuperar foco.
- Disponibilidad: la conversión DEV usa `menuDataToSections`, igual que el
  menú público. La ficha recarga al recuperar foco. Deslizar un platillo
  deja 12 pt entre el contenido desplazado y los botones revelados.
- Negocio sin registro en DEV: Hoy, Actividad y seguidores comparten
  `business-demo.ts`, con rótulos de datos de ejemplo. No crear sesión ni
  enviar esos números al servidor; las cuentas reales conservan sus RPC.
- Las opciones de la campana muestran su explicación visualmente y a
  lectores de pantalla. No basta con una ayuda de accesibilidad invisible.

Auditoría y casos pendientes: `docs/QA_Y_FLUJOS_2026-11-22.md`.

## Referencia histórica — editor con tarjetas (2026-11-16)

> Tres versiones ese día: el pizarrón con «×» (la «×» del título confundía),
> herramientas solo en el renglón activo (todo se movía y el teclado tapaba)
> y «como una nota» (la descripción y la foto dejaron de verse). La que queda
> sale de cómo lo hacen Square, Google, Uber Eats, DoorDash, Recordatorios y
> Contactos (docs/EDITOR_MENU_INVESTIGACION_2026-11-16.md).

- **Cada sección es una tarjeta** (radio 18, superficie, sin recortar para
  que lo que se arrastra salga de ella): arriba su título y su precio,
  adentro sus platillos y, al final, «＋ Platillo». Debajo de la última
  tarjeta de hoy, «＋ Sección» (y otro al final de la carta).
- **Cada platillo tiene siempre sus cuatro lugares:** el cuadro de la foto a
  la izquierda (foto o cámara gris), el nombre, la descripción debajo
  («Descripción» en gris) y el precio a la derecha («$» en gris). Los íconos
  forman una columna y los precios otra; las líneas entre platillos empiezan
  donde empieza el texto.
- **Nada se mueve al escribir:** cada campo está siempre montado (nada de
  cambiar texto por campo); solo se anima lo que llega o se va. Las
  sugerencias del sistema («Mover a la descripción», «¿Es el mismo
  platillo?») salen con el teclado cerrado. El renglón que escribes nunca
  queda bajo el teclado (`automaticallyAdjustKeyboardInsets` y
  `ensureVisible`).
- **Llenar en cualquier orden** (Parco: «se brinca de sopa a guisado»):
  - «＋ Platillo» de cualquier tarjeta escribe ahí mismo;
  - «siguiente» en un nombre abre un renglón justo debajo (de corrido o a la
    mitad); en un renglón vacío termina;
  - «siguiente» en una descripción pasa a la del platillo de abajo; en un
    precio, al precio de abajo («Siguiente» sobre el teclado);
  - «siguiente» en un título va a su primer platillo;
  - escribir «$» en un nombre lleva a su precio («Pastor $25»).
- **«siguiente»** (Parco, 16 nov; Jev proponía depender del giro y no le
  convenció): del nombre a su descripción; de la descripción al platillo de
  abajo, o a uno nuevo al final de la tarjeta. El precio va aparte, de precio
  en precio por todo el menú en el orden en que se ve (el de cada sección y
  los de sus platillos). El teclado de números no trae «siguiente»: lo da
  «Siguiente» en la barra, siempre visible; después del último precio abre
  un platillo nuevo. En un nombre vacío, «siguiente» termina.
- **Barra sobre el teclado, una por tipo de campo** (`BAR_TEXT`,
  `BAR_PRICE`, `BAR_TITLE`), con sus botones fijos; lo que hacen se lee del
  campo con el cursor en ese momento (`barActions`), así no dependen de que la
  barra se redibuje. En un platillo, «Eliminar · Listo» (pasa el cursor al
  de abajo, para limpiar el menú de ayer de corrido); en un precio,
  «Siguiente · Listo», siempre; en un título vacío, los títulos del giro y
  «CARTA» si no hay; en un título con nombre, «Eliminar · Listo».
- **Arriba, como una barra de iOS** (HIG, Toolbars; segunda vuelta del 16
  nov, docs/EDITOR_MENU_INVESTIGACION_2026-11-16.md §9): a la izquierda «‹»
  (vidrio, sin texto) y el nombre del menú; a la derecha la única acción
  destacada, «Publicar» en naranja. Sin un platillo de
  hoy, «Publicar» se ve apagado. Ya no hay «Publicar menú» al final de la
  lista ni «Listo» que guarda.
- **Guardar no es un botón** (como Notas): el borrador se guarda solo al
  hacer una pausa (`AUTOSAVE_MS`), al irse la app al fondo y al salir; «‹»
  sale sin preguntar, y deslizar para regresar también guarda. Lo que el
  sistema completa al abrir (fotos conocidas, la carta) no cuenta como cambio
  (`setDataQuietly`): abrir un menú y salir sin tocar nada no crea otro en
  Menús. Si sales sin platillos, el borrador se va (como una nota vacía). El
  autoguardado nunca escribe encima de un menú ya publicado.
- **El menú publicado hoy se cambia en su lugar** (`localLive`): se abre así
  desde Menús (`editorSeed`) y desde «Editar» después de publicar. Arriba
  lleva «×» y «Actualizar», que se enciende cuando algo cambió; no se guarda
  solo (lo que cambias no se ve en la calle hasta «Actualizar»). «×» con
  cambios pregunta ahí mismo «Actualizar menú» o «Descartar cambios», y
  deslizar para regresar se desactiva. Actualizar no vuelve a avisar a
  quienes te siguen (el servidor avisa una vez al día) y la confirmación dice
  «Actualizado». Un menú publicado otro día se abre como copia nueva.
- **Foto:** tocar el cuadro abre ahí mismo Tomar foto, Elegir de Fotos y
  Quitar foto (anclado al cuadro).
- **Mover y quitar ahí mismo, como Recordatorios** (Parco, 16 nov). En el
  panel mismo, con el teclado cerrado: mantener presionado un platillo o un
  título (`HOLD_IN_PLACE_MS`, 500 ms, el medio segundo de iOS; con 280 un
  toque lento ya levantaba y se sentía atorado) lo levanta (huecos, copia que
  sigue al dedo); soltarlo donde estaba lo regresa al instante. El modo aparte
  «Ordenar» (botón rojo y manija ≡) estuvo oculto desde el 16 y se quitó el
  21 nov; si se necesita, está en git en el commit 7c036a0. Deslizarlo a la izquierda abre
  «Eliminar» y hasta el fondo lo elimina (`components/swipe-row.tsx`;
  mantener y deslizar compiten con `Gesture.Race`).
- **Deslizar, como las listas de iOS al pie de la letra** (`SwipeRow`, el
  mismo en el editor y en Menús): se desliza la fila completa con su fondo
  (`background`: el lienzo y encima la tarjeta; la tarjeta recorta sus
  esquinas) y las acciones aparecen detrás, a todo lo alto. Los botones están
  quietos detrás de la fila y ella los destapa (cortina): las palabras no se
  mueven ni se estiran, y cada botón mide lo que su palabra (mínimo 76; así
  «Eliminar» no se corta). El margen viaja con la fila, así que nada toca los botones ni a medio camino: en una caja lo trae la fila; en el editor, `bleed` la lleva a las orillas de la pantalla con su 16 adentro y los botones llegan a la orilla (12 dic 2026: el precio iba pegado al gris). Más allá de los botones se estira el primero; pasado el punto de hasta el fondo, «Eliminar» cubre a los demás, como iOS. En
  Menús y Patios los botones llegan a la orilla de su caja, que recorta las
  esquinas (28 nov; antes, a la orilla de la pantalla).
  Al soltar se abre o se cierra, nunca a medias.
  **Rapidez:** los gestos se crean una vez por renglón (`useMemo` en
  `SwipeRow`, caché por renglón en `board-drag`) y llaman a lo de ese momento
  por un `ref`. Crearlos en cada render hacía que gesture-handler los volviera
  a mandar al hilo de la interfaz en cada letra, renglón por renglón (el
  editor se sentía lento). Prender o apagar un gesto cambia su configuración
  en su lugar (`.enabled()`), sin crear otro. Una sola fila abierta a la vez: tocar
  otra fila, tocar fuera, desplazar o arrastrar la cierra, y tocar la fila
  abierta solo la cierra. Hasta el fondo (`fullSwipe`, solo donde hay
  «Deshacer») hace «Eliminar» con un golpecito al pasar el punto; si la
  acción no se pudo, la fila regresa. En Menús y en Patios: deslizar
  muestra «Más» (lo demás, en el mismo menú anclado) y «Eliminar» o «Dejar de
  seguir» (piden confirmar: no tienen «Deshacer»); mantener presionado abre ese
  mismo menú (28 nov; antes seleccionaba). Con VoiceOver, las dos son acciones
  de la fila. Si la app se va al fondo a medio
  arrastre, todo regresa a su lugar. Con el teclado abierto no
  hay gestos (se selecciona texto; «Eliminar» está en la barra). No apagar
  los gestos a medio arrastre: apagar un gesto activo lo cancela.
- **Arrastrar** (`components/board-drag.tsx`, `rowFor`). Como en iOS: lo levantado sube y sigue al dedo (una copia
  encima de la lista, recortada a ella) y los demás se recorren para abrirle
  su hueco; sin línea de «aquí cae». El renglón original sigue montado
  (invisible y encogido) porque su gesto vive en él, y los huecos son vistas
  siempre montadas que solo cambian de alto (si algo se desmonta a medio
  arrastre, el gesto se cancela). El lugar se elige con lo medido al
  levantar (`slots`), así el hueco no brinca. Al soltar, la copia se asienta
  y el menú cambia en el mismo instante que se cierran los huecos (sin
  animación de por medio).
  Levantar y soltar (16 nov): la copia es idéntica al renglón («Descripción» y «$»
  en gris, misma columna de precio, mismo fondo de la tarjeta) y no crece: al levantar solo aparece la sombra (`LIFT_MS`) y al
  soltar la copia se desliza a su lugar mientras la sombra se apaga
  (`SETTLE_MS`); ninguna letra brinca. Si lo sueltas donde estaba o el toque
  se cancela, su lugar se vuelve a abrir mientras regresa. Las fotos del
  editor van con `cachePolicy="memory-disk"`: al pasar a otra tarjeta no
  parpadean.
  La copia se arma con los mismos campos que el renglón (`TextInput` sin
  editar, mismos marcadores) para que cada letra caiga en el mismo pixel, y
  se coloca con `top` (React, en el mismo instante en que aparece) más un
  `delta` del dedo que al levantar vale 0: así nunca se dibuja un cuadro en
  otro lado que luego brinca (el «juego» vertical al mantener presionado).
- **Tiempos de Apple** (Parco: «basarse 100 % en Apple»; excepción a los
  200 ms generales de Patio). Lo que Apple documenta: mantener presionado
  0.5 s (`HOLD_IN_PLACE_MS`, UILongPressGestureRecognizer); lo que sigue al
  dedo (abrir o cerrar una fila, soltar lo levantado) es un resorte sin
  rebote que arranca con la velocidad del dedo (WWDC23, «Animate with
  springs»; `withSpring` con `dampingRatio: 1`); lo que se recorre solo, la
  duración estándar de UIKit, 0.25 s. Con Reducir movimiento (HIG,
  Accessibility) nada se desliza solo: los huecos y lo que sueltas cambian
  de una vez y las filas cierran rápido y sin resorte.
  Lo que Apple NO documenta y es número de Patio: 350 ms del resorte
  (`SNAP_MS`, `SETTLE_MS`), 120 ms con Reducir movimiento (`QUICK`), 200 ms
  al salir la fila eliminada (`OUT`) y el ancho mínimo de 76 de cada botón. Los 0.25 s son la duración
  por defecto de UIKit (`CATransaction`), no una cifra de la HIG.
  Prender o apagar un gesto memorizado con `.enabled()` sí llega al nativo:
  `GestureDetector` (gesture-handler 2.28) vuelve a mandar la configuración
  en cada render; lo caro que se evita es reconstruir los manejadores del
  hilo de la interfaz. Los gestos de `board-drag` se sueltan solos cuando su
  platillo o sección ya no existe.
  **Nada se queda flotando** (21 nov; en el rastro de Parco solo las
  secciones se quedaron levantadas, de 5 a 15 s, hasta que la app se fue al
  fondo):
  - Solo el gesto que levantó algo lo mueve y lo suelta (`owner`): otro
    renglón o un segundo dedo no lo tiran ni lo cancelan.
  - Si el dedo se levanta y el gesto no avisa en 120 ms
    (`TOUCH_UP_GRACE_MS`), cae donde está.
  - Si el gesto se perdió (400 ms sin avisos, `ORPHAN_MS`), el siguiente
    toque en la lista, o levantar otra cosa, lo suelta.
  - Levantar algo mientras lo anterior se asienta lo acomoda de una vez.
  - Un error al mover nunca deja la copia encima.

  Los 120 y 400 ms son números de Patio. Cada final deja en Metro
  `[ordenar] suelta|cancela … por: <motivo>`; si vuelve a pasar, ese motivo
  dice qué camino falló. Pruebas: `scripts/tests/board-drag.test.cjs`.
  **La regla que lo rompía** («presiono el platillo y al segundo se
  resetea», 16 nov): en el camino del dedo a la lista (el renglón, su
  envoltorio, la tarjeta y la sección) ninguna vista puede pasar de
  «aplanada» a no aplanada a medio arrastre. React Native no le da vista
  propia a un View sin color ni efectos; en cuanto recibe opacidad,
  transform, zIndex o recorte, saca a sus hijos y los vuelve a meter, y iOS
  cancela el toque. Por eso esas vistas llevan `collapsable={false}` desde
  el principio: no quitarlo ni agregar estilos de arrastre a una vista sin
  él. Un toque cancelado regresa todo a su lugar (`onEnd` con `success`).
  La lista es el `ScrollView` de gesture-handler y cada arrastre lo bloquea
  (`blocksExternalGesture`): la lista espera a que el arrastre falle antes de
  desplazarse. Sin esa relación la lista empezaba a moverse y cancelaba el
  arrastre (no quitarla). Si la lista aún no se midió, se usa la pantalla.
  Cerca de la orilla la lista se desplaza sola. Mientras escribes no hay
  gestos sobre el texto.
- **Eliminar** (la palabra de iOS): «Eliminar» de la barra del teclado o
  deslizar; siempre con «Deshacer»
  (con el teclado abierto, el aviso va arriba de él). «Deshacer» se va solo a
  los 6 s (`UNDO_MS`, como el aviso de Mail); con VoiceOver no se va solo.
  Excepción pedida por Parco a la regla de no quitar avisos con temporizador:
  esa regla es para confirmaciones; un «Deshacer» pegado estorba.
  Lo que se queda vacío se va solo al salir de él (un renglón; una sección
  nueva sin título ni platillos).
- Un menú leído de una foto se guarda solo en cuanto llega (la lectura
  cuesta); arriba de la primera tarjeta, «Tomar otra foto».
- **La carta se reconoce por su encabezado** (`lib/menu-carta.ts`,
  `cartaByHeading`): desde la sección «CARTA» (o «A LA CARTA», «LO DE
  SIEMPRE») hacia abajo todo es carta y se queda para los días que siguen.
- **Menús de antes** (`boardFromMenu`): los precios del menú pasan a
  encabezados arriba de lo de hoy; una carta guardada sin encabezado recibe
  «CARTA». «Incluye…» se quita.
- Al publicar: lo de hoy se publica y la carta se guarda en `cartas` solo si
  cambió (`cartaSignature`, que cuenta también fotos y otros nombres).

## Menús anclados (action-sheet.tsx, 2026-11-16)

- Como los menús de iOS: el texto a la izquierda y el símbolo a la derecha,
  en su columna; lo que borra va en rojo (texto y símbolo, `danger`). La
  palomita solo reserva su columna a la izquierda si el menú elige algo
  (`selected`). Antes el símbolo iba primero y dejaba un hueco a la derecha
  (Parco: «mucho padding a la derecha»).

## Avisos del negocio: a dónde llevan (lib/notification-routes.ts, 2026-11-21)

- Cada aviso abre donde se hace lo que pide, sin pasos de más:
  «Menú de hoy · Tus N seguidores todavía no ven el menú de hoy» (antes «¿Ya publicaste
  lo de hoy?»; 1 dic 2026, `publishReminderBody`) → el editor con tu último menú ya listo
  (`/menu-editar?desde=ultimo`, `latestMenuSeed`): cambias lo que no hay y
  «Publicar». «Nueva reseña · Toca para responder» → Actividad (`/resenas`).
  «Hoy: N personas vieron tu menú» → Hoy.
- Nunca «publicar igual que ayer» de un toque: un menú viejo publicado sin
  mirar manda a alguien por un guisado que ya no hay (se rompe la confianza
  en «¿Qué hay hoy?»). El trabajo se reduce a revisar y cambiar.
- El recordatorio (`syncPublishReminder`, plan en `planPublishReminders`)
  solo sale los días que no has publicado, una hora antes de abrir (entre 7 y
  12; sin horario, a las 10) y nunca los días que cierras ni los que avisaste
  «Hoy no abrimos» (`lib/closed-days.ts`). Jev
  (docs/research/jev-publicar-avisos-2026-11-21.json), solo negocios:
  - Tras 3 días que abres sin publicar, uno que pregunta («¿Te seguimos
    avisando a diario?») y luego uno por semana (pausa 53 %, semanal 45 %,
    diario 3 %). Publicar o «Avísame a diario» lo regresa a diario; no
    cuentan los días antes de prender el aviso.
  - Botón «Hoy no abro» en el aviso (99 %): abre «Avisar» y manda «Hoy no
    abrimos» de un toque (al momento a «Todas»; en el resumen de los demás).
  - Publicar ya cerrado: el menú queda, pero a quienes te siguen no les llega
    aviso (61 %; servidor, `_shared/publication-window.ts`). Sin horario, no
    hay avisos de 9 pm a 7 am.
  - «Ayer · N personas vieron tu menú» llega en la mañana, a la hora del
    aviso de publicar (61 % frente a 22 % a las 6 pm); si aún no publicas,
    tocarlo abre tu último menú. Migración 20261121100000, cada hora de 7 a 12.
  - «Abrí hoy, mismo menú» de un toque: descartado. Un menú que no cambia es
    carta fija y se ve siempre sin publicar (81 %); que la app lo publique
    sola cada día a las 9: 3 %. Hechos: dejar listo el menú de otro día
    (fonda 3.75 de 4) y «Se acabó» por platillo (fonda 3.2 de 4); un día que
    ya tiene menú programado no lleva aviso.

## Vegetariano automático (Parco, 2026-12-05; antes, 2026-11-21)

- «No le preguntes nada al fondero, nosotros tenemos que analizar la info
  automáticamente.» Se quitó «¿Es vegetariano?» del editor. Al guardarse un
  menú o una carta, Patio lee los platillos (`supabase/functions/dish-diet`) y
  deja los vegetarianos en `vegetarianos` del renglón, como pares exactos
  [nombre, descripción]; la ficha y el filtro del mapa los juntan con la
  hojita puesta a mano (`isVegetarian`, `lib/dish-diet.ts`), que manda.
- Solo la hojita, nunca la palabra (Parco): junto al nombre del platillo en
  la ficha y en el editor, que dibuja la de Patio igual que la ficha
  (`loadVegetarianPairs`, `isVeggie`; 6 dic: «ponerla automático y poder
  quitarla de un toque»). Un toque en la hojita de la barra del teclado o en
  «Vegetariano» de Seleccionar la quita o la pone; se guarda a mano y manda.
  No va en deslizar: deslizar es para quitar o «Se acabó».
- Lo que nombra carne nunca lleva la hojita; ante la duda, no. Lo cuida
  `scripts/tests/dish-diet.test.cjs`.
- Jev (6 dic, `docs/research/jev-hojita-vegetariana-2026-12-06.json`, 42 comensales con 6
  que no comen carne y 24 negocios): salir con la hojita 87 % (quien no come carne 98 %);
  estorba 0.6 de 4; sirve 2.2 de 4 (negocios 2.5). Tras un error la confianza cae a 1.3 de 4:
  por eso ante la duda no se marca. Negocios: 92 % quiere que Patio la ponga sola y poder
  quitarla o ponerla con un toque; 1 % sin poder corregir; 7 % sin hojita.
- Costo medido (6 dic, 24 platillos de fonda): Opus 5.5 ≈ USD 0.027 por lectura (9 s);
  Sonnet 5.5 ≈ 0.007 (3 s); Haiku 5.5 ≈ 0.001 (9 s). Coinciden en lo claro y difieren en
  cuatro dudosos (caldillo, salsas). Un platillo ya leído no se vuelve a pagar. Lee
  Haiku 5.5 desde el 6 dic: el más prudente y el más barato; la lectura corre después de
  guardar, así que su velocidad no se nota.

## Notificaciones de los lugares que sigues (2026-11-21)

- Modelo completo, ritmos de negocio y casos pendientes:
  `docs/NOTIFICATION_ARCHITECTURE.md`, «Modelo vigente».
- La campana de YouTube tal cual: «Todas», «Personalizadas» (por defecto) y
  «Ninguna» (`PATIO_NOTIFY_LABELS`, íconos y ayudas en
  `lib/community-notifications.ts`). En la ficha, «Siguiendo» lleva la campana
  del estado en lugar de la flecha y abre NOTIFICACIONES (las tres) y LUGAR
  (lista, dejar de seguir). «Elegir lugares» usa el mismo menú anclado.
- Nunca inventar nombres para estas opciones: usar las palabras que la gente
  ya conoce de las redes (Parco rechazó «Cada vez»).
- «Hoy no abro» (botón del aviso de publicar) abre «Avisar» y lo manda solo
  (`auto=1`): al momento a «Todas», en el resumen de los demás.
- «Elegir lugares» solo aparece con «Menú de hoy» prendido. En la app de desarrollo enseña
  también los lugares de ejemplo que sigues, los mismos de Patios (Parco, 18 dic 2026: «mete
  ahí lugares sintéticos»). Su campana se guarda en el teléfono mientras la app sigue
  abierta, igual en la ficha, y nunca llega al servidor; en la app de la tienda no existen.
  Para probar las letras (salen con 20 lugares o más), la app de desarrollo te pone a seguir
  22 lugares de ejemplo más y uno por cada letra, una sola vez (`seedDemoFoodie`, `lib/demo.ts`).
- Las letras de Patios y de «Elegir lugares» copian el índice de iOS (Parco, 18 dic 2026): van
  todas (A–Z y #, sin Ñ como iOS en español: la Ñ va en la N) aunque no haya lugares con alguna,
  en el acento, de 11 en negritas, una cada 16, pegadas a la orilla en 16 (kit de iOS 27) y se tocan en 30 (UIKit). Una letra sin lugares
  lleva a la siguiente que sí tiene. Lo cuida `scripts/tests/library-controls.test.cjs`. Lo cuida
  `scripts/tests/data-sync.test.cjs`.

## Publicar más tarde y «Se acabó» (menu-composer.tsx, 2026-11-21)

- Como «Enviar más tarde» de Mail: mantener presionado «Publicar» (0.5 s)
  abre «Publicar ahora» y «Mañana a las 9 am» (`nextPublishSlot`,
  `lib/publish-timing.ts`: el siguiente día que abre, 1 h antes de abrir). Ya
  pasado el servicio de hoy (`isAfterService`), tocar «Publicar» ofrece
  primero mañana. El póster dice «Programado» y cuándo sale; en Menús,
  «Programado · fecha»; abrirlo lo cambia en su lugar y sigue programado
  («Sale solo mañana a las 9 am» arriba de la primera tarjeta).
- En el menú publicado (o programado), deslizar un platillo de hoy muestra
  «Se acabó» (gris) junto a «Eliminar»; se guarda al instante solo esa marca
  (`setSoldOut`), sin «Actualizar» y sin avisar a nadie. En el renglón dice
  «Se acabó»; en la ficha, el nombre en gris y «Se acabó» en la columna del
  precio. Una copia para otro día empieza sin marcas (`withoutSoldOut`).

## Dónde vende (business-where-editor.tsx, punto-editar.tsx, 2026-11-21)

- Modelo y tabla de casos: `docs/NOTIFICATION_ARCHITECTURE.md`, «Dónde
  vende». Las reglas viven en `lib/puntos.ts` (`positionsFor`); los datos se
  leen aparte en `lib/patios.ts` (`fetchWhereTheySell`): si el servidor no
  tiene las tablas, el mapa y la ficha salen como antes.
- El pin principal es donde está hoy (`latitude`/`longitude` ya ajustados);
  otras sucursales van en `extraPositions`, cada una con su `id`. El mapa pone un
  pin por sucursal (`placePins`), todos iguales; cada uno abre la ficha en la suya.
- El cliente solo ve lo vigente: el menú de hoy o, sin él, la carta. Nunca
  fechas ni menús anteriores (`fetchPublicMenus` lee solo `fecha = hoy`). La
  fecha solo va en el póster que el negocio comparte.

## «Crear» y publicar (crear.tsx, 2026-11-24, segunda vuelta)

- Sin hoja de abajo y sin cámara de golpe (Parco). `app/crear.tsx`, a pantalla
  completa, es la primera vez («Publicar mi primer menú» en Hoy, «Nuevo menú» en
  Menús vacío; desde el 20 dic el «＋» abre su menú anclado): foto del menú (grande), Fotos (varias hojas), a mano,
  «Partir del último menú» y avisos. La cámara se pide al tocar la foto.
- Cámara: Fotos, tomar foto y «Leer» con las hojas tomadas (hasta 6).
- «Publicar» publica de una vez y regresa a Menús (`router.dismissTo`) con el
  aviso arriba; nunca una pantalla «Publicado» aparte. «Vista previa» es un
  `Modal` encima del editor (no una ruta: `menu-editar` se reinicia al
  recuperar foco). El póster vive en `components/menu-poster-card.tsx`.
- Menús: tocar «Lo que ven hoy» lo edita; deslizar: Ficha, Imagen, Eliminar.
- `TapToEdit`: con el teclado cerrado, título, platillo y descripción reciben
  el toque en una capa; el toque largo mueve. No quitarla.
- Decisión, datos y fuentes: `docs/CREAR_Y_PUBLICAR_2026-11-24.md`.

## Fotos de platillos (2026-11-15)

- Opcionales. En el editor, el cuadro de la izquierda de cada platillo (foto
  o cámara gris), sin leyenda. Tocarlo: Tomar foto / Elegir de Fotos /
  Quitar foto.
- Se sube al elegirla (bucket `dish-photos`, carpeta del dueño,
  `lib/dish-photo.ts`) y la URL va en `Platillo.foto`. La ficha solo muestra
  fotos de ese bucket (`lib/dish-photo-url.ts`).
- Se recuerdan por la identidad del platillo (ver abajo): la carta, los
  menús guardados en el teléfono y los publicados en los últimos 60 días
  (`loadRecentMenus`, servidor: funciona aunque cambie de teléfono) la traen
  sola al escribir el mismo platillo. Quitarla la olvida para ese platillo
  mientras dura la edición.
- Menú: solo el ícono de imagen junto al nombre de cada platillo con fotos;
  sin número ni leyenda («toca / mantén presionado»): era demasiada
  información (Parco, 2026-11-15). Espacios que no se parten: nunca baja solo.
- Ficha, vistazo (`components/dish-peek.tsx`): mantener presionado abre UNA
  foto (la mejor) en la mitad contraria al dedo; soltar la cierra. Dentro de
  la foto, fundidos abajo, como en el carrusel: quién la subió y «1/5» si
  hay varias.
- Ficha, fotos en su lugar (`components/dish-gallery.tsx`): tocar un platillo
  con fotos las abre ahí mismo, debajo de él, dentro del menú (una a la vez);
  tocarlo otra vez las cierra. Sin hoja encima: con una hoja de pantalla
  completa se perdía el contexto (dónde estabas en el menú).
  - Cada foto a todo lo ancho; se probó dejar asomar la siguiente (~10 %) y
    no gustó.
  - Sobre la foto, fundidos abajo (velo, sin cápsulas), solo quién la subió
    (lleva a su perfil; en desarrollo la gente de prueba abre un perfil de
    prueba) y «3/12» a la derecha. Número y diagonal, sin «fotos» ni puntos:
    los puntos dejan de servir pasadas 7–8 fotos (Baymard, «Page Control
    UI», 2026). VoiceOver dice «3 de 12».
  - Sin frases sobre la foto (Parco, 2026-11-15): la foto queda limpia y la
    historia vive en la reseña (600). Se probaron una frase de 140 debajo
    (dejaba un hueco bajo la foto del negocio) y dentro de la foto con «… más»
    (cargaba la foto de texto). La reseña ya no pide frase de la foto.
  - Debajo, un solo renglón fijo, igual en todas: la fecha («15 nov 2026», como su
    reseña) a la izquierda y el corazón a la derecha. Si ninguna foto es de cliente, no
    hay renglón. Nada brinca al deslizar (web.dev, CLS: deslizar no cuenta
    como aviso de un cambio de diseño).
  - Tocar la foto de un cliente abre sus opciones con «Ver la reseña»
    primero (la tuya: Corregir platillo, Quitar; la de otro: «No es de este
    platillo», Reportar). Dos toques: me gusta. Mantenerla presionada abre
    lo mismo.
  - El corazón de la foto va en la MISMA columna que el de cada platillo del menú: caja
    de 21 pegada al borde derecho, ícono de 16, y el número a su izquierda
    («10 ♡»). Un corazón fuera de esa columna se nota de inmediato (Parco, 2026-11-15).
    Con cuentas de 10 mil o más la columna del menú se abre y la de la foto se abre igual (22 dic 2026).
  - Lo tuyo lleva tu nombre, nunca «Tú» (como Facebook o Instagram): en tus
    fotos, tu reseña y tus comentarios. Se sabe que es tuyo por tu nombre y
    porque sus opciones son corregir o quitar. Las respuestas del negocio
    llevan el nombre del negocio.
    Tu nombre vive en memoria desde que abre la app (`lib/my-public-name.ts`)
    y en las reseñas reales llega con la reseña: nunca aparece tarde.
  - «Me gusta» = el de la reseña de donde sale la foto (una visita, un «me
    gusta»): corazón o dos toques en la foto; responde al instante y la
    ficha se pone al día después (`startTransition`). Sin corazón en las del
    lugar ni en las tuyas.
- **Varias fotos por reseña (2026-11-21):** hasta 5 por visita
  (`MAX_REVIEW_PHOTOS`), cada una con su platillo opcional. Jev
  (docs/research/jev-fotos-por-resena-2026-11-21.json): clientes 61 % «varias,
  platillo opcional» frente a 22 % «una»; negocios 85 % «varias, cada una con
  su platillo». Se resolvió así: el platillo es opcional para quien sube, y en
  el menú solo salen las fotos que lo tienen (las demás, en su reseña).
  - Base: tabla `review_photos` (migración 20261121090000); `publish_review`
    publica reseña y fotos en un solo paso: o sale todo o nada. Si una foto
    no sube, no se publica y las que sí subieron se borran. Las columnas
    `reviews.foto_*` quedan solo para versiones viejas de la app.
  - Al reseñar: «Fotos opcionales · hasta 5»; de Fotos se eligen varias de
    una vez. Cada foto es una fila (foto y «¿De qué platillo es? (opcional)»);
    tocarla abre ahí mismo sus platillos (palomita en el elegido; tocarlo otra
    vez lo quita) y «Quitar foto».
  - En la reseña: con una foto, como siempre; con varias, una tira de
    miniaturas (máximo 72, se reparten el ancho); tocar una la abre grande.
  - Corregir y quitar son por foto (`update_my_review_photo_item`,
    `remove_my_review_photo_item`); el «me gusta» sigue siendo de la reseña.
- Foto en la reseña (`components/review-photo.tsx`): se abre grande ahí
  mismo, dentro de la reseña; «Ver en el menú» es opcional. Todo salto dentro
  de la ficha (reseña → platillo, foto → reseña) deja una cápsula «Volver a
  la reseña» / «Volver al platillo» en el lugar de «Volver arriba»; se va al
  tocarla o si regresas desplazándote.
- Perfil de una persona (`app/foodie/[id].tsx`, 2026-11-15): además de sus
  lugares y listas, sus fotos (cuadrícula de 3) y sus reseñas completas
  (`getReviewsByAuthor`). Tocar una foto se queda en el perfil (ver «El perfil
  y sus reseñas, como Instagram», arriba). Si el perfil es privado y no lo
  sigues, no se ven. En desarrollo, la gente de prueba muestra lo suyo
  (`demoReviewsByAuthor`).
- Lo que un negocio NO puede hacer: borrar ni ocultar reseñas, fotos o
  comentarios de clientes (las reseñas no se reescriben). Puede responder
  en público y reportar lo que rompa las reglas. Borrar un platillo del menú
  solo quita la entrada desde el menú: la reseña y su foto se quedan.
- Rapidez de la ficha: abrir el vistazo o las fotos de un platillo no repinta
  la ficha entera; viven en su propio estado (`lib/tiny-store.ts`). Las
  fotos de cada platillo se ordenan una sola vez (`dishPhotosByKey`).
- Sin botón para subir fotos en el menú (se probó «Agregar tu foto» y no
  gustó): las fotos se suben en la reseña.
- Carga de fotos (que nunca se sienta lenta):
  - Vista previa instantánea: ThumbHash de ~25 bytes calculado al subir
    (`lib/photo-hash.ts`, en hexadecimal) que viaja con el menú y la reseña;
    se pinta difuminado mientras baja la foto.
  - Prioridad: la foto en pantalla primero; el carrusel solo monta la actual
    y sus vecinas.
  - Precarga: al poner el dedo en un platillo, y las portadas de los
    platillos en pantalla cuando dejas de desplazarte.
  - Fotos de reseñas solo cuando las reseñas están cerca.
  - Caché en memoria y disco; al subir, 1200 px por el lado largo y calidad
    0.72 (~150 KB).
- Orden: `lib/dish-photos-order.ts` — negocio, luego clientes de 90 días
  (una por persona primero), luego las viejas. Las estrellas no ordenan.

## Identidad del platillo (2026-11-15, `lib/dish-identity.ts`)

Un platillo se reconoce por quién es, no por el texto exacto. TODO lo que se
cuelga de un platillo usa esta identidad: su foto (editor), las fotos de
clientes (ficha), sus «me gusta», el recomendado, el enlace de una reseña a
su platillo en el menú y la búsqueda (los otros nombres viajan en el menú).

1. **Misma llave, se junta sola** (`dishKey`): solo cambian plurales,
   acentos, mayúsculas, relleno («de», «con», «orden de»…) u orden. «Taco al
   pastor» = «Tacos de pastor»; «Mole con pollo» = «Pollo con mole».
2. **Parecido, se pregunta una vez** (`compareDishNames` → 'maybe'): uno
   agrega palabras («Pozole» / «Pozole rojo») o hay errata («Pzole»). En el
   editor, bajo el platillo: «¿Es el mismo platillo que «Pozole»? Se juntan
   su foto y 12 fotos de clientes.» → «Sí, es el mismo» / «No». Solo sale
   si el otro trae foto o fotos de clientes. «No» se recuerda por par
   (`lib/dish-links.ts`) y no vuelve a salir.
3. **Confirmado**: el platillo guarda sus otros nombres (`Platillo.antes`,
   en la ficha `aliases`) y viajan con el menú publicado; la ficha junta lo
   de todos (`dishKeysOf`). Los nombres de un mismo platillo forman una sola
   familia en la memoria del editor: escribir cualquiera trae foto y nombres.

Nunca se juntan solos ni se sugieren dos platillos con palabras distintas
(«Pozole rojo» y «Pozole verde»): quien cocina decide. Pendiente: las
estadísticas de «me gusta» por platillo del negocio (Actividad) todavía
separan nombres.

El precio por platillo es el mismo chip; si se cambia uno, se cambia el otro.

## Retícula del editor (2026-11-03)

- Un solo borde izquierdo (16): nombre de sección, platillo, descripción,
  «Agregar platillo» y «Agregar sección».
- Sin ocultar secciones (2026-11-08, decisión de Parco): todas abiertas, como
  la ficha; para moverse en menús largos está la barra de secciones. (Se
  probaron la flecha en «···», la flecha visible y el índice lateral tipo
  Contactos: ninguno se sintió fácil.)
- Con 4 secciones o más, **barra de secciones** bajo la barra de navegación
  (`components/section-bar.tsx`, la misma de la ficha): nombre completo, la
  sección en pantalla marcada, tocar lleva a ella; se esconde con el teclado.
- Un solo borde derecho: «×» y los chips de precio en su columna.
- Toda acción «agregar»: ícono `add` 18 + texto 15/700 en acento.
- «Publicar» / «Actualizar» vive arriba a la derecha: `CompactButton` naranja de 36.
  Ya no va al final del contenido (con el teclado arriba no se veía).
- Sin líneas entre platillos (29 nov): el cuadro de la foto y el aire los separan. La
  copia que se arrastra tampoco lleva.
