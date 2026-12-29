# La calle en Polanco, con lo que Patio ya tiene

> 29 dic 2026. Sale del repositorio (documentos, sistema y código); no trae investigación de mercado.
> **Todo texto para imprimir o publicar marcado BORRADOR es una propuesta: el copy de marca lo decide
> Parco.** Estados: **App** (construido), **Diseñado** (maqueta o still), **Decidido** (acordado sin
> maqueta), **Falta**.

**Lado difícil hoy: el negocio que publica su menú diario.** El kit se mide por una cosa: que ese
negocio vuelva a publicar porque alguien llegó.

## 0. En corto

1. La calle está diseñada en lo visual y le falta la plomería: **no hay app en tiendas, no hay página
   web y ningún QR puede abrir una ficha** a quien no tiene Patio.
2. La primera red cabe en una calle: la **Cerrada Lago Andrómaco** (Ampliación Granada) y sus bordes.
3. Se sale en dos tiempos: primero los negocios (alta y menú, con la app de prueba), después los
   carteles y la gente (con web y tiendas).
4. No imprimir nada con QR hasta congelar la dirección del enlace.

## 1. Lo que ya está decidido o diseñado

| Qué | Dónde y fecha | Estado |
|---|---|---|
| Red atómica: corredor compacto de Polanco y bordes, sembrado en persona; 10 Fundadores | `NETWORK_COLD_START_AND_MONETIZATION.md` §2–3 (24 jul) | Decidido |
| Piloto ubicado: Cerrada Lago Andrómaco, Ampliación Granada (≈ 19.4421, −99.2008), detrás de Plaza Carso; DENUE: 8 cocinas económicas en la cerrada; tianguis a 230 m viernes y lunes | `PENDING_LAUNCH_2026-10-12.md`, corte 11 nov | Decidido; faltan las calles exactas |
| DENUE filtrado: 449 negocios chicos de comida en Polanco, Granada, Anáhuac, Pensil e Irrigación | Igual, 11 nov | Hecho (no encontré el archivo en `docs/research`) |
| Meta del arranque (2–4 semanas): 8 de 10 publican cada semana, 50 comensales activos, 3 opciones útiles; además 30 % de quien abre un perfil guarda o sigue, y cada negocio recibe señales de demanda | `NETWORK…` §3 | Decidido |
| «Demanda inicial»: a cada negocio, QR y enlace a su perfil, pieza para mostrador o WhatsApp e invitación a sus clientes de siempre (10 × 10 = 100 conexiones) | `NETWORK…` §3 | Decidido; las piezas, sin terminar |
| Fundadores: por invitación, giros variados, 4 semanas publicando, 6 meses de Pro | `NETWORK…` §14 (25 oct), `USER_TYPES.md` (2 nov) | Decidido; Pro se otorga a mano (**App**) |
| Contador «Fundador #007 · Polanco», 100 por colonia, olas de invitación, «Pedir mi lugar» | `NETWORK…` §14 | Decidido como idea; en la app solo «Pedir invitación» (correo). Contador y número: Falta |
| Sello Fundador en ficha y mapa | Sistema, inventario | Diseñado; no está en la app |
| Kit físico al ganar el sello: calcomanía «Fundador de Patio» con QR a la ficha | `PLANES_CREADORES_Y_RED_2026-11-02.md` §8 (3 nov) | Propuesta |
| Cartel con QR (carta 21.6 × 27.9 cm, QR de 6 cm) | Sistema, Marca 11 «Calle» | Diseñado |
| Sticker de ventana (10 × 10 cm, vinil, «Estamos en Patio») | Igual | Diseñado |
| Sello Fundador impreso (7 × 7 cm, «Fundador · Granada · 2026») | Igual | Diseñado |
| Línea del QR «Escanea: menú de hoy, horario y cómo llegar» (Jev 83 %) y cierre «Búscanos como Patio» con insignias | `PENDING_LAUNCH` (24 dic), `docs/design/redes-2026-12-24/` | Decidido, en stills |
| Cartel y vista previa · Promoción de la app; Reel · Reconocimiento; carrusel · Interacción; historia y Estado · Tráfico | Igual, `docs/design/redes-formatos-2026-12-24.png` | Decidido, en stills |
| Vista previa del enlace de un lugar (foto, «Patio», tira negra) | `PENDING_LAUNCH` (25 dic) | Decidido; espera dominio y licencias |
| Hojas del menú 9:16 para WhatsApp | `HEADS_UP` (28 dic) | **App**; sin enlace ni @ |
| Invitación con código; negocio a negocio, un mes de Pro a los dos cuando el invitado publica tres días | `CRECIMIENTO_2026-12-16.md` | **App** |
| Pase «Canjear» y Tarjeta de sellos | Sistema (Producto 07); `DECISIONES_2026-11-07.md` | Diseñado; no está en la app |
| «Flyers»: cinco plantillas | Sistema, Marca 10 | Diseñado. Son imágenes de anuncio 1080 × 1350, **no volantes impresos** |
| Dominio patiosabe.com y @patiosabe (Instagram, TikTok, Facebook, X, LinkedIn) | `HEADS_UP` (25–26 dic) | Cuentas y correo activos; web sin publicar |

