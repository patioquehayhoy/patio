# Pendientes y roadmap de lanzamiento — actualizado 2026-12-31

## Cierre del MVP (2026-12-02) — manda sobre los cortes de abajo

Todo lo abierto quedó clasificado en [CIERRE_MVP](CIERRE_MVP_2026-12-02.md): qué sale
(congelado), decisiones cerradas, qué bloquea la salida y qué va después.

- [x] «Qué tan lleno» cerrado: «Ahora» con «¿Hay lugar ahorita?»; la gráfica, con geocercas
  después de salir; fuera abrir-la-app-cerca y el botón del negocio (Jev, 2 dic).
- [x] QA estático del cierre: guardar «¿Hay lugar ahorita?» vuelve atrás si no llegó; nunca
  «Tú» como autor; avisos a Actividad y Mi Patio; sin «Foodie» visible («Cambiar a tu
  perfil», «Tu perfil.»).
- [ ] **Parco: una sola pasada de QA** con el guion de CIERRE_MVP §5.
- [ ] Licencia de fuentes · aviso de privacidad · build · reenvío a Apple · prueba cerrada
  de Play (12 personas, 14 días) con los primeros negocios.
- [x] **Tipografía:** decidida el 28 dic (Parco): Editorial New para lo que se cuenta y
  Neue Montreal para lo que se usa, por `Type`. Falta su QA en el iPhone y la licencia comercial.


## Cuentas, correo y costos (31 dic)

- [x] GitHub, Supabase (dueña y CLI), Expo, Google Cloud (tres proyectos y la organización) y el correo de la app pasados a hola@patiosabe.com; Apple se queda con el Apple ID personal (detalle privado en `docs/negocio/`, fuera de git).
- [x] El inventario de credenciales salió del repo público y los avisos legales usan soporte@patiosabe.com.
- [x] Costos solo en el libro del sistema (páginas p-co01 a p-co09, que no se suben mientras el repo sea público); se sumaron Workspace y patiosabe.mx, y el mapa sale en $0. Se borraron el Excel y la página suelta.
- [ ] ~7 ene: Parco acepta la propiedad de Google Play desde hola@ y confirma su identidad.
- [ ] Antes del ~27 ene: pasar la prueba de facturación de Google Cloud a cuenta normal (el mapa de Android la pide; no cobra por sí sola). Decide y paga Parco.
- [ ] Cloudflare: decir con qué correo está la cuenta para pasarla a hola@ con renovación automática (vencen el 26 dic 2027).
- [ ] Workspace: revisar en Facturación el plan (Starter) y la tarjeta.
- [ ] Después de Play: quitar quehayhoy de Play, Google Cloud y la organización, revisar que no sea recuperación de nada, esperar unos días y borrarla (Parco confirma).
- [ ] Revocar la invitación pendiente a hola@ en App Store Connect (o dejarla vencer).

## La luz de atrás (30–31 dic)

- [x] Luz de Mirra en oscuro, cajas de vidrio, botón naranja con luz, título flotante y desvanecidos sin placa; en la ficha, después del menú.
- [x] Interruptor «Brillo» (prendido de inicio) y los interruptores del sistema; «Reducir transparencia» lo apaga.
- [x] Hoy: cajas aparte y filas con flecha.
- [ ] Parco: QA en el teléfono (en web no se ve la luz).
- [x] La luz y el título flotante en Soporte, Privacidad, avisos de lugares y las demás pantallas sueltas (31 dic, noche: 25 pantallas más, el manifiesto y la bienvenida).
- [ ] Desvanecido de arriba pendiente en: seguidores (pestañas fijas), Avisar y Promoción (tira fija, a propósito), los dos accesos (foto de fondo), Agregar lugares, Publicaciones, el Mapa y la ficha.
- [ ] Puntitos del mapa: blanco o gris tenue.
- [ ] Comprar Editorial New y Neue Montreal con licencia para app (Instrument Serif de respaldo).
- [ ] Anotar en CLAUDE.md las excepciones nuevas (vidrio en cajas de contenido y sombra del botón) si Parco las deja.

## QA de Parco y auditoría (31 dic, noche)

- [x] Fade de arriba que sigue al dedo y arranca limpio; la luz en listas, perfiles, editores, avisos, Crear, la reseña y Patio Smart.
- [x] Títulos: toda pantalla con «‹» lleva el título chico al centro y la «‹» de vidrio; las pestañas, sin título.
- [x] Sin créditos ni notas al pie (Freepik y la versión salieron); el taco es el de Parco (PatioGiros10).
- [x] Equipo fuera del lanzamiento; Listas y Filtros se cierran jalando; fotos del tamaño en que se ven y con su gris mientras llegan.
- [ ] Parco: QA en el teléfono de todo lo de arriba, en claro y en oscuro.
- [ ] Desenfoque como Instagram (de fuerte a nada): pide una máscara nativa, va con el siguiente build.
- [ ] Planes: rehacer con lo acordado el 29 dic, después de que Parco vea en su celular las páginas de precios.
- [x] Decidido (31 dic, `docs/design/decision-1..4-qa-2026-12-31.png`): «Guardar logo» en tinta; «Desbloquear» en gris; el «···»
  suelto (`IconButton`); luz en el editor y en Comentarios (cápsula de vidrio sin barra); la tinta de oscuro en `#F3F3F0`.
- [ ] Quedan: el gris del mapa sin cargar como token; la curva del taco (Parco: «ya déjalo así»).

## Decisiones en imagen (31 dic – 1 ene)

Stills: `docs/design/decision-5..10-*-2026-12-31.png` (generador en `docs/design/decisiones-2026-12-31/`). Esperan el sí de Parco:
- [ ] 5 · Alta del negocio: C recomendada (leer el menú una vez sin cuenta; correo, nombre y ubicación al publicar; lo demás en Hoy). Hay que construir la lectura sin cuenta y su tope por teléfono y por red. Hoy la cuenta va primero y nadie lee gratis.
- [ ] 6 · Camino al Mapa: C (directo al Mapa; iOS pide la ubicación ahí). Sin registro obligatorio (App Review 5.1.1(v)); la cuenta al seguir con avisos, reseñar, comentar o compartir una lista.
- [x] 7 · Listas: se queda como está (Parco, 31 dic): «Listas» ya vive en el Mapa y en Patios.
- [ ] 8 · Puntitos del mapa de lejos: gris tenue (B) le gusta; vio el oscuro a pantalla completa.
- [ ] 9 · Bienvenida viva: la mezcla sí, «más editorial»; recomendado el menú B (nombre en Editorial, como «El domingo»).
- [ ] 10 · Punto del horario: recomendado dejar el semáforo de hoy. Jev (`docs/research/jev-semaforo-horario-*-2026-12-31.json`): ningún punto se entiende solo; verde y naranja fuera por daltonismo (ΔE 3.1).
- [ ] Build de desarrollo iOS: lo lanza Parco (`npx eas-cli build -p ios --profile development`, entrando con su Apple ID y regenerando el perfil: el del 27 dic falló por «Iniciar sesión con Apple»). Trae `react-native-share`, `expo-clipboard`, `expo-apple-authentication` y `expo-store-review`.

## Libro del sistema (30 dic)

- [x] Retícula fija, usos agrupados con su motivo, La P sola, despiece de Materiales con vista de frente, Esquinas y Contorno con piezas reales, Navegación y Avisos en la retícula, estrategia en Crecer.
- [ ] Tamaños mínimos y área de protección del logo y la P; quitar Avisos, Planes y Hoy repetidos; claro y oscuro en la misma página; datos viejos (agente en curso).
- [ ] Parco: la fórmula de red, el punto verde de «abierto», la firma de la pág. 12 (P o logo) y las frases de las Promesas.

## Pendientes para el 29 dic (Parco)

- [ ] **Planes (29 dic, noche):** la propuesta vigente es «con los casos de uso», `docs/design/planes-casos-2026-12-29.png` (Jev, `docs/research/jev-casos-2026-12-29.json`; antes, «la mezcla» con su auditoría). Gratis todo lo que hace crecer la red, con las fotos del menú iguales para todos (hasta 5 al día). Pro a $89 al mes o $890 al año desde el primer día (sin esperar a 300): tu menú y tus promociones llegan a quien mira tu zona y no te sigue, viva donde viva, y sabes cuántos llegaron. Se gana: Fundador (cada día que abres durante 4 semanas, con un día de gracia por semana; 12 meses; solo el primer año de Patio en la colonia), «Trae a tu clientela» (10 clientes, un mes; 100, un año) y el negocio de al lado. Quien come: el enlace de su fonda abre el menú aunque no tenga Patio, una promoción al día como mucho de lugares que no sigue, y al invitar a su fonda le avisamos primero. Pendiente de Parco: si «Invita al negocio de al lado» se queda (Jev 69 %) o pasa a «un negocio amigo». Después, la parte 7 del sistema (61 a 65), la 53 y la lista de lo que falta construir antes de prometerlo (alcance a quien mira tu zona con tope de una al día, de dónde llegaron, conteo por zona mirada, enlace del cliente que cuenta, la meta del Fundador por días que abres, listas donde sales, antojos cerca, aviso 5 días antes del cobro, fotos 3 → 5 y Pro 30 → 5, y $99 → $89 en `lib/plans.ts`). Sin «Destacado» (nadie paga por aparecer, 23 nov).
- [x] **Interruptor** (mensual/anual y todo `Segmented`): Jev eligió lo elegido al revés del fondo, con 69 % en oscuro y 94 % en claro (`jev-interruptor-2026-12-29.json`, commit a868d5c). En oscuro hace más ruido (2.0 contra 1.1) y los precios se notan después (1.2 contra 2.5). Si a Parco le sigue molestando, se regresa con una línea de `components/choice.tsx`.
- [ ] **Nombre de «Canjear»** (Parco, 29 dic: «ponerle otro nombre, como Sede Café»). En marketing se llama lealtad o fidelización por visitas, con tarjeta de sellos; cobrarle al negocio solo cuando llega la persona es costo por visita. Propuesta: la función se llama «Visitas», el botón «Marcar visita» y, con los sellos, «Tarjeta de sellos». Reabre «Mostrar en caja y sellos» (DECISIONES_2026-11-07). Investigación: `docs/research/visitas-y-canje-2026-12-29.md`. Aterrizar con Parco; sigue como propuesta sin construir.

- [x] Estrellas: de acuerdo con la recomendación (`docs/research/estrellas-mejor-calificados-2026-12-29.md`): sin filtro al lanzar, calificación desde 3 reseñas con su número, «Mejor calificados» con volumen. Falta construir lo de 3 reseñas.
- [ ] **Bienvenida viva** (`docs/design/bienvenida-viva-2026-12-29.png`): Parco quiere una mezcla. Paso 1, el Mapa (como C) con la ficha o el menú del lugar a la vista; jerarquía: lo primero es qué hay de comer, lo demás secundario, sin tanto ir y venir de negritas y regular. Paso 2, las tiras de notificación (lo que más remite al aviso), reales en el largo del texto y con la foto del guisado. Paso 3, tus listas con el botón de compartir visible (revisar que no choque con cómo se comparte una lista). Nuevo still antes de construir.
- [ ] Los avisos de hoy no llevan foto: `send-publication-notifications` y `send-special-notice` mandan solo texto. Para la miniatura del guisado hace falta imagen en el push (extensión de notificación en iOS: build nuevo).
- [ ] Camino al Mapa: proponer dejar solo Ubicación (sin «Permisos» ni «Crea tu cuenta»).
- [ ] Listas difíciles de encontrar (viven junto a «Filtros» en el Mapa): still con opciones, entre ellas un «+» de crear para el comensal (lista, reseña).
- [ ] Alta del negocio: publicar primero y completar después (hoy seis pasos antes del primer menú): still.
- [ ] Los puntitos con los colores de las gráficas (Parco, 29 dic): el punto verde de «abierto» (`open` / `openDark` en `lib/colors.ts`; recuadro de la fila, `patio-status-indicator`, pines) pasaría a tinta y acento, como las gráficas (tinta y acento solo en lo de ahora). Confirmar con Parco qué puntitos son; still antes de cambiar.

## Corte 2026-12-28, más noche (Claude)

- [x] Letra combinada: Editorial New para lo que se cuenta, Neue Montreal para lo que se usa; `headline()` y `TileEdge`.
- [x] Sale el par de marca: el logo con «Descubre qué comer cerca de ti.»; el manifiesto cierra con «Patio saaaabe.».
- [x] Lo de hoy en las filas de lugar, Patios por lo publicado y «Tu menú» primero en Hoy sin publicar.
- [x] Las hojas del menú para WhatsApp (9:16, fecha fija, portada con foto o logo, firma de 12/16), en Hoy, Menús y el editor.
- [ ] Mandar las hojas juntas: entra con el siguiente build (`react-native-share`).
- [ ] **QA de Parco** de las hojas: menú corto, largo y con foto.
- [ ] **Parco valida** el alcance de la investigación del filtro u orden por estrellas; después, agentes y recomendación.
- [ ] Quitar el registro temporal `[red]` de `lib/supabase.ts` tras el «listo» de Parco.
- [ ] Brandbook y `DESIGN_SYSTEM.md` con la letra combinada, la firma y las hojas.

## Corte 2026-12-28, noche (Claude)

- [x] Editar mi negocio en una página (opción B), ritmo del menú en Avisos.
- [x] Hoy: pendientes con ícono, una barra por hora, «↑ 9» en seguidores, «Contestar» → «Sin contestar».
- [x] Revisión: Semana sin «cierras», vista previa, «Ver en tu ficha», ficha sin menú, «Se acabó» legible, Mapa sin red.
- [x] Tipo de lugar editable, 2 veces cada 14 días (migración 20261228210000 aplicada).
- [x] Colores de las gráficas: aprobados como están.
- [x] Switch a 32 de alto; «Lo que más gusta de tu menú»; vistas 154 días; pendientes en su recuadro; vacíos al centro.
- [ ] «Elegir lugares» vacío con `EmptyState` (hoy texto suelto).
- [ ] **QA de Parco** de todo lo anterior en el iPhone.
- [ ] Brandbook con los cambios del 28 dic.

## Corte 2026-12-28 (Claude)

- [x] «Negocio nuevo» en Ajustes (desarrollo) para ver el primer día de un negocio.
- [x] Primer día sin huecos: «Aquí sale tu menú», Reseñas vacías con texto, campana sin punto y constancia junto a las siete letras.
- [x] Varias marcas en una cuenta: no; cada negocio con su correo.
- [x] Precios de licencias Pangram Pangram investigados (ver heads-up): $850 a $1,300 USD al año por 5 cortes.
- [ ] **Parco:** comprar las licencias y preguntar si iOS y Android cuentan como una app.
- [ ] **QA de Parco** de Negocio nuevo.
- [ ] Refresh de diseño de toda la app con el lenguaje de Hoy, stills primero.

## Corte 2026-12-27, noche (Claude)

