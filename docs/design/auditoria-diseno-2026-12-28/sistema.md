# Auditoría del sistema de interfaz — 28 dic 2026

Solo lectura: no se cambió código. `scripts/tests/interface-system.test.cjs` pasa (35/35); lo de abajo es lo que esa prueba **no** revisa. Se revisó el código, no la pantalla: la visibilidad es estimada.

La prueba ya cubre espacios, escala de letra, esquinas, íconos, espaciado y mayúsculas en `GroupLabel`. No revisa colores, encabezados, piezas copiadas, palabras, formatos ni estilos muertos.

## 1. Piezas propias en lugar de las compartidas

| Dónde (file:line) | Qué pasa | Pieza o regla | Visibilidad |
|---|---|---|---|
| app/foodie/[id].tsx:419-433 | Perfil: barra propia (volver, título a la izquierda/centro, acciones) | `NavBar` (`title`, `right`) | Alta |
| app/favoritos.tsx:515-522, :104-107 | Vacío de búsqueda/filtro con caja, ícono, texto y botón de texto propios | `EmptyState` integrado + `TextButton` | Alta |
| app/explorar.tsx:1056-1126, :164-170 | Vacíos del Mapa con recuadro 68, «eyebrow» naranja, título y sub propios | `EmptyState` | Alta |
| app/patio/[id].tsx:1782-1800, :264-271 | «Sin menú» de la ficha con tipografía y acciones propias | `EmptyState` integrado (o pieza nueva) | Alta |
| app/patio/[id].tsx:1650-1682, :217 | «Seguir»/«Siguiendo»/«Editar perfil» dibujados a mano sobre la foto | `FollowButton`/`CompactButton` con variante `onPhoto` | Alta |
| app/preview.tsx:81-83, :107-108 | Barra propia con hueco `navBtn` y título; el vacío de la misma pantalla (:71) sí usa `NavBar` | `NavBar` o variante flotante | Media |
| app/cuenta.tsx:53-57, :77-78; app/manifiesto.tsx:56-60 | Barra y botón de 44 propios | `NavBar` | Media |
| app/coleccion/[id].tsx:421-423, :561 | «···» sin vidrio junto a compartir en `GlassIcon` (el comentario dice «cada uno en su círculo») | `GlassIcon` | Media |
| app/coleccion-publica/[id].tsx:224; components/save-to-list-sheet.tsx:246; components/foodie-filter-bar.tsx:849, :889; components/place-photo-picker.tsx:96 | Cinco vacíos distintos | `EmptyState` | Media |
| app/hoy.tsx:259, :490; app/plan.tsx:41, :151, :190; app/resenas.tsx:336, :398 | Tres etiquetas de 24 distintas (aire 8/2, 8/4, 8/5; fondos `fill`, `accentLight`, `iconBg`) | Una pieza `Tag` | Media |
| app/avisar.tsx:181-182; components/business-where-editor.tsx:180-181 | «Chip de hora» duplicado idéntico | Una pieza en `choice` o `field` | Baja |
| app/comunidad-acceso.tsx:142; app/fondero-acceso.tsx:195, :297; app/perfil-comunidad.tsx:224-265; app/equipo.tsx:213, :258-259; app/soporte.tsx:155; app/resena/[id].tsx:327 | Campos con estilo propio; fondero-acceso usa botón «enviar» de 40 y comunidad-acceso `Button` ancho para la misma acción | `Field` / `Button` | Media |
| components/action-sheet.tsx:201-210; components/foodie-filter-bar.tsx:151-155 | Menú flotante y su título copiados estilo por estilo | Exportar desde `action-sheet` | Baja |

## 2. Lo mismo hecho de dos formas

| Dónde (file:line) | Qué pasa | Pieza o regla | Visibilidad |
|---|---|---|---|
| app/ajustes.tsx:74-76 vs app/perfil.tsx:30 | «Ajustes»: comensal con título grande de 32, negocio con título chico en la barra | Un solo encabezado para la misma pantalla | Alta |
| app/patio/[id].tsx:2224 (y :1180); components/review-post.tsx:172; lib/review-comments.ts:140; lib/dish-photos-order.ts:61 | Fecha de reseña: «12 mar 2026» (siempre con año) en la ficha, «12 de marzo» en el post, «12 mar» (sin año, aunque sea viejo) en comentarios | Una función de fecha en `lib/` | Alta |
| components/dish-like.tsx:42, :60 vs components/dish-gallery.tsx:143; components/liked-dishes.tsx:53 | El mismo «me gusta» de un platillo sale «1.3k» en la ficha y «1,300» en la galería y en Hoy/Actividad | `compactCount` (lib/compact-count.ts) | Media |
| app/crear.tsx:72-73 (✕ en vidrio) vs app/personas.tsx:53, app/me-gusta.tsx:94 (✕ en `NavBar`); app/preview.tsx:81, app/patio-smart.tsx:346 (‹ en vidrio sin foto) | Cerrar y volver con dos dibujos | `NavBar`; vidrio solo sobre foto o mapa | Media |
| app/plan.tsx:131, app/codigo.tsx:79, app/punto-editar.tsx:157 (26) vs app/crear.tsx:76, app/historia-editar.tsx:189, app/ajustes.tsx:76 (32) | Título grande de página en dos tamaños | `Type.screen` para título de pantalla | Media |
| app/foodie/[id].tsx:600 («Eliminar foto actual») vs components/business-logo-picker.tsx:101, place-photo-picker.tsx:79 («Quitar…») | Misma acción, dos verbos | «Quitar foto» | Media |
| app/manifiesto.tsx:57 «Regresar» (también explorar.tsx:940) vs «Volver» en el resto | VoiceOver dice dos palabras | «Volver» | Baja |
| lib y app: 36× «Inténtalo de nuevo», 21× «Inténtalo otra vez», 1× «Intenta nuevamente», 2× «Intenta de nuevo» (p. ej. app/resenas.tsx:154) | Cierre de error sin frase fija | Una sola frase | Media |
| app/preview.tsx:51, app/punto-editar.tsx:120, :138 («No se…») vs «No pudimos…» en el resto | Dos voces para el error | «No pudimos…» | Baja |
| app/codigo.tsx:56, :65 («OK») vs app/fondero-acceso.tsx:55 («Entendido») | Botón único de alerta | «Entendido» | Baja |
| components/following-rows.tsx:20-26 («hace 3 h», «ayer»); lib/busyness.ts:227-230; app/resenas.tsx:292 («hace 3 días») | Tres cálculos de «hace…» | Una función en `lib/` | Baja |
| app/explorar.tsx:1058, :1122 (rótulo naranja sobre el vacío) | Solo los vacíos del Mapa llevan rótulo en acento | `EmptyState` | Media |