## 2. Lo que impide salir hoy

### Bloquea

1. **La app no se puede bajar.** iPhone 1.0.0 rechazada (2.1.0), falta build y reenvío. Android está en
   prueba interna y necesita prueba cerrada (12 personas, 14 días; el 27 oct iban 0). Los propios
   Fundadores, su gente y los primeros comensales pueden ser esas 12 personas.
2. **El QR no abre nada sin la app.** Los enlaces son `patio://patio/{id}`. Falta una dirección
   `https://patiosabe.com/…` con página del lugar (nombre, menú de hoy, horario, cómo llegar y
   botones de tienda).
3. **La app no reconoce enlaces web.** `app.json` no declara dominios asociados y no hay `expo-updates`:
   enlaces universales y origen de la visita piden build nuevo. La dirección impresa sí puede ser
   `https` desde el primer día y abrir la web; el salto a la app llega con el build.
4. **Aviso de privacidad y términos sin publicar**, y falta el permiso escrito de cada negocio para su
   nombre, fotos, número y cartel en la calle.
5. **Licencias de fuentes** antes de imprimir con la letra de la marca.

### Estorba

- **No se mide por pieza.** La vista de ficha es anónima y sin origen; no se registra «Cómo llegar» ni
  cuántas opciones vio alguien al abrir.
- **Los seguidores solo cuentan con cuenta.** Quien sigue sin entrar guarda en su teléfono: queda el
  evento `follow_place`, no suma en los seguidores del negocio ni recibe su aviso desde el servidor.
  Pedir la cuenta en el momento de seguir es parte del guion en el mostrador.
- **Quién imprime, cuánto cuesta y quién repone: sin definir.** Recomendación: primera tanda corta en
  imprenta digital local (una prueba, luego diez juegos), con dos cotizaciones; vinil solo para el
  sticker. Parco autoriza el gasto y entrega en mano.
- **Contradicciones que hay que cerrar antes de imprimir:**

| Tema | Versiones | Recomendación |
|---|---|---|
| Cómo se gana el sello | 4 semanas publicando (25 oct) · 4 semanas y 100 seguidores (3 nov, propuesta) | 4 semanas publicando; 100 seguidores no cuadra con 10 clientes por negocio |
| Colonia del sello | «Polanco» (§14) · «Granada» (sistema) | La colonia real del negocio; el contador, por zona |
| Línea del cartel | «Escanea y mira lo de hoy en Fonda Poblana» (sistema) · «Escanea: menú de hoy, horario y cómo llegar» (24 dic) | La del 24 dic, con el nombre del lugar arriba |
| Dominio en documentos | quehayhoy.mx en `CRECIMIENTO` y `PENDING_LAUNCH` · patiosabe.com (26–28 dic) | patiosabe.com; corregir los viejos |
| Sticker antes o después | «Estamos en Patio» el día del alta | Sticker el día del alta; sello solo al ganarlo |

- **«Las favelas»** es apodo de trabajo: ninguna pieza, publicación ni conversación con los negocios
  lo usa. Afuera se dice «Lago Andrómaco» o «la cerrada».

## 3. El kit

### Por negocio Fundador

| # | Pieza | Cuándo | Qué existe | Qué falta | Texto |
|---|---|---|---|---|---|
| 1 | Alta en persona: perfil, foto, horario, pagos, primer menú con foto del pizarrón | Día 1 | **App** | Guion de visita | No aplica |
| 2 | Pro por 6 meses | Día 1 | **App** (a mano) | Registrar la fecha | BORRADOR: «Van seis meses de Pro, por la casa.» |
| 3 | Sticker de ventana, 10 × 10 cm | Día 1 | Diseñado | Imprimir | «Estamos en Patio» |
| 4 | Cartel carta para la entrada | Con web lista | Diseñado | QR real por negocio; insignias solo con la app en tienda | «Descubre qué comer cerca de ti.» + «Escanea: menú de hoy, horario y cómo llegar» + nombre del lugar |
| 5 | Parador de mostrador (media carta doblada) | Con web lista | Falta | Derivarlo del cartel | BORRADOR: «Síguenos en Patio y te avisamos en cuanto haya menú.» |
| 6 | Mensaje de WhatsApp para sus clientes | Con web lista | Parcial: «Compartir» manda `patio://` | Enlace `https` | BORRADOR: «Ya estamos en Patio. Aquí sale lo que hay hoy: [enlace]. Síguenos y te llega el aviso.» |
| 7 | Hojas del menú en su Estado · Tráfico | Diario | **App** | Enlace en el texto que acompaña | Las hojas ya firman solas |
| 8 | Tarjeta de bolsillo del negocio: cómo publicar, «Se acabó», «Hoy no abro» y a quién escribir | Día 1 | Falta | Diseñar e imprimir | BORRADOR: «Antes de la comida: foto al pizarrón y publicar.» |
| 9 | Contacto directo de soporte | Día 1 | Decidido | Elegir número | No aplica |
| 10 | Sello Fundador impreso, 7 × 7 cm | Al cumplir 4 semanas | Diseñado | Número, colonia, imprimir; sello en la app | «Fundador #007 · [colonia] · 2026» |
| 11 | Código para invitar al negocio de al lado | Semana 2 | **App** | Nada | El mensaje de la app |

