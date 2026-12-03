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
