# HANDOFF

## 2027-01-01, noche (Claude) · Hoy rediseñado, por validar, y web nueva — retomar aquí

**RETOMAR AQUÍ (1 ene 2027, cierre por tokens).** Parco vio los tableros 6, 7 y 8: «en general se ve bien». Nada de Hoy está construido en la app.
Lo que pidió después y sigue PENDIENTE, sin empezar:
1. Quitar «Tu menú quedó fijo.»: que diga que tu menú ya está listo para compartir, con «Compartir menú» como acción. Regla suya: cada pantalla empuja a concluir lo que le conviene a la plataforma.
2. Web, gráficas (`web/portada.js` `grafica`, `web/portada.css` `.barras i`): quitar el degradado y quizá sumar otras, como la mejor semana.
3. Web: quitar las esquinas redondas del pliego (creo que es `.hoja`; confirmarlo con él) y separar los títulos de la orilla (subir `--m` en `web/estilos.css`).
4. Escaneo, en app y web: la foto en blanco y negro mientras lee, para que la luz del encuadre no pelee con el cartel amarillo; otra opción es un pizarrón.
5. Enseñarle en imagen el flujo de compartir el menú: hoja de compartir, cómo llega a WhatsApp y a qué ficha lleva.
   Visto en código: `useMenuPreviewController.ts:94`, `share-patio.ts:10`, `share-notice.ts:24` y `share-review.ts:7` mandan `patio://`, que WhatsApp no vuelve enlace; falta una
   liga https con ficha web y que abra la app si está instalada (`app.json` solo tiene `scheme`, sin dominios asociados). Las hojas del menú salen como imágenes de 9:16 (`lib/share-images.ts`).
Luego, con su sí, construir Hoy. Prototipo de los tableros: `docs/design/hoy-sin-texto-2027-01-01/prototipo/`.

**Última vuelta:** tableros `6-primer-dia.png`, `7-mi-patio-y-menus.png` y `8-otros-dias.png`.
Le gustaron las pantallas completas y el panel. Cambios: fuera la ola de puntos (fea); el escaneo es una luz de color multiplicada que pasa por cada
platillo, como cámara de seguridad; las pantallas completas se cierran con tache arriba a la derecha y llevan una sola acción; «Fijar menú» (la misma
palabra que en Listas; Jev: Siempre es igual 38, Fijar 37, Anclar 14); subtítulos que dicen un dato; ícono nuevo del menú, una hoja con precios (Jev: hoja 45, libro
31, pizarrón 25, cubiertos 0). Al construir: dibujar la hoja en `PatioGiros`, y quitar el «2026 ·» que sale en Menús en los de esta semana. Web: todo en retícula
de 12 (`--col`, `--g`, `--aire`) y gráficas de hebras que dicen su hora al pasar el cursor.

**Vuelta anterior:** tableros `4-primer-dia.png` y `5-otros-dias.png`, en espera del sí de Parco. Su regla: lo que
acompaña va en pantallas completas, una vez cada una («Ya estás en el mapa.», «¿Hoy lo mismo?», «Tu menú se queda puesto.», «18 personas ya te
vieron.»); Hoy es el panel con números y gráficas, igual para todos y sin filas de «qué hacer». En el mapa va el negocio con sus datos, no el menú.
El escaneo lleva una ola de puntos encima de la foto, como ChatGPT al crear una imagen. Web: letras, pesos e imágenes más chicos.

**Hoy: no construir nada hasta que Parco diga que sí** (lo pidió así). Tableros: `docs/design/hoy-sin-texto-2027-01-01/1-primer-dia.png`
y `2-casos.png`. Cinco pasos: la foto del menú con «Tomar foto del menú»; «Leyendo tu menú…» con la foto que se vuelve letras; «Ya estás
en el mapa.» solo la primera vez, con «Compartir menú» y «Listo»; al tocar «Listo», el mapa chico se queda en Hoy con «Menú del día»; y
al otro día «¿Qué repites hoy?», la hoja donde tocas lo que no hay y publicas. Con gente que ya te vio, Hoy se queda como está.
Fuera: «Ya publicó y hay gente» y el video. Jev: `docs/research/jev_hoy_web_2027-01-01.json` (repetir con dos botones 90 %, marcos al leer 88 %,
cerrar con botón 70 %, primero cuántos te vieron 80 %, menú fijo sin menú en Hoy 74 %). Los marcos reales por renglón piden un
módulo de lectura de texto en el teléfono y un build nuevo: sin eso, no fingirlos.

**Comentarios de Parco (1 ene):** el primer día le encantó. Cambios en `3-lo-que-cambia.png`, por validar: el escaneo sin cuadrícula de letras
(encuadra por palabra y la letra cambia ahí mismo); «Ya estás en el mapa.» solo con ubicación puesta; la mañana es «¿Hoy lo mismo?» con «Siempre es igual»,
que deja el menú fijo y no vuelve a preguntar; con menú fijo, Hoy propone algo especial del día. Web: titulares y logo chicos, sin placa arriba, póster real
con precios; «Lo de hoy, cerca de ti» le pareció sublime y no se toca.

**Web** (`web/`, aprobada por Parco el 1 ene, sin publicar): solo Cloudflare, sin Vercel. Portada editorial por secciones, soporte, legales y error con el mismo estilo;
se ve con un servidor local en la carpeta. Falta: licencia web de Editorial New y Neue Montreal, fecha y revisión de los legales y su sí para publicar.
Pendiente también su respuesta al lote de arreglos del QA.

## 2027-01-01, tarde (Claude) · «Tu menú» en una fila y directo al Mapa

Sin commit todavía. Aprobado por Parco y construido: en Hoy, «Tu menú» publicado o programado es una sola fila (sin
etiqueta; «Se acabó» vive adentro) y quien empieza no ve ceros (`docs/design/tu-menu-2027-01-01/casos-finales.png`);
la bienvenida va directo al Mapa y cada permiso se pide al usarlo; puntos del mapa en gris y naranja los que sigues;
el horario se queda verde, amarillo y gris. `web/` lista para patiosabe.com, sin publicar.
**Por arreglar (QA de código, falta el teléfono):** compartir manda `patio://`, que WhatsApp no abre (espera el dominio);
Atrás de Android en `push-screen` y `foodie/publicaciones` cierra la pantalla equivocada; compartir lista sin cuenta deja
una lista «Selección» suelta; reseñar sin terminar el perfil vuelve a pedir entrar; «Promoción» sin Pro llega a un tope;
una carta sola se guarda como menú del día; quien nunca publica no recibe recordatorio y sus correos hablan como si sí.

## Cierre 2027-01-01 (Claude) · decisiones en imagen

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque del 1 ene: stills 5–10, Jev del semáforo y el build que lanza Parco.
**Siguiente:** construir lo que Parco apruebe de «Decisiones en imagen» (PENDING_LAUNCH).

## Cierre 2026-12-31, noche (Claude) · QA en el iPhone y auditoría — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «31 dic 2026, cierre»: fade que sigue al dedo, luz en casi toda la app, títulos
al centro con «‹» de vidrio, taco propio y auditoría de botones y cargas. **Siguiente:** QA de Parco en claro y oscuro, lo «por
decidir» de PENDING_LAUNCH y los planes.

## Cierre 2026-12-31, tarde (Claude) · cuentas, costos y limpieza

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque del 31 dic: todo a hola@ (menos Apple), costos solo en el libro,
limpieza de docs viejos y «Para terminar la app» en siete pasos. **Siguiente:** migración y funciones pendientes, QA
estático de Claude y QA de Parco en el iPhone.

## Cierre 2026-12-31 (Claude) · la luz de atrás y los desvanecidos — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque del 30–31 dic: la luz de Mirra en oscuro con su interruptor «Brillo»,
cajas de vidrio, título flotante y desvanecidos sin placa; Hoy con cajas aparte y filas con flecha. **Siguiente:** QA de
Parco en el teléfono, llevar la luz a las pantallas sueltas y decidir los puntitos del mapa.

## Cierre 2026-12-30 (Claude) · el libro del sistema — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque del 30 dic: el libro rehecho por páginas con la retícula de París,
usos con su motivo, Esquinas y Contorno con piezas reales, estrategia en Crecer. Nada que aplicar en Supabase.
**Siguiente:** revisar lo que deje el agente del libro (tamaños del logo, duplicados, claro y oscuro juntos) y la fórmula con Parco.

## Cierre 2026-12-28, más noche (Claude) · las hojas del menú — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque del 28 dic, más noche: letra combinada, la firma con la bio, «Patio
saaaabe.» y las hojas del menú para WhatsApp (construidas; mandarlas juntas llega con el siguiente build). Nada que aplicar
en Supabase. **Siguiente:** QA de Parco de las hojas y que valide el alcance de la investigación del filtro por estrellas.

## Cierre 2026-12-28, noche (Claude) · revisión cerrada — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque del 28 dic, noche: Editar B, Hoy, «Sin contestar», las seis pantallas de
la revisión y el tipo de lugar editable. Después: switch a 32, «Lo que más gusta de tu menú», vistas 154 días, pendientes en su recuadro y vacíos al centro. Todo aplicado en Supabase. **Siguiente:** QA de Parco en su iPhone y el brandbook.

## Cierre 2026-12-28 (Claude) · Negocio nuevo — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md): «Pendientes vigentes (28 dic, tarde)» y el bloque del 28 dic. «Negocio
nuevo» en Ajustes enseña el primer día; precios de las letras listos. **Siguiente:** que Parco elija y compre la
letra, QA en su iPhone y el refresh de diseño de toda la app con stills primero.

## Cierre 2026-12-27, noche (Claude) · Hoy como tablero — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 27 dic, noche): Hoy y «Qué tan lleno» copiados de
@divan_raj y unificados (opción B). Nada que aplicar en Supabase. **Siguiente:** QA de Parco en su iPhone,
colores de las barras y animaciones de Divan en otra ronda; sigue pendiente la letra de la marca y la web.

## Cierre 2026-12-27 (Claude y Codex) · Marca de salida cerrada — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md): el bloque de Codex del 26 dic (Patio sabe., patiosabe.com, @patiosabe,
correo en Workspace, web e IMPI) y el de Claude del 25 y 26. Lo de patiohoy y quehayhoy quedó sustituido.
**Siguiente:** la letra de la marca (Parco quiere probar Editorial New; falta que baje la prueba), luego el par de la
app y la regla en CLAUDE.md; la web pública para patiosabe.com; QA del «+» y Hoy.

## Cierre 2026-12-25, más noche (Claude) · «+ Nueva lista» arriba de Listas — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 25 dic, más noche). Arriba de Listas queda
solo «+ Nueva lista» en naranja (opción C, con Apple y Jev); organizar varias, desde el «···» de cada
lista. Nada que aplicar en Supabase. **Siguiente:** QA de Parco en su iPhone.

## Cierre 2026-12-25, noche (Claude) · La lista es una página — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 25 dic, noche). Tu lista se escribe como
página (nombre y nota larga ahí mismo, se guarda sola), «Agregar lugares» como Spotify, la nota
publicada con «… más», `TextButton` y las decisiones 2–4 (la ficha cierra al soltar, el horario no se
cierra solo, rutas huérfanas borradas). Migración 20261225120000 aplicada. **Siguiente:** QA de Parco
en su iPhone.

## Cierre 2026-12-25 (Claude) · Sus lugares como destacadas, listas guardadas en el mapa y dos vidrios — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 24 y 25 dic). Sus lugares de una persona en el
buscador (abre como el Mapa de inicio) y en su perfil, en aros como las destacadas de Instagram; tus
listas guardadas filtran el mapa como las tuyas; la cuenta se pide cuando sirve; dos vidrios como
Apple y el aviso que se va a los 4 s; la regla B del logo, la voz B+C y las piezas de redes. El
horario y las caras se quedan como estaban; los tips, después. Nada que aplicar en Supabase.
**Siguiente:** QA de Parco en su iPhone; el dominio, el manifiesto y las licencias de fuentes.

## Cierre 2026-12-23 (Claude) · QA de Parco: el Mapa y Mi Patio al momento, los pagos al centro y sin IA — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 23 dic). De la QA de Parco del 22 en la
noche: Filtros y Listas bajan sin brincar, el panel de resultados sigue bajo el teclado, una búsqueda
abre completa, las fotitos opacas, Ajustes y Actividad entran desde la derecha, «Guardada en tus
listas» (el aviso flotante como pieza, `components/toast.tsx`) y «reseñas» del perfil baja a sus
reseñas. El 23: los pagos con la palabra al centro exacto, el Mapa con sus puntos al volver y Mi
Patio al momento (lo que se sabía sale de una vez y se pone al día), y sin botón de IA hasta el
agente, después del lanzamiento. Nada que aplicar en Supabase. **Siguiente:** QA de Parco en su
iPhone; la publicación fantasma de Caro M. si vuelve (pedir video); licencias de fuentes y pasos de
salida.

## Cierre 2026-12-22, última (Claude) · el perfil abre en Reseñas y «Agregar al perfil»

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 22 dic, cierre). Parco me dejó el orden de
las pestañas del perfil: con Jev, Reseñas · Fotos · Listas (abre en la primera con algo; sin nada,
en Reseñas). «Agregar al perfil» / «Quitar del perfil» en el «···» de la lista y en Listas del mapa:
la pestaña «Listas» ya no sale vacía en perfiles reales. Página 36 del sistema. Nada que aplicar en
Supabase. **Siguiente:** QA de Parco en su iPhone, su ajuste a las licencias de fuentes y los pasos
de salida.

## Cierre 2026-12-22, noche (Claude) · QA de Parco y «Cargar»

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 22 dic, noche). De la QA de Parco: el
contorno encima del vidrio (círculos y cápsulas se veían cortados), el buscador del mapa como una
sola pieza, la tiendita de sucursales regresa al Mapa de abajo y Ajustes abre completo. Después,
«Cargar» con Apple: una pantalla abre completa; si tarda más de medio segundo, la forma de lo que
viene con la luz aprobada; una sola rueda, en lo que tocaste; el velo de la foto que sube; Hoy,
Actividad y la ficha completas, y el arranque sin negro (la P hasta el Mapa listo, 1.5 s como
máximo). Página 29 del sistema. Nada que aplicar en Supabase. **Siguiente:** QA de Parco en su
iPhone y su decisión sobre el orden de las pestañas del perfil; «Listas» sale vacía en cuentas
reales (falta «Agregar al perfil»).

## Cierre 2026-12-22 (Claude) · «me gusta» bajo el corazón, la gráfica como Apple, quién le dio «me gusta» a tu promoción, la ficha que abre completa y «Qué tan lleno» con la misma pieza — retomar aquí

Leer el [heads-up](HEADS_UP_2026-10-12.md) (bloque del 22 dic, junta del 20 al 22). Con Jev
(Parco: «no quiero decidir»): el número del «me gusta» debajo del corazón en una columna para
todo el menú; Actividad con la foto del platillo, que abre tu ficha en él o el panel «Me gusta»;
lo nuevo iluminado y responder ahí mismo; la app ya no se cierra con 4 «me gusta». Después, con
stills que Parco aprobó: la gráfica «A qué hora te abren» como Apple (opción A, el dedo como
Bolsa) y quién le dio «me gusta» a tu promoción en Actividad, con la campana y las caras sin «+N»
(la cuenta corta va en la frase). Al final, el titular de la gráfica como las frases de «Lo de
hoy» (opción B: nada brinca ni se oscurece) y la ficha que abre completa: todo llega junto y se ve
de una vez, ya medida (tres videos de Parco). Por último, la gráfica sin números con menos de 10
personas (opción B) y «Qué tan lleno» con la misma pieza que la de Hoy (titular, dedo, VoiceOver;
sus barras en el gris de un día igual: el de las cajas casi no se veía). Migración 20261222120000
aplicada. **Siguiente:** QA de Parco en su iPhone (con «Fondero») y su sí o no a «Platillos».

## Cierre 2026-12-21 (Claude) · el menú de hoy parte del último, sin palomear

Leer el final de [HOY_NEGOCIO](HOY_NEGOCIO_2026-12-20.md). Parco vio «Lo de hoy» y no le vio
sentido: solo palomeas y no corriges nada. Jev con el costo de cada manera
(`research/jev_palomear_2026-12-21.py`): cambiar un precio y un guisado, editar el último 77 %,
palomear 3 %; las fondas repiten igual 1.6 de 4. Hecho, con una sola puerta al menú de hoy
(`openLatestMenu`, la de Crear y del aviso de publicar): el editor con tu último menú.
- «+» → «Menú de hoy · Parte del último»; Hoy → «Partir del último»; tu ficha sin menú de hoy,
  igual. «Deja listo lo de mañana» abre una copia del de hoy con su día y un solo botón,
  «Programar» (nunca se publica encima del de hoy).
- Se borraron `app/menu-hoy.tsx` y `lib/dish-library.ts` (en git, ddee9a2).
- Negocio de ejemplo («Fondero» en la entrada): una semana de fonda con precios y fotos (en
  desarrollo, `isDishPhotoUrl` deja pasar las de Unsplash). Con movimiento (Parco: «como si ya
  tuviera muchas visitas, likes y comentarios»): 310 personas hoy, 312 seguidores, 1,252 «me
  gusta» en sus platillos, una promoción de hace dos horas con 186 «me gusta» y 9 comentarios, y
  más «me gusta» en Actividad y en las reseñas. Solo en desarrollo y nunca en una cuenta real.
- La barra fija de abajo es una sola pieza, `ActionBar` (Parco, con Promoción y el teclado: «no
  me gusta cómo se corta»): su orilla lleva el filo de toda barra fija y va abajo de la lista,
  nunca encima, así que lo que no cabe se corta en ese filo. La usan Aviso, Promoción, Código,
  Sucursal o lugar, Corregir platillo, Reseña y Póster. Se borró `scroll-edge-fade` (la reseña se
  desvanecía arriba del botón). «Editar perfil» conserva su barra de vidrio, que ya tenía filo.
- Nada que aplicar en Supabase. **Siguiente:** QA de Parco y su sí o no a la pestaña «Platillos»,
  que salía de la lista de platillos.

## Cierre 2026-12-20 (Claude) · Hoy nuevo y el «+» con «Lo de hoy»

Leer [HOY_NEGOCIO](HOY_NEGOCIO_2026-12-20.md) (decisiones, Jev y stills 7 a 11 en
`docs/design/hoy-negocio-2026-12-20/`). **Construido y subido (ddee9a2), espera QA de Parco:**
- **Hoy** (`app/hoy.tsx`, still 7): «N personas · abrieron tu ficha hoy» contra un día igual;
  menú en fotos con «Se acabó algo» o, sin publicar, «Partir del último» y «Hoy no abro»; «Hoy
  cierras»; «Para hoy» (reseñas por contestar, compartir el menú la primera semana, dejar listo
  lo de mañana); «Lo de hoy» con usuarios; «A qué hora te abren» y «Cuándo hay más interés»,
  gratis en el arranque. RPC `business_today` nueva (migración 20261220120000, aplicada).
- **El «+»** abre el menú anclado: Lo de hoy · Foto del menú · Aviso · Promoción.
- **Lo de hoy** (`app/menu-hoy.tsx`, `lib/dish-library.ts`): tus platillos de los menús
  publicados, por sección, con lo de la última vez palomeado; Publicar, o Programar con
  `para=manana`; «Algo nuevo» abre el editor. Sin menús todavía, va a Crear.
- Segmentos por trabajo del negocio en [USER_TYPES](USER_TYPES.md).

**Siguiente, después del QA y con el sí de Parco:** pestaña «Platillos» en lugar de Menús
(still 9, teléfonos 3 y 4), «Se acabó» en la carta (vuelve solo mañana; deroga «la carta no se
acaba»), Hoy para carta fija («Tu carta») y la primera vez como «Lo de hoy · Tu primer menú»
(still 11; hoy sigue siendo Crear). Diferencias con los stills: el día normal en la gráfica va
como raya por hora (sin SVG); Promoción siempre en el «+» (su pantalla maneja Pro); las líneas de
guía de la gráfica son excepción escrita en `interface-system.test.cjs`.

## Cierre 2026-12-20 (Claude) · «Menú de hoy» prendido

Leer el [heads-up](HEADS_UP_2026-10-12.md). «Menú de hoy» viene prendido para todos (Parco, 19 dic):
cada lugar que sigues nace en «Personalizadas» y, sin fila de preferencias, el servidor también
avisa. Migración 20261220090000 aplicada y funciones de publicar desplegadas. Siguiente: QA de Parco.

## Cierre 2026-12-18 (Claude) · «Elegir lugares» y letras como iOS

Leer el [heads-up](HEADS_UP_2026-10-12.md). «Elegir lugares» con foto y campana en la esquina,
letras como el índice de iOS en Patios y ahí (todas, sin Ñ, pegadas a la orilla), lugares de
ejemplo para probarlas y copiar sin abrir compartir. Nada que aplicar. Siguiente: QA completa de Parco.

## Cierre 2026-12-18 (Claude) · reloj de 24 horas

Leer el [heads-up](HEADS_UP_2026-10-12.md). Toda la app con reloj de 24 horas para que el renglón
de datos de la ficha quepa en un renglón (el horario nunca se parte), y «Elegir lugares» sin el
párrafo de arriba. Avisos del servidor desplegados. Siguiente: QA de Parco en el iPhone.

## Cierre 2026-12-18 (Claude) · pagar con transferencia

Leer el [heads-up](HEADS_UP_2026-10-12.md). Pagos con palabras en la ficha (sin íconos ni
efectivo) y «Transferencia ⌄» (opción A de Codex) que despliega la cuenta con «Copiar»; el negocio la pone en «Editar
mi negocio». Migración 20261217140000 aplicada. Siguiente: QA de Parco y build.

## Cierre 2026-12-17 (Claude) · Hoy, entrar con Apple y Google, límites

Leer el [heads-up](HEADS_UP_2026-10-12.md). Hoy como Instagram (cabeza con colonia · distancia,
«Seguir» de 32, autor de lista por usuario), entrar con Apple y Google prendido, límites de nombres
iguales en app y servidor, crecimiento del 16 dic y página «Hoy» en el brandbook. Siguiente:
dominio, fuentes, build y QA de Parco.

## Cierre 2026-12-16 (Claude) · brandbook

Leer el [heads-up](HEADS_UP_2026-10-12.md). Brandbook 2.0: seis partes como la HIG de Apple
(Fundamentos, Patrones y Componentes nuevos), letra y composición corregidas y animación solo en
lo que explica algo. Producción sin cambios. Siguiente: QA general de Parco.

## Cierre 2026-12-16 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). La dirección de la ficha en un renglón, el mapita abre
Mapas directo, la tiendita abre el Mapa principal; fuera el mapa en grande y la ruta dibujada; lo
que dice Patio en gris con la pieza del aviso. Producción sin cambios. Siguiente: QA de Parco.

## Cierre 2026-12-15 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). La ruta dibujada compila; «Fondero» de desarrollo entra a
Fonda Doña Rosa ya viva (menú de hoy, programado, borrador e historial); aviso y términos con
responsable y domicilio. Producción sin cambios. Siguiente: QA de Parco y build de EAS.

## Cierre 2026-12-13 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Una sucursal en la ficha y las demás en el mapa,
colonia y distancia de la misma sucursal en toda fila, caras de quienes sigues junto a las
estrellas y «Cierra 7 pm». Migraciones hasta 20261213090000 en producción. La ruta dibujada
está escrita y sin compilar. Siguiente: QA de Parco en el teléfono.

## Cierre 2026-12-12 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Listas «con enlace» sin fuga, «Guardar lista», Hoy
C, los avisos como el still aprobado (con el repaso de Parco) y el margen al deslizar. Migraciones hasta 20261212100000 y sus funciones en
producción. Siguiente: QA de Parco en el teléfono, con dos cuentas.

## Cierre 2026-12-08 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Guardado y en `origin`: entrada sin elegir
intención y tono de barrio, datos que sí llegan, vegetariano automático, gasto por persona,
seguidores y bloquear como Instagram, llegar a un platillo y avisos de un renglón de 40
(promoción con detalles). Migraciones hasta 20261208090000 y sus funciones en producción.
Siguiente: cerrar la fuga de las listas «con enlace», «Guardar lista» y Hoy C, para QA de
Parco en su teléfono.

## Cierre 2026-12-04 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Guardado y en `origin`: «Qué tan lleno»
automático con «Tus visitas», dónde vende cada negocio (domicilio, tianguis), la ficha con
horario · pagos · año y WhatsApp junto a la dirección, colonia automática y año que dice el
negocio. Migración 20261204090000 en producción. Siguiente: la lista de afinación de Parco.

## Cierre 2026-12-03 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Guardado y en `origin`: mapa quieto al buscar,
selección en bloque a 6 de la caja, lista de alguien más con las piezas del sistema y perfil
como Instagram. Producción sin cambios. Siguiente: QA de Parco en el teléfono.

## Cierre 2026-12-02 — retomar aquí (Claude)

Leer [CIERRE_MVP](CIERRE_MVP_2026-12-02.md): qué sale, qué no se reabre y qué falta para
salir. Siguiente: la pasada única de QA de Parco y corregir lo que salga en un lote.

## Cierre 2026-12-01 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Guardado y en `origin`: modo negocio Hoy ·
Menús · Mi Patio con «+» aparte, editor con todo arriba, medidas dibujadas, lenguaje con
encaje lenguaje/mercado y datos de ejemplo llenos. Producción sin cambios. Siguiente: QA
de Parco, «Qué tan lleno» con visitas en primer plano y la búsqueda de personas.

## Cierre 2026-11-29 — retomar aquí (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md). Guardado y en `origin`: un solo sistema de
interfaz con lo oficial de Apple, sin excepciones de medida, y el brandbook con mapa y
buscador, editor y ficha, entrada y póster. Producción al día.

**Empezar por aquí (Parco lo dejó para la siguiente):** comprobar con medidas, ya
dibujadas, la ficha, el editor, el mapa y buscador, la entrada y la bienvenida; póster A o
B; y si el resultado del Mapa dice el platillo. Detalle en
[pendientes](PENDING_LAUNCH_2026-10-12.md). Falta también su QA en iPhone y la licencia de
las fuentes.

## 29 nov, noche — botones, esquinas, contorno y aire, como Apple (Claude)

Parco validó con los archivos oficiales de Apple y eligió la opción B del
aire («sí, genial»). Construido en toda la app: 12 por los cuatro lados del recuadro
(etiqueta 28, texto 84), esquinas de un cuarto del alto, contorno de 1 pt, sin líneas
entre filas, todo se ilumina al tocarlo, un solo gris, títulos en minúsculas, botón de 50
y pestaña elegida sobre gris. Piezas nuevas: `button`, `field`, `edge`, `BoxButton`. La
prueba cuida esquinas, contornos, líneas y espacios; 392 pruebas y 31 verificaciones en verde.
Qué quedó y por qué: [BOTONES_Y_ESQUINAS](BOTONES_Y_ESQUINAS_2026-11-29.md). Se ve en el
brandbook, parte 2. Falta: QA de Parco en iPhone y la licencia de las fuentes.

## 29 nov — un solo sistema de interfaz (Claude)

Parco aprobó el sistema («sí me late») y pidió meterlo al brandbook y
quitar Racha y Listas de Menús. Hecho: toda la app usa las mismas piezas y
medidas, la prueba `interface-system.test.cjs` lo cuida y el brandbook tiene la
parte 2 «Interfaz» (`artifacts/patio-sistema.html`). Qué quedó, excepciones y lo
que se corrigió de paso: [HOMOLOGACION](HOMOLOGACION_2026-11-28.md) §6. Falta: QA
de Parco en iPhone por toda la app.

## 28 nov, noche — Menús y Patios (Claude)

Construido: cajas con etiqueta, cuadrito de fecha, recuadro de 44
(logo, foto o dibujo), abiertos primero, deslizar y mantener presionado iguales
en los dos, logo opcional. Migración 20261128090000 en producción. Qué quedó:
[MENUS_Y_PATIOS](MENUS_Y_PATIOS_2026-11-28.md) §6. **Visto bueno de Parco** a
Menús, Patios, gestos, recuadro y logo opcional, y al estilo de las portadas
(se hacen cuando montemos la app). «Seguir» desde el mapa, Racha y Listas de
Menús: resueltos el 28–29 nov, ver arriba.

## Cierre 2026-11-28 — retomar aquí (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md): ya solo trae el cierre del 28 nov
y el «Estado vigente» (las iteraciones viejas se borraron; siguen en git).
- La lectura con foto funciona otra vez (con cuenta): 13.7 s la última.
- Editor: seleccionar varios platillos para Se acabó, Vegetariano, Mover
  (con «Deshacer») y Eliminar; pulido con los principios de Apple.
- Producción al día: migraciones hasta 20261127090000 y `read-menu`,
  `smart-setup`, `search-intent` y `delete-account` desplegadas.
- Falta: QA de Parco en el iPhone; decidir Racha y «Tus visitas»; dominio;
  build y reenvío a Apple.

## Cierre 2026-11-24 — retomar aquí (Claude)

Leer los bloques del 24 nov en el [heads-up](HEADS_UP_2026-10-12.md).
- En producción: Equipo (fase 1), nombres reservados, cuenta de revisión de
  Apple, lecturas por hoja (Gratis 3, Pro 30), varias hojas por lectura.
- App: Crear a pantalla completa, publicar en un paso con aviso en Menús,
  vista previa opcional, «Lo que ven hoy» se edita al tocarlo.
- Falta: QA de Parco en iPhone; build y reenvío a Apple cuando Parco dé la
  app por terminada; decidir quitar Racha y «Tus visitas».

## Cierre 2026-11-23 — retomar aquí (Claude)

Leer el bloque del 23 nov en el [heads-up](HEADS_UP_2026-10-12.md).
- Agotados: decidido, el tachado se queda.
- Lectura: límite de 120 s y medición en `read-menu` (desplegada).
- Codex: [encargo](CODEX_ENCARGO_2026-11-23.md) de lectura lenta, tiendas y
  trámites.
- Parco: decidir marcas, sucursales y equipo
  ([modelo](SUCURSALES_Y_EQUIPO_2026-11-23.md), cadenas en §4–§5); fase 1:
  Equipo.

## Cierre vigente 2026-11-22 — retomar aquí

1. Leer el cierre consolidado de [heads-up](HEADS_UP_2026-10-12.md) y
   [pendientes](PENDING_LAUNCH_2026-10-12.md). Las secciones inferiores son
   históricas y no sustituyen las últimas correcciones.
2. Manijas rechazadas y retiradas (`489a832`): no volver a agregarlas.
   Pulsación sostenida restaurada; conflicto texto/arrastre sin resolver.
3. Agotados siguen tachados, con descripción y Se acabó. La recomendación
   posterior de quitar el tachado NO fue aplicada ni aprobada.
4. Lectura con límite/cancelación (`5a72301`), pero lentitud real pendiente
   de medir. Publicado hoy abre ficha; Imagen al deslizar abre póster;
   Editar sigue explícito. Estos flujos necesitan aceptación física.
5. QA visual/general solo por Parco en iPhone. Último check completo: 359
   pruebas; después de retirar manijas, tipos/lint aprobados. No producción.
6. Última LAN entregada: `http://192.168.100.6:8081`, mismo Wi-Fi;
   comprobar dirección y Metro al retomar. No hay túnel confirmado.

Fecha por defecto y nombre opcional siguen vigentes. No rediseñar cards,
contornos ni controles basándose en propuestas no validadas. Apple/tiendas,
notificaciones reales y resto del backlog no están cerrados por estos cambios.


## 2026-11-22 — disponibilidad en póster y nombre opcional (Codex)

Póster muestra Se acabó y consulta disponibilidad publicada antes de habilitar
Compartir. Conteos positivos también junto al corazón público. Parco eligió
fecha por defecto y nombre opcional; estados de guardado más breves.
Hojita sigue siendo vegetariano, sin nuevos atributos ni huecos reservados.
`npm run check`: 357 pruebas, tipos y lint correctos. QA visual e imagen
compartida exclusivamente por Parco en iPhone.


## Tercera revisión 2026-11-22 — resaltado editorial del menú publicado (Codex)

Parco rechazó contorno y barra naranja. Publicado hoy ahora es una sección
continua: encabezado discreto, Editar a la derecha y fila del menú navegable,
con mismos ejes que la biblioteca y una línea inferior fina. Referencia:
Apple HIG Layout y Lists and tables. Sin cambio de lógica ni pruebas visuales;
solo tipos/lint. Aceptación en iPhone pendiente de Parco.


## Segunda revisión 2026-11-22 — ficha disponible y negocio sin registro (Codex)

Se acabó/Ya hay se guardaba en DEV pero se perdía al construir la ficha:
ahora usa el mismo conversor público y recarga al recuperar foco. Menús
anteriores abren copia sin estado vivo; nombre editable completo y por fecha;
Publicado hoy con contorno; Programar junto a Publicar y más aire al deslizar.
Acceso DEV sin registro a `/perfil` y `/hoy`, con números de ejemplo coherentes
y etiquetados, seguidores navegables y menús/listas locales. Sin crear cuenta
real ni cambios de servidor. `npm run check`: 355 pruebas correctas.

QA visual y general en iPhone solo por Parco. Detalle en el corte superior
del [heads-up](HEADS_UP_2026-10-12.md) y [QA y flujos](QA_Y_FLUJOS_2026-11-22.md).


## Continuidad 2026-11-22 — QA de Parco y editor continuo (Codex)

Leer el corte del 22 nov en [heads-up](HEADS_UP_2026-10-12.md) y
[QA y flujos](QA_Y_FLUJOS_2026-11-22.md). Guía abierta en Chrome.
Actualizar disponible con platillos; Menús identifica el publicado hoy;
Programar visible; editor sin tarjetas, Crear en una sola hoja. Correcciones
de persistencia y ayudas de campana/formas de venta. `npm run check` correcto:
352 pruebas de lógica. Sin cambios de servidor.

**QA visual y general solo por Parco en iPhone**, por instrucción expresa.
No usar simulador ni dar aprobación móvil por pasar pruebas de código.
Apple pidió iniciar sesión: no verificado el estado actual de contratos/banco.


## Continuidad 2026-11-21 (cierre de la noche) — reseña completa, arrastre y limpieza (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre noche
2026-11-21». Sin cambios de servidor. Siguiente: QA de Parco (arrastrar
secciones); si algo se traba, el motivo queda en Metro (`[ordenar] … por:`).

## Continuidad 2026-11-21 (noche) — bloques 2 a 5 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Noche 2026-11-21», y
[PENDING_LAUNCH](PENDING_LAUNCH_2026-10-12.md) («Corte 2026-11-21»).
Producción al día. Siguiente: QA de Parco y su decisión sobre varias marcas
en una cuenta.

## Continuidad 2026-11-21 — notificaciones de la red, publicar más tarde y dónde vende (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «2026-11-21». Modelo de
notificaciones, ritmos de negocio y «Dónde vende» en
[NOTIFICATION_ARCHITECTURE](NOTIFICATION_ARCHITECTURE.md); reglas de UI en
`components/CLAUDE.md`. Producción al día (migraciones y funciones
aplicadas hoy). Siguiente: QA de Parco en el iPhone y ver llegar el primer
resumen real.

## Continuidad 2026-11-16 (noche, segunda parte) — el editor y Menús como las listas de iOS (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Noche 2026-11-16, segunda parte».
Reglas del editor, del arrastre y de deslizar en `components/CLAUDE.md`
(`components/board-drag.tsx` y `components/swipe-row.tsx`). Siguiente: QA de
Parco en el iPhone (levantar y soltar, deslizar en el editor y en Menús,
autoguardado, «Actualizar»); si un arrastre falla, el log de Metro dice
`suelta` o `cancela` con los milisegundos. Producción al día.

## Continuidad 2026-11-16 (noche) — editor con tarjetas, Ordenar, Perfil y Crear (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Noche 2026-11-16», y
[PENDING_LAUNCH](PENDING_LAUNCH_2026-10-12.md) («Corte 2026-11-16»). Reglas
del editor en `components/CLAUDE.md`; investigación y Jev en
[EDITOR_MENU_INVESTIGACION](EDITOR_MENU_INVESTIGACION_2026-11-16.md).
Siguiente: QA de Parco del arrastre en «Ordenar» y de los precios con
«Siguiente»; si el arrastre falla, leer `[ordenar]` en el log de Metro.
Producción al día.

## Continuidad 2026-11-16 — fotos en su lugar, identidad del platillo y perfil (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre 2026-11-16», y
[PENDING_LAUNCH](PENDING_LAUNCH_2026-10-12.md) («Corte 2026-11-16»). Diseño
de fotos, identidad del platillo y editor como pizarrón (con arrastrar) en
`components/CLAUDE.md`. Producción pendiente: `db push` (vista previa de
fotos de reseñas) y pegar los 6 correos. Siguiente: QA de Parco del arrastre
en el iPhone y decisiones de [FOTOS_Y_RED](FOTOS_Y_RED_2026-11-15.md).
El mantenimiento de Claude Code (/doctor) también está en el heads-up.

## Continuidad 2026-11-15 — carta y precios, fotos de platillos, correos y Apple (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre 2026-11-15», y
[PENDING_LAUNCH](PENDING_LAUNCH_2026-10-12.md) («Corte 2026-11-15»).
Producción pendiente: `db push` y deploy de `read-menu`; pegar los 6 correos.
Siguiente: QA de Parco en el iPhone (editor, fotos, reseña con foto) y
decidir si «Incluye…» se queda.

## Continuidad 2026-11-11 — consolas, Paid Apps, piloto y sistema (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre 2026-11-11», y
los pendientes en [PENDING_LAUNCH](PENDING_LAUNCH_2026-10-12.md). Siguiente,
con Parco: cuenta bancaria en App Store Connect (Paid Apps ya aceptado),
solicitud del Small Business Program y decisión de dominio (10 opciones).
Documento único en `artifacts/patio-sistema.html`. Producción sin cambios.

## Continuidad 2026-11-09 — foto del lugar, avisos gratis, «Hoy» y builds (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre 2026-11-09», y
[DECISIONES_2026-11-07](DECISIONES_2026-11-07.md). Producción al día
(migraciones y funciones del 9 nov aplicadas por Parco). Roadmap en
[ROADCONTROLLER](ROADCONTROLLER.md). Siguiente: flyers de Pro y mostrar en caja.

## Continuidad 2026-11-07 — cobro directo, Android, avisos y propuesta v4 (Claude)

Leer el [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre 2026-11-07», y
[DECISIONES_2026-11-07](DECISIONES_2026-11-07.md). Mañana: afinar la v4 con
Parco y empezar a construirla en la app. Producción al día (verificado el
8 nov); el cobro sigue apagado hasta contratos, llaves y productos.

## Continuidad 2026-11-03 — Patios, precio del menú, racha y editor (Claude)

Ver [heads-up](HEADS_UP_2026-10-12.md), bloque «Cierre 2026-11-03».
Producción al día. Pestaña Foodie: «Patios». Siguiente: comprar dominio
(sugerido `quehayhoy.mx`) para compartir con enlace web.

## Continuidad 2026-11-02 noche — ficha y red (Claude)

Leer primero el [heads-up](HEADS_UP_2026-10-12.md) (bloque «Cierre 2026-11-02
noche»). Ficha del lugar cerrada con Parco; seguir lugares como Instagram con
avisos por lugar; Pro construido; límites de texto. Producción al día
(migraciones y funciones). Siguiente flujo: onboarding. Pruebas: 238 y
`npm run db:rehearse` en verde.

## Continuidad 2026-11-02 — paneles del negocio (Codex)

Leer primero el [heads-up actualizado](HEADS_UP_2026-10-12.md): contiene
también los avances posteriores de onboarding y escala visual.

Entregado: retirada del tour modal de Historial, explicación en su estado
vacío, título y ayuda dentro de Editar mi negocio. Comparativa
[antes/después](../artifacts/patio-paneles-antes-despues.png), reconstruida
desde código y mostrada en Finder; no son capturas reales. Guardado en
`a4b0058`, junto con el trabajo previo de Codex. Sin verificación de push aquí.

El corte original pasó TypeScript/lint y 231 pruebas. Falta QA visual real;
no extrapolar ese resultado a los cambios posteriores. El usuario no ha
aprobado visualmente la comparación ni un rediseño completo de paneles.

Siguiente: decidir si las listas de Menús se conservan (duda del usuario
registrada en heads-up) antes de migrarlas; después validar una propuesta
acotada. Inventario y alcance en
[SURFACE_AUDIT_2026-11-01](design/SURFACE_AUDIT_2026-11-01.md).
La implementación posterior `fc771da` completa el onboarding existente;
no reponer el tour ni reconstruir el alta a partir de la imagen ilustrativa.

> **Cierre 2026-10-29:** avisos push de reseña (al dueño) y reporte (a soporte)
> activos en producción; migraciones al día. Mañana: cobro, Grok como revisor,
> aviso de privacidad. Ver [heads-up](HEADS_UP_2026-10-12.md#cierre-del-2026-10-29-madrugada--para-retomar-mañana).

> **UI y producto, 2026-10-28 noche (Claude, `2b0242d`):** manifiesto, Ayuda,
> Planes, Notificaciones, Cuentas bloqueadas, Café y reseñas por giro;
> 210 pruebas aprobadas. Migraciones de notificaciones y perfiles públicos
> aplicadas en producción. Detalle en
> [heads-up](HEADS_UP_2026-10-12.md) y [pendientes](PENDING_LAUNCH_2026-10-12.md);
> mapa de usuarios en [USER_TYPES](USER_TYPES.md).

> **Expo Patio, 2026-10-28:** onboarding terminado, usuario `patiomx` y
> organización `patio-quehayhoy` con correo Patio; Owner comprobado.
> No se creó otro proyecto EAS. Transferencia aún pendiente: invitación temporal
> Admin a Parco preparada, no enviada, esperando autorización explícita.
> [Seguimiento y pasos restantes](EXPO_IDENTITY_MIGRATION_2026-10-28.md).


> **Identidad Patio — 2026-10-28:** borrado de `patio-25a52` confirmado en Firebase.
> Expo aún no transferido: `parcomx` también contiene `t1fc` y `t1-futbol`, por lo
> que se conserva su correo. Usuario autorizó crear acceso Expo propio de Patio;
> registro/contraseña/verificación pendiente de completar por el usuario. Panel de
> transferencia sin destinos válidos; requiere admin de ambas cuentas. Conservar
> `com.parcomx.patio`, proyecto EAS, builds y credenciales. No afirmar tarea terminada.


> **Auditoría de credenciales, 2026-10-27:** antes de proponer cuentas, proyectos,
> claves o builds, consultar [inventario verificado](CREDENTIALS_INVENTORY_2026-10-27.md).
> Ya existen firma Android/EAS Submit, Google Play interno 8, firma iOS, APNs y
> builds anteriores. Cuenta Patio accede a Play y patio-eas. FCM V1 de Expo vacío;
> Maps no configurado en los proyectos revisados; prueba cerrada Play pendiente.
> Auditoría de lectura sin builds/cargos/rotaciones. No recrear infraestructura.


> **Actualización 2026-10-27:** producción Supabase restaurada (ACTIVE_HEALTHY),
> plantillas de alta/acceso aplicadas conservando el diseño remoto. Entrega de
> correo, verificación OTP y una lectura IA real aprobadas con menú sintético.
> El servidor usa **8 dígitos**; app ajustada a esa longitud, sin reducir Auth.
> Google ya está en `quehayhoy.patio@gmail.com`: no requiere el cambio 2FA
> de la cuenta personal. Firebase creado: `patio-25a52`, plan Spark, cuenta de Patio.
> GitHub sigue pendiente de autenticar cuenta con escritura. Domicilio al final.
> Los bloqueos descritos en el corte anterior se conservan solo como historial.


> **Ejecución 2026-10-26, Codex:** código de acceso implementado en ambos roles,
> plantillas locales preparadas; catálogo de planes y checkout/restauración
> RevenueCat preparados, cobro apagado hasta conectar tiendas/entitlements/cuotas.
> «Otro» ya guarda el giro; regresión verificada. Auditoría reducida de 8 a 5
> paquetes (5 altos de node-forge, 0 moderados). Domicilio al último por solicitud
> de Alejandro. GitHub 403; Google requiere 2FA; Supabase figura INACTIVE y panel
> sin sesión; Gmail sin conectar. No declarar integraciones reales cerradas.
> [Estado de esta ejecución](EXECUTION_CLOSEOUT_2026-10-26.md).


> **Corte vigente — 2026-10-26:** decisiones de operación y lanzamiento en
> [continuidad](HEADS_UP_2026-10-12.md#decisiones-del-2026-10-26): operador
> persona física, soporte con apoyo de Claude/Codex, taco `PatioGiros6` con
> crédito en Ayuda, tipografía de lanzamiento por decidir y bloqueos reales
> repriorizados en [pendientes](PENDING_LAUNCH_2026-10-12.md).

> **Corte histórico — 2026-10-25:** conservar las últimas decisiones de Claude:
> Ionicons + PatioGiros (taco 2A, elote, postres, botanas y jugos). Mapa: puntos sin números de lejos/medio e
> iconos cerca; búsqueda conserva consulta y excluye no coincidentes.
> Menús = libro; Listas Foodie = líneas/puntos; Listas Fondero = marcadores.
> Precio por platillo sin `+`; Nuevo menú sincroniza fondo y desplazamiento;
> Elegir de Fotos abre solo la fototeca; cámara con pellizco para zoom.
> `npm run check`: TypeScript/lint y **196 pruebas** aprobados; 29 controles
> de release correctos, dos configuraciones Android pendientes. Auditoría npm
> aparte: ocho paquetes afectados (5 altos/3 moderados), cierre pendiente.
> iPhone: cliente DEV restaurado por USB tras una prueba Release local;
> no confundir esa instalación con un candidato de tienda ni producción.
> QA física integral y aceptación final de los últimos ajustes pendientes.
> [Continuidad](HEADS_UP_2026-10-12.md) · [Pendientes](PENDING_LAUNCH_2026-10-12.md).

## Conciliación del cierre con el trabajo de Claude — 2026-10-25

Al reanudar, Claude ya había hecho commit de implementación/documentación
hasta `4f9b22b`. Se preservan esos cambios, el taco 2A y la fuente PatioGiros;
no restaurar mis propuestas previas rechazadas ni pisar sus artefactos.
El cierre nuevo ajusta continuidad y pendientes; no vuelve a cambiar producto.
Verificación ejecutada durante el trabajo concurrente: TypeScript/lint y
196 pruebas aprobados; log `/private/tmp/patio-final-checkpoint-20261025.log`.
Quedan cambios de producto activos de Claude sin incluir en este commit
solo documental; no afirmar que todo el árbol esté cerrado o limpio.
Push revalidado con dry-run: HTTP 403, cuenta T1Alejandro sin escritura.
El PNG no rastreado `artifacts/taco-final-2026-10-25.png` pertenece al trabajo
posterior de Claude y se deja intacto, fuera de este commit documental.
Monument y atribución/licencia de Flaticon siguen siendo pendientes previos
al empaquetado/publicación; no inventar que la licencia está comprada.

## Dirección editorial en la app — 2026-10-26 (rama tipografía)

Rama `tipografia/monument-neue-montreal`: Monument (marca) + Neue Montreal (interfaz)
aplicadas con un componente de texto y una regla de Babel, sin tocar cada pantalla.
Fuentes de prueba fuera de git; comprar licencias antes de tienda. Correcciones del
mismo corte: interlineado mínimo 1.22 (títulos se cortaban), fuente de iconos con
nombre PostScript (iOS mostraba «?»), «Postres», navegación oculta tras Nuevo menú y
Listas, recorrido de bienvenida del Fondero tras el alta. Alejandro aprobó la dirección
(«me encantó»); queda como tarea de branding pulir el recorrido y lo pendiente de marca.
No fusionar a `rebuild/patio-final` mientras las fuentes sean de prueba.

## Punto de guardado — 2026-10-25 (cierre del día)

Etiqueta git `checkpoint-2026-10-25-antes-tipografia` en `rebuild/patio-final`: app
completa antes del cambio de fuentes. Incluye giros con Ionicons + PatioGiros (taco
2A, elote, rebanada, palomitas, jugos), escala `Type` con espaciado auditado
(marca −1%, etiquetas +7%), mapa con puntos naranjas sin contorno en ambos temas,
navegación oculta con tarjetas abiertas, sello de verificado pegado al nombre,
Fotos directo desde Nuevo menú, «Otro» con giro escrito, Jugos y fruta y Cafetería.
Decisión tipográfica (Jev 99%): Monument en momentos de marca + Neue Montreal en el
resto. La prueba de fuentes vive en la rama `tipografia/monument-neue-montreal`.

## Dirección visual decidida — 2026-10-25 (noche)

- Tipografía: PP Monument (Pangram Pangram) en toda la app, al estilo de su página:
  pesos medios, tracking cerrado en grande, tarjetas de color plano (etiqueta chica +
  dato grande), cápsulas. Lámina: `artifacts/monument-estilo-pangram-2026-10-25.html`.
  Falta licencia comercial (escritorio + app); la prueba de `design-source/fuentes-prueba/`
  es de uso personal y está fuera de git. No integrar en `assets/` hasta comprarla.
- Giros: Ionicons + fuente PatioGiros (taco 2A de Flaticon sin pecas, elote, rebanada,
  palomitas de IconPark, jugos con piezas de Ionicons). Origen y licencias en
  `design-source/patio-giros/README.md`; el taco necesita atribución o Flaticon Premium.

## Fotos directo, cámara limpia y datos sin leyendas — 2026-10-25 (tarde)

- Elegir de Fotos se presenta desde la pantalla actual tras el cierre nativo
  del sheet (`components/new-menu-sheet.tsx`); solo con foto elegida se entra
  a `foto-menu` con `uri`, que va directo a la lectura. Cancelar no navega.
- Cámara: sin título/indicación ni pastilla `1×`; solo cerrar, flash, guía de
  esquinas, obturador y pellizco para zoom (como la cámara del teléfono).
- Datos sintéticos sin leyendas: "Mi Patio Demo" → "Fonda Doña Rosa";
  "Lugar laboratorio N / laboratorio DEV" → nombres y colonias verosímiles;
  Cuenta muestra "Publicar mi menú" también en DEV. Entrada conserva su panel DEV.
- Lámina de iconos actuales: `artifacts/iconos-giros-actuales-2026-10-25.png`.
- Taco/elote: el usuario rechazó los glifos MCI (trazo más grueso, elote relleno).
  Redibujados en fuente propia `PatioGiros` con la retícula Ionicons; sin
  dependencia nativa (expo-font). Lámina: `artifacts/giros-taco-elote-trazo-ionicons-2026-10-25.png`.
- npm audit: sin cambio posible compatible. node-forge (5 altos) no tiene
  versión corregida publicada y solo vive en @expo/cli (no va en la app);
  decode-uri-component (3 moderados) vía expo-router → query-string 7; el fix
  es ESM-only y rompe el require. Real fix: SDK 58. Opcional: parche local.

## Fotos sin cámara y zoom en cámara — 2026-10-25 (cierre)

Usuario pidió que Elegir de Fotos abra la fototeca, nunca la cámara, y que
la cámara permita zoom. `app/foto-menu.tsx`: la cámara solo se monta con
`source=camera` explícito; cualquier otra entrada abre Fotos. El selector
espera `InteractionManager` para no presentarse durante la transición de
entrada en iOS. iOS usa el selector del sistema (PHPicker): no pide permiso
de fototeca porque solo entrega la foto elegida; es el comportamiento correcto.
Cámara: pellizco con dos dedos (react-native-gesture-handler) sobre `zoom`
de expo-camera, limitado a 0.6 del rango del equipo y actualizado por frame;
pastilla `1×` aparece al acercar y regresa sin zoom. Enfoque continuo
nativo intacto. `npm run check`: 195 pruebas, 29 controles de release.
Falta probar en iPhone físico pellizco y apertura de Fotos.

## Aprendizajes operativos de este cierre

- Cambiar solo el control y rol pedido: Listas Foodie/Fondero y Menús en
  navegación son tres decisiones distintas. No propagar un cambio a ambos
  perfiles por semejanza sin que sea el alcance solicitado.
- Conservar el pack existente; el usuario rechazó reemplazar todos los giros.
  Solo Tacos/Elotes necesitan sustitución literal. Las láminas descartadas
  no son una guía para rehacer el sistema visual.
- Zoom lejano sin números. Los puntos son lugares, no estados de horario.
  Mantener búsqueda al cambiar zoom y no contar negocios no coincidentes.
- En iOS, cerrar una animación JS no equivale a cerrar un Modal nativo.
  Diferir navegación/picker a onDismiss; proteger doble toque y recuperación
  de Fotos sin caer a cámara.
- Un curl 200 desde la Mac no prueba conexión del iPhone. LAN necesita IP
  vigente, misma red y permiso Red local. El cable permite instalar/abrir,
  pero no da por sí solo red inversa a Metro. Registrar errores concretos.
- No sustituir DEV por Release para resolver acceso sin explicar antes la
  pérdida de accesos DEV y la necesidad de recompilar. El usuario quiere
  cambiar Foodie/Fondero con facilidad durante la revisión.
- El usuario autorizó el túnel temporal Expo/ngrok tras explicar exposición;
  no pidió publicación, cambios de permisos de terceros ni envíos a tiendas.
- Pruebas, exportación, instalación local y aceptación móvil son evidencias
  distintas. No certificar el recorrido físico ni el release por un check verde.
- Soporte y eliminación dentro de la app ya existen. La pantalla Privacidad
  controla visibilidad; no reemplaza el aviso público. No inventar responsable,
  domicilio o dominio ni dar por revocada una clave porque ya no está en .env.


## Corrección de alcance de giros — 2026-10-25

Usuario rechazó la nueva familia completa: restaurar los iconos anteriores
salvo Tacos/Elotes, que conservan `taco`/`corn`. Aplicado en onboarding y mapa
respetando las metáforas previas de cada contexto. Zoom lejano conserva
puntos agrupados, pero sin números visibles; la cantidad queda solo en la
etiqueta accesible. Medio puntos y cerca iconos se mantienen.
Las láminas y la familia completa del corte anterior quedan rechazadas.


## Corte descartado: familia completa y conteos — 2026-10-25

Usuario eligió puntos de lejos/medio e iconos literales al acercar. Aplicado
catálogo compartido MaterialCommunityIcons (taco, corn y familia de diez
giros) en alta y mapa; Ionicons se mantiene en navegación/acciones y tarjetas
genéricas. Fuente de giros precargada antes del primer render para no congelar
marcadores con un glifo vacío. Sin dependencias nativas nuevas ni build EAS.

Lejos (`latitudeDelta > 0.018`): punto individual o agrupación con conteo;
medio: puntos; cerca (`<= 0.006`): iconos. Selección individual mantiene su
detalle. Búsqueda filtra también la agrupación, conserva consulta y destaca
coincidencias. Claves de Marker estables y redraw puntual al cambiar detalle
o conteos; no se remonta la capa de marcadores.

`npm run check`: TypeScript, lint y 194 pruebas aprobadas, incluidos zoom
medio/cerca/lejos con búsqueda, conteos sin no-coincidentes y glifos reales
del catálogo. Falta QA física de mapas, snapshots y umbrales de zoom en ambos
teléfonos. Lámina ilustrativa (no screenshot):
`artifacts/giros-y-zoom-propuesta-2026-10-25.png`.
Log: `/private/tmp/patio-giros-zoom-check.log`.

## Fotos y propuestas de giros — 2026-10-25

Usuario reportó que Elegir de Fotos terminaba mostrando cámara. Se corrigió
la presentación: Nuevo menú difiere navegación hasta el `onDismiss` nativo
de iOS (Android tras render oculto); las rutas llevan fuente explícita y se
ignoran dobles toques mientras hay navegación pendiente. La ruta library
no monta cámara ni sus controles; repetir foto desde revisión o tras error
reabre Fotos. Cancelar conserva salida al historial.

`npm run check`: TypeScript/lint y 192 pruebas aprobadas (tres regresiones
nuevas de presentación, ruta y recuperación); release con dos configuraciones
Android pendientes. Pruebas con fronteras nativas simuladas: falta aceptación
física del selector en iPhone, no afirmar QA UIKit a partir de esos tests.
Log: `/private/tmp/patio-photo-source-check-20261025.log`.

Comparación visual solicitada de giros en
`artifacts/propuestas-iconos-giros-2026-10-25.png`: actual, ubicación uniforme,
puntos con texto, más esquema de agrupación/zoom. Es propuesta ilustrada,
no screenshot ni cambio de taxonomía/mapa. No se aplicaron iconos ni puntos
sin que el usuario decida.

## Cliente DEV restaurado y túnel HTTPS — 2026-10-25

El usuario pidió recuperar accesos DEV y enlace manual. Se compiló Debug
localmente con firma existente (`xcodebuild` 0), y `devicectl` confirmó su
instalación sobre Release, sin desinstalar ni limpiar datos. El túnel
Expo/ngrok está autorizado por el usuario y activo con
`EXPO_PACKAGER_PROXY_URL=https://4kx7pcs-parcomx-8081.exp.direct` para anunciar
manifiesto y bundle por HTTPS. Manifiesto público verificado.

La apertura remota con `exp+lafondita://expo-development-client/?url=...`
fue rechazada por iOS porque el teléfono está bloqueado (`Locked`). Falta
que el usuario desbloquee y abra Patio con el enlace; no registrar conexión
exitosa del iPhone hasta observar descarga y arranque.
Logs: `/private/tmp/patio-usb-dev-build.log`, `patio-usb-dev-install.json`.

## iPhone por USB, versión local sin Metro — 2026-10-25

Usuario autorizó diagnosticar y conectar directamente el iPhone por USB tras
fallar LAN y túnel. Dispositivo emparejado, transporte wired, modo desarrollador
activo. Aperturas del cliente de desarrollo no generaron solicitudes a Metro.
No se atribuye una causa de red definitiva a partir de esas observaciones.

Se compiló `Patio` Release para dispositivo con la firma ya configurada,
sin EAS, cambios de credenciales ni envío a tiendas. `xcodebuild` terminó 0;
`main.jsbundle` incluido y no vacío. Instalación por `devicectl` aprobada.
Se apagó Metro y se abrió la app instalada sin payload URL; proceso Patio
confirmado activo después del arranque. Sin errores fatales en el tramo
observado; falta confirmación visual del usuario y QA funcional completa.

Ya no requiere introducir IP para esta instalación. Los siguientes cambios
de código necesitan nueva instalación local o recuperar el cliente dev.
No desinstalar ni limpiar datos para volver a desarrollo.

Artefacto: `/private/tmp/patio-usb-preview-20261025/Build/Products/Release-iphoneos/Patio.app`.
Logs: `/private/tmp/patio-usb-build.log`, `patio-usb-install.json` y
`patio-usb-processes.json`. Warnings nativos de background fetch/notificaciones
persisten; no habilitar modos de segundo plano sin una necesidad funcional.
Este resultado no certifica APNs, red, cámara, publicación ni candidato de tienda.

## Preparación técnica antes del build — 2026-10-24

Petición: cerrar lo posible antes del candidato, con revisión enfocada.
Resultado: 189 pruebas, 19 comprobaciones SQL y 12 de esquema reconstruido
aprobadas; exportaciones iOS/Android completas. iOS estricto 19/19; Android
dos pendientes (Maps/Firebase), ausentes también en EAS production. Auditoría
mantiene 8 paquetes afectados. No se inició simulador, Maestro, EAS, envío
ni escrituras en producción. Evidencia, bloqueos y límites en
[cierre previo al build](PREBUILD_CLOSEOUT_2026-10-24.md).

## Ajustes reportados en celular — 2026-10-24

- Precio por platillo: eliminado `+$`; campo siempre visible con `$`,
  placeholder Precio y teclado decimal. Bloque de precio del día intacto.
- Nuevo menú (`+`): fondo atenuado a 0.16 como Listas, opacidad ligada al
  desplazamiento de la tarjeta; recorrido basado en altura de contenido,
  no en toda la pantalla. Usa constantes compartidas de movimiento.
- Iconos en revisión visual: Listas Foodie prueba `list-outline` (líneas
  y puntos), solicitado por el usuario; Listas Fondero usa los marcadores
  `bookmarks-outline`. Menús en navegación conserva `book-outline` / `book`.
- Alta de negocio: Fondita `storefront-outline`, Restaurante
  `restaurant-outline`; las categorías ya no comparten icono.
- `npm run check`: TypeScript, lint y 189 pruebas aprobados; release con
  29 verificaciones correctas y dos configuraciones Android pendientes.
- Falta aceptación visual del usuario en celular, especialmente apertura/cierre
  de Nuevo menú y captura de precio. No se ejecutó simulador ni EAS.
- Servidor de desarrollo reiniciado en LAN; el manifiesto iOS anuncia
  `http://192.168.100.141:8081`, evitando el túnel anterior al abrir por LAN.

> **Corte vigente — 2026-10-18:** pulido de Filtros/Listas, botones,
> iconografía y paleta compartida entre Foodie/Fondero guardado en este corte.
> Tras corregir el error de apertura de Listas, Alejandro respondió «ya quedó
> me parece» y pidió cerrar con documentación, commit y push. Se registra como
> confirmación del ajuste reciente; no sustituye QA completa de ambos roles,
> Android, letra grande ni candidato de tienda.
> `npm run check`: TypeScript/lint, 189 pruebas y control de release aprobados
> (29 verificaciones, 0 errores, 2 configuraciones Android pendientes).
> Push bloqueado por credenciales: GitHub confirma que `T1Alejandro` tiene
> lectura y carece de permiso de escritura en `patioquehayhoy/patio`.
> Commit del cierre: `335f36c`. Push intentado y rechazado con HTTP 403.
> Checklist vigente: [pendientes](PENDING_LAUNCH_2026-10-12.md).

## Cierre del pulido

- Colores y fondos dependen del tema; ambos roles comparten controles.
- Filtros usa columnas estables para valores y flechas; Listas y sus acciones
  conservan agrupación y medidas compartidas, sin instrucciones auxiliares.
- Listo/Organizar/Limpiar usan ancho natural; el título se centra con insets
  simétricos independientes. Las mediciones capturan el valor antes de liberar
  el evento nativo. Regresión del error `layout of null` cubierta.
- Nueva lista/Renombrar comparten editor temático, sin etiqueta duplicada y
  con altura estabilizada al abrir el teclado.
- Desvanecido pasivo en navegación y acciones de ambos roles, con espacio
  para mostrar completa la última fila. Fijar usa chincheta diferenciada.
- Evidencia y límites: [controles](CONTROLS_AUDIT_2026-10-18.md),
  [iconos](ICON_AUDIT_2026-10-18.md) y [sistema de diseño](DESIGN_SYSTEM.md).
- Rollback combinado: `design/experiments/final-filter-lists-polish-2026-10-18.patch`.
  Solo aplicar si se solicita volver y `git apply --reverse --check` pasa.
  Los demás parches son cortes históricos, no una secuencia para aplicar.

## Continuación

Completar la autenticación para subir esta rama sin force-push. Después,
seguir el checklist vigente; no reabrir el pulido aceptado sin un hallazgo.
No repetir migraciones ni login de Supabase. Diagnóstico USB, auditorías amplias,
EAS y publicación siguen fuera del alcance de este cierre.

## Historial anterior

> **Corte histórico — 2026-10-12:** auditoría de diseño aplicada a tarjetas,
> iconos, pills, listas, formularios, tipografía, feedback y copy. Contrato:
> [DESIGN_SYSTEM](DESIGN_SYSTEM.md). Evidencia y checklist físico:
> [DESIGN_AUDIT_2026-10-10](DESIGN_AUDIT_2026-10-10.md).
> Ajuste de distribución con referencia Uber: precio a la derecha, tarjetas
> compactas, paneles sin sombra y margen inferior medido. Ver
> [UBER_LAYOUT_REFINEMENT](UBER_LAYOUT_REFINEMENT_2026-10-10.md).
> Tarjetas compactas concluidas (2026-10-12): nombre de una línea en lista
> y grid, columna fija para el sello, precio y metadata sin saltos por texto.
> Estrella única y «colonia · distancia» conservadas. Fuentes Uber Base/Material,
> ejemplos y medidas en [columnas estables](CARD_COLUMNS_AUDIT_2026-10-12.md).
> Búsqueda: swipe devuelve la navegación y conserva término/pines; una
> sola salida, reapertura y callbacks de cierre protegidos. Ver
> [SEARCH_SWIPE_FIX](SEARCH_SWIPE_FIX_2026-10-10.md). Cierre nativo reportado
> en iPhone aún sin confirmar. El usuario hará QA física; diagnóstico de
> dispositivo y auditoría amplia/EAS detenidos por su petición.
> TypeScript y lint limpios; **177/177 tests**. Exportaciones nativas del
> corte previo completas; este ajuste se verificó localmente sin EAS.
> El backend ya fue promovido tras staging: no repetir migraciones ni pedir login.
> Pendientes vigentes: [checklist/roadmap](PENDING_LAUNCH_2026-10-12.md).
> Auditoría npm actualizada: 32 paquetes afectados (24 altos, 8 moderados,
> 0 críticos). Heads-up: [continuidad](HEADS_UP_2026-10-12.md).
> Los cortes anteriores siguientes son históricos; sus pendientes no sustituyen
> este estado. Checkpoint en rebuild/patio-final; no implica envío a tiendas.

> **Producción actualizada (2026-10-09):** siete migraciones aplicadas y registradas; cinco funciones ACTIVE con JWT. Datos existentes conservados; correos protegidos. Evidencia: [PRODUCTION_PROMOTION_2026-10-09.md](PRODUCTION_PROMOTION_2026-10-09.md). Lanzamiento aún pendiente de QA móvil y requisitos de distribución.

> **Staging preparado (2026-10-09):** patio-staging creado; siete migraciones
> y cinco funciones instaladas. **15 pruebas reales Auth/RLS/Storage/Edge**
> aprobadas; posteriormente promovidas a producción con autorización explícita. Ver
> [STAGING_REHEARSAL_2026-10-09.md](STAGING_REHEARSAL_2026-10-09.md).


> **Último corte:** CLI de Patio operativo. Cards/pills compactadas según
> captura; sin horizontal y sin truncación en los flujos corregidos. 149 tests
> y 12 checks sobre DDL real aprobados. Backup público/código privado disponible.
> Aplicación remota de siete migraciones rechazada por revisión automática;
> pendiente elección explícita de staging o producción autorizada.


> **Backend real auditado (2026-10-09):** 20 tablas inventariadas, diferencias
> de propiedad RLS y columnas confirmadas. Migración de compatibilidad preparada
> y 10 comprobaciones sobre DDL real aprobadas. Producción sigue intacta.
> Pendientes inmediatos: renovar CLI con cuenta Patio, respaldar y determinar
> dueño del único negocio existente. Ver LAUNCH_CLOSEOUT_2026-10-09.md.


> **Nombre Supabase (2026-10-09):** proyecto renombrado y verificado como
> `patio`; misma referencia `gjfjsjlrgycrgmcbjrus`. Sesión de Patio activa
> y un único miembro Owner verificados en Project access.


> **Actualización de titularidad (2026-10-09):** cuenta personal retirada
> con confirmación y éxito visible; `quehayhoy.patio@gmail.com` queda como
> único Owner de Parco Apps. Los registros anteriores de dos propietarios
> son históricos. Continuar administración con sesión de la cuenta de Patio.


> **Supabase (2026-10-09):** `quehayhoy.patio@gmail.com` verificado como
> Owner activo de Parco Apps; el Gmail personal de Parco conserva Owner.
> Mismo proyecto `gjfjsjlrgycrgmcbjrus`, sin migración de datos.


> **Soporte confirmado por el usuario (2026-10-09):** conservar
> `quehayhoy.patio@gmail.com` para soporte público; no usar el correo personal
> de contacto. Esta aclaración sustituye la corrección provisional a «contacto».


> **Corte histórico — 2026-10-09:** lanzamiento solicitado para iPhone y Android.
> Homologación de bibliotecas implementada; 149 pruebas y 19 comprobaciones SQL
> aisladas aprobadas; exportaciones de ambas plataformas completas. Backend real,
> seguridad restante, configuración Android, QA visual y tiendas siguen abiertos.
> Checklist y contrato: [LAUNCH_CLOSEOUT_2026-10-09.md](LAUNCH_CLOSEOUT_2026-10-09.md).
> Los cortes anteriores se conservan como historial, no como estado de lanzamiento.


## Corte histórico — auditoría 2026-10-01

Trabajo parcial: cards y mover implementados; etapa 1 pendiente de inventario,
contrato, degradado de scroll y QA en iPhone físico. Etapas 2 y 3 sin cierre.
TypeScript, lint y 133 tests aprobados hoy. Release estricto falla por Maps y
Firebase Android; Supabase real y bloqueos de lanzamiento siguen sin certificar.
Siguiente: cerrar pendientes de etapa 1 y después continuar etapa 2.
Evidencia y límites: [PENDING_AUDIT_2026-10-01.md](PENDING_AUDIT_2026-10-01.md).
Los cortes históricos siguientes no sustituyen este estado.


## 2026-09-27 — Etapa 1 (cards + mover) implementada, sin validar en device

- `PatioCardInfo` (`components/patio-card-info.tsx` + `lib/patio-card-info.ts`)
  es ahora la tarjeta compartida de lugar en `explorar.tsx` y `favoritos.tsx`:
  nombre, área, precio, abierto/menú, rating público, distancia y (solo
  Guardados) calificación propia — mismo contrato en los dos flujos.
- Flujo "Mover" entre listas rehecho: cuando el origen es ambiguo (vista
  "Todos") ahora se elige explícitamente qué listas de origen antes de elegir
  destino (`lib/library-selection.ts` centraliza esa validación; la usan
  `favoritos.tsx`, `foodie-filter-bar.tsx` y `save-to-list-sheet.tsx`).
- Verify de este corte: `tsc`, `lint` y los 133 tests (incluidas 3 suites
  nuevas que cargan el TS real, no reimplementan la lógica) pasan limpio.
  **No se validó en dispositivo** — sigue pendiente que Alejandro lo pruebe
  en su iPhone (gestos del sheet de Explorar, VoiceOver del header colapsado,
  el picker de dos pasos origen→destino).
- Excepción documentada en `CLAUDE.md`: `paddingVertical` de las filas de
  lugar subió de 6 a 12 porque `PatioCardInfo` empaqueta hasta 5 líneas por
  fila; no generalizar ese valor a listas de 1-2 líneas.
- Quedaron dos archivos sin conectar de la Etapa 1 punto 5 (degradado de
  scroll): `lib/use-scroll-edges.ts` y `components/scroll-edge-fade.tsx`.
  Nunca se comitearon así que no se pudieron borrar de forma segura en esta
  sesión (acción irreversible bloqueada) — decidir si se terminan de integrar
  o se borran a mano.
- Plan y continuidad: [UI_CONSISTENCY_PLAN_2026-09-19.md](UI_CONSISTENCY_PLAN_2026-09-19.md).

## 2026-09-19 — Consistencia panorámica en tres etapas

- Alejandro pide revisar toda la app, incluido Perfil Fondero, y ejecutar en
  **tres etapas** para conservar contexto: (1) reglas comunes/cards/Guardados,
  (2) paneles/listas/Fondero, (3) consistencia global y cierre visual.
- La ficha pública de negocio se conserva; se comprueban posibles regresiones
  por componentes compartidos. Precio, disponibilidad, distancia y
  calificaciones deben tener presentación consistente en cards de lugares.
- Plan y continuidad: [UI_CONSISTENCY_PLAN_2026-09-19.md](UI_CONSISTENCY_PLAN_2026-09-19.md).
- Este corte (09-19) contenía solo revisión inicial de código/documentación y
  planificación. La implementación real de la etapa 1 llegó después — ver la
  entrada 2026-09-27 arriba.

## 2026-09-16 — Edición estable, teclado y actividad reciente

- Guardados mantiene buscador/filtros montados y visibles durante edición;
  contador/Todos/Cancelar usan la misma fila y los checks sustituyen la
  miniatura sin desplazar el texto. Se retira el colapso del buscador al scroll.
- SelectionActions comparte barra inferior compacta. En las listas del mapa
  y Guardados: fijar, compartir, renombrar una, mover contenido y eliminar
  varias. Mover pide destino y confirmación; favoritos y otras listas se
  conservan. En Guardados, mover opera desde las listas usadas como filtro.
- FilterSheet mantiene su altura al seleccionar; el editor queda fuera del
  scroll. useSheetKeyboard posiciona el panel sobre el teclado por screenY,
  evitando contar dos veces el resize de Android. SaveToListSheet usa el mismo
  cálculo y permite añadir o mover; errores/busy impiden escrituras duplicadas.
- «Con menú de hoy» y «Abiertos ahora» son filas de selección discretas,
  desactivadas de origen, sin switches con gran peso visual.
- Recientes guarda hasta 40 lugares consultados, abiertos desde búsqueda o
  marcados Ya fui desde esta iteración. No inventa visitas ni fechas antiguas.
  Historial local por cuenta, borrable; vuelve al detalle tras cerrar el modal.
- Guardados/Mapa comparten la entrada Recientes; en anchuras pequeñas queda
  su icono de reloj con etiqueta accesible para que la fila siga compacta.
- Sin pruebas, lint, typecheck, build ni comprobación visual, por instrucción
  explícita de Alejandro. Cambios de esta tanda sin commit/push.

## 2026-09-14 — Cierre de consistencia en Guardados y paneles

Esta entrada sustituye las decisiones visuales previas de esta fecha.

- Filtros/Listas son cápsulas compactas de contenido, con iconos de 20 y conteo
  inline; no se estiran. Guardados concentra selección, vista y orden en un
  solo ···. Márgenes de 16 y separación del buscador iguales en ambas pantallas.
- Paneles ajustados a altura medida del contenido, con scroll cuando rebasa
  el máximo. Cabecera sin títulos raíz ni ×; + a la izquierda y ··· a la
  derecha. Crear y seleccionar tienen Cancelar contextual.
- Gestión general y acciones individuales de listas usan el mismo menú
  anclado, sin alternar menús nativos distintos. Filas de 52, carpeta de 20, nombre y
  recuento de 13 alineados; check de filtro activo. Círculos de 22 sólo en selección
  explícita para borrado. Pulsación larga también inicia selección.
- Guardados: filas continuas, cuadrícula radio 14 más compacta, tipografía e
  iconos homogéneos; contador sin otra fila de acciones. Índice sólo en A–Z
  con al menos 20 resultados y 4 letras, fuera de búsqueda y selección.
- Guardar en listas comparte geometría, + y altura según contenido.
- Colecciones se refrescan al volver a Guardados para reflejar eliminaciones
  hechas desde Explorar. Sin cambios de servidor ni publicación.
- Sin pruebas, lint, typecheck, build ni comprobación visual, por instrucción
  explícita de Alejandro. No afirmar validación de esta iteración.
- Último túnel iniciado en la conversación: puerto 8085; no se reinició ni
  se comprobó durante este ajuste visual.

## 2026-09-14 — Eliminar varias listas

Tus listas ofrece Seleccionar, selección individual/todas y papelera con
conteo. La selección de borrado es independiente de los filtros. Se pide
confirmación antes de borrar y se conservan los lugares en Guardados.
Si falla alguna eliminación, las listas fallidas siguen seleccionadas;
las eliminadas se retiran del estado y de los filtros activos.
Sin pruebas ni revisión visual por petición explícita de Alejandro.

## 2026-09-14 — Acciones iconográficas y fila de controles alineada

- Retirados títulos visibles Filtros/Tus listas de las hojas raíz; se conservan
  Tipo de lugar/Pago al entrar al detalle y etiquetas accesibles.
- Nueva lista vive como + en la cabecera. El campo sólo aparece al activarlo;
  se conservan crear, conteos y selección independiente.
- Cápsulas de 32 pt visibles, toque efectivo de 44 pt. Filtros y Tus listas
  reparten el ancho disponible hasta el mismo borde del buscador; Guardados
  reserva la última celda a Vista/Orden, con 8 pt entre controles.
- Buscador activo e inactivo comparten separación vertical (offset 68).
- Hueco interpretado como espacio lateral bajo el buscador; se preguntó
  para distinguirlo de la separación vertical, sin respuesta al implementar.


## 2026-09-14 — Filtros compactos y copy declarativo

Corrección de Alejandro: la lista completa de criterios resultaba demasiado
larga y el encabezado Guardados repetía el contexto de navegación.

- Filtros abre un resumen de cuatro filas: Menú de hoy, Abiertos ahora,
  Tipo de lugar y Pago. Categoría y pago muestran su selección y abren una
  subvista dentro de la misma hoja; volver conserva el estado. Limpiar dentro
  del grupo sólo cambia ese grupo; limpiar el resumen conserva las listas.
- Altura adaptada al contenido y tamaño de texto; el resumen cabe sin scroll
  con tamaño normal. Cambiar de grupo no reinicia la entrada del modal.
- Quitados subtítulos, cabeceras de sección y ayudas redundantes. Tus listas
  ofrece Nueva lista al principio, seguido por la selección y sus conteos.
- Retirado el encabezado Guardados. Conteo y Seleccionar quedan en una fila
  compacta de 44 pt; buscador, filtros y etiqueta de navegación permanecen.
- TypeScript, lint y **118/118 pruebas** aprobadas. Release check conserva
  29 correctas y los dos pendientes Android externos conocidos.
- El túnel de desarrollo en 8084 sigue activo y verificado por /status.
  La comprobación visual de esta iteración sigue pendiente: el simulador
  retuvo una conexión anterior y se quedó en splash durante la recarga.


## 2026-09-14 — Navegación, búsqueda y selectores coherentes

- Navegación con etiquetas visibles, icono sólido al seleccionar, celdas de 52 pt y roles de pestaña. Conserva rutas y reselección estable.
- `SearchField` comparte búsqueda, borrado, geometría y tema entre Mapa y Guardados. Se conservan Filtros y Tus listas directos, en la misma posición.
- Filtros usa grupos de filas con checks: disponibilidad, tipo de lugar y formas de pago. Categorías seleccionadas siguen visibles aunque no existan en la vista actual. Limpiar atributos y limpiar listas permanecen separados.
- Tus listas muestra conteos y selección por fila. Crear una lista vacía no la activa ni oculta los lugares. Nombres admiten espacios hasta 60 caracteres; no se pueden recuperar espacios eliminados por versiones anteriores.
- Guardados incorpora título/conteo/Seleccionar dentro del contenido, tarjetas compactas, estados propios explícitos y cuadrícula sin icono gigante vacío. Añadir a listas comparte la gramática de selección y anuncia selección parcial.
- Menú de hoy ahora depende de una publicación no vacía del día CDMX. Mapa carga menús por lote y Guardados usa el mismo criterio; carta permanente no cuenta como publicación de hoy. La búsqueda respeta también el filtro heredado de categorías guardadas.
- Verificación: TypeScript, lint y **117/117 pruebas** aprobadas; export JavaScript iOS aprobado. Release check: 29 correctas, 0 errores, dos configuraciones Android externas pendientes ya conocidas.
- Revisión visual en simulador iPhone 17 Pro completada para Mapa, filtros (selección y limpieza), navegación, tarjetas Guardados y Tus listas. Metro local en 8083 resolvió el túnel antiguo inactivo. No equivale a aprobación en iPhone físico ni a QA exhaustivo de Android/VoiceOver. Sin commit ni publicación.


## ESTADO VIGENTE Y APRENDIZAJES — leer antes de tocar esta barra

Estado actual: Mapa y Guardados comparten **Filtros** y **Tus listas** como
accesos directos. Guardados añade un único botón iconográfico de Vista/Orden.
Tiene búsqueda local, orden A–Z con índice discreto, controles colapsables y
reselección estable del tab. Validación final: **113/113 pruebas**, TypeScript,
lint y release check local (29 correctas, dos credenciales Android externas).
Falta aprobación visual de Alejandro en iPhone físico.

Lo aprendido, incluida la dirección que salió mal:

- Compartir componente o estado no basta: las acciones comunes deben conservar
  posición, nombre, icono, sheet y resultado entre Mapa y Guardados.
- La barra organiza el acceso a lugares. Mostrar como menú intermedio añadió un
  toque y ocultó Filtros/Listas, por eso se retiró.
- Menú hoy y Abiertos pertenecen a Filtros. Como botones permanentes competían
  con búsqueda y listas. Menú primero mezclaba disponibilidad con orden y salió.
- Vista/Orden sólo existe en Guardados. La palabra Organizar y el doble icono de
  Apple Music cargaron la fila; quedó un solo icono de vista activa.
- La cápsula puede medir 36 pt si el blanco táctil sigue siendo 44 pt.
- Los indicadores activos no deben cambiar el ancho. Limpiar Filtros y limpiar
  Tus listas son operaciones independientes.
- Búsqueda e índice A–Z se complementan: al escribir se oculta el índice. Las
  letras de sección son referencias tenues, no titulares.
- `router.replace` a la ruta activa podía remontar Guardados. El tab seleccionado
  ya no navega otra vez.
- Pruebas verdes acreditan comportamiento, no composición visual. No declarar
  una variante aprobada sin verla en iPhone físico con datos reales.

## 2026-09-13 — Reseleccionar Guardados ya no remonta la pantalla

`BottomTabBar` navegaba incondicionalmente con `router.replace`, incluso si el
tab ya estaba activo. En Guardados esto podía remontar la ruta y producir un
reinicio extraño de scroll, búsqueda y controles. Ahora un segundo toque sobre
el tab activo sólo cierra teclado/revela la barra y no navega. Los tabs distintos
conservan `router.replace`. Se añadió una regresión específica.

## 2026-09-13 — Cápsulas visuales de 36 pt, toque de 44 pt

Filtros, Tus listas y Vista/Orden bajaron de 44 a 36 pt de alto visible para
reducir peso. Permanecen centrados en una fila de 44 pt y usan `hitSlop` de
4 pt por lado: el blanco táctil sigue siendo 44 × 44 pt. El botón iconográfico
de Vista/Orden mide 36 × 36 pt visuales con el mismo blanco efectivo. Los chips
de Filtros miden 32 pt y ahora suman 6 pt arriba/abajo para alcanzar 44 pt.

## 2026-09-13 — Controles de Guardados colapsan con el scroll

El bloque búsqueda + Filtros/Tus listas/Vista se oculta en 200 ms al bajar por
Guardados y reaparece al subir o volver al inicio. Permanece visible mientras
hay una búsqueda escrita o el campo tiene foco. Se colapsa también su altura,
por lo que el contenido recupera el espacio y no queda un hueco vacío.

La geometría inicial se igualó con Mapa: ambos buscadores empiezan en safe area
+ 10 pt, miden 50 pt y dejan 8 pt antes de la barra, cuyo inicio queda en safe
area + 68 pt. Ambos usan 16 pt laterales. Mapa conserva los controles porque
su superficie principal no tiene un scroll vertical equivalente.

## 2026-09-13 — Búsqueda en Guardados y filtros más ligeros

Guardados incorpora un buscador persistente sobre la barra, simétrico al mapa
en lenguaje pero acotado a la biblioteca personal. Busca por lugar, zona,
categoría, sección y platillo, ignorando acentos. Mientras hay consulta se
oculta el índice A–Z. Las letras de sección bajaron a 11 pt, tono secundario y
menos espacio vertical; el índice lateral se conserva para listas largas.

El sheet de Filtros se redujo a 48%/440 pt, con backdrop más tenue, secciones
compactas y chips de 32 pt. La selección usa acento suave y contorno en vez de
relleno negro. Mantiene blancos táctiles efectivos y selección múltiple.

## 2026-09-13 — Vista/Orden queda con un solo icono

Se retiró `···` del control de Vista/Orden: la pareja lista/cuadrícula + puntos
se sentía como dos acciones junto a Filtros y Tus listas. Queda un botón de
44 × 44 pt con un único icono dinámico (lista o cuadrícula), que abre el mismo
menú de Vista/Orden. Los puntos pequeños sobre Filtros/Tus listas sólo indican
estado activo y no tienen interacción propia.

## 2026-09-13 — Contrato elegido: Filtros + Tus listas directos

Alejandro eligió el plan 1 después de revisar la evolución completa de la
barra. Se eliminó **Mostrar** y su menú intermedio. Mapa y Guardados presentan
siempre los mismos dos controles declarativos: **Filtros** (`options-outline`)
y **Tus listas** (`bookmark-outline`), ambos con icono a la izquierda y sheet
directo. Cada control conserva un blanco táctil de 44 pt; hay 8 pt entre ellos,
16 pt laterales y un punto discreto sobre el icono cuando está activo.

Los estados y limpiezas quedaron separados: Filtros modifica disponibilidad,
categoría, pagos y el filtro heredado del mapa; Tus listas modifica únicamente
colecciones. Guardados conserva aparte el control compacto de Vista/Orden,
sin texto: un único icono de lista/cuadrícula. **Menú primero** permanece
eliminado. Las palomitas de selección siguen al borde izquierdo, como en la
captura de Apple Music entregada por Alejandro.

`npm run check`: TypeScript, lint y **113/113 pruebas** aprobadas; release check
29 correcto, 0 errores, dos pendientes externos Android. Metro seguía en 8082.
Falta visto bueno visual en iPhone físico. Sin commit, push ni publicación.

## 2026-09-13 — Menú compartido corregido; pendiente visto bueno en iPhone

Refinamiento posterior: se eliminó el resumen contextual de la barra. El
control de Vista/Orden ya no muestra la palabra Organizar: presenta el icono
de la vista activa (lista/cuadrícula) junto a `···`, siguiendo la referencia
de Apple Music. También se eliminó por completo **Menú primero** como orden;
un valor histórico guardado cae al default **Más reciente**. La interfaz queda
declarativa: Mostrar define el contenido y el control compacto su presentación.

Se corrigió la variante rechazada de Filtrar/Opciones. Mapa y Guardados ahora
comparten exactamente el botón **Mostrar** y su menú: **Filtros** y **Tus
listas**. Guardados añade un botón separado **Organizar**, reservado para
**Vista** y **Orden**, porque esas acciones cambian la presentación y no el
conjunto de lugares mostrado.

Los iconos de los menús se movieron al borde izquierdo, junto a la marca de
selección, siguiendo Menus de Apple. La barra usa 8 pt entre controles y 16 pt
laterales. En el mapa se corrigió el estado inactivo que dejaba cero espacio:
ahora hay 8 pt reales entre el buscador y la barra; en búsqueda activa conserva
12 pt. La misma entrada Mostrar mantiene los filtros compartidos entre pantallas.

`npm run check`: TypeScript, lint y **112/112 pruebas** aprobadas; release check
29 correcto, 0 errores y los dos pendientes externos Android ya documentados.
Falta visto bueno visual en iPhone físico. No se hizo commit, push ni publicación.

## 2026-09-13 — EMPIEZA AQUÍ: menú compartido pendiente de corregir

> Corte anterior, resuelto en la implementación descrita arriba.

Alejandro corrigió:
«ahora es solo un boton pero rompiste la idea de que fuera el mismo menu
tanto en pantalla mapa como pantalla guardados».

El error: se comparte `FoodieFilterBar`, pero Mapa abre Filtros directamente
con **Filtrar**, mientras Guardados abre un menú con **Opciones**. Compartir
el componente y el estado no cumple la petición de compartir el menú.

Checklist para retomar, antes del backlog de lanzamiento:

- [ ] Unificar la entrada y la experiencia del menú en Mapa y Guardados:
  misma presentación, agrupación y comportamiento de las acciones comunes.
- [ ] Mantener un solo control superior; no volver a separar Menú hoy y
  Abiertos en botones que compitan. Disponibilidad pertenece a Filtros.
- [ ] Resolver las opciones contextuales de vista/orden sin inventar acciones
  que el mapa no soporta. El detalle de esta solución sigue pendiente.
- [ ] Conservar el estado compartido de filtros al cambiar de pantalla y
  verificar selección, resumen, limpieza y regreso entre paneles.
- [ ] Auditar ambas pantallas juntas: agrupación, jerarquía, simetría y feedback;
  comprobar que buscador, barra y contenido no se solapen.
- [ ] Validar en iPhone físico. No usar simulador. Las pruebas técnicas verdes
  no acreditan aprobación visual ni resuelven esta corrección.

El índice A–Z es una exploración implementada, no una solución aprobada al
problema del menú. Sus umbrales (12 lugares y tres iniciales) fueron una
decisión de implementación. Esta iteración cubre Mapa y Guardados, no Menús.

Código a revisar: `components/foodie-filter-bar.tsx` (rama `isLibrary`),
`app/explorar.tsx`, `app/favoritos.tsx`, `components/action-sheet.tsx` y
`lib/foodie-filters-context.tsx`. Conservar los cambios locales y las pruebas;
no reiniciar el trabajo ni revertir otros frentes.

Última validación de la implementación anterior: `npm run check` pasó con
111 pruebas, TypeScript y lint; bundle iOS HTTP 200. Pendientes externos Android:
`GOOGLE_MAPS_ANDROID_API_KEY` y `GOOGLE_SERVICES_JSON`. Sin verificación visual
en el teléfono. Última conexión LAN conocida: `http://192.168.100.141:8082`,
Expo dev client; comprobar IP y Metro al retomar. No tocar 8081 (otro proyecto).

Este cierre actualiza documentación por límite de créditos; **no corrige aún
el código del menú**, no hace commit, push ni publicación. El corte siguiente
describe lo implementado y queda subordinado a esta corrección.

## 2026-09-13 — Mapa y Guardados: una entrada de organización e índice A–Z

Se replanteó la barra tras el feedback de Alejandro: los accesos permanentes
Menú hoy/Abiertos seguían compitiendo. Mapa ahora usa **Filtrar** y Guardados
**Opciones**; disponibilidad vive dentro de Filtros. Se retiró también un
filtro histórico que podía cubrir el buscador. Guardados mantiene Opciones
fuera del scroll y ofrece índice por iniciales en Lista + orden A–Z cuando
hay al menos 12 lugares y tres iniciales. El índice desplaza sin filtrar.

Agrupación de menú, cierre de modales, accesibilidad y preferencias revisadas.
`npm run check` pasó con **111 pruebas**, TypeScript y lint; permanecen los
dos pendientes externos Android. No se abrió simulador ni se operó el iPhone.
Falta confirmación visual en el teléfono. Alcance y fundamentos Apple en
[la auditoría de controles](LIBRARY_CONTROLS_AUDIT_2026-09-13.md).

## 2026-09-12 — Cierre de la continuación de auditoría

Se retomó el trabajo interrumpido por límite de uso. Correcciones adicionales:

- El guardado del título ahora modifica sólo el nombre. Un blur tardío ya no
  sobrescribe platillos recién guardados ni borra la confirmación de publicación.
  Se actualizaron dos pruebas que todavía usaban la fecha como identidad y se
  comprobó la independencia de varios borradores del mismo día.
- Abrir nuevamente el mismo magic link comparte el canje completado sólo si
  Supabase sigue autenticado en esa misma cuenta. No restaura sesiones cerradas
  ni reutiliza una identidad después de cambiar de cuenta.
- Login/logout/eliminación esperan los guardados pendientes antes de modificar
  Auth y mantienen exclusión hasta terminar el cambio local. Si falla la
  restauración, las escrituras personales permanecen suspendidas entre intentos;
  una activación correcta permite continuar. Se probaron guardados que cruzaban
  el canje y recuperación tras fallo de disco. No constituye una transacción
  persistente entre Auth y AsyncStorage ante terminación del proceso.
- Overrides acotados de `uuid@11.1.1` para xcode y ngrok, manteniendo Expo SDK 54
  y el parche de Maps. Pruebas de consumidores reales incluidas en `npm test`.
  Auditoría actual: **16 paquetes afectados, 8 altos y 8 moderados**;
  [reporte](DEPENDENCY_AUDIT_2026-09-12.json). El control de seguridad continúa
  bloqueante por image-size; decode-uri-component también sigue pendiente.

**Validación final:** `npm run check` verde (TypeScript, lint y **105/105
pruebas**, 29 verificaciones de configuración con dos pendientes externos).
Bundles JavaScript actuales iOS/Android exportados correctamente en
`/private/tmp/patio-release-export-2026-09-12`.

Smoke público Maestro **1/1 PASS**, usando el binario Release del 10 de septiembre,
en un simulador nuevo aislado; no acredita los cambios de código posteriores a
ese binario. Se corrigió el manejo del diálogo iOS para abrir la URL. Evidencia:
`/private/tmp/patio-release-smoke-2026-09-11/run.9z3ZBe/summary.tsv` y su reporte
JUnit. Ver alcance y reproducción en [Maestro](../maestro/README.md).

**Sigue sin estar lista para publicar.** Permanecen los pendientes de backend
real, Maps/Firebase/firma Android, infraestructura neutral, privacidad/moderación
y QA completo en dispositivos descritos en la auditoría. No hubo despliegue,
envío a tiendas ni borrado de proyectos. Los cambios quedan locales en el worktree.

## 2026-09-11 — Auditoría y preparación de lanzamiento iOS/Android

Solicitud de Alejandro: continuar la auditoría integral y corregir errores
para preparar el lanzamiento. Trabajo realizado localmente, sin despliegue,
envío a tiendas ni modificaciones de datos de producción.

Correcciones principales: enlaces de acceso y sesiones; archivos locales por
cuenta y preservación de guardados de invitado; publicación sin falsos éxitos;
fecha comercial CDMX; estados de carga, error y reintento; guardados
concurrentes; publicación transaccional de colecciones; eliminación de
cuenta; reportes y bloqueos; permisos e icono nativos; configuración EAS y
controles reproducibles de QA. Se conserva la identidad visual de Patio.

Se añadieron pruebas de regresión y CI. El ensayo PostgreSQL/PGlite aislado
pasó 14 comprobaciones reales con fixture mínimo. La compilación iOS Release
para simulador pasó sin firma. La auditoría de npm bajó de 41 paquetes
afectados a 31 (8 altos, 23 moderados); el control de seguridad sigue siendo
bloqueante. Ver resultados finales de app y navegación en el informe.

**No marcar como lista para publicación.** Faltan validar y desplegar el
backend real, configurar Maps/Firebase y firma, resolver dependencias,
definir responsable/correo/dominio públicos, completar moderación y ensayar
los casos de aceptación en iPhone/Android. Continúa vigente el P0 de
propiedad neutral de infraestructura de STATE/TASKS; no se autorizó ni
ejecutó el borrado de proyectos.

Fuentes de este corte: [auditoría general](APP_AUDIT_2026-09-10.md),
[backend](APP_BACKEND_AUDIT_2026-09-10.md),
[tiendas](STORE_RELEASE_READINESS.md),
[ensayo SQL](../scripts/db-tests/README.md) y [Maestro](../maestro/README.md).

## 2026-08-30 (cont.) — Orden y metadata real en Guardados, facepile en clúster cuadrado, "Publicar igual" desde Menús

Segunda mitad de la sesión, misma fecha. Sin prueba en dispositivo real
otra vez (conexión del iPhone seguía sin resolverse) — todo verificado con
`npx tsc --noEmit` (limpio en cada paso), pendiente de confirmación de
Alejandro en su iPhone.

### Guardados (`app/favoritos.tsx`) — orden real + metadata que ya existía y nunca se leía

Alejandro usa Guardados como un catálogo real (~40 lugares), no una lista
corta — necesitaba ordenar, no solo filtrar. Auditoría reveló dos cosas:

- **Bug real en el orden:** `lib/favorites.ts::toggleFavoritePatio` agregaba
  el nuevo id al FINAL del arreglo — lo más viejo aparecía primero, lo
  recién guardado hasta abajo. Corregido: ahora antepone (`[id, ...current]`).
- **Dato fantasma:** `app/guardar/[id].tsx` ya captura por lugar estatus
  ("Quiero ir"/"Ya fui"), nota y calificación personal 1-5 estrellas
  (`SavedPatioMeta` en `lib/collections.ts`), persistido en AsyncStorage y
  Supabase (`saved_patios.personal_rating`) — pero la lista nunca lo volvía
  a leer. Nuevo `getAllSavedPatioMeta()` (una sola lectura para todos) +
  `useFavoritePatiosController` expone `metaById`. La tarjeta ahora muestra
  la calificación propia (texto, acento) junto a la pública, y un punto de
  esquina para "Ya fui" (mismo tamaño/idioma que el punto verde de "menú
  hoy" — un primer intento con ícono y 16px se veía inconsistente entre sí,
  corregido a juego).
- **Botón de orden:** `FoodieFilterBar` ganó un prop opcional
  `trailingAction` — un 5º pill igual a Filtros/Listas, solo cuando se pasa
  (explorar.tsx nunca lo pasa, ahí la barra sigue siendo exactamente 4
  elementos). Primer intento lo puse como fila externa al componente y
  rompía el centrado documentado de esa barra — corregido moviéndolo
  adentro. Abre un `ActionSheet` con Menú primero (default) / Más reciente /
  Tu calificación / Alfabético, checkmark en la activa. Nombrado "Menú
  primero", no "Menú hoy", a propósito: el filtro de arriba ya se llama así
  y OCULTA lo que no aplica — esto reordena sin ocultar, mismo nombre para
  dos mecanismos hubiera sido la incoherencia real.

### Facepile de likes — de rectángulo a clúster cuadrado

Corrección sobre lo del rato anterior: apilar 3 círculos en fila horizontal
hacía un contenedor rectangular (~73×38) cuyo ancho variaba con la cantidad
de likes, descuadrando la columna de texto y el corazón fila a fila.
`components/like-avatar-stack.tsx` reescrito: el contenedor es SIEMPRE un
cuadrado de `size`×`size` (default 40, igual que `AvatarCircle` en filas de
reseña — mismo ancho de columna en toda la lista), los círculos se acomodan
en clúster por esquinas (1 llena el cuadrado completo y se ve idéntico a un
avatar normal; 2 en diagonal; 3 en triángulo), y el corazón vive fijo en la
esquina inferior derecha del CUADRADO, nunca de un círculo — no se mueve
sin importar cuántos dieron like.

### Menús (`app/historial.tsx`) — el foco de "pendiente hoy" se apagaba sin publicar, + "Publicar igual"

Bug real encontrado por Alejandro: `pendingToday` (el foco rojo sobre el
"+") checaba si el BORRADOR en memoria (`getMenuData()`) tenía platillos
con nombre — y `reuse()` (tocar un menú guardado) escribe ese menú al
borrador ANTES de llevarte al editor. Resultado: el foco se apagaba al
solo TOCAR un guardado, no al publicar de verdad — rompía la premisa de la
racha ("días reales de publicación, nunca sintéticos"). Corregido: ahora
compara contra el historial YA publicado (`menus.some(m => m.fecha ===
hoy)`), mismo formato de fecha que ya usa `lib/menu-history.ts` al guardar.

De paso, mismo hallazgo destapó una fricción real: republicar un menú
guardado siempre forzaba pasar por el editor completo, incluso cuando de
verdad era igual a antes — en tensión directa con la promesa de Patio de
publicar "en segundos". Se extrajo el núcleo real de publicar
(`publishMenuNow` en `lib/controllers/useFonderoMenuDraftController.ts`,
antes duplicado inline dentro del hook) para que tanto el editor como
Menús lo compartan. Nueva opción "Publicar igual" en el menú "···" de cada
guardado (junto a "Editar y usar", que se queda para cuando sí cambió
algo) — publica directo (mismo camino real: `saveMenuHoy`, aviso push,
historial local) sin pasar por el editor.

### Racha de publicación — se preguntó si debía dejar de estar siempre visible

Alejandro cuestionó si el pill de racha (🔥) en el header de Menús debería
ser siempre visible o condicional. Grounding real en *The Cold Start
Problem* (Andrew Chen), capítulo del "hard side": en un marketplace de dos
lados, el lado difícil de reclutar (Fondero) necesita una razón propia
para volver, independiente de si el otro lado (Foodie) ya es suficiente —
"come for the tool, stay for the network". Esconder la racha cuando "no
urge" debilitaría exactamente esa premisa (valor consistente, no
intermitente). Se decidió dejarla como está — siempre visible, ya neutra
en color desde la sesión pasada. Sin cambio de código, solo la decisión.

## 2026-08-30 — Facepile de likes (Actividad), gesto real en detalle de like, jerarquía de Menús

Sesión corta enfocada en pulir dos pantallas del lado Fondero a partir de
feedback directo de Alejandro viendo la app. No hubo prueba en dispositivo
real esta sesión (problemas de conexión del iPhone al dev server, ver nota
al final) — todo verificado solo con `tsc --noEmit`, pendiente de que
Alejandro lo confirme en su iPhone.

### Actividad (`app/resenas.tsx`) — facepile de quién dio like

Antes cada fila de "like" fusionado mostraba un solo avatar (el primer
autor) + un ícono de corazón suelto flotando debajo del texto, sin relación
visual con nada. Alejandro pidió el patrón tipo Instagram: círculos
apilados de quién dio like + el corazón como badge sobre el stack.

**`components/like-avatar-stack.tsx`** (nuevo): hasta 3 círculos
superpuestos con anillo del color de fondo de pantalla (efecto "recorte"),
`+N` si son más, corazón como badge circular sobrepuesto. Primera versión
tenía un bug real: el ancho del contenedor crecía con la cantidad de
avatares (1 vs 3), así que el corazón y el inicio del texto de la fila
caían en un x distinto en cada fila — se veía descuadrado fila a fila.
Corregido: el ancho es SIEMPRE el del caso de 3 slots (constante), y el
badge se posiciona relativo al último círculo real renderizado, no a la
esquina fija del contenedor — así 1 like o 3 quedan igual de alineados.

`ActivityItem` ganó `likeAuthors` (nombre + avatar de cada persona, no solo
el primero) para poder alimentar el stack completo; antes solo se guardaba
`avatarUrl` del primer autor.

### Detalle de like (`components/dish-like-detail-sheet.tsx`) — gesto real

El "grabber" (barrita gris arriba del sheet) era puramente decorativo — no
tenía ningún listener de arrastre, prometía un gesto que no cumplía
(violación de HIG: una afordancia visual sin comportamiento real). Se le
puso el mismo `PanResponder` ya probado en `save-to-list-sheet.tsx`:
arrastra y suelta pasado el umbral (70pt o velocidad>0.9) cierra desde
donde iba el dedo, si no regresa con resorte. También se sincronizó la
opacidad del velo de fondo con la posición del sheet (antes aparecía de
golpe al 100% mientras el sheet sí animaba con spring — inconsistente).

### Menús (`app/historial.tsx`) — jerarquía de la tarjeta

La tarjeta de cada menú tenía la jerarquía invertida: la fecha iba arriba
en acento naranja + mayúsculas + bold (tratamiento de "label de sección"),
y el nombre del menú —lo que de verdad identifica la tarjeta— iba abajo,
más chico y con menos peso. Además la fecha en mayúsculas/bold competía
visualmente con el label real de sección ("Esta semana") unas líneas
arriba, usando casi el mismo lenguaje tipográfico para dos niveles
distintos de jerarquía.

Corregido: nombre del menú primero (bold, 16pt, lidera), fecha después
(muda, sin acento, sin mayúsculas — es contexto, no acción). El naranja
queda libre para cuando sí haya una acción real que resaltar, siguiendo la
regla de paleta ya homologada del proyecto. De paso se ajustó
`paddingVertical` de la tarjeta (12→7) para cumplir la regla de densidad
de listas del propio CLAUDE.md, que nombra literalmente "historial" como
pantalla sujeta a ese máximo.

### Nota operativa — conexión del iPhone al dev server

Varios intentos fallidos de conectar el iPhone de Alejandro (por túnel
`exp.direct`, por LAN, y por USB vía `xcrun devicectl ... --payload-url`)
durante la sesión — el deep link nunca llegó a generar una petición real
al Metro server (confirmado revisando el log del bundler, cero peticiones
entrantes). La causa más probable es intermitencia de la conexión
USB/red del propio dispositivo (un intento de `devicectl launch` sí
devolvió un error real de conexión: "Connection reset by peer"), no algo
del lado del servidor — el túnel respondía 200 al probarlo con `curl`
directo desde la Mac. Sin resolver: la próxima sesión debería empezar
confirmando que el iPhone tiene WiFi con internet real antes de intentar
nada más.

## 2026-08-28/29 — Compromiso mutuo Fondero↔Foodie (Cold Start Theory), permiso de cámara en contexto (HIG), y bug real de reseñas destapado

Sesión muy larga, iterativa, con Alejandro probando en vivo en su iPhone
(build local vía `expo run:ios --device`, USB, sin EAS). El hilo conductor:
Alejandro pidió una función que ayudara al compromiso/red de ambos lados de
Patio, grounded en *The Cold Start Problem* (Andrew Chen) — de ahí salió
todo lo demás. Resumen de lo que quedó, no de cada vuelta intermedia (el
detalle de cada decisión vive en los comentarios del propio código).

### Bugs de UX encontrados y corregidos primero

- **`components/menu-composer.tsx`**: el menú "Subir/Bajar/Eliminar" de una
  sección era un bloque inline sin backdrop — nada escuchaba el toque
  afuera, se quedaba pegado en pantalla sin importar dónde tocaras. Se
  reemplazó por `ActionSheet` (el mismo componente homologado que ya usan
  Historial/Colección), que trae backdrop real y se auto-cierra al elegir
  una opción. Subir/Bajar ahora se ocultan solos cuando no aplican (primera/
  última sección) en vez de mostrarse atenuados.
- **Modal "Renombrar menú" (`app/historial.tsx`)**: en modo oscuro, la
  tarjeta usaba `c.surface` (4% blanco, casi transparente — pensado para
  cards SOBRE el fondo sólido de pantalla, no para flotar sobre un velo) →
  se veía el texto de la lista de atrás a través de la tarjeta. Se agregó
  `surface2` a `lib/fondero-palette.ts` (superficie opaca real para
  modales, mismos valores que ya usa el lado Foodie) y se aplicó ahí. De
  paso, el modal no tenía `KeyboardAvoidingView` — se agregó (mismo patrón
  que `menu-composer.tsx`), así el teclado ya no lo pega sin aire.
- **`components/menu-lists-sheet.tsx`**: el `Modal` usaba
  `animationType="slide"`, que anima TODO el árbol junto (velo + sheet)
  como un solo bloque — el velo (que solo cubre el área arriba del sheet)
  se veía deslizarse raro desde abajo en vez de aparecer fijo. Corregido al
  mismo mecanismo ya probado en `foodie-filter-bar.tsx`: `animationType=
  "none"` + `Animated.View` con `translateY`/spring solo en el sheet: el
  velo aparece fijo, solo el sheet se mueve.

### Racha de publicación (Fondero) — grounded en Cold Start Theory

`computeStreak()` en `lib/controllers/useMenuHistoryController.ts`: días
consecutivos reales de publicación (nunca sintéticos), contados hacia atrás
desde el último menú real — no revienta la racha solo por no haber
publicado hoy todavía; se rompe si hay más de un día de hueco. Píldora
(ícono `flame` + número) en el header de Menús junto a "Listas", solo si
`streak > 0`. Color cambiado de acento naranja a neutro tras feedback de
Alejandro: el naranja se reserva para acción prominente/alerta, no para un
dato/logro — y ahora es tocable, muestra una explicación simple (Alejandro
no entendía qué significaba el ícono).

### Permiso de cámara en contexto (HIG Privacy) + `NewMenuSheet`

Investigación real (WebSearch, developer.apple.com): la guía de Privacy de
Apple usa como ejemplo textual "elegir Cámara de un action sheet dispara el
permiso" — confirma que WhatsApp/Instagram/ChatGPT/Claude nunca abren la
cámara de golpe al tocar su botón de "+"; siempre muestran primero un menú
de opciones y solo activan la fuente elegida. Antes `foto-menu.tsx` pedía
permiso de cámara automáticamente al entrar, sin que la persona hubiera
elegido cámara todavía (rompía el momento de elección, se sentía "de
golpe").

**`components/new-menu-sheet.tsx` (nuevo)**: sheet con estructura de dos
grupos (opciones + Cancelar separado, como un action sheet real) con tres
caminos — Tomar foto / Elegir de Fotos / Escribir a mano. Reemplaza el
salto directo a cámara en los 4 puntos de entrada a "crear menú"
(`historial.tsx` ×2, `preview.tsx`, `patio-smart.tsx`). `foto-menu.tsx`
volvió a ser un visor de cámara simple y de un solo propósito (pide permiso
de inmediato al entrar, ya es seguro porque la elección ya se hizo un paso
antes) — se quitaron los botones "Fotos"/"Escribir" que quedaban dentro de
la cámara (redundantes y confusos ahí, señalado por Alejandro). "Elegir de
Fotos" pasa el parámetro `source=library` como objeto `{pathname, params}`,
no como string con `?` pegado — un query string a mano no se parseaba bien
contra rutas tipadas de Expo Router (bug real encontrado y corregido).

### Like por platillo (backend real) + Actividad fusionada

`lib/menu-store.ts::canonicalDishName()` resuelve un hueco real: cada
platillo nace con id nuevo por publicación, sin liga entre "el mole de hoy"
y "el de la semana pasada" — ahora se agrupan por nombre canónico para que
el like se acumule en vez de resetearse cada publicación (a propósito:
"esta milanesa lleva 12 likes" es una señal real, "le gustó el martes" no).

- Tabla real `dish_likes` (migración `20260828`, **aplicada** a Supabase).
- `lib/dish-likes.ts`: mismo patrón de degradación que `ratings.ts` — like
  siempre local/optimista (sin cuenta), sincroniza a Supabase solo si hay
  sesión real.
- Corazón por platillo en `app/patio/[id].tsx` (ficha pública).
- `app/resenas.tsx` (Actividad): likes se fusionan por platillo+día (sin
  contenido propio, como Instagram con likes — nunca con comentarios/
  reseñas, que sí llevan texto único y se quedan individuales con su
  Responder). Se quitó la tarjeta de estadísticas de arriba (vistas/
  calificación) a pedido de Alejandro — candidato a hooks de retención
  reales más adelante, no vanity metrics.
- Datos sintéticos deterministas (`lib/patio-stats.ts`, solo `__DEV__`) para
  ver el flujo sin esperar likes reales.
- Punto de "actividad sin ver" en el tab (icono corazón, antes
  `chatbubble-ellipses-outline`) — no hay push real todavía, es la señal
  más honesta posible sin backend de notificaciones.

**Detalle de like (pedido tras QA de Alejandro)**: tocar una fila de like
abría en nada. Ahora abre `components/dish-like-detail-sheet.tsx` con el
histórico COMPLETO del platillo (no solo el grupo del día tocado) y quién
dio like. Segunda vuelta: Alejandro preguntó "¿de qué menú fue este like?"
— como el like es cumulativo por nombre de platillo (no por día), se
resuelve el **nombre del menú** por fecha contra el historial real
(`useMenuHistoryController`), buscado fresco cada vez que se abre el sheet
— si renombras el menú después, el detalle ya muestra el nombre nuevo
solo, nunca una copia congelada. Auditado contra HIG (Lists and tables):
primera versión metía el nombre en una columna angosta de 130px estilo
"hora" (se truncaba, se leía como metadata) — corregido a nombre arriba +
menú completo debajo, mismo patrón que Mensajes (contacto + preview).

### Bug real encontrado de paso: `reviews.id` nunca existió en producción

Investigando el "like a reseña" del lado Foodie, se confirmó con una
consulta directa a la base real que `reviews.id` no existía — la migración
`20260804_make_reviews_immutable.sql` (que la agrega) llevaba desde agosto
sin aplicarse. Esto significa que **ninguna reseña real se había mostrado
nunca en ningún Patio real** — `getPublicPatioReviews()` fallaba en
silencio (`if (error) return []`) y siempre regresaba vacío. Ya corregido y
verificado (`HTTP 200` en `reviews?select=id`).

### Like a reseña (Foodie) — reciprocidad simétrica

Mismo principio que el like de platillo, aplicado al otro lado de la red:
si el Fondero ve reciprocidad al publicar, el Foodie también debe verla al
reseñar. Tabla real `review_likes` (migración `20260829`, **aplicada**).
`lib/review-likes.ts` (mismo patrón de degradación). El corazón de cada
reseña en `patio/[id].tsx` (antes 100% local/efímero, se olvidaba al salir
de la pantalla) ya persiste de verdad para reseñas reales — las
demo/sintéticas de esa pantalla (con hilos de comentarios falsos,
`ReviewThreadReply`) se dejaron intactas, fuera de alcance.

`app/notificaciones.tsx` (nuevo): espejo de Actividad del lado Foodie,
entrada desde Cuenta → "Notificaciones", punto de "sin ver" en el tab
Perfil. Se me pasó el fallback demo la primera vez (Alejandro lo notó al
preguntar cómo probarlo sin una segunda cuenta) — corregido igual que
Actividad, sintético y determinista solo en `__DEV__`.

Extraídos a compartidos: `components/avatar-circle.tsx` (antes duplicado) y
`formatLikeAuthors` en `lib/activity-feed.ts`.

### Infraestructura — migraciones aplicadas a Supabase real

Por primera vez esta sesión se logró autenticar el CLI de Supabase de este
entorno contra la cuenta correcta (dueña de `lafondita`/Patio) — por
defecto estaba logueado a la cuenta de T1FC/T1ops. Requirió que Alejandro
generara un **personal access token** desde
supabase.com/dashboard/account/tokens (`supabase login` interactivo no
funciona en este entorno, no es una terminal real/TTY) y lo pegara en el
chat. Con eso se aplicaron tres migraciones reales, una por una, aislando
con cuidado las que NO debían tocarse (sobre todo
`20260817_rollback_categorias_multitag.sql` — un archivo que nunca debía
correr junto con `20260816`, hubiera borrado la columna justo después de
crearla): `20260804` (fix de `reviews.id`), `20260828` (`dish_likes`),
`20260829` (`review_likes`). Técnica usada: mover temporalmente los
archivos de migración que NO se querían aplicar fuera de
`supabase/migrations/`, correr `supabase db push --dry-run` para confirmar
qué se aplicaría, aplicar, y restaurar los archivos movidos a su lugar
exacto (verificado con `git status` que quedaran sin cambios).

**Siguen pendientes, sin tocar**: `20260816_add_categorias_multitag.sql` y
su rollback — necesitan la revisión ya documentada en `docs/TASKS.md`
(¿`tipo_negocio` tiene un `CHECK` que la rompa?) antes de aplicarse.

### Git

6 commits creados esta sesión (`847ce31`…`23dc5f2`), working tree limpio.
**No se pudo hacer `git push`** — mismo bloqueo ya documentado antes: las
credenciales de Git de este entorno son de la cuenta `T1Alejandro`, sin
permiso de escritura sobre `patioquehayhoy/patio` (403). Alejandro debe
correr `git push origin rebuild/patio-final` él mismo.

`npx tsc --noEmit` y `npx expo lint` verdes después de cada cambio, en cada
commit.

## 2026-08-24 (cont. 4) — Decisión de fondo: Menús ES Guardados, se deroga la ley de no-mezcla

Alejandro llegó a una conclusión de fondo tras las correcciones anteriores:
**"la pantalla de Menús debe ser Guardados, punto"** — no una pantalla que
se le parezca, sino que comparta el mismo lenguaje visual y de interacción,
porque "organizar tus cosas" (lugares guardados o menús propios) es el
mismo problema de UI. Además pidió derogar la ley de `CLAUDE.md` que
prohibía mezclar los flujos de Fondero y Foodie — "nos está haciendo daño".

**`CLAUDE.md`:** la ley "no mezclar ni contaminar" se marcó derogada con
fecha. Queda la distinción de CONTENIDO/JTBD (un Fondero no ve lugares, un
Foodie no ve menús) pero ya no la distinción de construcción de pantalla —
cuando dos pantallas resuelven el mismo problema, deben compartir
tarjeta/filtro/selección/vacío.

**`historial.tsx` reescrita para calcar `favoritos.tsx` punto por punto:**
- Filas → tarjetas individuales (`t.surface`, `Radius.card`, gap entre
  tarjetas), no la lista continua con separadores hairline de antes.
- Estado vacío completo: ícono en caja + título + cuerpo + botón CTA
  naranja — antes solo tenía texto informativo sin acción.
- Estado "sin resultados de filtro" separado del vacío real (mismo patrón
  `filterEmptyCard` de Guardados) — antes ambos casos compartían el mismo
  mensaje.
- Header (crear + Listas) se OCULTA por completo cuando no hay ningún menú,
  igual que Guardados oculta su filtro — el CTA del vacío ya cubre "crear
  el primero".

**El "+" se movió DE NUEVO** — esta vez de la barra de navegación al header
propio de la pantalla, arriba a la izquierda, ícono plano sin fondo
(pedido explícito: "como Instagram", refiriéndose al ícono de cámara/crear
en la esquina superior izquierda del feed, no a un tab de navegación).
`bottom-tab-bar.tsx` volvió a ser el archivo original de 3 tabs planos, sin
ninguna lógica especial de Fondero — la tercera vuelta en el mismo día
sobre este mismo botón (naranja en nav → nav neutro → dentro de pantalla →
nav neutro con "+" → header propio de la pantalla). El pill de "Listas" se
volvió idéntico (34×34, glass, badge) al de `foodie-filter-bar.tsx`.

`CLAUDE.md`, `app/historial.tsx`, `components/bottom-tab-bar.tsx`.
`tsc`/`lint` verdes. Pendiente: QA de Alejandro; decidir si vale la pena
además unificar la capa de datos (`lib/menu-collections.ts` sigue siendo un
mirror separado de `lib/collections.ts`, no la misma tabla) — no se tocó
esta sesión por no haber sido pedido explícitamente.

## 2026-08-24 (cont. 3) — Corrección de Alejandro: el "+" sí va en la navegación, checkmark de selección roto, espacios en nombres de lista

Alejandro corrigió tres cosas de la entrada anterior tras probar:

**El botón de crear menú SÍ debe vivir en la barra de navegación** — como
"+" de Instagram/apps de Apple, no movido a `historial.tsx`. La pasada
anterior interpretó mal: el problema nunca fue QUE viviera en la navegación,
sino que fuera un botón grande y naranja (chrome de nav no debe llevar
acento). Se revirtió: `bottom-tab-bar.tsx` vuelve a tener el disparador,
ahora como ícono plano "+" (`Ionicons "add"`, mismo tamaño 49×40 que los
otros tabs, color neutro `c.mute`, sin tinte de "activo" porque es una
acción, no un destino), como primer ítem de la barra, a la izquierda de
"Menús". El badge de "te falta publicar hoy" se movió con él. `historial.tsx`
perdió el botón "Nuevo menú"; el botón "Listas" se quedó solo, alineado a la
derecha.

**Checkmark de selección no registraba el toque.** En `historial.tsx`, el
círculo de selección vivía FUERA del `TouchableOpacity` de la fila (como
hermano sin `onPress` propio) — tocar justo el círculo no hacía nada, solo
tocar el bloque de texto de al lado registraba. Corregido copiando 1:1 el
patrón de `renderPatio` en `app/favoritos.tsx` (Guardados): el círculo vive
DENTRO del mismo `TouchableOpacity` que el resto de la fila, un solo target
de toque para toda la fila. De paso se homologaron los estilos de la barra
de selección en lote (`actionBar`/`actionButtons`/`actionBtn`) a los valores
exactos de `favoritos.tsx` (fondo translúcido + sombra, gap 5, texto 13) en
vez de los que se habían inventado en la pasada anterior.

**Bug real: nombres de lista de menús no aceptaban espacios.** Reusaba
`normalizeCollectionTitle` de `lib/collections.ts`, que a propósito quita
TODOS los espacios porque esos títulos son pills compactas en la barra de
filtros de Guardados — pero una lista de menús se renderiza como fila de
texto normal, sin esa restricción. Se creó `normalizeMenuListTitle` en
`lib/menu-collections.ts` (permite espacios, solo recorta a 32 caracteres) y
se usa en su lugar en `menu-lists-sheet.tsx`.

**Pendiente de decisión, sin resolver:** Alejandro señaló que "listas" le
genera ruido como nombre para esta feature de menús (¿"listas" vs
"carpetas" o algo distinto?) — pidió avanzar con el ajuste funcional sin
resolver el nombre todavía. Queda abierto para cuando lo decida.

`components/bottom-tab-bar.tsx`, `app/historial.tsx`,
`lib/menu-collections.ts`, `components/menu-lists-sheet.tsx`. `tsc`/`lint`
verdes.

## 2026-08-24 (cont. 2) — Botón de cámara ya no naranja, entrada de Menús ya no salta directo a la cámara, listas propias para organizar menús

Alejandro reportó tres cosas juntas: el botón de cámara en la barra inferior
de Fondero se veía naranja sin razón clara, la entrada a "Menús" saltaba
directo al visor de cámara sin pasar por ningún estado intermedio, y pidió
poder organizar sus menús publicados en listas propias (como ya existe para
Guardados). Antes de construir lo tercero se le preguntó qué problema real
quería resolver (los menús hoy son 1 por día, sin ningún concepto de
categoría) — eligió el patrón de listas personalizadas, igual que Guardados.

**Botón de cámara + flujo de entrada.** `bottom-tab-bar.tsx` tenía un botón
EXTRA (cámara, naranja fijo) al lado de los 3 tabs de Fondero, que saltaba a
`/foto-menu` (visor de cámara completo) sin pasar por `historial.tsx`. Esto
violaba la ley de acento de `CLAUDE.md` — naranja es para LA acción
prominente de UNA pantalla, no para chrome de navegación que vive repetido
en las tres pantallas de Fondero (Menús/Actividad/Perfil), donde solo una de
ellas tiene sentido con esa acción. Se quitó el botón por completo; el punto
de "te falta publicar hoy" ahora es un badge sobre el ícono del tab "Menús"
(patrón real de iOS: punto de atención en un tab bar item). La acción
"Nuevo menú" se movió a `historial.tsx` como botón prominente propio
(naranja, ahí sí es LA acción de esa pantalla), siempre visible arriba de la
lista, no solo en el estado vacío. Sigue yendo a `foto-menu.tsx`, que ya
ofrecía Fotos/Cámara/Escribir — solo cambió DÓNDE vive el disparador.

**Listas propias para menús (`lib/menu-collections.ts`, nuevo).** Mismo
patrón de datos que `lib/collections.ts` (Guardados) pero puramente local —
sin publicación ni visibilidad, es organización personal del Fondero sobre
su propio historial: `{ id, title, fechas[], createdAt }`. Reutiliza
`normalizeCollectionTitle` de `lib/collections.ts` (una palabra, máx. 18) en
vez de duplicar la lógica.

**`components/menu-lists-sheet.tsx` (nuevo).** Sheet con dos modos: `filter`
(elegir qué listas ver, unión igual que Guardados) y `assign` (meter uno o
varios menús a una o varias listas, desde el "···" de un menú o desde la
barra de selección en lote). Renombrar/Eliminar lista usan el MISMO patrón
nativo validado hoy en `foodie-filter-bar.tsx` (`Alert.prompt` en iOS,
diálogo propio en Android) — no se repitió el editor inline que costó 4
intentos fallidos ahí. Se decidió NO extraer un componente de sheet
compartido con `foodie-filter-bar.tsx` a pesar de la semejanza visual: los
dos casos difieren lo suficiente (aquí no hay mapa que filtrar, y existe el
modo "asignar" que Foodie no tiene) y `foodie-filter-bar.tsx` se acababa de
estabilizar esta misma sesión — no valía la pena el riesgo de tocarlo de
nuevo para una abstracción prematura.

`historial.tsx`: nuevo botón "Listas" (ícono, con badge de conteo) junto a
"Nuevo menú"; filtrar por lista reemplaza el agrupado por fecha mientras hay
un filtro activo; "Añadir a lista" en el menú "···" de cada fila y en la
barra de selección en lote. Al borrar un menú (individual o en lote),
`useMenuHistoryController.ts` ahora también limpia su fecha de todas las
listas (`removeFechasFromAllCollections`) para no dejar referencias muertas.

`components/bottom-tab-bar.tsx`, `app/historial.tsx`,
`lib/controllers/useMenuHistoryController.ts`,
`lib/menu-collections.ts` (nuevo), `components/menu-lists-sheet.tsx` (nuevo).
`tsc`/`lint` verdes. Pendiente: QA de Alejandro en su iPhone de las tres
piezas.

## 2026-08-24 (cont.) — Bug de renombrar tapado por teclado: resuelto con alert nativo, no con más parches de scroll

Continuación de la sesión de arriba. El bug reportado por Alejandro (sheet
"Tus listas" → "Renombrar" → el campo queda tapado por el teclado) ya había
tenido 4 intentos fallidos (ver historial en `docs/TASKS.md`). Se diagnosticó
con evidencia real esta vez: se pidió grabación de pantalla y se extrajeron
frames con `ffmpeg` para ver el fallo en movimiento (no se adivinó).

**Causa raíz confirmada:** `scrollRenameIntoView` medía la posición del
input con `TextInput.measureLayout(scrollHandle, ...)` — esa API devuelve la
posición YA relativa al viewport visible del `ScrollView` (post-scroll), no
la posición absoluta dentro del contenido. El código la trataba como
absoluta y hacía `scroll.scrollTo({ y: medición - 12 })`; cada vez que el
sheet ya estaba desplazado por un renombrado previo, el nuevo scroll se
quedaba corto por casi exactamente el offset ya acumulado. Con la lista 1ª o
2ª funcionaba (offset previo ≈0); con una lista 8ª-9ª el campo quedaba con
un hairline visible, tapado por el teclado — visible en los frames de la
grabación.

**Solución: se dejó de pelear con `scrollTo`/`measureLayout` (ya iban 4
intentos) y se reemplazó el editor inline por el patrón nativo de Apple para
renombrar un ítem corto de una lista** — el mismo que usan Archivos,
Recordatorios y Fotos: un alert con campo de texto, flotante, centrado y
evitado del teclado por el propio sistema. Estructuralmente no puede
quedar tapado, sin importar la posición del ítem ni cuántas listas existan.

- **iOS:** `Alert.prompt` — simétrico con "Eliminar", que en este mismo menú
  "···" ya usaba `Alert.alert` nativo desde antes (no es un elemento nuevo
  de chrome nativo en la app; la decisión de esta sesión anterior de NO usar
  `UIMenu` nativo aplicaba al menú contextual anclado, no a alerts/prompts
  de confirmación puntual).
- **Android:** `Alert.prompt` no existe en esa plataforma — diálogo propio
  (Modal + `BlurView`, mismo lenguaje visual glass del archivo), centrado y
  de tamaño fijo, nunca dentro de un `ScrollView`.
- Se eliminó por completo el editor inline: `editingId`, `editTitle`,
  `renameInputRef`, `listsScrollRef`, `scrollRenameIntoView`,
  `findNodeHandle`. Menos código y menos superficie de bug que la versión
  anterior.

`components/foodie-filter-bar.tsx`. `tsc`/`lint` verdes. Confirmado por
Alejandro en su iPhone tras el fix. Pendiente real: no se probó en Android
(el diálogo de respaldo no tiene QA de dispositivo todavía — no hay
evidencia de que este proyecto pruebe activamente en Android).

## 2026-08-24 — Selección múltiple, homologación Guardados/Listas/Menús, y colapso del chooser `/menu`

Sesión muy larga de iteración en vivo con Alejandro sobre todo el flujo de
"organizar mis cosas guardadas" en Foodie y Fondero. Empezó como selección
múltiple en Guardados y terminó tocando navegación de arranque de toda la
app. Varias rondas de corrección directa — el detalle línea por línea está
en los comentarios del código, aquí el resumen de lo que quedó y lo que NO.

**Selección múltiple tipo Fotos de iOS, en Guardados (`app/favoritos.tsx`) y
Menús (`app/historial.tsx`).** Long-press entra al modo (sin texto
"Seleccionar" permanente — decisión explícita de Alejandro, no fidelidad
1:1 a Fotos), checkmarks por fila, barra de vidrio abajo reemplaza la tab
bar con las acciones en lote (Añadir a lista / Compartir / Quitar en
Guardados; Eliminar en Menús). `lib/favorites.ts`, `lib/collections.ts` y
`lib/menu-history.ts` ganaron funciones de lote (`removeFavoritePatios`,
`setPatiosInCollection`, `deleteLocalMenus`) — llamar las versiones
individuales en `Promise.all` perdía ids por condición de carrera
(lectura-escritura no atómica en AsyncStorage).

**Compartir una selección publica una colección real, no solo texto.**
`favoritos.tsx` crea una colección `unlisted` al vuelo y comparte
`patio://coleccion-publica/...` — reusa `publishCollection`/
`collection_places` que ya existían. De paso se corrigió un bug real en
`app/coleccion/[id].tsx`: compartir una lista privada NUNCA la publicaba
(lógica invertida), así que el link nunca funcionaba.

**`components/action-sheet.tsx` (nuevo) — menú contextual anclado, no
Alert.alert ni bottom-sheet.** Decisión de fondo, no solo estética: mezclar
chrome nativo de iOS (Alert, o peor, un `UIMenu` real vía librería como
`zeego`) con una app de identidad visual propia (vidrio, tipografía de
marca) rompe la marca — se validó explícitamente con Alejandro no adoptar
`UIMenu` nativo por esto, aun sabiendo que tiene costo de build. Se copia el
PATRÓN de Apple (menú anclado junto al botón que tocaste, sin fila de
Cancelar) pero el lenguaje visual es 100% Patio. Usado en `historial.tsx` y
`coleccion/[id].tsx` vía el componente; en `foodie-filter-bar.tsx` se
reimplementó el mismo patrón INLINE (no como `<Modal>` propio) porque vive
dentro de otro `<Modal>` ya abierto (el panel "Tus listas") — dos `Modal` de
RN anidados en iOS es un bug real y documentado: el de encima deja de
recibir touches. Esto costó dos vueltas de arreglo (ver bug abierto abajo,
relacionado pero distinto).

**Botón "···" homologado en los tres lugares (Listas, Menús, ficha de
lista): 44×44, círculo, sin caja de fondo.** `coleccion/[id].tsx` ya lo
tenía bien desde antes; los otros dos se corrigieron para igualarlo (se
había ido en la dirección contraria — agregándole caja a los que no la
tenían, en vez de quitársela al que sí).

**`/menu` (el chooser "Tomar foto / Elegir de Fotos / Escribirlo")
eliminado por completo.** Auditoría real: `index.tsx` y `login-callback.tsx`
mandaban a CUALQUIER Fondero con negocio ya dado de alta a este chooser en
cada apertura de la app, sin importar cuántos menús llevara publicados — se
sentía como onboarding permanente. Como `foto-menu.tsx` ya tiene Fotos y
Escribir integrados junto al shutter (construido en esta misma sesión), el
chooser aparte quedó redundante. Los 6 puntos que apuntaban a `/menu`
(`index.tsx`, `login-callback.tsx`, `patio-smart.tsx`, `preview.tsx`,
`lib/entry-flow.ts`, `useFoodieAccountController.ts`,
`useMenuPreviewController.ts`) ahora van a `/foto-menu` (crear) o
`/historial` (base real). Sin naranja destacado en ninguna opción — la
lógica de "acción dominante" ya no aplica sin el chooser como camino
diario.

**Bug corregido: pantalla "atorada" (contenido de la pantalla anterior
visible detrás) al navegar en Fondero.** Causa real: la presentación
`transparentModal` + `contentStyle: {backgroundColor:'transparent'}` que se
le había puesto a `/menu` (ya eliminado) dependía de "ver" la pantalla de
atrás — cuando la transición no cerraba limpio, quedaba visible. `patio/[id].tsx`
usa el mismo patrón desde antes de esta sesión y NO se tocó — si el mismo
síntoma aparece ahí, es el siguiente sospechoso.

### Bug SIN resolver — ver `docs/TASKS.md` sección "BUG SIN RESOLVER"

El sheet "Tus listas" (`foodie-filter-bar.tsx`) sigue con el campo de
"Renombrar" tapado por el teclado según el último reporte de Alejandro, a
pesar de tres vueltas de arreglo (KeyboardAvoidingView, altura dinámica del
sheet según teclado, medición real vía `onFocus`+`measureLayout`).
Alejandro insinuó que hay "algo del contexto" sin resolver y cortó la
sesión antes de aclarar qué. El agente no pudo ver las últimas capturas
(límite de imágenes de la sesión agotado) ni puede probar en simulador
(regla del proyecto). Detalle completo, hipótesis sin probar y primer paso
recomendado en `docs/TASKS.md`.

**Validación:** `npx tsc --noEmit` y `npx expo lint` verdes en cada paso de
la sesión, incluida la versión final.

**Push pendiente:** este entorno no tiene credenciales de escritura al
remoto (403) — Alejandro debe subirlo él, como en sesiones anteriores.

## 2026-08-18 — Pin del mapa rediseñado (selección animada) + fixes de búsqueda sin resultados (`app/explorar.tsx`)

Sesión larga de iteración en vivo con Alejandro probando en su iPhone, con
varias rondas de mockups en Artifact (comparación visual de opciones antes
de tocar código) y feedback puntual en cada iteración. Resumen de lo que
quedó — el detalle de cada decisión intermedia está en los comentarios del
propio código.

**Pin de patio individual: nueva forma de gota invertida como una sola
pieza.** Antes era un círculo con un triángulo pegado abajo (dos formas
separadas); ahora es un cuadrado con 3 esquinas redondeadas al 50% + una
recta, rotado -45° — la técnica clásica del pin de mapa (el mismo truco
detrás del marcador de Google Maps). Al ser una forma continua, el
resaltado de selección puede cubrirla completa sin dejar ninguna parte
fuera, algo que no era posible con el círculo+triángulo suelto.

**Contorno de selección pegado (no un aro con separación), con degradado
vertical de acento y pop de escala.** Se investigó primero contra
convenciones reales de Apple (HIG Motion, patrón `UIButton.highlighted`)
para el timing asimétrico: 120ms ease-out al encender (casi instantáneo,
confirma que el toque registró), 280ms **lineal** al apagar — no ease-in,
porque para propiedades de luz/opacidad una curva ease-in comprime el
cambio visible al final y se lee como "no pasa nada, luego desaparece de
golpe" en vez de un apagado perceptible. El degradado (sólido arriba, se
desvanece hacia la punta) se logra con capas de `expo-linear-gradient`
(gota más grande detrás, pin opaco encima, sin depender de una librería
nativa nueva) — se evaluó agregar `@react-native-masked-view/masked-view`
para lograrlo con una máscara real, se instaló y llegó a compilar en
device, pero se revirtió a favor de esta técnica sin dependencia nueva
tras confirmar que era viable. Mismo tratamiento (más delgado, sin animar)
para el borde de "match" de búsqueda.

**Bug real de color: `'transparent'` no es "este color con alpha 0".** Es
el literal `rgba(0,0,0,0)` — negro con alpha 0. Usarlo como color final de
un degradado hace que la interpolación pase por tonos grises/negruzcos de
camino a invisible. Corregido calculando el rgba real a partir del mismo
acento (`rgba(r,g,b,0)`), para que la interpolación sea alpha puro.

**Tres bugs reales de `tracksViewChanges` en `react-native-maps`,
encontrados y corregidos:**
1. Se apagaba en el mismo tick en que terminaba la animación de selección
   — a veces react-native-maps no alcanzaba a tomar la snapshot final y el
   marker quedaba pegado a medio fade ("solo se queda el aro"). Fix:
   respiro de 80ms antes de soltar el tracking.
2. Nunca consideraba los cambios de match/oculto al escribir en la
   búsqueda — los pines se quedaban con el snapshot viejo, se veían
   rotos/desaparecidos de forma errática. Fix: ventana corta de
   re-tracking cuando cambia el set de resultados (una vez por
   actualización, no por frame).
3. Seleccionar un pin y alejar el zoom hasta que se agrupe en cluster
   dejaba el estado de selección "vivo" sin resetear — al volver a
   acercar, el anillo aparecía ya encendido de golpe. Fix: reset
   automático cuando el pin entra en cluster.

**Bug real de diseño: doble anillo concéntrico.** Un pin que era resultado
de búsqueda Y estaba seleccionado a la vez dibujaba dos círculos de acento
(el borde de match + el anillo de selección). La selección ahora gana
sola. Se agregó también `zIndex` explícito para que un pin "prendido"
nunca quede tapado por un vecino normal cercano.

**Búsqueda sin resultados: dos fixes para que el mapa/sheet no se sientan
"sucios".**
- Los pines que no hacen match ya no se muestran atenuados como fantasmas
  translúcidos — se ocultan por completo mientras hay búsqueda activa.
- El sheet de "sin resultados" se cortaba contra el borde inferior — el
  detent medio asumía siempre N filas de resultado (`patioRow`), nunca el
  bloque más alto de ese estado (ícono + texto + pills). Ahora se expande
  al marco completo disponible cuando no hay coincidencias, y el
  `ScrollView` tiene `flex: 1` real (antes no tenía altura acotada, así
  que nunca podía hacer scroll — solo se cortaba).
- Las sugerencias de "otras búsquedas" eran una lista fija (`caldo, tinga,
  mole...`) sin relación con lo que existe cerca — podían no tener ni un
  solo lugar real detrás. Ahora salen de las categorías reales de los
  negocios visibles en el mapa, ordenadas por frecuencia.

**Cluster (varios lugares agrupados, zoom alejado): círculo completo en
vez de cuadrado redondeado** — deliberadamente distinto a la gota delicada
del pin individual, a pedido explícito de Alejandro ("pansoncito" vs.
"delicada").

**Validación:** `npx tsc --noEmit` y `npx expo lint` verdes en cada paso.
QA en dispositivo real hecho en vivo por Alejandro durante toda la sesión
(no es un "falta probar" — cada fix nació de un reporte suyo probando en
su iPhone). Commit `6705c49`.

## 2026-08-17 (noche) — Rediseño completo del sheet de resultados de búsqueda, con investigación real Apple/Google (`app/explorar.tsx`, `lib/controllers/useFoodieExploreController.ts`)

Sesión larga de iteración en vivo con Alejandro probando en su iPhone, varias
rondas de feedback con capturas reales. Resumen de lo que quedó, no de cada
vuelta intermedia — el detalle de la investigación con fuentes está en los
comentarios del propio código.

**Sheet con detents reales (Apple HIG "Sheets"), no un solo tamaño fijo.**
Antes el sheet de resultados ocupaba casi toda la pantalla al buscar. Ahora
tiene dos detents — medio y grande — igual que documenta Apple (`large`/
`medium`, arrastrable, grabber que también se puede tocar para ciclar entre
los dos). El tamaño del detent medio pasó por tres iteraciones: mitad del
marco grande (50%), luego 38% fijo, y terminó siendo **por contenido**: que
quepan exactamente `SHEET_MEDIUM_ROWS` (3) filas de resultado completas —
un número que se explica solo con lo que muestra, no una fracción de
pantalla arbitraria. Referencia real: HIG "Sheets" (`developer.apple.com/
design/human-interface-guidelines/sheets`, API JSON oficial) — "medium is
about half of the fully expanded height", "people can also tap [the
grabber] to cycle through the detents".

**Bug real de arquitectura Animated, ya corregido: no mezclar `transform`
(driver nativo) con `top`/`bottom` (sin driver nativo) en la misma
`Animated.View`.** Causaba el error "Style property 'top' is not supported
by native animated module" y sacaba a Alejandro de la app al mover el mapa.
Solución: dos capas anidadas — la externa solo anima `transform`
(entrada/salida/arrastre), la interna solo anima `top`/`bottom` (tamaño del
detent, ancla real al teclado).

**Bug real de carrera de tiempos, ya corregido: el sheet se quedaba
"ocupando toda la pantalla" para siempre.** `handleSubmitSearch` llama
`Keyboard.dismiss()` en el mismo gesto que confirma la búsqueda, pero el
teclado tarda ~250ms en cerrar de verdad. Si la animación de entrada del
sheet corría antes de que `keyboardHeight` se actualizara a 0, el tamaño
"medio" quedaba calculado con el marco chico (con teclado) y nunca se volvía
a corregir — la entrada solo se anima UNA vez por búsqueda. Corregido con un
efecto adicional que re-sincroniza el alto real cada vez que el espacio
disponible cambia, mientras el sheet esté en reposo (no en medio de un
arrastre).

**Crash real de zoom/pan, ya corregido: mismo patrón que ya había tumbado
esta app una vez (`NSInvalidArgumentException` en
`-[AIRMap insertReactSubview:atIndex:]`, documentado en la entrada del
2026-08-09).** La corrección de ese entonces solo cubrió los pines
individuales (opacidad, nunca mount/unmount). Los **clusters** seguían
recalculando su rejilla en cada `onRegionChangeComplete`, montando y
desmontando `Marker` nativos en cada tick de zoom/pan. Ahora usan una
rejilla fija de 30 celdas (6×5, mismo límite de siempre) siempre montadas —
solo cambian opacidad/posición/contenido, nunca se insertan ni eliminan.

**Búsqueda "commit-on-submit", no en vivo por cada tecla — investigado
contra Apple Maps y Google Places Autocomplete.** Antes cada tecla ya movía
el mapa y comprometía resultados (con debounce de 300ms). Ambas plataformas
separan escribir de buscar: mientras tecleas no hay compromiso visual hasta
presionar el botón de buscar del teclado. Nuevo estado `submittedQuery` en
el controller, separado de `query` (lo que se ve en el campo); `isFiltering`
y el efecto que llama `searchLiveMenus` ahora dependen de `submittedQuery`,
no de `query`. Las pills de sugerencia rápida ("mole", "pozole"…) usan una
función nueva `searchFor()` que fija ambos a la vez (antes dependían de que
cada tecla disparara la búsqueda, ya no). Efecto colateral bueno: el
debounce de 300ms ya no hace falta (la búsqueda corre una vez, al
confirmar), y el teclado normalmente ya está cerrado cuando el sheet calcula
su tamaño, lo cual además ayudó al bug de la carrera de tiempos de arriba.

**Deslizar la card hacia abajo ya NO borra la búsqueda.** Antes
`dismissSheet()` llamaba siempre a `closeSheet()` del controller, que limpia
`submittedQuery` — cada reposicionamiento en el mapa obligaba a re-buscar.
Ahora, en modo búsqueda, arrastrar hacia abajo solo oculta la card
localmente (`sheetHiddenByDrag`, estado de `explorar.tsx`) — el mapa, los
pines resaltados y el término siguen vivos. Volver a tocar el campo de
búsqueda (`onFocus`) trae la card de regreso sin re-buscar.

**Bug real de reordenamiento de lista, ya corregido: la lista se reacomodaba
sola bajo el dedo.** El orden de `searchResults` se calculaba con
`visibleRegion` en vivo — al presionar una fila (ver siguiente punto), el
mapa se recentraba, eso cambiaba `visibleRegion`, y la lista se reordenaba
por distancia al nuevo centro mientras el dedo seguía sobre la fila. Ni
Apple ni Google reordenan la lista mientras la exploras. Nuevo
`sortAnchorRegion` (ref) en el controller: se congela con el centro del
mapa que había **al confirmar la búsqueda**, no se actualiza más hasta la
siguiente búsqueda. La distancia mostrada por fila sí sigue viva (correcto
que cambie); solo el orden se congeló.

**Feedback al presionar (no soltar) una fila de resultado — Airbnb: tocar
una tarjeta resalta y centra su pin sin abrir la ficha.** Reusa el mismo
mecanismo que ya existía para resaltar un pin al tocarlo en el mapa
(`pressedPinId`/`pinCategorySelected`), disparado ahora también desde
`onPressIn` de cada fila de la lista — sin inventar un segundo lenguaje
visual. Soltar en el mismo lugar sigue navegando a la ficha (mismo tap,
misma fila).

**Marcadores de búsqueda unificados a un solo lenguaje de pin.** Antes un
resultado de búsqueda cambiaba de forma (globo con ícono → punto relleno de
acento, percibido como "rojo"). Confirmado con `MKMarkerAnnotationView` que
el pin nativo de Apple es un globo con glyph, nunca un punto sin ícono —
ahora los matches usan el mismo globo+ícono que cualquier pin, con borde de
acento para distinguirlos.

**Bug de geometría, ya corregido: la barra de filtros "Menú hoy/Abiertos"
seguía sin sentirse pegada al buscador tras dos intentos.** Resultó ser un
error real: el buscador **inactivo** (pill "¿Qué se te antoja?") y el
**activo** (con flecha atrás + IA, ya escribiendo) tienen alturas reales
distintas — el activo tiene 12pt extra de padding inferior que el inactivo
no tiene. Se usaba el mismo número (`FILTER_BAR_TOP_OFFSET`) para ambos,
dejando 12pt de aire de sobra en el estado inactivo. Ahora cada estado tiene
su propio offset real (`IDLE_FILTER_BAR_TOP_OFFSET = 60`,
`FILTER_BAR_TOP_OFFSET = 72`).

**Card ahora llega hasta el margen inferior real** (se quitaron 14pt de aire
extra que quedaban antes del inset de seguridad) — radio inferior
redondeado retirado en consecuencia (una esquina redondeada flotando sin
margen debajo se ve como error, no como diseño).

**Badge de depuración solo `__DEV__`:** fecha/hora en la esquina superior
derecha del mapa, se recalcula cada vez que Metro recarga el archivo (Fast
Refresh) — para confirmar en dispositivo si ya se tiene la versión más
reciente sin adivinar. Nunca sale en producción/TestFlight.

`npx tsc --noEmit` y `npx expo lint` verdes después de cada cambio. QA fue
enteramente en vivo por Alejandro en su iPhone con capturas reales — varias
rondas encontraron bugs de geometría/arquitectura reales que solo aparecían
en dispositivo (la carrera de tiempos del teclado, el crash de clustering,
las dos alturas de buscador), no en revisión de código.

## 2026-08-17 — El mapa encuadra los resultados de búsqueda (`app/explorar.tsx`)

Antes, escribir en el buscador (ej. "mole") solo actualizaba la lista del
sheet — el mapa se quedaba quieto, sin señal visual de dónde caen los
resultados. Investigado el comportamiento real de Google Maps y Airbnb antes
de tocar código (mismo rigor que la investigación de Apple Maps de esta
sesión, ver entrada de abajo), con fuentes reales:

- **Google Maps Platform, "Camera and view" (Maps SDK for iOS)**
  (developers.google.com/maps/documentation/ios-sdk/views, sección "Set
  boundaries"): documenta textualmente el caso de uso — "if you want to
  display all gas stations within five miles of the user's current
  position, move the camera so they are all visible on the screen" — vía
  `cameraForBounds:insets:` sobre un `GMSCoordinateBounds`. Es el mismo
  mecanismo que `fitToCoordinates` de `react-native-maps`, y el mismo que
  este archivo ya usaba para el tap de un cluster. Es la fuente oficial de
  Google que confirma que "calcular los límites de los resultados y mover
  la cámara para que quepan" es la técnica documentada para exactamente el
  escenario de Patio (buscar algo, ver todos los resultados cercanos a la
  vez), no una interpretación libre.
- **Comunidad de soporte de Google Maps** (support.google.com, hilos
  349598502 y 321038862): reportes reales de usuarios confirman que la app
  de Maps mueve la cámara en respuesta a una búsqueda como comportamiento
  esperado, y que el caso en que salta de posición **sin** resultados que
  mostrar se reporta como defecto molesto, no como diseño — respalda la
  decisión de no mover el mapa con 0 resultados.
- **Centro de ayuda de Airbnb** (airbnb.com/help/article/252, "Search for
  Airbnb home listings"): confirma que mapa y lista conviven, y que el mapa
  se mueve **para ubicar listados** — "Use the map to find a listing... you
  can zoom in or move around the map to find additional listings that don't
  appear at first" — no se fuerza un fit que intente comprimir cientos de
  resultados en una sola vista. Con pocos resultados (el caso de Patio,
  decenas de fonditas por zona, no cientos) sí aplica el fit; con **1**
  resultado no hay límites que calcular entre un solo punto, así que se
  descartó forzar `fitToCoordinates` ahí — decisión de ingeniería, no de una
  fuente puntual, para evitar el sobre-acercamiento raro de encuadrar un
  único pin.
- **Business Insider, "How to Search Airbnb by Map"** (businessinsider.com):
  confirma el patrón real de Airbnb — el checkbox "Search as I move the
  map" indica que ahí es el **mapa** el que dirige la lista tras la carga
  inicial, no al revés en cada tecla. Confirma la decisión de no re-encuadrar
  en cada carácter, solo cuando la búsqueda se asienta.
- **Mapsemble, "Airbnb-Style Card Synchronization"** (mapsemble.com):
  documenta el patrón de tocar un pin/tarjeta y resaltar/centrar su
  contraparte, atribuido explícitamente a Airbnb — investigado porque el
  encargo lo pedía, pero **no implementado** en este cambio: no estaba en el
  alcance pedido ("Qué construir"), y `explorar.tsx` ya navega directo a la
  ficha al tocar un resultado (comportamiento distinto, no tocado).

**Implementación (`app/explorar.tsx`, un solo `useEffect` nuevo, nada más
tocado):**
- Se dispara cuando `filteredMatches` (ya existente) se asienta —
  `searchPending` en `false` (viene del debounce de 300ms ya existente en
  `useFoodieExploreController`, no se agregó un segundo debounce) y
  `isFiltering` en `true` (hay texto de búsqueda).
- Una llave derivada (`matchedResultIdsKey`, ids de Patio ordenados y
  unidos) evita relanzar el fit cuando `filteredMatches` cambia de
  referencia por razones ajenas a qué lugares aparecen — ej. guardar un
  favorito a media búsqueda recalcula `savedIds` y por lo tanto el array,
  pero no cambia el conjunto de resultados.
- 0 resultados: no se mueve el mapa (ver fuentes arriba).
- 1 resultado: `animateToRegion` a un acercamiento fijo (`latitudeDelta`/
  `longitudeDelta` `0.009`) — el mismo piso de zoom que ya usaba este
  archivo para el tap de un cluster de un solo lugar, reusado en vez de
  inventar un número nuevo.
- 2+ resultados: `fitToCoordinates` (mismo mecanismo que el fit de clusters
  de este archivo). Padding no inventado: `top` usa `insets.top + 132`, el
  mismo valor exacto que ya usa el estilo `sheet` para su borde superior en
  modo búsqueda — así el encuadre no mete pines debajo de la barra de
  búsqueda ni de la de filtros. `right`/`bottom`/`left` (`54`/`150`/`54`)
  reutilizan el mismo padding que ya usa el fit de clusters de este mismo
  archivo, para no introducir un segundo esquema de padding en la misma
  pantalla.
- Al cerrar la búsqueda (limpiar texto, botón atrás) el mapa se queda donde
  el fit lo dejó — no se restaura la posición previa a la fuerza. Ninguna de
  las dos fuentes revisadas (Google, Airbnb) restaura la cámara al cerrar
  una búsqueda; la persona puede volver a mover el mapa ella misma si
  quiere.

No se tocó `dismissSheet`, `sheetPanResponder` ni el `useEffect` de
`sheetView` (arreglados esta madrugada, fuera de alcance de este cambio) ni
el sistema de filtros/IA. `npx tsc --noEmit` y `npx expo lint` verdes.

## 2026-08-17 (madrugada) — Barrido de consistencia del sistema de diseño (Tareas 3-7)

Agente `design-system` de la corrida programada 3am (`docs/TASKS.md`). No
tocó `app/favoritos.tsx` (Tarea 8, otro agente en paralelo — confirmado ya
commiteado como `4c82f95` antes de terminar esta sesión). Cinco commits,
uno por tarea, `tsc`/`lint` verdes después de cada uno.

**Tarea 3 — Ley de viudas (`noWidow()`).** `app/privacidad.tsx` confirmado
roto (título, fila, nota) y corregido. Barrido completo de `app/**/*.tsx`
y `components/**/*.tsx` buscando texto estático de UI (títulos, subtítulos,
ayuda, CTA, y también mensajes nativos de `Alert.alert`) sin `noWidow()`:
~25 archivos más corregidos, incluyendo un párrafo completo en
`app/manifiesto.tsx` que nunca había pasado por la función. Commit
`1b1da72`.

**Tarea 4 — Botones de contorno con borde incorrecto.** `components/
hint-sheet.tsx` (`secondaryBtn`) y `app/coleccion/[id].tsx` (`shareButton`,
`explore`) usaban `StyleSheet.hairlineWidth` en vez de `1.5`. Revisado el
resto del repo: los demás casos de borde fino restantes son inputs, cards,
chips/pills de selección o iconos con fondo sólido — fuera del alcance de
la regla (que aplica solo a botones de fondo transparente). Commit
`a1b11e1`.

**Tarea 5 — `gap` fuera de `{4, 8}`.** 97 usos homologados en 26 archivos:
valores ≤6.5 → `4` (compacto), >6.5 → `8` (normal), verificando en cada
caso que la categoría visual (badge/meta con icono vs. fila de botones)
respaldara la elección antes de aplicar en bloque. Commit `2eac16e`.

**Tarea 6 — Estilos huérfanos.** Escribí un parser de brace-matching sobre
cada `StyleSheet.create` para detectar claves sin ningún `.clave` en el
resto del archivo. Confirmados y borrados `submitBtn`/`submitText`
(`app/patio/[id].tsx`) y `cta`/`ctaText` (`app/explorar.tsx`). Barrido
amplio: 146 líneas de estilos muertos borradas en 11 archivos — el
hallazgo mayor fue `app/perfil-editar.tsx`, que conservaba ~49 estilos
completos de un editor de horario/pagos inline ya migrado a
`BusinessScheduleEditor`/`BusinessPaymentSelector` compartidos. El bloque
protegido de `components/menu-composer.tsx`
(`dayPriceField`/`dayPriceCurrency`/`dayPriceInput`, ley explícita de
`CLAUDE.md`) se confirmó como sigue muerto y NO se tocó. Commit `1e33ebd`.

**Tarea 7 — Consistencia general.** `Radius` (chip/card/sheet/phone) y
separadores (`StyleSheet.hairlineWidth` en vez de `height: 1`) ya cumplían
en todo el repo, sin violaciones nuevas y aisladas que corregir. La deriva
sistémica ya conocida (pesos tipográficos fuera de 900/700/300,
intensidades de `BlurView` fuera de 20/16, paleta hardcodeada en un puñado
de pantallas de intro) se dejó intacta a propósito — es decisión de diseño
real, no aplicación mecánica de una regla ya escrita, y ya estaba
documentada como pendiente desde el ciclo 2026-08-14.

Cuatro decisiones nuevas anotadas en `docs/TASKS.md` → "DECISIONES
PENDIENTES": el `gap: 1` de `ratingStars` en `app/patio/[id].tsx` (fila de
estrellas demasiado apretada para homologar con confianza), el botón
punteado "+ Menú nuevo" de `app/historial.tsx` (borde de contorno con
`borderStyle: 'dashed'`, patrón distinto al botón de contorno clásico), la
reconfirmación de que el bloque de precio del día en `menu-composer.tsx`
sigue muerto, y un nuevo dato para la deriva de `BlurView` ya documentada
(`save-to-list-sheet.tsx` en 34/54 en vez de 16/20).

## 2026-08-17 (madrugada) — Rediseño de Guardados (`app/favoritos.tsx`) sobre fundamentos Apple reales

Tarea 8 de la corrida programada 3am (`docs/TASKS.md`). Investigación antes
de tocar código, con fuentes reales (no de memoria):

- `developer.apple.com/design/human-interface-guidelines/maps` — descarta a
  la HIG como fuente para la propia app Maps: esa página documenta MapKit
  (el mapa embebible para apps de terceros), no la pantalla de "Tus Guías"/
  lugares guardados de la app Maps del sistema. Anotado para no repetir el
  intento en el futuro.
- `developer.apple.com/design/human-interface-guidelines/lists-and-tables`
  (fuente real usada) — confirma tres decisiones aplicadas: (1) el patrón
  correcto para una fila que navega es el *disclosure indicator* (chevron),
  no un *info button* — la fila ya usaba chevron-forward, se conservó tal
  cual; (2) "choose a row style... a small image in the leading end,
  followed by a brief explanatory label" — valida mantener ícono/thumb a la
  izquierda + nombre como patrón de fila; (3) el estilo *grouped* "uses...
  additional space to separate groups of data" — respalda usar tarjetas con
  espacio entre sí en vez de una tabla continua sin fondo.
- `support.apple.com/guide/iphone/organize-places-with-custom-guides-iph0a53d4d7f/ios`
  y `.../explore-places-with-guides-iph4c213d62d/ios` (fuentes reales,
  confirmadas con el contenido real del artículo, no solo el título) —
  confirman que Maps organiza lugares guardados en **Guías** (colecciones
  con nombre) más una guía fija "Favoritos" que siempre existe. Esto valida
  el modelo que Patio ya tiene construido (colecciones/"Listas" con unión
  entre varias) — **no se tocó `components/foodie-filter-bar.tsx` ni
  `lib/collections.ts`**, la investigación no encontró motivo para cambiar
  ese sistema, solo para no romperlo.
- `support.apple.com/guide/iphone/iph8c9c2528b/ios` ("Get information about
  places in Maps") — confirma que en el place card de Maps la dirección/
  ubicación es lo primero que se ve y reseñas/rating quedan más abajo
  (secundario, no lo primero). La fila de Guardados ya seguía esa jerarquía
  (área antes que rating) — sin cambios ahí, solo confirmación.

**Lo que sí cambió en `app/favoritos.tsx`:**
- La lista pasó de filas sueltas sobre el fondo de pantalla (con solo un
  borde superior y separadores entre filas) a una pila de tarjetas propias
  por lugar — mismo lenguaje que ya usan `app/vistos.tsx` y el sheet de
  resultados de `app/explorar.tsx` en esta misma app (`t.surface`,
  `Radius.card` = 18, borde hairline, `gap: 10` entre tarjetas). Se prefirió
  igualar el patrón ya establecido en las pantallas hermanas de Foodie en
  vez de introducir un tercer lenguaje de lista (tabla agrupada) que no
  existe en ningún otro lugar del código — ambos ("tarjeta por fila" y
  "tabla agrupada con separadores") son estilos válidos de lista según HIG,
  la decisión fue de consistencia interna, no de una regla que obligara una
  sobre la otra.
- Densidad de fila ajustada a la ley de `CLAUDE.md` ("Filas de items:
  `paddingVertical` 5-7 máximo"): antes la fila usaba `minHeight: 88` sin
  padding vertical explícito (terminaba rindiendo ~14px arriba/abajo);
  ahora `paddingVertical: 7` (tope de la ley) — el contenido real son 3
  líneas (nombre, platillo de hoy, ubicación+rating), así que se tomó el
  límite superior del rango en vez del genérico 5-6 de una fila de 1-2
  líneas. Nombre→platillo de hoy se apretó a `marginBottom: 2` (tope de
  "Campos de texto agrupados" — nombre + descripción son una unidad, misma
  referencia de densidad de Apple Music que ya cita `CLAUDE.md`).
- Se corrigió una violación real de la ley de viudas: `favoritos.tsx` no
  llamaba `noWidow()` en ningún texto estático (`vistos.tsx`, su pantalla
  hermana, sí lo hacía) — ahora los cuatro textos estáticos (título/texto
  vacío, CTA, "sin resultados de filtro") pasan por `noWidow()`.
- El estado de "ningún guardado entra en ese filtro" pasó de texto suelto
  centrado a la misma tarjeta que una fila normal, para no tener un cuarto
  tratamiento visual solo para ese caso.
- `components/foodie-filter-bar.tsx` **no se tocó** — la investigación no
  encontró ningún hallazgo de Apple Maps/HIG que contradijera cómo ya está
  construida (sheets reales, Filtros por intersección/Listas por unión), y
  la instrucción explícita era no tocarla salvo que la investigación lo
  exigiera.

**Decisión pendiente reportada, no aplicada:** no se encontró ninguna
fuente real (ni HIG ni support.apple.com) que documente el ícono/color
exacto de un pin o thumbnail por categoría en una fila de lugar guardado de
Maps — HIG no publica specs visuales de sus propias apps con ese nivel de
detalle, y no se pudo confirmar con capturas. Se dejó el ícono genérico
`restaurant-outline` que ya existía (mismo que usa `explorar.tsx` como
fallback) en vez de inventar una paleta de íconos por categoría sin fuente.

`npx tsc --noEmit` y `npx expo lint` verdes. Commit por separado de este
cambio (no mezclado con el resto de la corrida 3am).

## 2026-08-16/17 — Sistema de filtros de Foodie reconstruido, categorías multi-tag, IA de búsqueda real, auditoría de botones en toda la app

Sesión larga, varios ciclos de iteración con feedback en vivo. Resumen de lo
que quedó, no de cada vuelta intermedia:

**Sistema de filtros (`components/foodie-filter-bar.tsx`, usado en
`explorar.tsx` y `favoritos.tsx`)** — reconstruido desde cero dos veces esta
sesión. Versión final: dos conceptos separados, cada uno en su botón.
`Filtros` (ícono solo + badge) combina atributos por intersección (AND):
categoría, pagos, guardados — como Google Maps. `Listas` (ícono + nombre)
combina colecciones por unión (OR): elegir dos listas muestra los lugares de
cualquiera de las dos, para comparar cuál queda más cerca entre ambas.
`Menú hoy`/`Abiertos` quedan como accesos fijos siempre visibles (los dos
filtros de mayor frecuencia). Se investigó la HIG real de Apple (no de
memoria, con fuentes) y se corrigió el patrón de presentación: en iPhone
Apple usa **sheets, no popovers** — los paneles de Filtros/Listas pasaron de
cajita flotante anclada al botón a `Modal` con sheet real (grabber,
arrastre para cerrar, spring, fondo oscurecido), mismo lenguaje de
animación que ya tenía el sheet de resultados de búsqueda. Se eliminó el
sistema viejo de pills reordenables con persistencia en AsyncStorage y la
ruleta tipo TradingView — decisión explícita: menos piezas custom, más
nativo. Los filtros ahora también aplican y se muestran mientras se busca
por texto (antes desaparecían y dejaban de filtrar en cuanto escribías —
hueco real encontrado comparando contra capturas de Apple Maps). Lógica de
match unificada en `matchesFoodieFilters()`, un solo origen de verdad
reusado por mapa, resultados de búsqueda y Guardados (antes vivía
duplicada). Corregidos en el camino: badge de Filtros contaba mal (se
prendía al tocar Menú hoy/Abiertos sin relación), tap targets bajo 44pt
(hitSlop), brinco de posición de la barra entre estar dentro/fuera del
buscador (8px de diferencia real entre dos `top` distintos, unificados).

**Categorías multi-tag** — Patio pasó de una categoría por lugar a varias
(modelo Google Places/Yelp, investigado y confirmado con fuentes: un lugar
real trae varios tags atómicos, no uno compuesto). "Elotes y botanas" se
partió en "Elotes"/"Botanas" atómicas. `Patio.category: string` →
`Patio.categories: string[]` en todo el repo. Alta del Fondero
(`patio-smart.tsx`) ahora es selección múltiple (máx. 3, con
`accessibilityRole="checkbox"` real). Migración nueva
`supabase/migrations/20260816_add_categorias_multitag.sql` — **pendiente
de aplicar por Alejandro**, no se pudo verificar conectividad a Supabase
desde este entorno durante la sesión. Riesgo señalado: si `tipo_negocio`
tiene un `CHECK` de valores permitidos, `'botanas'` lo violaría — revisar
antes de aplicar.

**Búsqueda con IA real** — el botón "IA" del buscador ya existía pero solo
usaba 3 reglas fijas por regex. Ahora llama a una función nueva de Supabase
(`supabase/functions/search-intent/`, mismo patrón que `read-menu`: Claude
con salida estructurada) que expande vocabulario culinario real y detecta
"abierto ahora"/"menú de hoy" desde una frase en lenguaje natural. Cae de
vuelta a las reglas locales si la función falla o tarda. **Pendiente:
desplegar la función** (`supabase functions deploy search-intent`) desde
una red que si alcance el proyecto.

**Auditoría de botones en toda la app** — dos pasadas completas en paralelo
(agentes `foodie-ops` y `fondero-ops`), ~46 archivos entre ambos lados.
Corregido: objetivos táctiles bajo 44pt (hitSlop, sin cambiar tamaño
visual), feedback de selección no expuesto a VoiceOver, `accessibilityRole`/
`Label` faltantes en decenas de botones. Regla de color de botones en
`CLAUDE.md` homologada para quitar ambigüedad: cualquier acción prominente
única de una pantalla lleva acento naranja sin importar el verbo
("Guardar"/"Continuar"/"Enviar" cuentan igual) — aplicado en
`plan.tsx`, `comunidad-acceso.tsx`, `fondero-acceso.tsx`, `patio-smart.tsx`,
`soporte.tsx`. Excepción explícita y acotada: `entrada.tsx`/`onboarding.tsx`
(intro de marca) se quedan en vidrio, no naranja — decisión de identidad,
no vale como precedente para otras pantallas.

**Hallazgo suelto, sin resolver:** el bloque de estilos del precio del día
en `menu-composer.tsx` (protegido por ley en `CLAUDE.md`, "NO TOCAR")
parece ser código muerto — no se renderiza en ningún JSX actual del
archivo. La ley protege una estructura que ya no está en pantalla.

**Pendiente de Alejandro antes de dar por cerrado esto:**
1. Correr la migración `20260816_add_categorias_multitag.sql` (revisar el
   `CHECK` de `tipo_negocio` primero).
2. Desplegar `search-intent`.
3. Probar en dispositivo real: el sistema de filtros completo (mapa +
   Guardados + búsqueda con IA por voz/texto), y confirmar si el botón
   "Continuar" naranja en cada paso del alta del Fondero (antes negro) se
   siente bien o es demasiado naranja repetido en un flujo de 6 pasos.

## 2026-08-15 — Nombres de lista a una palabra + renombrar

- `lib/collections.ts`: nueva `normalizeCollectionTitle()` (sin espacios,
  máx. 18 caracteres) — una lista es una palabra, punto, para que la pill
  nunca pueda desbordar el layout sin importar dónde se haya creado.
  `getCollections()` ahora normaliza y persiste automáticamente cualquier
  lista vieja que ya tuviera un nombre largo/con espacios — se autocorrige
  sola la próxima vez que se lee, sin migración manual.
  `createCollection()` aplica la misma normalización al guardar.
- Nueva `renameCollection(id, title)`. Se puede renombrar una lista
  manteniendo presionada su fila en `components/save-to-list-sheet.tsx`
  (la hoja "Guardado" que aparece al marcar un lugar) — se convierte en un
  campo de texto con el mismo límite de una palabra; Enter o "Listo"
  guarda. No se agregó una segunda entrada de renombrado en la barra de
  filtros (`foodie-filter-bar.tsx`) para no duplicar la superficie de
  gestión — esa hoja ya es el lugar canónico para administrar listas.
- Los campos de creación de lista en `foodie-filter-bar.tsx` y
  `save-to-list-sheet.tsx` ahora comparten la misma función de
  normalización en vivo mientras se escribe (antes cada uno tenía su
  propio regex inline).
- QA: `npx tsc --noEmit` y `npx expo lint` verdes.

## 2026-08-14 (tarde) — Barra de filtros rediseñada + limpieza panorámica de títulos

- **`components/foodie-filter-bar.tsx` reescrita**, compartida por mapa y
  Guardados:
  - La rueda de mantener-presionado-y-arrastrar para categorías se retiró
    por completo. Las categorías reales del inventario (~8) ahora son chips
    siempre visibles junto a "Todos", igual que Apple/Google Maps — nunca
    escondidas detrás de un gesto. La rueda se conservó **solo para
    Listas**, donde sí es el patrón correcto (nombres que ya conoces).
  - Fade de las pills contra el dock "Listas": tres intentos hasta dar con
    la causa real. Los primeros dos (medir cada pill con un
    `Animated.Value` nuevo por render, y luego un velo estático) fallaban o
    se sentían mal. La causa raíz encontrada en los logs de Metro: se usaba
    `Animated.event(..., {useNativeDriver:true})` sobre un `ScrollView`
    normal en vez de `Animated.ScrollView` — React Native requiere el
    componente animado para eso; si no, el evento nativo llega crudo como
    objeto en vez de función y truena en cada frame de scroll
    (`TypeError: _this.props.onScroll is not a function (it is Object)`,
    repetido cientos de veces). Un segundo bug encima: el estado "ya medí
    esta pill" vivía en un `ref`, y mutar un ref no dispara re-render en
    React, así que algunas pills (ej. "Menú hoy") se quedaban congeladas en
    opacidad 100% para siempre. Ambos corregidos; el fade ahora es un solo
    mecanismo estable por pill, sin nodos Animated recreados en cada render.
  - Nombres de lista largos ya no pueden romper el layout: `numberOfLines`
    + ancho máximo con elipsis en todas las pills.
  - **Creación de listas resuelta**: no existía forma de crear una lista
    desde el mapa o Guardados (solo desde la ficha de un lugar). Un toque
    corto en "Listas" (antes no hacía nada) abre el panel "Añadir acceso",
    que ahora incluye "Nueva lista" con el mismo patrón ya usado en
    `save-to-list-sheet.tsx`.
  - Decisión de producto explícita: no se adoptó un árbol de carpetas
    ("como en la compu") — ni Apple Maps ni Google Maps organizan lugares
    guardados así, porque un lugar suele pertenecer a más de una categoría
    mental a la vez. El modelo de colecciones planas de `lib/collections.ts`
    ya es el patrón correcto.
- **`app/favoritos.tsx`**: nuevo control de "modo de vista" (Por lista /
  Por categoría) cuando ambos aplican — mismo dato, agrupado distinto,
  igual que las vistas de Notion o los álbumes/años de Photos. Se recuerda
  la elección entre sesiones (`AsyncStorage`).
- **Limpieza panorámica de títulos — sin excepciones**, tras varias rondas
  de corrección: se quitaron todos los títulos/eyebrows/subtítulos fijos
  que eran chrome redundante (duplicaban la tab bar o eran texto de
  "cómo usar esta pantalla"), en `favoritos.tsx` ("Tus guardados"),
  `historial.tsx` ("Menús"), `perfil.tsx` (nombre del negocio como
  título), `resenas.tsx` ("Actividad"), `cuenta.tsx` ("Perfil"),
  `menu.tsx` ("¿Cómo quieres empezar?"), `menu-composer.tsx` ("Arma tu
  menú"/"¿Así queda?" — ya había nav title chico que basta),
  `perfil-editar.tsx` ("Mi Patio"/"Editar mi lugar"), `soporte.tsx`,
  `plan.tsx`, `avisos.tsx`, `privacidad.tsx`. Se descartó la ruta de
  "cards de onboarding contextuales" (`lib/hints.ts`) por decisión
  explícita: en normal uso estos textos no vuelven a aparecer nunca: el
  botón `DEV · Onboarding` en `entrada.tsx` (ya existía) sigue siendo la
  única forma de repasar la introducción.
  **No tocado, a propósito** (categoría distinta, no chrome redundante):
  `entrada.tsx`/`fondero-acceso.tsx`/`onboarding.tsx` (wordmark de marca +
  tagline, protegido por ley en CLAUDE.md); `comunidad-acceso.tsx` (el
  texto cambia según si ya se mandó el correo — es feedback de la acción);
  páginas públicas por link compartido (`coleccion-publica/[id].tsx`,
  `foodie/[id].tsx`) donde no hay tab bar y el título es la única
  identificación de qué se está viendo.
- QA del corte: `npx tsc --noEmit` y `npx expo lint` verdes en cada paso.
- **Pendiente real, no resuelto en esta sesión:** los ~15 títulos grandes
  restantes que sí caen en la categoría "identidad real" quedaron sin
  auditar uno por uno (`coleccion/[id].tsx`, `guardar/[id].tsx`,
  `perfil-comunidad.tsx`, etc.) — no fueron señalados como problema y se
  dejaron fuera de esta pasada por tiempo, no por decisión de diseño.

## 2026-08-14 — Auditoría integral + correcciones puntuales

- Dos auditorías completas en paralelo a petición de Alejandro: QA estático
  (`qa-patio`) y consistencia visual contra `CLAUDE.md` (`design-system`).
  Ambas cubrieron `app/`, `components/`, `lib/` y `supabase/functions/`
  completos, no un diff puntual.
- **Ley huérfana corregida:** la regla "NO TOCAR el bloque de precio en
  `menu.tsx`" protegía un archivo que ya no contiene ese bloque —
  `app/menu.tsx` es hoy el selector "¿Cómo quieres empezar?". El precio del
  día real vive en `components/menu-composer.tsx`
  (`dayPriceField`/`dayPriceCurrency`/`dayPriceInput`, `fontSize 17/700`, no
  `22/900` como decía la ley vieja). `CLAUDE.md` actualizado para proteger la
  ubicación y estructura reales.
- **Bugs de guardado sin manejo de error corregidos:** `app/perfil-comunidad.tsx`
  (`save()`) y `app/resena/[id].tsx` (`submit()`) no tenían try/catch — si
  fallaba Supabase, el botón se quedaba en "Guardando…"/"Publicando…" para
  siempre sin avisar nada. Ambos ahora muestran alerta y liberan el botón en
  cualquier escenario de fallo.
- `usePatioDetailController.ts`: `Linking.openURL` (Cómo llegar) y
  `Share.share` (compartir ficha) ahora tienen `.catch()` — antes podían
  generar promesas sin manejar si no había Maps instalado o el share nativo
  fallaba.
- `app/resena/[id].tsx`: `pickPhoto` migrado de
  `ImagePicker.MediaTypeOptions.Images` (deprecado) a `['images']`, igual que
  ya usaba `perfil-comunidad.tsx` — mismo patrón en los dos únicos lugares que
  llaman `launchImageLibraryAsync`.
- Key `'@patio_user_role'` desduplicada: `app/perfil.tsx` y
  `useFonderoProfileController.ts` tenían el string hardcodeado en vez de
  importar `USER_ROLE_KEY` de `lib/entry-flow.ts` (que ya era la fuente real
  usada en `useFoodieAccountController.ts`). Ahora los tres importan la misma
  constante.
- **Borrado `lib/notifications.ts`** (130 líneas, cero referencias en el
  repo) — quedó reemplazado por `lib/community-notifications.ts` sin
  limpiarse en su momento.
- QA del corte: `npx tsc --noEmit` y `npx expo lint` verdes.
- **No tocado, requiere decisión de Alejandro (no son bugs, son deriva
  sistémica documentada vs. código real):** pesos de `fontWeight` fuera de la
  tríada 900/700/300 en cientos de sitios (`'400'`, `'600'`, `'800'`, `'500'`
  son en la práctica el sistema real, no excepciones puntuales); intensidades
  de `BlurView` sin relación consistente con la tabla de `DESIGN_SYSTEM.md`;
  paleta hardcodeada a mano en `bottom-tab-bar.tsx`, `preview.tsx`,
  `entrada.tsx`, `fondero-acceso.tsx`, `onboarding.tsx` en vez de leer
  `Colors`/`useTheme`; `Radius.card` real (18) vs. documentado (20);
  `noWidow()` sin aplicar en `privacidad.tsx` completo y algunos labels
  cortos; `app/soporte.tsx` reimplementa su propia fila en vez de reusar
  `SettingsRow`/`SettingsGroup`. Ver `docs/TASKS.md` para el detalle
  archivo:línea de cada uno — quedaron registrados ahí, no se corrigieron en
  masa porque son cambios visuales de alto volumen que ameritan que Alejandro
  decida si se actualiza la documentación o el código antes de tocar
  decenas de archivos.

## 2026-08-10 — Guardados directo y filtros Foodie canónicos

- Foodie usa una sola barra canónica de filtros en Mapa y Guardados:
  `components/foodie-filter-bar.tsx`. Ambas superficies comparten exactamente
  accesos persistidos, edición, alta/retiro, reordenamiento, rueda circular de
  categorías, rueda circular de listas, tiempos, sensibilidad y hápticos. La
  única diferencia entre pantallas es su posición vertical y la proyección del
  filtro sobre el conjunto correspondiente.
- Se eliminó temporalmente la biblioteca intermedia de colecciones. El tab
  Foodie abre `/favoritos` directamente; `/actividad` redirige por compatibilidad.
  `Todos`, `Menú hoy`, `Abiertos` y las listas personales se comportan igual en
  Mapa y Guardados porque ya no existen dos implementaciones.
- Guardados dejó de depender de fotos de stock y de letras sustitutas. Cada fila
  agrupa nombre + sello de identidad, platillo disponible y una línea compacta
  `ubicación · estrella rating`. Un punto verde sobre el icono comunica menú
  disponible; no se reutiliza como verificación. El precio global se retiró de
  la fila: Patio mantiene precio por platillo como fuente canónica.
- El panel de resultados de búsqueda ya no captura el gesto vertical desde toda
  su superficie. Sólo el grabber puede cerrarlo; el `ScrollView` conserva el
  desplazamiento. Con teclado abierto se une al borde superior del teclado y
  pierde radios inferiores; sin teclado aprovecha el espacio inferior y la tab
  bar se oculta mientras la búsqueda está activa. El conteo de resultados quedó
  como feedback secundario y se retiró `MEJORES COINCIDENCIAS`.
- QA del corte: `npm run typecheck`, ESLint de archivos tocados y
  `git diff --check` verdes. Metro recompiló y recargó el dev client físico sin
  error de runtime. La instalación limpia del simulador quedó detenida en su
  splash/onboarding, por lo que no se registra una captura visual falsa como QA.

## 2026-08-09 — Lenguaje contextual de pins y cierre directo de ficha

- El mapa dejó de usar puntos naranjas pulsantes, halos y marcas lapislázuli de
  QA. En `Todos`, cada Patio usa un marcador neutro de 26 pt con icono mínimo de
  categoría; bajo cualquier filtro/lista usa un punto uniforme de 10 pt; durante
  búsqueda, los matches usan un anillo naranja de 20 pt con núcleo de 6 pt.
- Ningún marcador tiene loop de animación. La jerarquía ahora depende del
  contexto de decisión, no de decoración o datos demo.
- El cierre por jalón de la ficha usa un umbral deliberado de 93 pt y se dispara al cruzar el
  umbral durante el gesto, sin esperar `onScrollEndDrag`. Da un háptico ligero y
  la ruta `patio/[id]` usa `slide_from_bottom` para que abrir/cerrar conserve la
  misma dirección espacial, en lugar del fade retardado.
- La ficha ahora se presenta como `transparentModal` con esquinas superiores de
  30 pt; el mapa permanece bajo ella y la silueta de tarjeta se conserva durante
  toda la transición vertical.
- El laboratorio `__DEV__` define 400 Patios para evaluar densidad y estabilidad;
  mientras se estabiliza AIRMap sólo 40 entran al mapa cotidiano. Están separados de los
  demos editoriales y todos usan categorías ordinarias: no
  simulan reparto ni tianguis y nunca forman parte de una carga de producción.
  Sus coordenadas se dispersan de forma pseudoaleatoria determinista alrededor
  de Polanco, evitando tanto la cuadrícula artificial como saltos entre recargas.
  Para no repetir el cierre nativo de AIRMap, no se montan 400 vistas. A distancia,
  cada celda muestra categoría dominante y conteo como superíndice Medium, secundario,
  sin medallón ni tracking. Al tocarla, el mapa encuadra las coordenadas reales
  de sus integrantes; el cúmulo se descompone progresivamente al cambiar de zoom.
  Tras contrastarlo con el patrón real de Airbnb, el conteo se retiró: la densidad
  se comunica por revelado progresivo, no por badges numéricos. También se retiró
  por completo el spinner de actualización del mapa: sugería lentitud sin aportar
  una acción ni representar necesariamente una espera real.
- Tocar un marcador ahora produce selección observable antes de navegar: háptico
  medio, inversión sólida a negro y apertura 145 ms después. El feedback
  mantiene idéntica la geometría del marcador —sin escala ni cambio de tamaño—
  para evitar el snapshot fantasma que podía aparecer en el borde izquierdo.
- Los marcadores de categoría incorporan una cola triangular mínima que ancla el
  símbolo a su coordenada. La prueba de 56 confirmó que los iconos no sustituyen
  clustering: a alta densidad debe agregarse por zoom y revelar categorías al
  acercarse.
- Se retiró la transformación del hero que abría una junta inferior al jalar.
  Una única foto estática vive detrás del `ScrollView` y se prolonga sólo para
  cubrir el overscroll; no existe una segunda imagen que pueda duplicarse. El
  contenido conserva su geometría normal, el inset automático sigue desactivado
  y el ancla requiere 93 pt reales.
- Delivery sin local y tianguis quedaron definidos en
  `docs/DISCOVERY_SEARCH_ARCHITECTURE.md`: zona de servicio sin domicilio
  privado para el primero; entidad contenedora + puestos hijos para el segundo.
- Las pruebas visuales de tianguis y zona de entrega fueron retiradas. Esos tipos
  se mantienen como arquitectura futura, pero el mapa actual conserva únicamente
  iconos de lugar hasta resolver jerarquía, zoom y operación a gran escala.
- Diagnóstico de estabilidad confirmado con crash log real del iPhone
  (`Patio-2026-08-09-141858.ips`): excepción `NSInvalidArgumentException` en
  `-[AIRMap insertReactSubview:atIndex:]` durante una transacción Fabric. No fue
  OOM ni backend. Se retiraron densidad/clusters experimentales y el árbol de
  `Marker` ahora permanece estable: filtros/viewport cambian `opacity` y
  `tappable`, no insertan o eliminan subviews nativas de AIRMap.

## 2026-08-09 — Guardar en listas sin salir de la ficha

- El bookmark de `app/patio/[id].tsx` ya no navega a `/guardar/[id]`. Al tocarlo,
  el Patio se guarda inmediatamente y aparece una hoja contextual desde abajo.
- La hoja confirma `Guardado`, permite añadir o retirar el Patio de varias listas
  y crear una nueva. Cerrarla, tocar el fondo o jalarla hacia abajo conserva el
  guardado general aunque no se elija ninguna lista.
- La interacción vive en `components/save-to-list-sheet.tsx`: filas y acciones
  conservan blancos táctiles de al menos 44 pt, selección con check + háptico,
  altura limitada y scroll interno. La ruta completa anterior se conserva por
  ahora para notas, estado personal y calificación, pero ya no es el destino del
  botón principal de la ficha.
- Refinamiento visual Tahoe/HIG: la hoja usa material translúcido y borde
  hairline; la lista permanece sobre superficie sólida. Nombre y conteo forman
  una sola unidad vertical estable dentro de filas de 60 pt. Se retiró el CTA
  negro inferior redundante: la selección persiste inmediatamente y `Listo`
  queda como acción compacta superior, además del gesto y toque exterior.

## 2026-08-09 — Diez accesos directos desplazables en el mapa

- La fila de filtros del mapa admite hasta diez accesos configurables y se
  desplaza horizontalmente con comportamiento nativo. En desarrollo se completa
  automáticamente con `Menú hoy`, `Abiertos` y ocho listas guardadas para poder
  evaluar la densidad real.
- `Todos` permanece como estado base al inicio. `Listas` queda anclado al borde
  derecho, fuera del scroll, con un velo de continuidad; conserva íntegra la
  rueda circular por presión y arrastre.
- `Todos` comparte ahora ese gesto circular: mantenerlo presionado y arrastrar
  recorre las categorías reales del inventario; un toque breve vuelve a `Todos`.
  La rueda derecha continúa reservada exclusivamente para listas personales.
- Ambas ruedas recuperan la física original de Listas: abren en 320 ms, animan
  en 180 ms y usan sensibilidad `2`. La pleca visual mide 34 pt y se centra en
  el blanco táctil de 44 pt. Al
  abrirse desde categorías, Listas desaparece y el panel ocupa el espacio entre
  Todos y el borde derecho. Al abrirse desde Listas ocurre lo inverso: desaparece
  toda la fila de accesos, la pleca ocupa `left: 16 / right: 84` y sólo queda el
  botón Listas a la derecha. El dock permanece montado hasta recibir el final del
  gesto, evitando que la pleca quede abierta. La rueda de
  Listas contiene sólo colecciones personales —`Todos` pertenece exclusivamente
  a la rueda de categorías—. La capa de marcadores está memoizada: abrir o
  recorrer la rueda no reconcilia otra vez las vistas AIRMap. Sólo 40 de los 400
  registros de estrés entran al mapa diario; el conjunto completo queda como
  laboratorio aislado. Los
  iconos del mapa quedaron homologados con `BUSINESS_TYPES` de `patio-smart`:
  flama/tacos, fast-food/antojitos, hoja/elotes, café/repostería, pescado/mariscos,
  vino/bebidas, libro/restaurante y cubiertos/fondita.
- Las cápsulas visuales miden 34 pt de alto, pero viven dentro de blancos táctiles
  efectivos de 44 pt. Se redujo ligeramente el padding horizontal para mejorar
  proporción sin sacrificar accesibilidad.
- Mantener presionada una cápsula entra a edición directa tipo Home Screen: cada
  acceso muestra `−` para desfijarlo sin borrar su lista, `+ Añadir` fija una
  opción disponible, se conserva el arrastre para reordenar y el dock derecho
  cambia temporalmente a `Listo`. El selector nunca ofrece accesos ya ocupados.
- El reordenamiento consulta el estado vivo de edición —no el valor inicial
  capturado por el gesto—. Cruzar el centro de la pill vecina la intercambia con
  feedback háptico. No se añade asa: el movimiento basta para comunicarlo. Por
  la izquierda el scroll ocupa el ancho completo y las pills salen por el borde
  físico; los 16 pt son inset inicial, no límite de recorte. `Listas` flota sobre
  el scroll en vez de reservar una franja: por la derecha cada pill pasa detrás
  e interpola su propia opacidad. No existe velo ni degradado sobre el mapa.
- El arrastre de reordenamiento usa sensibilidad `0.62`: requiere más recorrido
  del dedo que el desplazamiento visual de la pill para evitar saltar varias
  posiciones accidentalmente. El scroll normal fuera del arrastre no cambia.

## 2026-08-06 — Ficha con cierre por jalón y rueda circular de Listas

- La ficha de Patio (`app/patio/[id].tsx`) se cierra jalando hacia abajo
  estando arriba del todo (rebote del `ScrollView` sobre `PULL_TO_DISMISS_THRESHOLD`),
  regresando al mapa con la transición fade existente. No requirió cambiar a
  presentación modal: el fade ya configurado en el Stack hace que se sienta
  como revelar el mapa detrás.
- El filtro "Listas" del mapa (`app/explorar.tsx`) dejó de ser un dropdown con
  checkmarks: ahora es un botón de solo ícono, fijo al borde derecho de la
  fila de filtros. Mantenerlo presionado (sin soltar el dedo) revela una
  rueda de una sola línea — como el selector de velocidad 2x de Instagram o
  el diacrítico del teclado de iOS — que se recorre deslizando arriba/abajo
  sin levantar el dedo, con háptico por cada tick. Es circular (da la vuelta
  al llegar al final) porque el botón vive pegado arriba de la pantalla y no
  hay recorrido físico de dedo suficiente para listas largas sin loop.
- El filtro solo se aplica al mapa **al soltar el dedo**, no en cada tick del
  arrastre: aplicarlo continuamente re-renderizaba el mapa completo en cada
  cambio de índice y trababa/cerraba la app al deslizar rápido por muchas
  listas.
- Las pills "Menú hoy" / "Abiertos" (no "Todos", que queda fijo) se pueden
  reordenar manteniéndolas presionadas (modo jiggle, como iconos de iPhone) o
  reasignar tocándolas en ese mismo modo — el picker de reasignación ofrece
  los dos filtros base más cualquier colección guardada, así una lista
  guardada puede fijarse como acceso directo en la barra. Persiste en
  `AsyncStorage`.
- Los paneles flotantes de este flujo (rueda de Listas, picker de reasignar
  pill) usan fondo sólido (`t.surface`), no `BlurView`: el blur producía
  artefactos visuales (puntos negros) sobre el mapa en dispositivo real.
- En `__DEV__`, si no hay colecciones guardadas se siembran ~15 listas
  sintéticas automáticamente al abrir el mapa, para que la rueda tenga con
  qué probarse en cualquier dispositivo sin pasos manuales.

## 2026-08-02 — Auditoría transversal de padding y blancos táctiles

Se auditó `app/` y `components/` y se fijó el contrato semántico en
`docs/SPACING_AND_TOUCH_AUDIT_2026-08-02.md`. Los controles frecuentes de
navegación y acciones principales usan 44 pt; chips secundarios conservan
densidad cuando cuentan con separación suficiente. La ficha de Patio mantiene
alturas estables en medallas y una pleca social compacta.

## 2026-08-02 — Distribución de reseñas sin repost artificial

La reseña raíz deja visibles comentar, Me gusta y compartir. Compartir abre
directamente la hoja nativa, sin alerta ni selector intermedio, siguiendo el
patrón de Activity View de Apple.
Se retiraron el guardado individual y las visualizaciones públicas sintéticas:
guardar el Patio/colección expresa mejor intención, y alcance sólo se mostrará
cuando exista instrumentación real. Los comentarios mantienen una reacción
simple. Se excluye repost hasta que exista un feed real con seguidores. La
frontera Gratis/Pro y el ciclo de red quedaron en `docs/REVIEWS_AND_TRUST.md`.

## Ajuste 2026-08-02 · reseña cerrada por defecto

- La ficha renderiza sólo la reseña raíz. Ninguna respuesta —incluida la oficial
  del negocio— aparece hasta tocar `Ver N comentarios`.
- Al expandir se prueban burbujas de Foodies, respuesta oficial, respuesta entre
  personas, likes, preguntas, acuerdos, desacuerdos e hilos de 2–5 entradas.
- Todos los autores `demo-*` de los tres perfiles lapislázuli reciben conversación
  sintética determinista: variedad entre casos, estabilidad entre renders.

## Ajuste 2026-08-02 · conversación reconocible

- Las respuestas adoptan composición familiar de Facebook adaptada a Patio:
  burbuja, autor, hora, `Me gusta`, `Responder`, sangría y `Ver N respuestas`.
- Se eliminó `En respuesta a…`; `parent_reply_id` sigue siendo dato interno para
  notificación/moderación, no copy visible.
- El modelo visual ya usa un solo nivel real: comentario raíz y respuestas
  sangradas. `Responder` abre el compositor justo debajo de la conversación;
  una respuesta a otra respuesta permanece en el mismo grupo.
- El negocio usa nombre truncado a una línea + `checkmark.seal.fill`; desaparece
  la etiqueta textual `PATIO`, que se desplazaba con nombres largos.

## Corte 2026-08-02 · ficha Apple, tres demos e hilos

- Los tres demos lapislázuli están verificados: `demo-patio-2` concentra el caso
  negativo, `demo-patio-4` es positivo y recién abierto, `demo-patio-3` prueba
  nombre largo y conversación de alta participación.
- Verificación se movió a la derecha de la línea abierto/cerrado y usa
  `checkmark.seal.fill`; no compite con el título.
- Reseña raíz lleva estrellas y representa visita. Comentarios y respuestas no
  llevan estrellas. El hilo admite comentario raíz + un nivel de respuestas,
  con expansión voluntaria y sin cadenas de profundidad ilimitada.
- Barra social reagrupada por proximidad y blancos táctiles de 44 pt. Hero,
  medallas, Reseñar y datos prácticos también se corrigieron a 44 pt.
- Buscar deja visible la mitad superior del mapa; tap o drag ejecutan cierre
  completo de teclado, consulta y resultados.
- Arquitectura de conversación, antispam y moderación actualizada en
  `docs/REVIEWS_AND_TRUST.md`. Auditoría completa:
  `docs/PATIO_DETAIL_APPLE_AUDIT_2026-08-02.md`.

## Corte 2026-08-02 · prueba IA, verificación y reseñas depuradas

- En DEV, el botón `IA` del buscador activa una prueba funcional: interpreta
  lenguaje natural, expande familias culinarias, recupera menús relacionados y
  puede exigir `abierto ahora`. No narra `Entendí…` ni expone el procesamiento.
- En producción el mismo acceso continúa llevando a Patio Pro hasta conectar
  entitlement, Edge Function/modelo y consumo medible; no se presenta la prueba
  local como IA de producción.
- La barra superior de Buscar conserva posición, alto y radio entre reposo y
  edición; sólo cambia contenido/material glass para evitar el salto visual.
- Reseñas retiró republicar y compartir. Conserva responder, like y —sólo para
  demo— visualizaciones. Respuestas y respuesta oficial también reciben like.
- `isVerifiedBusiness` separa demos verificados y no verificados; la marca confirma
  identidad/control. Plan Gratis para negocio muestra `Negocio sin verificar` y
  Pro ofrece revisión, no una compra automática de reputación.
- La verificación usa `checkmark.seal.fill` nativo como sello fijo en superíndice
  derecho; no flota al final de nombres largos.
- Los hilos muestran una sola respuesta y revelan el resto al tocarlos.
- Pantalla Plan aplica `noWidow`, elimina el azul ajeno a Patio y vende sólo el
  delta de Pro. Se conservan dos niveles hasta que exista un tercer escalón de
  valor/capacidad medible.

## Referencia 2026-08-02 · Airbnb y estado de Metro

- Se tomó como referencia oficial Airbnb Summer Release 2026: resúmenes de
  reseñas con IA, comparación de guardados y asistencia con tarjetas accionables.
  Patio conserva mapa/ficha/listas como estructura; la IA vive dentro de ellas.
- Traducción documentada en `docs/DISCOVERY_SEARCH_ARCHITECTURE.md`.
- Metro reiniciado limpio en LAN y verificado en
  `http://192.168.100.141:8081` (`packager-status:running`). Dev-client:
  `exp+lafondita://expo-development-client/?url=http%3A%2F%2F192.168.100.141%3A8081`.
- El iPhone 15 Pro `Parco` fue detectado por CoreDevice como `unavailable`; debe
  desbloquearse y compartir la Wi-Fi de la Mac o conectarse por cable antes de
  que la Mac pueda lanzar `com.parcomx.patio` remotamente.

## Corte 2026-08-02 · auditoría sintética y venta de Patio Pro

- Datos reales dejaron de recibir likes o visualizaciones calculados desde IDs.
  Esas cifras sobreviven únicamente en autores `demo-*`; producción las oculta
  hasta tener tablas y agregación reales.
- `Abiertos` ya no incluye negocios sin horario. Una ficha sin horario semanal
  muestra `Sin horario` y no interpreta el campo legacy como disponibilidad.
- El buscador muestra una entrada compacta `IA` que lleva a Patio Pro. No simula
  todavía una respuesta inteligente.
- La oferta Pro adopta la estructura útil observada en X: beneficios primero,
  mensual/anual seleccionables, ahorro anual calculable, CTA único y renovación
  explícita. No se inventó un descuento temporal.
- Foodie Pro nombra la capacidad concreta `Búsqueda con IA en lenguaje natural`;
  Fondero Pro conserva `Cuenta de negocio verificada` bajo revisión real.
- Arquitectura completa y reglas de fuentes:
  `docs/DISCOVERY_SEARCH_ARCHITECTURE.md`.

## Corte 2026-08-02 · cierre del buscador, hilos compactos y Pro verificable

- Tocar el mapa durante una búsqueda cierra buscador, teclado, consulta y panel
  de resultados; el mapa vuelve a su estado normal.
- El campo activo dejó de decir `Platillo o lugar`; usa `¿Qué se te antoja?` y
  los resultados se presentan como mejores coincidencias.
- Toda reseña y toda respuesta sintética tienen autor. Las respuestas del negocio
  llevan la identidad del Patio; respuestas y reseñas admiten like.
- Los hilos muestran una respuesta inicialmente y revelan el resto bajo demanda,
  evitando que una conversación larga expanda toda la ficha.
- Patio Pro distingue dos productos: búsqueda conversacional para Foodies y
  cuenta de negocio verificada para Fonderos. Pagar permite iniciar el proceso;
  la marca sólo se entrega después de comprobar identidad/control del negocio y
  nunca certifica sabor, calidad ni reputación.

## Decisión 2026-08-02 · identidad técnica antes del lanzamiento

- La infraestructura actual usa identidades mezcladas y no debe llegar así al
  lanzamiento público. `quehayhoy.patio` queda como concepto/caso de uso, no
  como identidad propietaria definitiva del producto.
- Se deja como **P0 pre-lanzamiento** centralizar correo, Supabase, GitHub,
  Expo/EAS y Apple bajo una identidad neutral de Patio, con dos administradores,
  recuperación y 2FA documentados.
- Producto autoriza considerar un Supabase nuevo y retirar el actual. Eso no
  equivale a borrarlo ahora: antes hay que inventariar y migrar esquema, datos,
  Auth, Storage, Functions, secretos, redirects y templates; probar paridad y
  conservar respaldo/rollback.
- No borrar cuentas, proyectos, usuarios ni credenciales hasta completar el
  checklist P0 de `docs/TASKS.md`.

## Corte 2026-08-01 · ficha factual, reconocimientos y reseñas sociales

Este corte sustituye las decisiones anteriores sobre píldoras de distinción,
ubicación de la fecha de apertura y reseñas sin conversación.

- La ficha pública no renderiza `reason` ni copy editorial inventado. Nombre,
  categoría, zona, menú, reputación y datos operativos deben provenir de datos.
- Las distinciones dejaron de ser píldoras con textos como `Nuevo por aquí` o
  `Favorito del barrio`. Ahora son medallas circulares, discretas y acumulables.
- Las medallas actuales se derivan de señales: menú completo, reconocimiento de
  comunidad y diez años de trayectoria. Al tocar una, su explicación sustituye
  temporalmente —sin cambiar la altura— la pleca de información práctica.
- La pleca anterior al mapa tiene tres columnas estables: horario a la izquierda,
  métodos de pago centrados y año de apertura a la derecha. El horario conserva
  divulgación del calendario semanal.
- Las reseñas adoptan una barra social reconocible: comentario, republicación,
  like, visualizaciones y compartir. No se añaden verbos explicativos persistentes
  junto a los iconos; la semántica completa vive en accesibilidad.
- `Guardar reseña` no se incorpora por ahora: Patio ya guarda el lugar o lo
  organiza en una colección. Compartir una reseña sí tiene un caso de distribución.
- Republicaciones, likes y comentarios no prueban por sí solos que una afirmación
  sea cierta. Son señales de distribución y coincidencia; la verificación futura
  requiere identidad, unicidad por cuenta, visita/señal temporal y moderación.
- Los tres perfiles de QA principales son: negocio abierto con menú extenso,
  negocio reciente con reseñas críticas y negocio de nombre largo con reputación.
  Los demás datos sintéticos continúan disponibles.
- En el mapa estos tres perfiles usan azul lapislázuli `#26619C`, borde blanco y
  mayor tamaño para identificarlos durante QA. Es una marca exclusiva de desarrollo.

Validación: `npx tsc --noEmit`, ESLint y `git diff --check` en verde. El flujo se
recargó en el iPhone físico mediante Metro LAN.

## Corte 2026-08-02 · búsqueda mixta, horario honesto y reseñas inmutables

- La búsqueda resuelve nombres de lugar y platillos en el mismo campo. Nombre
  exacto, prefijo y coincidencia parcial del establecimiento tienen prioridad
  suficiente para no quedar enterrados bajo coincidencias de menú.
- Las tarjetas retiraron el giro de la superficie principal. Zona queda como
  contexto mínimo; reputación y distancia comparten la línea inferior.
- La pleca práctica usa apertura a la izquierda, pagos al centro y horario a la
  derecha.
- Horario distingue `Sin horario`, `Sin horario hoy`, `Cerrado hoy` y un rango
  válido. Nunca deriva horas ficticias de un valor parcial o inválido.
- Se retiró el icono informativo junto a Reseñas y el autor genérico visible
  `Foodie de Patio` en los hilos sintéticos.
- Una reseña publicada ya no se abre como editor. Otra visita crea una reseña
  nueva e inmutable; el MVP admite una por cuenta, Patio y día. Supabase usa
  `insert` en lugar de `upsert` y la
  migración `20260804_make_reviews_immutable.sql` elimina permisos cliente de
  actualización y eliminación, agrega `visit_date` e identifica cada reseña por ID.

Validación local: TypeScript, ESLint y `git diff --check` en verde. La migración
está creada en el repo, todavía requiere aplicarse al proyecto remoto.

## Corte 2026-08-01 · copy de antojo, distinciones y vigencia de menú

- El claim oficial permanece `¿Qué hay hoy? Saaaaaaabes.`; no se reemplazó de
  manera global. La superficie de búsqueda usa `¿Qué se te antoja?` y el campo
  enfocado `Platillo o lugar`, separando marca de instrucción contextual.
- La descripción real del negocio subió debajo de nombre, tipo y zona. La ficha
  dejó de usar un bloque genérico `Acerca de`; la apertura queda como metadato
  discreto al final (`Abrió en {año}`).
- Se introdujeron solo dos distinciones: `Favorito del barrio`, con hojas propias
  de Patio, y `Nuevo por aquí`, derivada exclusivamente de una apertura real en
  los últimos 120 días. No se añadieron estrellas ni equivalentes de Michelin.
- `Favorito del barrio` es un booleano explícito en los datos demo. En producción
  no debe inferirse hasta definir un umbral verificable de reseñas, guardados y
  confiabilidad.
- Se documentó la vigencia correcta: carta habitual permanente y menú variable
  de hoy. Un lugar con carta estable no debe pulsar `Activar` diariamente; la
  activación manual aplica al menú variable y la programación automática queda
  como capacidad futura de Patio Pro, con pausa y excepciones.

Fuente de arquitectura: `docs/MENU_INTELLIGENCE_AND_POSTER.md`. Fuente verbal:
`docs/design/foundations/IDENTITY_VERBAL.md`.

## Corte 2026-08-01 · antigüedad real y jerarquía de la ficha

Se corrigió en toda la experiencia pública la forma de comunicar la antigüedad
de un negocio. `patioJoinedAt` sigue siendo un dato interno posible, pero dejó de
renderizarse en Explorar y en la ficha: la fecha de alta en la plataforma no se
presenta como historia del establecimiento.

- Explorar conserva únicamente `Abrió hace poco` cuando existe una
  `businessOpenedAt` real dentro de los últimos 120 días; nunca muestra
  `En Patio desde…`.
- La ficha retiró la señal de antigüedad del encabezado. Si existe una fecha real
  de apertura, aparece al final en `Acerca de`, colapsada por defecto, como
  `Abrió sus puertas en {año}`.
- La sección no existe cuando falta la fecha o el valor no es válido.
- Todos los Patios locales y sintéticos usados en desarrollo incluyen ahora
  `businessOpenedAt`; se eliminó del copy sintético la frase administrativa
  `Parte de Patio desde…`.
- La decisión y la auditoría transversal de controles quedaron registradas en
  `docs/INTERACTION_CONTROLS_AUDIT_2026-08-01.md`.

Verificación: TypeScript, ESLint y `git diff --check` verdes.

## Corte 2026-07-28 · composición Apple, red y cierre de pasos duplicados

Se recompusieron como sistemas completos el perfil público, Guardados,
Colecciones, filtros de mapa, Actividad Fondero, Plan, Privacidad, Avisos y el
flujo posterior a publicar.

- Guardados y Colecciones son una sola pestaña: tarjeta principal para ver todos
  en mapa y tarjetas de colección con acceso directo al mapa. Los estados
  técnicos de visibilidad dejaron de competir en la superficie principal.
- El mapa conserva filtros rápidos y añade `Filtrar`, que revela categorías y
  colecciones en una segunda línea temporal.
- Regla de precio vigente: el precio pertenece al platillo junto al que aparece.
  `Precio único` salió del editor, perfil y póster.
- El perfil público agrupa identidad, menú, información práctica, ubicación y
  reputación. `Cómo llegar` vive dentro del grupo de ubicación; reseñas vive al
  final y muestra comunidad, reseña propia y una respuesta oficial del Patio.
- Actividad Fondero dejó de usar estadísticas sintéticas. Es una bandeja de
  acontecimientos con reseñas reales y una sola respuesta oficial, sin hilos.
- Avisos solicita verificación únicamente al activar una preferencia protegida.
  Privacidad explica que ocultar el perfil no elimina reseñas ya publicadas.
- Plan distingue Patio Gratis de Patio Pro próximo, sin simular cobro activo.
- Editar mi negocio dejó de forzar la paleta oscura y respeta el tema vigente.
- La confirmación de publicación ya no usa el icono de recuadro ambiguo.

Verificación: TypeScript, ESLint y `git diff --check` verdes. Supabase remoto
tenía aplicadas las migraciones hasta `20260802`. Se aplicó
`20260803_create_business_review_replies.sql` y se redesplegaron `read-menu` y
`send-publication-notifications`. La respuesta oficial usa un RPC restringido
que no permite al negocio editar la reseña original.

## Corte funcional cerrado · mapa, criterio y red

La definición operativa es: **un mapa vivo de comida donde guardas lugares,
organizas tu criterio y descubres el criterio de personas en quienes confías**.
La tesis de distribución es **ven por la herramienta, quédate por la red**.

Flujo Foodie implementado:

- Invitado: explora, busca y guarda localmente.
- Cuenta verificada: magic link, nombre + primer apellido y foto opcional.
- El nombre acepta letras, espacios, apóstrofe y guion; un cambio posterior queda
  limitado a 30 días y genera historial interno.
- Ninguna reseña es anónima: exige perfil completo y persiste ligada a usuario.
- Bookmark guarda inmediatamente con háptico. Organizar después permite nota
  privada, `Quiero ir`, `Ya fui` y una o varias colecciones.
- Colecciones: nombre, descripción, lugares y visibilidad privada/por
  enlace/pública. Las compartidas se publican a Supabase y generan deep link.
- Perfil público: foto, identidad editorial, colecciones públicas y follow.
- Una colección ajena puede guardarse en la biblioteca.
- El mapa contiene directamente Todos, Guardados, Con menú hoy, Abiertos,
  categorías y colecciones propias como capas.
- Perfil se agrupó en Cuenta, Perfil, Avisos, Privacidad, Plan y Ayuda.
- Avisos solo muestra controles funcionales; Ajustes de iOS aparece únicamente
  si el permiso está bloqueado.
- El detalle prioriza menú; el mapa bajó de tamaño y Cómo llegar es una cápsula
  compacta con símbolo del sistema y háptico.

Backend desplegado en migraciones 20260728–20260801: perfiles, follows,
colecciones, lugares de colección, listas guardadas, avatares, guardados
sincronizados, historial de nombre y reseñas verificadas.

Fuera por decisión de alcance: Notion, mensajes, feed algorítmico, rutas
avanzadas, tours, colaboración y monetización activa.

## Decisión guardada — búsqueda conversacional y Agente Patio

Se registró la necesidad de expresar un antojo completo como “quiero algo estilo
focaccia o club sándwich, rico y cerca del Metro Xola” y recibir recomendaciones
situadas sobre el mapa.

La dirección es un agente controlado, no chat abierto. El modelo traduce lenguaje
natural a intención estructurada; Patio resuelve candidatos mediante menús reales,
embeddings, ubicación, precio, horario, distancia y vigencia. Devuelve 3–5
opciones explicables y permite refinamientos breves.

La primera búsqueda útil permanece gratis porque genera demanda para la red.
Patio Pro puede incluir voz, conversación extensa, preferencias persistentes,
alertas semánticas y mayor frecuencia. Fuente detallada:
`docs/PRODUCT_EVOLUTION_ROADMAP_2026-07-18.md`.

## Sesión 2026-07-25 — cierre de giro, precios, jerarquía y panel de mapa

Feedback humano adicional cerró cuatro detalles:

- El giro visible queda como **Fondita**, sin “Fondita / comida corrida”. El
  perfil técnico continúa entendiendo menú del día, tiempos y carta, pero la
  etiqueta de alta expresa una sola categoría.
- Las secciones permanecen en mayúsculas. Jerarquía del editor revisada:
  pantalla 36/38, sección 18/22 bold, platillo 16/21 semibold y descripción 13.
  Los niveles se distinguen por tamaño, peso, espacio y mayúsculas, no únicamente
  por color.
- Los precios por platillo dejaron de ocultarse detrás de divulgación progresiva:
  ahora viven en la misma fila que el platillo. El precio global se llama
  **Precio único**, es opcional y vive después de las secciones dentro de
  “DETALLES DEL MENÚ”. La proximidad expresa correctamente qué objeto afecta
  cada control.
- La lectura visual asocia precio por renglón/columna, no promueve un precio
  individual a global sin evidencia y nunca concatena precios de variantes.

El panel de resultados del mapa desaparecía al soltar el gesto porque no tenía
animación de salida. Ahora sigue el dedo, decide por distancia/velocidad, vuelve
con spring si no alcanza el umbral y solo desmonta después de completar el slide.

Pendiente humano: probar en iPhone precios reales por platillo y minimizar el
panel con arrastre corto, arrastre completo y botón Ocultar.

## Sesión 2026-07-25 — QA humano: acceso, menú y confianza

El iPhone reprodujo el fallo real del magic link. Metro registró
`[auth] login callback url: null`: iOS/Expo había consumido la URL antes de que
`login-callback.tsx` la leyera y la pantalla volvía al inicio sin consultar la
sesión. El callback ahora recupera una sesión ya verificada y el boot DEV respeta
la sesión Fondero. Pendiente: repetir el enlace real con Metro.

La cámara mostrada por `expo-image-picker` es la interfaz nativa de iOS, no una
pantalla diseñada por Patio. Se declaró español como localización del binario;
esto requiere nuevo dev build y no cambia por Fast Refresh.

`read-menu` quedó desplegada con contrato de redacción canónica, separación
nombre/descripción, estructura de tiempos para fondita y precios improbables
marcados para revisión sin inventar correcciones. El precio general dejó de ser
el primer dato y bajó jerarquía en el póster. Publicar ofrece corrección explícita
que reemplaza el menú vigente del día.

También se agregó soporte guiado, SF Symbol de ubicación, limpieza de Lugares,
templates completos de correo y documentos de avisos, reseñas/confianza,
finanzas y glosario. TypeScript, ESLint y diff check quedaron verdes antes del
último ajuste puntual del callback; repetirlos al cierre.

## Sesión 2026-07-25 — reestructura panorámica tras revisión humana

Alejandro calificó el corte como **“medio me gustó”** y pidió guardarlo completo.
Esto significa que la dirección mejora y merece checkpoint, pero **no equivale a
aprobación visual final**. La siguiente sesión debe partir de este commit y de su
revisión en iPhone; no rehacer desde memoria ni presentar esta iteración como
cerrada.

Se corrigió la arquitectura de las secciones a partir del transcript, sin abrir
el simulador porque Alejandro pidió reservarse la revisión visual:

- Foodie queda en **Buscar / Lugares / Perfil**. “Actividad” dejó de ser una
  tarjeta de contadores y ahora organiza guardados por categoría; cada categoría
  puede activar o desactivar los Patios visibles en el mapa.
- Fondero queda en **Menús / Actividad / Perfil**. Publicar ya no compite como
  pestaña raíz: `Menú nuevo` abre un selector hijo con cámara, Fotos o escritura;
  reutilizar vive en el historial.
- Tocar un pin, resultado o fila abre directamente el perfil público. Se eliminó
  el resumen intermedio redundante con otro nombre, metadatos y botón “Ver”.
- La lista del mapa dejó de numerar negocios y presenta nombre, contexto,
  dirección, horario y precio con menor peso visual.
- La barra inferior permanece estable; se eliminó su encogimiento/ocultamiento
  parcial al hacer scroll.
- Publicar termina en **Ver en mi perfil** o **Compartir menú** con el share sheet
  nativo, sin el doble salto obligatorio publicación → póster → perfil.
- El perfil público evita repetir “Menú del día” y “Menú de hoy”, usa un marcador
  de ubicación reconocible e incorpora campana junto a compartir/guardar.
- Cuenta Foodie y Perfil Fondero exponen preferencias de notificación separadas.
  Hoy son recordatorios locales; las suscripciones por Patio y los avisos por
  publicación siguen necesitando backend.
- Actividad Fondero eliminó la gran tarjeta de vistas/promedio/reseñas
  sintéticas. Conserva la superficie de reseñas; los datos compartidos reales
  continúan pendientes.

Verificación deliberadamente limitada a `npm run typecheck`, `npm run lint` y
`git diff --check`, todos verdes. **No hubo QA de simulador en este corte.**

### Aprendido hoy

1. En Patio, “panorámico” significa modificar jerarquía, destinos y continuidad
   del flujo; no sumar botones o pestañas y después contabilizar el recorrido del
   simulador como si fueran cambios de producto.
2. Nunca cuantificar el trabajo por créditos, pantallas recorridas o tiempo de
   revisión. El reporte debe enumerar únicamente cambios observables.
3. Cuando Alejandro se reserva la revisión visual, implementar y verificar
   estáticamente. No consumir el turno en simulador ni atribuir aprobación humana
   inexistente.
4. El perfil público es el destino canónico de interacción. Mapa, búsqueda,
   compartir, notificaciones y publicación deben conducir a él sin fichas
   duplicadas.
5. No mostrar métricas sintéticas como propuesta de valor. Hasta tener eventos y
   backend, es mejor una superficie honesta y vacía que números convincentes pero
   falsos.

## Sesión 2026-07-24 — implementación y QA del núcleo Patio

Se ejecutó el bloque que antes estaba solo definido. Patio conserva la app
existente y ahora organiza sus dos lados alrededor de una navegación estable:
Foodie = Buscar/Actividad/Perfil; Fondero =
Publicar/Menús/Actividad/Perfil. Historial dejó de competir con reseñas y las
instrucciones persistentes se redujeron a estados o avisos contextuales.

La lectura de foto quedó endurecida de punta a punta. `read-menu` corrige el
contrato de precios, diferencia platillo de ingrediente/opción/variante, devuelve
confianza y motivos de revisión y obliga salida por JSON Schema. La imagen se
normaliza antes de enviarla, el runtime valida la respuesta y la revisión solo
subraya dudas reales. Extracción y versión publicada se registran localmente para
capturar correcciones. La Edge Function se desplegó en Supabase `lafondita`.

El menú ya conserva la misma verdad en revisión, póster y perfil: secciones,
descripciones, precio general y precios individuales. El póster es una única
vista dentro de Patio, admite menús largos mediante scroll, abre el perfil y
comparte `patio://patio/{id}`. No exporta imágenes ni ofrece formatos/impresión.
La pantalla posterior a publicar confirma que el menú ya está visible y conduce
al póster.

El perfil público muestra menú vigente, guardar/compartir, calificación y la
reseña/comentario local. Esto prueba la interacción, pero no pretende ser red
multiusuario todavía: follows, reseñas compartidas, vistas agregadas y
notificaciones de publicación siguen requiriendo tablas, RLS y entrega backend.

QA del simulador iPhone 17 Pro:

- `npm run typecheck`, `npm run lint` y `git diff --check`: verdes.
- Maestro `14-photo-menu-e2e`: foto real → extracción → revisión → publicación →
  póster, verde.
- Maestro `15-published-poster-profile`: recompensa → póster → perfil con menú y
  `$700`, verde.
- Maestro `13-foodie-review-profile`: comentario → publicación → reseña visible
  dentro del perfil, verde.
- Recorrido visual verificado en Buscar, Actividad, Perfil, Publicar, Menús y
  Actividad Fondero.

Siguiente validación humana mínima: abrir la dev build en el iPhone y publicar
una foto real de una de las primeras fonditas. Si ese recorrido se siente bien,
el siguiente bloque ya no es rediseño: es backend social y cohorte Polanco.

## Sesión 2026-07-24 — perfil, menú inteligente y póster

Alejandro cerró la prioridad de producto en tres superficies inseparables:
**perfil público, menú vivo y póster**. El perfil es la identidad y relación; el
menú es el contenido estructurado; el póster es adquisición fuera de Patio y debe
regresar al perfil mediante enlace o QR.

La auditoría del flujo vigente encontró cinco riesgos principales: el prompt de
`read-menu` contradice el contrato de precios; la respuesta se parsea como JSON
libre; no hay tipos para ingrediente/variante/opción, confianza o evidencia; las
correcciones no forman un conjunto de evaluación; y `preview.tsx` utiliza una sola
composición fija. Además, la ficha pública descarta las descripciones al convertir
el menú.

Se creó `docs/MENU_INTELLIGENCE_AND_POSTER.md`. La decisión técnica es empezar por
contrato, salida estructurada, ontología, validadores y revisión dirigida. El uso
no entrena automáticamente el modelo. Los vectores llegan para búsqueda
semántica, ejemplos similares y recomendaciones; no determinan la verdad del
menú.

El benchmark cambió la hipótesis económica. Perfil + menú vigente + póster canónico
permanecen gratis. La suscripción se prueba en $49/$99/$149 MXN al mes y la
hipótesis principal pasa a $99/mes o $990/año. Patio diversifica por etapas con
consumo IA, promoción local etiquetada, servicios de puesta en marcha y comisión
únicamente cuando exista una transacción real. Los fundadores reciben seis meses
de funciones completas.

Corrección posterior de Alejandro: el póster es una sola vista que vive en Patio.
No hay formatos por canal ni impresión en el MVP; compartir abre el mismo menú.
Las fotos también salen del camino crítico: primero identidad + menú y, después,
fotografía opcional, contextual y curada.

Este bloque quedó ejecutado y probado en la sesión posterior de la misma fecha.

## Sesión 2026-07-24 — definición de red, cold start y monetización

Alejandro confirmó por transcript que Patio se conserva y se termina mediante
cambios estructurales por sección. Onboarding, avisos iniciales y alta del negocio
quedan aprobados. La ficha pública evoluciona a perfil canónico tipo Instagram:
identidad estable, menú vigente, menús visibles, seguir/guardar, reseñas y
actividad. El mapa es descubrimiento; el perfil es la relación.

Se creó `docs/NETWORK_COLD_START_AND_MONETIZATION.md` como fuente de verdad. La
estrategia adopta `The Cold Start Problem` como ley de crecimiento: lado difícil =
negocios que publican, primera red atómica = diez negocios en una microzona
alrededor de Polanco, incorporación manual, QR/enlaces a clientes habituales y
expansión solo después de densidad real.

Decisiones económicas: el núcleo que alimenta la red permanece gratis. La
hipótesis de precio y mezcla de ingresos fue refinada en el corte posterior de
esta misma fecha. Las estadísticas avanzadas, automatización, IA y presentación
pagan; publicar, seguir y avisar a seguidores permanecen gratis.
“Quién vio tu perfil” se resuelve con datos agregados y seguidores, nunca con una
lista de visitantes. Un futuro alcance pagado a no seguidores debe ser local,
limitado y etiquetado como Promocionado; en iOS usaría In-App Purchase.

No hubo cambios de producto ejecutable en esta sesión. Orden acordado para el
siguiente bloque: navegación → perfil público → persistencia social →
Actividad/notificaciones → medición → suscripción.

## Sesión 2026-07-24 — bug "no puedo entrar" en TestFlight + rediseño email magic link

Alejandro reportó que en el build 47 de TestFlight, el botón "Entrar a Patio"
de la pantalla de entrada no responde — ni el efecto visual de presionado.
Sesión larga de diagnóstico en simulador que terminó en un callejón sin
salida — pero realmente informativo: lo que se reprodujo NO es el bug de
producción. Documentado en detalle para no repetir la misma investigación.

### Diagnóstico del botón — lo que se descartó

Con Maestro (tap por coordenada real, no por texto) se reprodujo un patrón
consistente en el **dev client** del simulador: en cold start, el primer
montaje de cualquier pantalla del Stack no entrega touches a sus
`TouchableOpacity` (ni el CTA con `BlurView` ni botones planos sin nada
raro), pero el mismo tap funciona perfecto si se espera ~15s tras el
arranque, o si se revisita la misma pantalla una segunda vez. Se probó y
descartó como causa: `BlurView`, Maestro como culpable (el elemento existe
en el árbol de accesibilidad con bounds válidos), el header dinámico de
`Stack.Screen`, el timing de `SplashScreen.hideAsync()`, el orden de montaje
de pantallas (se armó y probó una arquitectura boot→warmup→entrada que
tampoco lo arregló).

**El hallazgo real:** se compiló un build en configuración **Release** del
mismo proyecto (`npx expo run:ios --configuration Release`, sin Metro, bundle
optimizado — lo más parecido a TestFlight que se puede probar sin gastar un
build de EAS) y ahí el mismo tap respondió **de inmediato** en cold start,
sin ningún retraso. Conclusión: el retraso de varios segundos en el primer
touch es un **artefacto exclusivo del dev client** (bundle sin optimizar /
overhead de Metro), no algo que exista en producción. Se revirtió por
completo la arquitectura boot/warmup/entrada — `app/index.tsx` y
`app/_layout.tsx` quedaron exactamente como estaban antes de la sesión.

**Conclusión práctica:** el bug real de Alejandro en TestFlight sigue sin
explicación de código confirmada. Puede ser: instalación atorada (se
resuelve con forzar cierre o reinstalar desde TestFlight), un build viejo
cacheado, o algo específico del device que no se puede reproducir en
simulador. Antes de seguir cazándolo en código, pedir a Alejandro que:
1. Fuerce cierre + reabra la app y pruebe el botón otra vez.
2. Confirme en la app TestFlight que tiene el build más reciente instalado
   (no un botón de "Actualizar" pendiente).
3. Si sigue igual, borre la app por completo y reinstale desde TestFlight.

Alejandro pidió lanzar un build de todos modos para tener una versión fresca
que probar mientras hace ese triage — build lanzado al cierre de esta
sesión, ver abajo.

### Rediseño del email "Magic Link" — Apple HIG real

`supabase/templates/magic-link.html` se rediseñó en 3 rondas de feedback:
- v1→v2: logo oficial (wordmark real embebido como `data:image/png;base64`
  de `assets/images/logo-negro.png`, no había hosting público del asset),
  pesos de la firma de marca corregidos ("¿Qué hay hoy?" pesado 800 /
  "Saaaaaaabes." ligero 300 — antes al revés y en negritas ambas), CTA
  centrado en vez de alineado a la izquierda.
- v2→v3: Alejandro marcó que seguía "con mucha info" y que el bloque de
  copiar/pegar el link crudo metía fricción sin aportar ("se ve como
  código"). Se cortó el cuerpo a una sola línea, se eliminó por completo el
  bloque de URL cruda (el fallback ahora es humano: escribir a soporte, no
  pegar un link tokenizado), y se dejó de centrar todo el texto utilitario
  (solo el hero —logo/título/CTA/firma— va centrado; seguridad/soporte
  volvió a alineación izquierda, como se lee un correo real).
- Sigue **pendiente de pegar en el Dashboard de Supabase** (Authentication →
  Email Templates → pestañas Magic Link y Confirm signup, mismo HTML en
  ambas) — no tengo acceso al Dashboard desde aquí, es un paso manual de
  Alejandro. El archivo en el repo ya refleja el diseño final aprobado.

### Build de TestFlight

- **Build 48 enviado y aceptado por Apple** — `eas build -p ios --profile
  production --auto-submit` desde `rebuild/patio-final`, "Submitted your app
  to Apple App Store Connect!" (2026-07-24, ~14:5x). Sin ningún fix de código
  para el bug del botón (no hay uno confirmado todavía) — Alejandro lo pidió
  para tener un build fresco mientras hace el triage de device de arriba.
  Apple procesa 5-10 min antes de aparecer en
  https://appstoreconnect.apple.com/apps/6760884735/testflight/ios.

## Sesión 2026-07-23 — triage en vivo + HIG grouping en perfil/cuenta + Reseñas

Sesión en tres partes: (1) Alejandro confirmó/corrigió pendientes de la sesión
anterior por voz; (2) redisño de `cuenta.tsx`/`perfil.tsx`/`perfil-editar.tsx`
aplicando principios de grouping y status de Apple HIG, con una ronda de
feedback real que corrigió el resultado; (3) build de TestFlight (producción,
`--auto-submit`) lanzado al cerrar. Typecheck y lint verdes en cada punto de
cierre.

### Parte 1 — confirmaciones y triage (sin código)

- **Bug de guardado en historial (abierto el 22-jul): confirmado resuelto.**
  Cualquier menú que Alejandro guarda o crea se queda guardado.
- **Cámara/galería:** confirmado funcionando en dispositivo real.
- **GPS:** confirmado funcionando — marcar ubicación al crear/editar perfil
  Fondero no da problema (cobertura: happy path, permiso concedido).
- **Templates de email:** siguen pendientes de instalar en Supabase Dashboard,
  pero confirmado que no se descartan — son dos pestañas (Magic Link +
  Confirm signup), no una.
- **Rotar clave Anthropic vieja:** confirmado que sigue sin urgencia, al final.
- Hallazgo nuevo sin resolver: el campo NOMBRE del alta no valida longitud
  (backlog, no urgente).
- Detalle completo en `docs/TASKS.md`, ciclo 2026-07-23.

### Parte 2 — HIG real en perfil/cuenta (con una corrección de Alejandro)

**Primer pase:** se auditaron `cuenta.tsx`, `perfil.tsx` y `perfil-editar.tsx`
contra los principios de *grouping* y *status* de Apple HIG. Hallazgos reales:
tres implementaciones distintas de "fila de ajustes" para la misma cosa en el
repo (una sin caja de ícono, otra con caja neutra, otra con caja tibia); el
estilo `groupLabel` de `cuenta.tsx` existía en el código pero **nunca se
usaba** — los grupos no tenían título; el estado "menú publicado hoy" vivía
pegado a la dirección con un " · ", mezclando un indicador de estado en vivo
con un dato estático.

Se creó `components/settings-list.tsx` (`SettingsGroup` + `SettingsRow`) como
única fuente de ese patrón, y se reagruparon las tres pantallas por
**propósito** (Negocio → Preferencias → Ayuda → salidas de contexto), con el
status separado en un punto de color + texto propio, y la dirección movida
como subtítulo de "Editar mi negocio" (que es donde ese dato realmente vive).

**Corrección de Alejandro tras ver el resultado en el iPhone:** el último
grupo (Explorar como cliente/Cerrar sesión en Mi Patio; Publicar mi
menú/Cerrar sesión en Cuenta) se quedó sin título — inconsistente contra el
resto. Se agregó el label **"Cuenta"** a ambos, reciclando el nombre que ya
usaba `perfil-editar.tsx` para su propio bloque de correo + cerrar sesión, en
vez de inventar un cuarto término. Lección: agrupar por propósito no exime de
titular *todos* los grupos — un grupo sin nombre sigue leyéndose como relleno
suelto, aunque el contenido esté bien agrupado.

### Parte 3 — Reseñas: de panel embebido a pantalla propia

Alejandro pidió estadísticas (vistas + reseñas) visibles después de la
primera vez que se publica, inspirado en un video de Airbnb sobre cómo
categorizan sus reseñas. Antes de construir, investigación real: **no existe
backend para esto.** `lib/ratings.ts` guarda reseñas solo en el AsyncStorage
de cada teléfono (nunca llegan a Supabase, nadie más las puede leer) y no hay
ningún contador de vistas por fondita en ningún lado del código. Decisión de
Alejandro: construir la interacción completa con datos sintéticos ahora
(mismo patrón que `seedDemoHistory()`), migrar a datos reales cuando exista
el backend — nunca mostrar números inventados fuera de `__DEV__`.

Primer intento: panel embebido arriba de la lista en `historial.tsx`.
**Corrección de Alejandro:** "más que tener un espacio de reseñas dentro de
la pestaña de menús, sería hacer otro botón con reseñas" — pensado con HIG,
esto aterrizó en el patrón de Apple "Calificaciones y reseñas" del App
Store: resumen agregado arriba (vistas / promedio / total) + tarjetas de
reseña individuales abajo, en una **pantalla propia** (`app/resenas.tsx`),
no un widget dentro de una pestaña que ya tiene otro propósito. Se revirtió
por completo el panel de `historial.tsx` y se agregó una fila "Reseñas" al
grupo "Negocio" de `perfil.tsx`.

Las etiquetas de las reseñas sintéticas se movieron a `lib/review-tags.ts`
(antes vivían solo dentro de `app/resena/[id].tsx`) para que el generador
sintético (`lib/patio-stats.ts`) use exactamente el mismo vocabulario que el
flujo real de escribir una reseña — no dos taxonomías. La taxonomía
aspiracional que menciona el video de Airbnb (comida/porción/servicio/
precio/ambiente/accesibilidad) ya estaba registrada en
`docs/AIRBNB_TO_PATIO_SYSTEM.md` §D "Reseñas inteligentes" — no hizo falta
que Alejandro la reenviara.

### Lecciones de HIG que quedaron aplicadas (no solo documentadas)

1. **Todo grupo necesita nombre**, incluido el que contiene "Cerrar sesión" —
   agrupar visualmente no sustituye titular; un grupo sin label se lee como
   relleno aunque el contenido esté bien organizado.
2. **Status en vivo ≠ dato estático** — no compartir línea entre un indicador
   que cambia (¿publiqué hoy?) y un hecho fijo (dirección); cada uno vive
   donde tiene sentido leerlo.
3. **Un patrón, un componente** — cuando dos pantallas son "espejo" a
   propósito (Cuenta/Mi Patio), deben compartir el componente real, no una
   reconstrucción parecida; tres variantes divergentes de la misma fila es
   una señal de que faltaba extraer el patrón antes.
4. **Las reseñas son su propio destino**, no un widget adjunto a una pantalla
   con otro propósito — el patrón de referencia (App Store "Calificaciones y
   reseñas": resumen + lista) ya vive nativo en iOS y es la comparación más
   directa disponible sin copiar literal ningún control.

### Build

`eas build -p ios --profile production --auto-submit` lanzado al cierre de
esta sesión (buildNumber 46→47, incrementado por EAS). Motivo: Alejandro
quiere probar fuera de casa y mostrar el avance a otras personas — no
depende de un permiso nativo nuevo, es la primera vez que se agrupa un
bloque completo de UI desde el build anterior (economía de builds).

### Qué sigue

1. Confirmar resultado del build/submit y registrar en `docs/TASKS.md` →
   REGISTRO DE BUILDS.
2. QA en iPhone físico pendiente de la parte 1: magic link real, recorte de
   galería, blur del mapa (Alejandro los comprueba él mismo).
3. Instalar los templates de email en Supabase Dashboard (dos pestañas).
4. Backend real de vistas/reseñas sigue en backlog — ver `docs/TASKS.md`.

## Sesión 2026-07-22 — gobernanza de documentación + homologación Apple + fixes Fondero

Sesión larga, en dos mitades. Primera mitad: auditoría y limpieza de toda la
documentación del repo. Segunda mitad: en vivo con Alejandro en el iPhone
(dev build por cable, luego Metro por WiFi ya en el depa), corrigiendo UI real
del flujo Fondero a partir de su uso directo. Typecheck y lint verdes en cada
punto de cierre. Nada de esto está comiteado hasta el commit de cierre de esta
misma sesión (ver más abajo).

### Mitad 1 — documentación

- Auditoría de contenido completo (no solo fecha/nombre) de los 53 `.md` del
  repo, 3 agentes en paralelo. Resultado en `docs/DOCS_AUDIT_2026-07-22.md`.
  Hallazgos reales, no solo cosméticos: `PATIO_PRD.md` se autodeclaraba fuente
  de verdad estando superado por `PATIO_SYSTEM_MAP.md`; `IDENTITY_VERBAL.md`
  aprobaba `"Esto no es delivery."` como voz Patio siendo el ejemplo exacto que
  la ley anti-comparativo prohíbe; `ROADCONTROLLER.md` y `NEXT_SESSION.md`
  daban instrucciones ya resueltas; `AGENT_STATUS.md` con 5 semanas de atraso
  (por eso `/status` daba panorama viejo).
- 4 documentos legacy borrados: `docs/AGENT.md`, `docs/design/FLOW_V2.md`,
  `docs/design/PRODUCT_PRINCIPLES.md`, `docs/design/SCREENSHOT_INDEX.md`.
  `PATIO_PRD.md` archivado con banner (no borrado, se conserva como snapshot).
  `README.md` raíz reescrito (era boilerplate de Expo sin tocar).
- Dos agentes nuevos en `.claude/agents/`: `foodie-ops` (no existía dueño del
  lado Foodie) y `fondero-ops` ampliado con Edge Functions/migraciones, que ya
  eran su territorio de facto.
- **Hallazgo mayor:** el sistema tipográfico documentado en `CLAUDE.md` (SF Pro
  Display, pesos solo 900/300) no coincidía con el código real (`Fonts.brand` /
  Plus Jakarta en 40+ estilos, pesos reales 900/700/300). Se corrigió la
  documentación para reflejar lo ya shippeado — cero cambios visuales. De paso,
  `lib/theme.tsx` perdió `Type`, una escala tipográfica completa sin un solo uso
  real (confirmado por grep + `tsc --noEmit` verde).
- Color de botones homologado con cita textual de Apple HIG (`color.txt`):
  *"apply the app accent color to the background in prominent buttons...
  refrain from adding color to the background of multiple controls."* Regla:
  una sola acción de confirmación prominente por pantalla lleva el naranja: el
  resto neutro. Corrigió una inconsistencia real (`perfil-editar.tsx` tenía su
  botón de guardar en blanco).
- `supabase/templates/magic-link.html` rediseñado con la paleta vigente;
  corregida una violación de marca que llevaba tiempo ahí: `"¿Qué hay hoy?"` y
  `"Saaaaaaabes."` vivían separados (uno en el header, el otro en el footer) —
  la ley exige que vayan siempre juntos. Sigue sin instalarse en Supabase
  Dashboard (acción manual de Alejandro, no automatizable).

### Mitad 2 — fixes de UI en vivo (flujo Fondero)

Todo a partir de que Alejandro probó `menu-composer.tsx` y `historial.tsx`
en el device real:

- Pills de "Agregar sección": eran ruido permanente → revelación progresiva
  real (abre y cierra con un solo "+", antes solo abría). Secciones nuevas ya
  no nacen con nombre falso pre-llenado (`"SECCIÓN 6"`, `"MENÚ DE HOY"`) —
  nacen vacías con placeholder; la primera sección sugiere "PRIMER TIEMPO".
- Feedback de guardado homologado (haptic de éxito + check visual) entre
  `saveDraft`/`publish` del menú y `handleSaveAll` del perfil — antes solo uno
  de los dos daba alguna señal, y ninguno tenía haptic.
- Historial ganó **eliminar menú** (no existía en absoluto — ni local ni
  Supabase). Se quitó una fecha duplicada en el título por defecto de cada
  fila. Ícono del tab cambiado (`stats-chart-outline` → `receipt-outline`,
  coherente con "tus menús" en vez de leerse como analytics). Botón
  "+ Menú nuevo" agregado — primero se puso arriba a la derecha, Alejandro
  señaló que quedaba fuera del alcance del pulgar, se movió debajo del
  subtítulo. "Nombrar" → "Renombrar". Eyebrow "PUBLICACIONES" → "TUS MENÚS".
- `menu-editar.tsx`: cerrar/tache ahora regresa a `/historial`, no a `/menu`
  — aplica tanto a "Escribe tu menú" como a "Usa un menú anterior" porque
  ambas pasan por la misma pantalla.
- **Bug real corregido:** `saveDraft` podía fallar en silencio (catch vacío en
  `saveLocalMenu`) y la UI decía "Guardado" sin haber verificado nada.
  `saveLocalMenu` ahora devuelve éxito/fallo real; si falla, se avisa. **Sin
  confirmar con Alejandro si esto resuelve del todo el reporte original** —
  falta saber si el camino que falló fue Guardar o Publicar, con sesión real
  o en DEV.

### Qué sigue

1. Confirmar con Alejandro si el bug de guardado quedó resuelto o si necesita
   más diagnóstico (ver nota arriba).
2. Retomar la cola real de QA en iPhone: magic link, cámara/galería, GPS, alta
   v8 completa — quedó pausada por esta sesión de gobernanza + UI.
3. Instalar el template de email en Supabase Dashboard (manual, Alejandro).
4. Backlog anotado, no implementado: convertir los textos tipo kicker/hint
   fijos en hints temporales de primera vez (`lib/hints.ts` ya tiene el
   mecanismo, falta extenderlo a estas pantallas).

## Sesión 2026-07-20 — principios recuperados + horarios sistémicos

- `ESSENTIAL_DESIGN_PRINCIPLES.md` fue contrastado contra la transcripción oficial
  completa de WWDC17 802 y la HIG vigente. Se corrigieron dos distorsiones que afectaban
  decisiones reales: Mortimer pertenece a mental model, no a mapping; alineación y
  simetría cooperan, pero no son sinónimos.
- El editor semanal usa una composición bilateral por día: nombre y conector en la
  mediana, con ABRE/CIERRA en mitades idénticas. Las filas repiten la misma geometría.
- Días abreviados como `LU MA MI JU VI SÁ DO`; pills con texto ópticamente centrado,
  blancos táctiles de 44 pt y cero días comunicado solo por `0 abiertos`. La revisión
  renderizada detectó que el ancho anterior de 86 pt hacía chocar las cápsulas nativas:
  ahora cada hora reserva 104 pt, ABRE/CIERRA se conectan con `→` y la composición comparte
  una retícula bilateral: nombre y conector en la mediana, ABRE/CIERRA en mitades
  idénticas. El conteo de días + háptica confirman la selección. El popover compacto fue
  reemplazado por una ruleta nativa `spinner` dentro de una superficie centrada de 320 pt:
  apertura y cierre comparten exactamente marco, padding y eje, sin desplazamiento lateral.
- QA verde: TypeScript, ESLint, `git diff --check`, Maestro `13-alta-negocio` y
  `16-editar-perfil-negocio`. Capturas: `13-horarios.png`,
  `13-horarios-picker.png` y `13-horarios-picker-cierre.png`; las dos últimas verifican
  la geometría idéntica de apertura y cierre.
- Maestro también mueve la ruleta de apertura y verifica su autocierre tras 1100 ms.
- Pendiente humano: confirmar en iPhone físico la sensación final del nuevo selector centrado.

## Sesión 2026-07-20 — simetría real en horarios + enriquecimiento del 802

Sesión en vivo con Alejandro dirigiendo desde el iPhone (dev build por cable,
Metro por USB además del intento inicial por WiFi). Typecheck y lint verdes
al cierre.

### Cambios aplicados

1. **Editor de horarios** (`components/business-schedule-editor.tsx`):
   - Se quitó un `marginLeft: -8` que desalineaba el picker de hora respecto
     a su propia etiqueta ABRE/CIERRA (rompía el eje compartido — violación
     directa de Symmetry/Reflection del 802).
   - El remount que fuerza el cierre del picker compacto tras 1100ms de pausa
     ahora usa doble `requestAnimationFrame` + `Easing.out(Easing.cubic)` en
     vez de encadenar el fade-in en el mismo tick: evita que la animación
     arranque sobre una vista nativa que React todavía no montó (causa real
     del glitch reportado).
   - La fila ABRE/CIERRA pasó de "dos columnas izquierda-alineadas" a
     reflexión real: ABRE pegado al borde izquierdo de su columna, CIERRA
     pegado al borde derecho de la suya (`timeEditorEnd`, `timeLabelEnd`,
     `compactTimeEnd`) — el espacio vacío queda centrado entre ambos en vez
     de acumulado a la derecha de toda la tarjeta.
2. **`docs/design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md` reescrito**:
   los 12 principios traían solo el título de cada slide del WWDC17 802; se
   enriquecieron con el mecanismo real de la charla (parafraseado de la
   transcripción oficial, no solo las slides) — aeropuerto en Wayfinding,
   tablero del coche en Feedback, grifo de Mortimer en Mental Model, mesero
   de hamburguesa en Progressive Disclosure, diálogo de imprimir en 80/20,
   etc. Symmetry (3.12) documenta el caso ABRE/CIERRA como ejemplo resuelto.
   Nueva sección aclara qué es vigente hoy: Liquid Glass (WWDC25) es el
   material actual, cubierto por el skill `apple-design`; y se corrigió que
   "múltiplos de 8px" **no es una regla real de Apple** — es convención
   propia de Patio documentada en `CLAUDE.md`, no una cita de la HIG. Lo que
   Apple exige es alineación real entre componentes, no un múltiplo fijo.

### QA pendiente

- Confirmar en iPhone físico que la fila ABRE/CIERRA ya se siente en espejo
  y no descuadrada.
- Sentir de nuevo la animación del picker con el doble `requestAnimationFrame`
  (ajustar solo si se sigue viendo el glitch).

## Sesión 2026-07-19 (tarde) — pulido HIG del recorrido de primera vez

Sesión en vivo con Alejandro dirigiendo desde el iPhone (Metro por WiFi,
IP de la Mac ese día: `192.168.100.141`). Typecheck y lint verdes al cierre.
Maestro `02-onboarding` y `15-onboarding-fondero-notifications` verdes en
simulador iPhone 17 Pro con el copy nuevo; capturas revisadas visualmente.
Cambios sin commit al cerrar la sesión (los corre Alejandro).

### Decisiones de producto (con fuente HIG)

- **Foodie sin sesión, Fondero con correo** — confirmado contra HIG *Managing
  accounts* ("require an account only if core functionality requires it").
  No pedir sign-in a ambos lados.
- **Sin splash extra por rama** — HIG pide explicar el beneficio DENTRO de la
  vista de sign-in; `fondero-acceso` ya lo hace ("Tu menú, en un correo…").
  No agregar pantalla de bienvenida Fondero.
- **Ley global del switch de lado:** la puerta al otro lado vive en un solo
  lugar por lado, al FINAL de Cuenta / Mi Patio, en tinta neutra, agrupada con
  "Cerrar sesión" (las salidas de contexto viven juntas). Nunca en tab bar,
  mapa ni flujos primarios. Excepción: el escape de `fondero-acceso`.
- **Los 6 casos reales del Foodie** (oficina, explorador, referencia ambigua,
  pasó por enfrente, chisme, leal que compara) quedaron en la memoria
  `foodie_jtbd`. Tres incertidumbres: qué hicieron, en cuánto, qué tan lejos.

### Cambios aplicados

1. **Ruleta de horarios** (`components/business-schedule-editor.tsx`): el
   cierre tras 1100 ms ya no brinca — animación de confirmación fade+scale
   (90 ms salida / 140 ms regreso) sincronizada con el remount. Regla HIG
   Motion: "brevity and precision in feedback animations".
2. **Switch de lado** (`app/cuenta.tsx`, `app/perfil.tsx`): "Publicar mi menú"
   perdió el naranja y bajó a la última card junto a "Cerrar sesión"; Mi Patio
   quedó espejo exacto ("Explorar como cliente" + "Cerrar sesión").
3. **Onboarding verbal** (`app/onboarding.tsx`): arco por audiencias —
   escena 1 busca ("Qué hicieron, en cuánto y qué tan lejos queda. Sin
   preguntar: está en Patio antes de que llegues."), escena 2 cocina
   ("SI TÚ COCINAS / Publicar lo que preparas." — antes era ambigua),
   escena 3 puerta ("Pásale, aquí es." — "Entra por donde quieras" sonaba a
   albur). Títulos infinitivos gemelos que hacen eco con los dos CTA.
   Icono de publicar: storefront (antes restaurant = comer, lado equivocado);
   mismo símbolo que la puerta en Cuenta.
4. **Avisos** (`app/push-prompt.tsx`): texto y acciones abajo (misma anatomía
   y velo que la intro), escala editorial 40/900, título "Te avisamos qué hay
   hoy.", cuerpo "Solo un recordatorio a la hora de la comida. Sin spam, sin
   ruido." (honesto: sigue siendo recordatorio local). Columna de acciones
   compacta; murió el badge naranja flotante.
5. **Foto del menú HIG** (`app/foto-menu.tsx`,
   `lib/controllers/useFotoMenuController.ts`):
   - fuera `allowsEditing` de cámara (el recorte cuadrado mutilaba menús
     verticales; queda la confirmación nativa Repetir/Usar foto);
   - galería sin `requestMediaLibraryPermissions` (PHPicker no lo necesita);
   - cámara denegada → diálogo con Elegir de Fotos / Abrir Ajustes / Ahora no
     (antes saltaba a galería sin avisar);
   - "Cancelar" durante la lectura (antes no había salida);
   - diálogo de error con tercera opción "Ahora no";
   - ✕ de la revisión sale a Hoy — antes dejaba pantalla en blanco (bug).
6. **Maestro** (`maestro/flows/02`, `15`): aserciones actualizadas al copy
   nuevo. Ambos flujos verdes.

### QA pendiente en iPhone físico (además del listado del corte anterior)

- Sentir la animación nueva de la ruleta (ajustar 90/140 ms solo si se siente).
- Recorrido primera vez completo con el copy nuevo (botón DEV en portada).
- Foto de menú vertical sin recorte + Cancelar durante lectura + salidas de
  los diálogos nuevos.

## EMPIEZA AQUÍ — corte exacto 2026-07-19 · guardado remoto

> Esta es la especificación operativa vigente. Las secciones fechadas anteriores
> permanecen debajo como bitácora y no deben usarse para revertir este flujo.

### TL;DR vigente

Patio sigue en React Native/Expo, rama `rebuild/patio-final`. El baseline funcional
es `d0a5e8d`; este documento se publica en el commit de cierre inmediatamente
posterior. Al apagar, el worktree está limpio y la rama sigue sincronizada con
`origin/rebuild/patio-final`. El flujo nuevo fue probado en simulador y abierto en
el iPhone físico conectado.

La decisión panorámica cerrada es:

```txt
Portada
└── introducción visual
    └── intención
        ├── Ver qué hay hoy
        │   └── avisos opcionales → mapa Foodie
        └── Publicar lo que preparo
            └── correo → nombre → ubicación → horarios → pagos
                → guardar → celebración → primer menú
```

“Foodie” y “Fondero” siguen siendo nombres internos para arquitectura y QA. Nunca
son la pregunta ni las opciones visibles para la persona.

### Estado técnico comprobado al cierre

- `npm run typecheck`: verde.
- `npm run lint`: verde.
- `git diff --check`: verde.
- Maestro, ejecutado flujo por flujo en iPhone 17 Pro / iOS 26.3:
  - `02-onboarding.yaml`: introducción visual + puerta de intención;
  - `13-alta-negocio.yaml`: nombre + ubicación + horario + pagos + celebración;
  - `14-onboarding-fondero-route.yaml`: publicar termina en acceso por correo;
  - `15-onboarding-fondero-notifications.yaml`: explorar → avisos → mapa;
  - `16-editar-perfil-negocio.yaml`: horario y pagos en edición posterior.
- Dev build físico `com.parcomx.patio` lanzado por cable en
  `patio://onboarding` el 2026-07-19.
- Commit publicado: `d0a5e8d feat: refine onboarding and business setup flows`.
- `git status -sb`: `rebuild/patio-final...origin/rebuild/patio-final`, sin
  archivos modificados, staged ni sin seguimiento.
- GitHub CLI autenticado como `patioquehayhoy`; la credencial vive en el llavero
  de macOS y persiste después de reiniciar.
- La advertencia de Maestro sobre `picocli`/Java es de la herramienta. Un fallo
  intermitente `kAXErrorInvalidUIElement` apareció durante el crossfade; se evitó
  usando coordenada estable para saltar la introducción. No es un crash de Patio.

### Reinicio seguro de la Mac

Es seguro cerrar Codex, terminales, Metro, Simulator, Xcode y reiniciar. Nada del
avance vigente depende únicamente de un proceso o caché en memoria.

**Persistente y protegido:**

- código, assets y pruebas: baseline `d0a5e8d` publicado en GitHub; documentos de
  reinicio: commit de cierre inmediatamente posterior en la misma rama;
- acceso de GitHub CLI: cuenta `patioquehayhoy`, guardada en Keychain;
- `node_modules/`, `ios/`, `.expo/` y `supabase/.temp/`: ignorados por Git pero
  presentes en disco; reiniciar no los elimina;
- `.env`: existe, está ignorado y actualmente está vacío; no contiene una clave
  local que haya que rescatar antes de apagar;
- datos remotos en Supabase: no dependen de Metro ni del reinicio de la Mac;
- app, permisos y AsyncStorage del Simulator/iPhone normalmente sobreviven al
  reinicio. Sí se pierden si se desinstala Patio o se ejecuta “Erase All Content
  and Settings”; no hacerlo antes del QA de persistencia.

**Temporal y reconstruible:**

- el proceso Metro y el puerto `8081` se cierran al apagar;
- cachés de Metro/Expo se pueden regenerar sin perder código ni datos remotos;
- la IP LAN puede cambiar al reconectar la Mac al WiFi.

**Primer arranque después del reinicio:**

```bash
cd /Users/parco/Patio
git status -sb
gh auth status
npm run typecheck
npm run lint
npx expo start --dev-client --host lan
```

En el iPhone, abrir la dev build Patio y elegir el servidor de la Mac. Si no
aparece, obtener la IP nueva con `ipconfig getifaddr en0` y usar
`http://<IP>:8081`. Usar `--clear` solo si Metro muestra un bundle viejo o un error
de resolución; esa limpieza no afecta el código ni Supabase.

### Nomenclatura correcta

- **Introducción visual:** las pantallas botánicas que presentan Patio. En código
  la ruta conserva `/onboarding` por compatibilidad, pero en producto no se le
  presenta como un formulario de alta.
- **Puerta de intención:** elección por resultado: “Ver qué hay hoy” o “Publicar
  lo que preparo”. No preguntar “¿eres Foodie o Fondero?”.
- **Alta del negocio:** nombre, ubicación, horarios y pagos.
- **Avisos:** permiso contextual del camino de quien explora. No pertenece al alta
  del negocio.

### Arquitectura de entrada y rutas

| Responsabilidad | Fuente vigente | Contrato |
|---|---|---|
| Portada | `app/index.tsx` | Un CTA: “Entrar a Patio”. La intención no se pregunta antes de presentar el producto. |
| Introducción + intención | `app/onboarding.tsx` | Tres escenas botánicas; la última muestra dos resultados accionables. Cerrar/saltar avanza a esta decisión, no al mapa. |
| Persistencia de intención | `lib/entry-flow.ts` | `@patio_user_role` guarda `foodie`/`fondero`; `onboarding_done` marca introducción terminada. Un parámetro explícito gana a un valor histórico. |
| Camino explorar | `app/push-prompt.tsx` | Explica el beneficio, permite activar u omitir y siempre termina en `/explorar`. |
| Camino publicar | `app/fondero-acceso.tsx` | Omite avisos; pide correo y continúa por magic link. Si la persona cambia a explorar desde aquí, ve primero el contexto de avisos. |
| Alta negocio | `app/patio-smart.tsx` | Cuatro pasos operativos y celebración. “Patio Smart” no aparece en copy visible. |
| Magic link | `app/login-callback.tsx` | Si falta setup, `/patio-smart`; si existe, `/menu`. Nunca caer al mapa por un fallo de hidratación. |

No volver a mezclar introducción, permiso, rol y alta en una secuencia universal.
Cada pantalla pertenece a una rama y debe prometer únicamente lo que esa rama hace.

### Alta del negocio — contrato cerrado

1. **Nombre.** Label persistente `NOMBRE`; sin ejemplo que actúe como etiqueta.
2. **Ubicación.** Opción de usar ubicación actual + dirección manual. La dirección
   permite avanzar aunque el geocodificador falle temporalmente.
3. **Días y horarios.** Presets, siete estados binarios y hora editable por día.
4. **Pagos.** Selección múltiple: efectivo, transferencia y tarjeta. Se exige al
   menos una opción; no se piden números de tarjeta ni datos bancarios.
5. **Celebración.** El nombre del negocio vive en el centro geométrico exacto; la
   instrucción y los CTA quedan abajo. Primaria: “Crear mi primer menú”. Secundaria:
   “Editar datos”.

Se guardan nombre, dirección/coordenadas disponibles, horario semanal y tres
booleanos de pago. Descripción, giro, especialidades y relato con IA quedan fuera
del alta inicial. No explicar esa decisión interna dentro de la UI.

### Componentes canónicos: no duplicar

- `components/business-schedule-editor.tsx`
  - se usa en `app/patio-smart.tsx` y `app/perfil-editar.tsx`;
  - contiene presets, días abiertos/cerrados y `DateTimePicker` compacto;
  - conserva horas al cerrar/reabrir un día;
  - tras 1100 ms sin movimiento remonta el picker para confirmar el valor y cerrar
    el popover nativo.
- `components/business-payment-selector.tsx`
  - se usa en alta y perfil;
  - presenta las mismas tres opciones, estados y accesibilidad;
  - naranja solo en borde/icono/check seleccionado.

Ley: alta y edición posterior importan estos componentes. No copiar su JSX a otra
pantalla ni reconstruir una variante “parecida”. Si cambia la interacción, cambia
el componente compartido y se vuelve a probar en ambos contextos.

### Persistencia

- `lib/smart-setup.ts` conserva el tipo histórico `SmartSetupResult`, pero el flujo
  actual ya no invoca relato libre ni extracción IA.
- `saveSmartSetup()` actualiza `fonditas.nombre`, `direccion`, coordenadas cuando
  existen, `horario_semanal`, `pagos_efectivo`, `pagos_transferencia` y
  `pagos_tarjeta`.
- `app/patio-smart.tsx` refleja también nombre, dirección, horario y pagos en
  `lib/menu-store.ts` para continuidad local inmediata.
- `useFonderoProfileController` conserva Supabase + estado local + dirty state; el
  editor visual recibe `semanal`/`setSemanal` y los setters de pago.
- El primer nombre no debe activar por accidente el candado de 15 días. Ese control
  pertenece a cambios posteriores del perfil.

### Avisos: promesa actual y límite real

- La pantalla visible dice “Te avisamos si hay.”, pero el cuerpo explica la
  capacidad real: un recordatorio a la hora de la comida para revisar guardados.
- Hoy `lib/notifications.ts` programa preferencia/recordatorio local. **No existe
  todavía push remoto disparado cuando un negocio publica.**
- No escribir “te avisamos cuando publiquen” hasta tener tokens remotos, guardados
  sincronizados, evento de publicación, APNs/backend y pruebas reales.
- Activar u omitir avisos debe terminar en el mapa. Publicar un negocio no debe
  atravesar esta solicitud de permiso.

### Fundamentos visuales y verbales aprendidos

1. **Diseñar el recorrido, no el link.** Antes de cambiar una pantalla, recorrer
   todas sus entradas, salidas, permisos, teclado, regreso y estado persistido.
2. **La pantalla funciona sin el chat.** Nunca mostrar frases como “los detalles
   pueden esperar”, decisiones de backlog ni explicaciones para el equipo.
3. **Cero viudas.** Ningún título, párrafo, ayuda, alerta o CTA deja una palabra
   sola al final. Copy estático pasa por `noWidow()` y se revisa en dispositivo.
4. **Resultado antes que rol.** Las personas eligen lo que quieren hacer, no una
   taxonomía interna de producto.
5. **Una pregunta por paso.** Nombre, ubicación, horario y pagos tienen propósito
   propio. No pedir relato para después volver a pedir los mismos datos.
6. **Tinta neutra, naranja como orientación.** Primarias en negro/blanco. Naranja
   en navegación superior, progreso actual, selección y confirmación.
7. **Control junto al dato.** La hora se edita al lado del día; no abrir un sheet
   adicional alrededor de un picker que ya tiene su propio contexto.
8. **Jerarquía geométrica.** Cuando el nombre es la celebración, se centra respecto
   a toda la pantalla, no respecto al espacio sobrante entre header y botones.
9. **Teclado sin secuestro.** `keyboardDismissMode="interactive"`, insets
   automáticos, scroll que lo cierra y tecla Return que avanza cuando corresponde.
10. **Identidad en fotografía, ritmo y voz.** Los controles básicos permanecen
    familiares; Patio se expresa en la composición botánica, el contraste y el
    lenguaje, no inventando controles difíciles de aprender.

### Apple HIG — extracción aplicada, no decoración

Fuentes oficiales consultadas el 2026-07-19:

- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines)
- [Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding)
- [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)
- [Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)
- [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- [Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)
- [Asking permission to use notifications](https://developer.apple.com/documentation/UserNotifications/asking-permission-to-use-notifications)

| Guía de Apple | Aplicación concreta en Patio |
|---|---|
| Jerarquía, armonía y consistencia con la plataforma | Botones compactos, navegación reconocible y controles nativos; la marca no compite con la tarea. |
| La introducción debe ayudar a empezar, no convertirse en burocracia | Introducción visual breve y puerta de intención; el alta pide solo datos operativos. |
| Un placeholder desaparece al escribir; una etiqueta separada conserva el propósito | Label persistente `NOMBRE` y `DIRECCIÓN`; placeholder solo ayuda con formato. |
| Usar el teclado apropiado, secuencia de foco lógica y Clear cuando aporta | Email usa teclado de correo; campos cortos; Return avanza; `clearButtonMode` durante edición. |
| Pickers sirven para valores compuestos o listas medianas/largas; listas cortas pueden usar botones | Hora usa picker del sistema; días, presets y pagos usan opciones directas visibles. |
| Componentes táctiles cómodos y reconocibles | Targets mínimos cercanos o superiores a 44×44 pt; back/cierre tienen hit area propia. |
| Pedir permisos cuando el beneficio es comprensible | Notificaciones solo después de elegir explorar y ver la promesa; ubicación dentro del paso que explica el mapa. |
| Layout adaptativo y Dynamic Type | Safe areas, scroll, `maxFontSizeMultiplier`, push-out/noWidow y QA con tamaño de texto máximo. |

No copiar una captura de Apple. Aplicar el principio y conservar la identidad Patio.
“Apple-like” aquí significa: jerarquía clara, controles familiares, contexto justo,
feedback inmediato, accesibilidad y ausencia de pasos administrativos inútiles.

### QA pendiente real

1. **iPhone físico:** sentir el cierre automático de la ruleta tras 1100 ms. Ajustar
   solo si impide cambiar hora y minutos; rango sugerido de prueba: 900–1400 ms.
2. **Ubicación física:** aceptar/denegar permiso, reverse geocode, dirección manual
   y precisión del pin.
3. **Magic link real:** publicar → correo → callback → alta → menú.
4. **Persistencia real:** cerrar/reabrir app y comprobar horario/pagos en perfil y
   ficha Foodie.
5. **Avisos:** validar diálogo nativo en instalación limpia. El simulador ya tenía
   permiso y por eso Maestro marcó “Permitir” como opcional/no encontrado.
6. **Push remoto por publicación:** sigue pendiente de backend; no confundir con el
   recordatorio local actual.
7. **QA nativo restante:** cámara, galería, lectura IA real, póster/share, Maps y
   manejo de red sin conexión.

### Próximo paso recomendado

Recorrer en el iPhone físico, en este orden y sin abrir nuevas features:

1. `Entrar a Patio → Ver qué hay hoy → Ahora no/Activar avisos → mapa`;
2. reinstalación o limpieza de estado → `Entrar a Patio → Publicar lo que preparo`;
3. magic link → nombre → ubicación → fin de semana → mover hora → pagos → guardar;
4. `Mi Patio → Editar mi negocio` y comprobar que horario/pagos son idénticos;
5. crear el primer menú y publicar.

Registrar solamente fallos reproducibles con pasos, resultado real, resultado
esperado y captura. Corregirlos en el componente/fuente responsable; no maquillar
la pantalla consumidora.

## Archivo anterior — corte 2026-07-16

### TL;DR

Patio ya es un MVP funcional en React Native/Expo. La rama activa es
`rebuild/patio-final`, HEAD local `efdbddd`. Los recorridos principales pasaron en
simulador y el código está sano. No reconstruyas pantallas, no retomes Figma Make y
no abras features nuevas: el siguiente bloque es infraestructura externa + QA nativo.

### Estado verificable

- Worktree limpio al entregar este handoff.
- `npm run typecheck`: verde.
- `npm run lint`: verde.
- `npx expo install --check`: verde.
- Expo alineado de `54.0.35` a `54.0.36`.
- `git diff --check`: verde antes del commit.
- Commit local nuevo: `efdbddd chore: preparar Patio para QA nativo`.
- El push de `rebuild/patio-final` falló por falta de autenticación GitHub; el commit
  solo existe localmente hasta que Alejandro haga login/push.
- `npm audit` reporta 19 vulnerabilidades moderadas transitivas. No ejecutar
  `npm audit fix --force`: propone Expo 57 y sería una migración mayor fuera de scope.

### Lo que ya quedó resuelto

- Warning `Unsupported dashed/dotted border style`: removidos los dos estilos fuente
  en `app/patio/[id].tsx` y `app/resena/[id].tsx`.
- Antigua `EXPO_PUBLIC_ANTHROPIC_API_KEY`: eliminada del `.env` local.
- Estado temporal `supabase/.temp/`: eliminado del índice y agregado a `.gitignore`.
- Métricas ficticias `312 vistas` / `+18%`: no existen en el código actual.
- Documentación operativa actualizada: `HANDOFF`, `STATE`, `TASKS`, `NEXT_SESSION`.

### Bloqueos que requieren a Alejandro

1. **GitHub:** autenticar y ejecutar `git push -u origin rebuild/patio-final`.
2. **Anthropic:** revocar/rotar la clave antigua que estuvo expuesta como pública.
3. **Supabase:** `npx supabase login`; guardar la clave nueva como
   `ANTHROPIC_API_KEY`; desplegar `read-menu`.
4. **iPhone físico:** magic link, cámara/galería, foto IA, GPS, publicación,
   póster/share, push y apertura de mapas.
5. **Distribución:** build/TestFlight nuevo solo tras cerrar ese QA y con autorización.

### Orden de continuación para Claude

1. Verificar rama `rebuild/patio-final` y HEAD `efdbddd`.
2. Ayudar a Alejandro con GitHub/Supabase sin imprimir secretos en consola o docs.
3. Ejecutar el QA nativo como un solo recorrido; registrar únicamente fallos
   reproducibles con pantalla, pasos y resultado esperado/real.
4. Corregir esos fallos sin refactors laterales.
5. Repetir typecheck, lint y Expo check; actualizar esta sección al cerrar.

### Reglas que no se negocian

- Leer `CLAUDE.md` y `docs/ROADCONTROLLER.md` antes de tocar código.
- No modificar ni parafrasear `Saaaaaaabes.`.
- No usar “Foodie” o “Fondero” en copy visible.
- No tocar el bloque de precio protegido del editor.
- No convertir Patio en delivery, reservas, pedidos o marketplace.
- No retomar Figma Make como herramienta de producción.
- No ejecutar build EAS ni TestFlight sin autorización de Alejandro.

## Estado vigente — 2026-07-16 (limpieza autónoma previa a QA)

- `npm run typecheck` y `npm run lint` pasan.
- Retirados los dos bordes `dashed` que originaban el warning nativo.
- Retirada del `.env` local la antigua `EXPO_PUBLIC_ANTHROPIC_API_KEY`.
- No hay métricas hardcodeadas `312 vistas` / `+18%` en el código actual.
- `supabase/.temp/` queda tratado como estado local, no como fuente versionable.
- El CLI de Supabase no tiene sesión: desplegar `read-menu` requiere `supabase login`.
- La clave antigua debe rotarse antes de guardar la nueva como secreto servidor.
- El siguiente bloque real es QA en iPhone: magic link, cámara/galería, foto IA, GPS,
  publicación, póster/share, push y mapas.

## Estado vigente — 2026-07-13 (QA en device + 2 rondas de diseño global)

Sesión de QA en vivo: Alejandro probó en iPhone por WiFi (Metro) y dio feedback en
dos rondas; todo se corrigió en caliente con Fast Refresh. Typecheck y lint verdes.

### Leyes de diseño dictadas (ya aplicadas y documentadas)

- **Todo lo accionable vive abajo** — cero botones flotantes arriba; buscador + mic
  junto a la tab bar en el mapa.
- **Tab bar liquid glass**: se ENCOGE al scrollear (escala 0.82 + baja 12px), no
  desaparece. El mecanismo vive en `lib/tab-bar-visibility.tsx` + interpolaciones
  en `components/bottom-tab-bar.tsx`.
- **Acciones secundarias detrás de `···`** — homologado en composer e historial
  (Editar y usar / Nombrar; el lapicito murió).
- **Densidad HIG**: regla nueva en CLAUDE.md — el aire vive ENTRE grupos.
- **Botones HIG**: cápsulas que abrazan su contenido; nada full-width invasivo.
  Filas tocables = 56pt en ambos lados.
- **Corazón = guardar** en toda la app (tab bar incluida).
- **"Cerrar sesión"** siempre — "Salir del modo Fondero" eliminado.

### Cambios funcionales de la sesión

- **Precio del día**: campo compacto de primera clase en el composer; se guarda en
  `secciones[0].precio`; explicación del modelo (día + a la carta) como hint de
  una sola vez (`fondero_precio` en `lib/hints.ts`). Sale en el póster arriba-derecha.
- **Cadena de foco en captura**: platillo → descripción → siguiente platillo (el
  precio fuera de la cadena; cambia poco). El teclado ya no se cierra.
- **Guardar cambios ≠ Publicar**: guardar (borrador local) y publicar como cierre
  del scroll, en cápsulas.
- **Chips de sección sugeridas** por giro, con equivalencia canónica
  ("PRIMER TIEMPO" ≡ "1ER TIEMPO", `canonicalSeccion` en menu-store).
- **Póster reestructurado**: fecha+nombre / precio arriba-derecha / menú sin label
  redundante / firma sutil light sin logo. Círculo fantasma (spacer con fondo) fuera.
- **Guardados con filtros**: chips Todos / Con menú hoy / categorías reales.
- **Buscar en mapa abre lista "Cerca de ti"** de inmediato; botón mic (dictado del
  teclado iOS; el agente de voz real sigue en backlog Pro).
- **Cuenta y Mi Patio rejerarquizados** en cards espejo; redundancias fuera.

### Pendientes que dejó la sesión

- Drag & drop de platillos: Alejandro autorizó skip si es complejo; queda en radar.
- Filtros de Guardados v2: jerarquizar según "mapa vectorial" del foodie.
- Fricción/ceremonia para volverse Fondero (bloque 5) y agente de voz (Pro).
- Sigue el BLOQUEANTE externo: desplegar `read-menu` + rotar clave (ver 2026-07-10).
- Warning en log: "Unsupported dashed/dotted border style" — cazar el borde punteado.

## Estado vigente — 2026-07-10 (cierre local comprobado en código)

Leer esta sección primero. La bitácora histórica debajo conserva contexto, pero ya
no define la estrategia activa.

### Decisión de producto

- Figma Make deja de ser la herramienta responsable de terminar Patio.
- `v01` y `v02` se conservan únicamente como referencias visuales y de ideas.
- El intento `v03` de Figma Make no se incorpora al repo: produjo una galería de
  cuatro pantallas técnicamente completa, pero visualmente genérica y ajena a Patio.
- Patio Vivo sigue siendo la verdad funcional.
- La reconstrucción final se hará en React Native/Expo, sobre una línea separada,
  reutilizando controllers, servicios, Supabase, persistencia y activos existentes.

### Método aprobado

1. Auditoría corta y ejecutable de arquitectura, datos, flujo y salud técnica.
2. Fijar contratos de comportamiento antes de reemplazar UI.
3. Reconstruir una pantalla maestra en una versión separada.
4. Revisión visual de Alejandro.
5. Solo después de aprobación, propagar el sistema al resto.

No volver a generar veinte pantallas antes de validar el ADN visual. No traducir
Figma Make literalmente. No refactorizar backend estable por motivos visuales.

### Baseline técnico verificado el 2026-07-10

- `npm run typecheck`: verde.
- `npm run lint`: verde.
- `npx expo install --check`: verde; patches Expo alineados.
- Exports iOS y Android: verdes.
- `lib/vision.ts` invoca `read-menu`; la clave Anthropic vive del lado servidor.
- Maestro comprobó detalle y publicación completa hasta póster/Compartir.
- `credentials.json` fue retirado del índice de Git e ignorado.
- QA nativo vigente: magic link, cámara/galería, GPS, compartir, push y mapas.

### Único bloque externo para lectura IA

Seguir `supabase/functions/README.md`: desplegar `read-menu`, guardar
`ANTHROPIC_API_KEY` como secreto y rotar la antigua clave pública. El código local
está terminado, pero la lectura de fotos no debe declararse operativa en producción
hasta completar ese despliegue y probar una fotografía real.

### Primera frontera de reconstrucción

Se conserva:

- `lib/controllers/`, `lib/db.ts`, `lib/auth.ts`, `lib/patios.ts` y servicios.
- esquema Supabase y modelos funcionales actuales;
- assets, marca, paleta y comportamiento real de los flujos.

Se puede reemplazar gradualmente:

- composición de pantallas;
- navegación visual y componentes compartidos;
- tokens, jerarquía, estados visuales y motion.

La primera pantalla maestra será Entrada o Explorar, elegida tras cerrar el contrato
visual mínimo. Patio Vivo debe permanecer recuperable durante todo el trabajo.

## Estado vigente — 2026-07-07 (QA en device + plan de 4 frentes hacia MVP lanzable)

Leer esta sección primero. Abajo es bitácora.

### Contexto de la sesión

Alejandro recorrió la app completa en su iPhone (dev build reinstalada por cable hoy; la anterior ya no estaba). Dio DOS tandas de feedback por transcript de voz + screenshots. Se arreglaron muchas cosas (lista abajo) pero el cierre de sesión fue un **reencuadre importante**: dejar de hacer micro-fixes y ejecutar un plan de panorama completo. **Meta declarada: MVP funcional completo para lanzar.** Si no se logra aquí, Alejandro considera mover el trabajo a Figma Make (desaconsejado: Make exporta web, no RN, y es caro ajustando — learning Ciclo 5).

### EL PLAN APROBADO — 4 frentes (ejecutar en orden, Frente 1 primero)

**FRENTE 1 — Que el MVP camine de punta a punta (LO MÁS IMPORTANTE para Alejandro):**
1. **"Día vivo" demo:** los lugares de `lib/demo.ts` + `MOCK_PATIOS` deben **publicar HOY**: menús del día con precios, horarios abiertos a la hora real, 1-2 agotados a propósito. HOY los demo salen "SIN EXISTENCIA/AGOTADO/Precio pendiente" porque la ficha considera "vivo" solo lo publicado en Supabase.
2. **Búsqueda debe leer los menús demo/mock locales** — `searchLiveMenus()` (`lib/menu.ts`) solo busca menús publicados en Supabase → "mole" no da resultados aunque Don Bonachón lo tenga en su `menu` local. Incluir los `patio.menu` locales en la búsqueda (solo DEV).
3. **"Cerrar sesión" no aparece en Cuenta Foodie** — está detrás de `hasSession` y en DEV no hay sesión. Alejandro lo reportó 2 veces.
4. **Historial: tres puntitos por menú → EDITAR** antes de reutilizar (hoy solo "reusar" directo).
5. **Criterio de salida:** recorrido Foodie completo (mapa → buscar "mole" → ficha viva → guardar → reseña) y Fondero completo (foto → publicar → póster → historial → editar/reusar) SIN callejones. Evidencia con capturas de simulador, no promesas.

**FRENTE 2 — LEY VERBAL NUEVA + barrido de copy:**
- **LEY (dictada por Alejandro, registrarla como regla dura):** PROHIBIDO el lenguaje comparativo "no es X, es Y" ("Esto no es un delivery…", "no es solo un menú…"). Es contaminación de identidad verbal. Se afirma lo que Patio ES, sin negaciones. Ya registrada en CLAUDE.md.
- Barrido de onboarding completo (slides con ese lenguaje + copy desactualizado "Las cocinas de tu barrio…"), empty states y ficha.
- **Viudas** con `noWidow()` en TODO el onboarding ("lo que se cocina hoy", "casi listo para avisarte…", "permitir notificaciones").
- Revisar la palabra "menú" donde no aplica: el puestecito de elotes no tiene menú, tiene *lo de hoy*.

**FRENTE 3 — Sistema de degradados/glass (una regla, no parches):**
- Onboarding: degradado imagen→negro "asqueroso", con corte visible (Figma Make lo tiene suave — comparar con `design-source/figma-make/v02`).
- Ficha (`patio/[id]`): el hero recorta la imagen con degradado negro NO uniforme, y hay una **pleca/banda fake** que se empalma con los textos a la altura del CTA "Avísame mañana" (ver screenshots del 7 jul). Verificar si el glass/blur está funcionando o es un LinearGradient mal parametrizado.
- Regla única de gradiente (más paradas de color, easing suave) aplicada a los 3 lugares.

**FRENTE 4 — Figma Make (en paralelo, lo lleva Alejandro; hay créditos de nuevo):**
- Armarle el paquete de tareas para Make: brief de **intro/onboarding** (candidato #1, la entrada actual le parece "asquerosa"), **póster** rediseñado (logo P no se distingue, espacio raro arriba-derecha; el "¿Qué hay hoy? Saaaaaaabes." abajo SÍ gustó), y **búsqueda viva** (en vez del blur muerto del mapa: planta creciendo / patios prendiéndose al escribir).
- Reparto confirmado: Make DISEÑA pantallas nuevas, el código se traduce aquí. NO pasar el código a Make.

### Hecho en esta sesión (2026-07-07, todo con tsc verde)

- **Dev build reinstalada** en iPhone por cable (`npx expo run:ios --device`, gratis, NO gastó build EAS). Gotcha: falló 1ª vez por "developer disk image could not be mounted" (iPhone bloqueado); reintentar con iPhone desbloqueado. iOS 26.5 + Xcode 26.3 funcionan.
- **Conexión iPhone↔Metro:** dev build abre pantalla "Development servers"; la URL guardada vieja (`10.0.0.25`) era de otra red — verificar IP actual con `ipconfig getifaddr en0` (hoy: `192.168.100.4`). Permiso de Red Local ya activo.
- **Toggle compartido** `components/toggle-switch.tsx` (accent del tema, ambos lados) — reemplaza Switch nativo desfasado (Fondero) y toggle verde iOS (Foodie).
- **Manifiesto**: enlazado en Cuenta + Mi Patio (estaba huérfano) y copy actualizado ("la fonda, la taquería, el puestecito de elotes…"; "Si tú eres quien cocina").
- **Póster**: "¿Qué hay hoy? Saaaaaaabes." juntos como firma (LEY de marca: nunca separados); claim suelto eliminado.
- **Historial/"usar menú anterior"**: `lib/menu-history.ts` — persistencia local AsyncStorage (tope 30) + merge con Supabase + `seedDemoHistory()` (3 menús demo en DEV).
- **Buscador explorar**: `autoFocus` (el `setTimeout(80)` perdía la carrera en device → sin teclado); tocar mapa cierra búsqueda; umbral 3 letras + debounce 300ms + no declarar "sin resultados" hasta tener respuesta; placeholder fijo "¿Qué hay hoy?"; viudas corregidas en empty state.
- **Cámara nativa** en foto-menu (`launchCameraAsync` + `allowsEditing`) — a Alejandro le gustó. **Galería sin recorte** (`allowsEditing` en galería invoca una UI propia de expo sobre PHPicker = el "recorte chafa"; el recorte nativo de Apple no es invocable ahí sin módulo nativo → selector puro y la visión lee la foto completa).
- **Datos sintéticos**: `lib/demo.ts` — 7 lugares variados (elotes, hamburguesas, mariscos, comida corrida, pozolería, repostería, jugos) + seed de guardados/vistos. Se inyectan vía `withDevPatios()` en `fetchPublicFonditas`/`fetchFonditaById` (`lib/patios.ts`), solo `__DEV__`. **INSUFICIENTE: les falta el "día vivo" (Frente 1).**
- **Tab bar auto-hide** cableada en historial y perfil.
- **DEV · Onboarding** botón en la entrada (para poder revisar el onboarding).
- **docs/ROADCONTROLLER.md** creado (mapa operativo, formato T1all) + referenciado como lectura #0 en CLAUDE.md.

### Pendientes fuera de los 4 frentes (registrados en TASKS.md)

- Nombrar menús en historial (default fecha+platillos, editable) — idea de Alejandro, le gustó mucho.
- Navegación simétrica total entre perfiles (decisión: UNA app hoy, dos al escalar — research Uber de Alejandro).
- Spinner de visión estilo ChatGPT.
- Guardados organizados por categoría/cercanía (ya hay datos demo).
- Decisiones pendientes de Alejandro: logo en póster, botonzote naranja de "Editar mi negocio".
- EAS Update (OTA) sin configurar — resolvería "última versión sin build" fuera de casa.
- Push de la rama: `git push -u origin v2-look-figma` (auth GitHub pendiente, lo corre Alejandro).

### Learnings operativos de la sesión (no repetir errores)

1. **No micro-fixes: panorama.** Alejandro lo dijo explícito. Trabajar por recorridos completos con criterio de salida, no por síntomas.
2. **Actualizar este HANDOFF en cada avance** — el contexto del chat se pierde (tokens); los docs son la memoria real.
3. La instalación por cable NO gasta builds EAS (es compilación local Xcode). El miedo a "gastar build" era por confusión de términos — explicar siempre qué tipo de build es.
4. Los transcripts de voz de Alejandro son el canal de feedback preferido (teclear le frustra). Procesarlos a checklist accionable.
5. En el sim/device DEV se entra sin sesión → todo lo que dependa de `fonditaId`/`hasSession` se comporta distinto que en producción. El modo demo debe cubrir esos huecos.

### Sesión 2026-06-21 — sesión larga, MUCHOS cambios. `tsc` verde. SIN COMMIT aún (Alejandro hace push).

**HITO: dev build instalada en iPhone real por cable + Fast Refresh.** Signing en Xcode configurado (Apple ID personal de Parco, team `JK2N262L7X`, bundle `com.parcomx.patio`, "Automatically manage signing" ✅). Ya NO se necesita cable: el iPhone se conecta por WiFi (Xcode lo ve como "Parco", iPhone 15 Pro). **Flujo de trabajo montado:** Metro corre en la Mac (`npx expo start --dev-client --host lan`), Mac no se duerme con Claude Code abierto. Se trabaja en **simulador** (Claude le toma capturas directo) + **iPhone** (Alejandro cierra/abre la app para ver cambios — el Fast Refresh se va al simulador cuando ambos están conectados). Alejandro puede dirigir desde la app de Claude en el cel estando en la calle (no necesita la app cargada allá, solo escribirle).

**Bug barra de navegación (RESUELTO):**
- Dark mode: la barra usaba `variant === 'fondero'` para el color → salía blanca en oscuro. Ahora `bottom-tab-bar.tsx` lee `theme.isDark` (tema real); `variant` solo decide qué tabs muestra.
- Bug primer-tap: `BlurView` interceptaba el toque → `pointerEvents="none"`.
- Sensibilidad: `tab-bar-visibility.tsx` THRESHOLD 8→24, TOP_ZONE 4→24. Ya no reaparece con micro-scroll.

**Navegación pestañas-puras (modelo Instagram, criterio Apple HIG "un destino = un punto de entrada"):**
- **explorar (mapa):** quitados los botones flotantes Perfil 👤 y Guardados 🔖 (ya están en la tab bar) y luego también el ⛶ Expandir (Alejandro no le veía función). Mapa limpio: solo buscador + tab bar. Borrado el estado muerto `mapExpanded` + estilos `topBar/topRight/glassBtn`.
- **cuenta, favoritos, historial:** quitada la flecha "atrás" (son pestañas raíz, no llevan back). Bug de copy corregido: historial decía "Mi Patio" (título de Perfil) → "Historial".
- Padding inferior con insets (cuenta/favoritos `insets.bottom + 130`) para que la tab bar flotante no tape contenido.

**MODO CLARO/OSCURO en TODO el Fondero (decisión de producto de Alejandro: el toggle debe afectar AMBOS lados):**
- Antes el Fondero era SIEMPRE oscuro (constante `DARK` hardcodeada en 6 pantallas). Ahora respeta `theme.isDark`.
- **`lib/fondero-palette.ts` (NUEVO):** `fonderoPalette(isDark)` → DARK (idéntica a la original, no rompe el diseño oscuro de Figma) + LIGHT (reutiliza tokens claros del Foodie). Una sola fuente de verdad.
- Convertidas a `makeStyles(c)`: menu (Hoy), historial, perfil, menu-editar, foto-menu, preview. El **bloque de precio de menu-editar se preservó** (regla CLAUDE.md). El **póster de preview es SIEMPRE claro** (imagen de marca que se comparte, no cambia con el tema) — solo el chrome sigue el tema.
- **Toggle "Modo oscuro" agregado en Mi Patio (perfil Fondero)** — antes solo existía en Cuenta (Foodie), por eso quedabas atrapado. Ahora se cambia desde ambos lados.

**ESTADÍSTICAS VIVAS (feature nueva, idea de Alejandro):**
- `lib/stats.ts` ya existía (registraba vistas únicas). **Extendido** a lista ordenada por recencia (más reciente primero, tope 100, compatible con datos viejos). Nuevo export `getViewedPatioIds()`.
- **`app/vistos.tsx` (NUEVO):** pantalla "Lo que viste" — lista navegable de cocinas abiertas, cada una entra a su ficha. Estado vacío cuidado. Registrada en `_layout`.
- En **cuenta.tsx** la stat "Lugares vistos" ahora es REAL (no el 12 de ejemplo) y es **tocable** → abre `/vistos`. "Guardadas" ahora abre `/favoritos`.

**SISTEMA DE HEADER (empezado, NO propagado — pendiente validación de Alejandro):**
- **`components/collapsing-header.tsx` (NUEVO):** patrón Large Title estilo WhatsApp/iOS. `CollapsingHeader` = barra compacta flotante (blur + título pequeño + back/acciones) que aparece al scrollear; `CollapsingTitle` = título grande que vive en el scroll y se desvanece al subir. Animación por interpolación de `scrollY` (`useNativeDriver: true`).
- **Integrado SOLO en `vistos.tsx`** como prueba. Se ve bien en reposo. **Falta que Alejandro pruebe el colapso scrolleando** antes de propagarlo a las 9 pantallas con header grande (Hoy, Historial, Mi Patio, Editar, Cuenta, Guardados, etc.).

**PENDIENTES DE DISEÑO (Alejandro los reportó viendo la app en su iPhone — orden de prioridad que él pidió):**
1. **Header system** — validar el colapso en `vistos` y si gusta, PROPAGAR a toda la app (era lo que estaba en curso al cerrar). Inspiración: animación de headers de WhatsApp (botones superiores que se mueven/desaparecen al scrollear).
2. **Horario por día (perfil-editar.tsx) — LO MÁS ROTO.** Interfaz confusa: no se entiende si editas el horario general o el de un día específico, ni cuándo se guardó uno. **Falta feedback al guardar** (el botón "Guardar cambios" no desaparece ni confirma nada → viola Apple HIG 3.2 Feedback, ver `docs/design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md`). Rediseñar la interfaz completa.
3. **Póster/menu (preview.tsx + menu) — jerarquía.** A Alejandro NO le gusta la jerarquía del menú: muy espaciado, lista plana. Quiere **agrupar por tiempos** (1er tiempo, 2do, postre, bebidas), más compacto y sutil. Aplica a preview Y al menu.
4. **"Usar menú anterior" (menu.tsx → historial)** — no se ve que haya menús anteriores; debería abrir una **vista previa** de cada uno antes de reutilizarlo.
5. **Onboarding sheet "Ponle nombre a tu negocio"** (hint en perfil-editar) — no le gusta, rediseñar/quitar.
6. **Organización de Guardados (a futuro, en el radar)** — cuando un Foodie tenga ~70 guardados, la lista plana no escala. Necesitará filtros/agrupación/búsqueda (por zona, "abierto hoy", tipo, etc.). No urgente, pero diseñar favoritos/vistos pensando en que crecerá.

**Nota de método:** el video de WhatsApp que mandó Alejandro (`~/Downloads/WhatsApp Video...mp4`) mostraba WhatsApp navegando en sí mismo, no Patio — pero la referencia es clara: el patrón Large Title de iOS (header que colapsa al scrollear). Claude no puede VER video reproducido, solo frames extraídos con ffmpeg o screenshots.

**PENDIENTE INMEDIATO — lo corre Alejandro:**
1. **PUSH:** `git push -u origin v2-look-figma` (sigue sin resolver auth GitHub; no bloquea build).
2. Probar en device/sim los cambios de hoy, sobre todo el modo claro Fondero en oscuro (debería verse igual que antes — se preservaron los valores DARK).

---

## Estado previo — 2026-06-20 (Auditoría UX + copy + barra Instagram)

Bitácora abajo.

### Sesión 2026-06-20 — Auditoría heurística + limpieza de copy

**2 commits nuevos en `v2-look-figma` (`2b3f435`, `19387eb`), SIN PUSH.** Sumados a los previos (rama aún no existe en origin). tsc verde, lint limpio.

**Auditoría heurística (Nielsen) hecha como auditor externo.** Hallazgo #1 (no resuelto a propósito): la app muestra DATOS FALSOS hardcoded (312 vistas, +18%, 142 reseñas, 420m, "3 viendo"). Alejandro decidió dejarlos por ahora (sirven para ver el flujo, fáciles de cambiar). **Pendiente real antes de usuarios reales: conectarlos o quitarlos.**

**Limpieza de copy (commit `2b3f435`) — roles de código fuera de pantalla:**
- "Foodie sin nombre" → "Tu cuenta"; "fonditas vistas" → "lugares vistos" (cuenta).
- "foodies vieron tu menú" → "personas vieron tu menú" (historial).
- "otros foodies" → "quien anda buscando" (reseña).
- "Explorar comida" → "Explorar cocinas" (index, unifica). "¿Solo buscas comida?" → "algo rico" (fondero-acceso).
- Auditoría confirmó: el manifiesto SÍ respeta la identidad verbal (no estaba mal).

**Fixes UX (commit `19387eb`):**
- **Barra inferior estilo Instagram:** compacta, centrada, solo íconos (sin labels). Fix del bug de toques: el transform usaba useNativeDriver:true y el área tappeable no seguía a la barra (primer tap en zona muerta) → ahora useNativeDriver:false.
- **explorar:** placeholder "¿Qué hay hoy?"; quitado el micrófono "Próximamente" (idle + búsqueda).
- **Cambio de rol sin logout:** perfil Fondero → "Explorar cocinas". DECISIÓN: una app por ahora, separar Foodie/Fondero al crecer (modelo Uber). Ver memoria one_app_vs_two.
- **Consistencia:** "Mi Patio" = exclusivo Fondero; Foodie usa "Cuenta".
- **Editores protegidos:** menu-editar y perfil-editar confirman "¿Descartar cambios?" al salir. menu-editar no publica vacío + avisa si Supabase falla.

**PENDIENTE INMEDIATO — lo corre Alejandro (TTY/token, Claude no puede):**
1. **PUSH:** `git push -u origin v2-look-figma`. OJO: falta resolver auth de GitHub (no hay token guardado; el push falla con "could not read Password"). NO bloquea el build — EAS compila desde local, no desde GitHub.
2. **BUILD TestFlight:** `eas build -p ios --profile production --auto-submit` (logueado como parcomx, eas.json verificado).
3. **Ver estado:** `eas build:list --platform ios --limit 1`.

**Hilos abiertos (memoria open_ux_threads):** mailing template sin instalar en Supabase; rediseño del mapa (vago, pendiente de aterrizar); liquid glass nativo (dejado fuera, frágil en Expo).

---

## Estado previo — 2026-06-19 (Horario semanal + fixes barra/explorar)

Bitácora abajo.

### Sesión 2026-06-19 — Horario por día + pulido UX

**2 commits locales en `v2-look-figma`, SIN PUSH** (`0341e1a`, `7a16361`). Sumados a los 20 previos que tampoco están en origin (la rama NO existe en remoto → primer push con `-u`). tsc verde, lint limpio.

**Feature grande — Horario semanal por día (commit `7a16361`):**
- Antes el horario era un solo rango para toda la semana (string en columna `horario`). Ahora soporta horario por día con excepciones (caso real: "L–V hasta 7pm, fin de semana hasta 3am") y cierres de madrugada.
- **`lib/horario.ts` (nuevo):** modelo de 7 días (jsonb), cruce de medianoche, `estaAbiertoAhora`, `proximaApertura`, `resumenHorario`/`resumenHorarioFilas`. **CDMX corregido a UTC-6** (el código viejo usaba UTC-5, bug).
- **Migración SQL `supabase/migrations/20260619_add_horario_semanal.sql`** — columna `horario_semanal jsonb`. **YA CORRIDA en Supabase Dashboard por Alejandro** (conserva `horario` text para compat).
- **Editor (`perfil-editar.tsx`) estilo Apple/Resy:** cápsulas base Abre→Cierra + fila de 7 chips (L M M J V S D, punto naranja = excepción) + barra contextual (Igual que el resto / Cerrado / Listo). Resumen agrupado por bloques (no listota). **Botón Guardar ahora es barra fija abajo (glass)** en vez del pill perdido en el header. Editar el base respeta las excepciones.
- **Ficha Foodie (`patio/[id].tsx`):** estado abierto/cerrado con horario semanal (fallback legacy), "Abierto · rango de hoy", "Cerrado · Sáb abre a las…", share con resumen.

**Fixes UX (commit `0341e1a`):**
- **Tab bar:** reset de `lastY` en `reveal()` (ya no hereda el scroll de la pantalla anterior → ocultar/reaparecer estilo Facebook ahora sí funciona). `_layout` con `animation: 'fade'` 160ms (antes `'none'`, no se percibía la navegación al tocar tab).
- **explorar:** eliminados los RADAR_DOTS (la "peca" naranja a media pantalla) + su código muerto. Buscador centrado limpio, sin título redundante sobre el mapa.

**Supabase (decisión 2026-06-19):** proyecto en org "Parco Apps" / "lafondita" / cuenta personal de Parco. Plan Free pausa por inactividad → dar "Resume" (restaura todo, benigno). NO migrar de cuenta todavía (ver memoria supabase_project).

**PENDIENTE INMEDIATO — lo corre Alejandro (TTY/token, Claude no puede):**
1. **PUSH:** `git push -u origin v2-look-figma` (22 commits).
2. **BUILD TestFlight:** `eas build -p ios --profile production --auto-submit`. eas.json ya tiene perfil `production` (autoIncrement) + submit con ascAppId 6760884735. Verificado.
3. **Ver estado:** `eas build:list --platform ios --limit 1`.

**QA en TestFlight cuando llegue:**
- Horario: marcar días distintos, guardar, salir/entrar → confirmar que persiste.
- Magic link: el correo aún llega genérico en inglés (template Patio sin instalar en Supabase, `supabase/templates/README.md`).
- Confirmar que el proyecto Supabase no se volvió a pausar.

---

## Estado previo — 2026-06-18 (TestFlight + UX Foodie/Fondero + tab bar Facebook)

Bitácora abajo.

### Sesión 2026-06-18 — primer build en device + tanda de fixes UX

**7 commits locales en `v2-look-figma`, SIN PUSH** (la rama NO existe en origin todavía → primer push con `-u origin v2-look-figma`). El push pide token de `patioquehayhoy` (no hay TTY en el entorno de Claude; lo hace Alejandro).

**HITO: primer build de Patio instalado en iPhone real (preview, install link).** Pasos que costaron y quedaron resueltos:
- Push notifications: el build fallaba ("provisioning profile doesn't support Push / falta aps-environment"). Causa: app usa `expo-notifications`. Fix: aceptar el **Apple Program License Agreement** (estaba pendiente → bloqueaba crear la Push Key) + `eas credentials` configuró push.
- iPhone registrado en EAS (UDID `00008130-000614960E12001C`) vía `eas device:create` → Website → QR.
- Build `eas build -p ios --profile preview` interactivo (seleccionar Mac + iPhone en el ad-hoc).
- `eas` logueado como **parcomx** (Gmail personal de Parco); Apple ID dev personal de Parco, team **JK2N262L7X**.

**Fixes UX de esta sesión (commit `d82bddc`, todo en simulador, tsc+lint verdes):**
- **Tab bar estilo Facebook** (`lib/tab-bar-visibility.tsx` + `bottom-tab-bar`): se oculta al scrollear abajo, reaparece al jalar arriba; siempre visible cerca del tope y al cambiar de pestaña. Provider en `_layout`, `onScroll` enchufado en menu/historial/perfil/favoritos/cuenta.
- **fondero-acceso**: quitado `autoFocus` (ya no salta el teclado tapando la info) + fondo al 70% con gradiente de 4 stops (elimina la línea dura de corte).
- **explorar**: ELIMINADOS los HintSheet de bienvenida (la "peca" fea antes del mapa).
- **foodie-loading**: el loading del mapa pasó de la peca naranja con ondas a un arco giratorio sobrio.
- **cuenta/notifications**: fix toggles que "rebotaban" a apagado → ahora la preferencia se guarda siempre, el permiso se pide en best-effort sin revertir el switch.
- **index**: acceso Fondero sin magic link en `__DEV__` ("Publicar mi menú" → `/menu`).

**Antes (commit `4842d3d`):** rediseño Mi Patio (hero+avatar, stats, racha), Editar mi lugar (IDENTIDAD/HORARIO/PAGOS/CUENTA, quitado "tipo de cocina" + su lógica), Historial (fix número recortado lineHeight), fix tab bar navegación intermitente (quitado guard `if(!active)`).

**PENDIENTE INMEDIATO (mañana):**
1. **PUSH**: `git push -u origin v2-look-figma` (7 commits). Token de patioquehayhoy. Alejandro.
2. **Dev build local en iPhone para ver cambios EN VIVO** (Fast Refresh en el cel, sin rebuild): quedó a medias. `npx expo run:ios --device 00008130-000614960E12001C` falla con "No code signing certificates". Falta configurar **signing en Xcode**: abrir `ios/Patio.xcworkspace` → target Patio → Signing & Capabilities → ✅ Automatically manage signing → Team (Add Account con Apple ID Apple ID personal de Parco). Una vez firmado, `expo run:ios --device` compila e instala por cable. ALTERNATIVA: `eas build --profile development` (nube, sin Xcode).
3. **Mapa/explorar** (necesita ojo de Alejandro en device/sim): iconos flotantes (perfil/favoritos/expandir) no alineados con el estilo de la app; el pin/peca que sale sobre "se acabó" (cuando algo está cerrado) — decidir si naranja o hover. NO rediseñado aún.
4. **Template de email** sigue sin instalarse en Supabase (`supabase/templates/README.md`).
5. **"Sin correo"** en Editar mi lugar: aparece porque se entra por DEV (sin login real). En device con magic link debería cargar el correo — verificar.

**ROADMAP (orden sugerido):**
- A. Cerrar el **dev build en device** (signing Xcode) → iterar diseño en vivo en el cel.
- B. **Mapa/explorar**: rediseño de iconos + estados de pin (lo más flojo del lado Foodie).
- C. **TONO/REDACCIÓN** de splash/onboarding (POSPUESTO a propósito — primero diseño, luego copy).
- D. **Backend de notificaciones**: el toggle "avísame cuando publiquen" hoy solo programa un recordatorio LOCAL a la 1pm; el push real (cuando un fondero publica) + geofencing de "sugerencias cercanas" necesitan servidor. Feature futura.
- E. Instalar template de email en Supabase + QA del magic link real en device.
- F. Build de TestFlight (production + auto-submit) cuando el bloque esté pulido y probado.

---

## Estado previo — 2026-06-17 (recorrido completo + limpieza + login/mailing)

Leer esta sección antes del historial. Las secciones antiguas abajo son bitácora y pueden contener pendientes ya resueltos.

### Sesión 2026-06-17 (tarde) — Recorrido completo de pantallas + cierre login/mailing

**4 commits locales SIN PUSH.** El recorrido + login/mailing se commiteó en `19444eb`. El arreglo del botón Soporte (abajo) está SIN COMMIT en el working tree. Todo en local, nada de push.

**Recorrido completo de las 19 pantallas** (auditoría por código + 2 capturas en simulador). Veredicto: la mayoría ya estaba look Figma. Lo suelto se arregló. **Ninguna huérfana, ninguna ruta rota, tsc verde, lint sin errores.**

**Limpieza verbal + bugs (hecho):**
- **HintSheet** (`components/hint-sheet.tsx`): el `icon` era emoji (🗺️) renderizado como `<Text>` → sin glyph salían cuadros `?`. Cambiado a **Ionicons** en badge naranja (`accentSoft`). El prop `icon` ahora es `keyof Ionicons.glyphMap`. **Confirmado en simulador.**
- **explorar**: copy genérico del hint de bienvenida ("Patio / Descubre qué hay de comer cerca") → **"¿Qué hay hoy?"** + tono verbal. Ambos hints (`foodie_welcome`, `foodie_explorar`) alineados.
- **manifiesto**: quitado "Para fonderos" + copy marketing → "Si tienes una cocina", humano, cierre `Saaaaaaabes.`
- **push-prompt**: "cuando tu fonda publica" → "cuando publiquen el menú de hoy".
- Dato semilla **"Fonda Lupita" → "Cocina de Lupita"** (perfil, preview, menu-editar). Quita la palabra paraguas "Fonda" de pantalla.
- **foto-menu** registrado en el `Stack` de `_layout` (estaba sin registrar, funcionaba por archivo).
- **menu-publicado**: quitado un `LinearGradient` transparente muerto + su import.

**Botón que mentía — arreglado (SIN COMMIT):**
- **`perfil.tsx` (Mi Patio) → fila "Soporte"**: el `onPress` iba a `/perfil-editar` aunque el sub prometía contacto. Alejandro lo detectó NAVEGANDO (no se ve leyendo una pantalla suelta, hay que recorrer). Ahora abre **correo** (`mailto:quehayhoy.patio@gmail.com`), sub = "Escríbenos por correo". Quitado el `SUPPORT_PHONE` placeholder (`525500000000`).
- **Decisión: soporte por correo, no WhatsApp.** Apple pide URL de soporte (un correo basta); Google Play exige email de contacto (ya está), teléfono opcional. No hace falta número.
- **Pasada estática anti-"botón mentiroso"**: `grep` de filas cuyo `sub` promete WhatsApp/correo/mapa pero `onPress` va a ruta interna. Resultado: solo Soporte mentía en toda la app. Método barato (sin abrir sim) para cazar esta clase de bug.

**Método de trabajo acordado (importante):** Claude en Claude Code NO recorre la app tocando botones — ve código y screenshots sueltos, no el FLUJO. Por eso bugs de navegación (Soporte→Perfil) se le escapan aunque tenga el archivo enfrente. Reparto: **Figma Make diseña el look** (tiene render en vivo), **Alejandro navega y reporta en una frase**, **Claude arregla por código + traduce diseños de Figma a RN**. El rediseño de la ficha "Mi Patio" (se ve mal) va a Figma Make, no a Claude redibujando a ciegas. Ver memoria [[sim_deeplink_fragile]].

**Login + Mailing (lo que faltaba — hecho):**
- **`login-callback.tsx`** ("Verificando link…"): era beige viejo `#F5E9D9` → ahora oscuro `#111214` + glow naranja, consistente con flujo Fondero. **Lógica de auth intacta** (solo el render).
- **Template de email**: NO existía en el repo (Supabase mandaba su default en inglés). Creado **`supabase/templates/magic-link.html`** con marca Patio (botón naranja, P, `Saaaaaaabes.`, variables `{{ .ConfirmationURL }}` / `{{ .Email }}`) + `supabase/templates/README.md`. ⚠️ **NO se instala solo — Alejandro lo pega en Supabase Dashboard → Auth → Email Templates → Magic Link Y Confirm signup** (signInWithOtp con shouldCreateUser:true manda el de signup la 1ª vez).
- **Pantalla FonderoMagicLink**: creada **`app/fondero-acceso.tsx`** (captura de correo oscura + botánica, 3 beneficios, estado "revisa tu correo"). Enganchada desde index ("Publicar mi menú") y cuenta ("¿Tienes una cocina?"). Registrada en `_layout`.
- **`index.tsx` limpiado**: borrado ~110 líneas de código muerto (el formCard de login viejo, el estado `intent='business'`, `showAuthError`, imports y estilos huérfanos). Ahora index solo es la pantalla de elección.

**PENDIENTE (próxima sesión):**
1. **PUSH**: ya son 3 commits + handoff + estos cambios sin commitear. `git push origin v2-look-figma` (la rama NI EXISTE en origin todavía → primer push con `-u`). Solo Alejandro (credenciales).
2. **Instalar el template de email en Supabase** (ver `supabase/templates/README.md`). Sin esto, el correo magic-link sigue saliendo genérico en inglés.
3. **Ojo humano sobre `fondero-acceso` y `login-callback`** en simulador — NO se pudieron capturar por la fragilidad del deep-link del dev client a rutas Fondero. Compilan bien; falta verlas navegando a mano (tocar "Publicar mi menú" desde el inicio).
4. **Warnings de lint preexistentes** (no de esta sesión): `useMemo` sin usar en menu-editar, `SUPPORT_PHONE` sin usar en perfil. Menores.

---

### Sesión 2026-06-17 — Cierre Fondero (3 commits locales, SIN PUSH)

**Commits locales en `v2-look-figma` (falta `git push origin v2-look-figma` — entorno sin credenciales):**
- `8e2372f` Reconstrucción flujo Fondero look Figma + features Foodie
- `342b287` foto-menu idle look Figma + limpiar share huérfana
- `b19f515` preview → MenuPoster look Figma (póster compartible)

**Cerrado esta sesión:**
- **foto-menu (idle)** redISeñado: header back→Hoy, eyebrow, card foto héroe degradado naranja (consistente con "Hoy"), galería discreta. Estados processing/review/saved quedaron oscuros OK.
- **share.tsx BORRADA** (huérfana confirmada, nadie la navegaba) + quitada de `_layout`.
- **preview.tsx → MenuPoster**: póster vertical de marca (P + "¿Qué hay hoy?" + fecha + nombre negocio + menú + "Saaaaaaabes."), chrome oscuro, botón verde "Compartir en WhatsApp", captura como imagen (captureRef + Sharing). Back→Hoy. Lo usa `menu-publicado`.
- **Rutas rotas: NINGUNA** (verificado). tsc verde en todos los commits.

**PENDIENTE (próxima sesión):**
1. **PUSH**: `git push origin v2-look-figma` (3 commits esperando). Solo Alejandro (credenciales).
2. **Recorrido visual de TODAS las pantallas** en simulador — cazar viejas voladas. Método: Alejandro navega, Claude arregla. (Claude verifica tsc, no el look — por eso se cuelan viejas.)
3. **Lado Foodie se siente parchado** — aplicar criterio limpio+verbal. Sospechoso: el buscador de inicio (explorar) con los puntos cargando. Revisar explorar/favoritos/cuenta/ficha a fondo.
4. **Simulador se apaga solo seguido** — molesto pero no bloqueante; rebootear con `xcrun simctl boot` + abrir con URL localhost (la IP de WiFi cambia, usar localhost siempre).

### Sesión 2026-06-16 — Reconstrucción look Figma

**Aprendizaje clave (ver memoria `figma_exact_not_maquillaje` + `verbal_overrides_figma`):**
Alejandro detestó el primer intento porque MAQUILLÉ las pantallas viejas (fondo oscuro encima) en vez de reconstruir. Se sentía "Frankenstein". Decisión: **reconstruir desde cero, no parchar.** Y: **el lenguaje verbal (IDENTITY_VERBAL.md) MANDA sobre el copy de Figma** — Figma usa "Fonda"/"Fondero" que VIOLAN las reglas. NUNCA esas palabras en pantalla.

**Flujo Fondero reconstruido limpio:**
- TabBar = pill flotante glass: **Hoy / Historial / Mi Patio** (NO "Fonda").
- **`menu.tsx` = pantalla "Hoy"** (elección): foto HÉROE (card naranja "Patio lo lee por ti") + Escribir + Menú anterior.
- **`menu-editar.tsx`** = editor de platillos (toggle precio único/por platillo, $55 ±, pills sección, datos Lupita). Back → Hoy. Publicar → `menu-publicado`.
- **`historial.tsx`** = 312 foodies + chart + menús pasados.
- **`perfil.tsx`** = "Mi Patio" (hero foto + racha 14 días + filas). Filas → `perfil-editar.tsx` (editor rediseñado).
- **`menu-publicado.tsx`** = Success ("Tu menú está vivo" + 3 viendo).

**Estado por pantalla (inventario):**
- 🆕 reconstruidas look Figma oscuro: menu (Hoy), menu-editar, historial, perfil, perfil-editar, preview, foto-menu*, menu-publicado.
- ✳️ Foodie con tokens nuevos: explorar, favoritos, cuenta, patio/[id], onboarding, push-prompt, resena/[id].
- ⚠️ **VIEJAS / por revisar:** `foto-menu.tsx` (es la vieja con fondo oscuro — NO tiene look Figma, "Toma foto/Elegir galería" es legacy), `share.tsx` (HUÉRFANA, ya no se navega), `preview.tsx` (compartir viejo, sacado del flujo).

**PENDIENTE INMEDIATO (próxima sesión):**
1. **foto-menu.tsx**: rediseñar exacto a Figma (hoy es la pantalla vieja parchada que Alejandro detectó).
2. **Probar el flujo completo de TODAS las pantallas** en simulador — cazar más pantallas viejas voladas.
3. **Borrar huérfanas**: `share.tsx`, y decidir `preview.tsx` (¿se usa para compartir póster o se reemplaza por MenuPoster?).
4. **Lado Foodie se siente parchado** (buscador inicio con puntos cargando) — aplicar mismo criterio limpio+verbal.
5. **PUSH pendiente**: commit 8e2372f está local, falta `git push origin v2-look-figma` (el entorno no tiene credenciales).

---

## Estado previo — 2026-06-14

Leer esta sección antes del historial. Las secciones antiguas abajo son bitácora y pueden contener pendientes ya resueltos.

### Diseño — Figma Make (Ciclo 5, activo)

- El rediseño visual de Patio se hace en **Figma Make** (lienzo web, Claude compone el UI). Reemplaza el handoff a "Claude Design".
- Exports congelados en `design-source/figma-make/`: **v01** (2026-06-12, base) y **v02** (2026-06-14, ajustes de menú). Conviven, no se reemplazan. Registro en `VERSIONS.md`. **Aislados del build** (Metro/TS/ESLint los ignoran).
- El export es **web (Vite/React/Tailwind), NO React Native** → se **traduce** a `.tsx`, no se pega.
- **DECISIÓN 2026-06-14: dejar de iterar en Figma Make, cerrar el diseño AQUÍ (en código).** Figma es bueno para GENERAR, malo y carísimo para AJUSTAR (1,000 créditos comprados se vaciaron en ajustes de menú que ni quedaron bien). El pulido fino se hace sobre el export/código, gratis. Ver `cost_tracking` en memoria + `docs/COSTOS.md`.
- **Identidad verbal documentada:** `docs/design/foundations/IDENTITY_VERBAL.md` — modelo de nombres estilo Uber (no "fonda/fondero" paraguas), anti-IA, tono por pantalla, par de marca "¿Qué hay hoy? Saaaaaaabes.". Incluye §8 brief para pegar en Figma.
- **Estado del diseño: ~90%.** Falta cerrar menú + compartir + limpiar copy "fondero/a". Se cierra en código, no en Figma.

### Trabajo de esta sesión (2026-06-14) en v02 — sin commitear

- **Modelo de precio del menú reescrito** en `v02/src/app/data/menu.ts`: antes `priceMode: "fixed"|"perItem"` (excluyente). Ahora **`dayPrice` (precio del día, opcional) + `price` por item (extra a la carta) coexisten** — refleja fonditas reales (comida corrida $55 + extras a la carta). Decisión de producto de Alejandro.
- **Editor del Fondero** (`FonderoPublish.tsx`): quitado el toggle de modo de precio; precio del día opcional + precio por platillo siempre disponible. Borrado código muerto (`PriceModeTab`). UX "lo más simple posible".
- **`MenuCard.tsx`**: compatible con el nuevo modelo (muestra precio solo en extras).
- Verificado: cero referencias rotas a campos viejos en todo v02.
- **Pendiente inmediato:** cerrar "compartir" (`MenuPoster.tsx`) y limpiar copy "fondero/a".

### Decisiones visuales 2026-06-15 (tras revisar v02 corriendo en navegador)

Alejandro revisó TODAS las pantallas de v02 (levantadas como web local con `npm run dev` en `design-source/figma-make/v02/`). Veredicto: **le encanta el diseño tal cual.** Decisiones:

- **Meta:** la app real (ya en TestFlight, builds 42–45) debe **VERSE como Figma v02**. La función del menú YA existe en código (`app/menu.tsx` + `lib/menu-store.ts`, con precio por sección + por platillo + Supabase). NO se reconstruye — solo se aplica el look. Trabajar en **rama nueva**.
- **Prioridad de traducción: el LOOK GENERAL** — glass, degradados, hero con flores botánicas, tipografía editorial extrema (SF Pro 800/400), naranja con intención.
- **Naranja confirmado:** `#F2612F` light / `#FF6A3D` dark (ya es el oficial en `lib/colors.ts` y la biblia; lo que se ve "raro" es por degradados encima, no el token).
- **Fix del editor de menú (`menu.tsx`):** Alejandro tiene TOC con el scroll largo del editor "Menú de hoy". Solución acordada: **agrupar platillos por sección** (Entrada/Guisado/etc.) en filas compactas en vez de tarjeta gigante por platillo → menos scroll. (La barra de scroll fea que vio es del navegador/Vite, NO de iOS real — en RN no se ve así.)
- **Recurso clave en v02:** `TokenExport.tsx` trae tokens listos para RN/NativeWind (paleta, espaciado base-4, radios chip14/card18/sheet28/phone44, motion specs) + lista de **11 componentes base que cubren el 90% de la app** (ButtonAccent, ButtonInk, ButtonGlass, ChipFilter, GlassCard, MenuRow, CourseInput, PinPrice, BottomSheet, StatusDot, EyebrowLabel). Usar como puente Figma→código.

### Sesión de código 2026-06-15 — rama `v2-look-figma`

Rama nueva desde `v2-menu-vivo`. Trabajo: aplicar el look de Figma v02 a la app real, recorriendo el **flujo Foodie en orden** (no pantallas sueltas). App corre en simulador iOS (Expo Go, puerto 8081, bundle `com.parcomx.patio`).

**Hecho y commiteado:**
- **Fase 1 tokens** (`lib/colors.ts` + `lib/theme.tsx`): paleta homologada a Figma (ink #111214, ink-soft #4A4A47, borde translúcido, bgDark #0A0B0D, glass, accentSoft #FBE7DD). Escalas nuevas exportadas: `Radius`, `Spacing`, `Type`, `Motion`. Sin colores hardcodeados sueltos → se propaga a toda la app.
- **index.tsx**: quitada la grid DEV (entrada limpia) + botón con presencia.
- **patio/[id].tsx (ficha Foodie)**: rediseño completo tal cual Figma — hero 300px con degradado (placeholder), nav glass, card traslapada, estado dot verde, título 36, meta row, **menú agrupado por sección** (resuelve TOC), CTA sticky. Lógica intacta (Supabase, favoritos, rating, mapa).
- **explorar.tsx**: ajustes (sheet radius 28, precio en naranja).
- **onboarding.tsx**: reescrito tal cual Figma `FoodieOnboarding` — 3 slides, hero botánico REAL (imágenes en `assets/hero/botanica-N.png`, copiadas de `assets/artes/`), eyebrow naranja, título 36, dots animados spring, botón. Copy corregido por identidad verbal (slide 2 = "Lo que se cocina hoy", sin "en su voz"; "cocinas/lugares" no "fonditas").

**Imágenes:** 8 fotos botánicas (dahlias sobre fondo oscuro, formato vertical) en `assets/hero/botanica-1..8.png`. Sirven para heros de onboarding, ficha y estados.

**Reglas de trabajo acordadas con Alejandro (2026-06-15):**
1. **Replicar Figma TAL CUAL**, sin mezclar lo viejo con lo nuevo.
2. **Si una pantalla difiere de Figma o no existe igual → PREGUNTAR**, no inventar/mezclar.
3. El **copy se rige por `IDENTITY_VERBAL.md`**, no por el copy viejo de Figma (que tiene anti-IA como "en su voz").

**PENDIENTE (próxima sesión, en orden del flujo Foodie):**
1. **Enganchar onboarding como first-launch real** — hoy NO se muestra solo (ningún check de `ONBOARDING_KEY` en el arranque; `_layout` o `index` debe redirigir a `/onboarding` si no está visto). Verificar antes de dar por cerrado.
2. **Enchufar foto botánica real** en el hero de `patio/[id]` (hoy es degradado placeholder).
3. **index.tsx (inicio/login) tal cual Figma** — OJO: la app mezcla inicio+login en un archivo; Figma los tiene separados (FonderoLanding oscuro, FonderoMagicLink, MagicLinkEmail). Decidir estructura con Alejandro.
4. **favoritos.tsx** (guardados) y **cuenta.tsx** tal cual Figma → cierran el flujo Foodie.
5. Luego flujo Fondero: foto-menu, menu (fix TOC agrupar), preview/share (MenuPoster), perfil.

### Hecho

- Supabase está conectado para `fonditas`, `menus` y `cartas`.
- Fondero puede crear/editar menú y publicarlo en Supabase.
- Foodie puede ver menú real desde `patio/[id]` vía `fetchMenuForFondita()`.
- `favoritos.tsx` y fallback de fonditas reales ya usan Supabase.
- `explorar.tsx` tiene radar de antojo, búsqueda inline, suggestion pills y sheet solo con intención.
- `buscar.tsx` no es flujo visible del MVP; recupera hacia `/explorar`.
- Migración `lat/lng` y tablas `menu_sections` / `menu_items` ya fueron aplicadas.
- Fuente activa de marca: Plus Jakarta Sans 800ExtraBold vía `Fonts.brand`.

### Pendiente real

1. **Cerrar el diseño en Figma Make** (Alejandro, en progreso) → luego traducir pantalla por pantalla a `.tsx`.
2. QA en dispositivo: magic link, cámara/galería, GPS y flujo Fondero -> Foodie completo.
3. Registrar UDID de iPhone si se requieren builds internos.
4. API key Google Maps restringida antes de builds Android reales.
5. Paleta cerrada: conservar `lib/colors.ts` (`#F2612F`/`#FF6A3D` como accent naranja). No introducir amarillo ni un segundo acento cálido — conciliar con tokens de `theme.css` al traducir.

### Screenshots

- Fuente vigente: `assets/screenshots/` + `docs/design/SCREENSHOT_INDEX.md`.
- `docs/design/screenshots/` no existe actualmente en el worktree.
- No usar paquetes de screenshots que no existan físicamente.

---

## 2026-05-15 (cierre — Supabase completo + búsqueda real + EAS build en progreso)

### Qué se hizo hoy

**Supabase schema completo:**
- `supabase/migrations/20260512_add_lat_lng.sql` — corrida en dashboard ✅
- `supabase/migrations/20260512_create_menu_tables.sql` — corrida en dashboard ✅

**lib/menu.ts — fetchMenuForFondita:**
- Lee `cartas` (carta permanente) primero, fallback a `menus` del día
- Convierte `MenuData` → `PatioMenuSection[]`

**patio/[id].tsx — menú real:**
- Al abrir ficha, llama `fetchMenuForFondita(patioId)`
- Si hay menú en Supabase, lo muestra sobre el MOCK vacío
- Fondero publica → Foodie lo ve inmediatamente

**favoritos.tsx — fonditas reales:**
- IDs no encontrados en MOCK_PATIOS se fetchean de Supabase via `fetchFonditaById`
- MOCK + Supabase mergeados en una sola lista

**explorar.tsx — organismo vivo:**
- Suggestion pills ("mole", "tacos", "agua de jamaica") aparecen a los 800ms con fade-in
- Desaparecen al buscar o seleccionar pin
- Tocar pill activa búsqueda con ese query

### Estado del flujo completo
- **Fondero**: escribe menú → guarda en Supabase (`menus`/`cartas`) ✅
- **Foodie**: abre ficha → ve menú real del fondero ✅
- **Explorar**: mapa limpio al inicio, suggestions ambient, sheet solo con intención ✅

### EAS Build histórico al cierre
- `eas build --platform ios --profile preview` corriendo en EAS cloud
- Credenciales: personal de Parco, Team `JK2N262L7X`
- Device registrado: MacBook Pro UDID `00006000-000248482121801E`
- Cuando termine: link de instalación en expo.dev/accounts/parcomx/builds
- Instalar en iPhone via link o QR — probar flujo Fondero → Foodie completo

### Pendiente para mañana
1. **Verificar build** en iPhone — flujo completo: fondero sube menú → foodie lo busca y ve
2. **GPS en perfil** — probar "Marcar en el mapa" en dispositivo real (ya funciona con expo run:ios)
3. **API key Google Maps** para Android (no bloqueante para iOS)
4. **Registrar iPhone real** en EAS para próximos builds (ahorita solo está el Mac)

---

## 2026-05-11 (cierre — hints + Supabase completo)

### Qué se hizo hoy

**Sistema de hints contextuales** — implementado desde cero (los agentes nocturnos no commitaron):
- `lib/hints.ts` — AsyncStorage, `shouldShowHint` / `markHintSeen`, one-time por key
- `components/hint-sheet.tsx` — Modal bottom sheet con spring animation, backdrop dismiss, X button
- Wired en 4 pantallas: `perfil.tsx` (🏪 enfoca el TextInput de nombre), `menu.tsx` (📋 navega a foto-menu), `share.tsx` (✉️ dismiss simple), `explorar.tsx` (🍽️ dismiss simple)

**buscar.tsx — fonditas reales de Supabase**:
- Carga fonditas reales al montar con `fetchPublicFonditas()`
- Búsqueda por nombre/categoría normalizada (parallel a búsqueda de platillos en MOCK_PATIOS)
- Resultados mergeados sin duplicados, ordenados por score

**patio/[id].tsx — Supabase fallback**:
- `getPatioById` → si null → `fetchFonditaById` (nueva función en `lib/patios.ts`)
- Loading state con `AgentSpinner` mientras fetchea
- MapView oculto si `patio.latitude === 0`
- `fetchFonditaById` intenta con lat/lng; fallback sin ellos si migración no corrió

### ⚠️ Problema en Dev Fondero (Unmatched Route)
- Al presionar Dev Fondero puede aparecer "Unmatched Route" en `patio:///`
- **Causa**: hot reload de Metro confundido por los nuevos archivos añadidos
- **Fix**: presionar `r` en la terminal de Metro para forzar reload completo del bundle

### ⚠️ Migración Supabase — histórico, ya resuelta
```sql
ALTER TABLE fonditas ADD COLUMN IF NOT EXISTS latitude float8;
ALTER TABLE fonditas ADD COLUMN IF NOT EXISTS longitude float8;
```

### Decisiones importantes
- Hints son one-time via AsyncStorage — `markHintSeen` se llama síncronamente en el callback, el write a AsyncStorage es fire-and-forget (async, no bloqueante)
- `fetchFonditaById` tiene doble fallback: primero con lat/lng, si falla sin ellos — robusto vs migración pendiente

### Siguiente paso exacto
1. Reload Metro (`r`) para resolver Unmatched Route
2. Ejecutar migración Supabase (ALTER TABLE) para habilitar lat/lng
3. `npx expo run:ios` — rebuild nativo por expo-location

---

## 2026-05-10 (cierre — sesión Supabase + ubicación)

### Qué se hizo hoy

**explorar.tsx — auditoría tipográfica completa**:
- `fontWeight: '300'` agregado a: `selectedMeta`, `priceCaption`, `searchInput`, `listMeta`, `patioMeta`, `patioOpen`
- Inline `fontWeight: '900'` en número de índice movido a `s.indexNum` dentro de `makeStyles`

**explorar.tsx + lib/patios.ts — conexión Supabase (lista)**:
- `fetchPublicFonditas()` en `lib/patios.ts` — query a tabla `fonditas`, mapea a `Patio[]`
- `allPatios` state en explorar: empieza con MOCK_PATIOS, se expande con fonditas reales al montar
- Lista muestra `allPatios` (todos los fonditas registrados)
- Mapa usa solo patios con `latitude > 0` en viewport — MOCK_PATIOS por ahora
- Botón "Ver" visible solo para patios con coordenadas

**perfil.tsx — captura de ubicación GPS**:
- `expo-location` instalado y registrado en `app.json` (plugin)
- Botón "Marcar en el mapa" en campo de dirección
- `handleMarkLocation()`: pide permiso → GPS → guarda `latitude`/`longitude` en `fonditas`
- Estado persiste: si DB ya tiene coords, muestra "En el mapa" al cargar

### ⚠️ Migración Supabase — histórico, ya resuelta
```sql
ALTER TABLE fonditas ADD COLUMN IF NOT EXISTS latitude float8;
ALTER TABLE fonditas ADD COLUMN IF NOT EXISTS longitude float8;
```
Sin esta migración, el botón de ubicación falla al guardar.

### Decisiones importantes
- **Lat/lng por registro**: cada fondita marca su ubicación desde su propio dispositivo — no geocoding
- **MOCK_PATIOS para mapa**: quedan como referencia visual hasta que fonditas reales tengan coords
- **expo-location**: requiere `npx expo run:ios` para rebuild nativo antes de poder probar GPS

### Siguiente paso exacto
1. Ejecutar migración Supabase (ALTER TABLE)
2. `npx expo run:ios` — rebuild por expo-location + ver icono/splash
3. Verificar commit agente de hints en GitHub (`feat: contextual onboarding hints`)
4. Probar GPS en simulador (lat/lng ficticio) o dispositivo real

---

## 2026-05-10/11 (cierre — sesión diseño completo)

### Qué se hizo hoy

**Auditoría tipográfica global** — limpieza de todo el codebase:
- `fontWeight`: solo `'900'` y `'300'` en todos los archivos (excepción documentada: `'500'` en `itemName` de preview, `'700'` en botón WhatsApp)
- `letterSpacing`: eliminado de todos los archivos sin excepción
- Archivos corregidos: `menu.tsx`, `foto-menu.tsx`, `preview.tsx`, `explorar.tsx`, `buscar.tsx`, `cuenta.tsx`, `share.tsx`, `patio/[id].tsx`, `loading-indicator.tsx`

**Onboarding rediseñado** (`app/onboarding.tsx`):
- Tagline canónico en dos elementos separados: `"¿Qué hay hoy?"` (900) + `"Saaaaaaabes."` (300) — contraste de peso
- Toda la tipografía migrada a `Fonts.brand` (Plus Jakarta Sans)
- Sin letterSpacing en ningún texto

**Index rediseñado** (`app/index.tsx`):
- Layout centrado verticalmente (HIG optical centering) — ya no pegado al fondo
- Tagline en dos líneas separadas con peso diferenciado
- Botones en zona óptica natural, `paddingBottom: insets.bottom + 32`
- DevBar sigue presente (se eliminará en release)

**Perfil fondero rediseñado** (`app/perfil.tsx`):
- Ruleta de categoría eliminada → **pills horizontales** tapables
- `TU NEGOCIO` label eliminado — nombre editable directo (placeholder: "Nombre de tu negocio")
- Horario simplificado: Apertura/Cierre sin hints de texto
- TIPO + HORARIO + PAGOS fusionados en **un solo card** (Apple HIG)
- Block labels → `textSecondary` (gris, rol organizador)
- Guardar aparece solo cuando hay cambios pendientes

**Assets y app.json**:
- Añadidos: `p-icon-transparent.png`, `p-icon-transparent-blanco.png`, android variants
- `app.json` actualizado: icon y splash usan la P transparente

**Agente scheduled programado** — corre a las 2am (08:00 UTC 2026-05-11):
- Implementa sistema de hints contextuales (bottom sheets, one-time, AsyncStorage)
- Fondero: perfil → menú → share
- Foodie: explorar
- Archivos a crear: `lib/hints.ts`, `components/hint-sheet.tsx`
- URL: https://claude.ai/code/routines/trig_01GactQsWZuPYcVwPesNq4Gh

### Decisiones importantes
- **No letterSpacing en ningún texto** — ley absoluta, sin excepciones
- **fontWeight solo '900' / '300'** — contraste tipográfico como mecanismo de jerarquía
- **Perfil fondero**: un solo card operacional (tipo + horario + pagos) — más limpio que 3 cards
- **Hints onboarding**: bottom sheet (Apple HIG), no spotlight/coach marks
- **Repo público**: `patioquehayhoy/patio` hecho público para acceso de agentes remotos

### Siguiente paso exacto
1. Mañana verificar commit del agente de hints en GitHub (`feat: contextual onboarding hints`)
2. `npx expo run:ios` para ver icono/splash con P transparente (requiere build nativo)
3. Validar visualmente hints en simulador
4. Push a `origin/v2-menu-vivo`

### Pendiente estructural de ese momento (resuelto después)
- Datos Foodie en Supabase: resuelto el 2026-05-15
- API key Google Maps para Android
- EAS build para release

## 2026-05-08 (cierre — sesión 2)

### Qué se hizo hoy
- **Share de lugar sin fricción**: botón de compartir en `app/patio/[id].tsx` (top bar junto al corazón) y en `app/explorar.tsx` (bottom sheet cuando hay lugar seleccionado). Usa `Share.share()` nativo de React Native — abre el share sheet del SO con mensaje pre-compuesto: nombre, categoría, zona, horario, dirección y link a Apple Maps.
- **Rating 5 estrellas con feedback estructurado**: en `app/patio/[id].tsx` se reemplazó el rating estático por estrellas interactivas. 5 estrellas → guarda directo. Menos de 5 → abre `Modal` bottom sheet con pills de razones estructuradas (Horario incorrecto, Ubicación confusa, Menú no disponible, Precio distinto, Atención, Estaba cerrado, Otro).
- **`lib/ratings.ts`** creado: `PatioRating`, `getPatioRating`, `savePatioRating` — mismo patrón que `lib/favorites.ts`, persiste en AsyncStorage.
- `npx tsc --noEmit` en verde al cierre.

### Qué se hizo hoy (sesión 1)
- Instalado `@expo-google-fonts/plus-jakarta-sans` como fuente de marca (alternativa a Stabil Grotesk, que es comercial)
- `app/_layout.tsx`: carga de `PlusJakartaSans_800ExtraBold` con `useFonts` + `SplashScreen.preventAutoHideAsync`
- `lib/theme.tsx`: exportado `Fonts.brand = 'PlusJakartaSans_800ExtraBold'` como token de fuente de marca
- Aplicado `fontFamily: Fonts.brand` en: `app/index.tsx`, `app/manifiesto.tsx`, `app/explorar.tsx`, `app/patio/[id].tsx`
- Viewport filtering en `explorar.tsx` ya estaba implementado (descubierto durante auditoría): `useMemo` + `onRegionChangeComplete={setVisibleRegion}` — quitado de pendientes.

### Decisiones importantes hoy
- **Plus Jakarta Sans** en lugar de Stabil Grotesk — editorial grotesca moderna, libre, feel similar al spec original
- **Share nativo**: usar `Share.share()` de React Native (sin deps extra) — cero fricción, mensaje pre-compuesto con Maps link
- **Ratings estructurados**: feedback por categorías concretas en lugar de texto libre — más accionable, menor fricción para el usuario

### Siguiente paso exacto
Abrir simulador y validar:
1. Fuente carga en index, explorar, patio detail y manifiesto
2. Botón de share en patio detail y en bottom sheet de explorar → abre share sheet nativo
3. 5 estrellas → guarda sin abrir modal; 1–4 → abre modal con pills; seleccionar razones y enviar; re-abrir patio y confirmar que rating persistió

Comando: `npx expo start --ios`

Una vez validado → push a `origin/v2-menu-vivo`.

### Pendiente que venía del historial
- Permisos de cámara/galería (requieren build — no sirve hot reload)
- Datos Foodie en Supabase: resuelto el 2026-05-15
- API key Google Maps para Android

## 2026-05-07 (cierre)

### Qué se hizo hoy
- `app.json`: permisos iOS de cámara/galería en `infoPlist` + plugins `expo-image-picker` y `expo-camera` — esto desbloqueará la función de foto en el próximo build
- `app/patio/[id].tsx`: botón "Cómo llegar" en pill del mapa (abre Apple Maps en iOS, Google Navigation en Android), back button robusto con `router.canGoBack()` + fallback a `/`
- `app/manifiesto.tsx`: botón de regreso propio (ya no dependía del header nativo que fallaba), `headerShown: false` en `_layout.tsx`, tagline `"Saaaaaaabes."` restaurado
- `CLAUDE.md`: bloque "Leer primero" con referencia a `docs/` y reglas de economía de builds EAS
- `lib/patios.ts` + `app/preview.tsx`: mejoras de búsqueda multi-token y limpieza de imports

### Decisiones importantes hoy
- **"Saaaaaaabes."** es el tagline oficial de Patio — posible registro de marca. No tocar
- **EAS builds son recurso limitado**: simulador primero, build solo cuando el sim no alcanza (permisos nativos, módulos nativos)
- **docs/ es la fuente de verdad del producto** — CLAUDE.md ahora lo referencia explícitamente

### Siguiente paso exacto — TAREA OVERNIGHT
Implementar fuente Stabil Grotesk como fuente de marca en toda la app.

Referencia: `docs/design/foundations/IDENTITY_AND_TYPE.md` (sección 2 y 4)
Fuente: Kometa — Stabil Grotesk (descargar o usar via expo-font si está disponible en Google Fonts / licencia libre; si no, buscar alternativa editorial de peso similar como DM Sans o Plus Jakarta Sans)

Regla operativa:
- Títulos de pantalla, nombre de negocio, hero text → Stabil Grotesk Bold
- UI general (labels, inputs, botones, metadata) → SF Pro (sistema, sin cambio)
- Fallback automático a SF Pro si la fuente no carga en runtime
- Implementar en `lib/theme.ts` como token `font.brand`
- Aplicar en: `app/explorar.tsx` (título selected), `app/patio/[id].tsx` (nombre del patio), `app/manifiesto.tsx` (intro), `app/index.tsx` (pantalla de entrada)
- NO aplicar en formularios, inputs ni metadata secundaria

Criterio de éxito: `npx tsc --noEmit` en verde, la fuente carga sin crash en simulador, fallback funciona si se comenta el import de la fuente.

### Pendiente que venía del historial
- Viewport filtering en `explorar.tsx` (`onRegionChangeComplete`)
- Permisos de cámara/galería (requieren build — no sirve hot reload)
- Datos Foodie en Supabase: resuelto el 2026-05-15
- API key Google Maps para Android

## 2026-04-28 (cierre)
- Push realizado a `origin/v2-menu-vivo` con commit `36fb33c`.
- `app/preview.tsx`: estado vacío de `Compartir` quedó sin CTAs (solo icono + leyenda), con composición más compacta.
- Se redujo alto/padding vertical para evitar card gigante.
- Verificación de perfiles: Foodie (`app/cuenta.tsx`) y Fondero (`app/perfil.tsx`) siguen activos.
- `npx tsc --noEmit` en verde al cierre.

## Siguiente paso exacto
- Abrir simulador en `Compartir` con menú vacío y hacer microajuste final si aún se percibe descentrado:
  - `shareCardEmpty.minHeight`
  - `scrollBodyEmpty.minHeight`
  - `emptyWrap.paddingVertical`
- Si hay ajuste, volver a correr `npx tsc --noEmit`, commit y push.

## 2026-04-26 (sesión 2)
- `app/explorar.tsx`: mapa vivo — búsqueda inline en topBar (sin navegación a pantalla separada), pins reactivos (punto pequeño neutral → ring completo al seleccionar), `showHeader`/`selectedId` desacoplados (header solo al tocar explícitamente), `tracksViewChanges={true}` con keys estables (resuelve crash al escribir), `MapView.onPress` deselecciona.
- `app/cuenta.tsx`: rediseño completo — sheet modal con `presentation: 'transparentModal'` + BlurView backdrop (mapa visible/blureado detrás), botón X circular, identidad compacta, sin labels de sección, rows 52pt, "Cerrar sesión" neutral, "Tengo un negocio →" ghost link.
- `app/buscar.tsx`: texto genérico ("lo que se te antoja") — elimina referencia a "platillo".
- Filosofía formalizada: 4 principios del producto completados (ver GOAL.md).
- Decisión de escala de mapa: viewport filtering para MVP → clusters cuando haya 50+ patios por zona.

## 2026-04-26
- `patio/[id].tsx`: mapa real con `MapView` + pin consistente con `explorar`. Corazón de favoritos funcional (carga estado al abrir, persiste en AsyncStorage).
- `explorar.tsx`: design pass — `BlurView` en botones flotantes y sheet, `LinearGradient` como velo del mapa, bordes `hairlineWidth` con opacidad baja, sombras reducidas.
- Instalados `expo-blur` y `expo-linear-gradient` (SDK 54 compatible).
- `CLAUDE.md` actualizado con specs de implementación: glass, gradientes, líneas finas, jerarquía tipográfica, radios.

## Hecho
- Se auditó el repo completo (rutas, librerías, stores, servicios y scripts).
- Se documentó objetivo, arquitectura y estado operativo real del proyecto.
- Se definió una operación de continuidad multi-agente basada en docs dentro del repo.
- Se refactorizó `app/login-callback.tsx` para soportar `code`, `token_hash` y `token`, con fallback de sesión e inicialización vía `initializeSignedInUser`.
- Se corrigió el error de typecheck en `app/_layout.tsx`; `npx tsc --noEmit` queda pasando.
- En `app/menu.tsx` se movió el acceso a foto a un botón redondo centrado estilo HIG (64px, `camera.fill`) y se retiró la cámara inline de la primera sección.
- En `app/preview.tsx` se corrigió la detección de vacío para basarse en platillos reales y se agregó empty state con icono `doc.text` + CTA “Ir al menú”.
- En `app/preview.tsx` se evitó mostrar subtítulo duplicado cuando una sección tiene el mismo nombre del grupo (ej. `MENÚ DEL DÍA`).
- En `app/menu.tsx` y `app/foto-menu.tsx` se agregó prefijo visual `$` en campos de precio de sección y platillo.
- El botón de agregar en secciones de bebidas ahora muestra `+ agregar bebidas`.
- En `app/foto-menu.tsx` se eliminó el ícono de cámara dentro de la primera sección en review y se removió el badge `IA`.
- En `app/menu.tsx` y `app/foto-menu.tsx` las cards de platillo regresaron a fondo blanco y se ajustó alineación visual de precios a la derecha.
- En `app/preview.tsx` se dejó de destacar `MENÚ DEL DÍA` en naranja y se migró parsing de precios desde descripción a precio de item visible.
- Se reforzó layout para anclar bloque de precio al extremo derecho y mantener consistencia con botón `×` en cards de sección/platillo.
- Se añadió empty onboarding state en `app/menu.tsx` para escenario sin secciones (evita pantalla vacía).
- Se reemplazó iconografía de cámara en `foto-menu` idle por icono de cámara consistente y color accent.
- Se homologó `+ agregar platillo` en `app/menu.tsx` y `app/foto-menu.tsx` con alineación izquierda y estado presionado gris.
- Se ajustó el ícono de cámara en `app/foto-menu.tsx` (idle) para usar color accent y mejor consistencia visual/posición.
- Se limpiaron imports no usados en `app/foto-menu.tsx` (lint).
- Se cambió `app/menu.tsx` para iniciar vacío/onboarding cuando no hay menú guardado (sin autogenerar secciones).
- En `app/menu.tsx`, `Crear secciones sugeridas` ahora abre modal de selección por pills (estilo “widgets”) antes de crear secciones.
- Se compactó el layout del bloque de precio en encabezado/platillo para pegar más el `$` al extremo derecho junto al valor y la `×`.
- Se aplicó transparencia al CTA `+ agregar platillo / + agregar bebidas`.
- Se refinó el modal de plantillas con heurística por tipo de negocio y UI HIG (sin copy literal de widgets): plantillas `Fondita`, `Taquería`, `Repostería`, `Mariscos`, `Personalizado`.
- Se corrigió la selección visual invertida: seleccionado ahora usa fondo accent y texto blanco.
- En `app/menu.tsx` se eliminó el espacio visual sobrante entre `$` y número, compactando el bloque de precio junto a la `×` (`$0x`).
- En `app/menu.tsx` el header de sección quedó alineado a base inferior y sin kerning en títulos; además se añadió separación tipo tab entre título y bloque de precio.
- En `app/menu.tsx` se aplicó rediseño de platillo card estilo referencia (sin slash, nombre+descripción en columna izquierda, precio junto a `×` con color homogéneo).
- En `app/preview.tsx` se simplificó render de compartir para filas limpias de platillo (sin encabezados de sección), manteniendo precio al lado derecho.
- En `app/menu.tsx` y `app/foto-menu.tsx` se migró `×` a botón circular para mejorar usabilidad táctil; se retiró la palomita en `menu` y se dejó handle discreto.
- Se refinó interlineado de tipografía en cards para reducir sensación de “texto suelto” y acercar ritmo visual a HIG.
- En `app/menu.tsx` se removió el estilo circular de `×` y se reubicó `×` de platillo a esquina superior derecha (clean look, menos ruido).
- En `app/menu.tsx` y `app/foto-menu.tsx` se compactó la composición de cards a patrón lista (separadores hairline, menos contenedor interno), manteniendo edición inline.
- En `app/menu.tsx` se reemplazó “secciones incluidas” por checklist estable con checkboxes (no desaparece al deseleccionar) y botón de crear con estado disabled cuando no hay selección.
- En `app/preview.tsx` se recuperó la jerarquía real de compartir: título de grupo, encabezado de sección y precio de sección visible/alineado a la derecha.
- En `app/preview.tsx` se dio ancho consistente a la columna de precios para que no salte entre sección y platillo.
- En `app/foto-menu.tsx` se limpió ruido textual de Vision (`menu/menú`) antes de persistir nombre/descripción.
- En `app/preview.tsx` se añadieron sub-bullets automáticos cuando la descripción de un platillo trae variantes separadas.
- Se corrigieron los refs tipados de `Swipeable` en `app/foto-menu.tsx`; `npx tsc --noEmit` vuelve a pasar.
- Arrancó V3 MVP de ubicación: `app/perfil.tsx` ya permite decidir si la dirección se muestra.
- En `app/preview.tsx` la dirección visible ahora tiene CTA `Abrir en Maps`.
- El deep link de Maps usa Apple Maps en iOS y Google Maps web search en Android.
- En `app/perfil.tsx` se pulió jerarquía/espaciado de la sección de negocio.
- En `app/perfil.tsx` el giro del negocio dejó de ser una fila de pastillas y ahora es una ruleta vertical tipo picker con snap al centro.
- En `app/perfil.tsx` la sección `Operación` quedó como bloque minimalista tipo Settings: apertura, cierre y métodos de pago agrupados.
- `app/perfil.tsx` quedó sin warnings de lint; queda pendiente solo el warning conocido de `app/onboarding.tsx`.
- Se actualizó `docs/GOAL.md` con filosofía V3: Patio debe hacer evidente la siguiente acción, no entregar datos para que el usuario piense de más.
- Dirección de producto V3: experiencia principal tipo foodie/exploración, con acceso de negocio discreto tipo Uber; evitar un switch visible permanente Foodie/Fondero.
- Ratings iniciales: 5 estrellas con feedback estructurado si baja de 5; no iniciar con reseñas abiertas ni señales complejas.
- Se añadió principio de eficiencia: IA por lote con salida estructurada, validaciones determinísticas en código/backend y cache cuando no cambió el input.
- Se añadió principio de mapa eficiente: evaluar H3/geohash/S2, usar celdas/zonas y precisión bajo demanda en vez de tracking fino permanente.
- Se creó `app/explorar.tsx`: home Foodie inicial con mapa liviano, pins seleccionables, filtros simples y Top 10 curado/mock.
- `app/explorar.tsx` fue rediseñado a estructura full-bleed tipo dashboard logístico: mapa como superficie principal, controles flotantes y bottom sheet inferior.
- Se actualizó `app/index.tsx`: `Busco comida` entra a Explorar; `Tengo un negocio` revela el login de fondero. Desde Explorar el acceso de negocio es discreto.
- Se limpió `app/onboarding.tsx`: fuera reset forzado de AsyncStorage y warning de hook. `npm run lint` queda limpio.
- Se quitó de `app/perfil.tsx` el toggle `Mostrar ubicación`; `app/preview.tsx` muestra dirección/Maps si existe dirección, sin depender de `direccion_visible`.
- `app/explorar.tsx` ahora usa 5 Patios mock reales de Irrigación/Miguel Hidalgo: Cochitacos, Cíntora Taquería, Don Bonachón, AAATTACO y Restaurante Vianca.
- Se refinó el bottom sheet de `Explorar` con cápsula glass de lugar seleccionado, tomando la nueva referencia visual.
- `Explorar` cambió `Top 10` por `Cerca de ti`, con ratings fake 5.0 y horarios fake; recomendaciones/top queda como apartado futuro.
- `Explorar` se simplificó: fuera zoom fake, fuera botón tienda/switch visible, fuera contador flotante; queda menú/cuenta, búsqueda, favoritos y expandir mapa/lista.
- Se creó `lib/patios.ts` con 5 Patios mock de Irrigación/Miguel Hidalgo y menú estructurado por platillos/tags.
- Se creó `app/patio/[id].tsx` como `Ficha de Patio`: menú de hoy como contenido principal, detalles mínimos y mapa mock.
- Se creó `app/buscar.tsx` con búsqueda por platillo dentro del menú, no por nombre de negocio. Ejemplos: `mole`, `enchiladas`, `anis`, `tacos`.
- Se creó `lib/favorites.ts` con persistencia local de favoritos en AsyncStorage.
- Se creó `app/favoritos.tsx` con lista y empty state.
- Se creó `app/cuenta.tsx` como cuenta Foodie minimalista: accesos a Buscar/Favoritos, Soporte y Sesión; se quitó `Tengo un negocio` de esta pantalla.
- Se agregó `components/agent-spinner.tsx` y se sustituyeron spinners principales de login/callback/foto-menú.
- Se instaló `react-native-maps@1.20.1` con Expo y `app/explorar.tsx` usa `MapView` real con markers custom.
- `lib/patios.ts` ahora incluye coordenadas aproximadas para los 5 Patios mock.
- Decisión vigente de costos/mapa: MVP con mapa nativo simple + pines propios, sin Places/Directions/Distance Matrix/geocoding repetido/tracking fino. Si se necesita ruta, abrir app externa de mapas.

## Pendiente
- Validar en simulador el flujo Foodie completo: mapa, búsqueda por platillo, ficha pública, favoritos y cuenta.
- Validar en dispositivo el flujo de ubicación (`perfil` -> `preview` -> `Abrir en Maps`).
- Conectar Explorar/Buscar/Favoritos a Supabase y ubicación real por zona/celda.
- Configurar API key de Google Maps restringida para Android/Google provider antes de builds Android reales; iOS puede probar con provider nativo.
- Definir estrategia de geoceldas (H3/geohash/S2) antes de tracking fino.

## Siguiente paso exacto
Probar en simulador `Busco comida -> Explorar` con `MapView` real; si el mapa no renderiza, revisar si el entorno necesita dev build por `react-native-maps`.

## Archivos tocados
- app/login-callback.tsx
- app/_layout.tsx
- app/menu.tsx
- app/perfil.tsx
- app/preview.tsx
- app/foto-menu.tsx
- app/explorar.tsx
- app/buscar.tsx
- app/cuenta.tsx
- app/favoritos.tsx
- app/patio/[id].tsx
- lib/patios.ts
- lib/favorites.ts
- components/agent-spinner.tsx
- docs/STATE.md
- docs/GOAL.md
- docs/ARCHITECTURE.md
- docs/HANDOFF.md
- docs/AGENT.md

## Decisiones vigentes
- Antes de cualquier tarea, leer: `docs/GOAL.md`, `docs/ARCHITECTURE.md`, `docs/STATE.md`, `docs/HANDOFF.md`.
- No depender del historial de chat para continuar trabajo.
- No rehacer código existente sin necesidad; extender y corregir de forma incremental.
- Al cerrar cualquier tarea, actualizar mínimo `docs/HANDOFF.md` y `docs/STATE.md` si cambió el panorama.

## Riesgos / dudas
- Aunque el callback es más robusto en código, aún falta prueba manual en dispositivo real.
- Hay cambios locales previos en el working tree que deben respetarse para no pisar trabajo en curso.
- Hay secretos/configuración sensible en el repo que conviene revisar antes de release.
# Actualización de producto · 26 julio 2026

## Tesis cerrada

**Ven por la herramienta, quédate por la red.**

Patio adquiere por utilidad: buscar en el mapa, guardar y crear colecciones. Crece
por distribución: una persona comparte su colección; sus amigos llegan por esa
lista y después crean las suyas. Creadores como Tacotíos o Soyelarturito no son
un vertical aparte: son nodos de distribución dentro de la misma red local.

## Modelo de interacción

- **Guardar** (`bookmark`): conservar un lugar. No significa seguir ni activa avisos.
- **Colección**: mapa/lista con nombre propio. Puede ser privada, compartida por
  enlace o pública en el perfil.
- **Seguir**: relación entre personas/curadores. Permite descubrir sus colecciones.
- **Avisos**: preferencia explícita; nunca se infiere de guardar.
- El permiso de iOS se solicita justo cuando el usuario activa un aviso. Ajustes
  solo aparece si el sistema lo bloqueó.

## Navegación Foodie

1. **Mapa** — buscar, filtrar y ver resultados.
2. **Colecciones** — Guardados y mapas propios.
3. **Perfil** — identidad, perfil público, avisos y cuenta.

Se eliminó el flujo doble de activar categorías en “Lugares” y regresar al mapa.
Los filtros pertenecen al mapa. Los textos tipo onboarding no viven
permanentemente arriba de pantallas raíz.

## Identidad y confianza

El visitante puede explorar y guardar localmente sin cuenta. Para reseñar,
publicar una colección o seguir personas verifica correo y completa nombre +
primer apellido. Se muestra `Nombre A.`; el correo nunca es público. Foto y bio
son opcionales y secundarios. No hay reseñas anónimas.

## Alcance de esta entrega

Incluido: colecciones locales, visibilidad de colección, onboarding de identidad
y esquema Supabase para perfiles, colecciones y follows.

Fuera por ahora: importar Notion, mensajes directos, tours, constructor avanzado
de rutas, ruleta visual y monetización activa. Son expansión, no requisitos para
cerrar el núcleo.
