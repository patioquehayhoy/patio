# Auditoría de jerarquía y trabajo por pantalla (28 dic 2026)

Lectura de código (orden del JSX), sin simulador: lo visual (qué cabe sin desplazar, letra grande) falta verlo en teléfono.
Lado difícil: que el negocio publique cada día; para el comensal, contestar «¿qué hay hoy?» rápido.

## Negocio

### Hoy (`app/hoy.tsx`)
- **(a) Trabajo.** Primer día: publicar. Típico sin publicar: publicar en 2 toques o «Hoy no abro». Publicado: «Se acabó algo», contestar. Cerrado: confirmar o «Sí abro hoy». Sin red: saber si ya salió. Largos: nombre del menú y platillos.
- **(b) Orden.** Fecha y Hoy/Semana → número de personas (56) → comparación → Seguidores/Me gusta/Reseñas → Tu menú → Lo de hoy → gráfica → Lo que más gusta → Constancia. Publicado, coincide. Sin publicar, la tarea va después de las métricas.
- **(c) Compite o sobra.** Primer día: «0 personas», nota de «cuando lleves una semana» y 0/0/0 antes de «Crear menú». Reseñas: cifra, pendiente y Actividad. Seguidores: cifra y renglón. «Semana» cambia el número, pero las tres cifras y «Lo de hoy» siguen siendo de hoy (Seguidores es total), sin decirlo.
- **(d) Vueltas.** Sin salidas muertas. Los vacíos y «no pudimos ver tu menú» están resueltos.
- **(e)**
  1. En «Semana», quitar las tres cifras o decir su periodo (`statFigures`). **Medio.** Reabre: el ajuste 2ade6d1 se revirtió hoy (6b6b1f0).
  2. Sin datos todavía (`firstWeek` y todo en cero), no dibujar la fila de cifras: «Tu menú» sube sin reordenar. **Medio.** `statFigures`.
  3. Publicar antes que las métricas cuando falta menú. **Alto**, pero **reabre**: 4957046 se revirtió hoy (d3a9d44). No tocar sin decisión de Parco.

### Menús (`app/historial.tsx`)
- **(a)** Repetir o ajustar un menú pasado; ver lo que ven hoy. Primer día: crear. Sin red: que no parezca borrado.
- **(b)** Aviso de publicado → «Lo que ven hoy» → periodos. Coincide.
- **(c)** Nada relevante. La fila no dice su acción («Usar para hoy» vive en «···», deslizar o tocar).
- **(d)** Si la lectura remota falla y no hay copia local, sale «Aquí se guardan tus menús.» con «Crear menú»: `unread` existe en el controlador y la pantalla no lo usa.
- **(e)** 1. `LoadError`/`RetryLine` con `unread`. **Medio** (alto en teléfono nuevo o de empleado). 2. Sin menú vivo, «Usar el último menú» arriba (`openLatestMenu`). **Medio**; reabre «Menús: solo la colección». 3. No hacer más.

### Mi Patio (`app/mi-patio.tsx` → `PatioDetailView own`)
- **(a)** Ver lo que ve la gente y corregirlo. Sin publicar hoy: publicar.
- **(b)** Foto e identidad, «Editar perfil» → avisos → menú o vacío → horario, mapa, reseñas. Coincide.
- **(c)** Sin nada que sobre.
- **(d)** Vencido el menú de ayer (y sin carta), cada mañana dice «Todavía no publicas.» y «Crear menú» → Crear, donde «Usar el último menú» es la cuarta opción. Un toque de más y el copy trata como nuevo a quien publica diario. Con carta, no hay ninguna puerta para publicar el de hoy (`openOwnMenu` solo sale en compartir y con menú vivo).
- **(e)** 1. En el vacío, si `hasLatestMenu`: «Hoy todavía no publicas.» + «Usar el último menú» (`openLatestMenu`, como Hoy y como dice components/CLAUDE «tu ficha sin menú de hoy»). **Alto.** 2. Con carta y sin menú de hoy, la misma puerta arriba de la carta. **Medio.** 3. Nada más.

