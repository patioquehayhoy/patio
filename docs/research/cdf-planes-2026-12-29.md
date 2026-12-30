# Auditoría CDF de los planes («la mezcla»)

> 29 dic 2026. El CDF sirve de comparación de métodos públicos; no decide.
> Audita la propuesta y `docs/design/planes-mezcla-2026-12-29.png`.
> **Lado difícil: el negocio que publica su menú cada día.**

## 1. En corto

- **Veredicto:** la base se queda. Todavía no es la mejor versión de hoy.
- **Aclarar qué se paga:** «cuántos te vieron» sale gratis y también en Pro. El mapa y la búsqueda ya muestran gratis a quien no te sigue.
- **Quitar la tarjeta de sellos** de la pantalla hasta que exista. Hoy no está construida.
- **Una sola regla para abrir Pro:** por colonia o a 1 km de cada negocio. Hoy dice las dos.
- **Anual:** abrir sin preferirlo hasta probarlo en la calle, y meter «ahorras $178» dentro del precio anual.
- **Fundador:** decir quién puede serlo y hasta cuándo. Cambia lo decidido el 25 de octubre.

## 2. Por elemento

| Elemento | Veredicto | Referente y práctica | Fuente | Por qué aplica a Patio |
|---|---|---|---|---|
| Lo gratis | Se queda | Altman: hacer algo que la gente ame y que crezca | [Playbook][a] | Publicar diario es la conducta que sostiene la red. |
| Comensal y creadores sin pagar | Se queda | Altman: reclutar usuarios uno por uno | [Playbook][a] | Cada comensal suma a la meta de la zona piloto. Cobrarle la frena. |
| Abrir Pro con 300 cerca | Se cambia | Musk: cuestionar cada requisito | [Starbase][m] | 300 y 1 km son supuestos. Hay que ponerles dueño y fecha de revisión. |
| Fundador y su barrita | Se cambia | Altman: mantener simple el producto | [Playbook][a] | Una regla con cupo y fecha se entiende y se cumple. |
| Invitar al de al lado | Se queda | Bezos: un beneficio que alimenta el volante | [Carta 2015][b] | Cada negocio nuevo da más razones para abrir la app. |
| Mensual y anual | Se queda | Stripe (empresa de Collison): precio a la vista | [Precios][s] | Dos cobros claros, con el total completo. Apoyo débil: es una página, sin cita de Collison. |
| Anual elegido de entrada | Se cambia | Sin método del roster | Datos propios | `precios-sintesis-2026-12-29.md`: sin elegir dio más confianza (2.08 contra 1.88) y menos ganas (1.50 contra 1.70). |
| Prueba de 30 días y cobro abajo | Se queda | Stripe: decir que no hay cargos ocultos | [Precios][s] | Fecha, monto y cómo cancelar se leen junto al botón. |
| Promesa | Se cambia poco | Jobs: empezar por la experiencia del cliente | [WWDC 1997][j] | Habla de lo que quiere el dueño. Falta que sea exacta. |
| Dos planes | Se queda | Jobs: enfocarse es decir que no | [WWDC 1997][j] | Gratis y Pro se comparan de un vistazo. Fuera el paquete de 3 días. |
| Qué hace Pro | Se cambia | Musk: intentar quitar la parte | [Starbase][m] | Sellos es un segundo producto, con canje y abusos por resolver. |
| «Ahorras $178» | Se cambia de lugar | Stripe: precio claro | [Precios][s] | La cuenta es correcta: $89 × 12 − $890. Va junto a $890. |

Frases de las fuentes:

- Altman: «Your goal as a startup is to make something users love.»
- Altman: «you should always keep your product and company as simple as possible.»
- Bezos: «We want Prime to be such a good value, you’d be irresponsible not to be a member.»
- Jobs: «Focusing is about saying no.»
- Musk: «Try very hard to delete the part or process.»

## 3. Lo que el CDF cambiaría

En orden de importancia.