## 3. Letra y color fuera del tema

No se encontró `fontWeight` sobre la fuente de marca, `letterSpacing` propio nuevo ni `textTransform`.

| Dónde (file:line) | Qué pasa | Pieza o regla | Visibilidad |
|---|---|---|---|
| Unos 200 estilos (414 líneas `fontSize`/`lineHeight`) en app/ y components/; p. ej. app/avisar.tsx:180-183, app/equipo.tsx:258-261, components/foodie-filter-bar.tsx:144-145 | Tamaños escritos a mano. Los pares son de la escala (la prueba lo cuida), pero no salen de `Type` | `...Type.x` | Baja |
| Mismos estilos | `fontWeight '600'/'500'` donde el rol de `Type` es 700/400: el mismo renglón pesa distinto según la pantalla (p. ej. menu-composer.tsx:1584, place-photo-picker.tsx:112) | Pesos por rol | Media |
| components/action-sheet.tsx:204; components/foodie-filter-bar.tsx:153 | `rgba(28,29,32,0.78)` / blanco 0.78 copiado | `t.glass` o token único | Baja |
| components/toggle-switch.tsx:29 | `#cbced4`, gris que no está en el tema | `theme.fill` o token | Media |
| app/explorar.tsx:117; app/patio/[id].tsx:353 | `#191A1B`/`#D8D6D0` duplicado | Token en `lib/colors.ts` | Baja |
| components/dish-gallery.tsx:272-273; dish-peek.tsx:147-148; post-photos.tsx:119-121 | Texto blanco con sombra sobre foto, copiado 3 veces | Estilo compartido en `lib/surface-styles.ts` | Baja |
| app/entrada.tsx:80; app/fondero-acceso.tsx:156; app/comunidad-acceso.tsx:118 | Degradado de marca casi igual, escrito 3 veces | Constante compartida | Baja |
| app/comunidad-acceso.tsx:181-185; components/email-code-form.tsx:86-87 | Blanco, vidrio y campo oscuro a mano | Modo `dark` en `Field` | Baja |
| components/menu-composer.tsx:1393; lib/controllers/useMenuPreviewController.ts:73 | Fecha en MAYÚSCULAS en vista previa/póster | Regla: mayúsculas solo en secciones del menú (confirmar si el póster es excepción) | Media |

## 4. Parches, duplicados y estilos muertos

No se encontraron comentarios de «temporal», «hack», «TODO» ni «FIXME».

| Dónde (file:line) | Qué pasa | Pieza o regla | Visibilidad |
|---|---|---|---|
| app/hoy.tsx:509; components/pending-row.tsx:47; app/historial.tsx:322; app/plan.tsx:202; app/resenas.tsx:405 | Márgenes negativos para compensar el área de 44 de los botones de texto | Que `TextButton` lo resuelva (`hitSlop`) | Baja |
| app/agregar-lugares/[id].tsx:183; coleccion/[id].tsx:559; coleccion-publica/[id].tsx:238; historia/[id].tsx:88; privacidad.tsx:27 | `NavBar` metida en contenido con margen y anulada con `-Layout.screen` | `NavBar` fuera del `ScrollView` o variante `bleed` | Baja |
| app/resena/[id].tsx:55 | `starsRow marginLeft: -8` para alinear estrellas de 48 | Pieza de estrellas | Baja |
| app/coleccion/[id].tsx:561; cuenta.tsx:78; foodie/[id].tsx:620; manifiesto.tsx:39; resena/[id].tsx:42 | El mismo botón de 44×44 declarado 5 veces | `NavBar` / `GlassIcon` | Baja |
| app/crear.tsx:123; foodie/[id].tsx:616; manifiesto.tsx:38 | El mismo estilo `nav` de 52 | `NavBar` | Baja |
| app/hoy.tsx:511 `actions`; patio-smart.tsx:588 `otroField`; perfil-editar.tsx:54 `lockedHint`; resena/[id].tsx:42-43 `navBtn`, `navHint`; resenas.tsx:393 `proSub`; components/patio-card-info.tsx:202-203 `locationSeparator`, `distance` | 8 estilos sin uso | Borrar | Ninguna |

## Sugerencia de pruebas nuevas
1. Ninguna pantalla fuera de la lista de excepciones declara una barra con `height: Layout.nav`.
2. Ningún hex/rgba en app/ salvo excepciones con motivo (fotos, entrada).
3. Fechas y cuentas solo desde `lib/`.
4. Ningún estilo de `StyleSheet.create` sin uso.
