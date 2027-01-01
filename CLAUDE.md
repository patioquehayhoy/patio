# Patio — Reglas de diseño

> Contrato vigente de UI: `docs/DESIGN_SYSTEM.md`, revisado 2026-10-12.
> Las medidas son decisiones de Patio, no mandatos numéricos de Apple.
> La auditoría y sus límites están en `docs/DESIGN_AUDIT_2026-10-10.md`.

## Contexto de producto — LEER PRIMERO

Antes de cualquier cambio de UI, copy o flujo, leer los siguientes documentos en este orden:

0. `docs/ROADCONTROLLER.md` — mapa operativo superior: frentes, estado, fuentes de verdad, no-mezcla
1. `docs/GOAL.md` — filosofía de producto, principios de experiencia, objetivos técnicos
2. `docs/PATIO_DESIGN_PRINCIPLES.md` — reglas de interacción, layout, copy y rol Fondero/Foodie
3. `docs/DESIGN_SYSTEM.md` — sistema de diseño completo: paleta, tipografía, glass, spacing, referencias REF-001 a REF-007
4. `docs/design/foundations/IDENTITY_AND_TYPE.md` — identidad de marca y sistema tipográfico
5. `docs/design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md` — biblia de diseño (WWDC17 Mike Stern): 12 principios + filosofía humano-no-usuario
6. `docs/HANDOFF.md` — estado actual y decisiones recientes
7. `docs/STATE.md` — estado de features y flujos
8. `docs/USER_TYPES.md` — tipos de usuario: qué viene a hacer cada uno, qué paga y qué nunca ve

**Reglas de marca no negociables:**
- **Sale el par de marca** (Parco, 28 dic 2026): «¿Qué hay hoy?» ya tiene dueño (Colima,
  quehayhoy.com.mx) y el nombre «Patio sabe.» ya dice «sabe». La firma es el logo con la bio
  «Descubre qué comer cerca de ti.» (entrada, acceso del negocio, póster) y el manifiesto cierra
  con «Patio saaaabe.» (con cuatro «a»; la dirección y el @ siguen siendo patiosabe). Ni «¿Qué hay hoy?»
  ni «Saaaaaaabes.» como tagline.
- **PROHIBIDO el lenguaje comparativo** "no es X, es Y" ("Esto no es un delivery…", "no es solo un menú…"). Es contaminación de identidad verbal: se afirma lo que Patio ES, sin apoyarse en negaciones (ley dictada 2026-07-07)
- El tono es humano, local, editorial — nunca genérico ni de marketing
- Fondero y Foodie son roles distintos con JTBDs distintos. **Derogado
  2026-08-24:** la prohibición total de "no mezclar ni contaminar sus
  flujos" quedó eliminada por decisión de Alejandro — estaba haciendo daño
  al bloquear que dos pantallas que resuelven el mismo problema (ej.
  Guardados y Menús: organizar una colección propia) compartan el mismo
  lenguaje visual y de interacción. Ahora la regla es la inversa: cuando dos
  pantallas hacen lo mismo, DEBEN compartir tarjeta/filtro/selección/vacío
  en vez de reinventarse por separado (ver caso Guardados↔Menús). Lo que
  sigue sin mezclarse es el CONTENIDO y el JTBD de cada flujo — un Fondero
  no ve lugares guardados, un Foodie no ve sus menús — no la forma en que se
  construyen las pantallas.
- **LEY TIPOGRÁFICA ABSOLUTA — CERO VIUDAS:** ningún título, subtítulo, párrafo,
  ayuda, alerta o CTA de varias palabras puede dejar una palabra sola en la
  última línea. Todo copy estático de UI debe pasar por `noWidow()` de
  `lib/typography`; el contenido dinámico se protege cuando se presenta como
  bloque editorial. Esta revisión es obligatoria en cada cambio de pantalla.
