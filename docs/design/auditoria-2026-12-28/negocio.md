# Auditoría de los flujos del negocio (28 dic 2026)

Solo lectura del código. No se corrió la app ni se vio en teléfono. Lo ya listado en
`docs/design/refresh-2026-12-28/vacios-inventario.md` no se repite, salvo lo que sigue mal.
«Mecánico» = se arregla sin decidir nada. «Diseño» = Parco decide algo.

Total: 10 Alta, 20 Media, 14 Baja.

## Alta (la ve un negocio nuevo o rompe un flujo)

| # | Pantalla | Archivo:línea | Qué pasa | Por qué está mal | Arreglo propuesto | Tipo |
|---|---|---|---|---|---|---|
| A1 | Menús, acciones de un menú | `app/historial.tsx:123-140`, `:324` | «Publicar hoy así» publica en cuanto se toca, sin confirmar ni mostrar precios; si hoy ya hay menú, lo reemplaza. | Es el «publicar igual que ayer» de un toque que está prohibido; el comentario del código lo atribuye a un pedido del 30 ago, así que hay dos decisiones encontradas. | Que abra el editor con ese menú (o confirme mostrando platillos y precio) y Parco cierre cuál decisión vale. | Diseño |
| A2 | «+» y Promoción | `components/bottom-tab-bar.tsx:183`, `app/aviso-especial.tsx:43,52` | El «+» ofrece «Promoción» a todos; un negocio gratis escribe su aviso y al final ve el botón apagado «Sin promociones este mes», sin camino a Plan. Crear sí la esconde. | Trabajo perdido y texto falso: el plan gratis no tiene promociones, no es que se acabaran. | Una sola regla en «+» y Crear; sin Pro, la pantalla lo dice antes de escribir y lleva a Plan (o no se ofrece). | Diseño |
| A3 | Promoción sin red | `app/aviso-especial.tsx:43`, `lib/business-pro.ts:19` | Con error, `getProStatus` devuelve `null` y la pantalla lo toma como cero: «Sin promociones este mes». | Un negocio Pro sin señal cree que ya las gastó. | Separar error de cero y mostrar `RetryLine`. | Mecánico |
| A4 | Hoy sin red | `app/hoy.tsx:108-109`, `lib/business-today.ts:78`, `lib/business-days.ts:29` | El error se vuelve `null` y la pantalla pinta ceros («0 personas») sin aviso ni reintento. | Dato falso en la primera pantalla del negocio. | Distinguir error y usar `LoadError` sin datos o `RetryLine` con datos. | Mecánico |
| A5 | Hoy, gráfica de la semana | `components/week-line.tsx:97,125,154` | Todo día pasado sin visitas ni menú se rotula «cierras» (en el eje, en VoiceOver y en la frase «el martes cierras»). | Un negocio nuevo, o uno que no publicó, ve que Patio afirma que cerró. | Decidir con el horario y los días cerrados (`lib/business-days.ts:54` ya lo calcula). | Mecánico |
| A6 | Vista previa, «Ver en mi perfil» | `app/preview.tsx:85`, `lib/controllers/useMenuPreviewController.ts:69-72` | Abre `/patio/{id}`, la ficha pública de visitante (con «Seguir» y reseñar tu propio negocio). Además se llama distinto que en el resto («tu ficha»). | Rompe el flujo después de publicar. | Ir a `/mi-patio` y decir «Ver en tu ficha». | Mecánico |
| A7 | Compartir la ficha | `lib/share-patio.ts:10-18`, `app/patio/[id].tsx:1672,2404` | El mensaje manda `patio://patio/{id}`: no es un enlace web, sin la app no abre nada. También manda mapas con `null,null` si no hay ubicación. | Es el canal para que el negocio traiga gente y quien lo recibe no puede tocarlo. | Enlace web con respaldo a las tiendas; omitir «Cómo llegar» sin coordenadas. | Diseño (falta la página web) |
| A8 | Alta (Patio Smart) tras fallar la red al entrar | `lib/entry-flow.ts:54-57`, `lib/smart-setup.ts:98-99`, `app/patio-smart.tsx:226-227` | Si no se pudo recuperar el negocio se abre el alta sin id; `saveSmartSetup` sale en silencio y el alta termina como si hubiera guardado. | Se pierde todo el alta sin decir nada. | Que sin id lance error (o reintente la sesión antes de guardar). | Mecánico |
| A9 | Tu ficha sin cargar | `app/patio/[id].tsx:1383` | «Tu Patio aparecerá aquí», sin acción ni reintento, también cuando fue la red (sigue del inventario). | Callejón sin salida en Mi Patio. | `LoadError` si falló; si no hay alta, acción «Dar de alta tu negocio». | Mecánico |
| A10 | Menús sin red | `lib/controllers/useMenuHistoryController.ts:84-96,153-156` | Si el servidor falla se usa lo del teléfono sin avisar: en un teléfono nuevo sale «Aquí se guardan tus menús.»; si falla lo local, una alerta encima del vacío. | Parece que se borraron los menús. | Exponer el error y usar `LoadError` o `RetryLine`. | Mecánico |

