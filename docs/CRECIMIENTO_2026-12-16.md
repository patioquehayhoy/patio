# Crecimiento: entrar, correos, invitaciones, sugerencias y lo demás (16 dic 2026)

> Encargo de Parco (16 dic): «hay que hacer lo que no tenemos… lo de B, C, D y demás sí hay que
> hacerlas y meter en el brandbook y estrategia porque sí o sí hay que tenerlo; ya los diseño
> (campaña, look & feel)». Este documento dice qué quedó construido, cómo se usa, qué falta y
> qué decisión reabre cada cosa. Los textos entre comillas son provisionales: la voz de marca
> la da Parco. Brandbook: parte 5 (Producto), páginas 09 a 12: «Entrar», «Invitaciones»,
> «Sugerencias para ti» y «Correos» (`artifacts/patio-sistema.html`). Cómo llega cada mensaje,
> con casos largos: `artifacts/patio-mensajes.html`, que sale del código de verdad con
> `node scripts/design/mensajes.cjs`.

**Lado difícil hoy: el negocio que publica su menú diario.** Todo lo de aquí se ordenó para
ayudarle: la invitación que paga es la de un negocio a otro (un mes de Pro a los dos cuando el
invitado publica tres días), los correos de la primera semana son del negocio, y el mapa de
huecos dice a qué colonias ir a invitar fondas. Lo de comensales (sugerencias, búsqueda en
reseñas, calificar) crece el lado fácil sin ponerle barreras al difícil.

## Resumen

| | Qué es | Dónde vive | Interruptor | Estado |
|---|---|---|---|---|
| A | Entrar con Apple (y Google) | `lib/social-sign-in.ts`, `components/social-sign-in.tsx`, los dos accesos | `entrar_apple`, `entrar_google` (prendidos el 17 dic) | Proveedores en Supabase (17 dic); Apple sale con el build nuevo |
| B | Correos de ciclo de vida | `supabase/functions/send-lifecycle-emails`, `_shared/email.ts`, `email-unsubscribe` | Cada correo, su llave en Notificaciones › Correo | En producción en modo de prueba: cuenta, no manda (falta Resend) |
| C | Invitaciones con código | `lib/invites.ts`, `app/codigo.tsx`, `app/invita/[code].tsx`, `components/invite-settings.tsx` | `invitaciones` | Construido y con base en producción |
| D | Sugerencias para ti | `lib/people-suggestions.ts`, `components/people-suggestions.tsx`, `app/personas.tsx` | `sugerencias_personas` | Construido y con base en producción |
| E | Buscar en lo que dicen las reseñas | `lib/review-search.ts`, `search-intent`, RPC `search_reviews` | `busqueda_en_resenas` | Construido; función desplegada |
| H | Calificar Patio en la tienda | `lib/store-review.ts` | `calificar_app` | Construido; sale con el build nuevo |
| K | Interruptores y grupos | `lib/flags.ts`, tabla `feature_flags` | — | En producción |
| L | Mapa de huecos (Voronoi) | `scripts/growth/voronoi-huecos.mjs` | — | Corre hoy con lugares de ejemplo |

Base: migraciones `20261216100000_crecimiento.sql` y `20261216120000_campana_por_funcion.sql` (en
producción el 16 dic). Pruebas: `scripts/tests/growth.test.cjs` (interruptores, códigos,
premios, calificar, entrar con Apple o Google y cada correo con su enlace de baja).

---

## A. Entrar con Apple y Google

