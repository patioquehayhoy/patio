# Inventario de estados vacíos y de primera vez (28 dic 2026)

Sacado **leyendo el código** (no se corrió la app ni se vio en pantalla). Los textos van copiados tal cual. «EmptyState» = `components/empty-state.tsx`; «LoadError»/«RetryLine» = `components/load-error.tsx`. «Propio» = dibujado a mano en la pantalla. «Oculto» = el bloque no se dibuja.

Mientras se hacía, otra sesión estaba editando `explorar.tsx`, `foodie/[id].tsx` y el modo de desarrollo «comensal nuevo»: algunos números de línea pueden correrse.

## 1. La pieza EmptyState hoy

API: `icon` (nombre de Ionicons o un nodo), `title` (obligatorio), `body?`, `action?`, `onAction?`, `minHeight = 420`. El botón solo sale si vienen `action` **y** `onAction`.

Aspecto:
- Centrado en horizontal y vertical; 32 a los lados, `Layout.section` arriba y abajo.
- Ícono de 32 (`IconSize.empty`) en `textSecondary`, dentro de un cuadro de 68 con radio 17 y fondo `surface`; 16 abajo.
- Título en `Type.section` (marca, 21/26), centrado, con `noWidow`.
- Cuerpo `Type.body` (15/20) gris, a 8, con `noWidow`.
- Un solo `Button` naranja, a 24, del ancho de su texto (+24 a cada lado). No admite segunda acción ni tono neutro, ni el titular en dos tonos.

`LoadError(title, onRetry, minHeight)` = EmptyState con `cloud-offline-outline`, «Revisa tu conexión e inténtalo otra vez.» y «Reintentar». `RetryLine(text, onRetry)` = renglón en acento cuando sí hay contenido pero algo falló.

Lugares que la usan (sin contar errores): 22 (`personas`, `amigos`, `resenas`, `lo-de-hoy`, `favoritos`, `historial`, `notificaciones`, `me-gusta`, `coleccion/[id]`, `registro-actividad`, `foodie/publicaciones`, `foodie/seguidores` ×2, `agregar-lugares/[id]` ×3, `foodie/[id]`, `coleccion-publica/[id]`, `patio/[id]`, `comments-panel` ×2). `LoadError`: 12.

## 2. Negocio, pantalla por pantalla

### Hoy (`app/hoy.tsx`)
| Caso | Dónde | Qué se ve hoy | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin ningún menú | :260 | Caja con «Todavía no publicas lo de hoy» / «Toma una foto de tu menú o escríbelo, y quienes están cerca te encuentran.» | Propio (Group), sin ícono | «Crear menú» (texto acento) → `/crear` | Copia propia; se ve muy distinto de Menús y de la ficha, que dicen lo mismo de otra forma |
| Hay menús, hoy no | :247 | Fila «Todavía no publicas lo de hoy» / «La última vez: …» | Propio (Row) | «Usar el último menú», «Hoy no abro» | Bien resuelto |
| Primera semana (sin día normal) | :205 | «Cuando lleves una semana, aquí verás cómo vas contra un día normal.» | Propio (Text) | — | Explica el cálculo; aceptable |
| 0 visitas y 0 seguidores, me gusta, reseñas | :206 | «0 personas abrieron tu ficha hoy» y tres ceros | Propio | — | Pared de ceros: es lo primero que ve un negocio nuevo |
| Sin pendientes ni actividad | :337 | «Todo tranquilo por ahora. Aquí sale quién te empieza a seguir, qué platillos gustan y lo que te escriben.» | Propio (Text en Group) | — | Sin ícono ni acción (compartir sería la que ayuda) |
| Sin visitas por hora ni día normal | :354 | «Cuándo te buscan» no se dibuja | Oculto | — | El negocio nuevo no sabe que existirá |
| Sin «me gusta» en platillos | `liked-dishes.tsx` | Sección oculta | Oculto | — | Igual que arriba |
| Constancia sin publicaciones | `constancy.tsx`:46 | «Publica hoy y empieza tu racha», círculos vacíos, 0 y 0 | Propio | — | No ofrece publicar ahí |
| Semana sin visitas | `week-line.tsx`:127 y eje ~:160 | Sin titular; gráfica plana; los días 1 a 6 dicen **«cierras»** | Propio | — | **Falla por código**: `isClosed` = sin visitas y sin publicar; a un negocio nuevo le dice que cierra toda la semana. Confirmar en pantalla |
| Falla la carga de cifras | :90 | Las cifras desaparecen y queda «0 personas…» | Nada | — | Sin conexión se lee como que nadie te vio; falta `RetryLine` |

