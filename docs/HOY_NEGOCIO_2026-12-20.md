# Hoy del negocio, rediseño (20 dic 2026)

Parco: la pantalla Hoy del negocio «queda horrible, la jerarquía». Pidió rehacerla desde cero
con la HIG de gráficas de Apple y lo que hacen las empresas de frontera, pensando en que el
negocio la ve todos los días y en empujar el lado difícil (que publique a diario).

**Estado (21 dic):** Hoy y el «+» construidos (`app/hoy.tsx`, `components/bottom-tab-bar.tsx`),
esperan QA de Parco. «Lo de hoy» para palomear se quitó el 21 dic: el menú de hoy parte del
último en el editor (ver el final). La pestaña «Platillos» y la carta fija salían del recetario y
esperan a Parco. Stills: `docs/design/hoy-negocio-2026-12-20/`
(generador `stills.mjs`: `node stills.mjs` desde esa carpeta crea los HTML; Chrome sin ventana
los pasa a PNG).

## Fuentes leídas
- Apple: WWDC22 *Design app experiences with charts* (110342, el video que dio Parco) y
  *Design an effective chart* (110340), transcripciones completas; HIG *Charts* y *Charting
  data*; WWDC21 10122, WWDC23 10037, *Hello Swift Charts*, *Raise the bar*, WWDC24 10155,
  WWDC25 313 (por encima). Su ejemplo es el food truck: ventas recientes, lo más popular y
  el mejor día, lo mismo que vistas, lo que más gustó y cuándo hay más interés.
- Lo que más pesa: «only the most important information should become a chart»; la
  descripción resume («Total sales: 1,234 pancakes»); sin abreviaturas; no solo color;
  gráficas chicas sin ejes que llevan a la grande; formas conocidas (barras, líneas).
- Frontera: Airbnb Hoy (pendientes y alertas arriba), Uber Eats Manager (resumen del día y
  pendientes), Shopify (métricas elegibles; se quejan cuando no abre en «hoy»), Instagram
  (número principal), Apple Salud/Clima/Tiempo en pantalla (frase o número que resume y
  destacados con mini gráfica).

## Recorrido de opciones
1. A/B/C reacomodando lo de hoy: **descartadas** (Parco: «lo hiciste pensando en lo que ya
   tenemos»). `0-como-esta.png` es la pantalla actual.
2. Tres conceptos desde cero: 1 «El día en una frase», 2 «Tu menú como lo ve la gente»,
   3 «Tablero y pendientes». **Parco eligió el 1** (`1-…png`, `2-…png`, `3-…png`).
3. Segunda vuelta (`4-…png`): menú arriba y visual con fotos; «Editar Hoy» para prender,
   apagar y ordenar tarjetas (mantener presionado, sin manijas). Sin carrusel lateral
   (Salud apila; casi nadie desliza; la ficha ya no acepta carruseles nuevos).
4. Jev, 24 negocios (`research/jev_hoy_negocio_2026-12-20.py`, `jev-hoy-negocio-2026-12-20.json`):
   - Número grande en vez de frase: 82 % lo entiende más rápido (frase 15 %); para verlo
     diario 61 % (frase 5 %); la frase grande estorba 2.5/4. Parco ya lo sentía.
   - Lo que hace volver: pendientes 33 %, quién siguió y qué escribió 30 %, cuántos 24 %;
     comparación 4 %, hora 3 %.
   - Sin publicar: «lo de la última vez con fotos + usarlo» 49 % ≈ botón naranja 47 %; los
     días sin nada nuevo molesta menos (82 %). Recuadro vacío 2 %.
   - Si casi no cambia lo que vende: marcar lo que se acabó / hoy no abro 60 %, fotos 29 %.