### Para comensales

| Pieza · Formato · Objetivo | Qué existe | Qué falta | Texto BORRADOR |
|---|---|---|---|
| Cartel y parador · Impreso · Promoción de la app | Diseñado | Web, QR, impresión | El del negocio |
| Tarjeta «lo de hoy cerca» (7 × 10 cm), en mostrador y a la salida de oficinas · Impreso · Tráfico | Falta | Diseñar; QR a la lista de la zona | «¿Vas a comer? Mira lo de hoy en la cerrada.» |
| Lista pública «Comer en Lago Andrómaco» · Lista en la app · Interacción | **App** (listas y enlace) | Enlace `https` | «Lo de hoy en Lago Andrómaco» |
| Estado de WhatsApp de Patio · 9:16 · Tráfico | Still de formatos | Arte semanal | «Hoy en la cerrada: [tres platillos].» |
| Reel de una cocina publicando · Reel · Reconocimiento | Decidido el formato | Grabar con permiso | «Así sale el menú de hoy.» |
| Carrusel de los 10 · Carrusel · Interacción | Still | Fotos reales | «Los primeros de la cerrada.» |
| Invitación entre amigos · Mensaje con código · Promoción de la app | **App** | Nada | El mensaje de la app |

Con la app en prueba, ninguna pieza de redes apunta a descargar. Las publicaciones son orgánicas; sin
pauta pagada en las primeras cuatro semanas.

**Se queda fuera del arranque:** Pase «Canjear», Tarjeta de sellos, volantes masivos, promociones con
descuento y portadas de artistas. Los dos primeros no existen en la app y le piden trabajo extra al
lado difícil.

## 4. Las primeras cuatro semanas

### Semana 0 · antes de tocar puertas
- Build nuevo, reenvío a Apple y prueba cerrada de Play abierta (en iPhone, TestFlight mientras sale).
- Caminar la cerrada: lista de candidatos (8 cocinas en DENUE; los otros 2 o más, en los bordes),
  con giros variados. Invitar 14 o 15 para quedarse con 10.
- Dominio con página de privacidad y enlace de cada lugar. Cotizar impresión. Permiso firmado.
- Hacer la línea base en papel: cuántos comen ahí y cómo se enteran hoy (preguntar a 20).

### Semana 1 · sembrar oferta
- Dos o tres altas al día, fuera de la hora de comida. Sticker y tarjeta de bolsillo.
- Parco o alguien del equipo pasa antes de la comida y publica junto con ellos.
- Sin carteles ni redes: abrir Patio y ver vacío cuesta una segunda oportunidad.
- **Puerta:** 8 perfiles completos y 3 menús del día publicados en el mismo día.

### Semana 2 · la clientela de casa
- Cartel, parador y mensaje de WhatsApp. Meta por negocio: 10 clientes siguiéndolo.
- Mesa en la cerrada dos comidas (una en viernes o lunes, con el tianguis): se instala, se sigue y se
  crea la cuenta ahí mismo.
- Cada negocio recibe su primera señal dicha en persona: «Hoy abrieron tu ficha 12 personas».

### Semana 3 · que se sostenga
- El equipo deja de publicar por ellos; solo acompaña a quien no publicó.
- Tarjetas «lo de hoy» en la salida de oficinas de Plaza Carso (supuesto: de ahí sale la demanda).
- Invitación al negocio de al lado.

### Semana 4 · medir y decidir
- Sello a quien cumplió. Charla de 10 minutos con cada uno (y las cuatro preguntas de precio).
- **Se sale de la cerrada** si se cumplen las metas dos semanas seguidas; si no, se repite la semana
  con menos piezas y más visita. El siguiente paso es la calle de junto.

### Cómo se mide