### Menús (`app/historial.tsx`)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin menús | :275 | book-outline · «Publica tu primer menú» / «Tómale foto al pizarrón o escríbelo a mano. Aquí se quedan tus menús para usarlos otra vez.» | EmptyState | «Nuevo menú» → `/crear` | Usa **«primer»** (prohibido; además puede salir tras borrar todos). El botón dice «Nuevo menú» y en otras partes «Crear menú» |
| Falla la carga | `useMenuHistoryController.ts`:156 | Alerta «No se pudo cargar el historial» | Alert | — | Debajo puede quedar el vacío de «sin menús»; falta LoadError |

### Mi Patio (ficha propia, `app/patio/[id].tsx` con `own`)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| La ficha no existe / no cargó | :1383 | storefront-outline · «Tu Patio aparecerá aquí» (con campana y engrane) | EmptyState | **Ninguna** | Callejón sin salida: falta «dar de alta» o «Reintentar» |
| Sin menú ni carta | :1755 | Caja: ícono, «Aquí sale tu menú.» / «Todavía no publicas.» / «Quienes te siguen lo ven en cuanto lo publicas.» | Propio (dos tonos) | «Crear menú» → `/crear` | Copia propia (el diseño a dos tonos no está en la pieza) |
| Sin reseñas | :2114 | Bajo «Reseñas»: «Todavía no hay reseñas.» / «Salen aquí cuando te visiten.» | Propio (dos tonos) | — | Sin acción (compartir) |
| Sin foto | :802 | Una de 6 fotos botánicas genéricas | Propio | — | No invita a poner su foto |
| Sin horario | controlador :443 · :2021 | «Sin horario» | Texto | Tocar no hace nada | No lleva a ponerlo |
| Sin ubicación | ~:2035 | Sin mapa ni dirección | Oculto | — | No avisa que no sale en el mapa |
| Sin «Qué tan lleno» | :2029 | Oculto | Oculto | — | Correcto por ahora |

### Actividad (`app/resenas.tsx`)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin reseñas ni me gusta | :346 | heart-outline · «Todavía nada por aquí» / «Cuando alguien te deje una reseña, aquí la ves.» | EmptyState | — | Sin acción; no menciona los me gusta; mismo título que la Actividad del comensal |
| Falla la carga | :99 | El mismo vacío | — | — | Sin conexión dice «nada»; falta LoadError |

