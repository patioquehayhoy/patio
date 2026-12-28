# Auditoría de los flujos del comensal (28 dic 2026)

Solo lectura: se revisó el código; no se corrió la app ni las pruebas, y no se cambió ningún otro archivo. Las líneas son las del día de la auditoría. «M» = arreglo mecánico; «D» = pide decisión de diseño.

Lo ya arreglado hoy (Menús, Actividad, Patios, Perfil, Personas, Comentarios, `EmptyState`) no se repite; donde algo de esas pantallas sigue mal, está en la tabla.

**Total: 7 de prioridad alta, 20 media y 12 baja.**

## Alta (la ve alguien nuevo o rompe un flujo)

| # | Pantalla | Archivo:línea | Qué pasa | Por qué está mal | Arreglo | Tipo |
|---|---|---|---|---|---|---|
| A1 | Perfil (pestaña) | app/cuenta.tsx:37-39 | `getUser()` pregunta al servidor; sin red devuelve usuario nulo y sale «Entra para reseñar…» con sesión iniciada. | Parece que se cerró la sesión. | Leer `getSession()` (local) y dejar que el perfil muestre su `LoadError`. | M |
| A2 | Perfil propio y ajeno | app/foodie/[id].tsx:130-139 y 206-209 | Cada vez que la pantalla recupera el foco, `load()` borra todo y vuelve a «cargando»; se pierde el desplazamiento. | Volver a una pestaña debe abrirla como se dejó; parpadea en cada regreso. | Poner la forma de carga solo la primera vez o al cambiar de `id`, y refrescar por debajo. | M |
| A3 | Reseñar | app/resena/[id].tsx:338 (y 236) | La ✕ cierra sin preguntar aunque haya estrellas, texto y fotos; el gesto de cerrar sí está bloqueado con `dirty`. | Se pierde la reseña escrita con un toque. | Si `dirty`, confirmar «¿Descartar reseña?» antes de salir. | M |
| A4 | Ficha | app/patio/[id].tsx:1750 | Sin menú ni carta, quien visita no ve nada donde va el menú; el bloque vacío solo existe para el negocio (`own`). | Es la pregunta «¿qué hay hoy?» sin respuesta, y en el arranque en frío es el caso más común. Sigue pendiente del inventario. | Dar al comensal su vacío («Hoy todavía no publica su menú.») con «Seguir» como salida. | D |
| A5 | Ficha | app/patio/[id].tsx:1383; lib/controllers/usePatioDetailController.ts:54 y 346-357 | Si la carga falla por red, dice «Este lugar no está disponible», sin «Reintentar». | Afirma algo falso y deja sin salida. | Separar error de «no existe» y usar `LoadError` con reintento. | M |
| A6 | Mapa | lib/controllers/useFoodieExploreController.ts:253-257 | Si falla la carga de lugares, `.catch(() => {})`: mapa sin pines y sin aviso. | La primera pantalla se ve como una ciudad vacía y no se puede reintentar. | Guardar el error y mostrar `RetryLine` sobre el mapa. | D |
| A7 | Patios, compartir selección | app/favoritos.tsx:221 y 236-239 | Sin cuenta, sale la alerta «Inicia sesión para compartir esta lista.» sin botón para entrar, y ya quedó creada una lista «Selección». | Callejón sin salida y una lista que la persona no pidió. | Pedir la sesión antes de crear la lista, con el mismo camino a `/comunidad-acceso` que usan las listas. | M |

## Media

