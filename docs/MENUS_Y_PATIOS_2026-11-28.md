# Menús y Patios: consulta con Jev, Apple y el CDF (28 nov 2026)

Parco pidió ver de nuevo cómo se presentan Menús (negocio) y Patios
(comensal): mínimos, simétricos, con Apple. La primera tanda de maquetas
reabría decisiones suyas sin decirlo; aquí queda qué estaba decidido.
**Aprobado por Parco el 28 nov en la noche («sí a todo») y construido; qué
quedó, en §6.** Lo de arriba de §6 es cómo se decidió.

## 1. Lo que ya estaba decidido

| Decisión | Cuándo y dónde | La primera maqueta | Ahora |
|---|---|---|---|
| Pantallas raíz sin título: la pestaña ya lo dice, «sin excepciones» | 14 ago · HANDOFF, commit `100aa9c` | Lo agregó y llamó «falla» a no tenerlo | Sin título |
| Guardados junta selección, vista y orden en un solo «···»; conteo sin otra fila; mantener presionado selecciona | 14 sep · HANDOFF | Sacó «Seleccionar» y el conteo | «···» y conteo en la etiqueta del grupo |
| Tarjeta de lugar: pin en caja de 36, punto de 7, tres renglones (nombre y precio; colonia y distancia; calificación y cierre) | 10–12 oct · DESIGN_SYSTEM | Quitó la calificación, puso giro y anillo en el punto | Tres renglones |
| Menús: filas continuas con línea fina, sin cajas blancas; los giros solo en mapa y alta | 18 y 25 oct · DESIGN_SYSTEM | Tarjetas y giros | Tarjetas, porque Parco las pidió hoy (reabre) |
| Patios en A–Z con barra de letras desde 20 lugares | 1 nov · PATIO_DESIGN_PRINCIPLES | Quitó las letras | Sigue en «···» → Orden |
| «De quienes sigues» arriba de Patios | 3 nov | Lo quitó | Se queda, pendiente |
| Mantener presionado selecciona, como en Guardados | 16 nov | Lo cambió (lo avisó) | Pendiente |
| Sin nombre, el menú se titula por fecha; Parco rechazó la cadena de platillos | 22 nov · QA_Y_FLUJOS | Volvió a titular con platillos | «Menú del día»: la fecha va en el cuadrito |
| «Publicado hoy» sin marco ni tarjeta | 22 nov | Tarjeta | Reabre, ver arriba |

## 2. Jev

6 negocios y 6 comensales sintéticos, dos órdenes por pregunta. Primera
vuelta: [script](research/jev_menus_patios_2026-11-28.py) ·
[datos](research/jev-menus-patios-2026-11-28.json). Segunda:
[script](research/jev_titulo_e_iconos_2026-11-28.py) ·
[datos](research/jev-titulo-e-iconos-2026-11-28.json). Solo texto; orienta,
no decide.

**La primera vuelta del título salió mal preguntada** («…y sabes dónde
estás» empuja a un título). Se repitió con criterios separados y con lo que
cuesta cada opción.

| Pregunta | Resultado |
|---|---|
| Título, rapidez | sin título 69 % (negocio) y 72 % (comensal); chico 28/24; grande 3/4 |
| Título, sencillez | negocio: chico 57, sin 42; comensal: sin 62, chico 38; grande 1 en ambos |
| Título, no equivocarse de pantalla | grande 83 y 82 % (la barra de abajo ya cubre esto) |
| ¿Les hace falta el título si la barra lo dice? (0–4) | 1.0 en los dos lados |
| Fila de Menús | cuadrito con día de la semana y «Menú del día» 59; mes y día de la semana 18; texto con fecha (como hoy) 17; platillos 7 |
| Cuadrito | día de la semana 74; cambia según qué tan viejo 26; mes siempre 0 |
| Grupos en Menús | cajas 78; líneas con título 12; corrida 10 |
| Patios con hambre | abiertos primero 85; cerca 15; A–Z 0 |
| Patios, buscar un lugar por nombre | A–Z 99 |
| Encontrar los abiertos | grupos sin ícono 57; pin y punto 28; solo punto 10; giro 4 |
| Lo más sencillo | solo punto 64; grupos sin ícono 18; pin y punto 17; giro 2 |
| Fila de Patios | tres renglones 88 y 83 % |
| Barra de letras con 40 lugares | letras 65; buscador 35 |
| «De quienes sigues» | sin decir cuánto ocupa: arriba 96; diciéndolo: aparte 62, arriba 38 |
| Mantener presionado | menú de la fila 60 (negocio) y 59 (comensal); seleccionar 34 y 38 |
| Carpetas para menús (0–4) | 1.5 · buscador de platillos 2.2 · cuadrito de fecha 2.9 |