- **DISEÑAR CON CASOS DE LARGO, NUNCA CON UN SOLO EJEMPLO** (ley de Parco,
  2026-11-08): toda propuesta, maqueta o pantalla se revisa con el caso
  corto, típico, largo y límite de cada texto (colonia «Jardines del Pedregal
  de San Ángel», precio «$150–$1,250», «12,480 seguidores»…), con letra
  grande y en oscuro, antes de mostrarse. Si no cabe: baja a su propia línea,
  baja de tamaño en pasos o parte en dos renglones; nunca se corta un dato
  para decidir. Tabla y protocolo: `docs/design/CONTENT_STRESS_CASES.md`.
- **La pantalla funciona sin conocer el chat:** jamás exponer decisiones
  internas, campos pospuestos, arquitectura o contexto de implementación. El
  copy solo explica la acción presente y el beneficio que la persona necesita
  para decidir.

## Tipografía

- **Editorial New** (`Fonts.editorial`, en regular; la itálica es la voz: lo que dice alguien), desde 21 y siempre por `Type` (`celebration`, `story`, `storyTitle`,
  `storySection`): lo que se cuenta, el nombre del lugar y de una lista, el titular de la
  bienvenida y el par (Parco, 28 dic 2026; tableros `docs/design/combinada-*-2026-12-28.png`).
- **Neue Montreal** en lo que se usa (`components/app-text` elige el corte: 600 o más se dibuja
  Semibold): títulos de pantalla, datos, menús, botones y los números, en regular.
- Títulos grandes con `headline()` (`lib/typography`): ningún renglón termina en «y», «de» o «la».
- **Pesos por rol**: `'900'` en títulos de marca; `'700'` en nombres de
  tarjetas, etiquetas y botones; `'400'` en cuerpo y metadata legibles;
  `'500'` en controles compactos y precios. `'300'` se conserva en patrones
  existentes de voz ligera; no imponerlo a todo el cuerpo pequeño. Evitar
  usar peso, tamaño, color e interletraje como cuatro énfasis simultáneos.

## Un solo sistema (Parco, 2026-11-28 y 29)

Toda pantalla y toda hoja, en los dos roles, se arma con las mismas piezas y
medidas. Manda sobre cualquier otra medida de este archivo. Números en
`lib/theme.tsx` (`Layout`, `Radius`, `Type`, `IconSize`, `Press`, `Motion`); piezas en
`components/` (`group`, `button`, `compact-button`, `choice`, `field`, `edge`,
`nav-bar`, `empty-state`, `load-error`, `place-list`, `sheet-grabber`, `glass-icon`, `text-button`,
`verified-mark`, `action-bar`, `hour-chart`, `loading`, `placeholder`, `busy`, `more-button`, `toast`, `clamped-note`, `icon-button`); lo cuida
`scripts/tests/interface-system.test.cjs`, que falla si una pantalla usa otra
medida. Se ve en el sistema (`artifacts/patio-sistema.html`, «Patio — Sistema»; ya no es solo un brandbook: partes 2 a 4, Fundamentos, Patrones y Componentes).
Decisiones y excepciones: `docs/HOMOLOGACION_2026-11-28.md` y, con lo oficial de
Apple, `docs/BOTONES_Y_ESQUINAS_2026-11-29.md`.

- Margen 16, adentro 12, recuadro 44, aire 12 por los cuatro lados: el texto de
  toda fila empieza en 84 y la etiqueta del grupo en 28. Fila 12 y 12 (68; sin
  recuadro, 52).
- Todo espacio sale de 0, 1, 2, 4, 6, 8, 12, 16, 24, 32 y 48. Ninguna pantalla es
  excepción: editor y ficha usan lo mismo, sin cajas (texto en 72 y en 16); la
  entrada y la bienvenida, con margen 28 (`Layout.brand`).
- Etiqueta a 8 de su caja y a 24 de lo de arriba; fin de pantalla, 32. Títulos de
  grupo en minúsculas, 13/18 seminegrita. Nunca mayúsculas en la interfaz.
- Esquinas: lo que se toca, su alto ÷ 4 (50 → 12.5, 44 → 11, 40 → 10, 36 → 9,
  32 → 8, 24 → 6); hoja 26, caja y menú 18, lo iluminado y toda foto 12. Siempre
  `borderCurve: 'continuous'`. Redondo: personas, círculo de elegir, interruptor,
  puntos, mapa, vidrio flotante, barra de abajo, avisos que flotan y cámara.
