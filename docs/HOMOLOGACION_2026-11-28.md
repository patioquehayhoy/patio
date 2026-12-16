# Homologar la interfaz: lo que se midió (28 nov 2026)

Parco: «ya al final solo sería homologar la interfaz, porque siento que hay
componentes con distintos paddings laterales, tamaños, etc.». Se midió en el
código (103 archivos, 1,636 estilos, 232 íconos, 287 controles). §1–§3 son el
**antes**; §4, el sistema que aprobó («sí me late», 28 nov); §6, lo construido. Se
ve completo en el brandbook: `artifacts/patio-sistema.html`, partes 2 a 4 (Fundamentos, Patrones y Componentes).

> **29 nov:** botones, esquinas, contorno, aire (adentro 12, etiqueta 28, texto 84), líneas
> y títulos cambiaron con lo oficial de Apple: manda
> [BOTONES_Y_ESQUINAS](BOTONES_Y_ESQUINAS_2026-11-29.md). Aquí queda el resto.

## 1. La misma caja con filas, distinta en cada pantalla

| Pantalla | Caja | Etiqueta | Ícono o foto | Texto empieza | Fila | Borde |
|---|---|---|---|---|---|---|
| Menús, Patios | 16 | 32 | 44 | 88 | 12 + 12 | no |
| Actividad (negocio) | 20 | 20 | 40, y 21 suelto | 88 y 69 | 14 + 14, y 64 | sí, dos cajas sin fondo |
| Actividad (comensal) | 20 | 20 | 40 | 88 | 14 + 14 | sí, sin fondo |
| Registro de actividad | 20 | 20 | 32 | 80 | 12 + 12 | sí |
| Equipo | 20 | 20 | 40 | 88 | 64 | sí |
| Crear | 20 | 20 | 34 | 82 | 60 | sí |
| Ayuda | 20 | 24 | 38 (margen 14) | 80 | 64 | sí |
| Hoy | 20 | 24 | 18 suelto | 66 | 52 | sí |
| Ajustes, Mi Patio, Notificaciones | 20 | 26 | 32 | 76 | 56 | sí |
| Mapa (resultados) | 16 | — | 44 | 72 | 12 + 12 | sin caja |
| Colección | 20 | 20 | 44 | 76 | 94 | sin caja |

El texto empieza en **siete** lugares (66, 69, 72, 76, 80, 82, 88), la etiqueta
en **seis** (20, 22, 24, 25, 26, 32) y el ícono mide **siete** (18, 21, 32, 34, 38,
40, 44). La línea entre filas va completa en unas y desde el texto en otras.

## 2. Lo demás

- **Botón principal:** la regla es 54 de alto y radio 27. Cuatro miden 50 (Entrar
  en Perfil, Invitar en Equipo, Ver en el mapa en una lista, Mover menús) y
  «Enviar código» del acceso del negocio, 44 con radio 12.
- **Barra de arriba:** 52 de alto y 14 a los lados en casi todas; 16 en Ajustes y
  Crear; 58 y 16 en el alta.
- **Márgenes de pantalla:** 16, 20, 22, 24 y 28. Son la regla del 2 nov («20
  pantallas, 16 bibliotecas, 22 póster, 24 alta y acceso, 28 entrada»); salen de
  ella el acceso del negocio (28), editar el perfil del comensal y el manifiesto
  (24), y dos renglones del Mapa (20 sobre filas de 16).
- **Campos:** radio 12, 14, 15 y 18; alto mínimo de 44 a 76.
- **Íconos con el mismo significado:** flecha de fila 14 a 17; cerrar 16 a 23;
  «···» 18, 20 y 21; agregar 18 a 22. Volver ya es 21 en las 25.
- **Letra fuera de escala:** 10 en horarios y en dos contadores; 19 en el alta;
  espaciado 0.9 y 1 donde la regla es 0.8.

## 3. Lo demás que se midió

- **Tipografía:** 62 textos usan los roles de `Type`; 457 llevan tamaño suelto, en
  56 combinaciones de tamaño, interlineado y peso (el de 13 se escribe con 17, 18 o
  19 de alto; el de 15, con 19, 20, 21 o 22).
- **Aire vertical:** 16 valores distintos de relleno vertical y 31 de margen de arriba. La
  regla de CLAUDE.md es de 8 en 8 y 4 u 8 entre elementos.
- **Al tocar:** la regla del 2 nov es 0.7 en controles y 0.85 en botones con fondo.
  164 controles no la dicen y se apagan a 0.2 (lo de fábrica); 73 usan 0.7, 35
  usan 0.85, 8 usan 0.6 y 6 usan 0.8.
- **Hojas:** agarradera de 36×4 en tres y 36×5 en una; velo de 16, 25 y 26 %; cajas
  de adentro con radio 14 (en pantalla, 18). Todas las que se arrastran comparten
  resorte; dos entran con `slide` y dos con `fade`.
- **Gestos:** deslizar solo en Menús, Patios y el editor; mantener presionado, medio
  segundo en unos y 0.28, 0.32 y 0.35 en otros; jalar para actualizar, en seis
  pantallas.
- **Movimiento:** más de diez duraciones y cuatro resortes.
- **Vacío:** tres formas (pantalla completa con ícono en caja, caja con borde y texto
  suelto).

## 4. Propuesta: un solo sistema

Parco (28 nov): «no sé por qué unos 88 y otros 76» y «toda la app». Se retira la
propuesta de dos filas. Hoja: `design-source/homologar-un-sistema-2026-11-28.png`.