### Otras del negocio
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Quién dio me gusta: nadie | `me-gusta.tsx`:110 | «Todavía nadie le da «me gusta»» | EmptyState (solo título) | — | Título sin nada debajo |
| Me gusta: error | `me-gusta.tsx`:106 | LoadError | Sí | Reintentar | — |
| Póster sin menú | `preview.tsx`:54-63 | «Primero publica lo de hoy» / «Cuando tu menú esté listo, aquí aparecerá para compartirlo.» | **Propio** (copia de la pieza, ícono en acento) | «Crear menú» | Copia propia. Sin botón de volver ni cerrar |
| Registro de actividad vacío | `registro-actividad.tsx`:92 | time-outline · «Todavía no hay cambios» / «Cuando alguien del equipo publique, marque lo que se acabó o cambie algo, aparecerá aquí con su nombre y la hora.» | EmptyState | — | Cuerpo largo |
| Equipo: error | `equipo.tsx`:150 | LoadError | Sí | Reintentar | Solo (sin invitados) no hay vacío: sale tu fila y el formulario; correcto |
| Punto sin marcar | `punto-editar.tsx`:174 | círculo · «Todavía no está en el mapa» | Propio (renglón de estado) | Filas «Marcar donde estoy» / «Buscar la dirección» | Correcto |
| Dónde vendes: sin negocio guardado | `business-where-editor.tsx`:81 | «Guarda tu negocio primero para elegir dónde vendes.» | Text suelto | — | Explica el orden interno; no ofrece guardar |
| Dónde vendes: error | `business-where-editor.tsx`:85 | «No pudimos cargar dónde vendes. Revisa tu conexión.» | Text suelto | **Sin reintentar** | Falta RetryLine |
| Cómo es tu menú: sin negocio | `business-rhythm-editor.tsx`:57 | «Guarda tu negocio primero para elegir cómo es tu menú.» | Text suelto | — | Igual |
| Sin sucursales ni lugares | `business-where-editor.tsx`:~115 | Solo la fila «Agregar lugar/sucursal» + ayuda | Group | Sí | Correcto |
| Sin logo | `business-logo-picker.tsx`:125 | Fila «Añadir logo» | Row | Sí | Correcto |
| Sin foto del lugar | `place-photo-picker.tsx`:~98 | «Tomar foto o elegir de Fotos» | Propio | Sí | Correcto (es un control) |
| Sin promociones restantes | `aviso-especial.tsx`:52 | Botón apagado «Sin promociones este mes» | Botón | — | No dice cuándo vuelven |
| Aviso sin seguidores | `avisar.tsx`:59 | El botón cambia a «Publicar en tu ficha» | Botón | Sí | Correcto |
| Planes no cargan | `plan.tsx`:85 | Texto «No pudimos cargar los planes.» | Text | Sin reintentar | Falta RetryLine |
| Editor en blanco (menú nuevo) | `menu-composer.tsx`:1238 | Renglones «SECCIÓN / Platillo / Descripción»; herramientas ocultas | Propio | Escribir | Correcto |
| Crear sin menú anterior | `crear.tsx` | No sale «Usar el último menú» | Oculto | — | Correcto |

## 3. Comensal, pantalla por pantalla

### Mapa (`app/explorar.tsx`)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Búsqueda sin resultados | :1047 | search · «Sin resultados» + «Uy, por aquí no hay …» + «Dale una vuelta al mapa o échate otro antojo.» + chips «Cerca de ti» (textos: `lib/search-copy.ts`) | **Propio** | Chips de búsqueda | Copia propia con antetítulo; además el encabezado del panel ya dice «Sin resultados» (repetido) |
| Panel sin lugares («Cerca de ti» o «Patios») | :1111 | Antetítulo «Patios» · «Todavía no sigues ningún lugar.» / «Abre un lugar y toca Seguir para verlo aquí.» | **Propio** | — | **Por código** sale igual en «Cerca de ti» o con filtros que dejan la lista vacía: el texto no corresponde a la causa. Sin botón. Distinto del de Patios |
| Falla la carga de lugares | `useFoodieExploreController.ts`:269 | Mapa sin pines, sin mensaje | **Nada** | — | Lo primero que ve alguien nuevo sin red: en blanco |
| Sin lugares en la zona / sin permiso de ubicación (al abrir) | `explorar.tsx` (capa en reposo) | Mapa y buscador solamente | Nada | — | No hay texto ni camino (invitar un negocio, mover el mapa). Revisar en pantalla |
| Búsqueda falla | controlador :230 | Alerta «No se pudo completar la búsqueda» | Alert | — | Aceptable |

### Patios, los que sigues (`app/favoritos.tsx`)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin seguidos | :510 | ícono Patio · «Todavía no sigues ningún lugar» (+ listas guardadas debajo) | EmptyState | «Buscar algo rico» → `/explorar` | Sin cuerpo; es el de referencia para el mapa |
| Filtro o búsqueda sin coincidencias | :515 | Caja: «No encontramos lugares con esa búsqueda.» / «Ningún lugar coincide con tu selección.» | **Propio** (Group) | «Borrar búsqueda» / «Ver todos» | Copia propia |
| Error | :508 / :507 | LoadError / RetryLine | Sí | Reintentar | — |

