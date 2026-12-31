# Auditoría de seguridad del servidor (Supabase) — 28 dic 2026

Solo lectura: se leyeron `supabase/migrations/` (estado final) y `supabase/functions/`. **No se ejecutó nada contra la base remota**: lo que dependa de cómo está hoy la base se marca «por confirmar». No se cambió código.

**Totales:** Crítica 0 · Alta 3 · Media 7 · Baja 11.

Rutas: `M/` = `supabase/migrations/`, `F/` = `supabase/functions/`.

## Crítica

Ninguna confirmada en el repo. La M7 (tablas sin RLS) subiría de severidad si la base remota además tiene datos vivos ahí.

## Alta

### A1. La dirección de quien vende solo a domicilio se entrega a cualquiera
- **Dónde:** `M/20261009130000_business_owner_uuid.sql:51-56` (select de todas las columnas, `direccion` incluida, a `anon`); el redondeo de `M/20261121130000_where_they_sell.sql:24-37` solo toca `latitude`/`longitude`. La app promete «nunca tu calle» en `components/business-where-editor.tsx:105-106` y solo lo cumple en pantalla (`app/patio/[id].tsx:1423`).
- **Permite:** a cualquiera sin cuenta, leer la calle y número de una casa. Lo mismo con sucursales en `negocio_puntos` (dirección y punto exacto) si el negocio las creó antes de pasar a «domicilio» (`M/20261121130000:60-66`).
- **Ejemplo:** `GET /rest/v1/negocios?modalidad=eq.domicilio&select=nombre,direccion,contacto_telefono` con la llave pública.
- **Arreglo:** en un disparador, vaciar (o pasar a una tabla privada) `direccion` cuando `modalidad='domicilio'` y excluir sus puntos de la lectura pública.

### A2. «Perfil privado» no protege reseñas ni fotos
- **Dónde:** `M/20260801_create_verified_reviews.sql:13-14` (select de todo lo publicado; las restrictivas de `M/20260910000000:63-68` y `M/20261207100000:30-32` solo miran bloqueos); `review_photos` hereda (`M/20261121090000:43-45`). La app dice «Este perfil es privado · Síguelo para ver sus fotos, reseñas y listas» (`app/foodie/[id].tsx:508-509`).
- **Permite:** a cualquiera, con o sin cuenta, ver todas las reseñas, fotos, fechas de visita y gasto de una cuenta privada: un historial de dónde come y cuándo.
- **Ejemplo:** `GET /rest/v1/reviews?user_id=eq.<privado>&select=negocio_id,visit_date,note,foto_url,gasto_por_persona,review_photos(url)`.
- **Arreglo:** decidirlo y hacerlo cumplir: política restrictiva con `can_view_profile_content(user_id)` (o, si la reseña es pública en la ficha como en Google Maps, cambiar la promesa y no entregar la lista por persona).

### A3. Seguidores de lugares y «me gusta» revelan los hábitos de perfiles privados
- **Dónde:** `patio_followers` (`M/20261102130000_patio_followers.sql:6-23`, `grant … anon`) no mira `visibility`; `dish_likes` (`M/20260828_create_dish_likes.sql:22-23`) y `review_likes` (`M/20260829_create_review_likes.sql:15-16`) son `using (true)`.
- **Permite:** recorrer todos los lugares y armar, para cada persona (privada incluida), la lista de lugares que sigue —justo lo que `profile_followed_places` sí le esconde— y los platillos que le gustan.
- **Ejemplo:** llamar `rpc/patio_followers` por cada `negocios.id` sin sesión y agrupar por `user_id`; o `GET /rest/v1/dish_likes?user_id=eq.<privado>`.
- **Arreglo:** en `patio_followers` filtrar con `can_view_profile_content(sp.user_id)` y limitar el select de `dish_likes`/`review_likes` a lo propio (los conteos ya salen por funciones) o a perfiles visibles y sin bloqueo.

## Media

### M1. Señales anónimas falsificables («Qué tan lleno», visitas, métricas)
- **Dónde:** `record_patio_view` `M/20261109110000_today_views.sql:24-44`; `record_nearby` y `report_crowd` `M/20261202090000:32-49, 65-89`; `record_visit`/`mark_presence` `M/20261108120000:63-105`; `track_events` `M/20261202110000:61-106`. Todas para `anon`; el «aparato» es un hex que inventa quien llama.
- **Permite:** con dos llamadas, poner «Ahora: lleno» a un competidor; inflar sin tope las vistas de «Hoy»; ocupar el cupo de 60 visitas por hora de un lugar; llenar la base de eventos.
- **Ejemplo:** `rpc/report_crowd {p_negocio, p_device_day:"aaaa…", p_level:3}` y otra vez con `"bbbb…"`.
- **Arreglo:** tope por IP (detrás de una función o en el gateway), además de topes por negocio y día, o exigir sesión para lo que se publica.