5. Tercera vuelta (`5-…png`, `6-…png`): número grande; el menú en fotos según el negocio
   (publicado: «Se acabó algo»; sin publicar: lo de la última vez + usarlo + «Hoy no abro»;
   carta fija: «Tu carta» + «Se acabó algo» + «Hoy no abro»); «Para hoy» (pendientes);
   «Lo de hoy» (personas y me gusta; la reseña contestada baja aquí); vistas por hora al
   final. Personas por su **usuario** (como la lista, 17 dic), nombre solo si no tiene.

## Correcciones del cotejo con toda la app (Parco: «sí», 20 dic) — falta aplicarlas al still
- «Usar de nuevo» → **«Partir del último»**, el mismo camino que Crear y el aviso de publicar
  (`latestMenuSeed`). Nunca publica solo.
- «Hoy no abro» → el camino que ya existe (`/avisar?auto=1`, `lib/closed-days.ts`); enviado,
  Hoy dice «Hoy cierras» y no pide publicar.
- «Se acabó algo» → abre el menú de hoy en Seleccionar.
- El número son **personas** que abrieron la ficha (`patio_views`, una por teléfono al día),
  no vistas del menú: «86 personas · abrieron tu ficha hoy», igual que el aviso de la mañana.
- «Deja listo lo de mañana»: la hora sale de `nextPublishSlot` (no siempre 9:00); no sale si
  mañana cierra o ya hay algo programado.
- Negocio nuevo (0, sin cuatro semanas de datos): sin comparación y el pendiente es
  «Comparte tu menú» (la imagen que ya existe).
- Muchas reseñas: una → ella; dos o más → «Contesta N reseñas» (abre Actividad).
- Equipo: lo que hace uno se quita de los pendientes de todos. Sucursales: un solo Hoy.
- Hoy = lo de hoy y lo que falta; Actividad = historial; cada renglón abre su lugar.
- Vistas por hora: se pueden sacar de `patio_views.created_at` (migración nueva).

## Gráfica y carta: decididas (Parco, 20 dic: «lo que nos dé más adopción en el arranque»
## y «sí, o pregúntale a Jev»)
Jev, segundo estudio (`docs/research/jev_hoy_pro_y_carta_2026-12-20.py` y su JSON; 24
negocios con peso 51 y 36 comensales):
1. **Gráfica: toda gratis en el arranque.** Abrirían y publicarían más: todo gratis 56 %,
   solo hoy gratis 36 %, todo Pro 7 %. Un candado de Pro en Hoy desanima 2.1 de 4. Igual
   en todos los giros (52 a 58 %). Para cobrar después, lo que más convierte es «solo hoy
   gratis» (52 % pagaría; todo gratis 9 %) y es lo más justo (51 %). Por eso: gratis la
   gráfica de hoy, la comparación con un día normal y «Cuándo hay más interés» mientras
   dure el arranque; cuando Patio tenga negocios suficientes, la comparación y la mejor hora
   vuelven a Pro. Cuándo cambia lo decide Parco; no se construye candado en Hoy por ahora.
2. **«Se acabó» también en la carta: sí.** Negocios 81 % (aviso 18 %, nada 1 %), parejo
   por giro (fonda 82, taquería 82, cocina económica 85, restaurante 74). Les preocupa que
   se quede marcado (2.7 de 4): **vuelve solo al día siguiente**. Comensales confían más
   así (53 % contra 43 % del aviso). Deroga «la carta no se acaba» (`components/CLAUDE.md`,
   Seleccionar y deslizar) al construirlo.

## Cuarta vuelta y Crear/Menús (20 dic, esperan el sí de Parco)
- `7-cotejo-con-la-app.png` (**aprobado por Parco, 20 dic**, con avisos y promoción): Hoy con todas las correcciones, en siete casos (fonda publicada,
  sin publicar con 3 reseñas, carta fija, hoy cierra, negocio nuevo, límite, oscuro). La
  gráfica y «Cuándo hay más interés» van en un solo grupo «A qué hora te abren», gratis.