### Perfil (`app/cuenta.tsx`, `app/foodie/[id].tsx`)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin cuenta | cuenta :61 | Silueta · «Tu perfil» / «Entra para reseñar, armar tus listas y seguir a quien recomienda.» | Propio | «Entrar» | Copia propia (es cabeza de perfil) |
| Cuenta sin nombre | foodie/[id] :433 | Silueta · «Tu perfil» / «Ponle tu nombre y tu foto para reseñar y armar listas.» | Propio | «Editar perfil» (gris) | La acción esperada va en gris |
| Sin fotos | :551 | «Todavía no hay fotos.» | **Text suelto** | — | Sin ícono ni acción; primera pestaña de un perfil nuevo |
| Sin reseñas | :574 | «Todavía no hay reseñas.» | **Text suelto** | — | Igual |
| Sin listas | :585 | «Las listas que agregues a tu perfil se ven aquí.» / «Todavía no hay listas públicas.» | **Text suelto** | — | No ofrece armar o agregar una lista |
| Sin lugares (destacados) | `profile-places.tsx`:91 | Oculto | Oculto | — | Correcto |
| Perfil privado | :508 | candado · «Este perfil es privado» / «Síguelo para ver…» | Propio (Group) | Seguir, arriba | Copia propia |
| No disponible | :452 | «Este perfil no está disponible» | EmptyState (solo título) | — | Sin cuerpo |

### Listas
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin listas (hoja de Filtros) | `foodie-filter-bar.tsx`:880 | list-outline · «Sin listas» | **Propio** | «+ Nueva lista» en la cabecera | Seco; título sin explicación |
| Sin listas destino | `foodie-filter-bar.tsx`:840 | «Sin listas de destino» | Propio | — | Jerga; no ofrece crear ahí |
| Guardar en lista: ninguna | `save-to-list-sheet.tsx`:246 | «Sin listas» / «Sin listas de destino» | Propio | «Nueva lista» en la cabecera | Seco; primera vez de «Agregar a una lista» |
| Mi lista sin lugares | `coleccion/[id].tsx`:471 | Nombre, nota (placeholders) y «+ Agregar lugares» | Propio | Sí | Correcto (patrón editor) |
| Lista ajena sin lugares | `coleccion-publica/[id].tsx`:224 | «Esta lista todavía no tiene lugares disponibles.» | **Text suelto** | — | Sin ícono |
| Lista no disponible | `coleccion/[id]`:391, `coleccion-publica/[id]`:185, `agregar-lugares/[id]`:157 | list-outline · «Esta lista no está disponible» | EmptyState (solo título) | — | Sin cuerpo ni salida además de volver |
| Agregar lugares, sin historial | `agregar-lugares/[id]`:165 | «Busca un lugar para agregarlo» | EmptyState | — | Correcto |
| Agregar lugares, sin resultados | `agregar-lugares/[id]`:163 | «Uy, por aquí no hay …» | EmptyState | — | Correcto |
| Errores de listas | `coleccion`:390, `coleccion-publica`:184, `agregar-lugares`:156 | LoadError | Sí | Reintentar | — |

### Ficha de un lugar (comensal)
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| **Sin menú ni carta** | `patio/[id].tsx` entre :1751 y :1761 | **Nada**: de la cabecera se salta a los datos | **Nada** | — | El hueco más grave: el vacío solo existe para el dueño |
| Sin reseñas | :2117 | «Reseñas» / «Todavía no tiene reseñas.» | Propio | «Reseñar» | Aceptable; distinto del estilo del negocio |
| Con solo tu reseña | :2312 | «Tu reseña será la primera experiencia compartida sobre este Patio.» | Text | — | Usa **«primera»** (prohibido) |
| Sin horario | :2021 | «Sin horario» | Texto | — | Correcto |
| Lugar no disponible | :1383 | «Este lugar no está disponible» | EmptyState (solo título) | Volver | Sirve igual para «no cargó por red»: falta LoadError |
| Sin parecidos, sin amigos que sigan, sin «Qué tan lleno» | `similar-places`:27, `friend-faces` | Ocultos | Oculto | — | Correcto |

