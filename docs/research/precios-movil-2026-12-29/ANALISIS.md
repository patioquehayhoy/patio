# Las páginas de precios en el celular (393 de ancho)

Capturas del 29 dic 2026, desde México, con Chrome sin ventana emulando un iPhone (393×852, al doble). Cada JPEG es una pantalla. Lo textual sale de las capturas y del texto de cada página. **Lectura** marca lo que es interpretación nuestra: ninguna página publica sus datos de conversión. Complementa la ronda de escritorio (`../precios-referencias-2026-12-29/ANALISIS.md`) sin repetirla.

## Lo primero que hay que saber

1. **El total del año tiene que ser el número más grande.** Lo piden las dos tiendas. Apple: «the amount that will be billed must be the most prominent pricing element»; el equivalente por mes va «in a subordinate position and size» ([Apple](https://developer.apple.com/app-store/subscriptions/)). Google pone como falta «Annual subscriptions that most prominently display their pricing in terms of monthly cost» ([Google Play](https://support.google.com/googleplay/android-developer/answer/9900533)). Casi todas las páginas web de abajo hacen lo contrario: en la app no se puede copiar esa parte.
2. **Higgsfield en celular no es una sola página.** En visitas seguidas salieron tres acomodos distintos. **Lectura:** están probando cuál vende más; el dueño puede estar viendo cualquiera de los tres.
3. **Ojo con la prueba de 30 días y el anual elegido.** En la escalera actual la prueba está solo en Pro mensual. Con el anual de entrada, la prueba no se ve al llegar y aparece al mover el interruptor. Varios proveedores reportan que desde enero de 2026 Apple rechaza pantallas con un interruptor que **pone o quita la prueba gratis** ([RevenueCat](https://www.revenuecat.com/blog/growth/r-i-p-toggle-paywall-we-hardly-knew-ye/), [Adapty](https://adapty.io/blog/your-toggle-paywall-is-about-to-get-rejected/)). No encontramos que Apple lo haya dicho de un interruptor mensual/anual. **Lectura:** lo más seguro es dar los 30 días en los dos, o dejar escrito en la fila cuál la trae.

## Capturas

| Archivos | Página | Qué se ve |
|---|---|---|
| higgsfield-1 a 9 | higgsfield.ai/es/pricing, acomodo A | 1–4 anual, 5–7 mensual, 8 «Qué incluye» abierto, 9 comparación completa |
| higgsfield-10 a 13, 17 | Acomodo C | Un plan a la vez: 10 anual, 11 mensual, 12 Ultra, 13 lista completa, 17 selector de créditos en 9 mil |
| higgsfield-14 a 16 | Acomodo B | Mensual y anual revueltos, sin interruptor |
| openai-1 a 3 | chatgpt.com/es-ES/pricing/ | 3: barra fija para elegir en la comparación |
| claude-1 a 3 | claude.com/es/pricing | |
| amazon-1, 2 | amazon.com.mx/amazonprime | Filas para elegir |
| elevenlabs-1 a 4 | elevenlabs.io/es/pricing | 2: menú de facturación; 3: anual |
| runway-1 a 4 | runway.com/pricing (en inglés) | 4: mensual |
| krea-1 a 4 | krea.ai/pricing (en inglés) | 2: mensual; 3: Gratis; 4: cuestionario |
| uberone-1 | uber.com/mx/es/uber-one/ | |
| appleone-1, 2 · icloud-1 | apple.com/mx | |
| spotify-1, 2 | spotify.com/mx/premium/ | |
| youtube-1, 2 | youtube.com/premium (MX) | 1: filas mensual/anual |
| notion-1 · figma-1 · linear-1 | precios de cada una | |
| perplexity-1 | perplexity.ai/pro → «Comparar planes» | |
| grok-1 | grok.com/pricing | `cursor.com/es/pricing` mandó aquí |
| duolingo-1, 2 | duolingo.com/super | 2: línea de tiempo de la prueba |
| midjourney-1 | docs.midjourney.com (ayuda) | Solo tabla |
| meli-1 | mercadolibre.com.mx (Meli+) | |
| app-blinkist-1, app-duolingo-1, app-flo-1 | Pantallas dentro de apps | Imágenes publicadas por [RevenueCat](https://www.revenuecat.com/blog/growth/r-i-p-toggle-paywall-we-hardly-knew-ye/) (Flo: crédito a Axel Le Pennec). No son capturas nuestras |

**No salieron:**
- **Rappi Pro:** `rappi.com.mx/prime` respondió 404.
- **Canva:** no se intentó de nuevo; en la ronda anterior la frenó la protección contra robots.
- **Cursor:** la dirección manda a Grok, así que no hay página propia.
- **Pantallas de pago dentro de apps de iOS:** no se pueden capturar. Solo hay las tres imágenes de arriba. No usamos galerías que piden cuenta.

---

## Higgsfield, a fondo (lo que más le importa al dueño)

### Los tres acomodos

| | A: tres tarjetas compactas | B: seis tarjetas | C: un plan a la vez |
|---|---|---|---|
| Arriba | Banner con reloj e interruptor | Banner con reloj enorme, reseña de Trustpilot | Banner, carrusel de mini tarjetas con puntos, interruptor |
| Interruptor | Sí | No: cada plan sale como «Plus mensual» y «Plus anual» | Sí |
| Largo total | ~4.9 pantallas | ~7.3 pantallas | ~5.3 pantallas |
| Para ver los tres planes | menos de 2 pantallas | ~5 pantallas | 0: los tres asoman en el carrusel |
| Lista de funciones | Cerrada («Qué incluye») | Cortada («Mostrar más») | Abierta, la del plan elegido |

**Lectura:** A y C resuelven justo lo que el dueño sufre con el scroll. B es el que se pierde.

### Interruptor
- Píldora de dos partes, **Anual elegido**, con etiqueta rosa «−69 %» dentro de «Anual».
- Al pasar a Mensual **cambian los planes**: Lite (solo anual) se va y entra Starter (USD 15). Plus pasa de 25 a 39 y Ultra de 45 a 79. Las etiquetas pasan de «−50 % · Ahorra USD 288» a «20 % DE DESCUENTO».
- La comparación y el carrusel también cambian.

### Cómo enseña el costo

| Plan | Antes (tachado) | Ahora | Etiqueta en el botón | Créditos | Traducido a producto | Por crédito (cuenta nuestra) |
|---|---|---|---|---|---|---|
| Lite anual | USD 7 | USD 1/mes | 85 % DE DESCUENTO | 100 | 200 imágenes, 20 videos | 0.010 |
| Starter mensual | — | USD 15 | — | 200 | 400 imágenes, 40 videos | 0.075 |
| Plus anual | USD 49 | USD 25/mes | −50 % · Ahorra USD 288 | 1,000 | 2,000 imágenes, 29 o 200 videos según modelo | 0.025 |
| Ultra anual (3 mil) | USD 129 | USD 45/mes | −65 % · Ahorra USD 1,008 | 3,000 | 6,000 imágenes, 86 o 600 videos | 0.015 |
| Ultra anual (9 mil) | USD 387 | USD 119/mes | −69 % · Ahorra USD 3,072 | 9 mil | — | 0.013 |
| Plus mensual | USD 49 | USD 39 | 20 % DE DESCUENTO | 1,000 | igual | 0.039 |
| Ultra mensual | USD 129 | USD 79 | 40 % DE DESCUENTO | 3,000 | igual | 0.026 |

- El «HASTA 69 %» del banner sale **solo del escalón más caro** (Ultra de 9 mil créditos).
- **Nunca enseña el total del año** (USD 300 o 540). Solo «/mes, facturado anualmente» y el ahorro. En la app eso no se permite (ver arriba).
- En mensual dice «facturado mensualmente, se renueva por USD 49»: avisa a cuánto sube.
- La barra fija de abajo dice «Consigue Plus por USD 25/mes», sin decir que se cobra el año.
- Letra chica: «Los precios no incluyen IVA ni impuestos locales, que se calculan al pagar.»
- Ultra trae un selector «3 mil · 6 mil · 9 mil» dentro de la tarjeta.

### Cómo hace visual cada plan
- **Un color de fondo entero por plan:** Lite gris, Plus verde limón, Ultra rosa, con degradado y brillo alrededor.
- **Tamaños:** cada tarjeta mide unos 190 pt de alto. Nombre grande (~24 pt), precio más grande, el tachado del mismo tamaño y apagado, botón blanco de ancho completo con la etiqueta rosa **dentro**.
- **Imágenes:** no usa fotos ni capturas del producto en las tarjetas. Lo visual es color, banner y adornos de temporada (arbolito, casitas).
- Debajo de cada tarjeta, en gris: créditos, «2,000 imágenes, 200 videos Happy Wan», «Qué incluye» y en verde «Ilimitado de 7 días».
- Al abrir «Qué incluye»: créditos con un árbol de líneas que baja a lo que alcanza; palomas verdes, tache para lo que no; regalos para lo gratis.

### Qué es oferta y qué es diseño de siempre
**Lectura** (no vimos la página sin oferta):

| Oferta con fecha o reloj | Diseño de siempre |
|---|---|
| Banner «OFERTA DE AÑO NUEVO», adornos navideños | Color por plan |
| Reloj «04h 18m 28s» y la barra «La oferta termina en» | Interruptor con etiqueta de ahorro |
| «AHORRA EN PLANES PREMIUM HASTA EL 29 DIC» (acomodo B) | «Más popular» en Plus |
| Precios tachados del primer periodo | Créditos traducidos a imágenes y videos |
| «50 % de descuento en Higgsfield GPU · Hasta el 1 de ene», modelos ilimitados 7 días | «Qué incluye», comparación, barra fija con botón, preguntas frecuentes |

### Lo demás
- **Recomendado:** «✨ Más popular» junto a Plus; el carrusel C y la barra fija parten de Plus.
- **Para quién:** «Para creadores con proyectos de IA», «Para la creación diaria con IA», «Para proyectos ambiciosos con IA».
- **Comparación:** tabla de tres columnas con botón «Consigue» en cada encabezado; «Ver comparación completa» abre un panel desde abajo con «Totales por año».
- **Tipografía:** Inter y algo de Space Grotesk.

---

## Las demás

### OpenAI (ChatGPT)
- **Interruptor:** no hay mensual/anual para personas. Arriba, segmentado «Individual / Business & Enterprise».
- **Acomodo:** 4 tarjetas apiladas (Gratis 0, Go 110, Plus 399, Pro «Desde 1700 MXN»), ~4 pantallas. Primero Gratis. Más abajo, comparación de **una columna** con barra fija «Gratis · Go · Plus · Pro» y el botón («Obtener Plus»): se cambia de plan sin moverse (openai-3).
- **Recomendado:** sin sello.
- **Junto al botón:** nada de prueba. Letra chica bajo cada lista («Este plan puede incluir anuncios»).
- **Frases:** «Inteligencia para las tareas del día a día», «Acceso ampliado», «Haz más con inteligencia avanzada», «Maximiza tu productividad», «¿Ya tienes un plan?».
- **Tipografía:** una sola (OpenAI Sans).

### Claude
- **Interruptor:** no. Segmentado «Individual / Team y Enterprise / API». Pro enseña los dos precios en la tarjeta: «MX$288 · Por mes con descuento de suscripción anual (MX$3,449 facturado por adelantado). MX$349 si se factura mensualmente.»
- **Acomodo:** 4 tarjetas apiladas (Free, Pro, Max, Ultra), ~4 pantallas de 17. Primero Free.
- **Recomendado:** sin palabra.
- **Junto al botón:** «Prueba Claude» en las cuatro.
- **Frases:** «Para el trabajo diario», «Para trabajar todo el día», «Para tus tareas más largas», «Todo lo de Pro, más:».
- **Comparación:** tabla de 4 columnas con encabezado fijo; el nombre de la función ocupa su renglón y las palomas van abajo.
- **Tipografía:** mezcla serif en títulos y sans en lo demás.

### Amazon Prime
- **Interruptor:** **dos filas para elegir**, con círculo: «Plan Mensual MXN $129» (elegida) y «Prime Anual MXN $945». No dice el ahorro (cuenta nuestra: $603 al año).
- **Acomodo:** las dos opciones y el botón caben en una pantalla.
- **Junto al botón:** «Disfruta tu prueba gratis de 30 días. Después, Prime solo costará MXN $129 por mes. Cancela en cualquier momento.» Botón «EMPIEZA TU PRUEBA GRATIS». En cada fila: «por mes luego del periodo de prueba».
- **Después:** «Puede que te preguntes», con «Si no estoy satisfecho, ¿cómo puedo cancelar?».
- **Tipografía:** una (Arial).

### ElevenLabs
- **Interruptor:** menú desplegable «Facturación mensual / anual»; **mensual** de entrada. En anual: «~~6 $~~ 5 $/mes · Facturado anualmente, 60 $ al año · 2 meses gratis». Total, por mes y meses gratis juntos.
- **Acomodo:** carrusel horizontal; se ve un plan y medio.
- **Recomendado:** «Popular» en Creator; en la calculadora, «Plan recomendado: Creator» según los minutos que muevas en una barra.
- **Junto al botón:** «Después, 6 $ al mes»; «Primer mes al 50% de descuento», «Pausa o cancela en cualquier momento».
- **Banner:** tira delgada arriba de todo: «Primer mes por $1 · Termina el 12 de enero».
- **Comparación:** pestañas por producto y tabla.
- **Tipografía:** mezcla Waldenburg en títulos e Inter.

### Runway
- **Interruptor:** switch «Monthly ⬤ Yearly −20% off», **anual** de entrada. En anual: «Billed annually. Save $84/year.» y «~~$35~~ $28 /month». No enseña el total.
- **Acomodo:** 4 tarjetas apiladas (~4.5 pantallas); Free primero. El botón va **antes** de la lista.
- **Recomendado:** «Popular» (franja negra, Pro) y «Best value» (franja azul, Max).
- **Frases:** «Free forever.», «For creators leveling up their craft», «Best value for heavy solo usage».
- **Comparación:** tres columnas «Standard · Pro · Max», cuántos videos da cada uno, con su propio interruptor.
- **Tipografía:** una (ABC Normal).

### Krea
- **Interruptor:** píldora «Monthly 25% off / Yearly 70% off», **anual** de entrada. Cambian precio y etiqueta (Pro: ~~42~~ 21 anual, 35 mensual).
- **Acomodo:** **un plan a la vez** en carrusel, con **barra fija**: «Free · Basic · Pro · Max», una línea resumen («About 65 Seedance 2.5 videos a month · 20,000 units · $21/mo, billed yearly») y el botón «Get Pro». Todo se decide sin scroll. Abre en Pro. Es lo mejor que vimos para el problema del dueño.
- **Recomendado:** «🔥 Most popular».
- **Banner:** «70% OFF & UNLIMITED NANO BANANA 3 · 12 HOURS 21 MINS 49 SECS LEFT», arriba del interruptor.
- **Otros:** barra para elegir cuántas unidades; cuestionario «Find the best plan for you»; «Have an offer code? Enter it to see your discount before checkout.»
- **Tipografía:** una (Suisse Intl).

### Uber One
- Un plan, sin interruptor. «Suscríbete por sólo $70 MXN al mes.» y «Suscríbete ahora» en la primera pantalla; abajo beneficios y «por solo MXN 70 por mes después de la prueba gratuita». Tipografía: UberMove (una familia).

### Apple (One e iCloud+)
- **Interruptor:** no hay anual. «Apple One es un servicio de suscripción mensual, sin compromisos a largo plazo.»
- **Acomodo:** tarjetas apiladas. Apple One: 3, a media página (~pantallas 5 y 6 de 9); iCloud+: 5, en la segunda pantalla.
- **Recomendado:** ninguno.
- **Junto al botón:** «Pruébalo gratis*» fijo arriba.
- **Frases:** «¿Cuánto espacio necesitas?», «Ideal para aún más fotos y videos.», «Puedes cancelar tu suscripción en cualquier momento, hasta un día antes de la fecha de renovación.», «no perderás el contenido personalizado».
- **Tipografía:** una familia (SF Pro).

### Spotify
- **Interruptor:** no. Segundo botón «Pago único».
- **Acomodo:** tarjetas apiladas al final de una página de ~17 pantallas; la primera pantalla ya trae la oferta, el botón y «Ver todos los planes».
- **Junto al botón:** «Cancela en cualquier momento», «$0 por 3 meses. Después, cuesta $139 al mes. La oferta solo está disponible si aún no probaste Premium.», «La oferta termina el 31 de diciembre de 2026.»
- **Tipografía:** una familia con corte de títulos.

### YouTube Premium
- **Interruptor:** **filas para elegir dentro de la tarjeta**: «Mensual MXN 159.00/mes» (elegida) y «Anual · 12 meses por MXN 1,590.00 · 15% de descuento frente al plan mensual · No se renueva automáticamente».
- **Acomodo:** una tarjeta por tipo (Individual, Familiar, Estudiantes), apiladas. Las dos opciones y el botón caben en una pantalla.
- **Junto al botón:** «Prueba 1 mes por MXN 0», «Te enviaremos un recordatorio 7 día antes de que termine la prueba.», «Cancelación en cualquier momento».
- **Frase honesta:** «Premium Lite es ideal para ti si principalmente miras contenido de creadores. Es posible que los videos musicales… sigan mostrando anuncios».
- **Tipografía:** Roboto más la de marca en títulos.

### Notion, Figma, Linear
- **Notion:** segmentado «Pago mensual / Pago anual» (**anual**), «Ahorra hasta un 20 % con el plan anual»; apiladas; «Recomendado» en Business. Mezcla Inter propia y Die Grotesk.
- **Figma:** segmentado «Mensual / Anual» (**anual**) **dentro** de la tarjeta Profesional; apiladas; «¿Por qué elegir el plan Organización?». Una familia (más mono).
- **Linear:** switch chico «Billed yearly» (**encendido**) dentro de cada tarjeta de pago; apiladas. Tipografía: Inter.

### Perplexity, Grok, Midjourney
- **Perplexity:** «Comparar planes» abre un panel «Elige tu plan»; «USD 17 /mes o equivalente, con facturación anual»; «Popular»; etiqueta «TIEMPO LIMITADO» con créditos de regalo, sin fecha. Sans más serif.
- **Grok:** arriba, cinco pastillas **«Free $0 · Plus $8 · Premium $30 · Super $100 · Ultra $200»**: todos los precios en la primera pantalla. Sin anual. «Most popular».
- **Midjourney:** tabla de ayuda; «$96 ($8 / month)»: total primero, como piden las tiendas.

### Meli+
- Sin tarjetas ni comparación: una historia por beneficio y botón fijo «Suscribirme desde $ 69.90» (el plan Mega, $399). «Cuesta menos que un envío». **Lectura:** el ancla es un gasto conocido.

### Duolingo (web) y pantallas dentro de apps
- **Web:** Gratis / Súper / Súper familia apiladas, sin precio. «EMPEZAR 1 SEMANA GRATIS».
- **Línea de tiempo (duolingo-2):** «Hoy: Accede a todas las funcionalidades» → «Día 5: Te recordamos que pronto finalizará la prueba.» → «Día 7: Se hace un cargo a tu cuenta. Cancela al menos 24 horas antes.»
- **Blinkist en app (app-blinkist-1):** lo mismo, con **fecha**: «You'll be charged on February 19»; «79,99 € per year (6,67 €/month)», con el año en grande; «View all plans»; «How can I cancel?»; botón «Start my free trial now».
- **Duolingo en app (app-duolingo-1):** tabla de dos columnas Free / Super y botón.
- **Flo (app-flo-1):** antes un interruptor de prueba gratis; después, la prueba como una opción más de la lista.
- **Lo que dicen los proveedores (datos suyos, sin verificar):** [Adapty](https://adapty.io/blog/paywall-optimization-tests/) reporta 25–40 % más ingreso por persona con el anual elegido **y con la prueba**. [Superwall](https://superwall.com/blog/20-ios-paywalls-in-production) muestra ejemplos con todos los planes a la vista y la línea de tiempo.

---

## El anual elegido de entrada: cómo no perder confianza

| Página | Por mes junto al total | Regreso a mensual | Fecha del primer cobro |
|---|---|---|---|
| Higgsfield | No: solo por mes | Un toque | No |
| Krea | No: solo por mes | Un toque | No |
| Runway | No: solo por mes | Un toque | No |
| Notion, Figma, Linear | No en las tarjetas | Un toque | No |
| Claude (sin interruptor) | **Sí**, en la letra chica | No aplica: los dos precios escritos | No |
| ElevenLabs (mensual de entrada) | **Sí**: «5 $/mes» y «60 $ al año» | Dos toques | No |
| Blinkist (app) | **Sí**, año en grande | «View all plans» | **Sí** |

Ninguna página web de la muestra pone la fecha del primer cobro. La app sí puede.

Para Pro al año (**lectura**, con las reglas de arriba):
- Grande: **«$890 al año»**. Chico, junto: «sale en unos $74 al mes» ($890 ÷ 12 = $74.17) y «ahorras $178».
- «Mensual» a un toque, siempre a la vista.
- Sobre el botón: «Hoy no pagas. El 28 de enero se cobran $890.» (vale si el anual trae prueba; si no: «Hoy se cobran $890.»).
- El botón y cualquier barra fija repiten el total, nunca solo el precio por mes.
- Gratis y «3 promociones» no deben moverse con el interruptor.
- Contexto propio: con Jev, el anual elegido de entrada dio más presión y menos confianza (síntesis del 29 dic). Conviene medirlo con negocios reales.

## Ofertas de temporada y su banner

| Página | Dónde va | Qué dice | Reloj | Precio de antes |
|---|---|---|---|---|
| Higgsfield | Arriba de los planes; al bajar queda fija «La oferta termina en» | «OFERTA DE AÑO NUEVO · HASTA 69% DE DESCUENTO EN PLANES PREMIUM» (B añade «HASTA EL 29 DIC») | Sí | Tachado junto al nuevo |
| Krea | Arriba del interruptor | «70% OFF & UNLIMITED NANO BANANA 3» | Sí, con segundos | Tachado |
| ElevenLabs | Tira delgada arriba de todo, y etiqueta en la tarjeta | «Primer mes por $1 · Termina el 12 de enero» | No, fecha | Tachado y «Después, 6 $ al mes» |
| Spotify | Caja junto al primer botón y pestaña pegada a la tarjeta | «$0 por 3 meses · La oferta termina el 31 de diciembre de 2026» | No, fecha | Sin tachar: «Después, cuesta $139» |
| Perplexity | Etiqueta sobre la tarjeta | «TIEMPO LIMITADO» + créditos de regalo | No, sin fecha | — |

**Lectura para nuestra pantalla:** una caja sola arriba, con nombre de la temporada, **fecha escrita** y «Después, $X». El reloj y los tachados solo se usan con fecha real y con un precio de antes que de verdad se cobre (ya decidido).

### Qué permiten las tiendas

**App Store** ([Apple, suscripciones](https://developer.apple.com/app-store/subscriptions/))

| Tipo | Para quién | Notas |
|---|---|---|
| Oferta de introducción | Quien es nuevo | Gratis, pago por periodo o pago por adelantado. Una por grupo de suscripción por persona |
| Ofertas promocionales | Quien está o estuvo suscrito | Hasta 10 por suscripción; la app decide a quién |
| Códigos de oferta | Para captar, retener o recuperar | De un solo uso o propios (como «SPRINGPROMO»); quien ya está suscrito solo sube o se queda igual |
| Ofertas para quien vuelve (*win-back*) | Quien canceló | Apple las muestra a quien cumple |

**Google Play** ([ofertas](https://support.google.com/googleplay/android-developer/answer/12154973), [códigos](https://developer.android.com/google/play/billing/promo))

| Tipo | Notas |
|---|---|
| Oferta para clientes nuevos | Fases: prueba gratis y/o precio de introducción |
| Oferta de mejora | Quien ya tiene cierta suscripción |
| Oferta que decide la app | Sirve para quien vuelve o para temporada; Google no revisa a quién |
| Códigos promocionales | Solo dan **prueba gratis**, no descuento. Propios: solo quien nunca se ha suscrito |

**Lectura:**
- Una oferta de «Año Nuevo» a gente nueva cabe como oferta de introducción en las dos tiendas. Como hay una sola por persona, **reemplazaría** a los 30 días gratis, no se sumaría.
- Los descuentos para quien ya usó la prueba van como oferta promocional (Apple) u oferta que decide la app (Google).
- Las «3 promociones por $49» son compra de una vez: estas ofertas de suscripción no le aplican.
- El banner debe leer el precio y la fecha de la tienda, para no anunciar algo que la persona no puede recibir.

---

## Patrones que se repiten

Sobre 20 páginas (Apple One e iCloud+ cuentan por separado).

| Patrón | Cuántas | Cuáles |
|---|---|---|
| Planes apilados uno bajo otro | 15 | Higgsfield A y B, OpenAI, Claude, Runway, Apple One, iCloud+, Spotify, YouTube, Notion, Figma, Linear, Perplexity, Grok, Duolingo |
| Un plan a la vez o carrusel | 3 | Krea, ElevenLabs, Higgsfield C |
| Control para elegir mensual/anual | 9 | Higgsfield, Amazon, ElevenLabs, Runway, Krea, YouTube, Notion, Figma, Linear |
| …con el anual de entrada | 6 de 9 | Higgsfield, Runway, Krea, Notion, Figma, Linear |
| …con el mensual de entrada | 3 de 9 | Amazon, ElevenLabs, YouTube |
| Opciones como filas con círculo | 2 | Amazon, YouTube |
| Barra fija abajo con botón | 4 | Higgsfield, Krea, OpenAI, Meli+ |
| Etiqueta en el recomendado | 7 | Higgsfield, ElevenLabs, Runway, Krea, Notion, Perplexity, Grok |
| Frase de «para quién» | 7 | Higgsfield, Claude, OpenAI, Runway, Notion, iCloud+, Apple One |
| Precio de antes tachado | 4 | Higgsfield, Krea, ElevenLabs, Runway |
| Oferta con reloj | 2 | Higgsfield, Krea |
| Oferta con fecha escrita | 3 | Higgsfield, ElevenLabs, Spotify |
| Fecha del primer cobro | 0 en web | Solo Blinkist (app) |

- **Tipografía:** OpenAI, Amazon, Runway, Krea, Uber, Apple, Linear y Midjourney usan una sola familia; Spotify, una con corte de títulos. Claude, ElevenLabs, Perplexity, Notion y YouTube suman una segunda, sobre todo en títulos. **Lectura:** quedarse solo con Neue Montreal, como pidió el dueño, va con lo más común.

---

## Cinco ideas para que se vean todas sin perderse

Con las cuatro opciones de hoy: el interruptor junta «Pro» y «Pro al año», así que quedan **tres filas**. Las alturas son estimadas y hay que medirlas. Todo es **lectura**.

### 1. Tres filas y el interruptor, en una pantalla
*De Amazon y YouTube. La más cercana a lo que ya le gustó.*
- Orden: tira con su anuncio → interruptor «Mensual · Anual (ahorras $178)» → caja con tres filas → «antes de elegir» → botón.
- El interruptor solo cambia la fila de Pro.
- Cabe si la tira mide unos 140 pt, cada fila 68 y la caja «antes de elegir» tres renglones.

### 2. Filas arriba y resumen fijo abajo
*De Krea y ChatGPT.*
- Igual que la 1, con barra fija: una línea («Pro al año · $890 · hoy no pagas») y el botón, que cambian con la fila elegida.
- Resuelve letra grande y pantallas chicas: se puede leer con scroll sin perder lo elegido.

### 3. Tres mini tarjetas arriba y un detalle abajo
*De Higgsfield C.*
- Tres mosaicos en una fila (Gratis · 3 promos · Pro), cada uno con nombre y precio. Abajo, solo el elegido: **su anuncio como se vería con ese plan** (a quién le llega), tres renglones y el botón.
- La tira deja de ser adorno: es la diferencia entre planes.
- Riesgo: con «$890 al año» y letra grande, tres columnas quedan justas.

### 4. Tres tarjetas compactas con «Qué incluye» cerrado
*De Higgsfield A. La más visual.*
- Cada tarjeta: nombre, para quién, precio. Se ven las tres en menos de dos pantallas. Solo la de Pro lleva fondo de color y botón en acento (un solo naranja por pantalla, regla de la casa).
- El interruptor va arriba de las tarjetas; la oferta de temporada, encima de él.
- Cambia el gusto ya aprobado de «filas que se iluminan».

### 5. «Antes de elegir» que se vuelve línea de tiempo
*De Blinkist y Duolingo. Se suma a la 1 o la 2.*
- Con Gratis o 3 promos: las frases de siempre («Si mandas una promoción al mes, con Gratis te alcanza.»).
- Con Pro: **Hoy** ya puedes publicar tu promoción · **26 ene** te avisamos · **28 ene** se cobran $890 (o $89). Y «Si cancelas, tu menú y tus seguidores se quedan.»
- Es la mejor respuesta a la desconfianza del anual de entrada. Requiere que el aviso de verdad se mande.

**Recomendación (lectura):** 1 con la barra de la 2 y la línea de tiempo de la 5. La 3 vale un boceto aparte porque es la que mejor usa el anuncio del negocio.

**La oferta de temporada en cualquiera:** una caja delgada arriba de la tira, con fecha escrita; cuando no hay oferta, no deja hueco.