- `8-crear-y-menus-por-segmento.png`, revisión con los segmentos de `USER_TYPES.md`:
  1. **Crear, la comida del día:** «Partir del último» pasa arriba y grande, con fotos (es
     lo que más usa quien publica diario; Jev 49 %). Foto y a mano debajo; «Elegir de Fotos»
     y «Para mañana» (`nextPublishSlot`) en filas.
  2. **Crear, la carta fija:** arriba «Editar tu carta»; «Foto de la carta» y «Especial de
     hoy» (lo que no está en la carta). Sin «Menú de hoy», que no es su trabajo.
  3. **Avisos:** el renglón ya no dice «se acabó» (eso se marca en el platillo, Jev 81 %);
     dice «cambio de horario».
  4. **Menús:** la carta deja de vivir escondida al final de cada menú y tiene su grupo
     «Tu carta». En la carta fija va primero y los especiales abajo.
  El segmento se deduce (menús en los últimos 14 días frente a solo carta); nunca se
  pregunta.

## Crear y Menús desde cero: el recetario (20 dic; Parco: «confío en ti»)
Parco pidió el mismo criterio que con Hoy (desde cero, frontera, Jev) en vez de la vuelta de
la imagen 8. Tres conceptos completos a Jev (`docs/research/jev_crear_y_menus_2026-12-20.py`,
24 negocios):
- **lista** (la imagen 8), **recetario** (Square, Uber Eats) y **modos** (el «+» de Instagram).
- Más rápido a diario: recetario 54 %, modos 36 %, lista 11 %. Lo entiende sin ayuda:
  recetario 54 %, lista 33 %, modos 13 %. Para la carta fija: recetario 84 %. Ver todos sus
  platillos juntos sirve 3.0 de 4; los modos confunden 2.6 de 4. Igual en todos los giros
  (la cafetería es la única que reparte entre recetario y modos).