| # | Pantalla | Archivo:línea | Qué pasa | Por qué está mal | Arreglo | Tipo |
|---|---|---|---|---|---|---|
| M1 | Mapa, búsqueda | lib/controllers/useFoodieExploreController.ts:225-231 | Si la búsqueda falla, tras la alerta queda «Sin resultados». | Un fallo de red se lee como que no hay nada. | Guardar el fallo y mostrar «Reintentar» en el panel. | M |
| M2 | Actividad | app/notificaciones.tsx:45-70 y 171 | Arranca con lista vacía (se ve el vacío antes de los datos) y cada error se traga con `.catch(() => [])`. | Falta «cargando» y «sin red»; dice que no hay nada cuando no se sabe. | Estado nulo con `Loading` y `LoadError` si las consultas fallan. | M |
| M3 | Publicaciones | app/foodie/publicaciones.tsx:77 y 208 | Si falla la carga, dice «Todavía no hay reseñas». | Vacío falso. | Distinguir error y usar `LoadError`. | M |
| M4 | Amigos en un lugar | app/amigos.tsx:75; lib/friends-by-place.ts:87 | Mientras se sabe, o sin red, dice «Nadie que sigues sigue este lugar todavía». | Vacío falso y parpadeo. | Exponer cargando/error en el almacén. | M |
| M5 | Editar perfil | app/perfil-comunidad.tsx:51-80 y 84-86 | Sin estado de carga ni de error: si falla la lectura de `user_profiles`, se propone un @usuario nuevo y «Sobre ti» queda vacío; «Guardar» los sobrescribe. | Puede borrar datos ya guardados. | No habilitar «Guardar» hasta leer el perfil; si falla, `LoadError`. | M |
| M6 | Notificaciones | app/avisos.tsx:77-90 | Sin red, los interruptores muestran los valores por defecto como si fueran los tuyos. | Información falsa sobre lo que te llega. | Con error distinto de «sin sesión», mostrar `RetryLine` y apagar los interruptores. | M |
| M7 | Elegir lugares | app/avisos-lugares.tsx:120 y 122 | Error y vacío son textos sueltos, sin «Reintentar» ni acción. | Parche: existen `LoadError` y `EmptyState`. | Usar las dos piezas. | M |
| M8 | Mapa, sin resultados | app/explorar.tsx:1016, 1048-1068 y 166 | Vacío dibujado a mano, «Sin resultados» repetido en cabecera y sobretítulo, `fontSize: 15` suelto. | Segunda versión del vacío del sistema. | `EmptyState` con las sugerencias debajo y un solo «Sin resultados». | D |
| M9 | Mapa, hoja | app/explorar.tsx:998, 1019 y 1110-1127; useFoodieExploreController.ts:349-390 | `sheetMode` solo lo cambian `selectPatio`, `openNearby` y `openSaved`, que la pantalla no usa: la lista «Cerca de ti/Patios» y su vacío «Todavía no sigues ningún lugar.» nunca se ven. | Código muerto (el punto 4 del inventario ya no es visible). | Borrar la rama y esas funciones. | M |
| M10 | Mapa, primer día | app/explorar.tsx (capa en reposo) | Sin lugares cerca no hay ninguna explicación ni siguiente paso, solo buscador, filtros y mapa. | Es el primer día en una zona sin negocios. | Un aviso corto sobre el mapa cuando no hay pines en la zona. | D |
| M11 | Patios, filtro sin resultados | app/favoritos.tsx:515-520 (estilos 105-107) | Caja, ícono y botón propios. | Parche: es el vacío del sistema. Sigue del inventario. | `EmptyState` con «Ver todos» o «Borrar búsqueda». | M |
| M12 | Listas | components/foodie-filter-bar.tsx:840 y 880; components/save-to-list-sheet.tsx:85 y 246 | Vacíos «Sin listas» a mano; si la carga falla, alerta y luego «Sin listas». | Parche y vacío falso. | `EmptyState` compacto y `RetryLine`. | M |
| M13 | Lista de otra persona | app/coleccion-publica/[id].tsx:224 | Texto suelto «Esta lista todavía no tiene lugares disponibles.» | No usa la pieza. | `EmptyState`. | M |
| M14 | Seguidores | app/foodie/seguidores.tsx:264 | En tu propio perfil dice «…, o es privado». | Copy que no aplica a lo tuyo y explica por dentro. | Un texto para lo propio y otro para lo ajeno. | D |
| M15 | Ficha, Seguir | app/patio/[id].tsx:215-216 y 1637-1647 | Píldora «Seguir/Siguiendo» propia en vez de `FollowButton`. | Dos versiones del mismo botón. | Darle a `FollowButton` la variante sobre foto y usarla. | M |
| M16 | Ficha, contacto | app/patio/[id].tsx:1421; usePatioDetailController.ts:467 | Un teléfono sin WhatsApp no aparece; `handleCall` existe y nadie lo llama. | El dato que el negocio capturó no sirve y hay código muerto. | Ofrecer «Llamar» cuando no hay WhatsApp, o borrar la función. | D |
| M17 | Ficha, reseñas | app/patio/[id].tsx:271 y 2136-2145 | Las barras de estrellas se tocan en 23 pt de alto. | Área menor a 44. | Subir el alto de la fila o dar un solo control para filtrar. | D |
| M18 | Ficha, comentarios | app/patio/[id].tsx:1248, 1257 y 2241; lib/ratings.ts:169 y 199; lib/review-comments.ts:65 | Sin nombre público, lo propio se firma «Tú». | Regla: nunca «Tú» como autor. | Pedir el nombre antes de comentar y quitar el respaldo «Tú». | M |
| M19 | Perfil sin nombre | app/foodie/[id].tsx:434-447 | La única acción, «Editar perfil», va en gris. | La acción esperada de la pantalla lleva acento. | Ponerla en acento en este estado. | M |
| M20 | Desarrollo, «Comensal nuevo» | app/cuenta.tsx:25; lib/dev-new-foodie.ts:11-15 | Perfil sigue mostrando a la persona de ejemplo con nombre, y sin cuenta no hay forma de ver «sin sesión»; no aparta `@patio_activity_seen_at` ni `@patio_review_likes_seen_at`. | No sirve para revisar el primer día de Perfil. | Con «Comensal nuevo», usar `userId` nulo y sumar esas llaves. | M |

