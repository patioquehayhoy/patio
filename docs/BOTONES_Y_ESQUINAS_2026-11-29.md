# Botones, esquinas, contorno y aire (29 nov 2026)

Parco: «los botones la verdad no me gustan su diseño redondo, lo quisiera Tahoe», «son
también las esquinas de las cards… un ajuste mínimo, pero como está aplicado a todo se
siente diferente» y, con lo oficial de Apple enfrente, «sí, genial» (opción B del aire).
**Construido en toda la app, sin guardar ni publicar. Falta su QA en el iPhone.**

## Lo construido (vigente)

Números en `lib/theme.tsx` (`Layout`, `Radius`, `Type.label`), colores en `lib/colors.ts`
(`line`, `edge`, `fill`, `raised`); lo cuida `scripts/tests/interface-system.test.cjs`.

| Tema | Cómo quedó |
|---|---|
| Aire | 12 por los cuatro lados del recuadro: adentro 12, etiqueta en **28**, texto en **84**. Filas de 68 y 52, como antes. Lo iluminado a **6** de la caja y 6 del recuadro. Menús 6, riel de opciones 2, barra de abajo 4, aviso que flota 14, esquina de hoja 16 |
| Lo que se toca | Alto ÷ 4: botón y campo 50 → **12.5**; elegir, días, opciones y recuadro 44 → **11**; filtros 40 → **10**; compacto 36 → **9**; sección 32 → **8**; etiqueta 24 → **6** (y 17 en el recuadro de 68 de una pantalla vacía) |
| Lo que contiene | Hoja **26**, caja y menú **18**, lo iluminado y toda foto **12** (18 − 6). Curva continua en todo |
| Contorno | 1 pt con la línea de Apple (12 % y 12 %) en caja, campo suelto, buscador, filtros y opción sin elegir. Lo que flota: blanco 20 % de 1 pt por dentro en oscuro; negro 20 %, un filo, en claro. Botones, recuadros y cajas en color, sin contorno |
| Un gris | 118,118,128 al 12 % y 24 %: segundo botón, riel, fila tocada, fila elegida, sección actual, pestaña elegida, campo adentro de una caja y botón apagado |
| Filas | Sin líneas. Se iluminan al tocarlas; lo elegido se queda iluminado con texto e ícono en acento; el peso no cambia |
| Título de grupo | Minúsculas, 13/18 seminegrita (`Type.label`) |
| Redondo | Personas, círculo de elegir, interruptor, puntos e insignias, mapa, vidrio flotante, barra de abajo, avisos y barra de selección, cámara y lo que dibuja iOS |

| Pieza (`components/`) | Para qué |
|---|---|
| `group` | `GroupLabel`, `Group` (`padded`, `outline`), `BoxButton` (caja que se toca), `Contour`, `Lit`, `usePressed`, `Row` (`selected`, `lit`), `Tile`, `IconTile`, `CheckTile` |
| `button` | El botón grande: `accent`, `ink`, `neutral`, `danger`, `glass` (solo entrada y bienvenida) |
| `compact-button` · `choice` | 36 y 44. `Chip` puede ser `button` (una sugerencia) |
| `field` | Campo adentro de una caja: etiqueta, a 6 lo que se escribe, 16 al siguiente, toque de 44 |
| `edge` y `floatingEdge` (`lib/surface-styles`) | Contorno de lo que flota |
| `MenuRow` (`action-sheet`) | El renglón de todo menú anclado |

**Al construir se decidió** (para no dejar dos maneras de lo mismo):

- El campo en una caja con otros controles (invitar, nota al seguir, responder una reseña,
  renombrar, horas) va en el gris, sin línea: así es el campo de la alerta de Apple. El de
  texto solo (Editar mi negocio, alta, sucursal, número) es la caja misma.
- Formas de pago, giros del alta, «Dónde vendes» y «Tu menú»: lo elegido se ilumina, como
  en «Tipo de lugar» del filtro.
- Botón apagado: gris con el texto tenue, nunca el color a medias.
- Editor del menú: sin líneas entre platillos; «Programar» y «Publicar» son los compactos.
- Ficha: horario sin líneas; sucursales y días, en caja y filas; calificaciones y lo lleno,
  en cajas con contorno. Queda una línea: donde acaba lo de hoy y empieza la carta.
- Perfil de una persona: las fotos con esquina 12 y 8 entre ellas, al ancho de las cajas.
- El menú anclado crece con la letra (240 a 348) para que ninguna palabra se parta.
- Las excepciones y su motivo están en la prueba, una por una.

