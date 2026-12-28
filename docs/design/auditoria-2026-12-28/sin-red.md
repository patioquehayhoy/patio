# Auditoría: sin red, con mala señal y datos al día (28 dic 2026)

Solo lectura del código: no corrí la app ni las pruebas, y no corté la red en un teléfono.
Alta = se pierde o se duplica algo, o se dice algo falso. Los números de línea son de `main` (dcbce11).
Dentro de cada prioridad, primero el negocio y, adentro, lo más grave.

**Totales: 23 Alta · 21 Media · 11 Baja = 55.**

**Lo que está en la raíz de muchos:** (a) casi toda lectura convierte un error en «vacío» o «cero»; (b) `supabase.auth.getUser()` pide red y varios lugares toman su fallo como «no hay sesión»; (c) las acciones que insertan no tienen llave de repetición; (d) `lib/supabase.ts` no pone tiempo límite a ninguna petición (solo la lectura del pizarrón tiene 120 s), así que una rueda puede durar lo que aguante el sistema.

---

## Alta

### A1. El negocio abre la app sin señal y cae en «Entrar a Patio»
- **Acción:** abrir la app. `app/index.tsx:45,52,74` · `lib/db.ts:25-26` · `lib/entry-flow.ts:57`
- **Escenario:** en la fonda sin señal, con sesión iniciada. Con el token vigente, `initializeSignedInUser` llama a `getUser()` (red) y falla. Con el token vencido (una hora por defecto en Supabase; no revisé el ajuste del proyecto), `getSession()` regresa sesión nula y `activateLocalAccount(null)` guarda aparte y saca del teléfono los datos de la cuenta.
- **Qué ve:** la pantalla de entrada, como si nunca hubiera entrado; no puede ver ni preparar su menú. «¿Tienes un negocio?» lleva, según el token, al acceso por correo o al alta otra vez (ver A2). Los datos guardados aparte regresan al recuperar la sesión, no se borran.
- **Arreglo:** con un error de red, arrancar con la sesión y el negocio guardados en el teléfono (`FONDITA_ID_KEY`) e ir a Hoy; nunca cambiar de cuenta local por un error reintentable.

### A2. El alta dice que guardó y no guardó nada
- **Acción:** alta del negocio. `lib/smart-setup.ts:99` · `app/patio-smart.tsx:226,265`
- **Escenario:** se llega a `/patio-smart` por el `catch` de A1: `getFonditaId()` es nulo. `saveSmartSetup` regresa en silencio, aunque la señal ya haya vuelto.
- **Qué ve:** pasa a «foto» y termina el alta; al volver, el negocio está en blanco.
- **Arreglo:** si no hay id, pedirlo (`upsertFondita`) y, si falla, decir que no se guardó.

### A3. «Editar mi negocio» sin señal puede escribir valores de fábrica sobre los reales
- **Acción:** editar negocio y horarios. `lib/controllers/useFonderoProfileController.ts:229,232,277,283,351,395,428`
- **Escenario:** `getUser()` sin red regresa sin usuario: se sale sin aviso y el formulario queda «listo» con valores por defecto. O fallan las lecturas sueltas (contacto, transferencia) y quedan vacías sin aviso. Vuelve la señal; la persona cambia un día del horario, o escribe solo el nombre del titular, y guarda.
- **Qué ve:** «guardado». Se reemplaza el horario de toda la semana por el de fábrica, o `transfer_cuenta: null` borra la CLABE.
- **Arreglo:** si cualquier lectura falla, enseñar `LoadError` y no dejar editar ni guardar.

### A4. La carta del servidor se puede reemplazar por una incompleta
- **Acción:** publicar con carta. `lib/db.ts:159` · `lib/controllers/useFonderoMenuDraftController.ts:551,852`
- **Escenario:** `loadCarta` falla (regresa nulo, sin aviso); la persona escribe algo en una sección de carta y publica con señal.
- **Qué ve:** «Publicado». La carta queda solo con lo recién escrito.
- **Arreglo:** distinguir «no hay carta» de «no se pudo leer» y, en el segundo caso, no guardar la carta.