### Crear y editor (`app/crear.tsx`, `components/menu-composer.tsx`)
- **(a)** Primer día: foto del menú. Típico: partir del último (entra por «+», directo al editor).
- **(b)** Foto → Fotos / A mano → último menú → Avisos. Editor: salir, «···», Programar, Publicar. Coincide.
- **(c)** «Menú de hoy» como etiqueta sobre tres formas de crear: correcto. Programar y Publicar juntos: decidido.
- **(d)** Quien llega a Crear con historial (desde Menús o Mi Patio) ve su camino usual al final.
- **(e)** 1. Con historial, «Usar el último menú» arriba de la foto. **Bajo/medio**; reabre la jerarquía «foto grande» (Jev 54 %) frente a 77 % que cambia sobre el último. 2. y 3. Sin cambios: respetar.

### Actividad (`app/resenas.tsx`)
- **(a)** Contestar; ver qué gustó. Primer día: saber que aquí llega.
- **(b)** `Segmented` «Sin contestar · N» (si hay) → periodos. Coincide; desde Hoy abre el campo.
- **(c)** Nada. **(d)** El vacío lleva a «Ver tu ficha», que no genera reseñas.
- **(e)** 1. Vacío con «Compartir tu Patio/menú». **Bajo** (`EmptyState`). 2–3. Sin cambios.

### Ajustes (`app/perfil.tsx`) y Editar negocio (`app/perfil-editar.tsx`)
- **(a)** Ajustes: equipo, plan, cuenta. Editar: cambiar un dato y salir.
- **(b)** Negocio → Invita → Cuenta. Editar: foto → Tu negocio → Historia → Dónde → Horario → Cobro → Contacto → «Listo» arriba. Coincide.
- **(c)** «Plan · Patio Gratis para negocios» está fijo en el código: un Pro o Fundador lee que es Gratis.
- **(d)** Sin red hay `LoadError` en Editar. Ajustes espera a `useSettings`.
- **(e)** 1. Subtítulo del plan real (`getMyPlan`). **Medio**; el ajuste se revirtió hoy (6b6b1f0), confirmar. 2–3. Sin cambios: la página corta está decidida.

## Comensal

### Mapa (`app/explorar.tsx`)
- **(a)** «¿Qué hay hoy cerca?». Primer día sin cuenta: verlo sin teclear. Típico: antojo. Sin red: aviso con «Reintentar» (bien). Largos: filas de `PlaceRow`.
- **(b)** Mapa → buscador → Abierto/Filtros/Listas. La lista solo sale al confirmar una búsqueda.
- **(c)** Sobra poco. Falta el dato central: ni pines ni filas distinguen quién publicó hoy (`menuLabel` se calcula en `lib/patio-card-info.ts` y nadie lo dibuja).
- **(d)** Sin antojo no hay respuesta: tocar el buscador abre teclado sin lista (`openSearch`), y `openNearby` no se usa. Un resultado de platillo puede venir de la carta, sin menú de hoy, y se ve igual. Quien avisó «Hoy no abrimos» sigue contando como abierto en el filtro «Abierto» (`patioCardOpenState` solo mira el horario).
- **(e)**
  1. Decir «hoy» en fila y pin: renglón en `PatioCardInfo` («Menú de hoy · $85» o «Carta») y pin distinto. **Alto.** Reabre la tarjeta «sintetizada» (3 dic) y «naranja = lo sigues»: el pin no debe usar color nuevo.
  2. Al tocar el buscador sin texto, lista «Cerca de ti» con menú de hoy primero (`sheetMode 'nearby'`, `PlaceRow`, `todayFirst` de Parecidos). **Alto.** Reabre «enfocar no es buscar».
  3. «Hoy no abrimos» cierra el lugar en filtro, grupos y filas. **Alto** (mandar a alguien a un local cerrado). `lib/patios.ts` + `patioCardOpenState`; pide dato del servidor.