Lo de abajo es el camino. Hojas en `design-source/`: `botones-tahoe`, `ajuste-golden-gate`,
`tahoe` y **`oficial`** (todas `-2026-11-29`).

## Qué dice Apple

| Tema | Qué dice | Fuente |
|---|---|---|
| Formas | Tres: fija, cápsula y concéntrica (la de adentro resta el margen). | [WWDC25 356](https://developer.apple.com/videos/play/wwdc2025/356) |
| Controles del Mac | Mini a mediano: rectángulo redondeado; grande y extra grande: cápsula. Crecieron un poco. | [WWDC25 310](https://developer.apple.com/videos/play/wwdc2025/310) |
| iPhone | Cápsula con margen cerca de la orilla. | WWDC25 356 |
| Listas y hojas | Secciones y hojas con esquina mayor; filas más altas; títulos de sección sin mayúsculas. | [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) |
| macOS 27 Golden Gate | «Uniform toolbars, edge-to-edge sidebars, and updated window shapes»; más consistencia entre apps. | [apple.com/os/macos](https://www.apple.com/os/macos/) |
| Canto | Borde oscurecido y brillo más claro en el vidrio. | Apple, citado por [MacRumors](https://www.macrumors.com/roundup/macos-27/) |
| Números | Apple no los publica. Ventanas: 10 Sequoia, 26 Tahoe, 20 Golden Gate. | Medido por [Heise](https://www.heise.de/en/news/Old-macOS-bug-Why-Tahoe-s-window-corners-were-so-rounded-11539186.html) |

Lo que Parco recuerda (borde, esquinas menos altas, parejo en todo) es **Golden Gate**,
el ajuste de 2026 a Tahoe. Nadie reporta alturas menores. Es del Mac: en el iPhone
Apple sigue con cápsula.

## Jev (12 personas, promedio)

Script `docs/research/jev_botones_esquinas_2026-11-29.py`. Lee palabras, no imágenes.

| Pregunta | Resultado |
|---|---|
| Botón, gusto | cápsula 38, medio 38, cuadro 24 |
| Botón, serio y bien hecho | **cuadro 64**, medio 32, cápsula 3 |
| Botón, parejo con lo demás (la pregunta lo dice) | cuadro 54, medio 42, cápsula 4 |
| Botón, se reconoce · se le atina | cápsula 42 y 44; cuadro 37 y 32 |
| Segundo botón | contorno 50, gris 42 |
| Dos o tres opciones | negro 51, riel 44 (la fonda: riel) |
| Cajas | **esquina baja 79**, alta 19 |
| Distinguir grupos | línea 47, sombra 41, fondo gris 11, sin nada 1 |
| Pantalla limpia | **sin nada 80**, sombra 16 |
| Título de grupo | **minúsculas 96** (la opción decía letra más grande) |
| Letra de nombres y títulos | **gruesa 90**, media 10, la del teléfono 1 |
| Qué tanto importa la forma · que sea parejo (0 a 4) | 0.7 · **2.8** |

## Propuesta

1. **Esquinas 22, 14, 10 y 7** (hoy 28, 18, 14, 12, 16 y cápsula): hoja 22; cajas,
   menús, campos y botón grande 14; recuadro, chico, elegir, días, opciones y filtros
   10; secciones y etiquetas 7. El recuadro queda en 22 %, como el ícono.
2. **Botón grande de 50** (hoy 54), el alto de los campos.
3. **Segundo en gris** y **opciones en riel**.
4. **Títulos de grupo en minúsculas**, 13 negritas.
5. **Canto** en lo que flota y en los botones: línea oscura fina y luz arriba.
6. **Cajas sin línea** (4a las pone; 4b oscurece el fondo).
7. Entrada y bienvenida: la misma esquina, en vidrio.

Siguen redondos: personas, círculo de elegir, interruptor, puntos e insignias, mapa,
vidrio, pestañas, avisos que flotan, cámara y lo que dibuja el teléfono.

**Reabre:** la cápsula (6 sep y 2 nov), el alto de 54 (2 nov), cajas de 18 y etiqueta
en mayúsculas (28 nov), contorno del segundo botón y la excepción de vidrio de la
entrada (16 ago).

## Corrección con la captura de Parco (29 nov, tarde)

Parco mandó su Finder (Tahoe, oscuro). Medido en píxeles (±1 pt); hojas en
`design-source/tahoe-2026-11-29/`:

- **Encajado:** ventana 26, hueco 8, panel 18, hueco 10, selección 8. Cada esquina es
  la de afuera menos el hueco (26 − 8 = 18; 18 − 10 = 8).
- **Contorno** de 1 pt de luz en ventana, panel, botones de la barra y foto: 20 % de
  blanco (14 % en la barra, 10 % en la foto), algo más claro abajo. La ventana lleva
  además medio punto negro por fuera.
- **Sin líneas entre filas.** Títulos de grupo en minúsculas, negritas, gris.
- **Selección:** rectángulo de esquina 8 metido en el panel, 6 % de blanco, sin
  contorno, ícono y texto en acento; en la lista, relleno de color y texto blanco.
- **Barra:** cápsulas de 36.

Cambia lo propuesto arriba: lo que le gusta es **Tahoe**, y su panel mide 18, lo mismo
que las cajas de Patio. Opción **A** (recomendada): cajas 18, hoja 26, selección 12.
Opción **B**: cajas 14, hoja 22, selección 8. En las dos: contorno en cada pieza, sin
líneas entre filas, la fila se ilumina al tocarla en lugar de apagarse y lo elegido
lleva ese mismo fondo con el texto en acento.

Aprobado: títulos en minúsculas («sí 10000%»). Reabre, además: caja sin borde y línea
entre filas (28 nov) y «al tocar 0.7» en filas (2 nov).

En claro no hay captura: el contorno es tinta al 12 % y es lectura nuestra.

## Lo oficial (29 nov, noche)

Parco: «más que lo hagas a ojo, que investigues esa parte, cómo lo hace oficialmente
Apple». Se leyeron los controles reales en su Mac (macOS 26.6.2, Xcode 26.3), sin
simulador y sin abrir ventanas: AppKit y SwiftUI dibujados fuera de pantalla, y UIKit 26
corriendo como app de Mac (idioma iPad). Programas en
`docs/research/apple-valores-2026-11-29/`.

| Tema | Valor | De dónde |
|---|---|---|
| Esquina de botón | **alto ÷ 4**: 20→5, 24→6, 28→7, 36→9; grande y extra grande son cápsula si no se pide rectángulo | SwiftUI, medido |
| Esquina de campo y de opciones | alto ÷ 4 (24→6) | medido |
| Ventana y panel | 16 sin barra, **26** con barra o panel lateral; panel a 8 del borde y concéntrico: **18** | `NSWindow`, `NSContainerConcentricGlassEffectView` |
| Selección de lista | 8, a 10 del borde, alto completo de la fila (32) | medido |
| Caja agrupada | Mac **12**; iPad **26** fija; sin contorno; relleno 3 % | SwiftUI y `UICornerConfiguration` |
| Curva | continua | `cornerCurve` |
| Contorno de ventana | oscuro: luz 20 % adentro y negro 95 % afuera; claro: luz 10 % adentro y negro suave 60 % afuera, difuminado | `shadowParameters` |
| Contorno de campo | 1 pt, negro 9 % (claro), gris 8.6 % (oscuro) | medido |
| Botones, opciones, cajas, filas | sin contorno (`strokeColor` transparente, `strokeWidth` 0 en filas) | UIKit y medido |
| Segundo botón | gris 7.8 % en Mac; 16 % en iPad | medido, UIKit |
| Opciones | riel 7.8 %, elegida 19.6 % | medido |
| Líneas entre filas | cajas: 1 pt al 5 %, metida 10 por lado (Mac) o 16 (iPad); barra lateral: ninguna | medido, UIKit |
| Fila elegida | 12 % / 24 %, sin línea, texto e ícono en el tinte, Regular → Medium | `listSidebarCell` |
| Título de grupo | minúsculas, seminegrita, secundario, alineado con el texto (17 en iPad, 13 en Mac, 11 en barra lateral) | `UIListContentConfiguration` |
| Filas de iPad | 50.5 con un renglón, 69.5 con dos; margen 16, adentro 16, separador desde el texto | `UICollectionLayoutListConfiguration` |

Documentado por Apple: encajar (WWDC25 356), chicos rectángulo y grandes cápsula
(WWDC25 310), títulos sin mayúsculas y esquinas mayores (Adopting Liquid Glass). Los
números no los publica: salen de leer sus controles y pueden cambiar con el sistema.
Sin leer así: iPhone (pide simulador) y el borde en claro (la pantalla estaba bloqueada).
Los dos salieron después del archivo oficial, abajo.

Lo que corrige: el contorno de Apple va en lo que flota y en los campos, **no en cajas ni
botones**; las cajas de Apple **sí** llevan línea entre filas; «sin líneas» y la selección
metida son de la barra lateral, que es lo que Parco fotografió.

### Comprobado con el archivo de Apple

Parco: «no es tanto de mis controles si no de archivos oficiales de Apple, ¿es correcto o
te lo inventaste viendo a ojo?». Lo de arriba era código de Apple leído en su Mac, en
parte medido sobre el dibujo: no un documento. Se abrieron los kits que Apple publica en
[Apple Design Resources](https://developer.apple.com/design/resources/): **iOS 27 UI Kit**
([Sketch](https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02)) y **macOS 27 UI
Kit** ([Sketch](https://sketch.com/s/57153a31-3379-4737-8ac6-dbfd6525f052)), como visitante,
sin cuenta ni descargas, con su panel de medidas (`kit-apple-visor.mjs`).

| Pieza | Archivo de Apple | Lo dicho antes |
|---|---|---|
| Botón chico (Mac) | 16 → 4, 20 → 5, 24 → 6; negro 8 %, blanco 7 %; presionado 16 %; sin línea | igual |
| Botón grande | Mac 28 y 36, cápsula. iPhone 50, 34 y 28, cápsula | decía alto ÷ 4 (solo si se pide rectángulo) |
| Segundo botón (iPhone) | «3 Tertiary»: 118,118,128 al 12 % y 24 %; sin línea | nuevo |
| Opciones | iPhone: 48 y 32, cápsula, mismo gris, hueco 2. Mac: 24, esquina 6, 8 % | igual |
| Campo (Mac) | 24, esquina 6; línea 1 px, negro 5 % o blanco 4 %, por fuera | decía 9 % |
| Caja | Mac 12, 3 %. iPhone 26, blanca, a 16 de la orilla. Sin línea | igual |
| Fila (iPhone) | 52; texto 17/22 en 32; línea 1 px al 12 %, metida 16 por lado | decía 50.5 |
| Línea del formulario (Mac) | 1 px al 5 %, metida 10 | igual |
| Título de grupo | iPhone: 17/22 seminegrita, gris 60 %, en 32. Mac, barra lateral: 11/14 negrita | igual |
| Fila elegida | Mac: esquina 8, 11 % a la mitad. iPad: 44, cápsula, 12 %. Sin línea | igual |
| Ventana oscura | **línea blanca 20 %, 1 px, por dentro**; afuera negro 80 % difuso de 1 px | igual |
| Ventana clara | sin línea; negro 80 % difuso de 1 px y sombra 36/100 al 40 % | decía luz 10 % |
| Menú (Mac) | esquina 12; ½ px negro 20 % afuera; elegida 8, a 5 | nuevo |
| Esquina de ventana | macOS 27: 16. Tahoe (leído en su Mac): 26 con barra | matiz |
| Hoja (iPhone) | grande 38; media 34 y a 8 de la orilla, con contorno de vidrio | nuevo |
| Separador | negro 12 % y blanco 12 % | nuevo |
| Curva | «Smooth Apple (60 %)» en todo | igual |

Lo que **no** es de Apple, es propuesta: llevar el ÷ 4 a tamaños de iPhone, el contorno en
cajas, quitar las líneas en cajas, caja 18, hoja 26 y fila iluminada 12.

### Propuesta final

1. **Lo que se toca: alto ÷ 4.** Botón y campo 50 → 12.5; elegir, días, opciones y
   recuadro 44 → 11; filtros 40 → 10; compacto 36 → 9; etiquetas 24 → 6.
2. **Lo que contiene: 26, 18 y 12.** Hoja 26, cajas y menús 18, fila iluminada 12 (a 6
   de su caja, con B). Curva continua en todo (faltaban 27 esquinas).
3. **Contorno:** 1 px con el color de línea de Apple (12 % y 12 %) en cajas, campos,
   buscador, filtros y opciones sin elegir. En lo que flota (hoja, menús, barra de abajo):
   blanco 20 % por dentro en oscuro, ½ px negro 20 % en claro. Botones y recuadros, sin
   contorno. **En cajas es decisión de Parco: la guía de Apple permite borde o fondo; su kit usa fondo.**
4. **Un solo gris, el de Apple** (118,118,128 al 12 % y 24 %): segundo botón, riel de
   opciones, fila al tocar y fila elegida.
5. **Sin líneas entre filas.** La fila se ilumina al tocarla; lo elegido lleva ese gris con
   texto e ícono en acento; el peso no cambia (ley de Patio).
6. **Títulos de grupo** en minúsculas, 13/18 seminegrita (aprobado).
7. Entrada y Bienvenida: la misma esquina, en vidrio.
8. Siguen redondos: personas, círculo de elegir, interruptor, puntos e insignias, mapa,
   vidrio flotante, barra de abajo, avisos que flotan, cámara y lo que dibuja el teléfono.

### El aire del recuadro (eligió B)

Parco: «bien, solo no sé el padding de la izquierda y de arriba en cuanto a los recuadros,
no queda homogéneo, ¿o sí?» y «exacto, pero ¿qué es lo que dice Apple respecto a eso?». Lo
ve bien: 16 a la izquierda y 12 arriba de la caja; en la fila iluminada, 10 y 6. Hoja
`6-el-aire-del-recuadro.png`.

**Qué dice Apple**

- [Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities),
  «Use consistent margins and concentric placement»: márgenes parejos e iguales entre lo
  redondeado y la orilla; si no, se pica contra la curva y crea tensión.
- [Widgets](https://developer.apple.com/design/human-interface-guidelines/widgets): margen
  de 16; 11 para gráficos, botones y fondos; la esquina de adentro coordinada con la de afuera.
- [Boxes](https://developer.apple.com/design/human-interface-guidelines/boxes): una caja se
  separa con borde visible **o** color de fondo (el kit usa fondo: el contorno de Parco
  cabe en la guía), y encimar cajas con borde satura.
- En sus archivos: parejo en la esquina de la hoja del iPhone (botón de 44 a 16 y 16), en
  opciones (2), barra de abajo (4) y menú del Mac (5 y 6). En filas no: margen fijo a la
  izquierda y centrado a lo alto (aviso del Mac, 14 y 12 con dos renglones, 14 y 20 con
  tres; su fila de 68 con margen 16 y un recuadro de 44 daría 16 y 12). En sus listas el
  ícono va sin recuadro y la imagen llena la fila (68 por 68).

**«¿A sería lo más Apple, o B, o B con medidas de Apple dependiendo qué parte sea?»** Lo más
Apple es por parte, parejo por los cuatro lados: hoja 16 (la lista, 16 de margen), alerta 14 (34 de esquina,
campo gris sin línea), menú del iPhone 10 (esquina 32), barra de abajo 4, opciones 2, widget
16 u 11. En una lista esa parte es A; el 12 de B es del Mac (formulario: 10 a los lados y
12 arriba). Patio: caja 16, lo iluminado 11 y 5 (listas y menús), formulario 16, opciones
2, barra 4, aviso que flota 14.

**Recomendado, A:** caja de filas con 4 arriba y 4 abajo; recuadro a **16** de la caja y a
**11** de lo iluminado, y lo iluminado a **5** de la caja por los cuatro lados (16 = 11 + 5),
con esquina 13 (18 − 5). No mueve la columna de 88, la etiqueta en 32 ni las filas de 68 y
52. Cada caja crece 8. **B:** 12 parejo; el texto pasa de 88 a 84 en toda la app.

**Parco prefiere B** («se siente más alineado… ¿qué dice Jev y Apple?»). Jev (12 personas,
`docs/research/jev_aire_recuadro_2026-11-29.py`): alineado B 93, A 6; bien hecha 92 y 7; a
gusto 59 y 38; encontrar rápido 71 y 22; la diferencia se nota 1.2 de 4. Las dos primeras
van empujadas: la descripción de B decía «igual por todos lados». Apple: las dos cumplen su
regla de margen parejo; su número de lista es 16 (A) y el ajustado 11, así que 12 queda en
medio. B es la única con 12 en los cuatro lados del recuadro, texto incluido (A: 16, 16, 12
y 12). **Voto cambiado a B.** Mueve `Layout.inset` 16 → 12, `label` 32 → 28 y `text`
88 → 84; filas y cajas quedan igual de altas; lo iluminado a 6 de la caja y 6 del recuadro,
esquina 12.

Dentro de una caja con contorno, el campo va sin el suyo (solo su fondo): no encimar bordes.

De las opciones A y B de la tarde (esquinas 26, 18 y 12 o 22, 14 y 8) queda A.

## Letra

Recomendado: Monument **Black** + Neue Montreal, como hoy. Licencia ≈ USD 240 (cálculo
de octubre, sin confirmar) antes de la versión para tiendas.