### A5. Si la carta falla después de publicar, los cambios de carta se pierden
- **Acción:** publicar. `useFonderoMenuDraftController.ts:157,887,978`
- **Escenario:** el menú se guarda y la red se cae antes de `saveCarta`. El teléfono solo guardó `splitCarta(full).hoy`, y un menú en vivo no guarda borrador.
- **Qué ve:** «La carta no se guardó. Ábrela otra vez y publica…»; al abrirla está la carta vieja: hay que escribir todo de nuevo.
- **Arreglo:** guardar la carta pendiente en el teléfono y reintentarla por la bandeja de salida.

### A6. «Se acabó» en dos platillos seguidos pierde una marca
- **Acción:** «Se acabó». `useFonderoMenuDraftController.ts:996,1019,1029`
- **Escenario:** con señal lenta se deslizan dos platillos; cada llamada lee el menú viejo y escribe encima de la otra (sin cola).
- **Qué ve:** los dos tachados; en la ficha solo uno se acabó.
- **Arreglo:** encadenar las escrituras en una sola cola (o marcar por platillo con una RPC).

### A7. Hoy dice «0 personas abrieron tu ficha hoy» cuando no pudo leer
- **Acción:** Hoy y jalar para actualizar. `lib/business-today.ts:78` · `app/hoy.tsx:108,120`
- **Escenario:** se cae la señal; `getBusinessToday` regresa nulo y pisa lo que había.
- **Qué ve:** un cero enorme, «Lo de hoy» vacío y sin «Semana», sin «Reintentar».
- **Arreglo:** lanzar el error, conservar lo anterior y usar `LoadError`/`RetryLine`.

### A8. Hoy dice «Todavía no publicas» aunque ya esté publicado
- **Acción:** Hoy, «Usar el último menú», «Hoy no abro». `lib/controllers/useMenuHistoryController.ts:86` · `app/hoy.tsx:107`
- **Escenario:** el menú lo publicó otra persona del equipo (o desde otro teléfono) y aquí falla la lectura; se usa solo lo local. «Hoy cierras» además sale solo de lo guardado en este teléfono.
- **Qué ve:** la invitación a publicar; si vuelve la señal y publica, pisa el menú del equipo, o manda «Hoy no abrimos» con menú publicado.
- **Arreglo:** ante un error decir «No pudimos ver tu menú de hoy» con reintento, y leer el cierre del servidor.

### A9. Aviso: sale error, pero sí se publicó (y se duplica al reintentar)
- **Acción:** Aviso y «Hoy no abro». `app/avisar.tsx:71,91` · `lib/operation-notice.ts:132-136` · `supabase/functions/send-operation-notice/index.ts:53,56,66`
- **Escenario:** el servidor inserta y manda el push, y la respuesta se pierde; o el push truena después de insertar.
- **Qué ve:** «No pudimos enviar». Al reintentar «Hoy no abro»: «Ya avisaste hoy», y Hoy nunca marca el día cerrado (no sale «Sí abro hoy»). Los demás avisos se publican y notifican dos veces (hasta 3 al día).
- **Arreglo:** mandar un id por intento (único en la tabla), contestar éxito si ya existe y no fallar la respuesta por el push.

### A10. Promoción duplicada al reintentar
- **Acción:** Promoción. `app/aviso-especial.tsx:59` · `supabase/functions/send-special-notice/index.ts:66,77`
- **Escenario:** igual que A9; además el doble toque solo lo detiene el estado de React.
- **Qué ve:** error; reintenta; sus seguidores reciben dos y gasta dos de sus promociones.
- **Arreglo:** el mismo id por intento y un `ref` de envío como en `avisar.tsx`.