- [x] Hoy como tablero de @divan_raj: número que rueda, Hoy/Semana, constancia, línea de la semana sin SVG.
- [x] «Cuándo te buscan» con barritas, etiqueta al presionar y titular por caso (`hourNudge`).
- [x] «Lo que más gustó hoy» con barra de proporción; «Tu menú» en un renglón; «Lo de hoy» en un solo bloque.
- [x] «Qué tan lleno»: ‹ día ›, sol y luna, horas cerradas que dicen cuándo abre, etiqueta flotante.
- [x] «Usar el último menú» en lugar de «Partir del último» (Hoy y Crear).
- [ ] **QA de Parco** de Hoy unificado y de «Qué tan lleno».
- [ ] **Otra ronda:** colores de las barras (tinta/blanco no convence) y animaciones de Divan (pedir grabaciones).
- [ ] Mes y año en Hoy.

## Corte 2026-12-25, cierre (Claude)

- [x] El «+» sin menú del que partir dice «Menú nuevo · Platillo por platillo» (`hasLatestMenu`).
- [x] Hoy sin menús: sin «primer», botón «Crear menú».
- [x] **QA de Parco:** el «+» y Hoy con todos los menús borrados y después de publicar uno (Hoy rehecho el 27 dic).
- [x] Menús vacío: «Aquí se guardan tus menús.» con «Crear menú» (28 dic, un solo vacío).
- [x] **Nombre:** Patio se queda; «¿Qué hay hoy?» sale de la firma (lo tiene una app de Colima).
- [x] Parco eligió «Patio sabe.» y patiosabe como identificador digital (26 dic).
- [x] Comprar patiosabe.com y patiosabe.mx.
- [x] Activar Google Workspace con hola@patiosabe.com y alias de contacto, soporte, negocios y prensa.
- [x] Actualizar correos públicos y plantillas al dominio patiosabe.com.
- [x] Asegurar @patiosabe en Instagram, TikTok, Facebook y X; LinkedIn quedó como página Patiosabe.
- [x] Homologar/verificar en todos los perfiles la bio `Descubre qué comer cerca de ti.` y el enlace `https://patiosabe.com`.
- [ ] Crear/configurar YouTube con `hola@patiosabe.com` cuando Workspace sea elegible (30 días desde el alta o pago anticipado de US$30).
- [ ] Desplegar la web pública; después apuntar `patiosabe.com` y redirigir `patiosabe.mx`.
- [ ] Cambiar enlaces compartidos de `patio://` a HTTPS público cuando exista la web.
  - 29 dic 2026: el recorrido completo está en `docs/design/compartir-1-2026-12-29.png` y
    `compartir-2-2026-12-29.png` (un solo enlace de patiosabe.com para menú, lugar, lista e
    invitación; página sin Patio, la app con Patio, quién trajo a quién). Parco lo aprobó el
    29 dic («estoy de acuerdo con cómo lo aterrizaste»); se construye después de los planes.
    Está en el libro del sistema, parte 8 «Crecer», con el esquema de cómo llega la gente y
    cómo se sabe quién trajo a quién (`docs/research/canales-y-atribucion-2026-12-29.md`).
  - Al construir: la página en patiosabe.com (/l/, /lista/, /invita/) con su tarjeta de
    1200 × 630; los archivos de Universal Links y App Links y un build con el dominio;
    Install Referrer en Android y, en iPhone, el primer lugar que sigue quien llega nuevo o el
    código; el origen en el enlace (`?o=cartel`) y, una vez, «¿Cómo conociste Patio?»; el aviso
    de privacidad lo dice. La celebración de Fundador con «Guardar imagen», el sello en la
    ficha, «Promociones cerca» en Notificaciones y los avisos con el tono que eligió Jev
    (`docs/research/jev-avisos-tono-2026-12-29.json`).
- [ ] Hacer búsqueda fonética/figurativa en MARCia/Marcanet para `Patio` y `Patio sabe`.
- [ ] Con titular y resultados confirmados, evaluar registro IMPI en clases 9 y 42; clase 35 queda opcional. No pagar todavía.
- [x] (28 dic: letra combinada, Editorial New + Neue Montreal) **Parco decide la letra de la marca:** Condensed, Neue Montreal o Monument (`docs/design/estilo-redes-patiosabe-2026-12-26.png`)
  o Editorial New. La prueba real de Editorial New quedó pausada por métricas de texto
  pequeño y aún requiere validación por componente.
- [x] (28 dic: sale el par; firma con la bio y «Patio saaaabe.») Con eso: la regla del par en CLAUDE.md y el par «¿Qué hay hoy?» / «Saaaaaaabes.» en la app (entrada, manifiesto,
  acceso del negocio, póster de Compartir, recordatorio local) y las tiendas, con la frase que dé Parco.
- [x] (31 dic, migración 20261231120000) Reservar `patiosabe` también en el servidor: la app ya lo aparta (`/^(patio|quehayhoy)/`), pero la migración 20261203090000 solo aparta «patio» con sufijos (mx, app, oficial…), no «patiosabe» (revisado el 31 dic). Una migración chica.

## Corte 2026-12-25, más noche (Claude)

- [x] «+ Nueva lista» en acento arriba de Listas y «Organizar» desde el «···» de cada lista (opción C
  de `docs/design/organizar-listas-2026-12-25.png`).
- [ ] **QA de Parco:** crear con «+ Nueva lista», «Seleccionar varias» desde el «···», mover a una
  lista nueva en Destino y letra grande.

## Corte 2026-12-25, noche (Claude)

- [x] Tu lista como página (concepto A): nombre y nota larga ahí mismo, se guarda sola, «Lista nueva».
- [x] Agregar lugares (opción A): tocar agrega, tocar otra vez quita.
- [x] Nota publicada con párrafos y «… más» (`ClampedNote`); migración 20261225120000 aplicada.
- [x] `TextButton` en toda la app; esquinas al deslizar de lado (B).
- [x] La ficha se cierra al soltar; el horario sin cierre a los 1.1 s; rutas huérfanas borradas.
- [ ] **QA de Parco:** crear con «+», pegar nota larga, agregar lugares, nota por lugar, salir en
  blanco, la lista de alguien con «… más», cerrar la ficha jalando y el horario.

## Corte 2026-12-25 (Claude)

- [x] Sus lugares en su perfil, como las destacadas de Instagram (opción A de
  `docs/design/sus-lugares-instagram-2026-12-25.png`): aro de 60, «Todos» y un aro por giro con su
  nombre; un paso para todos, medido, sin cortes ni brincos.
- [x] El mapa de una persona abre como el Mapa de inicio, sin el panel de resultados.
- [x] Tus listas guardadas, en Listas del mapa y de Patios: con su autor, se palomean y filtran igual.
- [x] Las caras de una lista se quedan («Ana, Luis y 3 más siguen estos lugares», Jev 61 %).
- [x] El horario abierto se queda como está (Parco: «ya no le movamos al hueco»;
  `docs/design/horario-hueco-2026-12-25.png`).
- [ ] **QA de Parco:** los aros en tu perfil y en el de alguien (tocar «Todos» y un giro, regresar;
  letra grande y oscuro); palomear una lista guardada en el mapa; la persona en el buscador.
- [ ] Si vuelve el «panel raro» al entrar desde los aros, los pasos o un video.

## Corte 2026-12-24 (Claude)

- [x] Sus lugares en el buscador: una persona como ficha (token de Apple) que filtra el Mapa a lo que
  reseñó y a las listas de su perfil; la ✕ y borrar la quitan. Una sola persona (Parco).
- [x] Sus lugares en su perfil (Parco, opción A de `docs/design/sus-lugares-escala-2026-12-24.png`):
  círculos de 64 bajo «Seguir», como las destacadas de Instagram. El primero es su mapa con todos y
  luego uno por giro con su número y su palabra («820 fonditas»). Tocar uno abre el Mapa con esa
  persona y ese giro en Filtros (`components/profile-places.tsx`). Excepción nueva en la prueba del
  sistema. El Mapa ya agrupa más de mil lugares (6 × 5, sin números).
- [ ] **QA de Parco:** sus lugares en tu perfil y en el de alguien: tocar el mapa y un giro, y regresar.
- [x] Logo, regla B (Parco, 24 dic, `docs/design/logo-uso-2026-12-24.png`): la P donde ya saben que es
  Patio (lo que publica la cuenta, su foto, el ícono, dentro de la app); Patio, grande y solo, donde
  quien no nos conoce tiene que leer el nombre (entrada, cierre, vista previa, póster). En el sistema
  (Marca 01), en las piezas de redes y en el póster de Compartir: Patio en tinta arriba del par (antes
  la P gris al 45 %, 4 dic).
- [ ] **QA de Parco:** el póster de Compartir (vista previa del editor y la imagen que se manda).
- [x] Vista previa al compartir: aprobada tal cual (`docs/design/compartir-vista-previa-2026-12-24.png`,
  ya con la regla B). Depende del dominio: páginas web con su imagen de vista previa, enlaces universales
  y `lib/share-patio.ts` con el enlace https (el mensaje es solo el enlace).
- [x] Vista previa del lugar y la lista (25 dic, Parco y Jev): la foto arriba a lo ancho y una tira negra abajo
  solo con el texto; **«Patio» arriba a la izquierda, sobre la foto**, con el velo de la ficha (35 %, solo en esa
  esquina) (`docs/design/decidir-2026-12-24/18-patio-en-la-foto.png`, opción A). Sin precio (va en el texto de
  WhatsApp); en la lista, el círculo de quien la armó; lo largo baja 26 → 21 → 17 → 15. Jev: «Patio» y no la P
  (78 % y 90 %). Se construye con el dominio y las licencias de las fuentes.
- [x] Piezas dentro de cada red con la regla B y su objetivo de Meta (Reel · Reconocimiento; carrusel ·
  Interacción; historia y Estado · Tráfico; cartel y vista previa · Promoción de la app), con las zonas
  seguras de T1 (`docs/design/redes-formatos-2026-12-24.png`, generadores en `docs/design/redes-2026-12-24/`).
- [x] Bares: no en el arranque (Parco, 24 dic; Jev en `docs/research/jev-bares-2026-12-24.json`: al 80 % de
  los negocios le parece mal). Siguen dentro de «Bebidas». Fotos para redes: comida, lugares y gente
  mezclados (42 %).
- [ ] Vigilar bares: búsquedas de bar, cantina o mezcal y listas con lugares de Bebidas; si crecen, se reabre.
- [x] Línea del QR: «Escanea: menú de hoy, horario y cómo llegar» (C, Jev 83 %). Línea del cierre:
  «Búscanos como Patio» (B: presencia a la marca, no al dominio), con las insignias oficiales de App Store
  y Google Play (`docs/design/redes-2026-12-24/insignias/`: Apple primero, las dos negras y del mismo alto,
  un cuarto de su alto entre ellas). Ya en los stills de redes y el cartel (Parco, 24 dic).
- [x] Piezas de redes aprobadas; la P se queda donde está (Parco, 24 dic).
- [x] Vista previa del perfil a lo ancho: el mapa primero y cinco giros (Parco: sobraba a la derecha).
- [x] Bienvenida D en la app (Parco, 24 dic): «Lo que guisaron hoy, en tu cel» y «Fondas, taquerías y
  cafés de tu colonia: checa cuánto cuesta y a qué hora cierran» (`app/onboarding.tsx`).
- [x] Segunda vuelta, respuestas de Parco (25 dic; `docs/design/decidir-2026-12-24/6` a `12`; Jev en
  `docs/research/jev-subtitulo-firma-2026-12-24.json`):
  - Voz B+C para invitar, «tampoco tan corriente» (nada de «sacar»): bienvenida 2 y 3 («tienen promo»,
    «la quincena»), permisos, cuenta y el aviso al seguir («Listo: te avisamos en cuanto publique»). Ya en
    el sistema (Escritura) y en el agente de contenido.
  - Subtítulo E «Dónde comer hoy, cerca de ti», ya en `docs/STORE_SUBMISSION_DRAFT_2026-10-09.md`.
  - Firma del cartel: Patio, con la regla B.
  - Carrusel: A2 descartada (la P a la derecha «se ve rara»); el número se queda en A.
  - Vista previa del perfil aprobada. La lista regresa a como estaba, más el círculo de su autor, y el
    lugar, como estaba; los dos con su caso largo (`compartir.py`).
- [ ] **Después (Parco, 25 dic: «dejemos para después los tips»):** el tip de la primera vez con dibujo,
  junto a lo que explica y sin spotlight (opción B de `docs/design/tip-visual-2026-12-25.png`; Jev en
  `docs/research/jev-tips-visuales-2026-12-25.json`: 72 % lo entiende más rápido, 50 % lo prueba, estorba
  0.9 de 4 y negocios 63 %; el spotlight, 3 %, estorba 1.5 y a un negocio con prisa 2.0), y la tarjeta de
  novedades como Claude para después de una actualización (`docs/design/tips-novedades-2026-12-25.png`: el
  dibujo hasta arriba, la ✕ encima, el texto a la izquierda y un botón que lleva a lo nuevo). Dos piezas del
  sistema con VoiceOver; uno al día como máximo y nunca a quien ya lo usó (Apple, Offering help).
- [ ] Manifiesto a la voz: con palabras de Parco (él da la voz; yo acomodo).
- [ ] Antes de salir, sin insignia de descarga: Apple la permite solo con la app en la tienda (antes, la
  de preventa).
- [ ] Propuesta (video de avatares): dos iniciales en quien no tiene foto, como Contactos de iOS (hoy
  va una). Sin colores por persona: rompe el gris único.
- [x] (26 dic: se compraron patiosabe.com y .mx en Cloudflare) **Parco compra el dominio:** quehayhoy.mx seguía libre el 24 dic (NIC México; quehayhoy.com está
  ocupado). Luego, enlaces web: hoy los enlaces son
  `patio://` y no abren sin la app. Lo necesitan el cartel con QR y todo lo que se comparte fuera.
- [ ] Piezas para redes (`docs/design/contenido-redes-2026-12-24.png`): Parco escribe el texto; luego
  la app genera la captura, el cartel y la lista (el póster de Estados ya existe).
- [ ] Después del lanzamiento: listas «estilo Notion» (etiquetas, notas y orden por lugar; Mapstr y
  Beli), sobre todo para cafés (`docs/research/MERCADO_2026-12-24.md`).

## Corte 2026-12-23 (Claude)

- [x] Filtros y Listas bajan con lo que enseñaban; el panel de resultados sigue bajo el teclado; una
  búsqueda abre completa y la barra de abajo no se asoma.
- [x] Las fotitos encimadas de una lista, opacas.
- [x] Ajustes, Actividad y lo que abren entran desde la derecha (`PUSHED`).
- [x] «Guardada en tus listas» al guardar la lista de alguien (el aviso flotante como pieza,
  `components/toast.tsx`).
