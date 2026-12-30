# Patio — sistema de diseño vigente

Actualizado el 2026-12-29 (con los cambios del 28 dic 2026). Sustituye los valores y contratos anteriores de
este archivo. Fundamentos: [ESSENTIAL_DESIGN_PRINCIPLES](design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md).
Alcance y verificación: [auditoría de diseño](DESIGN_AUDIT_2026-10-10.md) y
[ajuste de distribución con referencia Uber](UBER_LAYOUT_REFINEMENT_2026-10-10.md).
Refinamiento posterior de verificación, estrellas y panel de Mapa:
[estabilidad de tarjetas](CARD_STABILITY_2026-10-10.md).
Agrupación compacta y botón de ubicación, con versión anterior guardada:
[ajuste reversible](COMPACT_CARDS_LOCATION_2026-10-10.md).
Estrella única, colonia/distancia y comparación de nombres en cuadrícula:
[ajuste final de tarjetas](SINGLE_STAR_CARDS_2026-10-12.md).
Contrato posterior de columnas y elipsis, tras auditar Uber Base/Material:
[columnas estables](CARD_COLUMNS_AUDIT_2026-10-12.md).

## Cambios del 28 dic 2026: letra, firma, hojas, vacíos y gráficas

Manda sobre lo que diga distinto el resto de este archivo; lo reemplazado queda
marcado como historia.

### Letra combinada

- **Editorial New** (`Fonts.editorial`, en regular; la itálica es la voz de alguien),
  para lo que se cuenta: el nombre del lugar y de una lista, su historia, la
  bienvenida y la firma. Desde 21 y siempre por `Type`: `celebration` 44/54,
  `story` 32/40, `storyTitle` 26/33, `storySection` 21/27. Sin `fontWeight` ni
  `letterSpacing`.
- **Neue Montreal** para lo que se usa: títulos de pantalla y de sección en
  seminegrita, datos, menús, botones y todo número (los grandes en regular).
- Títulos grandes con `headline()` (`lib/typography.ts`): ningún renglón termina en
  «y», «de» o «la» y la última palabra nunca va sola. El resto, `noWidow()`.
- Monument salió de `Fonts`.

### Firma y marca

- La firma es el logo con «Descubre qué comer cerca de ti.»: entrada, acceso del
  negocio y hojas del menú.
- El manifiesto cierra con «Patio saaaabe.». La dirección y el @ siguen siendo
  patiosabe.
- Sale el par «¿Qué hay hoy?» / «Saaaaaaabes.» (la frase ya tiene dueño en Colima).

### Hojas del menú para WhatsApp

Sustituyen al póster largo (`PosterPages` en `components/menu-poster-card.tsx`;
reglas puras en `lib/poster-pages.ts`; prueba `scripts/tests/poster-pages.test.cjs`;
still `docs/design/poster-hojas-firma-chica-2026-12-28.png`; detalle en
[components/CLAUDE.md](../components/CLAUDE.md)).

- 9:16 (360 × 640; 1080 × 1920 en imagen), compartidas juntas como álbum.
- La fecha primero y fija; el número de hoja en naranja solo si hay más de una.
- Portada con foto o logo de 56, nombre en Editorial 44 → 32 → 26, colonia y
  horario del día.
- Firma abajo de la última, a 32 de la orilla, en 11/14 con el logo de 10, sin
  enlace ni @.
- Nada se corta. No crecen con la letra grande; VoiceOver lee cada hoja completa.

### Piezas

- `TileEdge` (`components/patio-identity-icon.tsx`): el filo de un logo o una foto va
  encima de la imagen, sin mover nada.
- `Segmented`: 32 de alto, esquina 8, riel gris, se toca en 44.

### Un solo vacío

`EmptyState` (`components/empty-state.tsx`): al centro, ícono delgado en gris, un
renglón de 21 que dice qué va a salir ahí, en positivo («Aquí se guardan tus
menús.»), y la acción en texto naranja si la hay. Sin cuadro ni botón grande. En
pantalla completa, al centro de lo que queda entre el título y la barra de abajo;
dentro de una pestaña o bajo un buscador conserva su alto. Lo que vive en una caja
va a la izquierda, a dos tonos. Sin red, `LoadError`.

### Interfaz sin color en las gráficas

- En las dos gráficas, la constancia y «Lo que más gustó», lo que cuenta cuánto va
  en tonos de la tinta (`INK_STEPS`, `tint` en `lib/colors.ts`); un día normal en
  `INK_USUAL`.
- El acento solo en lo de ahora: la hora actual con «ahora» encima, hoy en la
  constancia y el platillo que más gustó.
- Titulares a dos tonos (contexto en gris, dato en tinta) y sin negritas. La
  pastilla del cambio en gris con la flecha en acento.
- Una barra por hora, de la mitad de su hora y esquinas de 4. Nada en blanco puro.

## Un solo sistema (28 y 29 nov 2026)

Manda sobre cualquier otra medida de este archivo. Se ve en el brandbook
(`artifacts/patio-sistema.html`, partes 2 a 4: Fundamentos, Patrones y Componentes); decisión y excepciones en
[HOMOLOGACION](HOMOLOGACION_2026-11-28.md) y, para botones, esquinas, contorno y aire,
[BOTONES_Y_ESQUINAS](BOTONES_Y_ESQUINAS_2026-11-29.md); números en `lib/theme.tsx`; lo
cuida `scripts/tests/interface-system.test.cjs`.