## Media

| # | Pantalla | Archivo:línea | Qué pasa | Por qué está mal | Arreglo propuesto | Tipo |
|---|---|---|---|---|---|---|
| M1 | «+» y Crear | `components/bottom-tab-bar.tsx:175-183`, `app/crear.tsx:73-112` | Dos «Crear» con opciones y nombres distintos (Aviso / Avisar a quienes te siguen; con o sin Fotos y «Escribir a mano»). | Dos versiones de lo mismo. | Una sola lista de acciones que alimente las dos. | Diseño |
| M2 | Hoy, día que no abres | `app/hoy.tsx:108,171,244` | «Hoy cierras» solo sale si avisaste desde ese teléfono; en tu día de descanso semanal dice «Hoy todavía no publicas.», y otra persona del equipo no ve el cierre. | Pide publicar un día cerrado. | Cruzar con el horario y leer el aviso de cierre del servidor. | Diseño |
| M3 | Actividad sin red | `app/resenas.tsx:99-101`, `lib/dish-likes.ts:86` | Los tres pedidos se tragan el error y sale el vacío. | Parece que no hay reseñas. | `LoadError` / `RetryLine`. | Mecánico |
| M4 | Editar mi negocio sin red | `lib/controllers/useFonderoProfileController.ts:350-353` | Alerta y después el formulario queda editable con valores de fábrica, que se pueden guardar encima. | Riesgo de pisar datos reales. | `LoadError` en lugar del formulario. | Mecánico |
| M5 | Editar mi negocio, guardar | `app/perfil-editar.tsx:305-312` | Barra propia con `BlurView intensity={40}` en vez de `ActionBar`. | Pieza repetida y fuera de la regla 20/16. | Usar `ActionBar`. | Mecánico |
| M6 | Editar mi negocio, cerrar sesión | `app/perfil-editar.tsx:298`, `useFonderoProfileController.ts:500-505`, `components/account-settings.tsx:32` | Segunda versión de «Cerrar sesión» (`router.replace('/')` contra `resetTo('/')`). | Dos conductas; con `replace` pueden quedar pantallas atrás. | Quitarla de Editar mi negocio o usar la misma función. | Mecánico |
| M7 | Ajustes, fila Plan | `app/perfil.tsx:37` | Siempre dice «Patio Gratis para negocios», también con Pro o Fundador. | Dato falso. | Leer `getMyPlan`. | Mecánico |
| M8 | Editor publicado, «Actualizar» | `components/menu-composer.tsx:278-279,1247` | El comentario dice que se enciende al cambiar algo; el botón solo se apaga si el menú está vacío. | Naranja sin nada que actualizar. | `disabled` cuando `live && !changed`. | Mecánico |
| M9 | Editor, vista previa | `components/menu-composer.tsx:1376-1398` | Segunda «Vista previa» (modal propio con «Seguir editando» hecho a mano) además de `app/preview.tsx`. | Dos versiones; el secundario no es `TextButton`. | Una sola pieza de póster con acciones; como mínimo `TextButton`. | Diseño |
| M10 | Editor, salir | `components/menu-composer.tsx:1233,1512` | La etiqueta de VoiceOver dice «Volver a Menús» aunque vengas de Hoy o la ficha; en un menú programado la hoja dice «Tus clientes todavía ven el menú de antes» cuando aún no lo ven. | Texto falso. | «Volver»; título según si ya salió. | Mecánico |
| M11 | Editor, deshacer | `components/menu-composer.tsx:1428,1642` | Barra de deshacer propia (`paddingHorizontal: 14`) aunque `components/toast.tsx` ya tiene acción. | Pieza repetida y medida fuera de escala. | Usar `Toast`. | Mecánico |
| M12 | Vista previa sin menú | `app/preview.tsx:54-63` | Vacío propio (ícono naranja en cuadro, botón grande), sin volver ni cerrar, y dice «Primero publica lo de hoy». | No es `EmptyState`, sin salida y usa «Primero». | `EmptyState` + `NavBar`; «Aquí sale tu menú para compartirlo.» | Mecánico |
| M13 | Vista previa, compartir | `app/preview.tsx:35-52` | `try/finally` sin `catch`: si falla la captura no pasa nada visible. | Botón que parece muerto. | Alerta o aviso de error. | Mecánico |
| M14 | Aviso | `app/avisar.tsx:45-47,59` | Mientras carga o sin red, `followers` es `null` y el botón dice «Publicar en tu ficha»; al enviar dice «ya está en tu ficha» aunque sí se avisó. | Texto falso sobre a quién llega. | Etiqueta neutra hasta saber. | Mecánico |
| M15 | Foto del menú desde Fotos | `app/foto-menu.tsx:155-164` | Vacío armado a mano (ícono, título, botón). | Copia de `EmptyState`. | Usar la pieza (con su acción en texto) o pasar la excepción a la prueba. | Diseño |
| M16 | Editar mi negocio, secciones sin id | `components/business-where-editor.tsx:81`, `business-rhythm-editor.tsx:57` | «Guarda tu negocio primero para elegir…», sin acción. | Usa «primero» y explica el orden interno. | Ocultar la sección o llevar a lo que falta. | Mecánico |
| M17 | Editar mi negocio, dónde vendes | `components/business-where-editor.tsx:85` | El error es texto sin reintento. | Falta `RetryLine`. | Usar `RetryLine`. | Mecánico |
| M18 | Alta, foto del lugar | `app/patio-smart.tsx:615-620` | La acción principal es un botón apagado «Elige una foto»; para elegir hay que tocar el marco y para seguir, «Después». | El botón más grande no hace nada. | Que el botón abra la elección de foto. | Diseño |
| M19 | Plan | `app/plan.tsx:76` | `getMyPlan` falla en silencio y enseña el plan gratis como tuyo. | Dato falso sin red. | `RetryLine`. | Mecánico |
| M20 | Menús, botón «···» | `app/historial.tsx:220-229,342` | «···» propio de 40 con contorno y fondo. | Los botones no llevan contorno y ya hay piezas (`GlassIcon`, `CompactButton`). | Usar la pieza. | Diseño |