### Actividad, personas y otras
| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Actividad vacía | `notificaciones.tsx`:171 | «Todavía nada por aquí» / «Cuando a alguien le guste tu reseña o la comente, aquí te enteras.» (+ sugerencias) | EmptyState | — | 420 de alto empuja las sugerencias; no hay estado de carga (el vacío puede parpadear) |
| Actividad sin red | `notificaciones.tsx`:49 | El mismo vacío | — | — | Falta LoadError |
| Sin reseñas (lista de publicaciones) | `foodie/publicaciones.tsx`:208 | «Todavía no hay reseñas» | EmptyState (solo título) | — | Título sin nada debajo |
| Sin seguidores / seguidos | `foodie/seguidores.tsx`:264 | «Todavía nadie sigue este lugar» / «…este perfil, o es privado» / «Este perfil todavía no sigue a nadie, o es privado» | EmptyState (solo título) | — | Título largo que duda («o es privado»), incluso en tu propio perfil; sin acción |
| Búsqueda en seguidores | `foodie/seguidores.tsx`:267 | «Sin resultados» | EmptyState | — | Sin el tono de `search-copy` |
| Sugerencias: ninguna | `personas.tsx`:66 | «Todavía no hay sugerencias» / «Cuando sigas a más personas y lugares, aquí salen otras que quizá conozcas.» | EmptyState | La invitación arriba, solo si hay invitaciones | Para alguien nuevo no ofrece buscar ni seguir |
| Sugerencias dentro de otra pantalla | `people-suggestions.tsx`:125 | Oculto | Oculto | — | Correcto |
| Amigos en común: ninguno | `amigos.tsx`:75 | «Nadie que sigues sigue este lugar todavía» | EmptyState (solo título) | — | Título sin nada debajo |
| Elegir lugares (avisos): ninguno | `avisos-lugares.tsx`:122 | «Todavía no sigues ningún lugar.» | **Text suelto** | — | Pantalla casi en blanco; falta «Buscar algo rico» |
| Elegir lugares: error | `avisos-lugares.tsx`:120 | «No pudimos cargar tus lugares. Revisa tu conexión.» | **Text suelto** | **Sin reintentar** | Debe ser LoadError |
| Cuentas bloqueadas: ninguna | `blocked-accounts.tsx`:63 | «No tienes cuentas bloqueadas.» | Text suelto | — | Casi en blanco |
| Lo de hoy (solo desarrollo) | `lo-de-hoy.tsx`:96 | «Estás al día» / «Ya viste todo lo de hoy.» como pie | EmptyState | — | Con cero publicaciones dice lo mismo. No sale en la versión pública |

## 4. Compartidos

| Caso | Dónde | Qué se ve | Pieza | Acción | Problema |
|---|---|---|---|---|---|
| Sin comentarios (reseña) | `comments-panel.tsx`:192 · `comentarios/[id].tsx`:70 | «Todavía no hay comentarios» / «Escribe el primero.» (tuya: «Aquí aparece lo que te escriban sobre tu reseña.») | EmptyState | Campo abajo | **«primero»** |
| Sin comentarios (aviso) | `aviso/[id].tsx`:43 | Igual; propio: «…sobre este aviso.» | EmptyState | Campo abajo | **«primero»** |
| Reseña o aviso ya no está | `comments-panel.tsx`:190 | «Esta reseña ya no está» / «Este aviso ya no está» + cuerpo | EmptyState | — | Correcto («Los avisos duran 24 horas en la ficha del lugar.») |
| Error de comentarios | `comments-panel.tsx`:188 | LoadError | Sí | Reintentar | — |
| Avisos sin cuenta | `avisos.tsx`:176 | Fila «Entra a tu cuenta» | SettingsRow | Sí | Correcto |
| Eliminar cuenta: error | `eliminar-cuenta.tsx`:91 | LoadError | Sí | Reintentar | — |
| Actividad de los que sigues, filas de invitaciones, listas guardadas sin datos | `following-rows`:32, `invite-settings`:55, `saved-lists-group`:44 | Ocultos | Oculto | — | Correcto |

## 5. Tabla final