- [x] Tocar «reseñas» en un perfil baja a sus reseñas.
- [x] Los pagos con la palabra en el centro exacto y la flecha colgando.
- [x] El Mapa con sus puntos al volver, con una sola petición por visita.
- [x] Mi Patio sale como la dejaste (mientras no cambie ningún menú en este teléfono).
- [x] Sin botón de «IA» en el buscador, tampoco en desarrollo.
- [ ] **QA de Parco:** cambiar Mapa ↔ Patios ↔ tu perfil varias veces (los puntos ya están);
  Mi Patio ↔ Hoy ↔ Menús sin negro (publica o marca «Se acabó» y vuelve: sale lo nuevo); abrir y
  cerrar Filtros y Listas; buscar con el teclado arriba; el engrane y la campana entran desde la
  derecha; guardar la lista de alguien; tocar «reseñas» en un perfil; los pagos en una ficha con
  transferencia.
- [ ] La publicación fantasma de Caro M. (~1.2 s al pasar de Patios al Mapa): sin reproducir; si
  vuelve, un video.
- [ ] **Después del lanzamiento:** un agente en el buscador que conteste, pregunte y converse
  (Parco, 23 dic). El motor de la búsqueda con IA sigue en el controlador, apagado.

## Corte 2026-12-22, noche (Claude)

- [x] El contorno encima del vidrio (`Edge`, `Contour`): círculos y cápsulas ya no se ven cortados.
- [x] El buscador del mapa, una sola pieza (`SearchField` con `onOpen`): nada se mueve al tocarlo.
- [x] La tiendita de sucursales regresa al Mapa de abajo (`router.dismissTo`).
- [x] Ajustes abre completo (`lib/settings-state.ts`).
- [x] Cargar: abre completa; si tarda, su forma con la luz; la rueda en lo que tocaste (`busy`,
  `MoreButton`); el velo de la foto que sube (`PhotoBusy`); Hoy, Actividad y la ficha completas.
- [x] El arranque sin negro: la P hasta la primera pantalla de verdad, 1.5 s como máximo
  (`lib/launch.ts`); el Mapa sin tapa ni rueda.
- [x] Página 29 del sistema, «Cargar».
- [ ] **QA de Parco:** abrir Patio (sin negro, el Mapa sin tapa); Hoy y Actividad completas; la
  forma solo si tarda (claro, oscuro y con Reducir movimiento); la rueda en Quitar, Desbloquear,
  «Ver más», «Ver anteriores», Google y enviar el código; el velo al subir tu foto, la de tu lugar
  y la de un platillo.
- [ ] **QA de Parco:** los círculos de vidrio, «Siguiendo», «Editar perfil» y el buscador sobre
  foto y mapa (sin cortes); la tiendita de sucursales; Ajustes.
- [x] El perfil abre en Reseñas: Reseñas · Fotos · Listas (Parco me lo dejó a mí; Jev 80 % desde una
  reseña, 73 % el de un amigo, 83 % los negocios; still `docs/design/perfil-pestanas-2026-12-22.png`).
- [x] «Agregar al perfil» / «Quitar del perfil» en el «···» de la lista y en Listas del mapa: «Listas»
  del perfil ya no sale vacía en cuentas reales ([LISTAS_VIRALES](LISTAS_VIRALES_2026-12-06.md) §3.2).
- [x] Página 36 del sistema: las pestañas en el orden nuevo y «En tu perfil».
- [ ] **QA de Parco:** un perfil con reseñas abre en Reseñas; agrega una lista a tu perfil, ábrela desde
  tu perfil y desde otra cuenta, quítala y hazla privada.

## Corte 2026-12-22 (Claude)

- [x] «Me gusta» con el número debajo del corazón, en una columna para todo el menú (Jev 3, 22 dic).
- [x] Actividad con la foto del platillo: abre tu ficha en ese platillo o el panel «Me gusta».
- [x] Actividad: lo nuevo iluminado hasta tocarlo y responder ahí mismo con el campo de comentario.
- [x] La app ya no se cierra en Actividad con 4 «me gusta» o más (`LikeAvatarStack`).
- [x] «A qué hora te abren» como Apple (opción A): titular, guías con número, línea de un día igual,
  deslizar el dedo como Bolsa y VoiceOver por hora; el número grande compara a esta hora.
- [x] Quién le dio «me gusta» a tu promoción, en Actividad, con su imagen, y la campana se prende
  (migración 20261222120000 aplicada). Las caras sin «+N» y la cuenta corta en la frase (1.2k).
- [x] El titular de la gráfica como las frases de «Lo de hoy» (opción B): no brinca ni oscurece barras.
- [x] La ficha abre completa: todo llega junto (calificación, precio al día, promoción, «me gusta»)
  y se ve de una vez, con el encabezado ya medido.
- [x] La gráfica de Hoy sin números con menos de 10 personas en su mejor hora (opción B).
- [x] «Qué tan lleno» con la misma pieza que la de Hoy: titular, el dedo con su golpecito, VoiceOver
  por hora y sus barras en el gris de un día igual.
- [ ] **QA de Parco:** «Qué tan lleno» en una ficha de ejemplo: deslizar el dedo (y mantener y
  mover), que la ficha no se desplace, en vivo, oscuro y claro, letra grande y VoiceOver.
- [ ] **QA de Parco:** abrir Mi Patio y varias fichas (con y sin promoción, nombre largo, letra
  grande): que nada se mueva al abrir.
- [ ] **QA de Parco:** la campana con su punto en el negocio de ejemplo; en Actividad, la fila de la
  promoción (186): tocarla sube tu ficha a la promoción. Con letra grande y en claro.
- [ ] **QA de Parco:** el menú con números (la gente, tu ficha, letra grande) y tocar un «me gusta»
  en Actividad: uno de hoy (Enchiladas verdes) y uno que hoy no está (Pozole rojo); responder dos reseñas.
- [ ] **QA de Parco:** la gráfica de Hoy: deslizar el dedo (y mantener y mover), el golpecito, oscuro
  y claro, letra grande y VoiceOver.

## Corte 2026-12-21 (Claude)

- [x] Jev: palomear contra editar el último, la foto y un mensaje, con el costo de cada uno.
- [x] El menú de hoy parte del último en el editor, por una sola puerta (`openLatestMenu`): el «+»
  («Menú de hoy»), Hoy, la ficha, Crear y el aviso de publicar. Lo de mañana, copia con su día y
  un solo botón, «Programar».
- [x] Fuera la lista para palomear (`app/menu-hoy.tsx`, `lib/dish-library.ts`).
- [x] Negocio de ejemplo con una semana de fonda, precios y fotos.
- [x] Una sola barra fija abajo (`ActionBar`), con su filo y abajo de la lista: Aviso, Promoción,
  Código, Sucursal, Corregir platillo, Reseña y Póster.
- [ ] **QA de Parco:** «+» → Menú de hoy, Partir del último, Deja listo lo de mañana y la ficha;
  la barra de abajo en esas siete pantallas, con el teclado abierto en Promoción.
- [x] Se queda «Menús» (Parco, 24 dic): «Platillos» salía de la lista para palomear, que ya no existe.

## Corte 2026-12-20 (Claude)

- [x] «Menú de hoy» prendido por defecto (migración 20261220090000, funciones de publicar desplegadas).
- [x] Hoy del negocio: concepto elegido y tercera vuelta con Jev ([HOY_NEGOCIO](HOY_NEGOCIO_2026-12-20.md)).
- [x] Gráfica de Hoy toda gratis en el arranque; la comparación y la mejor hora vuelven a Pro cuando Parco diga (Jev: 56 % publicaría más).
- [x] «Se acabó» también en la carta, y vuelve solo al día siguiente (Jev: 81 % de negocios).
- [x] Still de Hoy con el cotejo (7), aprobado por Parco.
- [x] Segmentos por trabajo del negocio en `USER_TYPES.md`.
- [x] Crear y Menús desde cero: el recetario (Jev 54 % diario, 84 % carta fija; stills 9 a 11).
- [x] Construidos Hoy, el «+» con menú anclado y «Lo de hoy»; migración 20261220120000 aplicada.
- [ ] **QA de Parco:** Hoy (claro, oscuro, letra grande), el «+» y Deja listo lo de mañana. (Lo de hoy para palomear se quitó el 21 dic.)
- [x] Pestaña «Platillos» en lugar de Menús (still 9): no; se queda «Menús» (Parco, 24 dic).
- [ ] «Se acabó» en la carta, que vuelve solo mañana.
- [ ] Hoy para carta fija («Tu carta»). La primera vez se queda en Crear (21 dic; el still 11 salía de palomear).
- [ ] Después del lanzamiento: Editar Hoy (elegir y ordenar tarjetas; Parco, 24 dic).

## Corte 2026-12-18 (Claude)

- [x] Pagos con palabras en el renglón de datos, sin íconos ni efectivo; sin «Efectivo» en filtros.
- [x] «Transferencia ⌄» (opción A de Codex) despliega la cuenta con «Copiar»; CLABE o tarjeta en «Editar mi negocio»
  (migración 20261217140000 aplicada).
- [x] Reloj de 24 horas en toda la app y en los avisos del servidor; el renglón de datos cabe en un renglón.
- [x] «Elegir lugares» sin el párrafo de arriba.
- [x] «Elegir lugares» con foto y campana en la esquina; letras como iOS en Patios y ahí (todas, sin Ñ, a la orilla).
- [x] Copiar la cuenta sin abrir compartir en la app de desarrollo; golpecito y «Copiado».
- [x] «Menú de hoy» prendido para todos (Parco, 19 dic): cada lugar que sigues nace en «Personalizadas»;
  sin fila de preferencias también se avisa (migración 20261220090000 aplicada, funciones de publicar desplegadas).
- [ ] Parco: QA en el iPhone (Fonda Doña Rosa, Cocina Carmelita, Patios, horario, Menús, Aviso y Elegir lugares).
- [ ] El build de EAS trae `expo-clipboard` y el golpecito al copiar.
- [ ] Después: vales de comida como forma de pago (Jev 2.6 de 4).

## Corte 2026-12-17 (Claude)

- [x] Hoy como Instagram: cabeza con colonia · distancia, «Seguir» de 32, autor de lista por usuario.
- [x] Límites de nombres: negocio 30, usuario 24, nombre y apellido 40, en app y servidor.
- [x] Entrar con Apple y Google: proveedores en Supabase e interruptores prendidos.
- [x] Página «Hoy» en el brandbook; Materiales sin parpadeo.
- [x] (26 dic: patiosabe.com) Parco: comprar `quehayhoy.mx` (enlace de invitación, páginas legales, Resend, enlaces a la app).
- [ ] Build de EAS (Apple entra con este build) · licencias de fuentes · reenvío a Apple · prueba de Play.
- [ ] Barrido de copy de toda la app al final, con la voz de Parco.
- [x] ~~Después del lanzamiento: pagar con transferencia~~: entró el 18 dic (ver arriba).

## Corte 2026-12-16 (Claude)

- [x] Brandbook 2.0: seis partes como la HIG de Apple, 49 páginas, Color y Calle corregidas,
  sin mayúsculas, al día con la barra del negocio, el Aviso y la ficha.
- [ ] Parco: QA general en el iPhone.

## Corte 2026-12-15 (Claude)

- [x] ~~Ruta dibujada~~: quitada el 16 dic con el mapa en grande; tocar el mapita abre Mapas.
- [x] «Fondero» de desarrollo entra a un negocio vivo: Hoy con menú publicado, Menús con
  programado, borrador e historial; sin letreros «de ejemplo».
- [x] Aviso de privacidad y términos con responsable y domicilio; la ruta de Apple en el aviso.
- [ ] Parco: QA en iPhone como Fonda Doña Rosa y como comensal.
- [ ] Fecha de publicación del aviso y los términos, al publicarlos en patiosabe.com.
- [x] «Se acabó por hoy» en gris con la pieza del aviso (Jev: sirve 2.7/4; 94 % lo distingue).
- [x] Bajo el mapita, un renglón con la letra del horario: dirección, tiendita con cuántas
  sucursales (abre el Mapa principal) y WhatsApp; el mapita abre Mapas directo.
- [x] Sin letreros «Datos de ejemplo» en ninguna pantalla; flechas de vínculo en 12.
- [ ] Parco: QA de lo anterior en el iPhone (la tiendita en el Mapa principal sin probar).

## Corte 2026-12-13 (Claude)

- [x] Sucursales: una en la ficha, un renglón para las demás y se escogen en el mapa.
- [x] Colonia y distancia de la misma sucursal en toda fila; «toks roma» abre esa.
- [x] Caras de quienes sigues junto a las estrellas (20261213090000).
- [x] «Cierra 7 pm», y en la fila solo si faltan dos horas o menos.
- [x] ~~Antes del build: la ruta dibujada~~: quitada el 16 dic (Parco), con el mapa en grande.
- [ ] Parco: QA en iPhone de las sucursales («dev doce», «dev dos») y de las caras.


## Corte 2026-12-12 (Claude)

- [x] Cerrar la fuga de las listas «con enlace» (20261212090000, 20261212100000).
- [x] «Guardar lista» y «Guardadas»; aviso al autor a las 10, 50, 100….
- [x] Hoy C (20261208120000).
- [x] «Aviso» y «Promoción» como el still aprobado, y el repaso con Parco: nada viene elegido,
  la ficha fija arriba y la confirmación en una fila.
- [x] Al deslizar un platillo, el precio ya no toca los botones.
- [x] Afinación del 4 dic, salvo lo que sigue.
- [ ] Parco: QA en iPhone de lo anterior, con dos cuentas, y «Escribir» con el teclado arriba.
- [ ] Parco: texto del manifiesto, fotos botánicas nuevas con su crédito. (La llave de
  Apple Maps ya no hace falta: ver el corte del 13.)
- [ ] Después de salir: logros del comensal, filtro «Bares», soporte enviado por el servidor y
  poner una lista en tu perfil.


## Corte 2026-12-08 (Claude)

- [x] Entrada sin elegir intención; «¿Tienes un negocio?» en la bienvenida y en Ajustes.
- [x] Tono de barrio en bienvenida, vacíos y avisos.
- [x] Datos que sí llegan (20261205120000), vegetariano automático (20261205140000 y
  `dish-diet`), gasto por persona (20261205100000), eliminar la foto de perfil (20261205090000).
- [x] Seguidores y bloquear como Instagram (20261206120000, 20261207100000).
- [x] Sello de verificado, círculo de vidrio e íconos centrados como piezas.
- [x] Llegar a un platillo (opción A).
- [x] Avisos de un renglón de 40 y promoción con detalles (20261208090000; funciones
  desplegadas).
- [x] Fuga de las listas, «Guardar lista», Hoy C y avisos como el still: hechos el 12 dic.
- [x] (26 dic: patiosabe.com) Parco: comprar quehayhoy.mx; después, página de listas y enlaces universales.
- [x] Nombre legal y domicilio en el aviso de privacidad (15 dic).
- [ ] Parco: licencias de las fuentes.


## Corte 2026-12-04 (Claude)

- [x] «Qué tan lleno» automático: «Tus visitas» de vuelta (geocercas, «Siempre»), sin
  preguntas; sin datos no aparece.