Tercera vuelta ([script](research/jev_etiquetas_y_seguidos_2026-11-28.py) ·
[datos](research/jev-etiquetas-y-seguidos-2026-11-28.json)), por dos dudas de
Parco («sin títulos pero sí agrupaciones» y «lo de los que sigues, no sé»):

| Pregunta | Resultado |
|---|---|
| Menús: hallar un menú de otro día | con etiqueta de grupo 96; sin etiqueta 4 |
| Menús: más sencilla | sin etiqueta 66; con etiqueta 34 |
| Patios: hallar los abiertos | con etiqueta 98; sin etiqueta 2 |
| Patios: se entiende sin explicar | con etiqueta 100 |
| Patios: más sencilla | con etiqueta 70; sin etiqueta 30 |
| «De quienes sigues», decidir con hambre | una línea 48; tarjetas 44; campanita 8 |
| «De quienes sigues», más sencilla | una línea 80; campanita 20; tarjetas 1 |
| «De quienes sigues», enterarte sin estorbo | campanita 62; una línea 37; tarjetas 1 |
| ¿Les interesa lo de quienes siguen? (0–4) | 2.4 |

En la segunda vuelta se dijo que las tarjetas ocupan «como una quinta parte»;
medidas son 122 de 844 puntos (14 %, o 21 % del área de la lista). La tercera
vuelta se repitió con «una séptima parte» y esos son los números de arriba.

## 3. Apple y el CDF

