# Auditoría de color — 28 dic 2026

Solo lectura del código; no se vio en pantalla. Ratios WCAG 2.x calculados sobre `lib/colors.ts`
(los translúcidos, compuestos sobre su fondo; el vidrio no se puede calcular). Normal: 4.5.
Grande (≥24 pt, o ≥18.66 pt en negrita) y piezas de interfaz: 3. Restricción: el naranja no cambia
y no hay colores nuevos.

## 0. Lo primero

| # | Qué | Dónde | Ratio claro / oscuro | Salida con lo que ya existe |
|---|---|---|---|---|
| 1 | Pestaña elegida: texto **10 pt** naranja sobre pastilla `fill` en vidrio | `components/bottom-tab-bar.tsx:149,233,235` | ≈2.8 / ≈4.5 (sobre tarjeta, sin vidrio) | Texto en `theme.text` y el ícono en acento (pasa de sobra). Cambia la regla «lo elegido, texto e ícono en acento»: decide Parco |
| 2 | Blanco sobre naranja: todo botón principal (16/700) y «Seguir» (15/700) | `components/button.tsx:43`, `compact-button.tsx:39`, `app/patio/[id].tsx:1667` | **3.22 / 2.85** | Solo llega a 4.5 con texto oscuro (`#111214`: 5.82 / 6.59): **cambio de color del texto, decide Parco**. Agrandar no sirve: haría falta ≥18.66 y la escala salta de 17 a 21. En oscuro ni llega a 3; rellenar con `Colors.accent` en los dos temas da 3.22 (también decide Parco) |
| 3 | Acciones en texto naranja en claro | §2 | 3.02 (lienzo) · 3.22 (tarjeta) | Ver §2 |
| 4 | Hasta 6 cosas naranjas a la vez | §3 | — | Ver §3 |
| 5 | Conteo de reseñas atenuado dos veces (`textMute` + opacidad .62, 11 pt) al filtrar | `app/patio/[id].tsx:278,285` | **2.38 / 2.61** | Quitar la opacidad del renglón; atenuar solo la barra |

## 1. Pares de tokens

✓ ≥4.5 · G = solo grande o pieza (≥3) · ✗ <3. «fill» = `fill` compuesto sobre ese fondo.

### Claro

| Texto \ fondo | bg | surface | surface2 | fill/bg | fill/surface | accentSoft |
|---|---|---|---|---|---|---|
| text | 17.61 ✓ | 18.74 ✓ | 17.04 ✓ | 15.34 ✓ | 16.25 ✓ | 15.69 ✓ |
| textSecondary | 8.36 ✓ | 8.89 ✓ | 8.08 ✓ | 7.28 ✓ | 7.71 ✓ | 7.44 ✓ |
| textMute | 4.75 ✓ | 5.05 ✓ | 4.59 ✓ | 4.13 G | 4.38 G | 4.23 G |
| accent | 3.02 G | 3.22 G | 2.93 ✗ | 2.63 ✗ | 2.79 ✗ | 2.69 ✗ |
| danger | 3.33 G | 3.55 G | 3.23 G | 2.90 ✗ | 3.08 G | 2.97 ✗ |
| open | 4.71 ✓ | 5.02 ✓ | 4.56 ✓ | 4.10 G | 4.35 G | — |
| closing (solo punto) | 3.06 G | 3.26 G | 2.96 ✗ | 2.67 ✗ | 2.82 ✗ | — |

### Oscuro

| Texto \ fondo | bg | surface | surface2 | fill/bg | fill/surface | accentSoft/surface | raised |
|---|---|---|---|---|---|---|---|
| text | 18.50 ✓ | 16.00 ✓ | 14.21 ✓ | 14.44 ✓ | 12.08 ✓ | 12.30 ✓ | 5.63 ✓ |
| textSecondary | 9.15 ✓ | 8.38 ✓ | 7.70 ✓ | 7.79 ✓ | 6.79 ✓ | 6.86 ✓ | 3.70 G |
| textMute | 5.08 ✓ | 4.93 ✓ | 4.67 ✓ | 4.71 ✓ | 4.28 G | 4.29 G | 2.68 ✗ |
| accent | 6.92 ✓ | 5.98 ✓ | 5.32 ✓ | 5.40 ✓ | 4.52 ✓ | 4.60 ✓ | 2.10 ✗ |
| danger | 5.78 ✓ | 5.00 ✓ | 4.44 G | 4.51 ✓ | 3.77 G | 3.84 G | 1.76 ✗ |

`raised` solo lleva `text` (sección elegida): sin falla real.

### Sobre color

| Par | Claro | Oscuro |
|---|---|---|
| blanco / accent | 3.22 G | 2.85 ✗ |
| blanco / danger (deslizar «Eliminar», 15/600) | 3.55 G | 3.41 G |
| blanco / `textMute` (deslizar «Más», «Se acabó», «Ficha») | 5.05 ✓ | 3.88 G |