### A11. «Sin promociones este mes» cuando solo no hay red
- **Acción:** abrir Promoción. `app/aviso-especial.tsx:43`
- **Escenario:** negocio Pro, `getProStatus` regresa nulo por el error.
- **Qué ve:** botón apagado diciendo que ya no le quedan.
- **Arreglo:** dejar `left` desconocido y ofrecer «Reintentar».

### A12. «No se pudo publicar» con el menú ya publicado, y sin aviso a seguidores
- **Acción:** publicar. `useFonderoMenuDraftController.ts:167-170,982`
- **Escenario:** el `upsert` llega y la respuesta se pierde (se dice algo falso); o el menú se guarda y falla `announceMenuPublication`, que solo deja un aviso en consola.
- **Qué ve:** error con el menú ya visible; o «Publicado» sin que a nadie le llegue la notificación, nunca. Reintentar no duplica el menú (`negocio_id,fecha`).
- **Arreglo:** al fallar, releer el menú antes de decir que no salió, y poner el anuncio en la bandeja de salida.

### A13. Reseñas y «me gusta» del negocio: sin red se ve vacío
- **Acción:** Actividad. `app/resenas.tsx:99-100,190` · `lib/ratings.ts:185`
- **Escenario:** abrir o jalar para actualizar sin señal.
- **Qué ve:** el vacío de «todavía no hay nada», y lo que tenía desaparece.
- **Arreglo:** lanzar el error, conservar lo anterior y enseñar `LoadError`/`RetryLine`.

### A14. La ficha dice «Este lugar no está disponible» por falta de red
- **Acción:** abrir una ficha. `lib/patios.ts:633` · `app/patio/[id].tsx:1369,1383`
- **Escenario:** `fetchFonditaById` regresa nulo ante el error.
- **Qué ve:** que el lugar no existe; en Mi Patio (sin copia recordada), «Tu Patio aparecerá aquí».
- **Arreglo:** usar `throwOnError` y distinguir error (con «Reintentar») de no encontrado.

### A15. La ficha afirma que no hay menú, o conserva el de ayer
- **Acción:** ver el menú. `lib/menu.ts:59-78` · `lib/controllers/usePatioDetailController.ts:44,398`
- **Escenario:** las dos consultas ignoran el error. Al volver a la ficha, el nulo pisa un menú bueno y cae a `patio.menu`.
- **Qué ve:** sin menú o solo carta, como si no hubiera publicado.
- **Arreglo:** que `fetchMenuForFondita` lance y la ficha conserve lo anterior con `RetryLine`.

### A16. El menú de ayer como el de hoy (memoria sin fecha)
- **Acción:** Mapa y Mi Patio. `lib/patios.ts:533` · `usePatioDetailController.ts:276-277`
- **Escenario:** la app queda viva en memoria toda la noche; al otro día no hay red (o el Mapa aún no contesta). `knownPlaces` y `rememberedFichas` no guardan de qué día son.
- **Qué ve:** el menú de ayer con «hoy» (`hasTodayMenu`) en el mapa y en la ficha propia.
- **Arreglo:** guardar `localMenuDate()` junto a cada copia y descartar lo de «hoy» si cambió el día.

### A17. Reseña: «no se publicó», pero sí, con fotos rotas
- **Acción:** publicar reseña con fotos. `lib/ratings.ts:282,301` · `app/resena/[id].tsx:198`
- **Escenario:** `publish_review` se completa y se pierde la respuesta: el cliente borra las fotos ya referidas. Al reintentar, el índice de una por día rechaza.
- **Qué ve:** «No pudimos publicar… Revisa tu conexión» para siempre; la reseña está en la ficha, quizá sin sus fotos.
- **Arreglo:** ante un error de red, consultar si la reseña de hoy existe antes de borrar fotos, y tratar `23505` como «ya está publicada».

