# QA estático, 28 dic 2026

Solo lectura del código; nada se probó en teléfono. **[M]** mecánico (sin decidir nada). **[D]** necesita decisión.

## Resultado de las herramientas

- `npx tsc --noEmit -p .`: limpio.
- `npx eslint app components lib --quiet`: 0 errores.
- `npx eslint app components lib`: 10 advertencias, **ninguna de variables sin uso**: `components/account-settings.tsx` 2 (`import/no-duplicates`); `lib/activity-feed.ts` 1, `lib/community-notifications.ts` 1, `lib/demo.ts` 1, `lib/menu.ts` 1, `lib/patios.ts` 3, `lib/people-suggestions.ts` 1 (`no-require-imports`).
- `node --test scripts/tests/*.test.cjs`: 643 de 643.
- Sin hallazgos: `onPress` vacíos, `Pressable`/`TouchableOpacity` sin `onPress`, rutas a pantallas inexistentes, imports rotos, TODO/FIXME, «La Fondita/Mi Fondita» a la vista (solo se filtran como nombre viejo), `ActivityIndicator` fuera de `busy`.
- `signOutAccount` (`lib/account-session.ts`) hace `signOut` y borra `@patio_user_role`; los dos «Cerrar sesión» lo usan.

## Alta

1. `app/hoy.tsx:108` + `lib/business-today.ts:78`. Si falla la red, `getBusinessToday` devuelve `null` y Hoy dice «0 personas abrieron tu ficha hoy»; al jalar para actualizar borra lo que ya se veía. Arreglo: distinguir error de vacío, conservar lo anterior y enseñar `LoadError`/`RetryLine`. **[M]**
2. `components/bottom-tab-bar.tsx:183` + `app/aviso-especial.tsx:43,52`. El «+» ofrece «Promoción» a quien no tiene Pro y termina en un botón apagado «Sin promociones este mes» (Crear sí esconde la fila). Arreglo: la misma condición que Crear, o llevar a Plan. **[D]**
3. `app/aviso-especial.tsx:43`. Un negocio Pro sin red ve «Sin promociones este mes» porque el error se convierte en 0. Arreglo: tratar `null` como «no se pudo leer», con reintentar. **[M]**
4. `lib/controllers/useMenuPreviewController.ts:61`. El póster siempre lleva la fecha de hoy, también al compartir desde Menús un menú de otro día o uno programado. Arreglo: pasar la fecha del menú a la vista previa (`editorSeed` hoy la quita en los pasados). **[M]**
5. `lib/share-patio.ts:10`, `lib/share-notice.ts:24`, `lib/share-review.ts:7`, `app/coleccion-publica/[id].tsx:138`, `lib/controllers/useMenuPreviewController.ts:76` y `list_link` (migración `20261212090000`). Todo lo que se comparte lleva `patio://`, que WhatsApp no deja tocar (lo dice `lib/invites.ts:13`) y no sirve a quien no tiene la app. Arreglo: enlace https con dominio propio y, mientras, las tiendas como en invitaciones. **[D]**
6. `lib/controllers/usePatioDetailController.ts:353` + `app/patio/[id].tsx:1383`. Sin red, la ficha dice «Este lugar no está disponible» (o «Tu Patio aparecerá aquí»), sin reintentar. Arreglo: estado de error con `LoadError`. **[M]**
7. `app/resenas.tsx:99-101` + `lib/ratings.ts:185`. Si fallan las consultas, Actividad del negocio se ve vacía («Aquí llegan tus reseñas y me gusta.»). Arreglo: `LoadError` cuando hay error y nada que enseñar. **[M]**
8. `app/notificaciones.tsx:49-51`. Lo mismo en la Actividad del comensal; las solicitudes de seguimiento desaparecen. Arreglo: el mismo. **[M]**

## Media