- **Columna:** margen 16, adentro 12, recuadro 44, aire 12: el recuadro lleva 12 por los
  cuatro lados. El texto de toda fila empieza en 84; la etiqueta del grupo, en 28. Con
  letra grande el recuadro crece hasta 57 y la columna con él.
- **Vertical:** fila 12 y 12 (68; sin recuadro, 52 y el texto en 28). Etiqueta a 8
  de su caja y a 24 de lo de arriba. Fin de pantalla, 32.
- **Espacio:** 0, 1, 2, 4, 6, 8, 12, 16, 24, 32 y 48, en toda la app.
- **Mapa y buscador:** buscar de 50 a 16 de los lados y a 8 de la barra de estado; filtros
  de 40 a 6, donde mismo que en Patios. Pin 26 (toque de 40), grupo 32 (48). Hoja de
  esquina 26 con la misma caja y la misma fila; tres resultados a la vista.
- **Editor:** las mismas medidas, sin cajas: foto en 16, texto en 72, renglón de 68, 32
  entre secciones y 24 a su primer platillo; título 21, platillo y precio 16, precio de la
  sección 17, descripción 13.
- **Ficha:** portada de 320 con la hoja 26 encima; 24 entre secciones y 12 entre platillos;
  misma letra que el editor; cajas de 18 con 12 adentro; mapa de 92; reseñas a 32.
- **Entrada y bienvenida:** margen 28 (`Layout.brand`), botón de 50 en vidrio, foto de
  esquina 26 con su tarjeta de 18 a 8.
- **Caja:** superficie, radio 18 y contorno de 1 pt (`line`, 12 %), sin sombra; también
  en hojas y en los resultados del Mapa. Sin líneas entre filas. Se arma con `Group`; si
  se toca entera, `BoxButton`; si va en color, sin contorno.
- **Fila:** se ilumina al tocarla (`fill`, a 6 de la caja y del recuadro, esquina 12). Lo
  elegido se queda iluminado con texto e ícono en acento; el peso no cambia.
- **Esquinas:** lo que se toca, su alto ÷ 4 (50 → 12.5, 44 → 11, 40 → 10, 36 → 9, 32 → 8,
  24 → 6); lo que contiene, hoja 26, caja y menú 18, lo iluminado y toda foto 12. Siempre
  `borderCurve: 'continuous'`. Redondos: personas, círculo de elegir, interruptor, puntos
  e insignias, mapa, vidrio flotante, barra de abajo, avisos que flotan y cámara.
- **Contorno:** 1 pt en caja, campo suelto, buscador, filtros y opción sin elegir. Lo que
  flota (`Edge`, `floatingEdge`): blanco 20 % de 1 pt en oscuro, negro 20 % y un filo en
  claro. Botones y recuadros, sin contorno.
- **Un gris** (`fill`): segundo botón, riel, fila tocada o elegida, sección actual,
  pestaña elegida, campo adentro de una caja y botón apagado.
- **Letra** (la marca Monument se reemplazó el 28 dic 2026 por la letra combinada;
  ver arriba): 44/54, 32/40, 26/33, 21/27 en Editorial; 32/39, 26/32, 21/26; 17/22, 16/21, 15/20, 13/18, 12/16, 11/14. El
  14 desapareció. En negritas, el nombre de algo; en normal, una opción. Un dato
  largo (correo, cuándo vence) va en su renglón (`detail`).
- **Íconos:** 22 recuadro, 20 barras y controles, 16, 14, 12 y 32 en vacíos.
- **Botones:** `Button` de 50 y 12.5 (los dos de una pantalla, igual); `CompactButton`
  de 36 y 9 con área de 44. Elegir: `Chip` y `DayDots` de 44 y 11, `Segmented` de 32 y 8 en riel, con área de 44 (como iOS, 28 dic 2026).
  Campo suelto 50 y 12.5 con etiqueta 13/18 a 6; adentro de una caja, `Field`.
- **Hojas:** radio 26, agarradera 36 × 4, cabecera de 44, velo 25 %, se arrastran.
- **Gestos en toda lista:** tocar abre; deslizar, «Más» y lo que quita (confirma);
  mantener 0.5 s, el menú de la fila; jalar actualiza. Con VoiceOver son acciones.
- **Al tocar:** la fila se ilumina; controles 0.7 y botones con fondo 0.85. **Movimiento** 200 ms y un resorte. Un vacío
  (`EmptyState`) y un «Reintentar» (`LoadError`, `RetryLine`).

## Identidad y agrupación

Patio conserva su identidad local, editorial, botánica y sobria. La firma es el
logo con «Descubre qué comer cerca de ti.». Foodie y Fondero tienen
tareas y contenido propios; las tareas equivalentes comparten componentes.

> Reemplazado (28 dic 2026): «El par «¿Qué hay hoy?» / «Saaaaaaabes.» permanece
> íntegro».

La proximidad agrupa nombre y colonia/distancia, y etiqueta y campo. El precio
tiene una posición estable a la derecha para comparar lugares.
Los grupos se separan con espacio. Evitar bordes, placas y títulos que
repitan información. Una acción prominente por pantalla, controles
secundarios neutros y selección inequívoca.

## Colores

Fuente: lib/colors.ts, lib/theme.tsx y lib/fondero-palette.ts.
No copiar una paleta antigua a una pantalla.

