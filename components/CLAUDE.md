## La luz de atrás, el vidrio y los desvanecidos (Parco, 30–31 dic 2026)

- `BackLight` (`components/back-light.tsx`, de Mirra): solo en oscuro y con «Brillo» prendido (`lib/glow.ts`; «Reducir
  transparencia» la apaga). Adentro, `useBackLight()` vuelve vidrio a `Group`, deja sin fondo en reposo a `SwipeRow` y le
  pone la luz al `Button` naranja. Toda pantalla que la lleva pasa `lit={theme.isDark}` a `BottomTabBar`; la ficha la prende
  al pasar el menú (`follow` y `reveal`). Un fondo opaco propio la tapa: quitarlo con `useBackLight()` (tu perfil).
- `FadeScrollView` (`components/top-content-fade.tsx`): `top` = barra de estado y `under` = `Layout.nav` con `NavBar floating`
  después de la lista. Los desvanecidos van de lleno a nada con curva (smootherstep), sin parte lisa; abajo, en franjas de
  1 pt con su pedazo de luz (`lightSlice`), porque React Native no enmascara. Nada de esto se ve en web.

## Botones por su papel y comentarios con luz (Parco, 31 dic 2026)

Stills: `docs/design/decision-1..4-qa-2026-12-31.png`. Como Apple (HIG, Buttons, Color, Toolbars y Materials, leídas de
developer.apple.com):
- El naranja de fondo es la acción que se espera en esa pantalla, sea cual sea su verbo (Contratar en Plan, Enviar en
  Soporte, Publicar en el editor); una por pantalla. «Guardar logo» va en tinta: arriba ya está «Listo».
- La tinta en oscuro es `#F3F3F0`, en toda la letra y en lo relleno, nunca blanco puro; el gris y lo tenue salen de ella.
- Una acción en texto que se repite en cada fila («Desbloquear») va normal en gris, como «Cancelar»; el naranja en texto
  es solo la esperada. La excepción sigue siendo «Seguir».
- Un ícono que se toca dentro del contenido es `IconButton` (símbolo solo, gris, 44); sobre el contenido flota `GlassIcon`.
  El «···» de Menús dejó de ser un cuadro de 40 con contorno.
- Comentarios: la burbuja va en `fill` en todos lados (la ficha, Actividad y el panel); el panel lleva la luz de atrás y el
  campo es una cápsula de vidrio con enviar adentro (`CommentComposer floating`), sin barra: la conversación pasa por
  detrás y se desvanece (`BottomContentFade`).
- El editor del menú lleva la luz de atrás (ver la skill `editor-menu`).

## Las hojas del menú para WhatsApp (Parco, 28 dic 2026)

Still aprobado: `docs/design/poster-hojas-firma-chica-2026-12-28.png` (las vueltas, en git; el armado, en
`docs/design/refresh-2026-12-28/poster_hojas_editorial.py`; Jev, en `docs/research/jev-hojas-firma-2026-12-28.json`). El póster
dejó de ser una imagen larga: son hojas de 9:16 (360 × 640; 1080 × 1920 en la imagen) que se comparten juntas, como un álbum
(`PosterPages` en `components/menu-poster-card.tsx`, igual en la vista previa del editor y en `app/preview.tsx`).
- La fecha va primero en todas y nunca se mueve; el número de hoja, en naranja a su derecha, solo si hay más de una.
- Portada: la foto del lugar (o su logo de 56), el nombre en Editorial 44 → 32 → 26, a 16 la colonia y el horario de ese día
  («San Rafael · 8:00 – 19:00»; si no cabe, la hora baja sin el punto), los precios en 17/22 y la raya (`lib/poster-place.ts`).
- Las demás: el título con sus secciones («Sopas · Guisados») en 21 o, si alguna no cabe en dos renglones, todas en 17.
- Una sección se parte con dos platillos o más de cada lado. Si con el nombre un paso más chico cabe en una hoja menos, va así;
  con cuatro hojas o más, la portada lleva el índice.
- La firma, abajo de la última, a 32 de la orilla: «Patio | Descubre qué comer cerca de ti.» en 11/14 con el logo de 10 (Parco, 30 dic 2026), sin
  enlace ni @ (Jev: 72 %). Se descartaron el estilo Divan y la P sola.
- El aire se mide de mayúscula a línea base, como el still: cada letra mide en el teléfono lo que le sobra (`onTextLayout`) y lo
  pierde con márgenes negativos (`cut`). Qué va en cada hoja lo deciden reglas puras (`lib/poster-pages.ts`) con lo que mide una
  copia invisible de cada pieza: nada se corta. Son una imagen: no crecen con la letra grande y VoiceOver lee cada hoja completa.
- Compartir manda todas juntas con `react-native-share` (nativo: llega con el siguiente build); en una app que no lo trae, una
  tras otra (`lib/share-images.ts`).