- Contorno de 1 pt (`theme.line`) en caja, campo suelto, buscador, filtros y opción
  sin elegir; lo que flota, `Edge` o `floatingEdge`. Botones y recuadros, ninguno.
- Sin líneas entre filas: la fila se ilumina al tocarla (`theme.fill`, a 6 de la
  caja) y lo elegido se queda iluminado con texto e ícono en acento. Las elegidas
  seguidas forman un solo bloque: el gris corre de una a otra y solo se redondea
  donde empieza y donde acaba (3 dic 2026).
- Un solo gris, `theme.fill`: segundo botón, riel, lo iluminado, la sección y la
  pestaña elegidas, el campo adentro de una caja y el botón apagado.
- Ninguna pantalla dibuja su propia caja, fila, línea, opción, botón, campo, vacío,
  sello de verificado, círculo de vidrio, barra del botón de abajo, «Reintentar» ni rueda:
  se usa la pieza o se le agrega a la pieza. Una pantalla abre completa: si tarda más de
  medio segundo, la forma de lo que viene; la rueda va solo en lo que tocaste.
- Una excepción nueva se escribe en la prueba con su motivo y se le dice a Parco.

## Campos de texto agrupados
Cuando nombre y descripción se presentan como una identidad editorial,
tratarlos como unidad. En formularios, cada etiqueta pertenece a su campo:
- Identidad editorial: separación interna de 2–4 pt; formulario: etiqueta
  a 6 pt de su campo y 16 pt entre campos independientes.
- Sin separadores visuales dentro del bloque
- Referencia: densidad tipográfica de Apple Music (título/artista)

## Densidad de listas y menús
En cualquier lista de contenido (menú, póster, historial, resultados):
- Nombre + descripción de un item son UNA unidad óptica: 1-2px de separación
- Filas de items: `paddingVertical 5-7` máximo
- Separación entre secciones: `10-14` — el doble que entre filas, nunca más
- El aire vive ENTRE grupos, no dentro de ellos (ley dictada 2026-07-13)

Esto es para los platillos (póster y ficha). Las filas de lista son de 12 y 12 en
toda la app: ver «Un solo sistema».

## Paleta

Paleta, tokens claro/oscuro y usos: `lib/colors.ts`. En oscuro usar los tokens del tema.
Lo que borra (Eliminar, Quitar) usa `t.danger` (rojo de iOS), nunca el naranja de marca.

## Componentes

> **Regla de color de botones — homologada 2026-07-22.** Apple HIG (`color.txt`,
> sección Buttons): *"To emphasize primary actions, apply color to the
> background rather than to symbols or text... the system applies the app
> accent color to the background in prominent buttons... Refrain from adding
> color to the background of multiple controls."* Y: *"In apps with primarily
> monochromatic content... choosing your brand color as the app accent color
> can be an effective way to reflect your company's identity."* Patio es
> exactamente ese caso: paleta mono negro/blanco/gris + un acento de marca.
>
> Aplicación — **homologada 2026-08-16, sin ambigüedad**: si una pantalla
> tiene UNA acción claramente más importante que las demás (la cosa que se
> espera que la persona haga ahí), esa lleva el acento naranja de fondo —
> sin importar el verbo. "Guardar", "Publicar", "Continuar", "Enviar",
> "Comenzar", "Confirmar" cuentan igual: todos son la acción prominente de
> su pantalla si son la única con ese peso. No se decide caso por caso según
> si "suena" a guardar/confirmar — se decide por prominencia visual/jerarquía
> de la pantalla, punto. Solo se queda en negro cuando genuinamente NO hay
> una sola acción que destaque sobre las demás (varias acciones con el mismo
> peso, o la pantalla es puramente de navegación). Todo lo demás — botones
> secundarios, de contorno, navegación — se queda neutro. Nunca dos botones
> con fondo de color en la misma pantalla.
>
> **Única excepción, acotada y explícita (decisión 2026-08-16):** la
> secuencia de intro de marca — `entrada.tsx` y `onboarding.tsx` únicamente —
> usa vidrio (`BlurView`) en su CTA principal ("Entrar a Patio", "Continuar"),
> no naranja. Son pantallas hermanas de una misma pieza de identidad
> (botánica full-bleed, logo + par de marca), y cambiar una sin la otra las
> rompería como pareja. No uses esta excepción como precedente para otras
> pantallas — es específica a esas dos.