## 2. Naranja como texto chico en claro

Ninguno califica como «grande» salvo «y ahorra…». **En oscuro todos pasan** (≥4.5). No hay tamaño
ni peso de la escala que arregle claro: o se acepta 3:1 como decisión de marca, o el texto va en
tinta y el naranja se queda en ícono o relleno. **Cualquiera de las dos es decisión de Parco.**

| Visibilidad | Qué | file:line | Ratio | Opción sin color nuevo |
|---|---|---|---|---|
| Alta | `TextButton tone="accent"` 15–16/700 (una pieza, ~20 usos: Hoy, «Listo», vacíos, Reintentar) | `components/text-button.tsx:26`; `app/hoy.tsx:300-343`; `components/empty-state.tsx:34` | 3.02–3.22 | Tinta en seminegrita (las demás ya van en gris normal: la jerarquía se conserva). Reabre los pesos del 25 dic |
| Alta | Sección elegida 15/500 sobre `fill` | `components/section-bar.tsx:76` | **2.63** | `theme.text`; el fondo ya dice cuál está elegida |
| Alta | Opción elegida (`Chip`) 15/600 sobre `accentSoft` | `components/choice.tsx:29,35` | **2.69** | Texto en tinta, fondo `accentSoft` (15.69) |
| Alta | Fila elegida y fila «Agregar sucursal» | `components/group.tsx:242`; `components/settings-list.tsx:62` | 2.63–3.22 | Tinta; palomita e ícono en acento (3.22 cumple como pieza en tarjeta) |
| Media | «Reintentar» en renglón 15/400 | `components/load-error.tsx:17` | 3.02 | Seminegrita no basta; tinta |
| Media | «Ver todo» 13/600 · «Ver más» 15/500 | `components/people-suggestions.tsx:131`; `components/more-button.tsx:29` | 3.02 | Igual que TextButton |
| Media | Errores 13/400 en naranja | `app/avisar.tsx:183`; `app/aviso-especial.tsx:160`; `app/patio-smart.tsx:473` | 3.02 | `theme.text` + ícono en acento, como ya hace `app/perfil-editar.tsx:218` |
| Media | Plan: insignias 12/700 sobre `accentSoft` / `surface` | `app/plan.tsx:41,151` | **2.69** / 3.22 | Texto en tinta |
| Media | Gráfica: «En vivo:» y etiqueta de ahora 12/600 | `components/hour-chart.tsx:113,469` | 3.22 | Etiqueta en tinta; el punto y la línea siguen naranjas |
| Media | Carteles/avisos: acción del aviso de abajo 15/700 sobre vidrio | `components/toast.tsx:96` | ≈3 | Tinta seminegrita |
| Baja | «Ver en el menú» 13/600 · me gusta / conteos 12–13 · «(n)» de reseñas 12/700 | `components/review-photo.tsx:183`; `dish-like.tsx:60`; `dish-gallery.tsx:143`; `post-actions.tsx:39`; `app/patio/[id].tsx:2187` | 3.02–3.22 | El corazón o la estrella llevan el color; el número en tinta |
| Baja | Fecha de hoy 11/700 · índice A–Z 11/700 | `components/date-tile.tsx:13`; `components/alphabet-index.tsx:47` | 3.02–3.22 | Tinta |
| Baja | Editor: pista, «Listo», «Deshacer» 13–16/700 | `components/menu-composer.tsx:1617,1650,1657` | 3.02–3.22 | Igual que TextButton |
| Baja | «Desbloquear», «En el mapa», «Sin resultados», manifiesto (21 pt marca, sí es casi grande y pasa 3) | `components/blocked-accounts.tsx:59`; `app/perfil-editar.tsx:281`; `app/explorar.tsx:166`; `app/manifiesto.tsx:31` | 3.02–3.22 | Tinta (manifiesto se queda) |
| Imagen compartida | Fecha y secciones del póster 13/700 (siempre claro, sale de la app) | `components/menu-poster-card.tsx:127,135` | 3.02 | Es la pieza de marca: dejar o tinta, decide Parco |

«y ahorra N% al año» (`app/plan.tsx:132`, marca 26): grande, 3.02, pasa.

## 3. Varios naranjas compitiendo

La regla escrita prohíbe dos **fondos** de color; aquí se cuenta todo lo que se ve naranja.