9. `app/preview.tsx:34-55`. `sharePoster` usa `try/finally` sin `catch`: si falla la captura o el compartir, no dice nada y queda una promesa sin manejar. Arreglo: `catch` con alerta. **[M]**
10. `lib/controllers/useMenuHistoryController.ts:80-92`. Si falla el servidor, un teléfono nuevo enseña «Aquí se guardan tus menús.» a un negocio con historial. Arreglo: regresar el error y usar `LoadError`. **[M]**
11. `app/explorar.tsx:1048` y `:1112`. Dos vacíos dibujados a mano (ícono en cuadro, antetítulo en acento) contra «un solo vacío». Arreglo: `EmptyState`, con las sugerencias como parte de la pieza. **[D]**
12. `app/preview.tsx:54-66`. Otro vacío a mano, con cuadro y botón grande, y copy «Primero publica lo de hoy» / «aparecerá». Arreglo: `EmptyState` con el texto nuevo. **[D]** (el copy)
13. `app/favoritos.tsx:515-521`. Vacío de filtros con caja y botón de texto propios. Arreglo: `EmptyState` o `Group` + `TextButton`. **[M]**
14. `lib/ratings.ts:169,199`, `lib/review-comments.ts:65`, `app/patio/[id].tsx:1248,1257,2241`. «Tú» como autor cuando no hay nombre público. Arreglo: pedir el nombre antes o usar otro respaldo. **[D]**
15. «Todavía no / Todavía nadie», contra el vacío nuevo: `app/me-gusta.tsx:110`, `app/foodie/publicaciones.tsx:208`, `app/foodie/[id].tsx:551,574,585`, `app/foodie/seguidores.tsx:264`, `app/explorar.tsx:1117`, `app/avisos-lugares.tsx:122`, `app/aviso/[id].tsx:43`, `app/comentarios/[id].tsx:70`, `app/patio/[id].tsx:2114,2117`. Arreglo: redactar como «Aquí sale…» donde aplique. **[D]**
16. `components/week-bars.tsx` (93 líneas). Nadie la importa; solo la nombra una excepción en `scripts/tests/interface-system.test.cjs:490`. Arreglo: borrar archivo y excepción (pedir permiso por tamaño). **[D]**

## Baja

17. Exportaciones sin ningún uso: `components/place-marks.tsx:36,41,43` (`DROP_PIN`, `DROP_HEIGHT`, `DropPin`); `lib/busyness.ts:234,244,266,274` (`crowdLabel`, `getCrowdNow`, `reportCrowd`, `NEARBY_RADIUS_M`); `lib/business-pro.ts:42` (`getPeakTime`); `lib/collections.ts:138,220,271` (`updateCollection`, `togglePatioInCollection`, `getSavedPatioMeta`); `lib/dish-likes.ts:33` (`isDishLiked`); `lib/horario.ts:23,50,318` (`DIA_LETRA`, `dateToHHMM`, `resumenHorarioFilas`); `lib/menu-store.ts:161` (`makeDefaultMenu`); `lib/patios.ts:696` (`searchPatiosByDish`); `lib/puntos.ts:105,109` (`dayShort`, `dayName`); `lib/smart-setup.ts:72` (`prepareSmartSetup`); `lib/stats.ts:47` (`getFoodieStats`). Arreglo: borrarlas. **[M]**
18. Exportaciones que solo usan las pruebas (código vivo nada más para su test): `axisHour`, `hourSpan`, `isAfterService`, `menuPricesLine`, `summary`, `lineTooLongMessage`, `detailsTooLongMessage`, `deleteMenuHoy`, `deleteCarta`, `setCartaData`, `get/setFonditaDireccionVisible`, `saveSavedPatioMeta`, `getTopPlaces`, `Spacing`. Arreglo: borrar con sus pruebas (`lineTooLongMessage` y `detailsTooLongMessage` las comparte el servidor: revisar antes). **[D]**
19. Estilos sin uso: `app/hoy.tsx:453` (`actions`), `app/resena/[id].tsx:41-42`, `app/resenas.tsx:356` (`proSub`), `components/patio-card-info.tsx:202-203`; comentario huérfano «El acento al 12 %…» en `app/hoy.tsx`, antes de `capitalize`. Arreglo: borrar. **[M]**
20. `app/_layout.tsx:159` / `app/lo-de-hoy.tsx`. Pantalla solo de desarrollo, pero en producción se abre con `patio://lo-de-hoy` y sale vacía. Arreglo: redirigir si no es `__DEV__`. **[M]**
21. `lib/controllers/usePatioDetailController.ts:483` y `app/patio/[id].tsx:916,1127`. Seguir y «me gusta» de platillo sin `catch` (si falla el guardado local no se dice). Arreglo: `catch` con alerta. **[M]**
22. `app/resena/[id].tsx:171-174`. `getSession` fuera del `try` al publicar. Arreglo: meterlo dentro. **[M]**

## Límites

No se revisó `supabase/` salvo `list_link`. Widows: las piezas compartidas ya pasan `noWidow`; no se listan textos sueltos sin él como hallazgo porque no se puede saber sin medir si dejan viuda.