- **Botón de confirmación prominente** (la única acción destacada de la pantalla, sea cual sea su verbo — guardar/publicar/continuar/enviar/comenzar): `Button`, 50 de alto y esquina 12.5, fondo `ACCENT` (naranja), texto blanco `fontWeight '700'`. Apagado, gris con el texto tenue.
- **Segundo botón:** `Button tone="neutral"`, en el gris y sin línea.
- **La tinta** (`theme.text`), en la letra y en lo que va relleno (botón y compacto en tinta, lo elegido del riel, la cuenta de Filtros): `#111214` en claro y `#F3F3F0` en oscuro, nunca blanco puro; el gris y lo tenue salen de ella al 70 y al 50 % (Parco, 31 dic 2026). El blanco puro solo va sobre el naranja y sobre una foto.
- **Íconos que se tocan:** dentro del contenido, el símbolo solo (`IconButton`: sin cuadro, círculo ni contorno, en gris, toque de 44; Apple, Toolbars: «Prefer system-provided symbols without borders»); lo que flota sobre el contenido, el círculo de vidrio (`GlassIcon`). Nunca un ícono en cuadro (31 dic 2026).
- **Compactos** (`CompactButton`): 36 de alto, esquina 9, área de 44; acento solo si es la acción que destaca, tinta entre varias del mismo peso, neutro (gris) para la secundaria.
- **Acción en texto** (`TextButton`, 25 dic 2026): la que se espera, seminegrita en acento; las demás, normal en gris; lo que borra, normal en rojo. 16 sola o en la barra de arriba, 15 en un renglón o un aviso.
- **Seguir** (`FollowButton`): la palabra siempre dentro del botón, como Instagram: «Seguir» o «Seguir también» (si ya te sigue) en naranja, aunque se repita en cada fila de una lista; «Siguiendo» y «Solicitado» en gris. Es la única excepción a un solo naranja por pantalla (Parco, 6 dic 2026). Un seguidor no se quita desde la lista.
- **Elegir** (`components/choice`): `Chip` y `DayDots` de 44 y 11, lo elegido en acento; `Segmented` de 32 sobre riel gris, esquina 8, que se toca en 44 (como iOS; 28 dic 2026); lo elegido va al revés del fondo, en tinta en claro y en `#F3F3F0` en oscuro, con la letra del color del fondo (Jev, 29 dic 2026: se ve 3.7 contra 2.4 en oscuro y 3.8 contra 1.4 en claro). El peso no cambia al elegir.
- **Separadores**: no hay entre filas. Solo entre grupos de un menú, en la tabla de planes y donde empieza la carta en la ficha.
- **Placeholders**: `BLACK60`
- **Cajas**: superficie, radio 18 y contorno de 1 pt (`Group`). **Campos** sueltos: 50 de alto, esquina 12.5, contorno de 1 pt, etiqueta 13/18 a 6; adentro de una caja, `Field` o el gris, sin línea.

### Qué significa cada tratamiento de botón — auditoría 2026-09-06

Después de revisar todos los botones de la app (tamaños, radios, colores, comportamiento),
esto es lo que cada lenguaje visual COMUNICA — no son intercambiables, cada uno tiene un
rol específico y no debe usarse fuera de él:

- **Naranja (`ACCENT`) de fondo** = "esta es LA acción que se espera que hagas en esta
  pantalla, y solo hay una." Nunca decoración, nunca dos en la misma pantalla (ver regla
  homologada 2026-07-22/2026-08-16 arriba).
- **Negro (`BLACK #292929`) de fondo** = acción primaria genérica cuando NO hay una sola
  acción que destaque — sigue siendo "la más importante de las disponibles", pero sin el
  peso narrativo del naranja.