| Pantalla | Lo que se ve | Cuántos | file:line | Propuesta |
|---|---|---|---|---|
| Hoy (negocio) | pestaña, «+», flecha del %, flechas de cifras, acción en texto, «ahora» en gráfica, hoy en constancia, primer platillo | 6+ | `app/hoy.tsx:260,278,300-343`; `bottom-tab-bar.tsx:149,170`; `hour-chart.tsx:469`; `constancy.tsx:74`; `liked-dishes.tsx:18,48` | El acento «en lo de ahora» ya lo decidió Parco (28 dic): **no lo reabro**. Si pesa: «+» en tinta es lo único que compite con la acción |
| Tu plan | título, insignia, contorno, ≥10 palomitas, botón, insignia «Por invitación» | 6+ | `app/plan.tsx:38,41,51,122,132,142,151` | Palomitas en `text` (la tabla ya lo hace en la columna gratis). Dejar botón + título |
| Ficha (comensal) | «Seguir» relleno, 5 estrellas del promedio, 5 por reseña, barras, «(n)» | 5+ | `app/patio/[id].tsx:286,1667,2185,2187,2232` | «(n)» en `textSecondary`; barras en `text`. Las estrellas se quedan |
| Editor de menú | «Publicar» relleno + ícono de «Programar» naranja + pistas + sección elegida | 3–4 | `menu-composer.tsx:1255,1264,1617`; `compact-button.tsx:63` | El ícono de un botón neutro va en `text`: hoy `CompactButton` neutro/vidrio lo pinta en acento. Una línea, arregla también «Reseñar» |
| Guardar un lugar/sucursal | 2 recuadros naranjas, 7 días, palomita, «Guardar» | 4+ | `app/punto-editar.tsx:184,190,191,194,205` | Recuadros sin `color={theme.accent}`; palomita en `text` |
| Editar mi perfil (comensal) | «Cambiar foto» en acento + «Guardar» relleno | 2 | `app/perfil-comunidad.tsx:219,268` | «Cambiar foto» en `tone="neutral"` |
| Agregar a lista, creando | «Listo» y «Crear» en acento | 2 | `components/save-to-list-sheet.tsx:224,233` | Mientras `creating`, «Listo» neutro |
| Planes sin cobro | insignia «Tu plan», contorno, palomitas, «Pedir invitación» | 4+ | `app/plan.tsx:41,151,155` | Igual que Tu plan |

Sin falta: listas de «Seguir» (excepción), chips/días elegidos + botón (selección), Favoritos, Historial, Avisar.

## 4. Grises y opacidad

| Qué | file:line | Ratio | Arreglo |
|---|---|---|---|
| Conteo de reseñas, gris + opacidad | `app/patio/[id].tsx:278,285` | 2.38 / 2.61 | §0.5 |
| Aviso vacío: `textMute` sobre `fill` | `components/notice-card.tsx:104,113` | 4.13 / 4.71 | `textSecondary` |
| Placeholder `textMute` en campo `fill` | `app/equipo.tsx:259`; `components/rename-dialog.tsx:29-30` | 4.13–4.38 / 4.28 | Aceptable (ejemplo); la etiqueta manda. `rename-dialog` usa «Nombre» como única etiqueta visible: revisar |
| Deslizar: blanco sobre `textMute` translúcido en oscuro | `app/historial.tsx:150-154`; `place-list.tsx:198`; `library-list-row.tsx:57-58`; `menu-composer.tsx:897`; `app/favoritos.tsx:394` | 3.88 oscuro | `raised` (#636366, blanco ≈6): token existente, solo oscuro cambia de valor, no de rol |
| Dirección de la ficha, fechas de reseña, «La última vez» 12–13 | `app/patio/[id].tsx:204,295`; `app/hoy.tsx:507` | 4.75–5.05 | Pasa. La dirección sirve para decidir: subir a `textSecondary` es opcional |
| Borrar como texto (`danger`) 15–16 | `text-button.tsx:27`; `settings-list.tsx:62` | 3.33–3.55 claro | Es el rojo de iOS: dejar. Dicho para que conste |
| Apagados (`off` .4, botón gris) | `text-button.tsx:82`; `button.tsx:43` | <3 | Exentos en WCAG |

`textMute` sobre `bg`/`surface` pasa en los dos temas (cambio de hoy a `#6F6F6A`).

## 5. Claro contra oscuro

Ningún botón cambia de rol entre temas. Desviaciones menores:

| Qué | file:line | Diferencia |
|---|---|---|
| Velo del mapa | `app/explorar.tsx:883` | Claro aclara (`239,239,239` .30), oscuro oscurece (.22). CLAUDE.md pide velo negro 0→0.18 |
| Riel del interruptor apagado | `components/toggle-switch.tsx:29` | Hex propio `#cbced4` y blanco .22, en vez de `fill` |
| Verde de tendencia | `lib/fondero-palette.ts` (`green`) | `#2E9E63`/`#5BCB8B`, aparte de `theme.open`: dos verdes; ninguna pantalla lo usa (`.green` sin usos en app/ y components/): se puede borrar |
| Siempre oscuro / siempre claro | entrada, bienvenida, acceso / póster | A propósito |

## Qué se puede hacer sin preguntar

Opacidad de las barras de reseñas · «Cambiar foto» neutro · «Listo» neutro al crear lista · ícono de
`CompactButton` neutro en tinta · recuadros de `punto-editar` sin acento · aviso vacío en
`textSecondary`. Todo lo que toca el naranja como texto o el texto del botón: **decide Parco**.