### A18. Comentario duplicado al reintentar
- **Acción:** comentar. `components/comments-panel.tsx:91` · `lib/review-comments.ts:101` · `lib/notice-comments.ts:150`
- **Escenario:** el `insert` llega y la respuesta se pierde.
- **Qué ve:** error con el texto ahí; lo manda otra vez y salen dos.
- **Arreglo:** generar el `id` en el teléfono y tratar el duplicado como éxito.

### A19. Sucursal duplicada al reintentar
- **Acción:** agregar sucursal. `app/punto-editar.tsx:105` · `lib/business-places.ts:59`
- **Escenario y qué ve:** igual que A18; dos pines en el mapa.
- **Arreglo:** `id` generado en el teléfono y `upsert`.

### A20. Editar perfil sin buena señal borra usuario y descripción
- **Acción:** editar perfil. `app/perfil-comunidad.tsx:70,152`
- **Escenario:** falla la lectura de `user_profiles` (error ignorado): usuario y «Sobre ti» quedan vacíos y se sugiere otro usuario; vuelve la señal y guarda.
- **Qué ve:** guardado normal; se cambió su @ y se borró su descripción.
- **Arreglo:** no dejar guardar hasta que la lectura conteste bien.

### A21. Lo que dejaste de seguir regresa desde otro teléfono
- **Acción:** dejar de seguir. `lib/favorites.ts:125-126`
- **Escenario:** dejas de seguir en el teléfono A; el B aún lo tiene local y `syncFollows` lo vuelve a mandar como «seguir».
- **Qué ve:** el lugar y sus notificaciones vuelven solos.
- **Arreglo:** mandar solo lo que está pendiente en la bandeja; lo demás que el servidor ya no tiene, quitarlo.

### A22. Sin red manda a iniciar sesión a quien ya la tiene
- **Acción:** seguir persona, bloquear, reportar, compartir lista, agregarla al perfil, eliminarla, guardar perfil. `app/foodie/[id].tsx:225,228` · `lib/content-safety.ts:9` · `lib/collections.ts:151,328` · `app/perfil-comunidad.tsx:136`
- **Escenario:** `getUser()` falla por red y se lee como «sin sesión».
- **Qué ve:** la pantalla de acceso o «Inicia sesión para continuar».
- **Arreglo:** decidir la sesión con `getSession()` y tratar el error como «sin conexión».

### A23. El «me gusta» de una promoción se queda pintado y nunca sale
- **Acción:** me gusta en aviso o promoción. `lib/notice-likes.ts:34-35` · `app/patio/[id].tsx:1113`
- **Escenario:** sin red, `getUser()` no da usuario y la función regresa `true`; no usa la bandeja de salida y nadie mira el resultado.
- **Qué ve:** corazón lleno; el negocio nunca lo recibe.
- **Arreglo:** mandarlo por `lib/sync-outbox.ts`, como los de platillo y reseña.

---

## Media

### M1. Los cambios a un menú en vivo no se guardan en el teléfono
`useFonderoMenuDraftController.ts:887` · `components/menu-composer.tsx:638`. La app se cierra antes de «Actualizar» (o se mata a media actualización). Se pierde todo lo editado sin aviso. Arreglo: guardar un borrador de cambios aparte del menú publicado.

### M2. Se puede publicar mientras la foto de un platillo sigue subiendo
`components/menu-composer.tsx:244,1254`. Sale sin la foto; si se cierra el editor, la foto se pierde sin aviso. Arreglo: esperar las subidas (o apagar el botón con «Subiendo foto»).

### M3. Ruedas sin tiempo límite ni «Cancelar»
`lib/supabase.ts` (sin `fetch` con límite); publicar, subir fotos, reseñar, avisos. Con señal a medias la rueda puede quedarse mucho rato, y en reseña el candado de `withStorageLock` se sostiene mientras tanto. Arreglo: un `fetch` con tiempo límite en el cliente y un mensaje.

