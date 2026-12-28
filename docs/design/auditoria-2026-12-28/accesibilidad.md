# Auditoría de accesibilidad (28 dic 2026)

Solo lectura del código de `app/` y `components/`, en los dos papeles. **No se probó en un teléfono con VoiceOver, TalkBack ni letra grande**: cada hallazgo se confirmó leyendo el código; lo que depende de cómo se acomoda o anuncia en el aparato va marcado «(verificar en teléfono)».

**Totales: 6 Alta, 19 Media, 12 Baja (37).**
Hoy no se puede anunciar en marketing que funciona «parejo» con VoiceOver y letra grande: antes hay que cerrar las seis Altas.

Lo que ya está bien: casi todo lo tocable tiene rol y etiqueta; todos los `Modal` tienen `onRequestClose`; las gráficas de horas son ajustables y leen cada hora; `Loading` dice «ocupado»; el sello se lee con el nombre; las filas de lugares y menús tienen acciones de VoiceOver iguales a deslizar; las hojas de listas tienen modal, escape y encabezado; `tileSize(fontScale)` y `TransferAccountBox` son buen modelo para letra grande.

## Alta

**A1. Hoy (negocio): el cambio «Hoy / Semana» y las cifras no se alcanzan**
`app/hoy.tsx:198-231`
El bloque de arriba es un solo elemento `accessible` con rol `header` que envuelve el `Segmented` y las cifras. VoiceOver no puede entrar al control y su etiqueta no dice seguidores, me gusta ni reseñas.
Arreglo (mecánico): dejar `accessible` solo en el número y su comparación; `Segmented` y cada cifra, fuera.

**A2. Actividad / reseñas (negocio): no se puede responder una reseña**
`app/resenas.tsx:275-326`, causa en `components/group.tsx:315-327`
La fila es un solo botón y adentro vive el `CommentComposer`; con VoiceOver el campo queda agrupado y el botón de enviar no se alcanza (el campo no envía con «return», `components/comment-thread.tsx:99`). Además las estrellas de cada reseña (`resenas.tsx:~300`) son íconos sin etiqueta: la calificación no se dice.
Arreglo (mecánico): sacar el campo de la fila (hermano debajo) y dar etiqueta a la fila con autor, «N de 5», texto y fecha.

**A3. Ficha (comensal): las estrellas de cada reseña no se leen**
`app/patio/[id].tsx:2174-2178`
Cinco íconos sin etiqueta. Se oye autor, fecha y texto, nunca cuántas estrellas dio.
Arreglo (mecánico): `accessible` + `accessibilityLabel="N de 5 estrellas"`, como `components/review-post.tsx`.

**A4. Menús flotantes: sin forma reconocible de cerrar con VoiceOver**
`components/action-sheet.tsx:162-175`
No hay `onAccessibilityEscape` ni fila «Cancelar», y el fondo que cierra no tiene etiqueta. Afecta todos los «···», «+», menú de foto y menús de fila: la persona queda obligada a elegir una opción o a adivinar (verificar en teléfono).
Arreglo (mecánico): `onAccessibilityEscape={onDismiss}` y el fondo como botón «Cerrar menú».

**A5. Bienvenida: con letra grande el botón puede salirse de la pantalla**
`app/onboarding.tsx:182-275` (estilos `:376`, `:383`)
Recorrido, permisos y cuenta son `View` de alto fijo sin desplazamiento. Con los tamaños de accesibilidad, títulos, filas y botones no caben y no hay cómo llegar a «Continuar» o «Crear cuenta». Es la primera pantalla de todos (verificar en teléfono).
Arreglo (mecánico): `ScrollView` con `flexGrow: 1` en los tres pasos.

**A6. Comentarios: con letra grande las acciones se enciman o se salen**
`components/comment-thread.tsx:128-130`
Fila de alto fijo 28, sin `flexWrap`, con hora, «Me gusta», «Responder», «Eliminar» y «Reportar». Al triple de tamaño no caben ni a lo alto ni a lo ancho (verificar en teléfono).
Arreglo (mecánico): `minHeight: 28` y `flexWrap: 'wrap'`.

## Media