## Baja

| # | Pantalla | Archivo:línea | Qué pasa | Por qué está mal | Arreglo propuesto | Tipo |
|---|---|---|---|---|---|---|
| B1 | Varias | `menu-composer.tsx:247`, `place-photo-picker.tsx:34`, `business-logo-picker.tsx:36`, `useFonderoProfileController.ts:512` | «Primero entra a tu negocio», «Guarda tu perfil primero». | Palabra vetada. | «Entra a tu negocio», «Guarda tu negocio». | Mecánico |
| B2 | Comentarios en la ficha | `app/patio/[id].tsx:1248,1257,2241` | `'Tú'` como autor de respaldo. | Nunca «Tú» como autor. | Esperar el nombre público antes de publicar. | Mecánico |
| B3 | Editar mi negocio, alertas | `useFonderoProfileController.ts:366,512,519,533` | Alertas sin `noWidow`; una se titula «Error». | Regla de viudas y copy genérico. | `noWidow` y título que diga qué pasó. | Mecánico |
| B4 | Ficha propia | `app/patio/[id].tsx:1630`, `app/perfil-editar.tsx:121` | El botón dice «Editar perfil» y la pantalla «Editar mi negocio» (y «Editar perfil» en Ajustes es el personal). | Un nombre para dos cosas. | «Editar mi negocio» en los dos lados. | Diseño |
| B5 | Ficha propia sin horario | `app/patio/[id].tsx:1975` | El dato queda apagado sin camino para ponerlo. | Acción sin salida. | En la propia, que lleve a editar el horario. | Mecánico |
| B6 | Promoción y Aviso | `app/aviso-especial.tsx:101,130,137`, `components/notice-compose.tsx:18,102` | La pantalla «Promoción» pide «Tu aviso»; «Agregar imagen» contra «Quitar foto». | Nombres cruzados. | Una palabra para cada cosa. | Mecánico |
| B7 | Promoción y Aviso | `app/aviso-especial.tsx:146`, `app/avisar.tsx:180` | El error va en naranja. | Se confunde con la acción. | Token de error (decidir si `danger`). | Diseño |
| B8 | Imagen del menú | `lib/controllers/useMenuPreviewController.ts` (`fecha`), `components/menu-poster-card.tsx:33` | La fecha va en mayúsculas. | La excepción solo cubre títulos que escribe el negocio. | Quitar `toUpperCase` o anotarlo como excepción. | Diseño |
| B9 | Hoy | `app/hoy.tsx:409,440,453` | Comentario huérfano, estilo `actions` sin uso y `fontSize: 15` a mano. | Restos de la versión anterior. | Borrar y usar `Type`. | Mecánico |
| B10 | Actividad | `app/resenas.tsx:356` | Estilo `proSub` sin uso. | Código muerto. | Borrar. | Mecánico |
| B11 | Editar mi negocio (controlador) | `useFonderoProfileController.ts:103-221` | Estado y funciones del editor de horario viejo (`seleccion`, `toggleDia`, `aplicarATodos`, `showPerfilHint`, nombres «Mi Fondita»/«La Fondita»). | Código muerto que sigue en el controlador. | Borrar lo que la pantalla ya no lee. | Mecánico |
| B12 | Alta, horario y pagos | `app/patio-smart.tsx:256-270` | Las validaciones con alerta quedan detrás de botones que ya se apagan. | Dos validaciones de lo mismo. | Dejar una. | Mecánico |
| B13 | Equipo | `app/equipo.tsx:168-169,205` | Campo y «Quitar» armados a mano. | Existen `Field` y `TextButton`. | Usar las piezas. | Mecánico |
| B14 | «Negocio nuevo» (desarrollo) | `app/crear.tsx:45`, `app/aviso-especial.tsx:44`, `lib/dev-new-business.ts`, `app/avisar.tsx:75-77` | El negocio nuevo trae promociones Pro, no aparta los días cerrados y «Hoy no abro» no cambia Hoy. | El modo no enseña lo que ve un negocio nuevo real. | Cero promociones, apartar `closed-days` y marcar el cierre en la demo. | Mecánico |

## Lo que sigue del inventario de vacíos

- Tu ficha sin cargar (A9).
- Constancia en ceros para un negocio nuevo, sin acción, y «Todo tranquilo por ahora…» dentro de caja en Hoy.

## Lo que no se verificó

- Nada visual: cortes con nombres largos, «$1,250», «12,480 seguidores», letra grande y oscuro
  necesitan verse en pantalla; en el código no confirmé ningún corte.
- Qué devuelve el servidor real (RLS, funciones desplegadas) y si las notificaciones llegan.