### M4. La lectura del pizarrón se cobra aunque la respuesta no llegue
`supabase/functions/read-menu/index.ts:452,490`. Se cancela, se cierra la app o se pierde la respuesta: cuenta una lectura y no hay resultado; con fotos de la galería hay que escogerlas otra vez. Arreglo: llave por intento que devuelva el resultado ya leído, y conservar las fotos para reintentar.

### M5. Vista previa y póster con datos viejos o sin carta, sin avisar
`lib/controllers/useMenuPreviewController.ts:47,52`. Falla la actualización en silencio: se comparte una imagen sin «Se acabó» o sin carta. Arreglo: avisar «puede no estar al día» con reintento.

### M6. Foto del lugar, logo y foto de perfil cambian aunque diga que falló
`lib/place-photo.ts:65-75` · `lib/business-logo.ts:52-56` · `lib/avatar.ts:16-32`. El archivo se sobrescribe antes de guardar la fila; si falla lo segundo, la imagen anterior ya no existe. Arreglo: nombre de archivo nuevo en cada subida.

### M7. La pantalla de aviso dice «en tu ficha» cuando sí notificó
`app/avisar.tsx:47,59,124`. Falla la cuenta de seguidores: botón y confirmación callan que les llegará. Arreglo: texto según `delivered` de la respuesta.

### M8. El Mapa y las listas se quedan vacíos al fallar la puesta al día
`lib/patios.ts:541,550` · `app/coleccion/[id].tsx:110` · `app/agregar-lugares/[id].tsx:79`. Sin `throwOnError` el fallo regresa `[]`, que reemplaza los lugares conocidos. Arreglo: regresar `knownPlaces` o dejar que lance.

### M9. «Sin menú» guardado como respuesta buena
`lib/patios.ts:504,513`. Si solo falla la consulta de menús, los lugares quedan con `hasTodayMenu: false` y así se recuerdan. Arreglo: si esa consulta falla, fallar todo y conservar lo anterior.

### M10. Reseña a medio escribir solo en memoria
`app/resena/[id].tsx` (sin borrador ni `AppState`). La app se cierra y se pierden estrellas, texto y fotos. Arreglo: borrador por lugar en el teléfono.

### M11. Segunda reseña del día: «revisa tu conexión»
`lib/ratings.ts:259` · `app/resena/[id].tsx:198`. El mensaje es falso. Arreglo: traducir `REVIEW_ALREADY_PUBLISHED_TODAY` y `23505`.

### M12. La nota de un lugar se pierde si la app se cierra escribiendo
`app/coleccion/[id].tsx:180,251`. Solo se guarda al salir del campo; no hay `AppState`. Arreglo: guardar al pasar a segundo plano (y también nombre y nota de la lista, que esperan 400 ms).

### M13. La app dice «privada» y el servidor la tiene pública
`lib/collections.ts:312`. Se pierde la respuesta de `publish_collection`. Arreglo: releer el estado antes de dar el error, o marcarla pendiente.

### M14. Compartir una lista editada sin red no avisa que el enlace está atrasado
`lib/collections.ts:405,447`. Se reintenta solo, pero quien la abre ve la versión anterior; dos teléfonos se pisan la lista entera. Arreglo: una línea «se actualizará con señal» y comparar `updated_at`.

### M15. Cambios de campana rápidos o con un «seguir» pendiente
`app/patio/[id].tsx:849` · `app/avisos-lugares.tsx:89`. No pasan por la bandeja: sin red se revierten, y dos toques seguidos pueden quedar al revés. Arreglo: mandarlos por la bandeja de salida.

### M16. Hacer público el perfil sin poder leer las solicitudes
`app/ajustes.tsx:57`. El error se vuelve «no hay pendientes» y no pregunta. Arreglo: si falla, no cambiar y decirlo.

### M17. «Actualizar» con un editor abierto de antes pisa «Se acabó» de otra persona
`useFonderoMenuDraftController.ts:959`. Se manda el menú completo; gana el último. Arreglo: releer al volver y conservar `agotado` del servidor.