- **Gris (`theme.fill`)** = acción secundaria (29 nov 2026; antes era contorno). Entre
  varias del mismo peso en una barra (seleccionar → "Compartir" / "Mover" / "Eliminar"),
  íconos sin fondo. Lo apagado también va en gris, con el texto tenue.
- **Vidrio (`BlurView`/`GlassIconButton`)** = capa de NAVEGACIÓN/control flotante sobre
  contenido, nunca la capa de contenido en sí (ver "Materials" de Apple: *"Don't use
  Liquid Glass in the content layer"*). En Patio esto son íconos circulares de nav bar
  (cerrar, cámara, retroceder) — 38-44pt, `BlurView` + anillo (`floatingEdge`). **Regla
  añadida 2026-09-06 tras encontrar un botón zombi real:** todo `GlassIconButton` se ve
  tocable (círculo, blur, sombra) — por lo tanto DEBE reaccionar de verdad al toque.
  Un ícono con `onPress={() => {}}` (sin efecto) es un control roto disfrazado de
  funcional, no uno "discreto". Aplica igual a cualquier ícono de feedback/confirmación
  transitorio (ej. una palomita que confirma un guardado): debe desaparecer por una
  acción real de la persona (lo toca, o vuelve a editar lo que confirmaba) — nunca por
  un `setTimeout` arbitrario, porque si la persona no está mirando el nav en ese
  instante preciso, la confirmación desaparece sin que nadie la haya visto.
- **Ambas versiones, clara y oscura:** ningún tratamiento de botón cambia de ROL entre
  temas — el naranja sigue siendo naranja, el gris sigue siendo gris — solo
  cambian los valores de opacidad/rgba de `line`, `edge` y `fill` y el blur (`intensity` 20
  claro / 16 oscuro para `BlurView`). Si un botón se ve distinto por tema más allá de esos dos valores, es una
  desviación, no una variante válida.

## Ley visual — altas y formularios

- Acciones primarias compactas en tinta neutra; naranja como acento de
  selección, progreso actual y navegación, **y** como fondo de la acción de
  confirmación más prominente de la pantalla (ver "Componentes" arriba —
  regla homologada 2026-07-22).
- Campos con label persistente. Un ejemplo/placeholder nunca reemplaza la etiqueta.
- Controles nativos junto al dato que editan. Horas en iOS usan picker compacto
  anclado; prohibido envolver una edición atómica en un sheet inferior adicional.
- Ubicación se pide en contexto y ofrece ubicación actual + dirección manual.
- Nadie elige intención al entrar (Parco, 5 dic 2026; Jev: 73 % de comensales y
  57 % de negocios llegan más rápido así): la introducción termina en el mapa, y
  «¿Tienes un negocio?» —en la bienvenida y en Ajustes; bajo el buscador quedaba encimado y
  se quitó (6 dic 2026)— lleva
  al acceso y al alta del negocio. Sus permisos se piden al usarlos: la cámara al
  tomar la foto y los avisos al publicar por primera vez.
- Alta y perfil deben importar el mismo editor de horarios y pagos; nunca mantener
  dos versiones visuales o conductuales de esos controles.
- En celebraciones, el nombre/identidad ocupa el centro geométrico exacto de la
  pantalla; instrucciones y acciones viven abajo con una primaria y una secundaria.
- Fuente completa: `docs/design/foundations/ESSENTIAL_DESIGN_PRINCIPLES.md`,
  sección “Patrón confirmado: altas y formularios Patio”.

## Glass y superficies flotantes

Panels flotantes (sheets, bottom bars, overlays, controles sobre mapa) deben usar `BlurView` de `expo-blur`, nunca fondo sólido:
- `intensity`: `20` (claro) / `16` (oscuro)
- `tint`: `"light"` o `"dark"` según tema
- Borde encima del blur: `Edge` o `floatingEdge` (blanco 20 % de 1 pt en oscuro; negro 20 %, un filo, en claro)
- Sombra vigente (2026-10-10): solo controles/menús separados del fondo usan
  `floatingSurfaceShadow` (opacidad 0.08 claro / 0.14 oscuro, radio 12,
  offset 0/4, elevación 4). Sheets apoyados abajo y cards de contenido sin sombra.
- Cards de contenido (menú, lista) NO usan blur — fondo `t.surface` normal
- **Dos vidrios, como Apple** (HIG, Materials; Parco, 24 dic 2026: «homologado o lo que funcione
  mejor»; `lib/surface-styles.ts`): `regularGlass` sobre la interfaz (lo de arriba) y
  `CLEAR_GLASS` sobre una foto (la ficha): casi transparente, ícono, texto y contorno en blanco,
  igual en claro y en oscuro, con el velo de 35 % arriba de la foto (`PHOTO_SCRIM`) y la barra de
  estado en blanco mientras se ve la foto. Un solo círculo de vidrio, `GlassIcon` de 44 (`onPhoto`
  sobre la foto); se borró el de 40 con fondo sólido (`GlassIconButton`).
- **El aviso de abajo** (`components/toast.tsx`) es la única excepción a «nunca por un `setTimeout`»
  (Parco y Jev, 24 dic 2026: 62 %): se va solo a los 4 s, como el Snackbar de Android; no se va
  mientras el dedo está encima y, con VoiceOver o TalkBack, se queda hasta que lo cierres. Con `persistent`
  (28 dic 2026) no se va solo: el del Mapa sin red («No pudimos cargar los lugares.» · «Reintentar») se queda hasta que cargan.

## Gradientes

Usar `LinearGradient` de `expo-linear-gradient` para:
- Overlay de velo sobre mapa: de `rgba(0,0,0,0)` a `rgba(0,0,0,0.18)` (bottom-to-top)
- Fondos de hero/header en fichas: mismo color del bg ± 6% luminosidad
- Nunca gradiente visible en cards de contenido ni en inputs

## Líneas y separadores

- Sin líneas entre filas. El contorno de lo que contiene es de 1 pt, `theme.line`
  (negro o blanco al 12 %, el separador de Apple); el de lo que flota, `theme.edge` (20 %).
- La orilla de una barra fija (secciones, guardar, teclado) sí lleva un filo:
  `StyleSheet.hairlineWidth`, `t.border`.

## Tipografía — jerarquía visual

- Todo tamaño sale de `Type`: Editorial 44/54, 32/40, 26/33, 21/27; Montreal 32/39, 26/32, 21/26; 17/22, 16/21, 15/20, 13/18, 12/16, 11/14. El 14 no existe y ningún texto va sin tamaño. La fuente de marca va sin `letterSpacing` ni `fontWeight`; interlineado mínimo 1.22.
- Títulos de grupo y etiquetas de campo: `Type.label` — 13/18, `fontWeight '700'`, en minúsculas y sin `letterSpacing` (29 nov 2026, como Apple). Ningún texto de interfaz lleva `letterSpacing` propio.
- En negritas, el nombre de algo; en normal, una opción. Segundo renglón 13/18 con token secundario.
- La jerarquía combina posición, proximidad, tamaño y peso por rol. No
  imponer tres pesos únicos ni agregar opacidad a un texto ya atenuado.

## Radios y geometría

- Salen de `Radius` (`lib/theme.tsx`), ver «Un solo sistema»: hoja 26 (solo esquinas
  superiores cuando está pegada al borde), caja 18, lo iluminado y fotos 12, lo que se
  toca su alto ÷ 4. Cápsula solo en lo que flota.

## Convenciones de código

- Estilos en `makeStyles(t: Theme)` que recibe el tema — nunca hardcodear colores fuera de paleta
- Títulos de grupo con `GroupLabel`, en minúsculas. En mayúsculas solo los del menú, como los escribe el negocio
- Animaciones con `Animated` de React Native, 200 ms (`Motion.ms`) y un resorte (`SHEET_SPRING`).
  Excepción: deslizar filas, arrastrar y mantener presionado en el editor y
  en Menús siguen los tiempos de iOS (0.5 s, resortes sin rebote, 0.25 s;
  ver `components/CLAUDE.md`, «Tiempos de Apple»).