1. **Una columna.** Margen 16, adentro 16, recuadro 44, aire 12: el texto de toda
   fila empieza en 88, sea menú, lugar, persona o ajuste. La etiqueta, en 32.
2. **Vertical:** fila 12 arriba y 12 abajo (68); etiqueta a 8 de su caja y a 24 de lo
   de arriba; fin de pantalla, 32.
3. **Una caja:** superficie, radio 18, sin borde ni sombra; también en las hojas y en
   los resultados del Mapa. Línea desde el texto; la última no lleva.
4. **Letra:** nueve tamaños, un interlineado cada uno: 32/39, 26/32, 21/26 (marca);
   17/22, 16/21, 15/20, 13/18, 12/16 y 11/14. El 14 desaparece: lo que se lee pasa a
   15 y las notas a 13. En negritas, el nombre de algo; normal, una opción.
5. **Íconos:** 22 en el recuadro, 20 en barras y controles, 16 flecha, 14 y 12 junto
   a texto, 32 en vacíos.
6. **Botón** 54/27 (los dos de una pantalla, igual), compacto 36/18 con área de 44.
   **Campo** 50/14 con su etiqueta 13/18 a 6. **Barra** 52 y 14.
7. **Hojas:** radio 28, agarradera 36×4, velo 25 %, cabecera de 44, se arrastran.
8. **Gestos en toda lista:** tocar abre; deslizar, «Más» y lo que quita (con
   confirmación); mantener medio segundo, el menú; jalar, actualizar. Faltan en
   Listas, una lista, Vistos, Siguiendo y Equipo.
9. **Al tocar** 0.7 y 0.85. **Movimiento:** 200 ms y un resorte. **Vacío:** uno.
10. Se arma con piezas compartidas y una prueba que falla si una pantalla usa otra
    medida.

**Documentos** (ficha y editor): mismo margen, letra, campos y botones; su
composición no cambia. El editor sigue sin cajas (22 nov), por eso ahí el texto va
junto a la foto y no en 88. Póster (22) y entrada de marca (28) son piezas, se quedan.

**Decisiones que reabre:** márgenes, íconos de 21 y letra de 14 (2 nov); resultados
del Mapa sin cajas (10 oct); «Seguir» de 32 de alto (nov).

## 5. Ya alineado antes

«Este mes» en Actividad (los dos roles) seguía contando 31 días y Menús ya usaba
el mes del calendario: ahora las tres usan la misma regla (`lib/menu-tile.ts`).

## 6. Construido (28–29 nov)

**Números:** `lib/theme.tsx` (`Layout`, `Type`, `IconSize`, `Press`, `Motion`).

**Piezas, en `components/`:**

| Pieza | Para qué |
|---|---|
| `group` | `GroupLabel`, `Group`, `BoxButton`, `Row`, `Tile`, `IconTile`, `CheckTile`: etiqueta, caja, fila y recuadro de toda lista y toda hoja |
| `button`, `field`, `edge` (29 nov) | Botón grande, campo adentro de una caja y contorno de lo que flota |
| `nav-bar`, `sheet-grabber`, `lib/sheet-motion` | Barra de 52, agarradera, velo y resorte de las hojas |
| `compact-button`, `choice` | «Seguir» y los de 36; cápsulas, días y dos o tres opciones |
| `empty-state`, `load-error` | Un vacío; un «Reintentar» (pantalla completa o renglón) |
| `place-list` | Fila de lugar y sus gestos en Mapa, Vistos, listas y «Parecidos cerca» |

**La prueba:** `scripts/tests/interface-system.test.cjs` lee todas las pantallas y
falla si alguna usa otro margen, letra, texto sin tamaño, ícono, respuesta al
tocar, botón, línea entre filas o control para elegir. Las excepciones se
escriben ahí con su motivo.

**Sin excepciones de medida** (Parco, 29 nov: «¿por qué el editor no tiene medida o es
una excepción?»). Editor y ficha usan las del sistema; solo van sin cajas (el texto del
editor, en 72; el de la ficha, en 16). El buscador del Mapa va donde el de Patios. La
entrada y la bienvenida, con su margen fijo de 28 (`Layout.brand`). Todo espacio sale de
0, 1, 2, 4, 6, 8, 12, 16, 24, 32 y 48: había 82 fuera, de 761. Falta el póster, propuesto
con el sistema: [POSTER](POSTER_2026-11-29.md).

**Salió de paso:**
- Seguir desde el Mapa ya llega al servidor (`syncSavedPatioNotificationSubscriptions`).
- «Dejar de seguir» confirma en toda lista, como en Patios.
- «A Sofía R. le gustó tu reseña» (faltaba la «A»).
- El alto de las hojas sale de sus filas: con el número fijo de antes y filas de 68,
  Filtros escondía la tercera.
- «Este lugar no está disponible» salía en blanco sobre claro; ya se lee.
- Doce textos sin tamaño caían al de fábrica (14).
- Con letra grande, todos los recuadros crecen a la par (44 a 57).
- En Equipo, el correo y cuándo vence van en su propio renglón.

**Se quitó (Parco, 28 nov):** Racha y Listas de Menús. Los datos viejos de listas
se borran con la cuenta (`lib/account-storage.ts`).

Revisado con código y con las piezas reales dibujadas en claro, oscuro y letra
grande. La QA visual en iPhone es de Parco.