### M18. «Semana» y «Tu constancia» desaparecen sin red
`app/hoy.tsx:105-111`. No hay estado de «sin conexión»: desaparecen sin explicación (`lib/business-days.ts:29`). Arreglo: `RetryLine`.

### M19. Perfil «Guardar» dice que falló y sí guardó
`app/perfil-comunidad.tsx:158`. El perfil se guarda y falla `updateUser`. Arreglo: tratarlo como guardado y reintentar los metadatos.

### M20. Deslizar para regresar en «Editar mi negocio» descarta sin preguntar
`app/perfil-editar.tsx` · `app/_layout.tsx:59`. Solo la «‹» confirma; importa porque tras un fallo «Tus cambios siguen aquí». Arreglo: el mismo aviso en `beforeRemove`.

### M21. Sucursal existente que no cargó se ve como formulario vacío
`app/punto-editar.tsx:56`. Se puede escribir encima a ciegas. Arreglo: `LoadError`.

---

## Baja

- **B1.** Seguir persona: si falla solo `getFollowStatus`, dice «No pudimos actualizar» y sí quedó (`lib/profile-privacy.ts:48`). Arreglo: no tratar esa lectura como fallo.
- **B2.** Doble toque en «Publicar reseña»: hay un `await` antes de `setSaving` (`app/resena/[id].tsx:171-178`). Arreglo: un `ref`.
- **B3.** Invitar al equipo: respuesta perdida → «ya está en tu equipo» y no se ofrece compartir (`app/equipo.tsx:82`). Arreglo: ofrecerlo también en ese caso.
- **B4.** Ajustes sin red trata a un administrador como dueño y lo recuerda (`lib/settings-state.ts:79-80`). Arreglo: no recordar el valor supuesto.
- **B5.** Reportar otra vez tras respuesta perdida duplica el reporte (`lib/content-safety.ts:17`). Arreglo: índice único por persona y contenido.
- **B6.** Eliminar sucursal sin candado contra doble toque (`app/punto-editar.tsx:122`). Arreglo: estado «ocupado».
- **B7.** Comentario a medio escribir se pierde al cerrar el panel (`components/comments-panel.tsx`). Arreglo: borrador en memoria por publicación.
- **B8.** Respuesta a una reseña: reintentar no duplica la respuesta, pero puede repetir el push (`app/resenas.tsx`). Arreglo: notificar solo si cambió.
- **B9.** Póster: la hora usada es la del teléfono, no la del menú (`useMenuPreviewController.ts:61`). Arreglo: fecha del menú.
- **B10.** Fecha del menú en hora de Ciudad de México, pero día de la semana, «ahora», abierto/cerrado y recordatorios con la del teléfono (`app/hoy.tsx:119,146` · `app/patio/[id].tsx:952` · `lib/patios.ts:216` · `lib/publish-timing.ts:41`). En un teléfono con otra zona no coinciden. Arreglo: una sola función de «ahora» del negocio.
- **B11.** Hora de respaldo de lo programado armada en la zona del teléfono (`useFonderoMenuDraftController.ts:934`). Arreglo: construirla con `-06:00` como el resto.

---

## Lo que está bien
- Seguir, «me gusta» de platillo y reseña y listas guardadas pasan por la bandeja de salida y se reintentan.
- Publicar el menú es un `upsert` por negocio y día: no hay dos menús.
- Los borradores sin publicar se guardan solos, también al pasar a segundo plano.
- La fecha de la visita de una reseña la pone el servidor en hora de Ciudad de México.
- «Sí abro hoy» avisa si falla y solo borra el aviso de cierre de hoy.
- Las listas viven primero en el teléfono.

## Sin comprobar
- Nada se probó en un teléfono; los escenarios salen de leer el código.
- Cuánto tarda el sistema en cortar una petición colgada.
- El ajuste real de vida del token en el proyecto de Supabase (A1).