| # | Pantalla y archivo | Qué pasa | Arreglo (tipo) |
|---|---|---|---|
| M1 | Ficha, encabezado `app/patio/[id].tsx:1407`, `:1482-1486`, `:1602-1618` | Seguidores y «reseñas» son `Text onPress` sin rol dentro de un texto con etiqueta propia: VoiceOver no ofrece abrirlos (verificar) | Botones aparte o `accessibilityRole="link"` / `accessibilityActions` (mecánico) |
| M2 | Ficha, menú `app/patio/[id].tsx:1810-1870` | Nombre, descripción, precio y «Se acabó» se leen en paradas sueltas | Una etiqueta completa por platillo, conservando «Ver fotos» y la estrella aparte (diseño) |
| M3 | Ficha, menú acabado `app/patio/[id].tsx:1728` | `opacity: 0.42` sobre todo el menú: precios y descripciones ilegibles | Usar el token secundario en vez de opacidad (diseño) |
| M4 | Ficha, barras de calificación `app/patio/[id].tsx:2136-2148`, estilo `:271` | Alto 17 + 3 + 3 = 23 pt; sin estado seleccionado; la etiqueta no dice que filtra | `minHeight`/`hitSlop` hasta 44, `selected` y pista «Filtra las reseñas» (mecánico) |
| M5 | Ficha y editor, barra de secciones `components/section-bar.tsx:75`, `:92-98` | `allowFontScaling={false}` y botones de 32 pt sin `hitSlop` | `maxFontSizeMultiplier` 1.4 con alto que crezca; `hitSlop` 6 (mecánico) |
| M6 | Barra de abajo `components/bottom-tab-bar.tsx:146`, `:232` | Letra de 10 pt con tope 1.15 y sin visor grande al mantener presionado, como el de iOS | Visor de contenido grande (diseño) |
| M7 | Toda barra de arriba `components/nav-bar.tsx:27` | Título en un renglón, se corta con letra grande (nombres de lugar o persona) | Dos renglones o `adjustsFontSizeToFit` (mecánico) |
| M8 | Mapa y listas, filtro «Abierto» `components/foodie-filter-bar.tsx:612-625` | Elegir día y hora solo con mantener presionado; sin `accessibilityActions` | Acción «Elegir día y hora» (mecánico) |
| M9 | Selector de horario y menú de lista `components/foodie-filter-bar.tsx:789`, `:897-899` | Sin modal ni escape en el selector; fondos sin rol; sin botón «Listo» | `accessibilityViewIsModal`, escape y rol (mecánico) |
| M10 | Mapa, barra de filtros `components/foodie-filter-bar.tsx:633`, `:651`, `:670` | Con letra grande «Abierto / Filtros / Listas» se encogen en vez de crecer | Bajar a dos renglones o hacer desplazable (diseño) |
| M11 | Editor de menú `components/menu-composer.tsx:936-945` | El platillo ofrece «Subir/Bajar» pero no «Se acabó» ni «Eliminar» de deslizar (hay camino por teclado y selección) | Sumar esas acciones (mecánico) |
| M12 | Alta del negocio, final `app/patio-smart.tsx:312-348`, estilo `:657` | Texto y botones en posición absoluta sin desplazamiento; con letra grande pueden tapar el nombre o salirse (verificar) | `ScrollView` anclado abajo (mecánico) |
| M13 | Alta del negocio, progreso `app/patio-smart.tsx:359` | La etiqueta «Paso N de M» va en un `View` sin `accessible`: no se dice | `accessible` (mecánico) |
| M14 | Soporte `app/soporte.tsx:132-175`, chips `:146`, `:183` | Dos etapas sin desplazamiento y chips sin `flexWrap`: con letra grande y teclado se cortan | `ScrollView` y `flexWrap` (mecánico) |
| M15 | Entrada `app/entrada.tsx:79-98`, `:122-124` | Logo y par de marca en capa absoluta que puede encimarse con los botones (verificar) | Medir el área de acciones como en `fondero-acceso.tsx:167` (mecánico) |
| M16 | Acceso del negocio `app/fondero-acceso.tsx:192`, `:220` | El campo de correo no tiene etiqueta (solo el ejemplo) y el error no se anuncia | `accessibilityLabel="Correo"` y `accessibilityLiveRegion` + anuncio en iOS (mecánico) |
| M17 | Plan `app/plan.tsx:119-122`, `:163-166` | La tabla comparativa usa palomita sin etiqueta y «—»; las filas no se agrupan | Etiqueta por fila: «X: Gratis no, Pro sí» (mecánico) |
| M18 | Permisos de la bienvenida `app/onboarding.tsx:232-239` | Concedido solo como `checked` en un botón y la etiqueta no dice «Permitida» (verificar) | Decirlo en la etiqueta (mecánico) |
| M19 | Contraste en toda la app `lib/colors.ts` | `textMute` #8A8A85 da cerca de 3.5:1 sobre blanco y 3.3:1 sobre el fondo, y se usa en texto de 11 a 13 pt (hora de comentarios, fecha de reseña `patio/[id].tsx:288`, ejes, columnas «Abre/Cierra»). El acento como texto chico y el blanco sobre acento dan cerca de 3.2:1 | Oscurecer `textMute` para texto; decidir el acento con Parco (diseño) |