- [x] Solo a domicilio fuera del mapa; tianguis con circunferencias en el mapita.
- [x] Ficha: horario · pagos · «Abrió en»; WhatsApp junto a la dirección; sin «Trayectoria».
- [x] Colonia automática y año del negocio (migración 20261204090000 en producción).
- [x] Póster con la «P» antes del tagline.
- [ ] **Build:** declarar ubicación en segundo plano en Play (video) y nota para Apple.
- [ ] Parco: QA con «dev» de todos los casos de dónde vende.
- [x] Afinación del 4 dic (lo que queda, en el corte del 12): precio junto a «Seguir», puntos del mapa coherentes, aviso
  naranja, números de las reseñas, «Parecidos cerca», ejes de la gráfica, filtros de
  bebidas, logros del comensal, manifiesto, foto de perfil, soporte, onboarding y permisos.

## Corte 2026-12-03 (Claude)

- [x] Mapa: la cámara ya no se mueve sola al buscar; sin pantalla roja «redraw» en iPhone.
- [x] Comentario centrado; «Tu calificación» reordena de verdad.
- [x] Selección en bloque a 6 de la caja en toda la app.
- [x] Lista de alguien más y tu lista con la misma fila del sistema (nota, sin cierre).
- [x] Perfil: números como Instagram.
- [ ] Parco: QA en el teléfono de lo anterior.
- [x] Brandbook: bloque de elegidas en la parte 2 (Interfaz 08), 15 dic.

## Corte 2026-12-01 (Claude)

- [x] **Medidas, ya dibujadas** (ficha, editor, Menús, Patios, perfil, bienvenida,
  entrada; claro y oscuro) con `scripts/design/medir-pantallas.mjs`. Corregido: aire del
  menú igual en ficha y editor (24 arriba del título, 12 al primer platillo), «Hoy» de
  Menús a 8 de su caja y el botón del buscador concéntrico
  ([qué salió](MEDIDAS_2026-12-01.md)).
- [x] **Resultados del Mapa:** platillo primero cuando coincide un platillo y la ficha
  abre en él (Jev 75–90 %).
- [x] **«Tus visitas» quitada** (Parco): sin ubicación «Siempre».
- [x] **Perfil de ejemplo** en desarrollo: tu perfil, seguir y ver otros perfiles.
- [x] Recuadro de 44 se queda en 11 (Apple: lo concéntrico es lo que envuelve la esquina).
- [x] Póster B construido ([medidas](POSTER_2026-11-29.md)). QA: compartir la imagen.
- [x] «Qué tan lleno» se queda: sin visitas no aparece.
- [x] Esquina de la ficha: el aviso concéntrico con la hoja (16 y 16, esquina 10).
- [ ] **Búsqueda «los mejores elotes de la Pensil»:** investigada; construir pasos 1–4
  ([plan](BUSQUEDA_LOS_MEJORES_2026-12-01.md)).
- [x] **Modo negocio sin vueltas** (Parco: «hazlo y vemos»): Hoy · Menús · Mi Patio y «+»
  aparte con relieve; Actividad y Ajustes arriba en Mi Patio; Ajustes sin repetidos; el
  negocio aterriza en Hoy ([decisión y Jev](NAVEGACION_NEGOCIO_2026-12-01.md)).
- [x] Campo de comentario con 12 abajo y esquinas concéntricas; «Actividad» ya no se sale
  de su cápsula; el ícono de «Abierto» mide 20 como los de Filtros y Listas.
- [x] Datos de ejemplo: actividad del comensal con comentarios, respuestas y solicitudes
  para seguirte (se contestan en el teléfono).
- [x] Aviso de publicar: «Menú de hoy · Tus N seguidores todavía no ven el menú de hoy»
  (Jev 52 % contra 25 %; Parco: «sí, dale»). Hoy sin publicar dice el beneficio.
- [x] Resultados del Mapa: mantener presionado un platillo con foto la muestra, como en
  la ficha (la ficha sigue igual: probado).
- [x] Datos de ejemplo llenos: Valeria con 6 reseñas, 18 seguidores, 6 seguidos y 4 listas;
  Fonda Doña Rosa con 48 seguidores, 11 reseñas con respuestas, y Actividad con las mismas.
- [x] «Hoy» se queda (cerrado en CIERRE_MVP).
- [ ] **Parco:** marcar con círculo el ícono del mapa que ve desalineado, si sigue.
- [ ] Mapa de flujos profesional (árbol en FigJam): para después (Parco).
- [x] «Qué tan lleno» con visitas cercanas, «¿Hay lugar ahorita?» y «Hay mesa / Está lleno»
  del negocio; migración 20261202090000 en producción ([qué quedó](QUE_TAN_LLENO_2026-12-01.md)).
- [x] «Ahora en tu lugar» del negocio quitado (2 dic); queda «¿Hay lugar ahorita?».
- [ ] **QA de Parco en iPhone:** buscar «pozole» en el Mapa y tocar; Perfil sin cuenta →
  seguir a alguien de una reseña → su perfil → tus seguidos; editor y ficha con el aire nuevo;
  Menús con «Hoy»; Avisos sin «Tus visitas». La ubicación «Siempre» se va del todo con el
  siguiente build.


## Corte 2026-11-28 (Claude)

- [x] Lectura con sesión probada por Parco: 22.8 s y 13.7 s.
- [x] Editor: cada precio leído en su sección (sin secciones vacías
  repetidas); la única sección de hoy se puede eliminar.
- [x] Lectura: tiempos por los grupos que se ven en cualquier giro, duda en
  2 a 5 palabras, precio de la carta en la carta (`read-menu` desplegada).
- [x] Seleccionar varios platillos: Se acabó / Ya hay, Vegetariano, Mover a
  una sección o a una nueva (con «Deshacer») y Eliminar.
- [x] Pulido del editor: una sugerencia a la vez, vegetariano de a uno,
  «+ Platillo» en la retícula y en gris.
- [ ] **QA de Parco:** Seleccionar → Se acabó, Vegetariano, Mover, Deshacer;
  «+ Platillo» en gris todavía se ve tocable.

- [ ] **Opción B, después del lanzamiento (idea de Parco, 28 nov):** artistas de
  todos lados intervienen la portada y el splash de Patio, con su firma, por
  temporada (como los doodles de Google); el espacio se da o se vende a artistas
  y galerías. Se sale con la identidad de Patio. Falta: derechos, selección,
  temporadas, firma y si es venta.
- [ ] **Portadas por giro para fichas sin foto, cuando montemos la app:** Parco
  aprobó el estilo de las cuatro muestras (28 nov: «sí es ese estilo») y hay que
  hacer muchas. Fórmula en
  [FLORES_ENDEMICAS](design/references/FLORES_ENDEMICAS_PROMPT.md). Mientras, la
  ficha sigue con sus ocho botánicas.
- [ ] **«De quienes sigues»:** aplazado hasta ver la imagen de las personas, el
  perfil y las listas de influencers.
- [x] **Menús y Patios en cajas, recuadro de 44 y logo opcional:** construido,
  con la migración del logo en producción
  ([qué quedó](MENUS_Y_PATIOS_2026-11-28.md)).
- [x] **QA de Parco (28 nov):** Menús, Patios, gestos, recuadro y logo opcional.
- [x] **Homologar la interfaz** en toda la app, con piezas compartidas y una
  prueba que lo cuida ([qué quedó](HOMOLOGACION_2026-11-28.md) §6). Vive en el
  brandbook: `artifacts/patio-sistema.html`, parte 2 «Interfaz».
- [x] **Racha y Listas de Menús** se quitaron (Parco, 28 nov).
- [x] **Seguir desde el mapa** ya llega al servidor.
- [x] **Botones, esquinas, contorno y aire** con lo oficial de Apple, opción B (Parco,
  29 nov: «sí, genial»), en toda la app ([qué quedó](BOTONES_Y_ESQUINAS_2026-11-29.md)).
- [x] **Sin excepciones de medida** (Parco, 29 nov): editor, ficha, mapa, entrada y
  bienvenida en la escala; 82 espacios sueltos corregidos y vigilados por la prueba.
- [x] **Hecho el 1 dic ([medidas](MEDIDAS_2026-12-01.md)). Para la siguiente sesión (Parco, 29 nov): comprobar con medidas** la ficha, el
  editor, el mapa y buscador, la entrada y la bienvenida («sí creo que lo hiciste bien,
  pero no sé si con medidas»). Los números salen del código y la prueba los cuida; falta
  leerlos ya dibujados, como se hizo con las filas:
  - dibujar las pantallas reales y anotar dónde empieza cada texto y cuánto aire queda
    arriba, abajo y a los lados, en claro, oscuro y letra grande; la ficha y el mapa no se
    han dibujado completos y el editor solo en web (sus campos miden distinto que en iOS);
  - comparar contra el brandbook, páginas 25 a 27, y corregir lo que no cuadre;
  - decidir si editor y ficha llevan el mismo aire: hoy el editor deja 32 entre secciones
    y 24 del título al primer platillo, y la ficha 24 y 12.
- [x] **Póster B construido el 1 dic.** A o B
  ([propuesta](POSTER_2026-11-29.md)).
- [x] **Hecho el 1 dic. Resultados del Mapa, para la siguiente sesión:** al buscar un platillo, la fila
  dice el lugar y no el platillo (VoiceOver sí). Parco decide si se agrega.
- [ ] **QA de Parco en iPhone:** una pasada por toda la app (los dos roles, claro,
  oscuro y letra grande): filas que se iluminan, hojas, gestos, botones, formularios,
  editor del menú, barra de abajo y vacíos.
- [x] (sustituido el 28–30 dic) **Licencia de Monument Black y Neue Montreal**: ahora son Editorial New y Neue Montreal con uso en app (bloque «La luz de atrás»).

## Corte 2026-11-27 (Claude)

- [x] **Lectura con foto:** el servidor contesta siempre (antes se colgaba al
  rechazar sin leer la subida) y sin cuenta la app pide entrar en vez de
  esperar 2 minutos.
- [x] **Parco:** entrar con su correo en la app de desarrollo y leer el
  pizarrón (28 nov: funciona, 22.8 s y 13.7 s).

- [x] **Racha: se quitó** (Parco, 28 nov). Antes: quedarse, contando solo los días que abre,
  con pausa y con «Hoy te vieron N» al frente. Lo respaldan Apple, Microsoft,
  GitHub y Google, y Jev la elige en 78 %; la actual, 3 %
  ([decisión](RACHA_2026-11-27.md)).
- [x] Encargo de Codex, ahora de Claude: al eliminar la cuenta se borran
  también las fotos del local, de los platillos y de las reseñas
  (`delete-account` desplegada, con prueba); textos de Ayuda, Ajustes,
  eliminación y aviso de privacidad corregidos; borrador para App Review sobre
  Cadenas (Consolas §8).
- [x] **Parco, con el túnel abierto:** lecturas reales para medir la lectura
  lenta (encargo §A). Dos pizarrones el 27 y 28 nov: 22.8 s y 13.7 s; la
  lentitud era la sesión, no la IA.
- [x] Comparar modelos de lectura: descartado por Parco (27 nov), no se gasta.
- [ ] **Parco, QA:** Mi Patio → «Editar menú»; compartir → «Imagen del
  menú» después de marcar «Se acabó». Si el póster sigue viejo, anotar los
  pasos exactos.
- [ ] Enlace y QR en el póster hacia una página web con el menú y los botones
  de las tiendas: necesita `quehayhoy.mx` (comprarlo, encargo §B.3).
- [x] VoiceOver deja de ser pendiente (Parco, 27 nov); se hace a la par.
- [x] Lectura: reintento si la IA está saturada y devolución de la lectura si
  no responde (producción, 27 nov).

## Corte 2026-11-24 (Claude)

- [x] Crear a pantalla completa (sin hoja ni cámara de golpe); publicar en un
  paso con aviso en Menús; vista previa opcional; «Lo que ven hoy» se edita.
- [x] Varias hojas por lectura; Gratis 3 y Pro 30 lecturas (una por hoja).
- [x] Cuenta de revisión de Apple (Consolas §7).
- [ ] **QA de Parco:** Crear → foto → Leer → Publicar; vista previa; editar
  «Lo que ven hoy»; arrastrar platillos y secciones; carta de 2 hojas.
- [x] **Quitada el 1 dic.** quitar «Tus visitas» (Racha ya se quitó)
  ([auditoría](AUDITORIA_JEV_APP_2026-11-24.md)).
- [ ] Build nuevo y «Resubmit to App Review» cuando la app esté terminada.
- [x] Punto 5 del encargo: lo hizo Claude (27 nov).

## Corte 2026-11-23 (Claude)

- [x] Agotados: el tachado se queda (Apple, Jev y CDF;
  [decisión](AGOTADOS_Y_VARIOS_NEGOCIOS_2026-11-23.md) §1). Sin cambio de código.
- [x] Manijas retiradas (Parco con Codex). Ya no es pendiente.
- [x] Lectura: el teléfono espera 120 s, más que los 110 s del servidor;
  `read-menu` registra tiempos y tokens (desplegada el 23 nov).
- [x] **Codex con Parco:** medir lecturas reales (hecho por Claude, 28 nov:
  22.8 s y 13.7 s) y comparar modelos (descartado por Parco, 27 nov)
  ([encargo](CODEX_ENCARGO_2026-11-23.md) §A).
- [ ] **Codex:** tiendas y trámites (encargo §B).
- [ ] **App Store: la versión 1.0.0 está «Rejected»** por la regla 2.1.0
  (Performance: App Completeness), visto en App Store Connect el 24 nov.
  Motivo (15 abr, build 32, iPad): «an error message appeared when we added
  the e-mail»; el revisor no podía recibir el código. Resuelto el 24 nov con
  la cuenta de revisión (Consolas §7). Falta: build nuevo, pegar cuenta y
  notas (Consolas §6) y «Resubmit to App Review».
- [x] Equipo, fase 1: construida y en producción (24 nov); precios A,
  tope de 3 lugares, Cadena Fundadora y 41 nombres reservados decididos.
- [ ] (Equipo fuera del lanzamiento desde el 31 dic: la fila salió de Ajustes; vuelve en otra versión.) **QA de Parco en iPhone:** Perfil → Equipo; invitar a un segundo correo,
  entrar con él por «Publicar lo que preparo», publicar, marcar «Se acabó» y
  revisar el Registro de actividad desde la cuenta del dueño.
- [ ] Fase 2, Sucursales, y que el recordatorio de publicar llegue a quien
  opera ([modelo](SUCURSALES_Y_EQUIPO_2026-11-23.md) §7 y §9).

## Corte 2026-11-22 (Codex, QA de Parco)

### Prioridades para retomar (sustituidas por el corte del 23 nov)

1. Medir extracción real lenta; cancelación/timeout ya implementados no
   cierran el problema de rapidez ni garantizan extracción exitosa.
2. Resolver competencia texto/arrastre sin manijas: retiradas por rechazo
   explícito (`489a832`), no volver a introducirlas.