Prioridad **alta** = lo ve alguien nuevo al empezar o deja la pantalla sin explicación.

| # | Caso | Pantalla | ¿Pieza? | Problema | Prioridad |
|--|--|--|--|--|--|
|1|Lugar sin menú|Ficha (comensal)|No (nada)|Hueco en blanco|Alta|
|2|No cargan los lugares|Mapa|No (nada)|Mapa sin pines ni aviso|Alta|
|3|Sin lugares cerca / sin ubicación|Mapa|No (nada)|Sin explicación ni camino|Alta|
|4|Panel sin lugares|Mapa|No|Texto equivocado, sin botón, copia|Alta|
|5|Semana sin visitas dice «cierras»|Hoy|No|Información falsa|Alta|
|6|Pared de ceros y secciones ocultas|Hoy (negocio nuevo)|No|No dice qué hacer|Alta|
|7|Sin menú|Hoy|No|Distinto de Menús y Mi Patio|Alta|
|8|Sin menús|Menús|Sí|«primer»; botón con otro nombre|Alta|
|9|Sin menú|Mi Patio|No|Copia a dos tonos fuera de la pieza|Alta|
|10|Ficha propia no existe|Mi Patio|Sí|Sin acción|Alta|
|11|Sin foto / horario / mapa|Mi Patio|No|No invita a completarlo|Alta|
|12|Sin fotos, reseñas, listas|Perfil|No|Texto suelto sin acción|Alta|
|13|Sin seguidos|Patios|Sí|Sin cuerpo|Media|
|14|Sin filtro/coincidencias|Patios|No|Copia propia|Media|
|15|Búsqueda sin resultados|Mapa|No|Copia propia; «Sin resultados» doble|Media|
|16|Sin listas / sin destino|Filtros, Guardar en lista|No|Seco, sin explicar|Alta (primera vez)|
|17|Actividad vacía y sin red|Actividad comensal|Sí|Sin LoadError ni carga|Media|
|18|Actividad vacía y sin red|Actividad negocio|Sí|Sin acción ni LoadError|Alta|
|19|Sin actividad del día|Hoy|No|Sin acción|Media|
|20|Constancia en cero|Hoy|No|Sin acción|Media|
|21|Falla la carga de cifras|Hoy|No (nada)|Ceros sin reintentar|Media|
|22|Sin reseñas|Ficha propia y ajena|No|Dos estilos|Media|
|23|«primera experiencia»|Ficha|No|«primera»|Media|
|24|«Escribe el primero»|Comentarios y aviso|Sí|«primero»|Media|
|25|Póster sin menú|Preview|No|Copia; sin volver|Media|
|26|Elegir lugares: vacío y error|Avisos|No|Text suelto; sin botón ni reintentar|Media|
|27|Sin seguidores/seguidos|Seguidores|Sí|Solo título, «o es privado»|Media|
|28|Sin reseñas|Publicaciones|Sí|Solo título|Baja|
|29|Sin sugerencias|Personas|Sí|Sin acción|Media|
|30|Sin amigos en común|Amigos|Sí|Solo título|Baja|
|31|Nadie da me gusta|Me gusta|Sí|Solo título|Baja|
|32|Lista ajena sin lugares|Lista pública|No|Text suelto|Baja|
|33|No disponible (perfil, lista, lugar)|Varias|Sí|Solo título; lugar sin red se confunde|Baja|
|34|Sin cuentas bloqueadas|Privacidad|No|Text suelto|Baja|
|35|Dónde vendes / cómo es tu menú|Editar negocio|No|Sin reintentar; explica el orden|Baja|
|36|Planes no cargan|Plan|No|Sin reintentar|Baja|

## Para decidir antes de construir
- La pieza no cubre tres formas que ya existen: el vacío a dos tonos (Mi Patio), el vacío chico dentro de una caja u hoja (Hoy, listas, filtros) y una acción en texto. Conviene ampliarla antes de migrar las copias.
- «primer/primera/primero»: casos 8, 23 y 24. («Guarda tu negocio primero» y «Primero publica lo de hoy» usan la palabra como adverbio; revisar si también cuentan.)
