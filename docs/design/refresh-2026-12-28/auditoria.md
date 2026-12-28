# Auditoría: cuánto se aleja cada pantalla del lenguaje de Hoy (28 dic 2026)

Lectura de código, sin verla en pantalla (nada de capturas ni simulador). Los contrastes y el efecto visual están por confirmar. Vara de referencia: número o frase protagonista, pocas cajas, acciones en texto (`TextButton`), un solo bloque para pendientes y actividad, gráficas en barritas con tonos del acento y las reglas de «Un solo sistema».

Gravedad: **A** rompe la jerarquía o engaña; **M** compite o se sale del sistema; **B** detalle.

---

## 0. Lo transversal

- **M. El acento perdió su significado.** La regla dice «la acción que se espera». Hoy también significa: dato que sube, gráfica, estrellas, barras de calificación, sello, pestaña activa, «+», me gusta, punto de novedad y palomitas. Donde más pesa: Plan, ficha, Hoy.
- **M. «Tinta» (negro puro en claro, blanco en oscuro) como énfasis en gráficas**: «ahora» (`components/hour-chart.tsx:267,419`). `lib/colors.ts` no tiene `#000` en texto (`#111214`), pero la barra en tinta es el elemento de más contraste de la gráfica, más que las barras de acento que son el dato. Parco ya anotó que ese contraste no lo convence.
- **B. `tint()` está duplicada cuatro veces** (`hour-chart.tsx:453-459`, `week-line.tsx:85-91`, `liked-dishes.tsx:14-19`, `constancy.tsx:23-27`) con cuatro escalas de alfa distintas; `hoy.tsx:382` usa además `${hex}1F`. No hay token de tonos del acento.
- **B. Dos anatomías de «dibujar una frase»**: Hoy usa `Type.row` en regular (16/21) con el dato en 700; Actividad usa 15/20 literal (`app/resenas.tsx:357`); las gráficas marcan el dato en 600 (`hour-chart.tsx:470`) y Hoy en 700 (`app/hoy.tsx:438`).

---

## 1. Hoy — `app/hoy.tsx` · gravedad MEDIA-ALTA

**Resuelve:** cómo va tu día y qué te falta. **Lo más importante:** el número y, sin publicar, publicar. El número sí domina (56); lo demás flaquea.

- **A. «Semana» solo cambia la mitad.** Seguidores, Me gusta y Reseñas (`:122-126`) no dependen de `weekly`: con «Semana» elegido siguen siendo los de hoy (y seguidores, el total histórico), bajo un titular «esta semana». «Lo que más gustó hoy» (`:361-366`) tampoco cambia.
- **A. Tres periodos con el mismo estilo.** En la fila de cifras (`:205-217`, estilos `:420-421`) «Seguidores» es el total de siempre y «Me gusta» y «Reseñas» son de hoy; ninguna etiqueta lo dice.
- **M. Lo que cambia «Semana» queda abajo.** El selector está arriba (`:188`) y «Tu semana» (`:341-346`) va después de «Tu menú» y «Lo de hoy».
- **M. Acciones repetidas.** «Compartir» sale en «Tu menú» (`:239`) y otra vez en el pendiente «Comparte tu menú» (`:302-307`). Cada pendiente y la actividad repiten en el `TextButton` lo mismo que hace la fila (`:284/299`, `:303/306`, `:310/315`).
- **M. Jerarquía de lo urgente.** «Contestar», «Compartir», «Programar» y «Se acabó algo» van todos en gris normal (`:237,239,299,306,315`): tres o cuatro pendientes pesan igual. «Te faltan 2 cosas» (`:276-278`) tiene el mismo tamaño que cada pendiente.
- **M. Naranja**: pastilla (`:198-200`), «+N» (`:422`), «Usar el último menú»/«Crear menú» (`:251,264`), barras de la gráfica, barra de gustados, círculos de constancia, pestaña y «+». La acción que se espera (publicar) es un texto de 15 entre muchos naranjas.
- **M. Fila con `IconTile` en el lenguaje viejo**: «Cuándo hay más interés» (`:354-356`), único recuadro con ícono de la pantalla, dentro de la caja de la gráfica.
- **B. Círculos `ellipse-outline`** (`:285,303,310`) parecen casillas para marcar, pero tocar navega.
- **B. «Hoy» cinco veces**: fecha, «abrieron tu ficha hoy», «Lo ven hoy», «Lo de hoy», «Lo que más gustó hoy» (`:186,195,232,272,363`).
- **B. Cajas**: hasta cinco `Group` seguidos (`:223,273,344/352,364,371`), mientras la cabecera va suelta.
- **B. Medidas fuera de tokens**: `paddingHorizontal: 12`/`padding: 12` en vez de `Layout.inset` (`:408,425,427,433`), `fontSize: 15` literal (`:423`), `actions` sin uso (`:436`), montoncito `44` literal (`:393,430`).