- **Orden y forma.** Apple primero y al menos igual de visible que lo demás (App Store 4.8 y la
  guía de «Sign in with Apple»): su botón oficial blanco «Continuar con Apple» (los dos accesos son
  oscuros), de 50 y esquina 12.5, arriba del correo. Google, el mismo `Button` con el tema claro de
  [su guía de marca](https://developers.google.com/identity/branding-guidelines), tal cual: fondo
  #FFFFFF, filo de 1 pt #747775, texto #1F1F1F y su «G» de colores (`assets/images/google-g*.png`),
  «Continuar con Google». Es la única excepción a la paleta y al botón sin contorno, anotada en
  `interface-system.test.cjs`. El correo con código se queda.
- **En iPhone, Google solo junto a Apple**: la App Store pide una opción como la de Apple cuando hay
  otra de terceros (4.8). Si Apple no está, Google tampoco sale en iPhone.
- **El título y una línea, a la izquierda, en los dos accesos** (Parco y Jev, 16 dic; ver M):
  negocio «Que te encuentren hoy.» + «Publica tu menú del día y apareces en el mapa.»; comensal
  «Entra a Patio.» + «Para publicar tu reseña.» (o lo que iba a hacer). Con qué se entra ya lo
  dicen los botones. Ya enviado, los dos dicen lo mismo: «Revisa tu correo.», «Te mandamos un
  código y un enlace a» + el correo, «Revisa spam si el correo no aparece.» y «Usar otro correo».
- **La última vez** (`lib/last-sign-in.ts`): arriba de los botones, «La última vez entraste con
  Google.»; con correo, ya viene escrito. Si escribe otro correo: «¿Entrar con otra cuenta?» antes
  de mandar el código. Lo recuerda el teléfono (se borra al eliminar la cuenta), así nadie abre una
  segunda cuenta sin querer; con el negocio importa más, porque la fonda se quedaría en la otra.
- **Al entrar**, el mismo destino que el código del correo (`signedInDestination`). Apple da el
  nombre solo la primera vez: se guarda y se propone en «Tu perfil» sin darlo por puesto.
- **Negocio con Apple**: si eligió «Ocultar mi correo», su cuenta queda con el correo de relevo
  de Apple; los avisos llegan igual (Apple los reenvía).
- **Para prenderlo** (Parco, 5 minutos):
  1. Supabase › Authentication › Sign In / Providers › Apple: activar y en *Client IDs* poner
     `com.parcomx.patio` (para iPhone no hace falta llave secreta).
  2. Build nuevo de EAS (trae `expo-apple-authentication` y `usesAppleSignIn`).
  3. `update feature_flags set enabled = true where key = 'entrar_apple'` (lo corro yo).
- **Google** necesita un cliente OAuth de Google Cloud (web) con su secreto en Supabase ›
  Providers › Google y `patio://login-callback` en las URL permitidas (ya está). Luego se
  prende `entrar_google`.

## B. Correos

Anatomía (la de Instagram con la letra y medidas de los correos de entrar): logo, título 24/30,
texto 17/24, un botón naranja de 50 y esquina 12.5, si hay «Sugerencias para ti» con «Ver todo»
y tres personas (foto, nombre, por qué y «Ver perfil»), y el pie: por qué te llegó, «Dejar de
recibir estos correos» y Ayuda. Ninguna palabra sola en el último renglón.

| Correo | A quién | Cuándo | Llave |
|---|---|---|---|
| «Tu primer menú, en un minuto» | Negocio que no ha publicado | Día 1 | Consejos |
| «Que tus clientes te sigan» | Negocio | Día 3 | Consejos |
| «Avisa cuando algo cambie» | Negocio | Día 7 | Consejos |
| «Ganaste un mes de Patio Pro» | Quien ganó por invitar | Al ganarlo | Consejos |
| «X se unió con tu invitación» | Quien invitó | Al usarse su código | Amigos |
| «Esta semana en tus reseñas» | Quien recibió me gusta o comentarios y no abrió Patio en 3 días | Lunes | Amigos |
| «Mira quién está en Patio» | Perfil que no abrió Patio en 7 días | Lunes, máximo uno cada 6 días | Amigos |
| Novedades (`email_campaigns`) | Todos, comensales o negocios, y si se quiere un interruptor | Cuando Parco lo programe | Novedades |

- Salen a las 11 am de la Ciudad de México (pg_cron `patio-correos`), una sola vez cada uno
  (`email_log`), máximo 800 por corrida.
- **Los tres interruptores empiezan encendidos**, Novedades también (Parco, 16 dic: «sí, de una
  vez»). Se apagan en Notificaciones › Correo o con el enlace del pie.
- **Dejar de recibirlos**: cada correo trae su enlace firmado y el encabezado
  `List-Unsubscribe` (Gmail y Apple Mail ponen su botón). Apaga solo ese tipo; también en
  Notificaciones › Correo.
- **Una campaña nueva** es una fila en `email_campaigns` (llave, grupo, asunto, título, texto,
  botón https y fecha). Con `flag`, solo a quien ya ve esa función, con las reglas de la app:
  quienes prueban primero, luego su papel y su porcentaje; si la función va por zonas, la
  campaña espera (el servidor no sabe en qué zona anda cada quien). Así se prueba con el 5 %
  antes de mandarla a todos.
- **Para que salgan** (Parco): cuenta de Resend, dominio `quehayhoy.mx` con sus registros DNS
  (SPF, DKIM y DMARC) y luego `RESEND_API_KEY` y `EMAIL_FROM` como secretos de la función (lo
  corro yo). Sin la llave, cada día cuenta lo que mandaría y no manda nada.
- Los enlaces llevan a la tienda mientras no exista la página; con `PATIO_WEB_URL` llevarán a la
  ruta de la app (`/hoy`, `/personas`, `/foodie/…`) con enlaces universales.

## C. Invitaciones

- **Código** de seis letras y números por cuenta (sin 0, O, 1 ni I: se dicta sin dudas). Se comparte con
  la hoja del sistema (WhatsApp primero) con las dos tiendas y dónde se escribe: «Al abrir Patio,
  toca «Tengo un código».». A un negocio le llega el mensaje largo firmado con el nombre de quien
  invita («— Ana R.», «— Fonda Doña Rosa»); a los amigos, uno corto y sin firma (ver M).
- **«Tengo un código» en la bienvenida**, abajo de «¿Tienes un negocio?», y en Ajustes. Sin cuenta,
  el código se guarda y se regresa a donde estabas («Guardamos tu código. Se usa solo en cuanto
  entres a tu cuenta.»); se usa al entrar, sin pasos de más.
- **Sin `patio://` en el mensaje**: WhatsApp solo abre enlaces https y se vería sin poder tocarse.
  La ruta `patio://invita/CÓDIGO` sigue abriendo «Código de invitación» con el código escrito desde
  donde sí se abre (Notas, la cámara), y la usará el enlace de la página de Patio, el que sobrevive
  a la instalación, cuando exista el dominio.
- **Premio** (lado difícil): el negocio que llega con un código gana un mes de Pro cuando publica
  su menú tres días distintos, venga de quien venga el código (también el de un comensal que
  invita a su fonda). Quien invita gana su mes solo si es dueño principal de un negocio, máximo 12
  meses al año. Si ya paga en la tienda, sus días esperan; un mes de fundador o de invitación se
  alarga. Los correos dicen «los dos ganan» solo cuando es así.
- **Comensales** invitan a sus amigos y a su fonda; no ganan Pro: quien llegó con tu código sale
  primero en tus sugerencias y tú en las suyas.
- **Reglas**: un código por cuenta, en sus primeros 30 días, nunca el propio, nunca de alguien
  bloqueado. «Tengo un código» desaparece de Ajustes pasados los 30 días.
- Dónde: Ajustes del comensal («Invita a tus amigos», «Invita a tu fonda», «Tengo un código»),
  Ajustes del negocio («Invita al negocio de al lado», «Tengo un código») y arriba de «Sugerencias
  para ti». Cada fila dice lo que ya pasó («2 personas llegaron con tu código», «Llevas 30 días de Pro
  por invitar»).

## D. Sugerencias para ti

- **Orden** (como Instagram): quien llegó con tu invitación o te invitó; quien te sigue y tú no
  («Te sigue», con «Seguir también»); a quien siguen las personas que sigues («Caro en común»,
  «Caro y 2 más en común»); y quien sigue dos o más de tus lugares («3 lugares en común», solo
  perfiles públicos). Nunca tus contactos, nunca alguien bloqueado, ni a quien ya sigues o
  quitaste.
- **Dónde**: al final de Actividad y de tus seguidores y seguidos, tres personas y «Ver todo»,
  que abre el panel completo con ✕ (`/personas`), el mismo al que llegas al usar un código.
- **Filas** iguales a Seguidores: foto, nombre, por qué y «Seguir» en naranja. Mantener
  presionado quita la sugerencia (con su confirmación; con VoiceOver es una acción de la fila).
- **Reabre**: Parco dijo «nunca contactos» al hablar de privacidad; si un día se quiere «Buscar
  amigos de tus contactos», es una decisión aparte con su aviso.

## E. Buscar en lo que dicen las reseñas

Con la búsqueda con IA, «dónde sirven porciones grandes y barato» busca también en las reseñas
publicadas (índice de texto en español) y sube los lugares donde la gente lo dijo. La IA ahora
entiende zona («en la Roma»), orden («los mejores», «los más cerca») y «de mis lugares». Nunca
muestra reseñas de alguien bloqueado. El modelo de `search-intent` no cambió.

## H. Calificar Patio

Copiado de las reglas de las tiendas, que siguen todas las apps (Airbnb y Uber incluidas; ninguna
publica en qué momento exacto lo pide):

- **Solo la hoja del sistema**, sin preguntar antes «¿te gusta Patio?» ni un botón propio que la
  abra (Google Play lo prohíbe; Apple pide preferir su hoja). iOS decide si sale, máximo tres veces
  al año.
- **En un momento de satisfacción**, al terminar algo; nunca al abrir ni a media tarea (Apple).
- **Al menos dos semanas entre una y otra** (la guía de Apple sugiere «una semana o dos»).

En Patio, una vez en cada momento: al publicar una reseña de 4 o 5 estrellas desde la segunda (la
primera ya ofrece «Tus visitas» y no se enciman; la reseña es del lugar y no se pregunta nada de
Patio), y al tercer día con menú publicado.

Fuentes: [Apple, Ratings and reviews](https://developer.apple.com/app-store/ratings-and-reviews/),
[la guía de Apple citada por Gruber](https://daringfireball.net/linked/2026/04/17/apples-developer-guidelines-for-ratings-and-review-prompts)
y [Google Play, In-App Review](https://developer.android.com/guide/playcore/in-app-review).

## K. Interruptores, grupos y la difusión de innovaciones

`feature_flags` decide, sin build nuevo, quién ve cada cosa: prendido o apagado, porcentaje de
cuentas (el mismo corte en el teléfono y en el servidor, `patio_bucket`), papel (comensal o
negocio), zonas (prefijo de geohash: «9g3w» es una parte de la Ciudad de México) y personas de
prueba. La app guarda la última respuesta y funciona sin red. El papel y la zona son los mismos
que ya anota el registro de uso (`setAnalyticsRole` y `setAnalyticsZone`, una colonia): no se
manda nada nuevo, el teléfono decide solo.

Para lanzar algo como en «Difusión de innovaciones» de Rogers: 3 % primero (los innovadores),
luego 16 % (primeros adoptantes), 50 % y 100 %, mirando en cada paso que la métrica de esa cosa
no baje. Por zona sirve para lo que depende de la densidad (sugerencias por lugares en común,
huecos del mapa): se prende donde ya hay negocios.

## L. Mapa de huecos (Voronoi)

`node scripts/growth/voronoi-huecos.mjs` hace `docs/research/voronoi-huecos-AAAA-MM-DD.html`: cada
negocio se queda con la parte de la ciudad que tiene más cerca; en naranja, lo que queda a más de
15 minutos a pie del negocio más cercano, y encima las zonas donde se abrió Patio en 30 días. Un
círculo azul en naranja es una colonia con gente buscando y sin fonda en Patio: ahí se invita
primero. Hoy usa los lugares de ejemplo porque todavía ningún negocio tiene ubicación.

De dónde salió: la lista de Parco del 16 dic («preguntar por diagrama de Voronoi, cómo se puede
aplicar»). Se propusieron tres usos y se construyó el interno (a dónde ir a invitar); los otros
dos esperan negocios: la zona de cada negocio para su plan Pro («a quién le quedas más cerca») y,
en el mapa, el más cercano de cada zona. Hoy no dice nada útil: son 28 lugares de ejemplo y
`app_events` está vacío (sin círculos de demanda). Sirve con 10 a 20 negocios reales y unas
semanas de aperturas.

---

## El feed algorítmico: cómo lo hacen las grandes y qué sería en Patio

Sí: sale de lo que se sabe de cada persona por cómo usa la app. Instagram, TikTok, YouTube y
Uber Eats lo hacen en cuatro pasos:

1. **Candidatos**: de millones de cosas, unas mil que podrían interesarte (de quien sigues, de lo
   cercano, de lo que se parece a lo que ya te gustó, de lo que está funcionando con otros).
2. **Orden por probabilidad**: un modelo estima, para cada candidato, qué tan probable es que lo
   toques, lo guardes, lo veas completo o vuelvas. Usa señales tuyas (a quién sigues, qué guardas,
   qué buscas, cuánto te detienes, a qué hora y dónde abres), del contenido (qué es, qué tan
   nuevo, cómo le va) y de la relación entre los dos.
3. **Reglas**: variedad (no cinco seguidos del mismo), quitar lo bloqueado o reportado, mezclar
   algo nuevo para seguir aprendiendo.
4. **Vuelta**: lo que hiciste con lo que viste entra como señal para la siguiente vez.

Patio ya junta las señales (sigues, guardas, reseñas, me gusta, búsquedas, vistas de la ficha,
aperturas por zona, menús publicados y visitas). En Patio sería **«Hoy para ti»**: los menús de hoy ordenados para cada quien (lo que sigues primero, luego
lo cerca que se parece a lo que te gusta y lo que recomiendan las personas que sigues), con
«Por qué lo ves» en cada uno. **Decidido** (Parco, 16 dic: «dale»): después del lanzamiento,
cuando haya negocios publicando en una zona; con pocos lugares, ordenar no cambia nada. La
decisión del 2 nov («sin feed ni historias para el lanzamiento») sigue para el lanzamiento.

Stills del 16 dic (`docs/design/hoy-para-ti-2026-12-16.png` y, con casos largos y en oscuro,
`docs/design/hoy-para-ti-casos-2026-12-16.png`): A, pestaña «Hoy» en filas (la recomendada:
las mismas filas de siempre, ordenadas para ti); B, pestaña «Hoy» como Instagram (pide fotos
que todavía no hay; con nombres largos, «Seguir» aprieta el nombre a tres o cuatro renglones);
C, botón «Hoy» en el Mapa (lo más chico, pero escondido, y un cuarto botón hace que la barra se
desplace, contra lo decidido el 16 sep). A y B reabren las pestañas del 16 nov y el 2 nov; nada se
construye sin el sí de Parco.

Parco (16 dic) se queda con B, «pero sin menú, puras imágenes». Still B′
(`docs/design/hoy-como-instagram-2026-12-16.png`): pestaña «Hoy» con lo de hoy de lo que sigues,
cada publicación con imagen (menú del día con la foto de un platillo, reseñas, listas, promociones,
un lugar que siguen tus amigos con «Seguir») y se acaba con «Estás al día», como Instagram. Sin
fotos, va la portada de su ficha. Videos: no existen en Patio. Reabre 2 nov y 16 nov; después del
lanzamiento.

## M. Lo que dijo Jev sobre entrar e invitar (16 dic)

Dos vueltas, 60 personas (24 negocios, que pesan más): `docs/research/jev_entrar_invitar_2026-12-16.py`
y `docs/research/jev_invitacion_firma_2026-12-16.py`, con sus `.json`. Orienta, no decide.

| Pregunta (negocios) | Resultado | Qué se hizo |
|---|---|---|
| ¿Qué texto te anima más en el acceso? | Una línea 57 %, el largo 33 %, nada 10 % | Una línea, a la izquierda |
| ¿Con qué entrarías? | WhatsApp 89 %, Google 7 %, correo 3 %, Apple 0 % | Parco, 17 dic: sin WhatsApp; Apple y Google |
| ¿Cómo evitar una segunda cuenta? | «La última vez» y preguntar 88 %, juntarlas después 12 % | Hecho |
| ¿Con qué mensaje confías? | Largo firmado 53 %, largo sin nombre 19 % | Largo y firmado |
| ¿Dónde escribes el código sin batallar? | Al abrir la app 71 %, al entrar 28 %, Ajustes 1 % | En la bienvenida y en Ajustes |
| ¿Cómo se llama la fila? | «Invita al negocio de al lado» 36 %, «Invita a otro negocio» 29 % | «Invita al negocio de al lado» |

Comensales: confían más en el largo firmado (55 %), pero mandarían tal cual el corto sin firma
(47 % contra 22 % firmado); WhatsApp ya dice quién lo manda, así que a los amigos va el corto.
«Invita a tus amigos» lo entiende 82 % («compas» 15 %, «tu patio» 2 %). Sin código, que se lo
pregunten al abrir la app estorba a 19 % (en Ajustes, a 63 %): por eso es un vínculo quieto en
la bienvenida y nunca una pregunta.

**Entrar con WhatsApp: no (Parco, 17 dic 2026).** Se descartó. Lo que pedía: Supabase manda el código por WhatsApp con Twilio
(`signInWithOtp({ phone, options: { channel: 'whatsapp' } })`). Pide una cuenta de Twilio, un número
de WhatsApp Business aprobado por Meta y pagar cada mensaje. Para el negocio es lo que más ayuda:
su número es la cuenta de su fonda.

**quehayhoy.mx no está registrado** (16 dic: el registro .mx no lo encuentra). Sin él no hay un
solo enlace que mande a cada quien a su tienda, ni páginas legales, ni correos desde
hola@quehayhoy.mx (Resend), ni enlaces de listas que abran la app.

## Métricas

- **Invitaciones**: códigos compartidos, usados (por cada compartido) y negocios invitados que
  publican tres días. Factor viral K = invitaciones por persona × conversión.
- **Negocio**: porcentaje que publica su primer menú en 24 h y su tercer día en 7 días (los
  correos 1, 3 y 7 se miden contra esto).
- **Sugerencias**: seguir por cada sugerencia vista y cuántas se quitan.
- **Correos**: entregados, abiertos y tocados (panel de Resend) y bajas por tipo.
- **Entrar**: `sign_in` por método (correo, Apple, Google) y cuántos terminan su perfil.

## Pendiente

- De Parco: comprar quehayhoy.mx (no está registrado); proveedor Apple en Supabase; build de EAS;
  Resend con dominio y DNS; cliente de Google Cloud; la voz de
  todos los textos provisionales (los mensajes de invitación incluidos).
- Después del lanzamiento: «Hoy para ti», mensajes directos, grupos, sugerencias por intereses,
  guía de fotos (como Airbnb), avisos de «se está acabando» (FOMO) y la página con enlaces que
  sobreviven a la instalación (entonces la invitación lleva un solo enlace https). Parco, 16 dic: «cuando esté [quehayhoy.mx] lo armamos».