| Meta o pieza | Señal | ¿Ya se mide? |
|---|---|---|
| 8 de 10 publican cada semana | `menu_published` / `menu_updated` por negocio y día | Sí |
| 50 comensales activos en la zona | Instalaciones distintas con `app_open` y actividad en los geohash de la zona, 7 días | Sí, con límite: la zona es el centro del mapa, no dónde está la persona |
| 3 opciones útiles al abrir | Negocios de la zona con menú de hoy a las 12 y a las 14 h | Se calcula con los menús publicados; no lo que cada quien vio |
| 30 % sigue tras abrir un perfil | `follow_place` / `open_place` | Sí |
| Demanda que ve cada negocio | Vistas de ficha (una por teléfono al día) y seguidores, en Hoy | Sí; seguidores solo con cuenta |
| Cartel, parador, tarjeta, WhatsApp | Visitas a la web por `?o=cartel`, `?o=mostrador`, `?o=tarjeta`, `?o=wa` | **Falta** |
| Descargas por origen | Enlaces de campaña de App Store y parámetros de Play (verificar antes de usarlos) | Falta |
| Invitaciones | `invite_shared`, `invite_claimed` y negocios invitados con 3 días | Sí |
| Hojas y compartir | `poster_shared`, `place_shared`, `list_shared` | Sí |
| Sticker | Sin medición; es señal de pertenencia | No aplica |

Los eventos solo se guardan en builds de prueba o de tienda, y se leen por consulta en la base (no hay
tablero). Excluir las instalaciones del equipo. Una vez por semana, una tabla por negocio: días
publicados, vistas, seguidores y visitas por pieza. Preguntar en el mostrador «¿Cómo te enteraste?» (10
respuestas por negocio) cubren lo que falte en la semana 2.

## 5. Riesgos y qué construir

### Construir, en orden

| # | Qué | Para qué pieza | Tamaño aproximado |
|---|---|---|---|
| 1 | Build y tiendas | Todo | Ya está en pendientes |
| 2 | Página web mínima por lugar y por lista, con menú de hoy, horario, cómo llegar y tiendas | Cartel, parador, WhatsApp, tarjeta | Proyecto web nuevo en patiosabe.com; el hosting se elige |
| 3 | Dirección corta y permanente por negocio con origen (`/l/{clave}?o=cartel`) y conteo anónimo por origen | Medir por pieza | Una tabla y una función |
| 4 | Enlaces universales (dominios asociados, archivos de Apple y Android) y ruta en la app | QR que abre la app | Pide build |
| 5 | `lib/share-patio.ts`, listas, reseñas, avisos e invitaciones con `https` | WhatsApp | Chico |
| 6 | Origen en `open_place` | Saber qué trajo a quien abre | Chico; pide build |
| 7 | Generar el cartel con su QR desde un guion (10 PDF) | Impresión | Un guion; no hace falta función en la app |
| 8 | Sello Fundador y número en la app | Semana 4 | Columna y pieza del sistema |

Pueden esperar: contador público, «Pedir mi lugar», olas, «Canjear» y sellos.

Después de instalar no hay forma sencilla de abrir sola la ficha que se escaneó (en iPhone no viene de
fábrica): la página debe decir «Busca [nombre] en Patio», o bastar con la web.

### Riesgos

| Riesgo | Qué lo baja |
|---|---|
| El negocio publica tres días y lo deja | Visita diaria en la semana 1; publicar partiendo de ayer; decirle cuántos lo vieron |
| La gente abre y no hay nada | Carteles hasta pasar la puerta de la semana 1 |
| Cartel impreso con un enlace que cambia | Dirección propia que redirige, congelada antes de imprimir |
| El QR abre un menú de ayer | La página dice la fecha y «Hoy todavía no publica» |
| Ocho cocinas no alcanzan para 10 Fundadores ni para variedad | Sumar bordes: antojitos, café, jugos y el tianguis |
| Sin señal o sin datos en el local | La web pesa poco; hojas guardadas en el teléfono |
| Cocinas informales que no quieren salir en el mapa o dar su número | Permiso claro, número opcional, punto en vez de dirección exacta, baja cuando lo pidan |
| Cartel o mesa en vía pública | Piezas solo dentro o en la puerta del negocio; revisar permisos antes de poner la mesa |
| «Fundador» prometido y sin sello en la app | Entregar primero el impreso y decir la fecha del de la app solo cuando esté construido |
| Parco es el único que acompaña | Horario fijo de ronda; después de la semana 2, una persona de apoyo |

## Lo que decide Parco

1. Calles exactas de la cerrada y sus bordes.
2. Regla del sello (recomendado: 4 semanas publicando) y colonia que dice.
3. Salir en dos tiempos (recomendado) o esperar a las tiendas.
4. Presupuesto de impresión y quién imprime.
5. Voz final de los textos BORRADOR.
