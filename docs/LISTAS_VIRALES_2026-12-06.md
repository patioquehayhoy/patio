# Listas que se comparten, se guardan y se arman entre todos (6 dic 2026)

> Encargo de Parco (6 dic): «que se puedan compartir las listas que uno va armando o de sus
> amigos… copiar esa lista que tiene Arturito… armar una lista entre todos… lo que sea
> necesario pero sí cumplir ese bucle». Es investigación y especificación: no cambia código,
> base ni cuentas. Estado del código al 7 dic: compartir ya es el círculo de vidrio de la
> ficha en las dos pantallas de lista (`components/glass-icon.tsx`) y los enlaces siguen
> saliendo con `patio://`. Los textos de Patio entre comillas son provisionales: la voz de
> marca la da Parco.

> **Estado al 12 dic:** construido el cierre del hueco (§2) y «Guardar lista» como §3.5
> (migraciones 20261212090000 y 20261212100000). Faltan el dominio y la página (§7), la lista
> entre todos (§3.3) y «Agregar al perfil».
>
> **22 dic:** construido «Agregar al perfil» / «Quitar del perfil» (hueco 4 cerrado).

**Lado difícil hoy: el negocio que publica su menú diario.** Estos bucles crecen el lado
fácil (comensales) y ayudan al difícil porque cada lista manda gente a los negocios. Nada de
esto le pone barrera al negocio.

## Resumen

- **Tres bucles.** 1) *Compartir*: un enlace https abre Patio o, sin la app, una página con
  la lista y su vista previa en WhatsApp. 2) *Guardar o llevártela*: «Guardar lista» (sigue
  siendo de su autor y cambia con él) o «Agregar a una lista» (sus lugares pasan a una lista
  tuya). 3) *Entre todos*: «Invitar colaboradores» y cada quien agrega lugares.
- **Hoy no cierra ninguno**: `patio://` no abre nada sin la app ni se puede tocar en
  WhatsApp; no hay dominio, página, enlaces universales ni App Links.
- **El hueco de las listas «con enlace» (§2) se cerró el 12 dic**: solo se abren con su código.
- **Orden**: 0) seguridad y compartir que nunca falle, sin dominio → 1) dominio, página y
  enlaces → 2) guardar y llevártela → 3) entre todos y sus avisos. Se mide desde el paso 0.
- **Infraestructura**: Supabase no sirve HTML en `*.supabase.co`. Recomendado: Cloudflare
  Pages ($0) para la página y Supabase para datos e imagen; EAS Hosting si Parco prefiere
  todo en Expo ($19/mes con dominio propio).

---

## 1. Cómo lo resuelven las apps de referencia

Nombres tal como salen en su ayuda en español (México o Latinoamérica). Las vistas previas
marcadas «revisado» se pidieron el 7 dic con el agente de WhatsApp (`WhatsApp/2.x`).