| Rol | Claro | Oscuro |
| --- | --- | --- |
| Fondo | #F8F8F5 | #0A0B0D |
| Superficie | #FFFFFF | #1B1C20 |
| Superficie secundaria | #F6F4EE | #24262C |
| Texto principal | #111214 | #F8F8F5 |
| Texto secundario | #4A4A47 | rgba(248,248,245,0.7) |
| Texto discreto | #8A8A85 | rgba(248,248,245,0.5) |
| Acento | #F2612F | #FF6A3D |
| Borde | rgba(17,18,20,0.08) | rgba(255,255,255,0.10) |

Naranja: acción prominente, selección y navegación activa.
Disponibilidad, el semáforo del horario (tokens `open`, `closing` y `closed` del tema, 24 dic
2026): verde abierto (#15803D claro, #30D158 oscuro), ámbar cuando cierra en 30 minutos o menos
(#B88600 claro, #FFD60A oscuro; la fila siempre dice «Cierra 19:00», así el color nunca va solo) y
gris cerrado (`textMute`). Sin rojo: el rojo es lo que borra. El verde de antes, #1F9D55, tenía la
claridad del gris y con daltonismo eran el mismo punto (ΔE 5.7 contra 10.5 de hoy).
No usar verde para «tiene menú». Accesibilidad comunica el significado.

## Tipografía y texto

Editorial New en lo que se cuenta y Neue Montreal en lo que se usa, con todo
número (600 o más se dibuja Semibold); ver «Letra combinada».

> Reemplazado (28 dic 2026): Monument (`Fonts.brand`) en títulos, nombres y
> números grandes, desde 20 pt.

 Los tamaños son los de «Un
solo sistema» y salen de `Type`. Precio: 16/21, negritas, cifras tabulares, a la
derecha.

300 se conserva donde se necesita una voz ligera; no se impone a todo el
cuerpo pequeño. No reducir texto para forzarlo dentro de un botón. Usar
alturas mínimas, padding y crecimiento. Campos con etiqueta persistente.
Copy editorial por noWidow(); no insertar saltos manuales en nombres.

## Tarjetas de lugar

PatioCardInfo, PatioIdentityIcon y patioCardAccessibilityLabel comparten
jerarquía en Guardados, resultados de Mapa, Vistos y colección privada.
La colección pública no inventa métricas que su consulta no obtiene.

> **Corregido 2026-11-08 (ley de casos de largo, `CLAUDE.md`):** ningún dato
> de la tarjeta se corta con «…» ni se esconde. Si no cabe, baja de renglón
> o a su propia línea; la fila crece. Casos: `docs/design/CONTENT_STRESS_CASES.md`.

- Nombre: completo, baja de renglón (lista y cuadrícula). El sello conserva
  su columna al final del bloque de nombre.
- Colonia: completa, con la distancia pegada al final por espacios duros
  («Jardines del Pedregal de San Ángel · 12.4 km»); baja de renglón si no
  cabe. Sin giro ni categoría. Si falta, no sustituirla con «CDMX», una
  categoría o una colonia inferida.
- Lista: nombre a la izquierda y precio a la derecha en la cabecera. Con
  letra grande en ancho menor de 600 pt, el precio pasa debajo y mantiene
  alineación derecha.
- Precio (auditoría 2026-11-08): **uno solo, el típico**, nunca el rango del
  más barato al más caro (sus extremos suelen ser un agua y un platillo para
  compartir). Es el «Precio del menú» si el negocio lo puso; si no, el precio
  de en medio de su menú sin bebidas ni extras (salvo que sean la mayoría,
  como en un café). Siempre es un precio real del menú; el rango completo lo
  dicen el menú y VoiceOver. «Ordenar por precio» usa el mismo número. Un
  precio publicado como rango (datos viejos) se ve completo y parte después
  del guion si no cabe. Sin «Ver precios» ni cifras recortadas.
- Calificación y cierre: la calificación («4.5 (1.3k)») nunca se encoge; el
  cierre ocupa el resto y baja de renglón. Con letra grande el cierre pasa
  a su propia línea.
- El precio reserva 84 pt × fontScale en lista (28 nov; antes 112, para que el
  nombre quepa junto al recuadro de 44). La verificación tiene una
  columna independiente de 16 pt al final del bloque de nombre, reservada
  también cuando no hay sello. El nombre ocupa el ancho restante; nombre
  corto, largo o precio distinto no desplazan el sello.
- Grid: precio arriba a la derecha, junto al recuadro. Esa fila
  reserva el alto del recuadro; debajo hay tres líneas de texto: nombre,
  ubicación y calificación/cierre. Las reservas escalan con la letra.
- Ficha: nombre completo; la línea de datos del encabezado lleva calificación, distancia y precio junto a seguidores (si no cabe, baja a su línea). Dirección y colonia completas van bajo el mapa.
- Guardados pasa a una columna con fontScale > 1.4 o si las dos columnas no
  dejan 140 pt × fontScale de contenido y 24 pt de padding por card.
  No fijar una altura total.
- Ubicación: «colonia · distancia», sin flecha. Separador solo si ambos datos
  existen. Colonia larga con elipsis; conservar legible la distancia. El
  componente es compartido por cards y ficha. Sin permiso ya concedido o
  coordenadas válidas, omitir distancia sin pedir ubicación al abrir la ficha.
- Una estrella junto al promedio público. Si hay calificación propia conocida,
  usar naranja para indicar participación; sin ella, estrella neutra. El número
  sigue siendo el promedio público; no reemplazarlo por el voto propio.
  Accesibilidad nombra ambos datos cuando existen. Sin segundo número ni estrella.
  Lista muestra conteo de reseñas compacto; grid lo conserva en accesibilidad y
  ficha para dejar espacio al cierre. La estrella es información; la fila abre la ficha.
- Nombre, ubicación y métricas son tres filas estables. Reservar ubicación
  aunque falte el dato. Cada texto compacto ocupa una sola línea; los campos
  secundarios usan elipsis si no caben, manteniendo la información completa
  en accesibilidad. No usar flexWrap dentro de estas filas.
- Cuando está abierto y tiene horario fiable: «Cierra HH:MM» a la derecha
  del grupo de calificaciones; turno publicado de 24 h: «Abierto 24 h».
  En grid, promedio sin conteo visible y cierre comparten la tercera línea.
  Las medidas de la cuadrícula permiten reorganizar a una columna con letra
  grande. Cerrado/sin horario: omitir la hora.
- Sin «Menú de hoy» ni «Sin horario» como líneas de metadata. Horario,
  publicación e inventario son conceptos independientes.
- **Recuadro de 44 pt** (28 nov; antes pin en caja transparente de 36), radio
  11 (un cuarto), igual en Patios, Mapa, Vistos y colecciones (`PatioIdentityIcon`) y del
  mismo ancho que el cuadrito de fecha de Menús. Adentro va el **logo** si lo
  subieron; si no, su **foto**; si no, el **dibujo de su tipo** (nunca vacío:
  una imagen que no abre cede a la siguiente). El logo va sobre blanco en los
  dos temas. Crece con la letra hasta 1.3. La portada de la ficha va sin logo.
- Un punto sólido de 7 pt en la esquina superior derecha del recuadro indica
  disponibilidad, sin placa, anillo ni contorno. Cierre próximo: faltan 30
  minutos o menos. Sin horario fiable: sin punto. Nunca sobre el glifo, junto
  al nombre ni en los pines del mapa.
- Horarios semanales en la ficha mantienen texto explícito por día.

En Mapa, deslizar los resultados hacia abajo conserva búsqueda y pines,
recupera la navegación cuando no hay teclado y permite reabrir con foco o
confirmar el término. El panel saliente no captura toques ni accesibilidad;
solo la transición actual puede retirarlo. Evidencia y límite de diagnóstico
nativo: [SEARCH_SWIPE_FIX](SEARCH_SWIPE_FIX_2026-10-10.md).

## Bibliotecas en cajas: Menús y Patios (28 nov 2026)

Una sola forma para las dos (decisiones y datos:
[MENUS_Y_PATIOS](MENUS_Y_PATIOS_2026-11-28.md)). Sin título de pantalla.

- Margen 16 para las cajas (superficie, radio 18 y contorno) y 28 para
  etiquetas y contenido. Etiqueta `Type.label`, 24 arriba y 8 abajo; a la
  derecha, la cuenta (Patios) o los controles (la primera de Menús).
- Fila: recuadro de 44 a la izquierda, 12 de aire por los cuatro lados, texto en 84.
  Sin líneas entre filas: se ilumina al tocarla.
- Menús: cuadrito de fecha (`DateTile`), como hoja de calendario: día de la
  semana en lo de esta semana y este mes, mes en lo anterior; el de hoy en
  acento. Grupos «Lo que ven hoy», «Esta semana», «Este mes» y «Anteriores» con
  la misma regla (`menuPeriod`): «Este mes» nunca lleva un cuadrito de octubre.
  Sin nombre, «Menú del día». Segundo renglón: solo lo que el cuadrito no dice.
- Patios: «Abiertos ahora», «Cerrados ahora» y «Sin horario», A–Z adentro. Los
  demás órdenes, una sola caja con el nombre del orden y la cuenta. La hora se
  actualiza cada minuto y al regresar a la app (`useNow`).
- Deslizar: «Más» y «Eliminar» / «Dejar de seguir» (confirman). Mantener
  presionado: el mismo menú de la fila. Seleccionar varios: en «···» y en ese
  menú. Con VoiceOver, las dos son acciones de la fila.

## Barra de Mapa y Guardados

FoodieFilterBar: una fila **Abierto · Filtros · Listas · …**.
Tres casillas flexibles idénticas y un espacio fijo de 40 pt para acciones.
Mapa usa ese último espacio para «Centrar en mi ubicación». Guardados mantiene
los tres puntos. Sin scroll horizontal ni segunda fila.
Cuentas y títulos no cambian posiciones.

Ubicación: permiso al tocar, indicador durante la búsqueda y mapa centrado
al obtener coordenadas válidas. Si falla, conserva el mapa y permite reintentar;
si se negó el permiso, ofrece Ajustes. Oculta resultados conservando término
y pines, recupera navegación y muestra el punto de ubicación nativo.
No activar seguimiento automático de cámara ni permiso en segundo plano.

Abierto se activa con un toque, sin número. Mantener presionado permite
horario específico; etiqueta visible siempre Abierto. Filtros y Listas
resumen selecciones con insignias absolutas de notificación.

Paneles iniciales con título visible «Filtros» / «Listas»; la cabecera
identifica el contexto y agrupa cerrar y acciones. No reservar una fila vacía. Subpantallas identifican criterio o tarea: Tipo de lugar,
Pago, Destino o Nueva lista.

## Listas, selección y feedback

LibrarySheet, LibraryListRow, SelectionActions y RenameDialog son comunes.
«Todos los lugares» usa la misma selección izquierda que las demás filas.
Nombres largos: dos líneas, cuenta legible y nombre completo accesible.
Fijar usa chincheta y Desfijar, chincheta tachada; guardar usa marcador.
Renombrar usa lápiz sólido y añadir a una lista, carpeta.

Arriba de Listas, solo crear (Parco, 25 dic 2026; opción C de
`docs/design/organizar-listas-2026-12-25.png`): «+ Nueva lista» en acento, la
pieza de «+ Agregar lugares»; en Destino, en gris, porque ahí se espera «Mover».
Organizar varias se abre desde el «···» de cada lista («Seleccionar varias»),
que entra con esa lista elegida. Filtrar y organizar siguen separados: tocar una
lista filtra y su «···» organiza. Sustituye «Listas, Organizar y +» del 18 oct.

Mover requiere selección, origen inequívoco, destino y confirmación. Cuando
falta selección, la explicación aparece junto a las acciones. Fallos
conservan el trabajo y ofrecen reintento. Spinner solo durante trabajo real;
vacío solo tras consulta exitosa. No presentar una falla como lista vacía.
La fila de selección usa feedback de superficie al presionar y conserva
legible su texto; el estado seleccionado se muestra con el control izquierdo.

Ordenar Guardados: reciente, distancia, precio publicado ascendente,
calificación propia y alfabético. Desconocidos al final. Ubicación al elegir
distancia; negar conserva el orden previo. No suponer ticket promedio.

## Geometría y superficies

Márgenes 16–24 pt, separación interna 2–8 y entre grupos 16–32 según contenido.
Cards normales: radio 18; sheets: 26. Lo demás, en «Un solo sistema».
Controles: área efectiva mínima de 44 pt; ajustes mínimo 56 y listas 52,
permitiendo crecimiento. Iconos de navegación 18–22 pt, compactos 12–18.
Acciones de selección se reorganizan con letra grande; pills mantienen sus
posiciones. Formularios desplazables con teclado y safe areas.
El contenido reserva el alto de navegación compartido y 16 pt de separación;
con selección usa el alto real medido de la barra, no un margen fijo supuesto.
LibrarySheet limita su altura al viewport: editor dentro del scroll principal,
cabecera fija y footer con scroll propio cuando no cabe. No forzar 120 pt
por encima de un espacio disponible menor. Guardar/Mover sigue este criterio.
El panel filtrado del Mapa se extiende al borde físico: el área segura se
reserva dentro del contenido. El teclado usa el frame compartido para evitar
descontar dos veces adjustResize de Android. El detent medio suma las alturas
reales de las primeras tres filas; no multiplica la altura de la primera.

Contenido sobre superficies normales. Vidrio en navegación y capas
flotantes con fondo temático legible; reutilizar los valores por contexto
de los componentes. Cards de contenido y paneles inferiores sin sombra.
Menús y controles separados del fondo usan floatingSurfaceShadow: negro,
offset 0/4, radio 12, opacidad 0.08 claro / 0.14 oscuro, elevación 4.
Mapa, LibrarySheet y Guardar/Mover comparten sheetSurfaceTint para proteger
la lectura. Sus listas usan indicador de scroll nativo; eliminada la capa
ScrollEdgeFade de estos flujos y de Guardados/Menús porque añadía franjas.
Sin sombras naranjas repetidas en cada CTA. La
introducción conserva fotografía botánica y acciones de vidrio.

## Veracidad y protección

Plan explica Patio Gratis y disponibilidad futura de Pro. No simular compra,
precio, renovación o verificación adquirida sin implementación real.
Fechas visibles proceden de datos reales; datos sintéticos se limitan a DEV.

El bloque dayPriceField / dayPriceCurrency / dayPriceInput de
components/menu-composer.tsx conserva la geometría protegida en
[components/CLAUDE.md](../components/CLAUDE.md). Esta auditoría no lo edita.
Código y exportaciones no equivalen a aprobación visual ni lanzamiento.

## Referencias primarias

Las decisiones concretas anteriores son de Patio, orientadas por
[Layout de Apple](https://developer.apple.com/design/human-interface-guidelines/layout),
[Typography de Apple](https://developer.apple.com/design/human-interface-guidelines/typography),
[The details of UI typography](https://developer.apple.com/videos/play/wwdc2020/10175/)
y [Privacy de Apple](https://developer.apple.com/design/human-interface-guidelines/privacy/).
Apple no prescribe los tamaños, colores ni composición exactos de Patio.
La referencia Uber es [Base: List item](https://base.uber.com/6d2425e9f/p/96ccc3-list-item),
[States](https://base.uber.com/6d2425e9f/p/65ae6d) y
[Transitions](https://base.uber.com/6d2425e9f/p/312fab-transitions).
La posición concreta del precio y la elección de sheets son decisiones de Patio.

## Homologación Menús/editor — 2026-10-18

- Menús: «···» en un control de 40 pt, ícono de 20 y área táctil de 44, a la
  derecha de la primera etiqueta (Racha y Listas se quitaron, Parco 28 nov).
  **Grupos en cajas** con su etiqueta chica (28 nov, Parco; reemplaza las filas
  continuas sin cajas del 18 oct y del 22 nov): ver «Bibliotecas en cajas».
- GlassIconButton: superficie temática bajo el vidrio para distinguirse
  sobre fondos claros; intensidad 20 claro / 16 oscuro.
- Editor: navegación 40 pt, títulos de sección 14/20 y peso 700;
  grupos separados por 12 pt. Guardar es secundario neutro; Publicar
  naranja sin glow. Cápsulas de alto mínimo 50 que crecen con el texto;
  acciones pueden pasar a otra fila. Confirmación de guardado reserva espacio.
- Identidad genérica de lugar: pin (location-outline). Menús: libro
  (book-outline/book). Publicar mi menú: create-outline
  tanto en DEV como en acceso normal. Navegación y acciones usan Ionicons. Obtener/centrar
  ubicación: flecha (navigate-outline); Cómo llegar conserva flecha de dirección.
- El bloque protegido de precio del día permanece intacto.
- Validación visual en dispositivo pendiente; no equivale a aceptación móvil.

### Giros y detalle del mapa — 2026-10-25

Se conserva la galería original Ionicons en los giros. Por corrección explícita
solo Tacos y Elotes usan `taco` y `corn` de la fuente propia `PatioGiros`
(`assets/fonts/PatioGiros.ttf`), dibujados sobre la retícula Ionicons: 512,
trazo 32, puntas redondas, sin relleno. Fuentes SVG en `design-source/patio-giros/`;
regenerar con `scripts/design/build-patio-giros-font.py` (picosvg + fontTools).
Nunca mezclar glifos de otro pack: cambian grosor y relleno.
Mapa y onboarding mantienen sus metáforas anteriores para todos los demás
casos. `lib/business-category-icons.ts` centraliza esas dos excepciones;
navegación, listas y tarjetas genéricas no cambian.

Mapa: span de latitud mayor de 0.018 agrupa lugares como puntos **sin números**;
medio muestra puntos individuales; span hasta 0.006 muestra iconos del giro.
Un lugar seleccionado conserva su detalle individual mientras no se agrupa.
Los umbrales son decisiones de Patio para QA, no requisitos de Apple.
Las búsquedas excluyen no coincidentes también de los puntos agrupados y
usan el acento para sus puntos. Los puntos representan lugares, no horarios.
Marcadores nativos conservan sus claves; al cambiar detalle se solicita un
redibujado puntual en lugar de desmontarlos o dejarlos redibujando sin límite.

## Paleta compartida entre perfiles — 2026-10-18

Theme es la fuente de fondo, superficie, borde, texto, acento e iconBg para
ambos roles. fonderoPalette adapta esos mismos tokens; no mantiene una paleta
independiente. Perfil, Cuenta, Editar negocio y Avisos usan settingsColors
compartido. Se elimina el beige exclusivo de iconos del negocio. 
El mapa conserva vidrio por su contexto flotante. Verificación visual móvil
pendiente.

## Paneles y selección — 2026-10-18

Filtros y Listas muestran título en su cabecera existente. Selección vacía:
«Seleccionar listas/lugares/menús»; con selección, cuenta y tipo de contenido.
La cabecera de selección de listas ofrece Cancelar para volver a explorar
listas y omite la X duplicada; arrastre/fondo siguen cerrando el panel.
Se mantienen las cinco posiciones de acciones y su estado deshabilitado sin
selección. PinIcon representa Fijar/Desfijar y el indicador de lista fijada:
SF Symbols pin/pin.slash, fallback de chincheta MaterialCommunityIcons.
Es una excepción semántica explícita: Ionicons pin es un alfiler, no chincheta.
Auditoría e inventario: CONTROLS_AUDIT_2026-10-18.md.

## Prueba reversible de cabeceras — 2026-10-18

Decisión del usuario: probar y volver atrás si no convence. LibrarySheet centra
el título con columnas laterales simétricas medidas. Cerrar/Volver/Cancelar a
la izquierda; acciones a la derecha. Si falta espacio o fontScale supera 1.4,
el título tiene una fila propia, sin superponerse a botones. Controles mínimos
44 pt. Listas muestra Seleccionar directamente y +; se elimina el menú global
que solo contenía Seleccionar listas. Los menús de cada lista permanecen.

Nueva lista se edita dentro de la misma LibrarySheet en iOS y Android, con
tokens del tema y teclado acorde. Evita que Alert.prompt adopte un modo de
sistema diferente del tema de Patio. Campo 16 pt/400, etiqueta 13/18 y Crear
15/600. Al fallar conserva texto; al cancelar vuelve a listas; no modifica
filtros por crear una lista vacía. Editor con identidad de scroll propia.

Fundamentos consultados: Apple Sheets, Toolbars, Layout y Buttons. Centrar el
título y los umbrales son decisiones de Patio, no medidas obligatorias de Apple.
Rollback exclusivo de esta prueba:
`git apply --reverse --check docs/design/experiments/centered-sheet-header-2026-10-18.patch`
y, solo si el check pasa y se solicita volver, aplicar sin --check. No revierte
los ajustes previos de colores, iconos o paneles. Aceptación móvil pendiente.

## Ajuste fino tras capturas — 2026-10-18

Sustituye el umbral fijo de 128 pt de la prueba anterior: el ancho del título
se mide con su tipografía real mediante un texto de medición oculto también
para accesibilidad. Las columnas de controles siguen siendo simétricas para
centrar geométricamente el título. Listas, Organizar y + permanecen en una fila
cuando caben; solo se separa el título por falta de espacio real o letra grande.

Filtrar listas y organizarlas son tareas diferentes: la acción se llama
Organizar. Dentro, título estable Organizar listas; ayuda inicial Elige las
listas que quieres organizar. y luego conteo seleccionado en el mismo lugar.
Listo, a la derecha, termina la organización; no guarda ni aplica filtros.
Las acciones de organización ya efectuadas siguen su comportamiento inmediato.

Rollback de este ajuste fino: design/experiments/fine-sheet-header-2026-10-18.patch.
El patch centered-sheet-header-2026-10-18.patch también se actualiza para poder
revertir toda la prueba de cabeceras, incluido este refinamiento. Aplicar solo
el patch correspondiente y siempre comprobar primero --reverse --check.
TypeScript/lint y 181 pruebas; falta aceptación visual en dispositivo.

## Cierre de pulido de Filtros/Listas — 2026-10-18

Este corte sustituye la ayuda «Elige las listas…» y las instrucciones de los
pies de Mover/Organizar. No se agregan notas de implementación ni instrucciones
permanentes: título del contexto, nombres de controles/campos, datos reales y
estados vacíos breves. Los errores reales conservan respuesta y reintento.

- Organizar listas sin selección; al seleccionar, cuenta en el título. Listo
  termina el modo. No hay subtítulo instructivo.
- SelectionActions: cápsula de mínimo 52 pt, objetivos mínimos 48, iconos 20,
  chincheta SF Symbols regular 18 y cajas ópticas 24. Etiqueta 11/14; con letra
  grande crece y reorganiza sus acciones. Fijar se distingue de Guardar.
- Footer flotante sobre el scroll con gradiente inferior pasivo según theme.bg;
  el scroll reserva su alto real para que la última fila quede alcanzable.
  El alto natural no vuelve a sumar la reserva del footer. La capa no intercepta
  toques ni aparece en accesibilidad. Compatible con teclado y área segura.
- Mover deshabilitado sin lugares; Renombrar requiere una lista exacta. Sin
  notas que expliquen después de tocar una acción inválida. Seleccionar todas
  comunica estado mixto cuando corresponde.
- Crear/Renombrar listas comparten editor dentro de LibrarySheet en ambos roles,
  con teclado y colores del tema. Error conserva texto; cambio de vista reinicia
  scroll. Renombrar desde Organizar conserva el alto de esa vista al regresar.
- Menú por lista: limitado al espacio disponible, scroll propio, fondo fuera del
  recorrido de VoiceOver y escape/Back cierran primero el menú.
- Guardar en lista conserva datos de origen para evitar mover desde una lista
  ambigua; su campo de creación usa también teclado temático y título Nueva lista.

Fuentes consultadas: Apple HIG Sheets, Toolbars, Layout y Buttons. Medidas y
composición exactas son decisiones de Patio. Alcance verificado: TypeScript,
lint y 186 pruebas locales; revisión adicional de código independiente.
La captura del usuario guía el ajuste, pero la aceptación visual final en
celular sigue pendiente. No se certifican blur/fuentes nativas con tests JS.

Rollback de este último pulido: design/experiments/final-filter-lists-polish-2026-10-18.patch.
Comprobar con git apply --reverse --check antes de aplicar. Los patches de
pruebas anteriores se conservan como historial y no se aplican sobre este corte.

Ajuste óptico posterior: en SelectionActions, la chincheta SF de iPhone se
traslada 1.5 pt hacia abajo dentro de su caja de 24 pt. Tamaño 18, etiquetas y
objetivos táctiles intactos; Android conserva su posición. Aceptación visual
pendiente en dispositivo.

## Nueva lista: transición sin rebote — 2026-10-18

Usuario reportó parpadeo al crear y rechazó etiqueta visible duplicada.
Crear/Renombrar en Foodie y Menús conservan solo el placeholder del campo y
su accessibilityLabel; se retira el texto visible repetido por autorización
expresa. El título sigue indicando Nueva lista o Renombrar lista.

LibrarySheet conserva medidas de contenido y controles por viewKey. Naming
usa un tamaño preferido compacto y stabilizeEditor conserva el alto físico
previo cuando aparece el teclado; solo amplía si hace falta para el campo.
No reutiliza Organizar/+ en la primera medición del formulario y recupera las
medidas de Listas al volver. No se agregan timeouts ni animaciones por onLayout.
Prueba de regresión: montaje, medición de campo, teclado y regreso mantienen
el alto cuando hay espacio. TypeScript, lint y 187 pruebas locales. Verificación
del parpadeo reportado sigue pendiente en el dispositivo del usuario.
Rollback exclusivo: design/experiments/new-list-transition-2026-10-18.patch.
El patch final-filter-lists-polish también incluye este ajuste; comprobar
--reverse --check y usar solo el corte que corresponda.

## Columnas de Filtros y desvanecido compartido — 2026-10-18

En Tipo de lugar/Pago, el nombre absorbe el espacio sobrante; el valor se
ajusta hasta 45% y la flecha ocupa una caja fija de 16 pt. Las dos flechas
terminan en la misma columna con resúmenes cortos/largos. Comprobado en Yoga
con 24 combinaciones, anchos 320/393 y letra 100/160%; la medición de texto usa
SF de macOS, no una captura de iPhone. Evidencia: [resultados](design/experiments/filter-row-yoga-2026-10-18.txt) y
[fuente](design/experiments/filter-row-yoga-2026-10-18.mm).

BottomContentFade comparte theme.bg en claro/oscuro, independientemente del
rol. Se usa detrás de navegación Foodie/Fondero, acciones de selección de
Guardados/Menús y footer de LibrarySheet (Listas de ambos roles). El inicio
queda 16 pt por encima del control, igual a la reserva de scroll, para que
la última fila salga sin teñirse al llegar al final. Guardar/Mover tiene una
transición de 24 pt antes del footer y reserva 32 pt de scroll.

La capa es pasiva y oculta para accesibilidad; no se añaden bandas en cada
extremo de listas ni instrucciones auxiliares. Conserva indicador de scroll
nativo. No se cambian tamaños de botones por agregar el efecto.

TypeScript, lint y 188 pruebas locales aprobados; revisión independiente de
geometría de scroll. No equivale a aceptación visual/táctil en dispositivo.
Rollback puntual: design/experiments/filter-align-fade-2026-10-18.patch.
El patch final-filter-lists-polish incluye también este corte. Comprobar
--reverse --check antes de revertir y aplicar solo el corte correspondiente.

## Acciones de cabecera con ancho natural — 2026-10-18

La captura mostró Listo partido. La columna inicial de 44 pt restringía su
medición y onLayout devolvía ese ancho ya limitado; el texto recibía 28 pt y
no podía recuperarse. Reproducido con Yoga y SF mediante AppKit/macOS.

Las acciones se distribuyen con ancho natural y minHeight de 44 pt. Sus medidas
solo determinan insets simétricos para el título absoluto; nunca restringen
al grupo que se mide. Listo/Organizar/Limpiar tienen una línea, tipo 15/20 y
peso 600. El título pasa a otra fila cuando no cabe. Durante la primera
medición, el título absoluto está oculto para evitar solapamiento transitorio;
no se agregan timeouts. Las medidas se conservan por vista al regresar.

[Reproducción anterior](design/experiments/header-yoga-2026-10-18.txt) y
[geometría actual](design/experiments/header-current-yoga-2026-10-18.txt):
12 casos aprobados, anchos de 320/393 pt y letra al 100/160/200%. Es una comprobación de
geometría, no aprobación de renderizado nativo de iPhone.
Rollback puntual: design/experiments/natural-header-actions-2026-10-18.patch.
El combinado final-filter-lists-polish incluye este ajuste; los cortes anteriores
se conservan como historial. Siempre comprobar --reverse --check antes de aplicar.

### Escala tipográfica `Type` — 2026-10-25, valores del 29 nov 2026

> Reemplazado (28 dic 2026): las filas de la tabla en la fuente de marca. Los
> nombres que se cuentan usan `story*` y `celebration` (Editorial New); `screen`,
> `title` y `section` son Neue Montreal seminegrita; `hero` salió. Monument ya no
> está. Ver «Letra combinada».

`lib/theme.tsx` exporta `Type`: un rol por uso, con tamaño, interlineado y
espaciado. Todos los estilos que usaban la fuente de marca ya la usan
(`...Type.screen`, etc.); cambiar a Monument cuando haya licencia se hace solo
en `Fonts`/`Type`.

| Rol | Uso | Tamaño / interlineado / espaciado |
|---|---|---|
| `celebration` | nombre al terminar el alta | 44 / 54 / 0 |
| `hero` | entrada y bienvenida | 38 / 46 / 0 |
| `screen`, `number` | título de pantalla, nombre del lugar, calificación grande | 32 / 39 / 0 |
| `title` | título de documento, perfil | 26 / 32 / 0 |
| `section` | sección, vacío, plan | 21 / 26 / 0 |
| `headline` | barra y hoja | 17 / 22, negritas |
| `row` | nombre de una fila (una opción, en normal) | 16 / 21 |
| `body`, `note`, `caption` | lectura · segundo renglón · dato | 15/20 · 13/18 · 12/16 |
| `label` | título de grupo, etiqueta de campo | 13 / 18, seminegrita, en minúsculas |

La fuente de marca no lleva `fontWeight` (solo se carga el peso 800). Texto menor
de 20 pt nunca en la fuente de marca. Mapa: puntos naranjas sin contorno con
sombra leve, iguales en claro y oscuro. Sello de verificado pegado al final del
nombre (el nombre largo se corta antes del sello).

Auditoría 2026-10-25 (Pangram + Apple): interlineado de la app ya entre 1.3 y 1.4 en texto; el problema era el espaciado. Marca a −1% del tamaño, texto del sistema sin espaciado manual (las etiquetas a +7 % salieron el 29 nov, con las mayúsculas).

**Regla de no corte (2026-10-25, letra del 28 dic 2026):** ningún texto puede quedar
recortado. Las mayúsculas con acento de Editorial New suben 1.05 del tamaño y las
colas bajan 0.29, así que su interlineado mínimo es 1.23; en Neue
Montreal (1.20 natural) el mínimo es 1.22 también. Con menos, iOS corta acentos,
«¿», la tilde de la ñ y las colas. Las hojas que suben desde abajo (Nuevo menú,
Listas y demás `LibrarySheet`) esconden la navegación mientras están abiertas.
