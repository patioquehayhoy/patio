# Inventario de funciones por rol (29 dic 2026)

Hecho leyendo el código (solo lectura, sin correr la app) para decidir planes. Fuente de precios:
`lib/plans.ts`. Claves: **Red** = ayuda a que llegue el otro lado; **Costo** = costo variable para
Patio (IA, push, almacenamiento, correo).

## Comensal (nunca paga)

Sin cuenta: Mapa, filtros y búsqueda; ficha completa (menú de hoy, horario, fotos, historia,
transferencia, «Qué tan lleno»); seguir y «me gusta» en el teléfono; listas privadas; compartir un
lugar; «Tengo un código».

Con cuenta: seguir lugares y personas (el negocio cuenta al seguidor), avisos de menú de hoy por
lugar (Todas, Personalizadas, Ninguna) y de promociones (apagado por defecto), reseñas (1 al día
por lugar, hasta 5 fotos), comentarios, perfil público o privado, listas públicas o con enlace y
guardar listas ajenas (hasta 500), Actividad, invitar, correos, bloquear y reportar. La búsqueda
con IA pide cuenta (100 al día). El «Hoy» del comensal solo existe en desarrollo.

## Negocio (todo pide cuenta)

| Función | Plan hoy | Costo | Red |
|---|---|---|---|
| Alta guiada, perfil, foto, logo, historia, transferencia, sucursales y tianguis | Gratis | IA en el alta, almacenamiento | Sí |
| Menú a mano, «Usar el último menú», programar, fotos de platillo, «Se acabó» | Gratis, sin límite | Push al publicar, IA de vegetariano | La principal |
| Lectura con foto | Gratis 3 al día · Pro 30 al día, por hoja | IA, la más cara | Sí |
| Compartir el menú como imagen (hojas 9:16) | Gratis | Ninguno (en el teléfono) | Sí |
| Aviso de operación («Hoy no abro») y «Recién salido» | Gratis (1 y 3 al día) | Push | Retención |
| Promoción con imagen, 24 h en la ficha | **Pro**, 8 al mes | Push, almacenamiento | Sí |
| Platillo recomendado | **Pro**, 1 | Ninguno | Poco |
| Hoy: vistas, seguidores, comparación, Semana, «Cuándo te buscan», mejor hora, constancia | Gratis (la mejor hora era Pro) | Ninguno | No |
| Actividad, contestar reseñas, seguidores | Gratis | Push | Sí |
| Equipo y Registro de actividad | Gratis (el equipo hereda Pro) | Ninguno | No |
| Invita al negocio de al lado | Un mes de Pro a los dos cuando el invitado publica 3 días | Ninguno | Sí |
| Plan (ver, comprar, restaurar) | Cobro apagado | Comisión de tienda | No |

Fundador: Pro puesto a mano (`business_plans.source='founder'`); sin sello en código. Creador: no
existe como rol.

## Contradicciones encontradas

1. «Día y hora con más interés» se anuncia como Pro y en Hoy es gratis; `getPeakTime` y
   `business_peak_times` ya no los llama nadie.
2. Promoción sin Pro: el «+» la enseña y el botón queda apagado en «Sin promociones este mes», sin
   decir qué la abre; Crear la esconde. No hay ninguna oferta de Pro en contexto.
3. Pro ganado por invitación se ve como «$99 /mes · Tu plan» con el cobro apagado, junto a «Pedir
   invitación».
4. Las lecturas se cuentan por persona y no por negocio: cada miembro del equipo suma 3 o 30.
5. La lista de Gratis (`lib/plans.ts`) no nombra Hoy, programar, avisos de operación, Equipo,
   sucursales, historia ni invitaciones.
6. `docs/USER_TYPES.md` dice que la mejor hora es Pro y vive en Actividad; `docs/STATE.md` habla de
   RevenueCat (hoy el cobro es directo con StoreKit y Play).
7. La búsqueda con IA y el alta guiada no tienen tope por plan.