### M2. Las imágenes pueden apuntar a cualquier servidor
- **Dónde:** `user_profiles.avatar_url` sin ninguna restricción (`M/20260728:7`); las de reseña, lugar y logo usan `position(… ) > 0` y no un prefijo (`M/20261115100000:12-17`, `M/20261121090000:22-24`, `M/20261124090000:448-464`, `M/20261128090000:15-31`).
- **Permite:** poner `https://malo.example/storage/v1/object/public/review-photos/<mi id>/x.jpg`: se registra la IP de quien mira y la imagen puede cambiarse después de publicada. Los correos también cargan `avatar_url` (`F/_shared/email.ts:62`).
- **Arreglo:** `check` con el prefijo completo del proyecto (`^https://<proyecto>.supabase.co/storage/v1/object/public/<bucket>/<uid>/`), también en `avatar_url`.

### M3. Todos los perfiles y el dueño de cada negocio se leen sin cuenta
- **Dónde:** `M/20261101132000_private_profiles.sql:47-49` (`using (true)`, todas las columnas) y `negocios.owner_id` legible (`M/20261009130000:51-56`).
- **Permite:** bajar nombre, apellido, usuario, foto y bio de todas las cuentas; cruzar `owner_id` con `user_profiles` para saber el nombre real de quien vende desde casa (agrava A1). Quien está bloqueado sigue leyendo el perfil de quien lo bloqueó.
- **Arreglo:** vista o función con las columnas mínimas, sin `anon` para `first_name`/`last_name`, restrictiva con `is_blocked_by(user_id, auth.uid())` y quitar `owner_id` del select público.

### M4. CLABE o tarjeta de todos los negocios, descargable de golpe
- **Dónde:** `M/20261217140000_pagar_con_transferencia.sql:5-11` (`transfer_cuenta`, `transfer_titular` a `anon`).
- **Permite:** `GET /rest/v1/negocios?select=nombre,transfer_cuenta,transfer_titular`, incluso de quien apagó «Transferencia» (la app solo lo oculta, `lib/patios.ts:657`). Admite tarjeta de 16 dígitos.
- **Arreglo:** entregar la cuenta por una función de un negocio a la vez, solo con `pagos_transferencia`, y quitar el grant de columna (idealmente pidiendo sesión).

### M5. Bloquear no impide responderle a quien te bloqueó (ni el aviso al teléfono)
- **Dónde:** inserción de `review_comments` (`M/20261124090000:302-313`) solo mira al autor de la reseña; `notice_comments` (`M/20261203130000:74-82`) no mira bloqueos; `F/send-community-notification/index.ts:54-60, 97-103` manda «Te respondió: …» y `F/_shared/expo-push.ts` no filtra bloqueos.
- **Permite:** acoso: la persona bloqueada responde al comentario de quien la bloqueó (en reseña de un tercero o en un aviso) y el texto le llega en la notificación.
- **Arreglo:** rechazar en la política/disparador cuando el autor del comentario padre te bloqueó, y filtrar bloqueos antes de cualquier push entre personas.

### M6. Storage: cualquier cuenta sube lo que quiera a `avatars`
- **Dónde:** `M/20260729_create_avatar_bucket.sql:1-15`: sin `file_size_limit` ni `allowed_mime_types`. En los demás buckets (hay límite de tipo y 5 MB) no hay cupo por persona ni se exige tener negocio.
- **Permite:** usar el proyecto como alojamiento público de archivos.
- **Arreglo:** límite de 2 MB y `image/jpeg` en `avatars`, y un tope de objetos por carpeta.

### M7. Tablas sin RLS en el repo — **por confirmar en la base**
- **Dónde:** `M/20260513_create_menu_tables.sql:1-18` crea `menu_sections` y `menu_items` sin `enable row level security` y ninguna migración lo hace después. Tampoco están en el repo la creación ni el `enable row level security` de `negocios`, `menus` y `cartas` (ya anotado en `docs/APP_BACKEND_AUDIT_2026-09-10.md:84`).
- **Permite (si siguen así):** a `anon`, leer, insertar, cambiar y borrar esas dos tablas.
- **Arreglo:** confirmar con `select relname, relrowsecurity from pg_class where relnamespace='public'::regnamespace and relkind='r';` y añadir una migración que prenda RLS en las cinco (o borre las dos sin uso).

