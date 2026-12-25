# Patio Design Principles

Use this file as the shared product and UI reference for Patio. Prefer these rules over generic app patterns when designing or refining screens in this repo.

> ⚠️ **Separación importante:**
> Las secciones **Core Direction → Role Principles** son principios durables: aplican siempre.
> La sección **Current UI Decisions** son decisiones vigentes y cambiables — pueden replantearse
> en una exploración de diseño (Claude Design u otra) sin violar los principios.
> La biblia fundacional vive en [`design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md`](design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md).

## Core Direction

- Prioritize iOS-native patterns and behavior before custom UI.
- Aim for a Tahoe-like feel: calm surfaces, soft hierarchy, crisp spacing, restrained accents.
- Borrow Notion's restraint in secondary actions: low noise, clear hierarchy, simple controls.
- Keep the product feeling warm and approachable, but never cluttered.

## Interaction Rules

- Keep one clear primary action per area.
- Secondary actions should not compete with the primary action.
- Use action sheets or bottom sheets for grouped secondary or destructive actions instead of inline expanded panels when possible.
- Hide destructive actions behind a secondary entry point unless the task explicitly requires always-visible danger actions.
- Prefer simple disclosure patterns:
  - closed state: `chevron.right`
  - open state: `chevron.down`

## Estados de botón y validación (2026-11-01)

Base: heurísticas 1 y 5 de Nielsen (estado visible del sistema, prevención de
errores) y la validación en línea de Luke Wroblewski.

- Las reglas se dicen antes de actuar, junto al campo (p. ej. «Puedes cambiarlo
  una vez cada 15 días»), nunca solo en una alerta después de tocar Guardar.
- La acción principal muestra un estado por momento: falta algo (apagado, dice
  qué: «Falta el nombre», «Elige las estrellas», «Falta un platillo»), listo,
  en curso («Guardando…» con indicador) y hecho («Guardado», que se queda hasta
  que la persona vuelve a editar, nunca se va por tiempo).
- Un error de un campo se muestra debajo de ese campo, no en una alerta.

## Comunidad y seguridad (2026-11-01)

- Todo lo que se ve como acción funciona y se guarda. Los comentarios en
  reseñas viven en Supabase; las reseñas de demostración son solo de desarrollo.
- Comentarios como Instagram: respuestas de un solo nivel, «me gusta», eliminar
  (autor del comentario o de la reseña) y «Reportar». El negocio comenta con su
  nombre y sello en las reseñas de su Patio.
- El servidor filtra insultos y lenguaje ofensivo en todo texto público
  (`moderation_terms`); la jerga cotidiana y las palabras de comida no se
  bloquean. La pantalla explica el rechazo con una frase, nunca como error de red.
- Perfil privado como Instagram: nombre, foto y reseñas visibles; listas y a
  quién sigues, solo para quien apruebas. Las solicitudes viven en Actividad.
- Nombres (negocio y persona): dos cambios cada 14 días, dicho antes de
  escribir. Dos negocios pueden llamarse igual; la colonia los distingue.
- El nombre de quien reseña o comenta abre su perfil: así se encuentra a la
  gente para seguirla.
- Avisos por lugar (2026-11-02), como la campana de YouTube o Instagram:
  seguir no obliga a recibir todo. «Siguiendo ▾» → «Silenciar avisos» /
  «Activar avisos» (el botón muestra la campana tachada si está silenciado);
  Notificaciones → Menú de hoy → «Elegir lugares» para hacerlo de todos a la
  vez. Contra la fatiga de avisos: un aviso de menú por lugar al día y como
  máximo tres al día por persona (servidor). Al tocar «Seguir» aparece una
  barra flotante «Listo: te avisamos en cuanto publique · Cambiar»; se va cuando la
  persona la cierra, la cambia o se mueve por la ficha, o sola a los 4 s
  (Parco y Jev, 24 dic 2026). Sin cuenta dice «Entra para recibir sus avisos ·
  Entrar»: la cuenta se pide cuando sirve, nunca al abrir la app.