**Spotify** ([colaborativas](https://support.spotify.com/mx/article/collaborative-playlists/) ·
[guardar](https://support.spotify.com/mx/article/save-recover-playlists/) ·
[perfil](https://support.spotify.com/mx/article/playlist-publishing/) ·
[privacidad](https://support.spotify.com/mx/article/playlist-privacy-and-access/) ·
[compartir](https://support.spotify.com/mx/article/sharing-music/))
- *Sin la app*: `open.spotify.com/playlist/…` abre el reproductor web. Vista previa con
  `og:title` (nombre), `og:description`, `og:image` (portada), `og:type music.playlist` (revisado).
- *Guardar ≠ copiar*: el ícono «Agregar o guardar» la pone en «Tu biblioteca» y cambia con su
  dueño («no se puede guardar una versión particular»). Copiar: «Agregar a otras playlists»
  → una existente o una nueva «para guardar todas las canciones».
- *Entre varios*: «Invitar colaboradores» en «···»; agregan, eliminan y reordenan. El enlace
  de invitación vale 7 días. El dueño quita con «Eliminar como colaborador».
- *Otros nombres*: «Agregar al perfil» / «Eliminar del perfil»; «Hacer privada» / «Hacer
  pública» (privada: nadie entra, ni con el enlace).
- *Compartir*: «···» → «Compartir» → «Copiar enlace».

**Apple Music** ([colaborar, iPhone](https://support.apple.com/es-lamr/118494) ·
[colaborar, Mac](https://support.apple.com/es-lamr/guide/music/mus848746294/mac) ·
[compartir](https://support.apple.com/es-lamr/118235))
- *Sin la app*: `music.apple.com` («Apple Music: reproductor web»), imagen de 1200 × 630 y
  descripción «Playlist · 50 canciones» (revisado).
- *Guardar*: «Agregar a la biblioteca».
- *Entre varios*: botón de colaboración → «Aprobar colaboradores» (opcional) → «Empezar
  colaboración» → «Compartir enlace de invitación» (o código QR). Se administra con «Aceptar
  solicitud» / «Rechazar solicitud», «Quitar participante», «Detener» y «Salir».
  Agregan, quitan, reordenan y reaccionan con emojis. Piden suscripción; menores de 13, no.
- *Compartir*: botón «Compartir» en la playlist.

**Google Maps** ([listas](https://support.google.com/maps/answer/7280933?hl=es-419) ·
[blog 2017](https://blog.google/products/maps/keep-track-your-favorite-places-and-share-them-friends/) ·
[tipos de lista, Xataka](https://www.xataka.com/basics/listas-google-maps))
- *Sin la app*: el enlace abre la lista en Maps, en el teléfono o en la web.
- *Guardar*: «Guardar lista» → aparece en «Listas que guardaste»; se quita con «Guardado».
  En 2017 se llamaba «Follow». No hay copia.
- *Entre varios*: «Invitar colaboradores» al compartir, o «Opciones de uso compartido» →
  «Opciones de edición» → «Invitar editores»; se apaga con «Permitir a otros editar esta
  lista». Quien ve la lista ve el nombre y la foto de quienes se unieron y quién agregó cada
  lugar y nota.
- *Tipos*: «Privada» y «Compartida» (Xataka agrega «Pública»); compartir una privada la
  vuelve compartida, igual que Patio hoy.
- *Compartir*: «Compartir» en la lista (Android); «Más» → «Compartir lista» (iPhone).

**Airbnb** ([favoritos](https://es-l.airbnb.com/help/article/338) ·
[en inglés](https://www.airbnb.com/help/article/1236))
- *Sin la app*: cualquiera con el enlace la ve; existe «Compartir en modo solo lectura».
- *Guardar*: corazón → una «lista de favoritos» en «Favoritos». La de otra persona no se
  guarda: se ve o se colabora.
- *Entre varios*: se comparte y se toca el grupo de fotos para sumar gente. Con sesión, los
  colaboradores agregan y ven notas, votan a favor o en contra y proponen fechas. El dueño
  quita con «Eliminar» (aún la ve con el enlace); el invitado sale con «Salir». Hasta 100 por lista.
- *Compartir*: «Compartir» en la lista.

**Pinterest** ([tableros grupales](https://help.pinterest.com/es/article/group-boards) ·
[unirse](https://help.pinterest.com/es/article/request-to-join-a-board) ·
[seguir](https://help.pinterest.com/es/article/find-and-follow-boards) ·
[compartir en redes, 2024](https://newsroom.pinterest.com/es/news/introducing-a-new-way-to-share-pinterest-boards-on-social-media))
- *Sin la app*: el tablero se ve en la web; vista previa con su nombre y un mosaico (revisado).
- *Guardar ≠ copiar*: «···» → «Seguir» el tablero; se «Guarda» Pin por Pin en tableros propios.
- *Entre varios*: el dueño invita con «Invitar» o «Copiar enlace»; permisos «Hacer (casi)
  todo», «Guardar y comentar», «Invitar a otras personas», «Solicitudes del tablero». Solo el
  dueño quita («Eliminar»). Los demás piden entrar con «Unirse».
- *Compartir*: «···» → «Compartir tablero»; desde 2024 arma un video del tablero para historias.

**Instagram** ([ayuda](https://help.instagram.com/iphone-app/3129045784070725) ·
[TechCrunch](https://techcrunch.com/2023/03/29/instagram-now-lets-you-bookmark-posts-with-friends-and-store-them-in-a-dedicated-space/) ·
[Xataka](https://www.xataka.com/basics/colecciones-colaborativas-instagram-como-usarlas-para-guardar-publicaciones-compartirlas-amigo))
- *Sin la app*: las colecciones no se ven en la web; la publicación sí abre en `instagram.com`.
- *Guardar*: marcador → «Guardado»; se siguen cuentas y se guardan publicaciones.
- *Entre varios*: al guardar, «Crear una colección colaborativa»; vive en el chat (uno a uno
  o grupo), hasta 250 personas, y cualquiera que la vea puede eliminarla.

**YouTube** ([colaborar en playlists](https://support.google.com/youtube/answer/6109639?hl=es-419)),
por la regla de nombres: ícono de compartir → «Invitar colaboradores». Los colaboradores
agregan y **solo quitan lo que agregaron**; su foto aparece en lo que agregaron. Se apaga con
«Colaborar» (quita a todos). «Votación»: «Todos», «Solo colaboradores» o «Desactivada».

**Coinciden**: «Invitar colaboradores» se dice igual en YouTube, Spotify y Google Maps; guardar
deja la lista de su autor y viva; copiar es mandar sus cosas a una lista propia; el botón de
compartir va en la cabecera de la lista o en su «···»; sin la app siempre hay una página web.

### Lo que aplica de *Hacking Growth* y cómo se mide

- Ellis y Brown (*Hacking Growth*, Crown Business, 2017, cap. 5 «Hacking Acquisition»,
  sección «Designing Customer Loops») toman de Sean Parker que la viralidad depende de
  **carga** (a cuántas personas llega cada envío), **conversión** y **frecuencia**; el factor
  **K = invitaciones por persona × % que acepta**, y con K > 1 el producto crece solo, algo
  raro y pasajero. Los bucles que mejor funcionan son los que salen de usar el producto, el
  invitado necesita su momento «ajá» y un bucle no se deja solo. Tomado de resúmenes
  ([Andrew Clark](https://andrewclark.co.uk/product-book-summaries/hacking-growth),
  [Branch](https://www.branch.io/resources/blog/dissecting-app-virality-from-app-k-factor-to-how-to-use-emotion-to-drive-more-organic-app-downloads/));
  falta cotejar la página con el libro.
- **Tiempo del ciclo** (David Skok, [Lessons learnt: viral marketing](https://www.forentrepreneurs.com/lessons-learnt-viral-marketing/)):
  K se eleva a t/ct, así que bajar el ciclo pesa más que subir K (su ejemplo: en 20 días,
  ciclo de 2 días → 20,470 usuarios; de 1 día → más de 20 millones).
- **Medir por generaciones** (Andrew Chen, [Braindump on viral loops](https://andrewchen.substack.com/p/braindump-on-viral-loops)):
  guardar quién compartió en cada alta, comparar Gen 3 contra Gen 2 y medir por sesión (la
  mitad del factor sale en la primera). Con factores menores a 0.5 casi no se nota.
- **Para Patio**: la lista entre todos es el bucle más fuerte (para planear el viernes hay
  que invitar; carga = el grupo de WhatsApp; frecuencia = cada fin). El «ajá» del invitado
  es ver la lista sin cuenta y saber qué hay hoy en esos lugares.

---

## 2. Patio hoy

**Datos** (`supabase/migrations`)
- `collections` (título ≤ 60, descripción ≤ 240, `visibility` private · unlisted · public,
  `share_token` que nunca se usó) y `collection_places` (lugar, nota ≤ 300, orden) en
  `20260728_create_social_graph.sql`. `saved_collections` existe con RLS
  (`20260730_create_saved_collections.sql`), sin uso desde `afdd2ff` (2 nov).
- Lectura (`20261101132000_private_profiles.sql`): el dueño; **cualquier `unlisted` para
  todos, incluida la llave anónima**; `public` si `can_view_profile_content`. Los lugares se
  leen si su lista se lee. Escribe solo el dueño.
- `publish_collection` (`20261202100000_notas_por_lugar_en_listas.sql`): exige cuenta con
  correo y **borra y vuelve a escribir todos los lugares** en cada publicación.
- Moderación por trigger en título, descripción y notas (`20261101130000`); «Reportar» y
  «Bloquear» con `target_type = 'collection'` (`ContentSafetyMenu`).
- Bloqueos (`20260910000000_content_safety.sql`): política restrictiva solo para el rol
  `authenticated` (la llave anónima, como la web, no la tiene) y **en un sentido**: quien
  bloquea deja de ver las listas del bloqueado.
- `following_activity` da «armó la lista «…»» en «De quienes sigues»
  (`components/following-rows.tsx`), solo con listas `public` de los últimos 14 días.
- Eventos (`lib/analytics.ts`, `20261202110000_eventos_de_uso.sql`): `list_saved` (un lugar
  a una lista) y `list_shared`. `track_events` ya acepta sesión anónima y `platform = 'web'`.

**Cómo se comparte hoy**
- Las listas viven en el teléfono (`AsyncStorage`, `lib/collections.ts`). Al compartir, una
  privada pasa a «con enlace» y sube; al entrar se sincroniza solo lo que ya tenía `remoteId`.
- Mensaje: título (desde tu lista o una selección, también los lugares con «•») y
  `patio://coleccion-publica/<uuid>`, en `app/coleccion/[id].tsx`, `app/coleccion-publica/[id].tsx`, `app/favoritos.tsx` (una
  selección crea la lista «Selección») y `components/foodie-filter-bar.tsx`. Los lugares
  salen como `patio://patio/<id>` (`lib/share-patio.ts`, `lib/share-notice.ts`, `lib/share-review.ts`).
- La pantalla de otra persona lee `collections` por id y muestra autor, nota por lugar (o su
  reseña de ahí), «···» (reportar, bloquear) y compartir.

**Enlaces**: `app.json` tiene `scheme: "patio"` y `com.parcomx.patio` en las dos
plataformas; **no hay** `ios.associatedDomains` ni `android.intentFilters`; `web.output` es
`static` y no hay sitio ni `public/.well-known`. `app/+native-intent.ts` valida cada ruta.
`ios/` y `android/` se generan en EAS (CNG). No hay `expo-updates`: todo cambio de app pide
build de tienda. App Store `ascAppId 6760884735` (`eas.json`), equipo `JK2N262L7X`.

**Huecos encontrados**
1. **Listas con enlace enumerables**: un `select` sin filtro con la llave pública devuelve
   todas las `unlisted` (título, descripción, dueño y notas). Era P1 en la auditoría del 10 sep
   ([backend](APP_BACKEND_AUDIT_2026-09-10.md)) y sigue abierto.
2. **El enlace no se puede cortar**: usa el id de la lista; no hay código que cambie.
3. **Bloqueo a medias**: quien te bloqueó sigue abriendo tus listas por enlace; sin sesión no
   aplica ningún bloqueo.
4. **Nadie puede poner una lista en su perfil** (cerrado el 22 dic con «Agregar al perfil»): no hay control para `public`, así que la
   pestaña «Listas» de un perfil real y «armó la lista…» en «De quienes sigues» quedan vacías.
5. **Descripción**: la app deja 300 letras y la base 240; con más de 240, compartir falla con
   «Revisa tu conexión».
6. **Compartir sin sesión** termina en una alerta sin camino para entrar ni compartir al volver.
7. **Varios editores, imposible**: `publish_collection` reemplaza todo (gana el último y se
   pierde quién agregó qué) y las listas privadas nunca salen del teléfono.
8. Compartir vuelve la lista «con enlace» antes de abrir la hoja; si se cancela, así se queda
   ([auditoría 23 nov](AUDITORIA_REDACCION_Y_VIGENCIA_2026-11-23.md)).
9. `app/comunidad-acceso.tsx` conserva «para guardar esta lista» sin pantalla que lo use.

---

## 3. Los tres bucles

### 3.1 Compartir (el que cierra todo lo demás)

**Quien manda**: abre su lista → círculo de compartir → si no tiene sesión, entra con su
correo y **al volver se abre la hoja sola** → el servidor le da el enlace
(`quehayhoy.mx/lista/{código}?s={envío}`) → WhatsApp. El mensaje lleva título y enlace; la
vista previa pone lo demás.

**Quien recibe**
- *Con Patio*: tocar abre la app en la lista (enlace universal o App Link).
- *Sin Patio*: la página muestra la lista completa sin cuenta y «Abrir en Patio». En Safari
  de iOS el banner inteligente instala y, al tocar «Abrir», conserva la lista; en Android la
  tienda pasa el código por el *referrer*. Si nada de eso aplica, vuelve a tocar el enlace.
- *Ya dentro*: «Guardar lista», «Agregar a una lista» o, si fue invitación, «Unirse».

### 3.2 Guardar o llevártela

- **«Guardar lista»** (Google Maps, igual): queda en tus listas con el nombre de su autor,
  cambia cuando él la cambia, no sigue sus lugares ni manda avisos. Sin cuenta se guarda en el
  teléfono, como lo demás del visitante; con cuenta se sincroniza. El autor ve **cuántas**
  personas la guardaron, nunca quiénes (regla vigente: quién guarda es privado).
- **«Agregar a una lista»** (el nombre que Patio ya usa; Spotify: «Agregar a otras
  playlists»): en el «···» de la lista de alguien abre la hoja que ya existe
  (`components/save-to-list-sheet.tsx`), con «Nueva lista» y su título ya escrito. Como en
  Patio una lista es de lugares que sigues, **seguirás esos lugares**: la confirmación lo dice
  con el número («Seguirás 8 lugares»).
- **«Agregar al perfil» / «Quitar del perfil»** (Spotify) para que tus amigos la encuentren
  en tu perfil; respeta el perfil privado. **«Hacer privada»** (Spotify) corta todos los
  enlaces: el código cambia.

### 3.3 Lista entre todos

**Quien la arma**: su lista → «···» → «Invitar colaboradores» → hoja del sistema con el
enlace de invitación (vale 7 días, como Spotify) → grupo de WhatsApp. Bajo el título aparece
la fila de fotos; tocarla abre el panel «Colaboradores» (panel completo, nunca hoja) con
«Quitar» en cada persona y «Detener» (Apple Music) para todos.

**Quien recibe**: abre → ve la lista y «Arturo te invitó a armar esta lista» → «Unirse»
(Pinterest) → entra con su correo si hace falta («Te mandamos un código a tu correo para
unirte a esta lista») → desde cualquier ficha, «Agregar a una lista» ya le ofrece la
compartida. Puede «Salir» (Apple Music, Airbnb).

**Permisos** (modelo YouTube): cualquiera agrega lugares y su nota; cada quien quita solo lo
que agregó; el dueño cambia título y descripción, quita lugares y personas, y la detiene.
Cada lugar muestra quién lo agregó (YouTube y Google Maps lo hacen). Después: «Me gusta» por
lugar para decidir (la «Votación» de YouTube, los votos de Airbnb).

### 3.4 Avisos

| Para quién | Cuándo | Texto (provisional; la voz es de Parco) | Canal |
|---|---|---|---|
| Colaboradores | alguien agrega lugares | «Bares del viernes» · «Arturo agregó Tacos El Güero» (o «agregó 3 lugares»; uno por lista cada 30 min) | push, «Actividad social» |
| Dueño | alguien se une | «Arturo se unió a Bares del viernes» | push, «Actividad social» |
| Quien sigue al autor | lista agregada al perfil o lugar nuevo en ella | fila en «De quienes sigues» | solo en la app |
| Quien guardó | cambios del autor | nada (Spotify y Google Maps no avisan) | — |

Se arma en `send-community-notification` con dos tipos nuevos (`list_join`, `list_place`),
deduplicados con `notified_at` como los comentarios; entre personas bloqueadas no sale nada.

### 3.5 Guardar la lista de alguien: avisar, permiso y cobro (Jev, 7 dic 2026)

Parco preguntó si a Arturo se le avisa, si lo permite y si se cobra («es un bucle de viralidad
y compromiso»). Jev, 42 comensales y 8 creadores
([script](research/jev_listas_guardar_2026-12-07.py),
[resultado](research/jev-listas-guardar-2026-12-07.json)):

| Pregunta | Resultado | Qué se hace (Parco: sí, 8 dic; construido el 12) |
|---|---|---|
| Comensal: ¿con cuál la guardas? | solo cuántos 60 %, aviso con tu nombre 28 %, pedir permiso 12 % | Quién guarda sigue privado, como Instagram; regla vigente desde nov |
| Comensal: para ir a sus bares, ¿guardar o copiar? | guardar (con su nombre, cambia con él) 91 %, copiar 9 % | «Guardar lista» es la acción; sin «copiar como tuya» la lista entera |
| Comensal: ¿te molesta que vea tu nombre? (0–4) | 1.35 | Poco, pero baja la guardada: no vale la pena |
| Comensal: ¿pagarías 29 al mes por guardar? (0–4) | 1.24 | Nadie paga (decidido el 2 nov) |
| Creador: ¿qué te da ganas de armar otra? | avisos por cantidad sin nombres 59 %, un aviso con nombre por persona 35 %, ningún aviso 6 % | Al dueño, cuántos en su lista y un aviso a las 10, 50, 100, 500…; sin nombres |
| Creador: ¿abierta o con permiso? | abierta 98 % | Sin permiso; «Hacer privada» la quita a todos |
| Creador: ¿gratis, de pago o una especial? | gratis 72 %, una especial 26 %, de pago 2 % | Gratis; «listas para suscriptores» después, si el creador quiere (2 nov) |
| Creador: ¿necesitas saber quiénes? (0–4) | 2.67 | El nombre llega por «Seguir», que es público; guardar no |
| Creador: ¿te molesta que la copien sin tu nombre? (0–4) | 2.97 | Su nombre viaja siempre con la lista; los lugares sueltos se agregan desde «Añadir a lista» |

Cambia respecto de §3.2 y §3.4: el dueño sí recibe avisos (por cantidad) y la lista entera ya
no se copia como tuya.

---

## 4. Nombres recomendados

| Control | Nombre | De dónde |
|---|---|---|
| Compartir | ícono de flecha curva, «Compartir lista» para VoiceOver | Ya decidido (YouTube, Facebook, TikTok) |
| Guardar la de alguien | «Guardar lista» → «Guardada» | Google Maps («Guardar lista» / «Guardado»); Instagram: se siguen cuentas, se guardan publicaciones |
| Llevarte sus lugares | «Agregar a una lista» | Ya en la ficha; Spotify «Agregar a otras playlists» |
| Ponerla en tu perfil | «Agregar al perfil» / «Quitar del perfil» | Spotify (en México, «Eliminar del perfil»; en Patio «Quitar» saca sin borrar, como en la lista) |
| Cortar enlaces | «Hacer privada» | Spotify |
| Invitar | «Invitar colaboradores» | YouTube, Spotify y Google Maps, idéntico |
| Las personas | «Colaboradores» | Spotify, Google Maps, Pinterest |
| Entrar por invitación | «Unirse» | Pinterest |
| Sacar a alguien / irse / terminar | «Quitar» / «Salir» / «Detener» | Apple Music («Quitar participante», «Salir», «Detener»); Airbnb «Salir» |
| Estados | «Privada», «Compartida» | Google Maps |

Unificar con la ficha: «Añadir» en la barra de selección pasa a «Agregar», y «Añadir a lista»
(`app/favoritos.tsx`, `components/place-list.tsx`) a «Agregar a una lista» (Spotify México y
Google y Apple en Latinoamérica dicen «Agregar»).

---

## 5. Pantallas para maquetar antes de construir

Stills en claro y oscuro con casos largos (título de 60, «Jardines del Pedregal de San
Ángel», nota de 300, 1 y 100 lugares, 50 colaboradores, «12,480 personas la guardaron»); la
letra grande aparte.

1. **Vista previa en WhatsApp** (burbuja): A) mosaico con fotos de los lugares y el título;
   B) tarjeta de marca con el título y «Lista de Arturo M. · 8 lugares».
2. **Página web**: lista, invitación, «no disponible»; con y sin banner de iOS.
3. **Lista de alguien en la app**: dónde va «Guardar lista» (naranja; «Guardada» en gris,
   como «Seguir» y «Siguiendo») — A) `Button` de 50 a lo ancho bajo el autor; B) compacto de
   36 junto al autor, como «Seguir»; C) ícono en la barra. «···» con «Agregar a una lista»,
   «Reportar», «Bloquear».
4. **Tu lista**: «···» con «Compartir», «Invitar colaboradores», «Agregar al perfil», «Hacer
   privada», «Eliminar lista»; el estado «Compartida» y cuántos la guardaron.
5. **Invitación y «Colaboradores»**: «Unirse» con y sin sesión; panel con «Quitar», «Salir»,
   «Detener»; lugares con quién los agregó (círculo de 20 o línea gris).
6. **Dónde viven las guardadas y las compartidas**: A) grupo «guardadas» en «Listas» de
   Patios, que abren la lista en vez de filtrar (sus lugares no son tuyos); B) en tu perfil,
   pestaña «Listas», visible solo para ti (el «Guardado» de Instagram). Con «Ver en el mapa».
7. **Confirmación de «Agregar a una lista»** con «Seguirás 8 lugares», y el aviso push.

---

## 6. Modelo de datos y migraciones (propuesta, sin aplicar)

**A. `listas_por_enlace`** — se puede hacer ya
```sql
-- Código del enlace: corto y se cambia al hacerla privada (share_token nunca se usó).
alter table public.collections add column share_code text unique
  check (share_code is null or share_code ~ '^[A-Za-z0-9]{10}$');
-- Trigger: visibilidad 'private' → share_code null; cualquier otra y sin código → código nuevo.

-- La descripción mide 300, como en la app (también en publish_collection).

-- Una lista con enlace ya no sale en un select general: se abre con su código.
drop policy "collections readable by audience" on public.collections;
create policy "collections readable by audience" on public.collections for select using (
  auth.uid() = owner_id
  or (visibility = 'public' and public.can_view_profile_content(owner_id)));

-- shared_list(p_code text) returns jsonb — security definer, para anon y authenticated:
--   título, descripción, autor (nombre, foto, usuario), lugares (nombre, colonia, giros,
--   foto, nota) y, solo al dueño, cuántas personas la guardaron. Nada si es privada, si el
--   perfil privado no la deja ver o si hay bloqueo en cualquier sentido.
-- list_link(p_collection_id uuid) returns text — solo el dueño: hoy
--   'patio://coleccion-publica/' || código; con dominio, 'https://quehayhoy.mx/lista/' ||
--   código. Cambiar de dominio es una migración, no un build.
```
La pantalla de otra persona pasa a leer con `shared_list`. Los enlaces viejos con uuid dejan
de abrir; como la app no está en tienda, solo afecta a quien probó.

**B. `guardar_listas`**
- `saved_collections` ya existe: escribir solo con `save_list(p_code, p_saved)` (cuenta con
  correo, lista visible) y leer con `saved_lists()` (las que sigues pudiendo ver).
- `collections.copied_from` (opcional) para atribuir copias publicadas.

**C. `listas_entre_varios`**
```sql
create table public.collection_members (
  collection_id uuid not null references public.collections(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (collection_id, user_id));
alter table public.collections
  add column invite_code text unique check (invite_code is null or invite_code ~ '^[A-Za-z0-9]{12}$'),
  add column invite_expires_at timestamptz;
alter table public.collection_places
  add column added_by uuid references auth.users(id) on delete set null,
  add column added_at timestamptz not null default now(),
  add column notified_at timestamptz;
```
- `is_list_member(p_list)`; la lectura de `collections` suma `or public.is_list_member(id)`;
  `collection_members` solo la leen sus miembros y se escribe solo por funciones.
- Funciones: `list_invite` (dueño, código nuevo por 7 días), `join_list(p_code, p_invite)`,
  `leave_list`, `remove_list_member`, `stop_list_collaboration` (borra miembros e
  invitación), `add_list_place`, `remove_list_place` (quien lo agregó o el dueño),
  `set_list_place_note` (quien lo agregó).
- `publish_collection`: con miembros solo cambia título, descripción y visibilidad; nunca
  reemplaza lugares. Una lista entre varios vive en el servidor (la app la guarda de caché).
- Bloqueos: `join_list` se niega si hay bloqueo en cualquier sentido con el dueño; un trigger
  en `blocked_users` saca al bloqueado de las listas de quien bloquea y viceversa.
- Topes: 50 colaboradores y 100 lugares por lista (Airbnb usa 100), 20 invitaciones al día.
  La moderación de notas ya existe en `collection_places`. «Hacer privada» detiene la colaboración.

**D. `eventos_de_listas`**: los nombres de §9 en `app_event_names` (lo demás se ignora).

---

## 7. La página web

- **Rutas** (mismo dominio que ya se decidió en [DECISIONES §9](DECISIONES_2026-11-07.md)):
  `/lista/{código}` (con `?s=` y, para invitar, `?unirse={invitación}`), `/app` (manda a
  App Store o Play; en Play con `referrer`), `/.well-known/apple-app-site-association`,
  `/.well-known/assetlinks.json`; después `/l/{lugar}`, `/privacidad`, `/terminos` y
  `/eliminar-cuenta`, que las tiendas ya piden.
- **HTML hecho en el servidor**, ligero, con:
  `og:title` = el título sin marca (WhatsApp lo pide así), `og:description` ≈ «Lista de Arturo M.
  · 8 lugares» (≤ 80 letras, como «Playlist · 50 canciones» de Apple Music), `og:image`
  absoluta, `og:url` limpia (sin `?s=`), `og:site_name` «Patio»;
  `<meta name="apple-itunes-app" content="app-id=6760884735, app-argument=…">`;
  `noindex` en listas con enlace; claro u oscuro según el teléfono.
- **Contenido**: título, autor con su foto, descripción y lugares (foto o ícono del giro,
  nombre, colonia · giro, nota); si un lugar publicó hoy, decirlo. Una sola acción naranja,
  «Abrir en Patio», y debajo las insignias oficiales de las tiendas. Pie con «¿Qué hay hoy?»
  y «Saaaaaaabes.» juntos y el aviso de privacidad. Invitación: «Arturo te invitó a armar
  esta lista» y «Unirse en Patio». Cero viudas y casos largos, como en la app.
- **«Abrir en Patio»** apunta a otro host (`abrir.quehayhoy.mx/lista/{código}`): Apple
  deja en Safari los toques al mismo dominio y abre la app desde otro; si no está instalada,
  ese host manda a `/app`. Probarlo también dentro de Instagram.
- **Instalación diferida**: Android con Install Referrer (`expo-application`,
  `getInstallReferrerAsync`, módulo nativo → build); iOS con el banner inteligente. Firebase
  Dynamic Links se apaga el 11 de enero de 2027 (corregido el 29 dic 2026 con su página de
  preguntas, https://firebase.google.com/support/dynamic-links-faq; antes decía 25 ago 2025): no se usa.
- **Imagen**: función de Supabase con `@vercel/og` (ejemplo oficial; la imagen sí se puede
  servir desde su dominio), 1200 × 630 en JPG < 300 KB, guardada en Storage y versionada por
  `updated_at`. WhatsApp pide `<head>` en los primeros 300 KB, imagen < 600 KB, ≥ 300 px
  de ancho y proporción ≤ 4:1 ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)).
- **Seguridad**: escapar todo texto de la persona, CSP, caché de 60 s en el borde y tope por IP.
- **Fuentes**: la licencia pendiente de Monument y Neue Montreal debe cubrir web e imagen
  hecha en servidor; si no, otra letra en la página.

**Archivos para el dominio**
```json
{ "applinks": { "details": [ { "appIDs": ["JK2N262L7X.com.parcomx.patio"],
  "components": [ { "/": "/lista/*" }, { "/": "/l/*" } ] } ] } }
```
```json
[{ "relation": ["delegate_permission/common.handle_all_urls"],
   "target": { "namespace": "android_app", "package_name": "com.parcomx.patio",
     "sha256_cert_fingerprints": ["<SHA-256 de Play App Signing>", "<SHA-256 de EAS>"] } }]
```
En `app.json`: `ios.associatedDomains` con `applinks:quehayhoy.mx` y
`applinks:abrir.quehayhoy.mx`; `android.intentFilters` con `autoVerify: true`, `https`, esos
dos hosts y `pathPrefix` `/lista/` y `/l/`. En `app/+native-intent.ts`: `/lista/{código}` →
`/coleccion-publica/{código}` (con `s` y `unirse`) y `/l/{id}` → `/patio/{id}`, sin perder la
validación actual.

---

## 8. Infraestructura

**¿Edge Functions de Supabase sirven `text/html` en `*.supabase.co`?** No. La documentación
dice «HTML content is not supported» y que un `GET` con `text/html` se reescribe a
`text/plain` ([métodos](https://supabase.com/docs/guides/functions/http-methods),
[límites](https://supabase.com/docs/guides/functions/limits)); desde el 2 oct 2024 solo se
permite con dominio propio ([changelog](https://supabase.com/changelog/29633-xhtml-responses-are-only-allowed-with-a-custom-domain-enabled)).
El dominio propio es un complemento de $10/mes sobre un plan de pago (Pro desde $25/mes),
solo subdominio, y Supabase avisa que no es para hospedar páginas
([dominios](https://supabase.com/docs/guides/platform/custom-domains),
[precios](https://supabase.com/pricing)). Supabase queda para datos e imagen: el plan
gratis da 500 mil invocaciones al mes, por eso la imagen va en caché.

| Opción | Costo | Parco decide, compra o crea | Se deja listo sin dominio |
|---|---|---|---|
| **Dominio** `quehayhoy.mx` (+ `.com.mx`) | .mx ≈ $185–445 MXN al año ([GoDaddy MX](https://www.godaddy.com/resources/latam/crearweb/cuanto-cuesta-dominio-web-precios-extensiones)); libres el 11 nov | Comprarlo (Jev lo eligió) y dar acceso al DNS | Todo lo demás; el dominio ya puede ir en el build (abajo) |
| **Cloudflare Pages** + Functions (recomendado) | $0: estáticos sin límite, funciones dentro de 100 mil solicitudes al día y 10 ms de CPU, 100 dominios por proyecto ([límites](https://developers.cloudflare.com/pages/platform/limits/), [Workers](https://developers.cloudflare.com/workers/platform/pricing/)) | Crear cuenta; el dominio raíz pide sus nameservers en Cloudflare ([dominios](https://developers.cloudflare.com/pages/configuration/custom-domains/)) | Mini sitio en el repo, probado en local y luego en `*.pages.dev` |
| **EAS (Expo) Hosting** | Gratis 100 mil solicitudes al mes en `*.expo.app`; dominio propio con Starter, $19/mes (trae $45 de builds) ([precios](https://expo.dev/pricing), [dominio](https://docs.expo.dev/eas/hosting/custom-domain/)) | Nada para `*.expo.app` (la cuenta existe); Starter para el dominio | Igual, desplegado ya. En SDK 54 las rutas API piden `web.output: "server"`, que también publicaría la web de toda la app: mejor un proyecto aparte |
| **Vercel** | Hobby solo para uso personal no comercial; Pro $20 por persona al mes ([Hobby](https://vercel.com/docs/plans/hobby)) | Cuenta y Pro | Igual en `*.vercel.app`; no aporta frente a Cloudflare |

**El dominio puede ir antes de existir.** Si el build de tienda sale antes de la compra,
conviene incluir ya `quehayhoy.mx` en `associatedDomains` e `intentFilters`: la CDN de Apple
pide el archivo en 24 h y los teléfonos revisan cerca de una vez por semana
([Apple](https://developer.apple.com/documentation/xcode/supporting-associated-domains));
Android 15+ vuelve a verificar en hasta 7 días y Android 14 o anterior solo al instalar o
actualizar ([Android](https://developer.android.com/training/app-links/verify-applinks)).
Como el enlace lo da el servidor (`list_link`), pasar de `patio://` a `https://` no pide build.

---

## 9. Medición

- **Envío**: cada vez que alguien comparte se genera un id al azar (`s`), que va en el enlace
  y en el evento; la primera apertura lo guarda para atribuir lo que siga. No identifica a nadie.
- **Eventos nuevos** (además de `list_shared`, que suma `share_id`, `list_code` y si es invitación):

| Evento | Cuándo |
|---|---|
| `list_opened` | abre la lista de alguien (`source`: enlace, perfil, actividad; `share_id`) |
| `list_web_view` / `list_web_cta` | la página se carga / toca «Abrir en Patio» o una tienda |
| `list_followed` / `list_unfollowed` | «Guardar lista» / quitarla (`list_saved` sigue siendo un lugar a una lista) |
| `list_copied` | «Agregar a una lista» con sus lugares (cuántos, lista nueva o existente) |
| `list_profile` | «Agregar al perfil» o «Quitar del perfil» |
| `list_joined` / `list_left` | se une / sale de una lista entre varios |
| `list_place_added` | alguien agrega un lugar a una lista entre varios (dueño o colaborador) |
| `app_open` | la primera apertura tras un enlace lleva `share_id` |

- **Bucle**: compartidas por persona (frecuencia) × aperturas por envío (carga) × % que
  instala y vuelve (conversión) = K. Por cohorte semanal: nuevas instalaciones activas con
  `share_id` ÷ personas activas. **Tiempo del ciclo**: mediana de días entre la primera
  apertura por enlace y el primer `list_shared` de esa persona. Con volumen, Gen 3 / Gen 2.
- **Límite**: en iOS una instalación desde la web solo se atribuye por el banner; las
  aperturas de quien ya tenía Patio sí cuentan siempre. La página manda sus eventos con
  `track_events` y un id al azar del navegador; va en el aviso de privacidad.

---

## 10. Riesgos

- **Privacidad**: cerrar el hueco 1 antes de promover; el enlace es el permiso (reenviado lo
  ve cualquiera, también sin cuenta), por eso «Hacer privada» cambia el código; en una lista
  entre varios los demás ven tu nombre y tu foto (Google Maps igual): decirlo al unirse, y en
  la web solo «Arturo y 3 personas más»; quién guardó tu lista no se muestra; actualizar el
  aviso de privacidad (página, `share_id`, eventos web).
- **Bloqueos**: `shared_list` y `join_list` se niegan en los dos sentidos; bloquear saca de
  las listas entre varios y apaga los avisos; la web sin sesión no puede bloquear (para eso
  está «Hacer privada»).
- **Spam y abuso**: invitaciones de 7 días y topes; cada quien solo quita lo suyo; moderación
  y «Reportar» que ya existen; avisos agrupados (uno por lista cada 30 min) dentro de
  «Actividad social»; tope por IP en la lectura y la imagen; listas armadas para promover un
  negocio, por reportes.
- **Producto**: «Agregar a una lista» sigue N lugares (N campanas): confirmarlo con el número.
  Guardada y llevártela se parecen: nombres de Google Maps y Spotify y una línea en Ayuda.
- **Técnico**: dentro de Instagram los enlaces universales no siempre abren (por eso el otro
  host); WhatsApp arma la vista previa desde el teléfono que envía, así que la página debe
  responder rápido; la caché de Apple tarda hasta una semana.

---

## 11. Qué se construye ya y qué espera al dominio

| Paso | App (build) | Servidor | Página | Dominio |
|---|---|---|---|---|
| **0. Seguridad y compartir que nunca falle** — ya | Leer con `shared_list`; compartir sin sesión manda a entrar y comparte al volver; pide el enlace a `list_link`; descripción alineada; `share_id` y eventos; dominios en `app.json` y `+native-intent`; `expo-application` para el *referrer* de Android | Migración A y D | Mini sitio en el repo e imagen con `@vercel/og`, en local | No |
| **1. Enlace que abre** | Nada nuevo si el paso 0 salió en el build | `list_link` → `https://` | Desplegar, archivos `.well-known` con el SHA-256 de Play, banner, `/app` | **Sí** |
| **2. Guardar o llevártela** | «Guardar lista», «Agregar a una lista», guardadas, «Agregar al perfil», «Hacer privada» | Migración B | — | No (se puede hacer mientras llega) |
| **3. Entre todos** | Invitar, «Unirse», «Colaboradores», autor por lugar, avisos | Migración C y dos tipos de aviso | Variante de invitación | Para invitar por WhatsApp; se prueba con `patio://` |

El paso 0 cabe en el build de tienda pendiente ([CIERRE_MVP §3](CIERRE_MVP_2026-12-02.md));
2 y 3 van después de salir. Antes de cada build, la revisión `eas-build-check`.

---

## 12. Decisiones para Parco (sí / no)

1. Comprar `quehayhoy.mx` y `quehayhoy.com.mx` antes del build de tienda.
2. Página en Cloudflare Pages ($0, crear cuenta) o en EAS Hosting ($19/mes con dominio).
3. **Reabre el 2 nov** (`afdd2ff`): volver a guardar listas como «Guardar lista». Se quitó
   «Seguir lista» porque lo guardado no aparecía en ningún lado; ahora vive en «Listas» con
   su autor. Seguir a la persona sigue en su perfil, y lugares y personas se siguen igual.
4. Llevarte una lista = «Agregar a una lista» con la hoja que ya existe, siguiendo sus lugares.
5. Colaboradores como YouTube: agregan y quitan solo lo suyo.
6. «Agregar al perfil» para que tus amigos vean tus listas.

Sin cambio: lo que se abre encima es panel completo (3 dic), personas y listas entran desde
la derecha (3 dic), sin feed (2 nov) y la hoja de «Agregar a una lista» se queda como está.