## Baja

| # | Archivo | Qué pasa | Arreglo (tipo) |
|---|---|---|---|
| B1 | `components/empty-state.tsx:29`, `components/action-sheet.tsx:176`, `app/coleccion-publica/[id].tsx:193`, `app/resena/[id].tsx:250`, `app/patio/[id].tsx:2110`, `app/patio-smart.tsx:111`, `app/foto-menu.tsx:148`, `:161`, `components/constancy.tsx:55` | Títulos sin rol `header` | Agregar el rol (mecánico) |
| B2 | `components/dish-like.tsx:51`, `components/dish-gallery.tsx:133`, `components/hour-chart.tsx` (flechas de día, «Hoy»), `components/menu-composer.tsx:1010-1033`, `:1444-1447`, `:1640` | Áreas de 32 a 41 pt | `hitSlop` o `minHeight` hasta 44 (mecánico) |
| B3 | `app/onboarding.tsx:323-348` | El dibujo de ejemplo («La Esquina $85…») se lee como dato real y no escala | Ocultarlo de VoiceOver (mecánico) |
| B4 | `app/entrada.tsx:81` | El logo no se dice («Patio») | `accessibilityLabel` (mecánico) |
| B5 | `app/resena/[id].tsx:253-262` | Las estrellas marcan «seleccionado» en todas las anteriores | Un elemento ajustable o `selected` solo en la elegida (mecánico) |
| B6 | `app/coleccion/[id].tsx` (`PlaceNoteSlot`) | La nota vive dentro de la fila agrupada; se llega por la acción «Escribir nota», pero el campo no se puede volver a enfocar (verificar) | Sacar la nota de la fila (diseño) |
| B7 | `app/equipo.tsx` (filas de invitación) | La etiqueta no dice rol ni vencimiento | Incluirlos (mecánico) |
| B8 | `components/notice-card.tsx:81-83` | La imagen de la promoción no tiene descripción (suele llevar texto) | Decir «con imagen» en la etiqueta (diseño) |
| B9 | `components/week-line.tsx:153` | Días y «cierras» en 56 pt con un renglón: se pueden cortar con letra grande | Ancho según `fontScale` (mecánico) |
| B10 | `components/business-schedule-editor.tsx:160-175`, `:186-200` | Día y horas con topes bajos (1.2 a 1.35); el selector de hora sin modal ni escape | Subir topes con fila en dos renglones; escape (mecánico) |
| B11 | `components/choice.tsx` (`DayDots`, `Segmented`, `IconTabs`), `components/swipe-row.tsx:244` | Topes de 1.2 a 1.3 en controles de alto fijo | Dejar crecer el alto o visor grande (diseño) |
| B12 | `app/explorar.tsx:243`, `:493`, `:516`, `:633` | La cámara del mapa y el salto del pin no consultan Reducir movimiento (`lib/use-reduce-motion.ts`); igual el paso de la bienvenida `app/onboarding.tsx:140` | Duración 0 o `animated: false` (mecánico) |

## Orden sugerido

1. A1, A2, A3, A4: mecánicos y sin cambio visual.
2. A5, A6, M12, M14, M15: acomodo con letra grande; después, una pasada en teléfono con el tamaño máximo.
3. M19: decisión de color de Parco.
4. Antes de anunciarlo: recorrido real con VoiceOver en los dos papeles. Esta auditoría no lo sustituye.