1. **Pro hace una cosa: que te conozcan.** (Jobs, [enfoque][j].)
   - Gratis: mapa, búsqueda, listas, aviso a seguidores y cuánta gente te vio.
   - Pro: mandar tu menú o promoción a quien está cerca y aún no te sigue.
   - Pro también dice cuántos llegaron por ese envío y de dónde.
   - El lugar en el mapa y en la búsqueda no se vende. Ya estaba decidido.
2. **Decir solo lo que se puede contar.** (Musk, [cuestionar requisitos][m].)
   - La tarjeta dice «comen cerca». Patio solo conoce a quien usa la app.
   - Cambiar el dato a «personas usan Patio cerca».
   - Definir «usan»: por ejemplo, activas en los últimos 30 días.
   - Una vez abierto, Pro no se vuelve a cerrar.
3. **Cerrar Fundador.** (Altman, [simplicidad][a].)
   - Cupo o fecha de corte por colonia. Sin eso, cualquiera tiene 12 meses gratis para siempre.
   - Escribir «3 días por semana, 4 semanas». En invitar, «publica en 3 días distintos».
   - Antes: 6 meses, por invitación y con cupo de 100 como idea. La app aún dice 6 meses.
4. **Sacar sellos.** (Musk, [quitar partes][m].) Vuelve cuando negocios Fundadores lo pidan y esté construido.
5. **Probar el valor antes de cobrar.** (Bezos, [volante de Prime][b].)
   - En la prueba, enseñar cuánta gente nueva llegó.
   - Con 300 personas cerca pueden ser pocas. Medirlo con Fundadores antes de fijar 300 y $89.
6. **Gratis con contenido en pantalla.** (Stripe, [precio a la vista][s].) Hoy el recuadro dice «$0 siempre» y no dice qué incluye.

Pendientes que la propuesta no contesta:

- `lib/plans.ts` tiene Pro a $99 con lecturas con foto y 8 promociones.
- Falta decir qué pasa con esos cupos y con su costo.
- Jev probó una versión con «programar la semana», sin «de dónde llegaron» como parte aparte.

**Veredicto final:** hoy no es la mejor versión. Con los cambios 1 a 4 sí es la mejor que se puede defender hoy.
El precio, el 300 y el anual siguen como hipótesis hasta tener negocios reales.

**Fundamento aparte, fuera del roster:** Andrew Chen, *The Cold Start Problem*, apoya cuidar el lado difícil y crecer por zonas. No abrí el libro en esta auditoría y no lo cito.

## 4. Lo que no se adopta y por qué

| Idea | Por qué no |
|---|---|
| «Irresponsable no ser miembro» (Bezos) como meta desde el día uno | Prime juntó muchos beneficios con años de escala. Meterlos ahora va contra el enfoque. |
| Cobrar desde el primer día para validar | Ya se descartó. El dueño quiere que la red crezca. |
| Precio por uso, estilo Stripe | Una cocina necesita saber cuánto paga al mes. |
| Quitar el anual | Las dos tiendas lo manejan y la pantalla ya lo resuelve con un toque. |
| Fundar el 300 en algún referente | Ninguna fuente abierta da ese número. |

## 5. Fuentes verificadas

Abiertas y leídas el 29 dic 2026. La lectura fue con una herramienta que extrae texto de la página.

- Sam Altman, *Startup Playbook*: <https://playbook.samaltman.com/>
- Jeff Bezos, carta 2015 (registrada en 2016): <https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm>
- Steve Jobs, charla de cierre WWDC 1997 (transcripción de un sitio de terceros): <https://allaboutstevejobs.com/videos/misc/wwdc_1997_closing_chat>
- Elon Musk, recorrido de Starbase 2021: <https://everydayastronaut.com/starbase-tour-and-interview-with-elon-musk/>
- Stripe, precios: <https://stripe.com/pricing>

No verificada y sin usar: testimonio de Patrick Collison en
<https://openparliament.ca/committees/industry/44-1/152/patrick-collison-102/only> (la página respondió 403).

[a]: https://playbook.samaltman.com/
[b]: https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm
[j]: https://allaboutstevejobs.com/videos/misc/wwdc_1997_closing_chat
[m]: https://everydayastronaut.com/starbase-tour-and-interview-with-elon-musk/
[s]: https://stripe.com/pricing