## 2. Plan — `app/plan.tsx` · ALTA

**Resuelve:** qué tengo y si pago. **Lo más importante:** tu plan actual o, con cobro, «Obtener Pro anual».

- **A. Naranja por todas partes**: segunda línea del título (`:131`), contorno de la tarjeta (`:38`), insignia (`:41`), una palomita por cada beneficio (`:51`), palomitas de la tabla (`:121`), caja «Fundadores» teñida (`:147`), «Por invitación» (`:150`) y botón (`:154`).
- **A. Sin cobro, lo más llamativo es «Pedir invitación»** (`:147-155`), no «Tu plan»: «Tu plan» es una insignia de 12 (`:189`).
- **M. Dos o tres precios al mismo tamaño** (`Type.number`, `:193`) y dos `Button` de 50 apilados.
- **M. Cajas**: hasta cuatro `Group` más la tabla; «Mostrar más» es un botón propio en vez de `TextButton` (`:54-57`).
- **B. Literales** 17/15/12/13 (`:187-211`); `fontWeight '500'` (`:209`).

## 3. Ficha — `app/patio/[id].tsx` (dueño y pública) · ALTA

**Resuelve:** «¿qué hay hoy y voy?». **Lo más importante:** el menú con precios.

- **A. El promedio pesa más que el menú**: `ratingAverage` en marca 32 (`:265` aprox., `Type.number`) contra secciones en 21 y platillos en 16. «Reseñas» tiene el mismo estilo que una sección del menú (`Type.section`), y «Carta» (26) pesa más que ambos.
- **A. Naranja repartido en una sola vista**: «Seguir» (`:1635`), aviso teñido (`components/notice-card.tsx:89,103`), corazones propios, «Qué tan lleno» (barras, sol, «En vivo»), cinco estrellas del promedio (`:2122`), barras 5 a 1 (`:277`), estrellas de cada reseña (`:2167`), motivos (`:289`), borde de respuesta (`:292`), reconocimiento activo (`:306`), punto de la campana (`:1678`), «Crear menú» (`:1752`).
- **M. El conteo «(N)» sale en naranja en el estado normal** (`:2124`, `ratingFilter === null`): color de estado usado como reposo.
- **M. El horario, dato para decidir, es lo más tenue**: 12/16 en `textMute` (`:322`), igual que dirección y WhatsApp.
- **M. Cajas**: cada reseña en su `Group` (`:2147`), mientras el perfil muestra las mismas sin caja (`components/review-post.tsx`). Además horario, transferencia, «Qué tan lleno» y el vacío del menú.
- **M. Vista dueño sin protagonista propio**: es la pública más «Editar perfil» (`:1620-1631`, gris sobre foto). Con menú vacío, «Crear menú» queda bajo la foto grande, dentro de una caja (`:1748-1754`).
- **B. Colores fuera de tokens**: `#FFFFFF` y `rgba(255,255,255,0.86)` sobre foto (`:193-212`, justificables pero sin token), `#191A1B`/`#D8D6D0` (`:344`), opacidades propias 0.42 (menú agotado) y 0.62 (`ratingBarRow`).
- **B. Casi todo `makeStyles` escribe `fontSize`/`lineHeight` literales** (`:180-343`) en lugar de `Type.*`.
- `app/mi-patio.tsx` solo envuelve la ficha (`:23`); no tiene hallazgos propios.

