# «Los mejor calificados»: filtro, orden o insignia (29 dic 2026)

Parco: «filtrar por mejor rankeados en estrellas o una categoría… cómo lo hacen las empresas de frontera y qué nos
conviene tácticamente». Dos agentes investigaron: uno, las apps; el otro, la cuenta y las reseñas falsas.
Marcas: [P] página oficial leída, [E] solo el extracto del buscador, [3] fuente de terceros.

## Lo que hay hoy en Patio

- Filtros del Mapa: giro, abierto, pagos, listas y vegetariano. Sin estrellas.
- Patios ordena por «Tu calificación» (la tuya), no por la de todos. La ficha filtra sus reseñas por estrellas.
- La fila y la ficha enseñan la calificación desde 1 reseña: «5.0 (1)» (`lib/patio-card-info.ts`).
- «Los mejores elotes de la Pensil» (`docs/BUSQUEDA_LOS_MEJORES_2026-12-01.md`) ya pedía un promedio bayesiano.

## Cómo lo hacen

- **Mínimo para enseñar el promedio:** Airbnb, 3 evaluaciones [P]; TheFork, 3 [E]; Uber Eats, 10 en 91 días [P].
- **Lo destacado pide más:** Airbnb «Favorito entre huéspedes», 5 evaluaciones en 4 años y 1 en los últimos 2, más
  cancelaciones e incidentes [P]. OpenTable Diners' Choice, 20 reseñas [E]. Uber Eats Top Eats, mensual, con 28 días [P].
- **Ordenar por calificación ajusta por cantidad:** Booking: un 8.2 con 1,000 reseñas puede ir arriba de un 8.3 con 5 [P].
  Tripadvisor: calidad, recencia y cantidad [E]. Yelp: «Rating» da más peso a las estrellas, sin orden puro [E].
- **Filtros de mínimo:** Uber Eats 3+ a 5 [3], DoorDash 4.5+ [3], Google Maps 4.0 y 4.5 [3]. Apple Maps no tiene; en
  EE. UU. filtra por expertos [E].
- **Lo nuevo:** calificación prestada (Booking, DoorDash con Yelp), listas de «joyas» y «nuevos» (Google, 2019, EE. UU.)
  o amigos (Beli) [3]. Nadie documenta una etiqueta «Nuevo».
- **Solo califica quien compró, reservó o visitó:** Booking, Uber Eats, DoorDash, OpenTable y TheFork. Hay más manipulación
  donde cualquiera opina (Tripadvisor frente a Expedia, NBER w18340).
- **Todo es 4.x:** casi 95 % de Airbnb entre 4.5 y 5 [E]. Un filtro «4.0 o más» casi no separa; «4.5 o más» sobre el
  promedio crudo premia a quien tiene una reseña de 5. Baymard [P]: 62 % prefiere 4.5 con 57 reseñas a 5.0 con 4.
- **Ley:** FTC 2024 (EE. UU.) prohíbe reseñas falsas y compradas [P]. En México, la LFPC art. 32 y 76 bis piden
  información veraz [P]; no hay una regla expresa sobre reseñas: confirmarlo con un abogado.

## La cuenta

Promedio bayesiano: S = (C·m + R·n) / (m + n), con C el promedio de la ciudad (4.3 al empezar) y m = 5 reseñas.
Ejemplo: A 5.0 con 1 → 4.42; B 4.7 con 30 → 4.64; C 4.2 con 8 → 4.24; D sin reseñas → 4.30. Wilson y Miller castigan la
incertidumbre y hunden a lo nuevo (D queda en 1.0 o 2.05), por eso no.
Recencia suave (media vida de 18 meses) y la visita verificada (geocerca, «Tus visitas») pesando el doble. Seguidores,
«me gusta» y aperturas no entran en las estrellas: son fáciles de inflar.

## Recomendación

1. **Al lanzar, ni filtro de estrellas ni orden «Mejor calificados»:** dejaría listas casi vacías y escondería justo a
   las fondas nuevas (el lado difícil). Los dos agentes coinciden.
2. **Ya:** la calificación se enseña desde 3 reseñas y siempre con su número; antes, solo las reseñas escritas.
3. **Con volumen:** un solo interruptor «Mejor calificados» (no 4.0+ / 4.5+), ordenado con S, que pide 5 reseñas de
   cuentas distintas y 1 en los últimos 12 meses. Sale en una zona cuando unas 10 lo cumplen y conserva «Con menú hoy»
   primero. El mismo puntaje ordena «los mejores» de la búsqueda.
4. **Después:** visita verificada en la reseña y una insignia del lugar, cuando haya datos para medirla.
