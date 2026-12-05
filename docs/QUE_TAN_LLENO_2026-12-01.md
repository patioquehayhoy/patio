# «Qué tan lleno»: de dónde salen las visitas (1 dic 2026)

Parco: la tarjeta y el mapita se quedan, sí o sí, con visitas reales. «Tus visitas»
(geocercas con ubicación «Siempre») se quitó el mismo día.

## Cómo lo hacen otros (resumen; fuentes en el reporte de investigación)
- Google: historial de ubicación agregado y anónimo, escala relativa (la hora más llena =
  100 %), privacidad diferencial, se calla sin datos suficientes. El negocio no lo edita.
- Foursquare: histograma de check-ins por hora; Swarm detecta visitas en segundo plano.
- Yelp / OpenTable: señal del negocio (lista de espera, reservaciones), no ubicación.
- Nadie da edades ni conteos con pocas personas (un negocio chico reconoce a sus clientes).
- Play rechaza ubicación en segundo plano si solo sirve para contar; Apple la vuelve
  provisional. El beneficio debe ser para la persona.

## Propuesta
1. Visitas en primer plano: abrir Patio o la ficha a menos de 100 m de un lugar abierto,
   en su horario, cuenta como presencia (mismo identificador diario, sin coordenadas). Usa
   el permiso «Al usarla» que el mapa ya pide.
2. Pregunta ligera estando cerca: «¿Hay lugar ahorita?» (Hay lugar / Algo lleno / Lleno).
3. Señal del fondero junto a publicar: «Hay mesa / Está lleno», para «Ahora».
4. Umbrales: unas 30 visitas en 8 semanas para la gráfica, 3 o más por hora, 4–5 personas
   para «Ahora»; escala relativa; borrar visitas crudas a las 8 semanas.
5. Al negocio: horas y días más llenos y la tendencia. Nunca edades.
6. Aviso de privacidad: «contar visitas para mostrar qué tan lleno está» (LFPDPPP 2025).

## Construido (2 dic 2026, migración 20261202090000, en producción)

- **Visitas cercanas** (`record_nearby`): abrir el mapa o la ficha a menos de 100 m de un
  lugar abierto cuenta una visita (una por lugar y día; nunca tu negocio ni donde estás 5
  de 7 días). Entran a la gráfica con las de antes (`place_visits.source = 'nearby'`).
- **«¿Hay lugar ahorita?»** (`report_crowd`): en la ficha, estando a menos de 100 m y
  abierto: Hay lugar · Algo lleno · Lleno. La respuesta se queda marcada y se puede cambiar.
- **El negocio** (`set_crowd_status`, solo su equipo): en Hoy, «Ahora en tu lugar» con
  «Hay mesa» / «Está lleno»; vale dos horas; tocarlo otra vez lo quita.
- **«Ahora»** (`place_crowd_now`): lo del negocio si es reciente; si no, lo que dicen 2 o
  más personas en 45 minutos. Nunca quién ni cuántos hay dentro.
- **Umbrales**: 30 visitas en 8 semanas para la gráfica; horas con menos de 3 no se ven;
  4 personas para el «Ahora» de las geocercas (que ya no llegan).
- Probado con PGlite (permisos, una por día, constraint de minutos). Cliente: `lib/busyness.ts`.

## 4 dic 2026: 100 % automático y qué se ve sin datos

Parco: «debe ser 100 % automático, no hay interacción»; se cuentan visitas de una parte de
los celulares (como Google con quienes tienen activado el historial de ubicaciones). Esto
reabre el 2 dic (CIERRE_MVP §2: «¿Hay lugar ahorita?» al lanzar).

**Jev** (`research/jev_lleno_sin_datos_2026-12-04.py`, 36 comensales y 24 negocios):

| Sin datos se ve… | Decide más rápido | Le crees a la app | Crees algo falso | Parece roto | Negocio prefiere |
|---|---|---|---|---|---|
| Nada (no aparece) | 22 % | 21 % | 7 % | 25 % | 35 % |
| «Todavía no sabemos qué tan lleno se pone» | 26 % | **65 %** | **1 %** | 14 % | **41 %** |
| «Las fondas de por aquí suelen llenarse de 2 a 4 pm» | 47 % | 6 % | 59 % | 13 % | 17 % |
| Barras vacías y «Pocas visitas todavía» | 6 % | 8 % | 33 % | 48 % | 8 % |

Fondas y cocinas económicas (el lado difícil): honesto 41 % y 37 %, nada 33 % y 37 %.
Lo de la zona y las barras vacías se descartan (engañan o parecen rotas).

**CDF y referencias:**
- Google Maps oculta «Horarios concurridos» si no hay visitas suficientes
  (support.google.com/business/answer/6263531): nada.
- Musk, el algoritmo de cinco pasos, «borra la parte» antes de optimizarla (recorrido por
  Starbase con Everyday Astronaut, 2021): nada.
- Karpathy, el «data engine» de Tesla (Autonomy Day, 2019): los datos salen solos de una
  parte de la flota, sin pedirle nada al conductor; apoya el 100 % automático.

Costo que Jev no ve: al lanzar casi ningún lugar tiene datos, así que el renglón honesto
saldría en casi todas las fichas. **Parco (4 dic): nada.** Se quitó «¿Hay lugar ahorita?» de
la ficha y volvió «Tus visitas» (ubicación «Siempre»), ofrecida al publicar la primera reseña.