Lo cuida `scripts/tests/poster-pages.test.cjs`.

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
- **Privado, cumplido en el servidor** (Parco, 28 dic 2026; `20261228140000`): reseñas y fotos,
  listas del perfil, a quién sigue y sus «me gusta» solo llegan a él y a quien aceptó; el negocio
  siempre ve sus reseñas y quien recibe un «me gusta» ve de quién es. La calificación, las barras
  y los números cuentan a todos (`review_summary`, `*_like_counts`): nunca se cuentan filas en el
  teléfono. Una tabla o función nueva que diga qué hizo una persona usa `can_view_in_place` o
  `can_view_profile_content`.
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
- **Sus lugares** (Parco, 25 dic 2026, opción A de `docs/design/sus-lugares-instagram-2026-12-25.png`;
  el 24, círculos de 64 con el número y la palabra debajo, «enormes» y «horribles»): bajo el botón,
  como las historias destacadas de Instagram (`components/profile-places.tsx`), un aro de 60 con el
  filo de una caja, adentro un círculo de 54 y, a 6, su nombre en 12/16. El primero es su mapa,
  «Todos», con hasta cinco puntos; luego uno por giro con su dibujo de 24 y su nombre en plural
  («Fonditas», «Ventas en casa», `categoryPluralName`), del que más tiene al que menos
  (`placesByGiro`). Cuántos lo dicen el Mapa al tocarlo y VoiceOver («820 fonditas de Fer G.»). Un
  paso para todos, la palabra más ancha más 8 y nunca menos de 76 (`placeStep`; cada nombre se mide
  y la fila no se ve hasta saberlo), con el primer aro en 16: nada se corta y con letra grande crecen
  todos. Cuenta lo que reseñó y lo de las listas de su perfil, solo lugares que están en Patio, y se
  pone al día cada vez que vuelves al perfil. Tocar uno abre el Mapa con esa persona en el buscador
  y, si es un giro, ese giro como segundo token junto a ella («Pilar N.» «Fonditas», como Mail; Parco,
  25 dic 2026, opción B de `docs/design/sus-lugares-token-2026-12-25.png`): tus Filtros no se tocan,
  quitar el giro deja todos sus lugares y quitarla a ella quita los dos. La ‹ del buscador regresa a
  su perfil, como cerrar una historia. Sus lugares no se guardan juntos: cada uno desde su ficha.
  Un lugar se agrega a una lista con el marcador de vidrio junto a compartir en su ficha, lo sigas o
  no (lleno si ya está en alguna; opción B de `docs/design/agregar-a-lista-2026-12-25.png`), y en
  las filas con «Agregar a una lista»: la misma palabra y el mismo ícono en todos lados.
  Desde tu perfil cambia a la pestaña Mapa; desde el de alguien regresa al Mapa de abajo y, si abajo
  hay otra pestaña, esa pasa a ser el Mapa (`lib/open-map.ts`; con `dismissTo` solo, salía un Mapa
  enmarcado encima de la ficha). Sin rango ni insignias (Jev: rango 4 %). La orilla izquierda
  sigue regresando (`EDGE_BACK`). Es excepción del sistema (el aro, el ícono de 24 y el paso), escrita
  en `interface-system.test.cjs`.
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
- **Círculo de vidrio** (`components/glass-icon.tsx`, `GlassIcon`; desde el 24 dic 2026 el único,
  de 44, también en Crear, el editor, la vista previa y la reseña; sobre la foto de la ficha,
  `onPhoto`, el vidrio transparente de Apple): el de la ficha («‹»,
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

**«Qué tan lleno» con ‹ Sáb › y barritas** (Parco, 27 dic 2026, opción B de
`docs/design/que-tan-lleno-divan-2026-12-27.png`, el «Sleep tracking» de @divan_raj): arriba a la
derecha «‹ Sáb ›» en el gris del sistema (solo los días con visitas suficientes, da la vuelta a la
semana y vibra al cambiar); con horario, «☀ 9:00 abre» y «cierra 19:00 ☾» en las orillas; tres
barritas delgadas por hora en tonos del acento (más naranja, más lleno), esta hora en tinta y, en
vivo, a la altura de ahora. Otro día dice «Los sábados, con lugar antes de las **13:00**», sin
«ahora» ni «en vivo» (`Busyness.week`, `isToday`, `opens`, `closes` en `lib/busyness.ts`). Lo de
abajo de este párrafo (gris de costumbre, barra de Hoy) queda como historia.

**Copia fiel de Divan, completa** (Parco, 27 dic 2026, still `docs/design/hoy-final-divan-2026-12-27.png`;
manda sobre lo de arriba): las dos gráficas en tres barritas por hora con tonos del acento (más naranja,
más gente), esta hora en tinta y, en Hoy, un día normal en `fill` detrás. **El titular se queda quieto**:
al presionar, el dato flota sobre la barra en una etiqueta en tinta (`Tip`: en el gris del sistema, opaco: arriba
«16:00 a 17:00» en gris y debajo «**22** personas · normal 20», «suelen **47**» o «Suele estar **lleno**»),
encima de su barra, como Bolsa. En la ficha se quedan el sol y la luna («☀ 8:00 abre» · «cierra 22:00 ☾»,
sin el cero de «08:00») y, después de cerrar, las horas hasta las 22 en puntitos; «cerrado» solo si cabe
(tres horas o más). «Lo que más gustó hoy» (`components/liked-dishes.tsx`) con su barra de proporción quita
el renglón de «me gusta» de «Lo de hoy». En Semana, la línea con área contra la semana pasada punteada
(`components/week-line.tsx`, sin SVG ni build: tramos girados, el área en franjas con degradado y la pasada en rayitas). Parco:
el contraste de tinta y blanco en las barras no lo convence; los colores se revisan en otra ronda.

**La interfaz sin color, como Divan** (Parco, 28 dic 2026, `docs/design/refresh-hoy-divan-2026-12-28.png`, estudio en
`docs/design/refresh-2026-12-28/divan-estudio.md`; manda sobre lo de arriba): en las dos gráficas, la constancia y «Lo que más
gustó», lo que cuenta cuánto va en tonos de la tinta (`INK_STEPS`, `tint` en `lib/colors.ts`, una sola para todas) y un día normal
en `INK_USUAL`; el acento sólo en lo de ahora: la hora actual con «ahora» encima, hoy en la constancia y el platillo que más gustó.
Nada en blanco puro. Los titulares van en dos tonos: el contexto en gris y el dato en tinta, sin negritas (`twoTone` en Hoy). La
pastilla del cambio va en el gris con la flecha en acento. El sol de «Qué tan lleno» va en gris, como la luna. Los vacíos de Mi
Patio hablan como los de Divan: «Aquí sale tu menú.» en tinta y «Todavía no publicas.» en gris, de 21 (`Type.metricUnit`). Las
cajas conservan su contorno (Parco no vio diferencia sin él).

**Un solo vacío** (`components/empty-state.tsx`; Parco y Jev, 28 dic 2026, `docs/design/refresh-vacios-2-2026-12-28.png`,
`docs/research/jev-vacios-2026-12-28.json`): al centro, ícono delgado en gris, un renglón de 21 que dice qué va a salir ahí
(«Aquí se guardan tus menús.», no «Todavía no…») y la acción en texto naranja; sin cuadro ni botón grande. Jev: centro 85 %,
un renglón 52 % (la frase de más quedó última). En pantalla completa va al centro de lo que queda entre el título y la barra de
abajo (sin `minHeight`, crece; 28 dic, `docs/design/pendientes-y-vacios-2026-12-28.png`: medía 420 desde arriba y quedaba en el
tercio de arriba); dentro de una pestaña o bajo un buscador conserva su alto. Lo que vive en una caja (tu ficha) va a la izquierda, a dos tonos.

**«Tu menú» en Hoy, como un vacío de Divan** (Parco, 28 dic 2026, opción B de `docs/design/refresh-tu-menu-2026-12-28.png`, sin
el botón grande: «no me convence el botonsote»): un titular de 21 a dos tonos dice en qué va el día («Hoy todavía no publicas.»,
«Ya lo ven. Menú del día · $85», «Sale solo a las 12:00.», «Hoy cierras.», «Aquí sale tu menú de hoy.»), debajo los platillos
en una frase (`dishesLine`, la de «Lo de hoy») y lo que haces en texto, con la que se espera en acento. Se quitó el montoncito de
fotos (`MenuPile`): la foto de la última vez parecía el menú de hoy. Programado ya tiene su caso, con «Cambiar». «Hoy cierras» lleva «Sí abro hoy» en acento: quita de tu ficha el «Hoy no abrimos» de hoy (RPC `reopen_today`,
migración 20261228120000), el día vuelve a contar como abierto y abre tu último menú (sin ninguno, Crear). La notificación que ya
llegó no se borra.

**Una barra por hora** (Parco y Jev, 28 dic 2026, `docs/design/barritas-2026-12-28.png`,
`docs/research/jev-barritas-2026-12-28.json`, 36 comensales y 24 negocios): las tres barritas de cada hora repetían el mismo número
(en «Qué tan lleno», un tramo inventado hacia la hora siguiente). Ahora una barra por hora en las dos gráficas, de la mitad de su hora
(`BAR_SHARE`) y esquinas de 4. Jev: se entiende de un vistazo 98 % (cada 30 min 2 %); decide mejor el negocio 54 % (39 %) y el
comensal 60 % (30 %); acercar con dos dedos, 1.9 de 4. Las horas de abajo nunca llevan la primera ni la última: el 9:00 tocaba la orilla.

**Lo de hoy sin casillas y la mejor hora en una frase** (Parco, 28 dic 2026, opción A de
`docs/design/hoy-pendientes-2026-12-28.png`): cada pendiente es `PendingRow` (`components/pending-row.tsx`), con el ícono de lo
que es (burbuja, compartir, calendario) en su recuadro de 44 (suelto «quedaba volando», 28 dic), su frase, su detalle y su acción en texto; el circulito vacío parecía una casilla que nunca
se palomeaba. Un solo acento en Hoy: con el menú publicado, «Tu menú» no lleva ninguno y lo lleva la acción del primer pendiente
(`todoAccent`); en los demás casos, el de «Tu menú». «Cuándo hay más interés» dejó de ser una fila con su reloj en recuadro (parecía un
botón que no hacía nada): es una frase a dos tonos al pie de la gráfica, «Tu mejor hora de la semana: los sábados de 14:00 a 15:00». Sin «Te faltan N cosas» (Parco, 28 dic
2026: «es como un subtítulo dentro de un componente»): adentro de una caja solo van filas y el título va afuera (`GroupLabel`).

**«Contestar» lleva a las que faltan** (Parco, 28 dic 2026, `docs/design/sin-contestar-2026-12-28.png`): desde Hoy abre Actividad
en «Sin contestar · N» (`/resenas?contestar=1`, `Segmented` arriba solo si hay alguna) con el campo de la primera ya abierto.
Contestar la saca de la lista; verla no (verla no es contestarla). Lo iluminado sigue siendo «lo nuevo», como Instagram.

**«Lo que más gusta de tu menú»** (Parco, 28 dic 2026, `docs/design/lo-que-gusta-2026-12-28.png`): un «me gusta» es uno por
persona y platillo, para siempre, así que «Lo que más gustó hoy» (solo los de hoy) casi nunca decía nada. Ahora cada platillo de tu
menú de hoy suma todos sus «me gusta», con todos sus nombres, como su corazón en la ficha (`menuDishLikes`, `lib/menu-likes.ts`), y
los nuevos de hoy van aparte en gris con la flecha («↑ 2 hoy»). Sin menú de hoy o sin ningún «me gusta», no sale. Las vistas se
guardan 154 días (`20261228220000`): con 84, las últimas ocho de las 20 semanas de «Tu constancia» salían vacías.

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

## Revisión general: que todo se mueva, suene y regrese igual (Parco, 25 dic 2026)

Parco pidió revisar la app entera en flujos, botones, deslizar, zoom, color, letra y medidas.
- **Pestañas** (`lib/navigation.ts`): ir a una pestaña desde cualquier pantalla u hoja es lo
  mismo que tocarla abajo (`useOpenTab`): si ya está en la pila, se cierra lo de encima y recibe lo
  que se le pidió; si no, se cierra todo y pasa a ser la raíz. Antes, `push` apilaba una pestaña
  sobre otra (publicar, «Ver en tu ficha», Reseñas, los avisos). Nadie hace `push` ni `navigate` a
  una pestaña ni usa `dismissTo` fuera de ahí; la única excepción es el Mapa sobre tu ficha
  («Sucursales»).
- **«‹» y «✕»** regresan con `goBack(fallback)`; si la pantalla se abrió sola (un enlace o un
  aviso con la app cerrada), van a su pestaña.
- **Entrar** (`lib/after-access.ts`, `useFinishAccess`) regresa a quien lo pidió. El negocio que
  entra a media publicación regresa a su menú (`volver=1` desde el editor y la cámara); si no hay
  a dónde, a Hoy.
- **Cambiar de papel y cerrar sesión** dejan una sola raíz (`resetTo`): la puerta del negocio,
  «Cerrar sesión», «Cambiar a tu perfil» y «Ver bienvenida». El alta del negocio sale a Hoy con
  `openTab`.
- Avisar, Aviso especial y los dos accesos entran desde la derecha, como lo demás (`PUSHED`).
- **Un solo tiempo**: `Motion.ms` (200). Solo llevan números propios los tiempos de Apple del
  editor y de deslizar filas (menu-composer 250; swipe-row 120, 200 y 150).
- **Reducir movimiento** (`lib/use-reduce-motion.ts`): lo que se desliza, crece o rebota aparece
  con un fundido o en su lugar, y lo que sigue al dedo no cambia. Lo hacen las hojas de listas, el
  menú anclado, el platillo en grande, el me gusta, los filtros, el interruptor, la barra de abajo,
  las fotos de una reseña, el Mapa y la ficha. `push-screen` lo lee por su cuenta
  porque decide antes de entrar.
- **Seguir** vibra (`selectionAsync`) cuando el cambio quedó, al seguir y al dejar de seguir; no
  vibra si falla ni al abrir la pregunta. `FollowButton` no vibra: vibra quien hace el cambio.
  «Dejar de seguir» siempre pregunta: en el perfil, en Hoy y en las listas de personas. Guardar
  en la ficha vibra igual.
- **Vidrio**: en los accesos y la cámara, el círculo es `GlassIcon onPhoto` (el flash, con
  `selected`). El `CompactButton` de vidrio usa `theme.glass`, y las hojas llevan `SheetGrabber`
  (el Mapa, con 8 abajo).
- **Color**: la entrada, la bienvenida y los accesos usan los tokens oscuros de `Colors`
  (`bgDark`, `textSecondaryDark`, `dangerDark`), no números.
- **La reseña** sube desde abajo, así que cierra con ✕ («Cerrar»), como Comentarios.
- **Monument desde 20**: solo el par de marca bajo el logo, en la entrada y en el acceso del
  negocio, va en 15, con su motivo escrito en la prueba.
- **La hora del horario se queda abierta** (decisión 3 de `docs/design/decisiones-pendientes-2026-12-25.png`):
  giras la hora y los minutos y se cierra al tocar afuera o con atrás en Android, como el selector
  compacto de Apple (HIG, Pickers: «Within the modal view, people can make multiple edits to dates
  and times before tapping outside the view to confirm their choices»). Antes se cerraba sola a los
  1.1 s y, si te detenías entre la hora y los minutos, se cerraba en medio.
- **Pantallas que nadie abría** (decisión 4): se borraron `app/guardar/[id]` (el «Guardar» de antes;
  hoy es «Agregar a una lista»), `app/vistos`, `app/actividad` (solo mandaba a Guardados),
  `components/collapsing-header` y el controlador de Vistos. Siguen en git.
Lo cuidan `push-navigation.test.cjs` e `interface-system.test.cjs`.

## La lista es una página, como en Notion (Parco, 25 dic 2026, concepto A)

«Debe ser a la hora de crear una lista casi como Notion… si tú quieres puedes escribir una nota
entera»: también para periodistas y medios, y sin quitarle nada a quien solo quiere juntar lugares.
Still aprobado: `docs/design/agregar-lugares-lista-2026-12-25.png` (la lista más ligera y el selector A).
- **Tu lista** (`app/coleccion/[id].tsx`, entra desde la derecha): el nombre, en la letra de marca, y
  la nota se escriben ahí mismo, sin «Editar». La nota es una frase o toda una nota, también pegada de
  Notas o de la compu: hasta 5000 letras (cada lugar, 2000; el nombre, 60). Se guarda sola a los
  400 ms de dejar de escribir, al salir de cada campo y al irte (`writeCollectionText`,
  `setPlaceNote`); «Listo» en acento baja el teclado y, sin teclado, arriba quedan «···» y compartir.
  Mientras escribes al final de la nota, el renglón no se va bajo el teclado (iOS solo lo acomoda al
  abrirlo).
- **«+ Nueva lista» en Listas** crea la lista en blanco y abre su página escribiendo el nombre (`nueva=1`). Al
  irte, la que quedó en blanco (sin nombre, nota ni lugares, y privada) se borra, como una nota vacía
  en Notas, y la que quedó sin nombre se llama «Lista nueva» (`finishCollectionPage`,
  `collectionTitle`). Al mover lugares, el destino nuevo se sigue nombrando en la hoja. «Ver lista» es
  lo primero del «···» de cada lista; tocar la fila sigue filtrando el Mapa.
- **Arriba de Listas, solo crear** (Parco, 25 dic 2026, opción C de `docs/design/organizar-listas-2026-12-25.png`;
  `docs/research/jev_organizar_listas_2026-12-25.py`, 36 comensales): «+ Nueva lista» en acento, la pieza
  de «+ Agregar lugares» (`LibrarySheet onCreate`; en Destino va en gris, `createTone="neutral"`: ahí lo
  que se espera es «Mover»). Antes eran «Organizar» y un «+» en gris: se leían como una sola cosa (Apple,
  Toolbars: «Keep actions with text labels separate») y el «+» se perdía. Jev: crear más rápido 63 % (solo
  «+» en naranja 34 %, «···» y «+» 2 %, lo de antes 1 %); se entiende sin probar 79 %. «Organizar» salió:
  organizar varias se abre desde el «···» de cada lista, «Seleccionar varias», que entra con esa lista
  elegida (los mismos toques; elegir varias se necesita 1.4 de 4). Un «···» arriba con una sola opción
  escondía lo que trae (Apple, Pull-down buttons). Mapas de Apple hace lo mismo: crear guía arriba y
  borrar desde el «···» de cada guía. El «+» de «Agregar a una lista» en la ficha no cambió.
- **La nota de cada lugar** va en su fila: entre comillas, como la ve quien abre la lista, o «Agregar
  nota» en gris, y se escribe ahí mismo. Con VoiceOver, desde las acciones de la fila («Escribir
  nota»).
- «+ Agregar lugares» va en texto naranja (`TextButton icon`), sin botón grande (Parco: «chafa»);
  «Ver en el mapa» pasó al «···».
- **Agregar lugares** (`app/agregar-lugares/[id].tsx`, opción A, como Spotify y Apple Music): pantalla
  completa que sube desde abajo, el buscador de siempre y, sin buscar, «vistos hace poco» y «los que
  sigues». Tocar un lugar lo agrega en ese momento (el marcador se llena en tinta, como en la ficha,
  con el golpecito de elegir) y tocarlo otra vez lo quita; «Listo» regresa sin confirmar nada. Busca
  por nombre, colonia o giro: primero los que empiezan como escribiste y luego los más cercanos.
- **La nota publicada** (`components/clamped-note.tsx`, `ClampedNote`): en la lista de alguien, 17 en
  regular con sus párrafos a 12 y «… más» a los seis renglones, que la abre ahí mismo; en el índice de
  listas del perfil, dos renglones sin abrir. Mide cada párrafo con una copia invisible y nunca deja
  viuda. Mientras escribes, los párrafos se ven como los escribes, como en Notas: un campo de React
  Native no separa párrafos.
- El servidor acepta 5000 y 2000 con la migración 20261225120000 (antes, 240 y 300).
Lo cuidan `library-controls.test.cjs`, `data-sync.test.cjs`, `community-flows.test.cjs` y
`push-navigation.test.cjs`.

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
  cerrarlo, al desplazarte o solo a los 4 s (desde el 24 dic; con VoiceOver se queda); quitarla no
  dice nada.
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
- **Mientras se mueve** (entra, se va o sigue al dedo) lleva las esquinas del teléfono
  (`Radius.phone`, 44) y el contorno de lo que flota (`Edge`), como el panel de Claude (Parco,
  25 dic 2026, opción B de `docs/design/deslizar-de-lado-2026-12-25.png`): en oscuro la sombra sola
  no se veía y no había división. Quieta, vuelve a ser recta y nada se recorta. Regresar sigue
  siendo desde la orilla: desde cualquier parte chocaría con lo que se desliza de lado adentro
  (sus lugares, las fotos de una reseña).
- **Nada se queda esperando** (QA de Parco, 25 dic 2026: «se quedan un tanto lentas… el contorno se
  queda ahí un poco y luego se quita»): el resorte de Apple tarda 0.82 s en darse por terminado y
  desde 0.66 ya se ve en su lugar. Ahora termina a menos de un punto y a menos de 20 pt/s (`rest`), el
  contorno se desvanece en el último décimo del camino (aparece igual al despegarse) y, al soltar,
  regresar o quedarse sigue con la velocidad del dedo, como iOS. Soltar para quedarse termina en
  0.29 s y no en 0.49.
- La ficha sigue subiendo desde abajo encima del mapa y se cierra jalando hacia abajo, como las
  hojas (Parco, 25 dic 2026, decisión 2 de `docs/design/decisiones-pendientes-2026-12-25.png`): se
  decide al soltar, a los 64 o con un jalón rápido (`shouldDismissSheet`), y sin vibrar. Antes se
  cerraba a los 93 con el dedo encima y vibraba: si jalabas para ver la foto y te arrepentías, ya se
  había ido.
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
  («Se acabó algo») o, sin publicar, lo de la última vez con «Usar el último menú» y «Hoy no abro»;
  «Hoy cierras» si avisaste; «Para hoy» (contestar reseñas, compartir el menú la primera semana,
  dejar listo lo de mañana con `nextPublishSlot`); «Lo de hoy» con usuarios; «A qué hora te
  abren» (la gráfica de arriba, 22 dic, y «Cuándo hay más interés», gratis en el arranque;
  RPC `business_today`, migración 20261220120000).
- **Hoy como tablero** (Parco, 27 dic 2026; still `docs/design/hoy-tablero-2-2026-12-27.png`, idea de
  los tableros de @divan_raj): el número en Neue Montreal regular de 56 (`Type.metric`) con «personas»
  en gris, el cambio en una pastilla teñida de acento («↑ 34 %») y «contra 64 de un domingo normal»;
  seguidores, me gusta y reseñas sueltos, sin recuadro; «Hoy / Semana» arriba a la derecha
  (`Segmented`); en Semana, «Tu semana» (`components/week-bars.tsx`, barras con la pasada detrás; la
  línea con área pide react-native-svg y un build) y, al final, «Tu constancia»
  (`components/constancy.tsx`): 20 semanas en círculos, de menos a más gente, gris sin menú, con días
  seguidos (los que cierras no rompen la racha), menús publicados y tu mejor día. RPC
  `business_days` (migración 20261227120000), reglas en `lib/business-days.ts`. Mes y año, después.
- **Sin publicar, «Tu menú» primero** (Parco, 28 dic 2026, opción del still
  `docs/design/que-hay-hoy-2026-12-28.png`): si hoy no has publicado, no avisaste «Hoy no abrimos» y no hay
  nada programado, debajo de la fecha va «Tu menú» y luego «Tus números» con el número grande de siempre.
  Publicado, programado, cerrado o sin poder leer el menú, el orden de siempre (`menuGoesFirst`,
  `lib/business-today.ts`).
- **Hoy unificado** (Parco, 27 dic 2026, opción B de `docs/design/hoy-unificado-2026-12-27.png`): «Tu menú» es
  un renglón con sus fotos en un montoncito de 44 (`MenuPile`) y sus acciones en texto («Se acabó algo» ·
  «Compartir»; sin publicar, «Usar el último menú» en acento · «Hoy no abro»); las fotos ya no mandan. «Para
  hoy» y «Lo de hoy» van en un solo bloque, «Lo de hoy»: «Te faltan **2 cosas**», cada pendiente con su
  circulito y su acción en texto, y luego lo que pasó con las caras; sin recuadros ni flechas. La gráfica
  se llama «Cuándo te buscan» («A qué hora te abren» se prestaba a albur) y su titular anima a la acción
  según el día (`hourNudge`, `HoyMoment`): sin publicar, «Publica antes de las 12:00 y te encuentran a
  tiempo»; publicado, «Tu menú ya está: llegas a tiempo»; con algo agotado, «Marcaste lo que se acabó: nadie
  llega en balde»; programado, carta fija (no cambia a diario) y cerrado, cada uno lo suyo. Nunca regaña.
- **El «+»** abre el menú anclado (`ActionSheet`): Menú de hoy · Foto del menú · Aviso · Promoción.
- **El menú de hoy parte del último, en el editor** (Parco, 21 dic 2026; Jev: 77 % cambia así un
  precio y un guisado). Una sola puerta, `openLatestMenu` (`/menu-editar?desde=ultimo`,
  `latestMenuSeed`): «Menú de hoy» del «+», «Usar el último menú» de Hoy y de Crear, tu ficha sin
  menú de hoy y el aviso de publicar. Quitas lo que no hay, corriges un precio o un nombre ahí
  mismo y escribes lo nuevo; si hoy ya publicaste, se cambia en su lugar. «Deja listo lo de
  mañana» abre una copia del de hoy para el siguiente día que abres (`para=manana`, `menuCopy`,
  la hora de `nextPublishSlot`): arriba «Sale solo mañana…» y el botón en acento dice
  «Programar», así nunca se publica encima del de hoy. Sin ningún
  menú (el primero o porque borraste todos), el editor abre vacío, el «+» dice «Menú nuevo · Platillo por
  platillo» (`hasLatestMenu`) y Hoy, «Crear menú», que lleva a Crear; nunca «primer» (25 dic 2026). Se quitó la lista para
  palomear (`app/menu-hoy.tsx`, `lib/dish-library.ts`; en git, commit ddee9a2): no dejaba
  corregir nada. Lo cuida `scripts/tests/hoy-negocio.test.cjs`.
- **Menús**: solo la colección. El que ven hoy va solo, en el primer grupo («Lo que ven
  hoy», 6 dic 2026), y los demás por periodo; el «···» de organizar es uno para toda la
  lista y va en la etiqueta del primer grupo. Lo de cada menú, en su fila (deslizar o
  mantener presionado), como iOS. Un menú que no se ve hoy lleva «Usar para hoy» (28 dic 2026): abre
  el editor con ese menú, sin lo que se acabó aquel día, y se publica desde ahí. Se quitó
  «Publicar hoy así», que lo publicaba de un toque sin verlo, y «Editar menú» quedó en «Usar para hoy».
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
  servidor sin uso y cerradas a la app (28 dic, `20261228150000`).
- Vistas, visitas y eventos tienen topes por red y por lugar, además de los del aparato
  (misma migración): el id del aparato se puede inventar.

## Dónde vende en la ficha y el mapa (Parco, 2026-12-04)

- **En el servidor (28 dic, `20261228150000`):** la calle de quien vende solo a domicilio
  vive en una tabla que nadie lee (`negocios.direccion` queda vacía y regresa al cambiar de
  modo); su equipo la pide con `negocio_datos_privados`, igual que su CLABE. La ficha pide
  la cuenta hasta que se abre «Transferencia» (`patio_transfer_account`, de un negocio a la
  vez); lo público es solo `transfer_disponible`.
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
- **Su historia (Parco y Jev, 28 dic 2026; `docs/design/historia-del-lugar-2026-12-28.png`,
  `docs/research/jev-historia-2026-12-28.json`):** si el negocio la escribió, «Abrió en 1998 ›» lleva
  la flecha de la derecha y abre `app/historia/[id].tsx` desde la derecha: «Desde 1998», el lugar y
  una nota con sus años como subtítulos y fotos de orilla a orilla (sin año, el renglón dice «Su
  historia»). Se escribe en «Editar mi negocio» → «Tu historia» (`app/historia-editar.tsx`), como Divan:
  se escribe sobre la página como se verá, sin cajas, y se guarda sola (600 ms, al salir y en segundo
  plano; si falla, «No se guardó tu último cambio. Reintentar.»). «+ Año» y «+ Foto» dejan su
  renglón para seguir; un año borrado se va solo y una foto se quita al tocarla. Topes: 30 bloques,
  6 fotos de unos 150 KB (1200 px, 0.72; las que quitas se borran), 2000 letras por párrafo y 8000 en total, también en el servidor. Jev: la nota da menos flojera (97 %) y más ganas de ir (74 %); por años se lee
  con más gusto (60 %), por eso los años van opcionales dentro de la nota. Nunca se pide en el alta
  ni en Hoy. `negocios.historia` con `tiene_historia` (migración 20261228190000).
- **Editar mi negocio, una página corta** (Parco, 28 dic 2026, opción B de `docs/design/editar-negocio-b-2026-12-28.png`):
  «Editar negocio» con «Listo» en acento arriba (guarda y regresa; sin cambios, solo regresa; si falta algo, lo dice), sin un
  texto de ayuda. La foto se toca para cambiarla y el logo de 64 va encima de ella (`BusinessLogoPicker badge`), como la foto de
  un perfil. Tu negocio (nombre, tipo, descripción, «Abrió en», dirección), Tu historia, Dónde vendes en una fila que abre su
  pantalla (`app/donde-vendes.tsx`), Horario con su resumen que abre el editor ahí mismo (`collapsible`: los días y una sola hora
  para todos hasta «Otra hora algún día»; el alta usa el mismo editor, abierto), Cómo cobras con sus símbolos y circulitos de
  siempre, la cuenta para transferir y Contacto. «Tu menú» (cada cuándo te recordamos) salió: lo pone el tipo de lugar
  (`defaultRitmo`). Correo y cerrar sesión viven en Ajustes → Tu cuenta.
- **Tipo de lugar** (Parco, 28 dic 2026): se cambia en «Editar negocio» → «Tipo de lugar» (`app/tipo-lugar.tsx`), con el
  selector del alta (`components/business-type-picker.tsx`, hasta tres), dos veces cada 14 días como el nombre; lo cumple el
  servidor (`protect_business_identity`, `negocio_type_history`, migración 20261228210000). Antes se pedía a soporte y el
  servidor ignoraba el cambio sin avisar.
- **Revisión del 28 dic** (`docs/design/revision-pendientes-2026-12-28.png`): en Semana un día sin visitas es un cero y solo
  los días que tu horario cierra salen aparte («los domingos descansas»), nunca «cierras»; la vista previa sin menú usa
  `EmptyState` con «‹» y su enlace es «Ver en tu ficha» (abre Mi Patio); la ficha sin menú le dice a quien visita «Aquí sale
  su menú de hoy. Todavía no lo publica.»; «Se acabó» pone el menú en sus grises, sin opacidad; el Mapa sin red enseña el
  aviso con «Reintentar», que no se va solo (`Toast persistent`).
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
- **El horario abierto se queda con el día y su hora** (Parco, 25 dic 2026: «ya no le movamos al
  hueco»; `docs/design/horario-hueco-2026-12-25.png` y `…-casos-2026-12-25.png`): se probó llenar el
  aire entre los dos con lo que suele haber ese día, en su columna o con un ícono. Jev
  (`docs/research/jev-caras-horario-2026-12-25.json`): el hueco molesta 1.5 de 4; a los negocios
  les preocupa 2.4 de 4 que diga «pozole» un día que no hay. No reabrir.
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
- La tiendita regresa al Mapa de abajo buscando el lugar (`openMap` de `lib/open-map.ts`, con
  `buscar` y `vez`: lo mismo que tocar el Mapa abajo, ver «Revisión general»; con `navigate` se abría
  otro Mapa encima de la ficha, enmarcado y sin buscador, QA del 22 dic 2026): el buscador a la vista
  con el nombre y sin teclado, y el mapa encuadra todas sus sucursales. Desde tu ficha (Mi Patio es
  pestaña), el Mapa entra encima: es el único `push` a una pestaña que permite la prueba.
- Sin mapa en grande dentro de Patio ni ruta dibujada (16 dic 2026): Parco sintió esa pantalla a
  medias; se borraron `app/mapa/[id]`, `lib/route.ts`, `lib/travel.ts` y `modules/patio-rutas`
  (siguen en git, commit 71d58db).
- Dónde está la persona se sabe una sola vez para toda la app (`lib/use-known-location.ts`).
- Todas las sucursales comparten menú, horario y reseñas.
- Lo que dice Patio y no el negocio («Se acabó por hoy») usa la misma `NoticeCard` en gris
  (`system`): Jev, 15 dic, 94 % lo distingue así del naranja del negocio.
- Un vínculo de texto con flecha (› o ⌄) lleva la flecha de 12; la flecha de una fila, 16. La
  que apunta abajo abre ahí mismo; la de la derecha lleva a otro lado (como Apple).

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
- `TextButton` (Parco, 25 dic 2026, contraste de pesos; `docs/design/botones-de-texto-pesos-2026-12-25.png`):
  toda acción en texto, sin fondo. El peso dice cuál importa: `accent`, seminegrita en naranja, la que
  se espera ahí (una por barra o aviso: «Listo», «Crear», «Nueva lista», «Compartir como imagen»); `neutral`, normal
  en gris, las demás («Cancelar», «Limpiar», «Ahora no», «Todos»); `danger`, normal en
  rojo, lo que borra («Salir del equipo», «Eliminar este lugar»). 16 sola o en la barra de arriba; 15
  en un renglón, un aviso o la letra chica. `onDark` sobre la foto de la entrada y la bienvenida. La
  que vive dentro de otra pieza (la rueda de «Quitar») toma su letra de `textButtonText`. Antes cada
  pantalla dibujaba la suya: para lo mismo había 3 tamaños, 2 pesos y 5 colores. Se quedan en 13 y
  en su renglón «Cancelar» del campo de comentario y «Ver en el menú» de la foto de una reseña.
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
- `TileEdge` (`components/patio-identity-icon.tsx`, 28 dic 2026): el filo de un logo o una foto va encima de la
  imagen; con el borde en la misma vista se asomaba el blanco de atrás del logo (el FD azul de «Una lista», en oscuro).
- `PlaceRow` + `usePlaceActions(removal?)`: la fila de lugar y sus gestos. «Dejar
  de seguir» confirma en toda lista.
- **Lo de hoy en la fila** (Parco, 28 dic 2026, opción del still `docs/design/que-hay-hoy-2026-12-28.png`):
  bajo la colonia, un renglón de 15/20 en hasta dos líneas (`patioTodayLine`, `lib/patio-card-info.ts`): con
  menú publicado, la frase de «Tu menú» en tinta (`dishesLine`, `lib/dishes-line.ts`; sin punto: el recuadro ya lleva
  el de abierto y se veían dos verdes); con pura carta,
  «Carta · …» en gris; sin nada, «Todavía no publica hoy» y, si por horario no abre, «Hoy no abre», en tenue.
  VoiceOver lo dice. No va en la cuadrícula, en las filas de una lista ni en el resultado de un platillo.
  Patios agrupa «Con menú hoy», «Con carta», «Todavía sin publicar» y «Hoy no abren» (orden «Con menú
  primero»); los resultados del Mapa siguen ese orden sin etiquetas (`lib/place-groups.ts`).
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

## Carga de fotos: del tamaño en que se ven (31 dic 2026)

- Toda foto remota va con `expo-image` y `cachePolicy="memory-disk"`, y su dirección pasa por
  `sizedPhoto` (lib/photo-size): un recuadro de 44 no baja una foto de 900.
- Los recuadros de la lista se adelantan al llegar los lugares y la foto de la ficha al tocar la
  fila (lib/photo-prefetch); las botánicas de casa, al arrancar (lib/hero-photos).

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

## El editor del menú (skill `editor-menu`)

Lo del editor (`menu-composer`, `board-drag`, `swipe-row`, Crear, Seleccionar, Publicar y
Programar, la lectura del pizarrón y su historia) vive en `.claude/skills/editor-menu/SKILL.md`:
leerlo antes de tocar esas piezas. Lo que nunca se pierde:
- Las vistas en el camino del dedo (renglón, envoltorio, tarjeta, sección) llevan
  `collapsable={false}` desde el principio: quitarlo o agregar estilos de arrastre a una vista sin
  él cancela el arrastre en iOS. No quitar `blocksExternalGesture` ni la capa `TapToEdit`.
- Nunca «publicar igual que ayer» de un toque, nunca manijas de arrastre, y el tachado de «Se
  acabó» se queda (decidido 23 nov).