- Ficha del lugar (2026-11-02, cerrado con Parco, revisado en simulador):
  - Identidad sobre la foto, en la misma retícula de 20 que volver y
    compartir: el nombre a todo lo ancho (dos líneas en `Type.screen` o
    `Type.title`, hasta tres en `Type.section`; nunca se encoge a mano) con
    el sello pegado a la última palabra y, a 4 debajo, una línea con «N
    seguidores» a la izquierda y «Seguir» a la derecha (encabezado de X).
    Se probó en dos columnas y con Monument los nombres cortos («Cocina
    Lupita») partían en dos líneas: el nombre necesita todo el ancho. Sin
    «Cómo llegar»: el mapa ya abre indicaciones.
  - La descripción del negocio (Editar mi negocio, hasta 80) va sobre la
    foto, entre el nombre y los seguidores, siempre completa (dos renglones
    como máximo), como la bio de un perfil. Se probó en un renglón con
    «más» y Parco la descartó; dentro de la tarjeta se veía ajena. La foto mide 320 y crece sola si un
    nombre de dos renglones con la descripción abierta no cabe debajo de
    volver y compartir.
  - Jerarquía y grupos de la identidad (auditada 2026-11-02): dos grupos,
    «quién es» (nombre → 2 → descripción) y «tu relación» (seguidores y
    Seguir), separados por 16, el doble o más de lo que separa a cada
    elemento dentro de su grupo. Razones: proximidad de Gestalt
    (https://www.nngroup.com/articles/gestalt-proximity/); Apple, agrupar lo
    relacionado y dar aire entre grupos
    (https://developer.apple.com/design/human-interface-guidelines/layout);
    Jorge de Buen, *Manual de diseño editorial*: un texto queda más cerca de
    lo que describe que del bloque siguiente, y los blancos entre bloques se
    miden con el interlineado (aquí 20 del texto → 16 entre grupos). Sin
    descripción, la fila va a 4 del nombre: Monument trae aire propio abajo
    y con 16 el nombre se veía flotando (compensación óptica); y que
    «más» y «Seguir» no compitan por el mismo toque (objetivos de 44).
    Tamaños por rol: nombre `Type.screen`, descripción 15 blanca,
    seguidores 14 al 86 %, un solo naranja.
  - Lugar de «Seguir» (2026-11-02, decisión de Claude con aval de Parco;
    asesoría de Jev en `docs/research/jev-ficha-seguir-2026-11-02.json`):
    seguidores a la izquierda y «Seguir» compacto a la derecha en la misma
    línea. Jev la eligió entre cinco (51–61 %): un botón a todo lo ancho se
    encuentra un poco mejor pero estorba el doble para llegar al menú; arriba
    junto a compartir se ve más ordenado pero cuesta encontrarlo, sobre todo
    a una persona mayor.
  - El estado del día vive en la tarjeta: «Se acabó por hoy» es el primer
    bloque y el menú solo se atenúa (sin caja ni etiqueta «Agotado»).
  - Ritmo en la retícula de 8: tarjeta 24 arriba → menú; nombre y
    descripción a 2; platillos a 12; secciones a 24 sin líneas (el espacio
    separa; línea y espacio a la vez es doble); título de sección en
    `Type.section` con mayúscula inicial (2026-11-08: la etiqueta gris de 11
    perdía contra el platillo de 16); menú → 32 → detalles; mapa → 32 →
    reseñas.
  - Calificación «★ 4.8 (126)» al inicio de la línea de datos (Jev, 8 nov);
    tocarla baja a las reseñas, que siguen al final de la ficha.
  - Distancia y precio (2026-11-08, Parco eligió B) van en la línea de
    seguidores, junto a «Seguir», cuando caben en un renglón; si no caben,
    bajan a su propia línea a todo lo ancho. La colonia y la dirección van
    completas bajo el mapa (como Google); en listas, la colonia puede bajar a
    dos renglones, nunca con «…».
  - Menús de 4 secciones o más: barra de secciones fija arriba al bajar por
    el menú (sin «volver»), fondo sólido del lienzo y desvanecido en las
    orillas.
  - En desarrollo, los lugares de ejemplo muestran seguidores sintéticos.
- Seguir, como Instagram (2026-11-02): se siguen personas y lugares. Una lista
  pública ofrece «Seguir a [nombre]», la persona que la armó, porque sus listas
  viven en su perfil.
  «Guardar» ya no se usa para lugares. La ficha lleva «Seguir» (naranja) y
  «Siguiendo» (abre Agregar a una lista y Dejar de seguir). La pestaña del
  Foodie se llama «Siguiendo».
- Números públicos como Instagram: el perfil muestra reseñas, «me gusta»
  recibidos, seguidores y siguiendo (personas y lugares); el negocio muestra
  seguidores. Tocar el número abre quién sigue, también en un lugar. En un
  perfil privado que no sigues, los lugares que sigue no se muestran.
- Bloquear vive en el ••• de perfiles y reseñas; «Cuentas bloqueadas» solo
  aparece en Perfil cuando bloqueaste a alguien.

## Bibliotecas: Guardados y Menús (2026-11-01)

- Patios abre con los abiertos primero (28 nov; antes A–Z): «Abiertos ahora»,
  «Cerrados ahora» y «Sin horario», de la A a la Z en cada grupo. A–Z sigue en
  «···» → Orden, con barra de letras desde 20 lugares. Menús conserva el orden
  por fecha porque es un historial. Los dos en cajas con su etiqueta
  ([DESIGN_SYSTEM](DESIGN_SYSTEM.md), «Bibliotecas en cajas»).
- Las listas se ordenan A–Z (las fijadas primero) en todas las hojas.
- Botón de listas en Patios: `list-outline`. Menús ya no tiene listas ni Racha
  (Parco, 28 nov 2026).
- El mapa llega hasta el borde: la barra flotante no lleva degradado encima
  del mapa (sí sobre listas que pasan por debajo).

## Captura de menú (2026-11-01)

- El nombre de un platillo se ve completo mientras se escribe (el campo crece,
  como en un chat) y queda en una línea con «…» al pasar al siguiente.
- Precio propio y descripción son opcionales. El precio vive a la derecha
  del nombre (2026-11-02, Parco): «+ Precio» y ahí mismo nace el campo. Sobre
  el teclado, «Siguiente» pasa al precio del platillo de abajo (llenar varios o
  saltarse uno) y «Listo» cierra (cambiar solo uno). «Agregar descripción»
  sigue debajo del nombre; los cambios del renglón se animan 200 ms. El precio
  del día sigue arriba, sin cambios.
- Al publicar: un solo paso. Se ve el póster de lo publicado con «Publicado»
  arriba, «Editar» junto al menú, «Compartir como imagen» y «Listo».

## Tablero del negocio (2026-11-02)

- Actividad abre con seguidores y «me gusta» en platillos (total y esta
  semana) y lo que más gusta. Tocar seguidores abre quién te sigue.
- Cada platillo muestra su número de «me gusta» junto al corazón, para todos.
- En un perfil, tocar «seguidores» o «siguiendo» abre la lista (como
  Instagram). En uno privado que no sigues, no se abre.
- Filtro por giro en el mapa: siempre la lista completa de giros
  (`lib/patio-categories.ts`); en Guardados, solo los giros que guardaste.
- Un solo nombre por giro en alta, edición, filtros y mapa («Tacos», «Café»).

## Navigation Rules — Ley de Jakob (2026-11-01)

La gente pasa casi todo su tiempo en otras apps y espera que Patio funcione
igual (Jakob Nielsen, Nielsen Norman Group). Por eso:

- Barra inferior con 5 destinos como máximo.
- Inicio a la izquierda y Perfil a la derecha.
- Crear va al centro de la barra, nunca escondido arriba en una pantalla.
  Negocio: `Menús · Actividad · + · Mi Patio · Perfil`: cinco para que el «+»
  quede al centro exacto (Parco eligió esto sobre los 4 que prefería Jev). Foodie
  no crea en el día a día, así que su barra no lleva «+».
- Deslizar desde el borde izquierdo regresa; no se desactiva.
- Jalar hacia abajo actualiza toda lista que viene del servidor.
- Perfil en un solo nivel, como Claude y la mayoría de apps: quién eres
  arriba (negocio: nombre, estado de hoy, Editar mi negocio y Plan; Foodie:
  perfil, perfil público, Actividad y Plan) y abajo los ajustes compartidos
  (`components/account-settings.tsx`): Preferencias, Ayuda y, al final,
  Cuenta con Cuentas bloqueadas, Cerrar sesión y Eliminar. Nunca ajustes
  dentro de ajustes ni un engrane que esconda otra pantalla de ajustes.
- El giro del negocio se elige en el alta y en Editar solo se muestra; el
  cambio se pide a soporte (protege mapa, reseñas por giro y datos).

## Layout Rules

- Add generous vertical breathing room between action groups.
- Avoid making unrelated controls look like equal siblings.
- Keep CTA groups visually separated:
  - primary action first
  - secondary escape hatch after visible spacing
- Prefer centered, contained controls over full-width controls when the action is secondary or optional.
- Avoid jumpy layouts. If content switches between variants, stabilize height or width so the screen does not visibly shift.

## Un solo sistema (2026-11-28 y 29, sustituye la escala del 2 nov)

Una medida por función en toda la app. Si algo no cabe, cambia el contenido, no
la medida. Números, piezas y excepciones: [DESIGN_SYSTEM](DESIGN_SYSTEM.md), «Un
solo sistema»; se ve en el brandbook (`artifacts/patio-sistema.html`, partes 2 a 4).
Reabrió, con el sí de Parco, los márgenes de 20 y 24, los íconos de 21 y la letra
de 14 (2 nov), los resultados del Mapa sin cajas (10 oct) y «Seguir» de 32. El 29 nov,
con los valores oficiales de Apple: la cápsula y el alto de 54 de los botones, el 12 de
adentro, el contorno, las líneas entre filas y los títulos en mayúsculas
([BOTONES_Y_ESQUINAS](BOTONES_Y_ESQUINAS_2026-11-29.md)).

- **Confirmación:** `Button`, 50 de alto y esquina 12.5, texto 16/700. La que la
  acompaña, igual y en gris.
- **Estados:** falta algo → gris y el texto dice qué falta; listo → naranja; en curso →
  naranja con indicador. Nunca el color a medias.
- **Al tocar:** la fila y la caja se iluminan en gris (no se apagan); lo elegido se queda
  iluminado con texto e ícono en acento.
- **Barra:** 52 de alto, 14 a los lados; volver es una caja de 44 con chevron de
  20; título 17/22; acciones de texto («Listo», «Editar») 16/700 (`NavBar`).
- **Vidrio:** `GlassIconButton` de 40 con ícono de 20; sobre la foto de la ficha,
  círculo de 44.
- **Seguir:** compacto de 112 × 36 (esquina 9), texto 15/700, área de 44, igual en
  ficha, perfil y lista pública. Mismo ancho en sus dos estados.
- **Elegir:** lo elegido va en acento (opciones y días); entre dos o tres, sobre un riel
  gris (`Segmented`). El peso no cambia al elegir: nada se mueve.
- **Marca (Monument):** de 20 en adelante y siempre por `Type`; sin `fontWeight`.
- **Esquinas:** lo que se toca, su alto entre cuatro · 12 fotos y lo iluminado · 18 cajas,
  menús y diálogos · 26 hojas · redondo lo que flota y las personas.
- **Color:** el naranja sale de la paleta (`Colors.accent`, `t.accent`).
- **Alineación óptica (2026-11-03):** cuando un título grande va sobre texto
  chico, se alinea la tinta, no la caja: `lib/optical.ts` resta el margen
  propio de la primera letra (medido de Monument y Neue Montreal). Así la
  «C» de un nombre y el «7» de los seguidores caen en la misma vertical.
- **Mapa personal (2026-11-03):** pin naranja = lugar que sigues; gris =
  por conocer. La pestaña del Foodie vuelve a llamarse «Guardados»; el
  botón de la ficha sigue diciendo «Seguir».
- **Precio de platillo:** vacío y lleno comparten el mismo hueco (alto 28,
  radio 10): vacío con borde fino y «+ Precio», lleno con fondo y «$».

## Visual Style

- Use light, clean backgrounds with subtle warmth.
- Keep borders soft and low-contrast: one point, Apple's separator colour.
- Use shadows lightly; depth should feel airy, not heavy.
- Prefer rounded geometry and smooth radii, especially for sheets, cards, and pills.
- Accent color should be used sparingly and mostly for clear calls to action.
- For map/exploration surfaces, use the shared logistics-dashboard references as structural direction: pale desaturated map, thin route/pin language, floating controls, translucent panels, dense list rows, and calm hierarchy. Do not copy the neon green palette; keep Patio's warmer accent system.
- Prefer full-bleed map composition with overlays instead of placing a small map inside a decorative card.
- Bottom sheets and floating panels should feel like glassy operational surfaces: large radius, low border contrast, restrained shadow, enough transparency/softness to keep map context visible.
- Lists inside Foodie/Map flows should be dense but breathable: strong item name, concise metadata, right-aligned key value, and one clear affordance.

## Copy Rules

- Use short, direct labels.
- Prefer generic verbs when the action applies to multiple content types.
- Avoid over-explaining in persistent UI.
- Put explanatory detail in sheets, helper text, or follow-up surfaces instead of the main layout.
- Prefer already learned icon grammars for dense social action bars. Keep visible
  labels out when icons and counters are conventional, but always provide complete
  accessibility labels.
- Synthetic product data may exercise edge cases; synthetic editorial commentary
  must not appear as if it were a fact about a real business.

## Recognition and trust surfaces

- Recognition is represented by compact icon medals, never promotional pills.
- A medal must be derived from a named, measurable signal; it is not decoration.
- Multiple medals may coexist without competing with the menu or primary action.
- Explanations reuse a stable information surface instead of expanding the layout.
- Operational facts immediately above the map use three aligned columns: schedule,
  accepted payments, and real opening year.
- Popularity, republication, corroboration and verification are different concepts;
  never collapse them into one score.

## Current UI Decisions (cambiables)

> Estas son decisiones de la versión actual. Una exploración de rediseño puede proponer
> cambiarlas siempre que respete los principios de arriba.

- In menu editing, `Agregar sección` is the persistent primary action.
- Menu utilities like changing source, re-choosing a template, or deleting should live under `Más opciones`.
- For menu item creation, use `Agregar` instead of content-specific labels when the item could be a platillo, bebida, guarnición, postre, salsa, or similar.
- Template picking should feel like a quick starting point, not a branching workflow.

## Role Principles

- `Fondero` tools should optimize for speed, confidence, and low-friction editing.
- `Foodie` tools should optimize for clarity, discovery, and trust.
- Shared components may reuse styling, but each role should preserve its own primary job to be done.
