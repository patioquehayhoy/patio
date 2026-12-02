# Modo negocio: barra y lugares únicos (1 dic 2026)

Parco: el modo negocio se enreda («vínculo sobre vínculo»). Mapa de lo que hay hoy:
`design-source/flujos-2026-12-01/flujos.html` (N1–N19). Los nudos: Actividad → Hoy →
«Reseñas nuevas» abre Actividad encima; Ajustes repite Hoy, Mis menús y Seguidores.

## Qué hacen otros (investigación con fuentes, resumen)

- Apple HIG: pestañas para navegar, no para acciones (crear va en la barra de arriba);
  no abrir una pantalla general encima de otra (Modality). No hay guía para un «+» central.
- Las cifras del día viven en la primera pestaña (Airbnb anfitrión «Hoy», DoorDash,
  Uber Eats Manager, YouTube Studio), nunca como renglón que abre otra pantalla.
- Las reseñas tienen un solo lugar; la campana (lo que pasó) y las cifras van aparte.
- Ajustes en un solo cajón (engrane, Menú, Más), sin atajos repetidos.
- Instagram 2025 sacó «crear» de la barra.
Fuentes: Apple HIG tab-bars, modality, toolbars; Airbnb (mayhostnews); Instagram panel
profesional; DoorDash Business Manager; Uber Eats Manager; YouTube Studio; NN/g.

## Jev, 24 negocios (`jev_barra_negocio_2026-12-01.py`, panel `jev_panel.py`)

| Pregunta | Hoy | Espejo (Hoy · Menús · Mi Patio) | Opiniones (4) | Mínima (2) | Parco (5) |
|---|---|---|---|---|---|
| No perderse | 13 % | **52 %** | 5 % | 17 % | 13 % |
| Más sencilla | 1 % | **54 %** | 3 % | 40 % | 2 % |
| Cómo me fue hoy | 17 % | **56 %** | 0 % | 22 % | 5 % |
| Publicar | 15 % | 32 % | 4 % | **34 %** | 15 % |
| Contestar una reseña | 0 % | 2 % | **96 %** | 1 % | 1 % |

Crear: «+» arriba y «Publicar el menú de hoy» 67 %; botón en medio 33 %.
Ajustes como pestaña: les hace falta «a medias» (2.2 de 4).
La pregunta de la reseña favorece a la opción que tiene una pestaña con ese nombre.

## Decisión (Claude, con permiso de Parco: «deja que Jev o decide tú»)

**Espejo del comensal: Hoy · Menús · Mi Patio.**
- **Hoy**: el menú de hoy (o «Publicar el menú de hoy») y las cifras del día.
- **Menús**: la colección, con «+» arriba.
- **Mi Patio**: la ficha como la ve la gente, con «Editar»; arriba la campana (reseñas,
  me gusta, seguidores, fotos: cada aviso abre su reseña o su persona, nunca otra
  pantalla general) y el engrane (solo ajustes: Equipo, Registro, Plan, Avisos, Cuenta).
- Contestar reseñas: el aviso de la campana abre la reseña con «Responder» listo, y la
  ficha propia trae la sección de reseñas. Si responder se vuelve diario, se pasa a
  «Opiniones» como pestaña (la de 96 %).
- Crear: Parco prefirió el «+» abajo («creo es lo mejor… hazlo y vemos»). Quedó como
  botón aparte, a la derecha de la barra (vidrio con relieve), sin ser pestaña: así cumple
  a Apple (las pestañas navegan) y su idea del relieve. Jev prefería arriba (67 %).

## Construido (1 dic 2026)

- Barra: Hoy · Menús · Mi Patio + «+» aparte. El negocio aterriza en Hoy.
- Hoy reúne el menú de hoy y los números del día; Menús ya no repite «Lo que ven hoy».
- Mi Patio: campana (Actividad) y engrane (Ajustes) arriba; «Editar perfil».
- Ajustes sin Hoy, Mis menús ni Editar mi negocio. «Reseñas», sin «nuevas».

## Nombre de la primera pestaña (Jev, 24 negocios, `jev_nombre_pestana_2026-12-01.py`)

| Criterio | Hoy | Mi día | Resumen | Pizarrón | Inicio | Panel | Mi negocio |
|---|---|---|---|---|---|---|---|
| Claridad | **52 %** | 12 | 19 | 5 | 4 | 6 | 2 |
| Ganas de entrar | **57 %** | 16 | 13 | 6 | 2 | 4 | 2 |
| Cómo hablan | **45 %** | 34 | 4 | 6 | 2 | 3 | 6 |
| Sin confundirse | **60 %** | 13 | 9 | 6 | 5 | 2 | 4 |

Gana en las cuatro y en cada tipo de negocio; segundo, «Mi día». Parco no lo siente; se
queda «Hoy» por los datos y cambia con una línea (`FONDERO_TABS`) si decide «Mi día».