- [HIG, Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars):
  si el título es redundante, se puede dejar vacío; el título grande ayuda a
  orientarse. [WWDC17, 810](https://developer.apple.com/videos/play/wwdc2017/810/):
  el título grande sirve en la raíz de una app con pestañas y filas de texto
  (Teléfono), y no siempre: si compite con el contenido, estorba (Reloj).
  Apple permite las dos cosas; la decisión del 14 ago vale.
- [HIG, Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables):
  el estilo agrupado separa con encabezados y espacio; para seleccionar hace
  falta un modo de edición. [Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus):
  tocar y sostener abre el menú; como está oculto, sus acciones también van
  en la pantalla; lo destructivo, al final.
- **Jobs** ([WWDC 1997](https://allaboutstevejobs.com/videos/misc/wwdc_1997_closing_chat),
  transcripción de fans): enfocarse es decir que no. Se quita lo que la barra
  o el cuadrito ya dicen. **Musk** ([Everyday Astronaut](https://everydayastronaut.com/starbase-tour-and-interview-with-elon-musk/),
  pasos resumidos por el medio): borrar antes de simplificar.
- **Bezos**: estas decisiones son puertas de dos vías ([carta 2015](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm)),
  se prueban rápido; pero una decisión tomada se respeta («disagree and
  commit», [carta 2016](https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders)),
  y solo se reabre con evidencia nueva y diciéndolo.

## 4. Estado

Parco (28 nov, tarde): «sin títulos pero sí agrupaciones, ¿no?», «exacto, el
puntito ya dice qué sucede», «lo de los que sigues no sé».

- **Sin título de pantalla** en Menús ni en Patios: sigue la decisión del
  14 ago.
- **Agrupaciones:** sí, en cajas (reabre 18 oct y 22 nov). Cada grupo lleva
  su etiqueta chica: la HIG pide no depender solo del color, y Jev 96–100 %.
  Falta su sí.
- **El punto de siempre y sin pin** en Patios: verde abierto, ámbar cierra
  pronto, gris cerrado, ninguno si no publica horario. Va en el margen de la
  tarjeta, como el punto de Mail, para que el nombre no se mueva (reabre el
  pin en caja del 10–18 oct).
- **«De quienes sigues»:** aplazado por Parco (28 nov). Se queda como hoy hasta
  ver la imagen de las personas, el perfil y la forma de las listas de los
  influencers. Datos de Jev arriba (una línea: 48, 80 y 37).
- **Pendientes de su sí:** cuadrito que cambia de día a mes; «Menú del día»
  sin nombre (ajusta 22 nov); Patios con los abiertos primero, A–Z con letras
  en «···» → Orden (reabre 1 nov); mantener presionado abre el menú de la
  fila (reabre 14 sep y 16 nov).

## 5. Ícono del lugar, logo y portada

Parco (28 nov, noche): en Patios «sí deberían tener su ícono recuadro»; no
sabe si permitir el logo y quiere cuidar también la portada.

**Ya existía:**
- 7 nov ([DECISIONES §13](DECISIONES_2026-11-07.md)): foto de portada subida
  por el negocio, 16:9 en la ficha y cuadrada en la tarjeta; respaldo: ícono
  del giro sobre color plano, nunca vacío. La foto de la ficha está desde el
  9 nov; la de la tarjeta, no.
- La columna `logo_url` y el almacén `business-logos` existen desde agosto,
  sin pantalla (el cargador se quitó el 1 ago). El plan de marcas (23 nov)
  prevé logo. Los lugares se pueden reportar.
- 10 oct: se quitaron las botánicas arbitrarias de las tarjetas. La ficha sin
  foto todavía usa una ([código](../app/patio/%5Bid%5D.tsx)).

**Jev, cuarta vuelta** ([script](research/jev_logo_y_portada_2026-11-28.py) ·
[datos](research/jev-logo-y-portada-2026-11-28.json)):

| Pregunta | Resultado |
|---|---|
| Negocio: ¿tienes logo? | letrero o cartel pintado 64 %; no 32; listo para subir 4 |
| Negocio: qué pondría en el cuadrito | su platillo 64; fachada 15; persona 8; dibujo 8; logo 5 |
| Negocio: qué pondría de portada | platillo 69; pizarrón 26 |
| Negocio: si no tiene logo | foto recortada 64; dibujo 24; iniciales 11; vacío 1 |
| Negocio: importa el logo / la portada (0–4) | 2.1 / 2.6 |
| Negocio: se iría si el logo fuera obligatorio (0–4) | 2.2 |
| Comensal: reconocer un lugar ya visitado | fachada 43; logo 33; platillo 21; dibujo 1 |
| Comensal: confianza en un lugar nuevo | platillo 61; fachada 33; logo 5 |
| Comensal: lista más ordenada | dibujo para todos 68; cada quien 21; foto 11 |
| Comensal: hallar un lugar en la lista | cada quien lo suyo 77; foto 22; dibujo para todos 2 |
| Comensal: portada que da ganas de ir | platillo 82; pizarrón 17; logo 0; genérica 0 |
| Comensal: foto que no es del lugar, desconfianza (0–4) | 2.9 |
| Comensal: logo borroso o con letras, molestia (0–4) | 2.9 |

**Fuentes:** Google pide logo («ayuda a reconocerte») y portada («la que mejor
te representa»), JPG o PNG, mínimo 250 px y 720 recomendados, y revisa antes
de mostrarlas ([ayuda](https://support.google.com/business/answer/6103862)).
Apple pide logo 1:1 desde 1024 px y portada de una sola foto, sin texto ni
marcas de agua, y también revisa antes
([portada](https://support.apple.com/guide/business/abcb139fcd45/web),
[fotos](https://support.apple.com/guide/business/abcb7557e4c4/web)).

**Propuesta, sin construir:**
1. Recuadro de 44 en Patios, Mapa, Vistos y colecciones, con el punto en su
   esquina (contrato del 10–12 oct). Precio reserva 84 en vez de 112 para que
   quepa el nombre; un rango parte después del guion.
2. Qué va adentro: **logo si lo subieron; si no, su foto; si no, el dibujo del
   tipo.** Opcional, gratis, sin sello, en «Editar mi negocio» y nunca en el
   alta. Se recorta en la app, se avisa si es muy chico y se ve antes de
   guardar. Igual que la foto del lugar: se publica al subirla y se puede
   reportar.
3. Portada: primero «lo que mejor te sale» y luego la fachada.
4. Ficha sin foto: **Parco (28 nov) no quiere color liso con ícono** («que no se
   vea fea la app con íconos, además los íconos son feos»). Se queda con imagen
   de Patio, y se crean más con la fórmula de
   [FLORES_ENDEMICAS](design/references/FLORES_ENDEMICAS_PROMPT.md). Aviso de Jev:
   una imagen que no es del lugar hace desconfiar 2.9 de 4; una firma visible
   la dice arte, no foto del lugar.

**Parco, 28 nov (noche):** sí al recuadro de 44, al dibujo del tipo de respaldo
y al logo como se propuso.

**La portada de la ficha va sin logo** (Parco, 28 nov; «ya había quedado
decidido»). No hay una decisión escrita con esas palabras; coincide con lo que
hay: el encabezado del 8 nov no lleva logo, la foto va sin texto encima (7 nov)
y el póster lleva firma sin logo. El logo vive solo en el recuadro de las
listas. En la entrada de Patio, el logo y el par de marca siguen siendo ley.

**Idea de Parco, no escrita antes en ningún doc:** artistas de todos lados
intervienen la portada y el splash de Patio, con su firma, por temporada (como
los doodles de Google); el espacio se vende o se da a artistas y galerías. Falta
definir: derechos, selección, temporadas, firma y si es venta (entonces se
marca como patrocinio).

**Es la opción B** (Parco, 28 nov): el lanzamiento sale con la identidad de
Patio; el arte de otros viene después.

Racha y Listas de Menús se quitaron (Parco, 28 nov).

## 6. Lo que se construyó (28 nov)

- **Menús** ([historial](../app/historial.tsx)): cajas con etiqueta, cuadrito de
  fecha, «Menú del día» sin nombre y «···» (seleccionar y lo que ven hoy).
  Racha y Listas se quitaron. Menús y Patios usan ya las piezas de toda la app
  (`components/group`): [HOMOLOGACION](HOMOLOGACION_2026-11-28.md) §6.
- **Patios** ([favoritos](../app/favoritos.tsx)): abiertos primero; A–Z con letras
  en «···» → Orden. Deslizar una fila: «Más» y «Dejar de seguir». Mantener
  presionado: añadir a lista, compartir, seleccionar varios y dejar de seguir.
  «De quienes sigues», igual que antes.
- **Recuadro de 44** en Patios, Mapa, Vistos y colecciones.
- **Logo opcional** en «Editar mi negocio», con recorte y vista previa. Permisos
  revisados: migración 20261128090000, en producción; solo se aceptan imágenes
  de la carpeta de alguien del equipo, y un visitante no puede subir (probado).
  Al eliminar la cuenta también se borra.
- **Cuatro muestras de portada** por tipo de lugar (chile guajillo, jamaica,
  cacao y flor de café). Parco aprobó el estilo (28 nov: «sí es ese estilo»). Hay que
  hacer muchas y se queda pendiente para cuando montemos la app; las muestras
  viven en `design-source/portadas-2026-11-28/` y no están en la app.
- **Visto bueno de Parco** (28 nov): «menús quedaron bien, patios ok, gestos ok,
  recuadro ok, logo ok opcional».

Al construir salieron cuatro cosas que no se habían hablado:
1. «Este mes» contaba 31 días, así que podía llevar un cuadrito de octubre.
   Ahora la etiqueta y el cuadrito usan la misma regla.
2. Al regresar a la app al día siguiente, el menú de ayer seguía como «Lo que
   ven hoy» y «Abiertos ahora» se quedaba con la hora vieja. Ya se actualizan.
3. Dejar de seguir desde Patios no se quitaba en el servidor (los avisos
   seguían). Corregido.
4. **Seguir desde el mapa** tampoco avisa al servidor hasta que se abre Avisos o
   se sigue otro lugar desde su ficha. No se tocó: espera el sí de Parco.
