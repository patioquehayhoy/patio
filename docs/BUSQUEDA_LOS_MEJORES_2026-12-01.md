# «Los mejores elotes de la Pensil»: búsqueda con reseñas (1 dic 2026)

Parco: que la búsqueda con IA entienda «mejores elotes de la colonia Pensil» y conteste
con lugares, reseñas y fotos, como lo hacen las apps grandes. Estaba anotado; no está
construido. Hoy la IA (`search-intent`) solo entiende el platillo y «abierto ahora».

## Cómo lo hacen otros

- **Airbnb** ([blog](https://airbnb.tech/ai-ml/embedding-based-retrieval-for-airbnb-search/),
  [artículo 2026](https://arxiv.org/abs/2601.06873)): primero **recupera** candidatos con
  vectores (dos torres, índice IVF; HNSW se volvía pesado con precios que cambian a cada
  rato) y después un modelo más pesado los **ordena**. Ganancia en reservas comparable a
  sus mejores mejoras de ranking.
- **Yelp, Platillos populares**
  ([blog](https://engineeringblog.yelp.com/2019/10/discovering-popular-dishes-with-deep-learning.html)):
  saca de las reseñas cada mención de un platillo, arma un «menú inferido» y ordena por
  menciones, fotos y reseñas. Popular no es «mejor»: no mide sentimiento.
- **Google Maps con Gemini** (dic 2025): mapa y una tarjeta por lugar con fotos,
  calificación y lo que dicen las reseñas; la respuesta sale de las reseñas. Google no
  publica cómo ordena; una prueba encontró que para un platillo las fotos aún eran del
  local, no del plato.
- **Supabase** ([búsqueda híbrida](https://supabase.com/docs/guides/ai/hybrid-search)):
  palabras (`tsvector`) + vectores (pgvector) unidos con RRF, en una sola función SQL.

## Lo que necesita Patio (en orden)

1. **Entender** (Claude, `search-intent`): platillo y sus otros nombres («elotes»,
   «esquites»), **zona** («Pensil», «cerca del metro Xola»), **orden** («los mejores»,
   «barato»), «abierto ahora».
2. **Encontrar**: menú de hoy y carta (ya), **reseñas que mencionan el platillo** y
   **fotos de clientes con ese platillo** (`review_photos.platillo`), dentro de la zona.
3. **Ordenar «los mejores»**: calificación con prior (promedio bayesiano: un 5.0 con una
   reseña no gana a un 4.7 con 30), por cuántas reseñas y fotos hablan de ese platillo, y
   cercanía como desempate. Sin sentimiento al principio (como Yelp), con las estrellas.
4. **Explicar** cada resultado: «Elote asado $35 · 4.8 · 6 reseñas hablan de sus elotes» y
   la foto de un cliente si existe. Tocar abre la ficha en el platillo (ya está).
5. **Vectores (después)**: para preguntas sin palabra exacta («algo calientito para la
   lluvia»). Necesitan un proveedor de vectores en español (el de Supabase, `gte-small`,
   es de inglés) y volumen de reseñas.

## Recomendación

Construir 1–4 ahora, sin vectores: con pocas reseñas, buscar por palabras y que Claude
amplíe los sinónimos encuentra lo mismo que los vectores, sin nuevo proveedor ni costo.
Los vectores entran cuando haya cientos de reseñas: es la misma función, se agrega el
lado semántico y se une con RRF.

**El lado difícil** sigue siendo el negocio: «los mejores» sin reseñas sale vacío o con un
solo lugar. Mientras haya pocas, el orden cae en lo que sí hay (menú de hoy, cercanía) y
la explicación no inventa («Nuevo en Patio» en lugar de estrellas).

## Qué toca

- `supabase/functions/search-intent`: campos `zona`, `orden`.
- Migración: función `search_places(terms, zona, lat, lng)` que devuelve por lugar sus
  coincidencias en menú, reseñas y fotos, y el puntaje; índice de texto en español sobre
  `reviews.note`.
- `lib/menu.ts` / controlador del Mapa: usar la función en modo IA; fila de resultado con
  la explicación (`PatioCardInfo`, renglón del lugar).
- Pruebas: casos corto, típico, largo y límite (`CONTENT_STRESS_CASES`).