## 4. Actividad — `app/resenas.tsx` · MEDIA-ALTA

**Resuelve:** qué pasó y a quién contestar. **Lo más importante:** reseñas sin contestar.

- **A. Lo pendiente no se distingue ni ofrece acción**: una reseña sin responder solo va iluminada (`:264,278`) y se apaga al tocarla; no hay «Contestar» a la vista (Hoy sí, `hoy.tsx:299`). Responder depende de adivinar que la fila se toca (`:269`; la pista solo la oye VoiceOver, `:285`).
- **M. Todo pesa igual**: me gusta, promoción y reseña comparten fila, caja y texto de 15 (`:293-299`); no hay frase titular ni bloque de pendientes, a diferencia de Hoy.
- **M. Naranja repetido**: estrellas en cada reseña (`:303`) y corazón en cada «me gusta» (`:288`, `accent={c.accent}`; en Hoy la misma pieza va sin él, `hoy.tsx:326`).
- **B. Literales** 15/13/11 (`:356-365`); `proSub` sin uso (`:356`).

## 5. Menús — `app/historial.tsx` · MEDIA

**Resuelve:** volver a usar un menú. **Lo más importante:** el que ven hoy.

- **M. El menú de hoy pesa como los demás**: mismo título 16 bold y misma fila (`:185-206`); solo lo marca el día en naranja del `DateTile` (`components/date-tile.tsx:14`) y la etiqueta gris.
- **M. Aviso «Publicado» con dos naranjas** (círculo `:252` y «Compartir como imagen» `:264`), con `#FFFFFF` literal.
- **M. Control «···» hecho a mano** (40 × 40, `:220-231,342`) en vez de una pieza.
- **M. `DateTile`**: mayúsculas (`lib/menu-tile.ts:10-11`) y `letterSpacing: 0.4` (`date-tile.tsx:21`), contra «nunca mayúsculas» y «sin `letterSpacing`».
- **B.** Vacío «Publica tu primer menú» (`:275`) choca con «nunca “primer”» (decisión del 25 dic para Hoy y editor). Literales en `:345-346`.

## 6. Mapa — `app/explorar.tsx` · MEDIA

**Resuelve:** qué hay cerca. **Lo más importante:** buscador y pines.

- **M. «Sin resultados» armado a mano** (`:1048-1063`, estilos `:162-166`), no `EmptyState`: círculo 68/17, «Sin resultados» en naranja (`:163,1051`) repetido bajo la etiqueta del panel que ya lo dice, título de marca y subtítulo; cuatro niveles antes de las sugerencias. El vacío de guardados repite el patrón (`:1112-1116`).
- **B. Colores sueltos**: `#191A1B`/`#D8D6D0` (`:114`), velo `rgba(239,239,239,…)` (`:876`), `#000` de sombra (`:119`).
- La jerarquía principal (buscador → filtros → mapa) es clara.

## 7. Ajustes — `app/perfil.tsx` + `components/account-settings.tsx` · MEDIA-BAJA

**Resuelve:** configurar. **Lo más importante:** Equipo, Plan y Notificaciones.

- **M. «Plan · Patio Gratis para negocios» está fijo** (`app/perfil.tsx:37`): con Pro o Fundador dice lo contrario.
- **B. Lenguaje anterior completo**: cada fila con `IconTile` y flecha (`components/settings-list.tsx:58-69`), seis a diez filas del mismo peso. Es el patrón esperado en ajustes; solo se aleja de Hoy.
- **B.** En desarrollo, dos zonas de pruebas (`account-settings.tsx:55-59,76-81`).

## 8. Crear — `app/crear.tsx` · MEDIA-BAJA