## Baja

| # | Pantalla | Archivo:línea | Qué pasa | Por qué está mal | Arreglo | Tipo |
|---|---|---|---|---|---|---|
| B1 | Acceso | app/comunidad-acceso.tsx:95 | La alerta dice «No pudimos enviar el enlace» y el botón, «Enviar código». | Dos nombres para lo mismo. | «No pudimos enviar el código». | M |
| B2 | Acceso | app/comunidad-acceso.tsx (correo, «Usar otro correo»); components/email-code-form.tsx:73-90 | Campos y botón en texto propios; `fontSize: 22` fuera de `Type`. | Parche frente a `Field` y `TextButton` (van sobre foto). | Variante «sobre foto» en las piezas. | D |
| B3 | Editar perfil | app/perfil-comunidad.tsx:204 (y etiqueta accesible en 205) | «primer apellido». | La regla pide no usar «primer»; aquí nombra un campo. | Decidir: «apellido» o excepción escrita. | D |
| B4 | Ayuda | app/soporte.tsx:37 | «Puedes hacer tu perfil privado en Perfil», pero el interruptor está en Ajustes (app/ajustes.tsx:81). | Manda al lugar equivocado. | «…en Ajustes». | M |
| B5 | Perfil sin sesión | app/cuenta.tsx:50-63 | Cabeza y engrane propios; el engrane mide 20 y en el perfil con sesión 22. | Dos versiones de la misma cabeza (sigue del inventario). | Compartir la cabeza con `ProfileView`. | M |
| B6 | Perfil privado ajeno | app/foodie/[id].tsx:505-509 | Bloque «Este perfil es privado» dibujado aparte. | Sigue del inventario. | `EmptyState`. | M |
| B7 | Manifiesto | app/manifiesto.tsx:57 | Barra y botón propios en vez de `NavBar`. | Parche. | `NavBar`. | M |
| B8 | Cuentas bloqueadas | components/blocked-accounts.tsx:59 y 63 | Vacío en texto suelto y «Desbloquear» con botón propio. | Existen `EmptyState` y `TextButton`. | Usar las piezas. | M |
| B9 | Corregir platillo | components/dish-photo-fix.tsx:77 | Etiqueta de campo en peso 400 y estilo propio. | Las etiquetas usan `Type.label`. | `GroupLabel` o `Type.label`. | M |
| B10 | Reseñar | app/resena/[id].tsx:40-42 y 106-108 | Estilos `nav`, `navBtn`, `navHint` sin uso; `fetchFonditaById` sin `.catch`. | Código muerto y promesa sin manejar; el título queda en «tu visita». | Borrar estilos y atrapar el error. | M |
| B11 | Mapa y ficha | useFoodieExploreController.ts (`toggleSaved`, `handleShareSelected`, `selectedPatio`, `showHeader`, `savedPatios`); usePatioDetailController.ts (`hoy`, `status`, `todayLabel`, `userRating`, `priceLabel`, `cierraProntoMin`, `isClosed`) | Se devuelven y ninguna pantalla los usa. | Código muerto. El motor de IA apagado se deja: es decisión tomada. | Borrarlos. | M |
| B12 | Ficha, insignias | app/patio/[id].tsx:307 | Círculo de 44 con contorno que no es persona ni vidrio. | «Redondo: personas…»; botones sin contorno. | Recuadro de esquina 11 sin línea, o excepción escrita. | D |

## Estados que sí están bien

Comentarios (hoja completa), reseñas por persona, Personas, agregar lugares, listas propias, Patios con y sin lugares seguidos, y la eliminación de cuenta (carga, error y confirmación).

## No revisado

Comportamiento en teléfono (letra grande, textos largos de colonia, nombre y precio, teclado, VoiceOver en vivo), notificaciones push y enlaces abiertos desde fuera. «Lo de hoy» solo tiene pestaña en desarrollo y no se auditó a fondo.
