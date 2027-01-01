---
name: editor-menu
description: Decisiones y medidas del editor del menú de Patio (menu-composer, board-drag, swipe-row, crear, seleccionar platillos, publicar/programar, lectura del pizarrón). Úsalo antes de cambiar cualquier cosa del editor o de Crear.
---

# El editor del menú — decisiones de Parco

(Movido de `components/CLAUDE.md` el 24 dic 2026 para que no cargue en cada sesión.)

## La luz de atrás en el editor (Parco, 31 dic 2026)

En oscuro y con «Brillo», el editor lleva `BackLight` (también al leer una foto): las secciones pierden el negro del
lienzo (`cardLit`) y `SwipeRow` solo pone su fondo al deslizar. La copia que arrastras sigue opaca: pasa encima de los
demás platillos. «Brillo» apagado la quita.

## Editor: todo arriba, en una sola barra (Parco, 2026-12-01)

«‹» · «···» · Programar · Publicar. «···» trae Vista previa y Seleccionar platillos (con
dos o más). Un menú nuevo para otro día (lo de mañana) lleva un solo botón, «Programar», en
acento (21 dic 2026). Ya no hay renglón «Guardando… / Guardado / Sin publicar»: el borrador se
guarda solo y no se anuncia (Parco: «que no exista guardar»). Solo se dice lo que importa:
«Lo ven hoy», «Cambios sin publicar», «Programado · …» o «No se pudo guardar el borrador».
La etiqueta «Nombre del menú (opcional)» se queda por ahora (Parco: «déjalo»).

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