**Resuelve:** empezar una publicación. **Lo más importante:** el menú de hoy.

- **M. Contradice a Hoy**: allí «Usar el último menú» es la acción en acento; aquí es la última fila del grupo, con `IconTile` y flecha (`:99-104`), bajo la foto.
- **M. Cuatro cajas y un grupo** para elegir (`:79-114`); filas con recuadro y flecha (`:101,108,111`).
- **B.** Acento en el ícono de cámara (`:81`), adorno. `160`/`112` literales (`:127,131`). La foto sí es claramente la principal.

## 9. Patios — `app/favoritos.tsx` · BAJA

**Resuelve:** tus lugares seguidos. **Lo más importante:** cuáles están abiertos.

- **M.** Vacío de filtro hecho a mano con botón de texto propio en 15 bold tinta (`:515-521`, estilos `:104-107`) en vez de `EmptyState`/`TextButton`.
- **B.** La actividad de quienes sigues va antes de tus lugares (`:501-506`).

## 10. Tu pestaña — `app/cuenta.tsx` y perfil — `app/foodie/[id].tsx` · BAJA

**Resuelven:** entrar / ver a una persona. **Lo más importante:** «Entrar» / quién es y qué recomienda.

- **M.** Dos anatomías de control arriba: aquí íconos sueltos (`cuenta.tsx:54`, `foodie/[id].tsx:401-406`); en ficha y listas, `GlassIcon`.
- **B.** El nombre usa `Type.row` 16 (`foodie/[id].tsx:623`); la decisión documentada dice 17.
- **B.** Estrellas naranjas en cada publicación (`review-post.tsx:80`) junto a «Seguir».
- **B.** `cuenta.tsx:80`: avatar sobre `surface`; en el perfil, sobre `fill`.

## 11. Listas — `app/coleccion/[id].tsx` y `app/coleccion-publica/[id].tsx` · BAJA / MEDIA

**Resuelven:** escribir una lista / leer la de alguien. **Lo más importante:** nombre, nota y lugares; en la ajena, además «Guardar».

- **M. (pública) «Guardar lista» no destaca** (`coleccion-publica:175-178`): ícono en tinta junto a compartir; el naranja llega **después** de guardarla. `components/CLAUDE.md` dice lo inverso (acción en acento; guardada, en gris).
- **B. (tuya)** «···» suelto junto a compartir en vidrio (`coleccion:402-405`): dos tratamientos lado a lado.
- **B.** Fuera de eso, son las más cercanas al lenguaje nuevo: título de marca, texto, un solo grupo y una acción en texto (`coleccion:471`).

---

## Inventario de color en gráficas y estados

### `components/hour-chart.tsx` — Hoy («Cuándo te buscan»)
| Uso | Color | Línea |
|---|---|---|
| Barras de hoy (pasadas) | acento 0.35 / 0.6 / 1 según gente | `:212-215, 267` |
| Barra de la hora actual | `c.text` (tinta) | `:267` |
| Un día normal, detrás | `c.fill` | `:266` |
| Dato destacado del titular | 600; acento si `part.accent` | `:107, 470-471` |
| Titular / detalle | `text` / `textSecondary` | `:469, 472` |
| Guías / raya del dedo / números de eje | `border` / `textMute` / `textMute` | `:497, 499, 496` |
| Etiqueta flotante | `opaque(fill sobre fill sobre surface)`; `textSecondary`, `text` | `:488-491` |
| Leyenda | acento pleno «Hoy», `text` «Ahora», `fill` «normal» | `:284-286` |

- **A revisar:** «un día normal» volvió a `c.fill`. El comentario de `BusyChart` (misma pieza) dice que `fill` queda a 1.15:1 en claro y 1.33:1 en oscuro y «casi no se veía»; `components/CLAUDE.md` pedía el gris opaco que pasa 3:1.
- La leyenda pinta «Hoy» en acento pleno, pero hay tres tonos sin explicar (en la ficha sí hay «Menos → Más»). El mismo tono significa cosas distintas: aquí, gente contra el máximo de hoy; en la ficha, ocupación.