- Frontera: Square arma los menús con artículos de su biblioteca y «Agotado» vuelve solo al
  cerrar el día ([Square 6424](https://squareup.com/help/us/en/article/6424-create-menus-with-square-for-restaurants),
  [Square 6425](https://squareup.com/help/us/en/article/6425-managing-items-with-square-for-restaurants));
  Uber Eats marca «agotado» hasta el día siguiente
  ([Uber Eats Orders](https://merchants.ubereats.com/ie/en/resources/learning-center/uber-eats-orders-app)).

**Decisión (`9-recetario-crear-y-platillos.png`):**
1. El «+» abre el menú anclado de siempre (`action-sheet.tsx`): Lo de hoy · Foto del menú ·
   Aviso · Promoción. Se va la pantalla Crear.
2. **Lo de hoy:** tus platillos por sección con lo de la última vez ya palomeado; quitas lo
   que no hay, palomeas lo que vuelve, «Algo nuevo» (foto o a mano) y «Publicar». Nunca se
   publica sin pasar por aquí (regla del 21 nov).
3. **La pestaña Menús pasa a «Platillos»:** lo que ven hoy, tu carta y todos los que has hecho
   («los que más haces»), con buscador. Sale de la identidad del platillo (`dishKey`) y de los
   menús de 60 días: el negocio no captura nada nuevo.
4. **Carta fija:** la pestaña es su carta; deslizar marca «Se acabó» y vuelve solo mañana;
   el especial de hoy va aparte y se va solo.
5. El editor se queda para escribir y acomodar (lo abre «Algo nuevo» o tocar un platillo).

> **21 dic:** el punto 2 se quitó (Parco: «no creo que funcione lo de palomear»; Jev abajo). El
> menú de hoy vuelve a partir del último en el editor, y Crear y «Partir del último» se quedan.
> Los puntos 3 y 4 salían de la lista de platillos: esperan a Parco.
Reabre: Menús como colección por fecha (6 dic; los menús por fecha quedan como historial
dentro de Platillos), la pantalla Crear (24 nov) y «Partir del último» (lo absorbe el
palomeado). Guardados↔Menús comparten piezas: Platillos sigue usando `Group`, `Row` y `Tile`.

## Construido (20 dic, Parco: «dale con el + y Hoy»)
- Auditoría antes de construir: con un menú de 9 platillos donde cambian 3, antes eran «+» →
  Crear → Partir del último → borrar 3 renglones y escribir 3 → Publicar; ahora «+» → Lo de hoy →
  6 toques → Publicar, y solo se escribe lo que nunca se había hecho. Mismo menú publicado
  (`publishMenuNow`), así que la ficha, el póster y los avisos no cambian.
- Hoy (still 7), el «+» con menú anclado y «Lo de hoy» (still 9 y 10). Migración 20261220120000
  aplicada. Pruebas: `scripts/tests/dish-library.test.cjs` (desde el 21 dic, `hoy-negocio.test.cjs`).
- Falta: la pestaña «Platillos» (still 9, teléfonos 3 y 4), «Se acabó» en la carta (vuelve solo
  mañana) y la variante de carta fija en Hoy («Tu carta»). Crear sigue como la primera vez.

## Siguiente (Parco, 20 dic: «me sigues»)
1. ✅ Hecho en `USER_TYPES.md`. Lista de **segmentos por trabajo** del negocio (Jobs to be Done, como `USER_TYPES.md`):
   ejes cada cuánto cambia lo que vende (diario / a veces / fijo), dónde vende (local,
   domicilio, tianguis o mercado, carrito), quién opera (solo, equipo, sucursales), plan
   (Gratis, Pro, Fundador) y etapa (nuevo, creciendo, establecido). Va como sección de
   `USER_TYPES.md`, con fuentes del CDF.
2. Revisar **Crear («+») y Menús** con los mismos criterios (arquitectura de información,
   HIG de gráficas, lado difícil, segmentos): qué choca, qué se repite, qué falta.
3. Stills de Hoy (con las correcciones), Crear y Menús por segmento; Jev solo donde haya duda.
4. Construir lo aprobado: Hoy, Editar Hoy, migraciones (vistas por hora, usuarios en
   `business_today`), pruebas, claro, oscuro y letra grande.

## 21 dic · ¿sirve palomear? (Jev, solo negocios, con el costo de cada manera)

Parco, al ver «Lo de hoy»: solo palomeas y no corriges un platillo. Jev
(`research/jev_palomear_2026-12-21.py`), cuatro maneras con lo que cuesta cada una:

| | palomear | editar el último | foto del pizarrón | mensaje o voz |
|---|---|---|---|---|
| más rápido | 35 % | 11 % | 18 % | 37 % |
| lo seguiría usando al mes | 26 % | 16 % | 25 % | 34 % |
| se equivoca menos | 55 % | 20 % | 19 % | 6 % |
| cambiar un precio y un guisado | 3 % | 77 % | 2 % | 19 % |

Fondas: repiten igual de una semana a otra 1.6 de 4 y cambian 3.0 de 4. La lectura del 20 dic
(recetario 54 %) no decía que corregir te saca de la lista; con el costo, palomear deja de ganar.
Lectura: palomear sirve para no publicar algo viejo y falla en cuanto algo cambia, que en una
fonda es casi diario.

**Hecho el mismo día** (Parco: «pero sale palomear»; «panorámicos y que tengan coherencia»): una
sola puerta al menú de hoy, `openLatestMenu`, la misma de Crear y del aviso de publicar: el
editor con tu último menú (el de hoy, si ya publicaste, se cambia en su lugar). El «+» dice
«Menú de hoy · Parte del último»; Hoy, «Partir del último»; «Deja listo lo de mañana» abre una
copia del de hoy con su día: arriba «Sale solo mañana…» y un solo botón, «Programar», para que
nunca se publique encima del de hoy. Se borraron `app/menu-hoy.tsx` y `lib/dish-library.ts` (en git,
ddee9a2). El negocio de ejemplo trae una semana de fonda con precios y fotos. Pruebas:
`scripts/tests/hoy-negocio.test.cjs`.