### Ficha (`app/patio/[id].tsx`)
- **(a)** Qué hay, cuánto, abierto, cómo llegar. Sin menú hoy: saberlo y seguir.
- **(b)** Foto, nombre, datos, «Seguir» → avisos → precios y platillos → horario/pagos → «Qué tan lleno» → mapa → reseñas → parecidos. Coincide.
- **(c)** Sin duplicados graves. **(d)** Con carta y sin menú de hoy, no se dice «hoy no ha publicado»: solo la carta y la fecha de sus precios. Sin menú ni carta está resuelto.
- **(e)** 1. Con carta sin menú de hoy, el renglón del vacío («Todavía no publica el de hoy.») antes de la carta. **Medio.** 2. Lo mismo del punto 3 del Mapa en el dato de horario. **Alto** (no verifiqué qué dice el encabezado con el aviso puesto). 3. Sin más.

### Patios (`app/favoritos.tsx`)
- **(a)** «De los míos, quién está abierto y qué hay». Primer día: ir a buscar.
- **(b)** Buscador → filtros → actividad de quienes sigues → Abiertos/Cerrados. Las tarjetas de actividad van antes que tus lugares.
- **(c)** Actividad de personas compite con el trabajo. **(d)** La fila no dice si hay menú, aunque el vacío promete «aquí ves qué hay hoy».
- **(e)** 1. Mismo renglón de hoy del Mapa, y primero los que publicaron dentro de «Abiertos». **Alto** (`groupByOpen`). 2. Actividad de seguidos abajo de «Abiertos». **Medio** (`FollowingActivityRow`). 3. Buscador solo con varios lugares. **Bajo**.

### Perfil (`app/foodie/[id].tsx`)
- **(a)** Ver gustos de alguien y seguirle; el propio: lo tuyo. Primer día: ponerse nombre.
- **(b)** Foto, números, bio, botón → círculos de lugares → pestañas. Coincide («como Instagram», «Reseñas primero»). Privado, vacío y error resueltos.
- **(c)** Sin sobras. **(d)** Sin salidas muertas.
- **(e)** 1. Perfil sin nombre: «Editar perfil» es la única acción y va gris; darle acento (regla 2026-08-16). **Bajo**. 2–3. No mover.

### Notificaciones (`app/notificaciones.tsx`)
- **(a)** Contestar solicitudes; ver quién comentó o dio «me gusta».
- **(b)** Solicitudes → periodos → sugerencias. Coincide.
- **(c)** Nada. **(d)** Cada lectura que falla se vuelve `[]`: sin red dice «Aquí te enteras cuando…», y el vacío también asoma antes de cargar. No «abre completa».
- **(e)** 1. `Loading` + `LoadError`/`RetryLine`, como Actividad del negocio. **Medio**. 2–3. Sin cambios.

## Las 8 mejoras con más impacto
1. Fila y pin dicen quién publicó hoy (y si el platillo es de la carta): `components/patio-card-info.tsx`, `app/explorar.tsx`.
2. Lista de «qué hay hoy» sin teclear al tocar el buscador: `app/explorar.tsx` (reabre «enfocar no es buscar»).
3. Tu ficha sin menú de hoy ofrece «Usar el último menú»: `app/patio/[id].tsx`.
4. «Hoy no abrimos» cuenta como cerrado en filtro y listas: `lib/patio-card-info.ts`, `lib/patios.ts`.
5. Patios: menú de hoy en la fila y primero quien publicó: `app/favoritos.tsx`.
6. Hoy: «Semana» sin mezclar cifras de hoy y primer día sin 0/0/0: `app/hoy.tsx`.
7. Menús y Notificaciones dicen «no pudimos cargar» en vez de vacío: `app/historial.tsx`, `app/notificaciones.tsx`.
8. Ajustes muestra el plan real, no «Gratis» fijo: `app/perfil.tsx`.