3. Decidir tratamiento de agotados. Auditoría terminada: recomienda nombre
   y descripción conservados, gris legible + Se acabó, sin tachado. Propuesta
   NO aprobada ni aplicada; el código todavía conserva tachado.
4. Parco: QA físico de navegación, disponibilidad y nuevo póster. Codex
   solo comprueba código; sin simulador ni QA general automatizado.

### Funcionalidad y usabilidad que sigue abierta (consolidado)

- [x] Lectura: cancelación de red, límite cliente y aviso de demora; navegación
  Publicado hoy → ficha, Editar → editor, deslizar Imagen → póster.
- [ ] Medir lectura real de imagen reportada lenta: límite/cancelación no
  certifican rapidez ni éxito de la extracción. Logs DEV listos para diagnóstico.
- [ ] Parco: validar navegación y contraste de agotados. Manijas retiradas por
  rechazo explícito; sigue pendiente competencia texto/arrastre sin iconos.

- [ ] Parco en iPhone: Se acabó → ficha → imagen nueva; Ya hay → repetir.
  Nombre tachado y atenuado en ambos, estado y precio coherentes.
- [ ] Editor completo: competencia entre seleccionar texto/escribir/mover;
  guardar y recuperar al salir, eliminar/deshacer, actualizar, reutilizar
  un menú pasado y programar. Arrastre aún por resolver; aceptación de uso pendiente.
- [ ] Publicaciones programadas y resúmenes: entrega real y apertura de los
  avisos a su hora. Los ejemplos DEV no comprueban el backend.
- [ ] Campana: comprobar comprensión de Personalizadas y selección por lugar.
- [ ] Dónde vendes: entrada en alta/edición y recorrido de sucursal/tianguis;
  diseñar modalidad mixta, menús distintos por sucursal y varias marcas.
- [x] Vegetariano: ya no se pregunta; Patio lo lee solo (Parco, 5 dic). Jev 6 dic:
  salir con la hojita 87 %; negocios 92 % «sola y corregible» (components/CLAUDE.md).
- [ ] Likes: agrupar por identidad del platillo sin duplicar personas por
  variantes/otros nombres. Conteos visibles no cierran ese trabajo.
- [ ] Visitante sin cuenta: concretar qué acciones requieren una identidad
  anónima en servidor; no confundir el demo con una sesión real.
- [ ] Funciones de producto aún pendientes: flyers Pro, mostrar en caja,
  tarjeta Pro en Hoy y aviso al recibir me gusta en tu reseña.


- [x] Parco: fecha por defecto y nombre opcional. Estado del guardado breve;
  conteo positivo de likes público; Se acabó en póster y consulta de la
  disponibilidad publicada antes de habilitar compartir.
- [ ] Parco: comprobar póster compartido tras Se acabó y Ya hay; nombre
  opcional y conteo junto al corazón. No se hizo QA visual por Codex.

- [x] Tercera revisión: Parco rechazó el resaltado de tarjeta. Publicado hoy
  pasa a sección continua, con encabezado, Editar a la derecha y fila del
  menú navegable, alineada a la biblioteca. Sustituye el contorno naranja.
- [ ] **Parco:** aceptación visual de esta sección en el iPhone.

- [x] Segunda revisión en código: Se acabó/Ya hay y vegetariano se conservan
  al construir la ficha DEV y recargarla; el editor se reinicia con el menú
  elegido; menús anteriores sin contexto vivo; nombre completo y Programar
  junto a Publicar; contorno del publicado y aire en acciones de deslizar.
- [x] Acceso sin registro DEV: `/perfil` y `/hoy`, con cifras de ejemplo
  identificadas y lista navegable de seguidores; las listas de menús son las
  locales del teléfono. No se creó una cuenta real.
- [ ] **Parco:** comprobar los cambios de esta segunda revisión en el iPhone.

- [x] Parco: arrastrar funciona; reseñas y ficha/reseña completa correctas.
- [x] Código: Actualizar no depende del detector para habilitarse;
  «Publicado hoy» con Ver menú/Editar; Programar visible; editor sin
  tarjetas y Crear en una sola hoja; estado de autoguardado visible.
- [x] Código: «No» vegetariano persiste; actualización fallida conserva el
  publicado local; hora de programados preservada; Subir/Bajar con VoiceOver;
  ayudas visibles de campana y acceso directo para pedir cambio de giro.
- [ ] **Solo Parco en iPhone:** QA visual y general de los cambios anteriores.
  Casos concretos en [QA y flujos](QA_Y_FLUJOS_2026-11-22.md).
- [ ] Afinar conflicto entre pulsar texto, desplazar y arrastrar con su QA.
- [ ] Confirmar entrega real de resumen y publicación programada.
- [ ] Apple: iniciar sesión en App Store Connect para comprobar estado actual
  de banco y contratos. El intento del 22 nov llegó a la pantalla de acceso.
- [ ] Consulta nueva a Jev: no hay herramienta Jev disponible en esta sesión.
- [ ] Propuesta de política vegetariana, modalidades mixtas/marcas y agrupación
  de estadísticas: auditoría preparada, sin atribuir implementación completa.


## Corte 2026-11-21 (Claude)

- [x] Campana por lugar como YouTube («Todas», «Personalizadas» por defecto,
  «Ninguna») y resumen de seguidores a las 8:00, 11:30 y 17:30.
- [x] Aviso de publicar 1 h antes de abrir, sin días cerrados, con pausa y
  «Hoy no abro»; resumen del negocio en la mañana; publicar ya cerrado no
  avisa.
- [x] Publicar más tarde y menú de la semana (programado, sale solo).
- [x] «Se acabó» por platillo, al instante y sin avisar.
- [x] Dónde vende: sucursales, tianguis o sobre ruedas, solo a domicilio,
  «Pedidos hasta».
- [x] Hasta 5 fotos por reseña con platillo opcional
  ([FOTOS_Y_RED](FOTOS_Y_RED_2026-11-15.md): «varias fotos por visita»).
- [x] **Producción (21 nov):** migraciones `20261121090000`–`20261121130000`
  y 6 funciones desplegadas.
- [ ] **Parco, QA en el iPhone:** entrar como Foodie y reseñar con 2–3 fotos;
  campana en «Siguiendo»; mantener presionado «Publicar» → mañana; «Se
  acabó»; Editar mi negocio → DÓNDE VENDES (sucursal y día de tianguis).
- [ ] Ver llegar el primer resumen real (8:00 desayunos / 11:30) y el anuncio
  de un menú programado a su hora.
- [x] Carta fija: «¿Siguen igual tus precios?» al mes (hecho en el Bloque 2; antes: falta decidir cómo se
  ve en la ficha).
- [ ] Siguiente build: la app instalada sin esta versión no muestra varias
  fotos por reseña.
- [x] Resumen en dos notificaciones: menús (con «no abre hoy») y, aparte,
  promociones (Parco). `send-follower-digest` desplegada.
- [x] **Producción:** `20261121140000_rhythm_prices_fresh` aplicada (ritmo,
  `cartas.precios_al`, `confirm_carta_prices`, aviso `fresh`); la app aún no
  lo usa.
- [x] **Bloque 2 · Carta fija** (hecho 21 nov, noche): en Editar mi negocio «Cambia cada día» /
  «Casi siempre es el mismo» (por defecto según el giro; `negocios.ritmo`);
  «Precios de noviembre» en la ficha (`cartas.precios_al`); con ritmo
  carta, el aviso diario pasa a uno al mes «¿Siguen igual tus precios?» con
  botón «Siguen igual» (`confirm_carta_prices`).
- [x] **Bloque 3 · Recién salido** (hecho 21 nov, noche; `send-operation-notice` desplegada): en Avisar, elegir un platillo de tu menú
  → «Recién salido: Bolillo.»; servidor (`send-operation-notice` y
  `_shared/operation-notice.ts`, kind `fresh`) valida que el platillo esté en
  su menú de hoy o su carta, hasta 3 al día aparte del aviso del día, al
  momento solo a «Todas»; ficha con su ícono (`patio_highlights`).
- [x] **Bloque 4 · Vegetariano** (hecho 21 nov, noche): `Platillo.vegetariano`; el editor pregunta
  «¿Es vegetariano?» si el nombre lo parece (sin palabras de carne) y se marca
  con la hojita de la barra del teclado (sin palabra, solo el ícono); hojita en la ficha; filtro «Vegetariano» en el mapa.