## Baja

- **B1.** `is_blocked_by(a,b)` la puede llamar cualquier sesión con cualquier par: se sabe quién bloqueó a quién (`M/20261101131000:9-22`). Arreglo: exigir `auth.uid() in (a,b)` en la versión expuesta.
- **B2.** `invitar_al_equipo` + `mi_negocio()` meten al invitado al equipo sin que acepte, y borran su negocio vacío (`M/20261124090000:610-655, 726-762`). Arreglo: aceptación explícita.
- **B3.** Al crear un negocio se acepta un `marca_id` ajeno (solo se protege en update), y una marca verificada daría nombre reservado (`M/20261124090000:48-72, 243-244`); el `id` de marca lo ve cualquier integrante en `equipo_del_negocio`. Arreglo: forzar marca nueva en el insert.
- **B4.** `mis_negocios()` ignora el alcance: un administrador de una sucursal lee borradores y cartas de todas (`M/20261124090000:224-232`).
- **B5.** `special_notices` es `using (true)` e incluye `created_by` (qué persona del equipo publicó) y todo el historial (`M/20261102120000:83-87`). Arreglo: quitar `created_by` del grant.
- **B6.** Los buckets públicos tienen además `select` abierto en `storage.objects`: se pueden **listar** carpetas (ids de persona y archivos, incluidas fotos ya quitadas de la reseña). Arreglo: quitar esas políticas de select (la URL pública no las necesita).
- **B7.** Topes de avisos con carrera «contar y luego insertar»: peticiones en paralelo saltan 1/día, 3/día y 8/mes y repiten pushes (`F/send-operation-notice/index.ts:48-56`, `F/send-special-notice/index.ts:52-66`). Seguir/dejar/seguir repite el push y `content_reports` no tiene tope (spam a soporte). Arreglo: tope en la base.
- **B8.** `verify-purchase` acepta compras de **sandbox** en producción (`F/_shared/store.ts:55-56`) y una compra sin `appAccountToken` se la queda quien la mande primero (`:153`). La app sí manda el token. Arreglo: sandbox solo para cuentas de prueba.
- **B9.** `review-login`: código fijo de 8 dígitos sin tope de intentos, solo una pausa de 1.5 s que no frena peticiones en paralelo (`F/review-login/index.ts:30-32`). Arreglo: apagar los secretos fuera de revisión o contar intentos.
- **B10.** `register_push_device` reasigna un token ajeno a quien lo mande (`M/20261205120000:60-64`); requiere conocer el token.
- **B11.** Cuotas de IA por cuenta (y `dish-diet` por negocio): con cuentas nuevas se multiplica el gasto; los enlaces de baja de correo se firman con la `service_role` si falta `EMAIL_LINK_SECRET` (`F/_shared/email.ts:141`; no la expone, pero conviene un secreto propio).

## Secretos en el repo

No se hallaron llaves privadas, llaves de IA ni `service_role` en archivos versionados ni en la búsqueda rápida del historial; `.env*`, `credentials.json` y `supabase/.temp/` están en `.gitignore`. La URL del proyecto está en `M/20261109120000_cron_secret_in_db.sql:20` (no es secreto). No se revisó a fondo el contenido de `docs/ops/CREDENTIALS_INDEX.md` ni `docs/negocio/CREDENTIALS_INVENTORY_2026-10-27.md (privado, fuera de git)` más allá de patrones de llaves.

## Lo que está bien

Funciones `security definer` del negocio y del equipo validan con `puede(...)`/`auth.uid()` y fijan `search_path`; las de cron y servicio están revocadas; las edge functions comprueban sesión o secreto y permiso del negocio antes de actuar, limitan el tamaño del cuerpo y no devuelven errores internos; las compras se reconfirman con la tienda; listas privadas y «con enlace» solo abren por código y respetan bloqueos.

## Fuera de seguridad, pero encontrado de paso (por confirmar en la app)

`protect_patio_owner` (`M/20261009130000:14-29`) rechaza cualquier update de un negocio cuyo `owner_id` no sea quien llama, así que la política «team edits their Patio» (`M/20261124090000:245-247`) no sirve: un integrante del equipo no puede editar la ficha («Cannot change Patio ownership»). Arreglo: en update, exigir solo que `owner_id` no cambie y dejar el permiso a la política.