### `components/hour-chart.tsx` — ficha («Qué tan lleno»)
| Uso | Color | Línea |
|---|---|---|
| Barras | acento 0.2 / 0.35 / 0.6 / 1 | `:419` |
| Hora actual / en vivo | `c.text` | `:419` |
| Sol (abre) / luna (cierra) | `accent` / `textSecondary` | `:391-392` |
| Horas de sus orillas | `text` | `:485` |
| Selector de día | fondo `fill`, flechas `textSecondary`, día `text` | `:372-386, 480` |
| Puntitos de cerrado / «cerrado» | `fill` / `textMute` | `:481-482` |
| Leyenda | los cuatro tonos y `text` «Ahora» | `:441-444` |

### `components/week-line.tsx`
| Uso | Color | Línea |
|---|---|---|
| Línea de esta semana y punto de hoy | `accent`; aro `surface` | `:146-147, 177-178` |
| Área | acento 0.22 → 0 | `:142` |
| Semana pasada (rayitas) | `textMute` 1.5 pt | `:137` |
| Guías | `border` | `:176` |
| Titular / subtítulo / eje / leyenda | `text` / `textSecondary` / `textMute` / `textSecondary` | `:172-184` |

Nota: `components/week-bars.tsx` ya no se importa en ninguna pantalla y conserva `rgba` sueltos (`:50`).

### `components/liked-dishes.tsx`
| Uso | Color | Línea |
|---|---|---|
| Barra de proporción y claves | acento 1 / 0.6 / 0.3 | `:12, 37, 42` |
| Título, nombre, cuenta / porcentaje | `text` / `textMute` | `:57-65` |

### `components/constancy.tsx`
| Uso | Color | Línea |
|---|---|---|
| Círculo con gente | acento 0.25 / 0.5 / 0.75 / 1 | `:16, 77` |
| Sin publicar | `fill` | `:77, 85` |
| Textos | `text`, `textSecondary`, `textMute` | `:103-117` |

- Los días que cierras también salen en el gris de «no publicaste» (`levelOf`, `lib/business-days.ts:100-104`; leyenda `:87`).
- El título (16 regular) pesa casi como las tres cifras de abajo (17 regular, `:117`), y «Días seguidos» repite el título (`:49, 51`).
- Tamaños 11 y 12 escritos a mano (`:109-110`).

### Ficha
Acento: ver sección 3. Fuera de tokens: `#FFFFFF` y `rgba(255,255,255,0.86)`, `rgba(0,0,0,0.25)` sobre foto (`:193-212`); `#191A1B` / `#D8D6D0` (`:344`). Semáforo del horario por tokens `open`/`closing`/`closed`.

---

## Resumen

| Pantalla | Gravedad | En una frase |
|---|---|---|
| Plan | Alta | El naranja está en casi todo y «Tu plan» es lo que menos se ve. |
| Ficha (dueño y pública) / Mi Patio | Alta | La calificación y los acentos le ganan al menú. |
| Actividad | Media-alta | Lo que hay que contestar no se distingue ni muestra cómo. |
| Hoy | Media-alta | «Semana» deja cifras de hoy y de siempre mezcladas sin decirlo. |
| Menús | Media | El menú de hoy pesa como cualquier otro; quedan mayúsculas e interletraje. |
| Mapa | Media | El vacío está armado aparte y repite «Sin resultados». |
| Lista de alguien | Media | «Guardar», la acción esperada, va apagada. |
| Crear | Media-baja | Lo que Hoy destaca aquí queda al fondo. |
| Ajustes | Media-baja | Lenguaje de filas de siempre, y el plan dice «Gratis» aunque no lo sea. |
| Patios | Baja | Solo el vacío de filtro va por su cuenta. |
| Tu pestaña / Perfil | Baja | Controles de arriba sin vidrio y nombre a 16. |
| Tu lista | Baja | Casi en el lenguaje nuevo. |