- [x] **Bloque 5 · Artifact** (publicado 21 nov, noche, versión 3) «Patio — De documentación dispersa a un sistema»
  (https://claude.ai/artifact/5fZC3DQNCeADkGwdchW8Q9): secciones de
  notificaciones (dos), ritmos, Dónde vendes y lo que sigue.
- [x] **Bloque 6 · Varias marcas en una cuenta:** no se hace (Parco, 28 dic 2026): cada negocio con su propio correo. Antes:
  construir:** hoy un negocio por cuenta (`fonditas_one_per_owner_idx`) y los
  menús guardados viven en el teléfono; falta diseñar cambiar de negocio y si
  Pro va por cuenta o por negocio.
- [x] Reseña a pantalla completa con «‹» flotante (el texto ya no se corta).
- [x] Arrastre del editor: nada se queda flotando (redes de seguridad,
  motivo en Metro y 8 pruebas).
- [x] Limpieza: sin el modo «Ordenar» oculto, sin archivos sin uso, sin ramas
  ni stashes viejos (respaldo en `~/Patio-respaldo-versiones-viejas-2026-11-21.bundle`).
- [ ] **Parco, QA:** arrastrar secciones y platillos unas 10 veces; reseña
  completa; hojita en la barra del teclado.

## Corte 2026-11-16 (Claude)

- [x] Fotos en su lugar dentro del menú (sin hoja encima) y vistazo limpio:
  autor y «3/12» dentro de la foto; fecha y corazón debajo, en la columna de
  los del menú; «me gusta» = el de su reseña; tocar la foto de un cliente
  abre «Ver la reseña», corregir/quitar la tuya o reportar.
- [x] Sin frases sobre la foto: la reseña ya no pide «Algo del platillo».
- [x] Foto en la reseña: se abre ahí mismo; «Ver en el menú» con cápsula
  «Volver a la reseña» / «Volver al platillo».
- [x] Rapidez de fotos y de la ficha (vista previa, prioridad, precarga,
  carga diferida, caché, estado aparte, nombre en memoria).
- [x] Lo tuyo con tu nombre, nunca «Tú». Perfil con «Sus fotos» y «Sus
  reseñas»; perfiles de prueba en desarrollo.
- [x] Identidad del platillo: se junta solo lo mismo escrito distinto; lo
  parecido se pregunta una vez en el editor; la foto vuelve aunque cambie
  de teléfono.
- [x] Editor como pizarrón: solo secciones con título, «$» y «×»; la carta
  es lo que queda abajo de su título «CARTA»; sin bloques ni «Incluye»;
  menús de antes convertidos solos. Cursor en el primer platillo de un menú
  nuevo. Cabecera de selección compartida (Guardados y Menús) y auditoría
  de encimados.
- [x] Mantener presionado y arrastrar platillos (a cualquier sección o a la
  carta) y secciones completas; sin «···» ni flechas.
- [ ] **Parco, QA en el iPhone:** arrastrar platillos y secciones (que
  deslizar siga desplazando y que un toque corto siga escribiendo).
- [x] **Producción:** `20261115120000_review_photo_hash` ya estaba aplicada.
- [ ] [FOTOS_Y_RED](FOTOS_Y_RED_2026-11-15.md): Parco aprobó las seis
  (16 nov). Orden: Jev revisa la foto → «Hoy hay» → varias fotos por visita
  → foto de cliente en el menú → visita verificada.
- [x] Reseñas por partes: la ficha baja 20 y «Ver más»; promedio, total y
  estrellas salen del servidor (`review_summary`); las fotos de clientes del
  menú se bajan aparte; «Ver la reseña» desde una foto trae las que falten.
- [x] **Producción (16 nov):** `20261116120000_review_summary` aplicada.
- [x] Editor con tarjetas: «＋ Platillo» en cada tarjeta; foto, nombre,
  descripción y precio siempre en su lugar; «Listo» guarda y cierra;
  «siguiente» nombre → descripción → platillo de abajo, y los precios de
  precio en precio («Siguiente» fijo en la barra)
  ([investigación](EDITOR_MENU_INVESTIGACION_2026-11-16.md) §8).
- [x] El arrastre ya no se resetea (Parco lo confirmó el 16 nov). Causa: al levantar, el renglón (o la tarjeta)
  recibía opacidad o transform y React Native sacaba y volvía a meter lo que
  estaba bajo el dedo; iOS cancelaba el toque (en el log, cada arrastre
  terminaba en su mismo lugar). Arreglo: `collapsable={false}` en ese camino
  (regla en `components/CLAUDE.md`). El log de Metro ahora dice `suelta` o
  `cancela` y los milisegundos desde que se levantó.
- [ ] **Parco, QA en el iPhone — guardar, publicar y modificar como Apple**
  ([investigación](EDITOR_MENU_INVESTIGACION_2026-11-16.md) §9): se guarda
  solo y «‹» sale; «Publicar» arriba a la derecha; el menú de hoy se abre con
  «×» y «Actualizar».
- [ ] **Parco, QA en el iPhone — mover y eliminar sin modo Ordenar** (como
  Recordatorios, en prueba): mantener presionado y soltar sin que brinque
  nada; deslizar a la izquierda en el editor y en Menús («Más» y
  «Eliminar»); «Deshacer» se va a los 6 s. Si no convence, el modo Ordenar
  vuelve con `SHOW_ORDER_MODE`.
- [ ] Si se queda: deslizar para quitar un lugar en Guardados (mismo
  `SwipeRow`), para que las dos bibliotecas se sigan pareciendo.
- [ ] En su momento (Parco, 16 nov): probar separar las secciones del editor
  con tipografía (título de marca y aire) en lugar de tarjetas.
- [x] Arreglado: la foto o los otros nombres de un platillo de la carta, sin
  más cambios, no se guardaban (`cartaSignature`). Fuera el «Incluye…» de
  prueba de ficha y póster.
- [ ] **Parco, QA — Perfil y «Crear»**: la pestaña Perfil es
  tu perfil público (`Fotos · Reseñas · Listas`, campana de Actividad y
  engrane de Ajustes, `app/ajustes.tsx`); el «＋» del negocio es «Crear»
  (menú de hoy y avisos), Actividad queda solo con lo que pasó y la
  última pestaña del negocio se llama «Ajustes» (Jev)
  ([navegación](NAVEGACION_Y_PERFILES_2026-11-16.md) §0).
- [ ] Estadísticas de «me gusta» por platillo (Actividad) por identidad del
  platillo; hoy separan nombres. (La foto y el destino de cada «me gusta» ya van por identidad,
  22 dic; los grupos todavía no.)

## Corte 2026-11-15 (Claude)

- [x] La carta va en el mismo editor que el menú del día, debajo, como en el
  pizarrón: «MENÚ $100» arriba y «CARTA $110» abajo, con solo las
  excepciones con precio propio. Se guarda al publicar si cambió. Se quitó
  «Agregar otro precio» y la pantalla aparte de Perfil → «La carta».
- [x] Ficha: el contacto queda como un solo ícono de WhatsApp a la derecha de
  la dirección (sin número ni «Llamar»). Logros: los componentes de abajo ya
  no se mueven. Barra de secciones: baja desde arriba con su curva.
- [x] Fotos de platillos: mantener presionado un platillo en la ficha abre su
  foto con nombre, precio y descripción; nunca queda bajo el dedo. Si solo
  algunos tienen foto, un ícono discreto dice cuáles. El negocio la sube
  desde el editor («Agregar foto») y se recuerda por nombre del platillo.
- [x] Jev ([datos](research/jev-fotos-platillos-2026-11-15.json)): la
  descripción la escribe el negocio (91–99 %); la foto, los dos (primero la
  del negocio y aparte las de clientes); los clientes le creen más a la foto
  de otro cliente. Fotos de clientes: segunda versión, desde sus reseñas.
- [x] Correos de acceso rediseñados (código primero, sin tarjeta, letra
  chica en dos renglones) — [README](../supabase/templates/README.md).
- [x] Fotos de clientes: en la reseña, después de la foto, «¿De qué
  platillo es?»; en la ficha, si el negocio no tiene foto de ese platillo,
  sale la del cliente con su nombre; si sí tiene, abajo «De clientes».
- [x] «Incluye…» (prueba) en editor, ficha y póster; el editor ahora tiene
  dos bloques con la misma etiqueta: MENÚ DEL DÍA y LA CARTA. Ficha: el
  botón Seguir ya no parpadea de naranja a «Siguiendo».
- [x] **Producción (15 nov):** migraciones de contacto, `dish-photos`,
  `review-photos` y correcciones de fotos aplicadas; `read-menu` desplegada.
- [ ] **Parco, Supabase:** logo `p-icon-correo.png` ya subido a «Patio ID»;
  falta, en Authentication → Email Templates, pegar los
  6 correos de `supabase/templates/` con el asunto que trae cada uno
  (acceso: «{{ .Token }} es tu código para entrar a Patio») y mandarse un
  código de prueba (Gmail en el cel, Mail en la compu, modo oscuro).
- [ ] Aviso de privacidad: en cuanto exista su URL pública
  (`EXPO_PUBLIC_PRIVACY_URL`), la línea «Al continuar aceptas el Aviso de
  privacidad» aparece sola en los dos accesos.
- [x] Piloto de menús reales (96 lugares de 12 giros, 1,371 fotos, 1.45 USD):
  [hallazgos](research/MENUS_REALES_2026-11-15.md). El precio por platillo
  es la base; en las fondas, «precio por guisado con sopa y arroz
  incluidos»; el 82 % de las fotos de platillos en Maps las suben clientes.
- [x] Apple: banco Nu, impuestos de México y W-8BEN enviados (Active);
  banco y Paid Apps en Processing.
- [ ] Parco con su contador: actividad de software en el SAT y declaraciones
  mensuales de RESICO desde abril 2026.
- [ ] Estudio completo (≈8 USD, el mes que entra) con las dos opciones
  nuevas de precio y 20 fotos revisadas a mano.

## Corte 2026-11-14 (Claude)

- [x] Número del negocio: opcional en «Editar mi negocio» (CONTACTO), con
  «Este número tiene WhatsApp». En la ficha, «Llamar» y «WhatsApp» bajo la
  dirección. Declarado en el aviso de privacidad y en
  [consolas](STORE_CONSOLES_2026-11-11.md) §1.
- [x] Varios precios del menú del día («Comida corrida $95», «Solo guisado
  $70») en editor, ficha, tarjeta y póster. Corregido: tocar el precio del
  menú borraba los precios de sección que leía la foto.
- [x] Precio de sección («CARTA $110») editable desde «···».
- [x] La carta (lo de siempre): Perfil → «La carta». Se guarda sin publicar;
  la ficha la muestra debajo de lo de hoy.
- [x] Lectura de foto: `max_tokens` 2,200 → 12,000 (un menú largo se cortaba
  y fallaba) y espera de 45 s → 110 s; ahora devuelve varios precios.
- [x] Jev ([datos](research/jev-menu-precios-2026-11-14.json)): la mayoría
  cobra un solo precio (57–81 %), varios 10–27 %; la carta aparte gana en los
  4 negocios (87–92 %); la palabra que más usan es «Comida corrida».
- [ ] **Parco, producción:** `npx supabase db push` (contacto del negocio) y
  `npx supabase functions deploy read-menu`.
- [ ] Parco: QA en el iPhone con Metro: varios precios, carta, número en la
  ficha y leer un menú desde Fotos.
- [x] Alta del negocio: el número va en el paso de pagos (mismo `BusinessContactEditor`, opcional; 2026-11-15).

## Corte 2026-11-11 (Claude)

- [x] Decidido por Parco: datos legales y candidato firmado van al final,
  con la app completa. Colonia piloto: Polanco («las favelas»; falta fijar
  las calles exactas).
- [x] DENUE (INEGI, edición mayo 2026) descargado y filtrado: 449 negocios
  chicos de comida en Polanco, Granada, Anáhuac, Pensil e Irrigación.
- [x] `quehayhoy.mx` y `quehayhoy.com.mx` libres (NIC México, 2026-11-11).
- [ ] Parco: firmar Paid Apps (Apple) y perfil de pagos (Play); no requiere
  planes definidos. Después, inscribirse al Small Business Program.
- [ ] Cuenta de revisión con código fijo en servidor (ver
  [consolas](STORE_CONSOLES_2026-11-11.md) §7).
- [x] WhatsApp del negocio en la ficha: hecho (15 nov, `lib/business-contact.ts`).
- [ ] Documento de estrategia (piloto, Fundadores, creadores, redes).
- [x] Piloto ubicado: «las favelas de Polanco» (así las llama Lalo Villar) son
  la **Cerrada Lago Andrómaco**, Ampliación Granada (≈ 19.4421, −99.2008),
  detrás de Plaza Carso y junto a las vías. DENUE: 8 cocinas económicas en la
  cerrada (TikTok de Azteca: 14 cocinas y 50 familias). Tianguis a 230 m los
  viernes y lunes (Miguel de Cervantes Saavedra).
- [x] Tianguis: Sedeco publica 1,367 tianguis con colonia, calles, día,
  horario y punto (datos abiertos CDMX, actualizado 2026-08-28). No hace
  falta API: se importa una vez al año.
- [x] Nombre de la «tarjeta de Pro»: patrón «Prueba Premium» de LinkedIn.
  Como el plan se llama Pro, el texto visible propuesto es «Prueba Pro».
- [x] Logros: solo automáticos con datos. Reconocimientos de marcas
  registradas (Michelin) solo con convenio.
- [x] Dominios (NIC México y whois, 2026-11-11): ocupados `patio.com`,
  `patio.com.mx`, `patio.mx`, `mipatio.mx`; libres `patiomx.com`,
  `patiomx.mx`, `patioapp.mx`, `holapatio.mx`, `quehayhoy.mx`, `patio.lat`.
- [x] Chat dentro de Patio contra WhatsApp: consulta de Jev
  (`docs/research/jev-chat-2026-11-11.json`, asesoría, no aprobación). Solo
  chat dentro de la app es lo peor para los 4 negocios (contestan menos, más
  carga, menos clientes; lo eligen 1–15 %). WhatsApp gana en 3 de 4 negocios
  (52–83 %), incluido el del callejón. Foodies: «ambos» los hace volver un
  poco más (+0.27 de 4); solo chat, menos (−0.21).
- [x] Contacto del negocio (Parco, 2026-11-11): solo su número, opcional y
  declarado en privacidad. Sin redes sociales ni chat. En la ficha, el
  número abre llamar o WhatsApp (el que tenga el negocio, personal o
  Business). Chat propio solo cuando exista «apartar» o «pedir».
- [ ] Dominio: pendiente de Parco con la lista de 10 opciones (11 nov).
- [ ] Small Business Program de Apple: solicitud aparte, después de aceptar
  Paid Apps; no se activa sola ni se pierde al aceptar el contrato.
- [x] Dominio: Jev (`docs/research/jev-dominio-2026-11-11.json`) elige
  `quehayhoy.mx` en las 5 personas (56–84 %); es el que más se recuerda y el
  que menos se asocia con «Patio». `holapatio.com` lo usa otra empresa llamada
  Patio (software para obras y veterinarias, registrado 2026-09-21).
- [ ] Parco: comprar `quehayhoy.mx` (principal), `quehayhoy.com.mx` y un
  dominio con el nombre (`alpatio.mx` o `patiomx.com`) para redirigir.
- [x] Documento único: `artifacts/patio-sistema.html` (marca, tipografía,
  pantallas y flujos, promociones, calle y piezas). Reemplaza al catálogo.
- [x] Artifacts anteriores y `docs/design/previews/` borrados (aprobado por
  Parco); recuperables desde Git, ver `artifacts/README.md`.
- [x] Paid Apps: datos legales actualizados y contrato aceptado por Parco.
- [ ] Parco: cuenta bancaria en App Store Connect y perfil de pagos en Play.
- [ ] Build Android con «Tus visitas» (junto con el siguiente build que haga
  falta) y video de 30 s para Google.

## Corte 2026-11-09 (Claude)

- [x] Ficha: nada se corta, precio típico, «Qué tan lleno» sin título,
  «Volver arriba» al centro (commits del 8 nov).
- [x] Esquina continua de Apple en tarjetas, hojas, chips y botones.
- [x] Foto del lugar: paso nuevo del alta y bloque en «Editar mi negocio».
- [x] Avisos de operación gratis: `app/avisar.tsx` y `send-operation-notice`.
- [x] «Hoy» del negocio (`app/hoy.tsx`) y resumen de las 18:00
  (`send-business-digest` con pg_cron). El recordatorio de las 10:00 ya lo
  programa el teléfono.
- [x] «Pausar todo» y «Resumen de hoy» en Avisos.
- [x] Build iOS development (para Metro, con visitas y cobro):
  https://expo.dev/accounts/patio-quehayhoy/projects/lafondita/builds/f78a296a-4a85-4e6c-bba8-5e7ca4dc9358
- [x] Build Android QA (APK con todo lo del 9 nov), terminado (verificado
  2026-11-11): https://expo.dev/artifacts/eas/sk-X9sDvN2mBC7A1dIArzQb9YdLlP6_2LeZTfcAAjwQ.apk
- [x] Respuestas para App Privacy, Data Safety, clasificación y notas del
  revisor: [STORE_CONSOLES_2026-11-11](STORE_CONSOLES_2026-11-11.md).
- [x] «Tus visitas» también en Android (decisión de Parco): se quitó el
  bloqueo de `ACCESS_BACKGROUND_LOCATION`, el control de release lo exige y
  hay un aviso propio antes del permiso. 270 pruebas y 31 verificaciones.
- [ ] Parco: grabar el video de 30 s con el build Android nuevo (guion en
  consolas §5) y subirlo a YouTube como «No listado».
- [x] Producción del 9 nov aplicada por Parco (verificado 16:42 UTC): las 5
  migraciones (existe `cron_secret`) y las 7 funciones nuevas o cambiadas.
- [ ] **Parco, producción, en este orden** (sin SQL a mano: la migración
  20261109120000 genera y guarda el secreto del resumen en Vault):
  1. `npx supabase db push --yes` (place_photo, operation_notices,
     today_views, daily_schedule, cron_secret_in_db).
  2. `npx supabase functions deploy send-operation-notice send-business-digest send-special-notice send-publication-notifications send-review-notification send-community-notification notify-content-report`
     (las tres últimas porque cambió `_shared/expo-push.ts`).
- [ ] Falta construir: flyers de Pro, mostrar en caja (fase 1), «me gusta» a
  tu reseña, tarjeta de Pro en «Hoy», sesión anónima, textos para App
  Privacy, Data Safety y la declaración de ubicación en segundo plano.

## Corte 2026-11-07 (Claude)

Decisiones y aterrizaje completos en [DECISIONES_2026-11-07](DECISIONES_2026-11-07.md).

- [x] Auditoría npm en **0**: overrides `glob` 14.0.4 y `minimatch` 11.0.5;
  `deepmerge` 4.3.1 con guarda `__proto__` en `vendor/deepmerge` (sustituir por
  la oficial cuando publiquen parche). 241 pruebas, `expo-doctor` 18/18.
- [x] Android: EAS production con Maps, `google-services.json` y FCM V1. Perfil
  `android-qa` (entorno production, APK instalable) y `.easignore`.
- [x] Build Android QA terminado 2026-11-07 (versionCode 14, perfil `android-qa`):
  https://expo.dev/artifacts/eas/swT7mWxgPTmqhatU1j5p5U2ynVqwMREDaIViMlzR2kA.apk
- [ ] Parco: instalar el APK y probar push (FCM), mapa, cámara y publicar.
- [x] Cobro directo en código: `expo-iap`, `verify-purchase`,
  `store-notifications`, tabla `store_purchases`; RevenueCat retirado.
  Pasos de Parco (contratos, llaves, productos) en [billing](BILLING_SETUP_2026-10-26.md).
- [ ] Parco: firmar Paid Apps Agreement y perfil de pagos de Play.
- [x] Producción (Parco, 2026-11-08 02:49 UTC): `store_purchases` aplicada;
  `verify-purchase` (con sesión) y `store-notifications` (sin JWT) activas.
  Prueba sin efectos: aviso vacío → 200 «ignored»; compra sin sesión → 401.
- [x] `revenuecat-webhook` borrada de producción (2026-11-07, Claude, a
  pedido de Parco; el código queda en el historial de git).
- [ ] Día de planes: definir y crear productos en ambas tiendas.
- [ ] Avisos que faltan, en orden: aviso de operación a seguidores (gratis) →
  resumen «Hoy» de las 18:00 → me gusta a tu reseña. Diseño en la v4.
- [x] Copy de avisos homologado (título = quién, cuerpo = el hecho; nunca
  «Aviso:» ni «en Patio»). Parco desplegó 4 funciones el 2026-11-08 01:21 UTC.
- [x] `send-special-notice` (v5) y `notify-content-report` (v4) desplegadas
  con el copy final (2026-11-08 02:49 UTC).
- [x] Propuesta v4 (`artifacts/propuesta-2026-11-07-v4.html`): Parco la ve
  mejor; mañana afina detalles y se empieza a ver en la app.
- [ ] Afinar detalles de la v4 con Parco: Hoy, notificaciones, aviso gratis,
  flyers, mostrar en caja y sellos, onboarding, foto del lugar, ficha y marca.
- [x] Onboarding estilo Leica construido (2026-11-08); falta verlo en el
  teléfono (iPhone con Metro; Android necesita build nuevo).
- [x] Visitas reales, «¿Qué te pareció…?» y «Qué tan lleno» construidos
  (2026-11-08, DECISIONES §19).
- [x] Parco: `npx supabase db push` (place_visits) — verificado en producción el 2026-11-09.
- [ ] Builds nuevos iOS y Android (ubicación en segundo plano, task manager).
- [ ] Google Play: declaración de ubicación en segundo plano con video.
- [ ] App Store Connect, App Privacy: ubicación aproximada, no vinculada.
- [x] Editor: flecha para ocultar platillos de vuelta e índice lateral de
  secciones (2026-11-08).
- [ ] Parco: QA del onboarding nuevo en el iPhone (en curso, 8 nov).
- [ ] Construir en la app, en orden: foto del lugar (alta y
  Editar) → Hoy (incluye quitar el «…» del platillo en Tu racha) → aviso de
  operación y resumen 18:00 → notificaciones simplificadas → flyers →
  mostrar en caja (fase 1). `borderCurve: 'continuous'` en tarjetas y botones.
  Botón de vidrio de `entrada.tsx` a 54/27.
- [ ] Sesión anónima (registro no obligatorio).
- [ ] Parco: comprar dominio (`quehayhoy.mx`).
- [ ] Concurrencia real con visitas (plan en DECISIONES §17), primera
  actualización tras el lanzamiento.
- [x] Listas de Menús: se quitaron el 28 nov.
- [ ] Al final: revocar la clave antigua de Anthropic (una sola vez).

## Siguiente (2026-11-02 noche)

- [x] Onboarding revisado en simulador (13 pantallas) y corregido por reglas
  vigentes: estados de «Continuar», giro obligatorio, CTA naranja en la
  celebración, acceso Foodie con «Seguir».
- [x] Onboarding decidido y aplicado (2026-11-03): una sola pantalla, alta
  centrada (Jev), acceso del negocio que invita, celebración que vende la
  foto, dirección confirmada en el mapa.
- [ ] Rediseñar el flujo de publicar (terminar → revisar → ver como imagen →
  publicar y compartir → ir a tu ficha); propuesta antes de construir.
- [x] «De quienes sigues»: fila arriba de Guardados (el panel del mapa no se
  abre sin búsqueda). Función `following_activity` (14 días, sin bloqueos,
  respeta perfiles privados). **Falta `npx supabase db push --yes`.**
- [x] «Hoy de los que sigues»: menús del día de los lugares que sigues, en
  scroll arriba de Guardados.
- [x] Giro «Venta en casa» (Jev: 72–75 % lo quiere; el nombre le ganó a «Dark
  kitchen», 65–85 % entre quienes venden). Pide solo edificio o unidad.
- [x] Después de publicar, «Listo» lleva a Mi Patio.
- [x] `db push` de `following_activity` (aplicado por Parco).
- [ ] Comprar dominio (sugerido `quehayhoy.mx`) → página web por lugar sin
  app ni cuenta, póster como vista previa, universal links, privacidad y
  condiciones. Luego Compartir de la ficha = póster + enlace.
- [x] Pestaña Foodie: «Patios» (decidido).
- [x] Precio del menú del día de vuelta (editor y póster) y editor alineado.
- [x] «Tu racha» con números del negocio, pantalla completa.
- [ ] Cobro sin RevenueCat: StoreKit y Play Billing directo + validación propia.
- [ ] QA en el cel de la ficha: Seguir/Siguiendo, barra de avisos, silenciar,
  «Elegir lugares», lista de seguidores, descripción; precio del platillo con
  «Siguiente»/«Listo».

## Planes, creadores y red (2026-11-02)

Propuesta completa en [PLANES_CREADORES_Y_RED](PLANES_CREADORES_Y_RED_2026-11-02.md).

**Lado difícil hoy:** el negocio que publica su menú diario.

- [x] Planes decididos y aplicados: solo el negocio tiene planes, Gratis y
  Fundadores con beneficios reales, Pro oculto hasta existir.
- [x] Pro construido (2026-11-02): lecturas por plan, avisos especiales,
  platillo destacado, día y hora con más interés, webhook de RevenueCat.
- [x] Seguir en lugar de Guardar (2026-11-02): botón «Seguir» en la ficha,
  pestaña «Siguiendo», lista de seguidores de cada lugar y lugares que sigue
  cada perfil (migración `20261102130000_patio_followers.sql`).
- [x] Avisos por lugar y tope de 3 menús al día por persona (2026-11-02).
  Requiere desplegar de nuevo `send-publication-notifications`.
- [x] Límites de texto en un solo lugar (`lib/text-limits.ts`): nombre del
  negocio 30 (cabe en dos renglones en la ficha), descripción y dirección 80,
  platillo 60, descripción de platillo 140, sección 40, precio 7, reseña 600.
  La base repite los del negocio (`20261102140000_text_limits.sql`).
- [x] Aplicadas en producción (verificado 2026-11-02 con `db push --dry-run`):
  Pro y seguidores; funciones `send-special-notice` y `revenuecat-webhook`
  activas.
- [x] Alejandro aplicó `20261102140000_text_limits` y redesplegó
  `send-publication-notifications` (verificado 2026-11-02: base al día,
  función versión 6).
- [x] Todas las migraciones nuevas ensayadas con `npm run db:rehearse`,
  con escenarios de Pro, seguidores, avisos especiales y límites de texto.
- [ ] Dar Pro a los Fundadores con el SQL de [billing](BILLING_SETUP_2026-10-26.md).
- [ ] QA en el cel con una cuenta Pro: aviso especial (llega y se ve en la
  ficha 24 h), estrella de platillo destacado en Mi Patio, «Cuándo hay más
  interés» en Actividad, Promociones en Notificaciones del Foodie.
- [ ] Creadores Fundadores: elegir 5–10 creadores de la colonia piloto y
  escribirles antes de abrir.
- [x] «Sus lugares» en cada perfil (2026-11-02): hasta 10, primero los que
  mejor calificó y luego los que sigue; respeta el perfil privado.
- [x] «De quienes sigues» arriba de Patios (falta `db push`).
- [ ] Van Westendorp con los negocios Fundadores antes de fijar precios en tienda.
- [ ] Piloto: medir qué parte de las vistas de una ficha termina en «Seguir»
  (vistas registradas + `saved_patios`). Si es baja, probar un «Seguir» más
  grande; la composición actual se eligió por principios y Jev la prefirió
  (51–61 %; registro en `docs/research/jev-ficha-seguir-2026-11-02.json`).

## Experiencia del negocio — pendientes de paneles (2026-11-02)

- [ ] Ver en dispositivo Menús sin tour y Editar mi negocio con ayuda integrada;
  comprobar letra grande, oscuro, teclado y guardar/volver.
- [ ] Validar visualmente el cambio con Alejandro. La
  [comparación entregada](../artifacts/patio-paneles-antes-despues.png) es
  ilustrativa y todavía no tiene aprobación explícita.
- [x] Listas de Menús quitadas (28 nov). Antes: decidir si se conservan antes de crear una biblioteca
  dedicada. La propuesta de migración queda condicionada a esa decisión.
- [ ] Si se conservan: comparar administración en pantalla y selección en panel
  corto, protegiendo selección, errores y cambios sin guardar.
- [ ] Revisar perfil público como pantalla propia y retorno al mapa/enlaces.
- [x] Lista de likes de platillo: ya hace scroll dentro del panel (2026-11-02).
- [ ] Revisar el acabado de Nuevo menú y los paneles restantes.

Alcance y evidencia: [auditoría](design/SURFACE_AUDIT_2026-11-01.md).
Estos puntos son de UX; no sustituyen los pendientes técnicos/de operación abajo.

> **Cierre vigente 2026-10-28:** Expo transferido a `patio-quehayhoy`, con UUID
> y firmas conservados; acceso temporal Parco retirado. Auth usa 8 dígitos y
> entrega/lectura IA real ya verificadas. `node-forge` actualizado a 1.4.2:
> npm reporta 0 altas, 0 críticas y 16 bajas de la cadena deepmerge/Expo,
> todavía sin parche publicado en deepmerge. No aplicar migración mayor forzada.
> Firebase `patio-25a52` borrado, no restaurar. Supabase es el backend;
> decisión sobre FCM/push Android en `FIREBASE_DECISION_2026-10-28.md`.
> Los cortes anteriores se conservan como historial y no describen el estado actual.

> **Pendientes vigentes — 2026-10-29 (sustituye listas anteriores de esta sección):**
>
> *Producción (Alejandro)*
> - [x] `20261029100000_review_and_report_alerts.sql` aplicada y registrada;
>   funciones `send-review-notification` y `notify-content-report` activas.
> - [ ] Entrar a Patio con `quehayhoy.patio@gmail.com` en un teléfono con
>   notificaciones para recibir avisos de reportes.
>
> *Técnico*
> - [ ] Cobro: RevenueCat, productos en tiendas y cuotas en servidor.
> - [ ] Versión firmada para tiendas (depende de tipografía).
> - [x] Envío de Promociones: avisos especiales de Pro (2026-11-02).
> - [ ] Lugares nuevos (requiere ubicación del Foodie) y Novedades (envío
>   manual): ocultos hasta existir.
> - [x] Historial de migraciones conciliado: `20260816` registrada (la columna
>   `categorias` ya existía) y el rollback `20260817` movido a `supabase/rollbacks/`.
>   `db push --dry-run`: «Remote database is up to date».
>
> *Diseño y producto*
> - [ ] **Onboardings (primer pendiente de diseño):** propuesta en
>   `docs/design/ONBOARDING_PROPOSAL_2026-11-02.md`; falta aprobación de Parco.
> - [ ] Panel o flyer de promociones del plan Pro.
> - [ ] Tipografía: licencia de Monument/Neue Montreal o Plus Jakarta Sans.
>
> *Auditoría 2026-11-01* (`docs/APP_AUDIT_2026-11-01.md`)
> - [x] Comentarios guardados, filtro de contenido, perfil privado, avisos de
>   comunidad, reglas de nombre y giro, y sin columna de teléfono (código listo).
> - [x] **Publicar en producción (Parco):** `npx supabase db push` (siete
>   migraciones del 1 nov, incluye `fonditas` → `negocios`; responder «Y») y
>   `npx supabase functions deploy send-community-notification
>   notify-content-report send-publication-notifications
>   send-review-notification --use-api`. Ensayadas completas con
>   `npm run db:rehearse` (Postgres embebido, 34 migraciones, 23 escenarios).
> - [x] Ícono de Mi Patio: puestito con piso (elegido por Parco 2026-11-02),
>   `assets/icons/mi-patio*.svg|png`. Falta verlo en el teléfono.
> - [x] Publicar el tablero del negocio: `npx supabase db push`
>   (`20261102100000_business_insights`, ensayada con `npm run db:rehearse`).
> - [ ] Listas en Menús: Parco duda de su utilidad; decidir si se quitan
>   (Codex estaba por rediseñarlas).
> - [ ] Resúmenes diarios (likes, te guardaron, me gusta en platillos) y hora
>   elegible de recordatorios.
>
> *Pruebas*
> - [ ] Prueba física de los cambios del 28–29 (manifiesto en iPhone chico,
>   Ayuda, Planes, Notificaciones, reseña por giro, avisos push).
> - [ ] TestFlight y prueba cerrada de Play (12 participantes, 14 días).
>
> *Cuentas y accesos*
> - [ ] Cuenta de revisión para Apple y Google.
> - [x] Escritura en GitHub: push de `c577059` aceptado (2026-10-29).
> - [ ] Google Maps Android: facturación y clave restringida.
> - [ ] Revocar la clave antigua de Anthropic.
>
> *Legal*
> - [x] Borradores en `docs/legal/`: aviso de privacidad, términos y página de
>   eliminación de cuenta (2026-11-01), basados en los datos que la app recoge hoy.
> - [ ] Completar nombre y domicilio, revisión legal y publicarlos en una URL pública.
>
> *Decisiones*
> - [x] Jev consultado 2026-11-01 (asesoría, no aprobación; registro en
>   `docs/research/jev-patio-2026-11-01.json`): misma cuenta (65–76 %),
>   lanzar gratis con plan opcional después (95–99 %), beneficio más valorado
>   «aparecer antes en el mapa» (81–95 %).
> - [x] Barra de negocio: Jev prefiere 4 botones (56–70 %) sobre 5 (28–42 %);
>   Parco eligió 5 para conservar Mi Patio y el «+» al centro exacto.
> - [x] Perfil privado como Instagram (2026-11-01), como pidió la lectura de Jev.
> - [ ] Filtro de lista Mapa/Guardados: compartido o separado.
>
> *Siguiente sesión*
> - [ ] Cobro: decidir RevenueCat, tiendas directas o Stripe web (recomendación:
>   lanzar gratis y cobrar en una actualización).
> - [ ] Grok como agente revisor: reglas listas en `AGENTS.md` (solo escribe
>   en `docs/reviews/`). Falta que Parco instale Grok Build
>   (`curl -fsSL https://x.ai/cli/install.sh | bash`), inicie sesión y le
>   dé su primera revisión.
> - [x] Barra de negocio según Ley de Jakob: `Menús · Actividad · + · Mi Patio · Perfil`.
> - [x] Perfil modelo Instagram en los dos roles, con Ajustes detrás del engrane.
> - [ ] QA físico: «+» desde las 4 pestañas, Mi Patio, Ajustes y los dos
>   recordatorios (10:00 negocio, se salta el día ya publicado; 13:00 Foodie).
> - [ ] Avisos por servidor que faltan, en orden: respuestas y me gusta a tu
>   reseña (Foodie); te guardaron / me gusta a tus platillos (negocio);
>   Novedades de Patio (opt-in, envío manual); Promociones (plan Pro);
>   Lugares nuevos (requiere guardar una zona).
> - [x] Jalar para actualizar en Guardados, Menús, Actividad y Notificaciones.

> **Referencia obligatoria de infraestructura — 2026-10-27:**
> [inventario de credenciales comprobado](CREDENTIALS_INVENTORY_2026-10-27.md).
> Play ya tiene Patio 8 (1.0.0) en prueba interna; hay firmas, EAS Submit,
> certificado/perfil iOS y APNs existentes. No volver a crearlos ni sustituirlos.
> Pendientes acotados: FCM V1 en Expo, conexión Maps/Firebase del candidato,
> prueba cerrada Play (12 participantes/14 días, hoy 0 aceptados), QA y escritura GitHub.
> El Firebase `patio-25a52` fue añadido por Codex en esta sesión, no es la
> infraestructura histórica ni está conectado a Expo. No iniciar más altas/builds.


> **Actualización 2026-10-27:** producción Supabase restaurada (ACTIVE_HEALTHY),
> plantillas de alta/acceso aplicadas conservando el diseño remoto. Entrega de
> correo, verificación OTP y una lectura IA real aprobadas con menú sintético.
> El servidor usa **8 dígitos**; app ajustada a esa longitud, sin reducir Auth.
> Google ya está en `quehayhoy.patio@gmail.com`: no requiere el cambio 2FA
> de la cuenta personal. Firebase creado: `patio-25a52`, plan Spark, cuenta de Patio.
> GitHub sigue pendiente de autenticar cuenta con escritura. Domicilio al final.
> Los bloqueos descritos en el corte anterior se conservan solo como historial.


## Ejecución solicitada por Alejandro — 2026-10-26

- Domicilio y cierre/publicación del aviso quedan **al final**, por petición del usuario.
- Monument + Neue Montreal se conservan en la rama actual; Alejandro prefiere
  posponer el pago. La licencia disponible sigue siendo de prueba/uso personal;
  no se registra compra ni autorización comercial inexistente.
- [x] Implementar acceso por código de 6 dígitos en ambos roles y preparar
  las dos plantillas de correo. [Detalle y límites](REVIEWER_ACCESS_2026-10-26.md).
- [x] Verificar que «Otro» persiste el texto en `categorias`; regresión automatizada.
  Consulta de recopilado preparada en `scripts/backend/custom-category-report.sql`.
- [x] Llevar el catálogo aprobado y cuotas propuestas a la pantalla Tu plan;
  preparar SDK/checkout/restauración, con cobro apagado.
- [ ] Aplicar plantillas Auth, verificar entrega y crear acceso real de revisión.
- [ ] Conectar tiendas/RevenueCat e implementar cuotas y beneficios en servidor.
  Los límites antiabuso actuales no equivalen a planes. [Detalle](BILLING_SETUP_2026-10-26.md).
- [ ] Google: activar 2FA en la cuenta de Patio; Firebase bloquea la consola
  del Gmail personal de Parco hasta completarlo. No hay sesión de gcloud.
  EAS production consultado: sin variables; Maps/Firebase siguen sin configurar.
- [ ] GitHub: cuenta `T1Alejandro` sin permiso `push`, confirmado por conector
  y dry-run HTTP 403. Hace falta autenticar cuenta con escritura.
- [ ] Supabase: CLI reporta producción y staging INACTIVE; hosts públicos no
  resolvieron. Panel sin sesión. No afirmar IA, push ni Auth real validados hoy.
- [ ] Gmail: conexión propuesta, no completada. Rutina diaria preparada en
  [soporte](SUPPORT_OPERATIONS_2026-10-26.md), sin automatización activa.
- [x] Corregir las 3 alertas moderadas: `decode-uri-component` 0.5.0 oficial,
  override de query-string y adaptación CJS/ESM por patch-package.
- [ ] Cerrar las 5 alertas altas heredadas de `node-forge` 1.4.0: sin versión
  corregida publicada. Auditoría final: **5 altas, 0 moderadas, 0 críticas**.
  CI conserva su gate. No se aplicó `audit fix --force`.
- [ ] Revocar clave legada en el proveedor: no confirmado. El código actual
  solo usa `ANTHROPIC_API_KEY` del servidor; eso no prueba revocación.

El detalle histórico siguiente se conserva como referencia; este bloque actualiza
su estado. El build firmado y QA física siguen pendientes.

Objetivo: iPhone y Android. Este es el checklist vigente; reemplaza pendientes
operativos de los cortes históricos. El lanzamiento público sigue pendiente.

**Lo que de verdad bloquea la publicación (repriorizado 2026-10-26 con Alejandro):**
1. URL pública de privacidad (obligatoria en ambas tiendas).
2. Acceso del revisor: código de 6 dígitos además del enlace y cuenta de revisión.
3. Candidato firmado y su QA en TestFlight/Google Play.
4. Tipografía publicable: salir con Plus Jakarta Sans (gratis, `rebuild/patio-final`)
   o comprar Monument/Neue Montreal antes. Nunca publicar las fuentes de prueba.
Lo demás (auditoría npm, push, IA real, branding) puede cerrarse después con
actualizaciones; no frenar el lanzamiento por ello.

Último cierre técnico: [prebuild](PREBUILD_CLOSEOUT_2026-10-24.md) y
[continuidad del 25 de octubre](HEADS_UP_2026-10-12.md). **196 pruebas de app**,
19 SQL y 12 de esquema aislado aprobadas. Exportaciones iOS/Android y builds
locales Release/Debug realizadas; DEV restaurado en iPhone. Eso no es un
candidato de tienda ni aceptación del recorrido completo. Auditoría npm y
configuración Android siguen pendientes.

## Completado

- [x] Supabase bajo la cuenta Patio como único Owner; proyecto visible `patio`.
- [x] Staging real preparado y 15 pruebas Auth/RLS/Storage/Edge aprobadas.
- [x] Producción actualizada con siete migraciones y cinco funciones con JWT.
- [x] Bibliotecas, mover/renombrar, filtros, selección y estados homologados.
- [x] Cards con columnas estables, estrella única y colonia · distancia.
- [x] Centrar ubicación en Mapa y recuperar navegación al cerrar resultados.
- [x] TypeScript/lint y 196 pruebas locales aprobados el 2026-10-25.
- [x] Cámara con pellizco para zoom; último corte sin título ni pastilla 1×.
- [x] Pulido compartido de Filtros/Listas, encabezados, iconos, colores y desvanecido.
- [x] Error al abrir Listas corregido con regresión; el usuario confirmó «ya quedó me parece».
- [x] Precio por platillo sin + y panel Nuevo menú con oscurecimiento sincronizado.
- [x] Elegir de Fotos corregido en código: cierre nativo antes del picker,
  recuperación sin cámara y regresiones automatizadas. QA física pendiente.
- [x] Zoom progresivo sin números; giros finales de Claude/Jev en PatioGiros
  junto con Ionicons (taco 2A y catálogo documentado).
- [x] Borrador de fichas preparado; soporte `quehayhoy.patio@gmail.com`.

Backend comprobado el 2026-10-09: [producción](PRODUCTION_PROMOTION_2026-10-09.md)
y [staging](STAGING_REHEARSAL_2026-10-09.md). No repetir login, migraciones,
asignación de dueños ni borrado de datos sintéticos para cerrar esta lista.

## 1. QA del usuario y estabilidad móvil

- [ ] Subir los commits locales y el cierre `335f36c` del 2026-10-18 a
  `rebuild/patio-final`, incluidos los commits posteriores de Claude.
  Dry-run de push revalidado el 2026-10-25: HTTP 403.
  GitHub confirma que la cuenta activa `T1Alejandro` tiene `push: false`.
  Autenticar una cuenta de Patio con escritura; conservar historia y rama,
  sin force-push ni cambio de propietario.

- [ ] Alejandro: buscar «mole», cerrar resultados con swipe, tocar Guardados/
  Cuenta y reabrir la misma búsqueda. Confirmar que vuelve la navegación y
  no se cierra Patio al inicio del iPhone; el cierre anterior sigue sin confirmar.
- [ ] Alejandro: comprobar cards con nombres/precios largos, con/sin sello,
  claro/oscuro, letra grande, teclado y margen inferior. Contrato y ejemplos:
  [columnas estables](CARD_COLUMNS_AUDIT_2026-10-12.md).
- [ ] Probar el centrado con ubicación concedida, aproximada, denegada y sin
  respuesta; Guardados y ficha omiten distancia si no se puede obtener.
- [ ] Completar recorridos Foodie/Fondero en iPhone y Android: acceso, guardar,
  listas/mover/renombrar, cámara/galería, publicar y recuperar tras fallo de red.

La confirmación del ajuste reciente de Listas queda registrada; no acredita
los recorridos completos anteriores. El usuario prueba en celular. USB fue
retomado con autorización y DEV restaurado; no repetirlo ni sustituir por
Release sin necesidad. Auditorías amplias siguen fuera de este cierre.

- [ ] Confirmar en iPhone/Android: Elegir de Fotos abre el selector, cancelar
  sale al historial, reintentar lectura conserva Fotos; cámara solo al elegirla.
- [ ] Confirmar en mapa lejano/medio/cercano: puntos sin números, búsqueda
  conservada, selección, snapshots y tacos/elotes legibles sin cierres.

## 2. Dependencias, Android e integraciones

- Verificación 2026-10-24: auditoría actualizada de 10 a **8 paquetes afectados
  (5 altos, 3 moderados, 0 críticos)** tras actualizar `fast-uri` 3.1.8 → 3.1.9
  y `undici` 6.28.1 → 6.29.1 en el lockfile. Parches Metro/maps reaplicados;
  TypeScript, lint y 189 pruebas aprobados. Quedan las cadenas de `node-forge`
  y `decode-uri-component`; no aplicar `audit fix --force` (propone cambios
  incompatibles de Expo/router). Release: 29 correctos, dos pendientes Android.
  Evidencia local: `/private/tmp/patio-check-20261024.log`.

- [ ] Resolver la auditoría npm conservando compatibilidad nativa y verificar
  otra vez. Última consulta 2026-10-24: **8 paquetes afectados, 5 altos, 3
  moderados, 0 críticos**. Son cadenas de dependencias, no 32 fallos independientes.
  `npm audit` sigue devolviendo 1; `npm run check` no sustituye esa auditoría.
  CI conserva su gate `npm audit --audit-level=high`; no desactivarlo para dar
  el release por aprobado.
- [ ] Confirmar el cierre de la rotación/revocación de la clave de proveedor
  legada `EXPO_PUBLIC_ANTHROPIC_API_KEY`, pendiente del roadmap anterior.
- [ ] Configurar y validar `GOOGLE_MAPS_ANDROID_API_KEY` y
  `GOOGLE_SERVICES_JSON` en el entorno Android candidato. Son los dos pendientes
  del control de release actual: 29 correctos, 0 errores.
- [ ] Comprobar APNs/FCM, recepción y apertura de avisos en ambos teléfonos;
  sesión cerrada/cambiada no debe recibir avisos ajenos.
- [ ] Ensayar entrega de magic link y retorno con app cerrada/abierta, enlace
  vencido/reutilizado y cambio de cuenta. Staging no probó entrega SMTP.
- [ ] Ensayar respuestas reales de IA y recuperación de errores/cuotas. Las
  funciones están desplegadas; el ensayo previo no hizo llamadas IA pagadas.

Logs de esta verificación: `/private/tmp/patio-npm-audit-20261012.json` y
`/private/tmp/patio-checkpoint-check-20261012.log`.

## 3. Privacidad, operación y tiendas

- [x] Operador legal: Alejandro como persona física (confirmado 2026-10-26).
- El cierre del aviso y domicilio se mueve al último bloque, por petición del usuario.
- [x] Contacto responsable ante tiendas: Alejandro; Claude/Codex apoyan con
  triaje y borradores de respuesta (decidido 2026-10-26).
- [ ] Conectar Gmail de `quehayhoy.patio@gmail.com` para la revisión diaria de
  reportes y completar moderación operativa.
  El soporte público aprobado sigue siendo `quehayhoy.patio@gmail.com`.
- [ ] Acceso del revisor (a cargo de Claude): hoy solo hay enlace mágico
  (`signInWithOtp`), que el revisor no puede abrir. Agregar código de 6 dígitos
  y documentar una cuenta de revisión con datos de prueba.
- [ ] Completar App Privacy/Data Safety,
  clasificación, regiones, contratos y accesos de Apple/Google.
- [ ] Generar un candidato firmado por plataforma después de resolver los
  gates anteriores. Verificar permisos, enlaces, mapas, push y bibliotecas
  Android de 16 KB en los artefactos finales.
- [ ] QA del candidato desde TestFlight/prueba de Google Play; capturas de
  esa versión, resultados registrados y correcciones de fallos.
- [ ] Confirmar requisitos vigentes en las consolas y obtener aprobación final
  antes del envío/publicación. El checkpoint Git no envía la app a tiendas.

Detalle: [checklist de distribución](STORE_RELEASE_READINESS.md) y
[borrador de fichas](STORE_SUBMISSION_DRAFT_2026-10-09.md).
No iniciar EAS ni publicación automáticamente desde esta actualización documental.

## 4. Después del candidato

- [ ] Incorporar una miniatura real del local en la zona superior del grid;
  definir origen/calidad de imagen y fallback manteniendo columnas y alturas.
- [x] «Otro» pide y guarda el giro escrito en el alta; regresión verificada
  el 2026-10-26. Falta ejecutar/programar el recopilado periódico de nuevas altas;
  consulta SQL de solo lectura preparada.
- [x] Icono de Tacos: Alejandro ajustó el trazo (2026-10-26, fuente `PatioGiros6`)
  y Ayuda acredita «Icono de tacos: Freepik en Flaticon.» Conservar el crédito:
  el ajuste no cambia la licencia del original.
- [x] **Licencia del taco (31 dic 2026):** resuelto: el taco ya es el que dibujó Parco (PatioGiros9), sin Flaticon. Parco quitó el crédito de Ayuda («no puede pasar»). La licencia gratis de
  Flaticon lo pide aunque el trazo se haya ajustado (la guía de atribución de Freepik/Magnific: la licencia gratis la
  pide siempre y modificar no la quita; flaticon.com/legal no se deja leer). Para una app acepta el crédito en la
  descripción de la tienda: ponerlo en App Store y Play, o Flaticon Premium, o un taco dibujado desde cero.
- [ ] Decidir tipografía de lanzamiento (Alejandro lo está pensando, 2026-10-26).
  Comprar licencias de fuentes (Pangram Pangram): 3 estilos, Monument Normal Semibold y Neue
  Montreal Regular/Semibold, app + escritorio (≈ USD 240 estimado, precio exacto en el
  carrito; para persona física no vencen; redes y web después). Resumen en el
  escritorio: «Patio — compra de fuentes.html». Reemplazar las
  pruebas de `assets/fonts/prueba/`, cambiar `Monument-Black` por Semibold y fusionar la
  rama `tipografia/monument-neue-montreal`.
- [ ] Planes: llevar a `app/plan.tsx` la propuesta de
  `artifacts/planes-propuesta-2026-10-25.html` (Foodie/Creador; Gratis/Pro; Fundadores),
  definir cupo final de lecturas y avisos, y conectar compras dentro de la app
  (StoreKit/Play Billing o RevenueCat, requiere build nativo) con entitlement `patio_pro`.
- [ ] Branding: pulir el recorrido de bienvenida del Fondero, decidir etiquetas en
  minúsculas, estilo de publicaciones/fotos/fondos y piezas de punto de venta
  (cartel con QR, sello de Fundador, sticker de ventana).
- [ ] Medir el piloto de la microzona: publicación, búsqueda, regreso y soporte.
- [ ] Evaluar OTA, mejoras de búsqueda y crecimiento después de QA y datos del
  piloto. [Roadmap de producto](PRODUCT_EVOLUTION_ROADMAP_2026-07-18.md).

Para cada pendiente cerrado, registrar dispositivo/versión, evidencia y fecha.
No marcar aceptación móvil por pasar pruebas de componentes o exportar JavaScript.

## 5. Al último: datos legales y publicación del aviso

- [ ] Completar nombre legal, domicilio y dominio; finalizar aviso de privacidad
  y publicar URLs HTTPS de privacidad, soporte y eliminación. Codex asume el
  trabajo de preparación; no depende de coordinar otra sesión con Claude.
  Soporte y borrado dentro de ambos perfiles ya existen; no reconstruirlos.
