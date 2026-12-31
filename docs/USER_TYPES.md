# Tipos de usuario — mapa vigente (2026-11-02)

Precios y beneficios salen de `lib/plans.ts`; si cambian ahí, cambian aquí.
`scripts/tests/user-types-doc.test.cjs` falla si este documento se desfasa.
Contexto de negocio: [cold start y monetización](NETWORK_COLD_START_AND_MONETIZATION.md).

Cada tipo se define por lo que viene a hacer, no por su lista de funciones
(working backwards). Solo el negocio tiene planes; el Foodie y el Creador no
pagan mientras la red arranca ([decisión](PLANES_CREADORES_Y_RED_2026-11-02.md)).
Aquí solo se describe lo que existe en la app.

**Lado difícil hoy:** el negocio que publica su menú diario.

## Lado Foodie

### Visitante
- **Viene a:** saber qué hay hoy cerca, sin dar datos.
- **Llega:** abre la app sin cuenta.
- **Costo:** $0.
- **Puede:** ver el mapa, buscar por platillo, abrir fichas, guardar en este teléfono.
- **Nunca ve:** planes de negocio, herramientas de publicación.

### Foodie
- **Viene a:** decidir dónde comer y recordar sus lugares.
- **Llega:** entra con correo y código.
- **Costo:** $0.
- **Puede:** seguir lugares y personas (desde una lista pública, a quien la armó); armar listas (privadas, con
  enlace o públicas) y compartirlas; reseñar; avisos de los lugares que sigue
  (menú de hoy y, si las activa, promociones). Perfil público, como Instagram:
  sus seguidores, a quién sigue y qué lugares sigue.
- **Nunca ve:** precios, sus menús, estadísticas de negocio. En Perfil solo
  tiene una puerta: «¿Tienes un negocio?».

### Creador
- **Viene a:** recomendar a su audiencia y que sus recomendaciones rindan.
- **Llega:** por invitación directa de Alejandro (Creadores Fundadores).
- **Costo:** $0.
- **Puede hoy:** lo mismo que un Foodie (listas públicas, compartirlas, seguidores).
- **Todavía no existe:** sello, listas destacadas ni estadísticas de enlace; no
  se ofrecen en la app hasta construirse.

## Lado Negocio

### Negocio Gratis
- **Viene a:** que la gente de cerca sepa qué preparó hoy.
- **Llega:** «¿Tienes un negocio?», en la bienvenida y siempre en Perfil → Ajustes (sin pregunta al entrar, 5 dic 2026; bajo el buscador del mapa quedaba encimado y se quitó el 6 dic).
- **Costo:** $0.
- **Puede:** perfil público, menú a mano sin límite, 5 lecturas con foto al día (una por hoja),
  compartir su menú como imagen, aviso a sus seguidores cuando publica, recibir
  y responder reseñas, quién lo sigue y «me gusta» de sus platillos.
- **Nunca ve:** lugares guardados ni listas de Foodie.

### Negocio Pro
- **Viene a:** publicar todos los días y traer de vuelta a quien ya lo conoce.
- **Llega:** suscripción desde Planes (se ofrece cuando el cobro esté
  encendido) o como Fundador.
- **Costo:** $89/mes · $890/año.
- **Puede:** lo de Gratis (las mismas 5 lecturas con foto al día) + 8 promociones
  (promociones) al mes, platillo destacado en su ficha, día y hora con más
  interés (sin nombres). Todo vive en Actividad y en Mi Patio.

### Fundador
- **Viene a:** arrancar Patio en su colonia y que se le reconozca.
- **Llega:** por invitación («Pedir invitación» en Planes), primeros negocios
  de cada colonia.
- **Costo:** $0.
- **Recibe:** 6 meses de Pro (se otorga a mano, ver
  [billing](BILLING_SETUP_2026-10-26.md)), alta del negocio y del menú en
  persona. El sello Fundador aún no existe. En Planes ve Pro a $0 «como
  Fundador» con su fecha, y ya no ve la invitación.

### Segmentos por trabajo del negocio (20 dic 2026)

Gratis, Pro y Fundador dicen lo que **paga** un negocio. Los segmentos dicen **qué trabajo
contrata a Patio para hacer**, y deciden qué ve en Hoy, en Crear y en Menús. Se agrupa por
trabajo y no por giro: una taquería y un restaurante con carta hacen el mismo trabajo, y una
fonda y un puesto de tianguis no. Método: Jobs to be Done (Christensen, Hall, Dillon y
Duncan, «Know Your Customers' Jobs to Be Done», Harvard Business Review, sep 2016; Intercom,
«Intercom on Jobs-to-be-Done», 2016). No es una práctica del CDF; es la que ya usa este
documento con Visitante y Foodie. Los subgrupos de Jev (`docs/research/jev_panel.py`: fonda,
cocina económica, taquería, antojitos, restaurante, cafetería, mariscos, tianguis…) son los
giros que caen en cada segmento.

**Ejes** (un negocio tiene un valor en cada uno):
- **Cada cuánto cambia lo que vende:** diario · a veces · fijo (la carta).
- **Dónde vende:** local fijo · tianguis o sobre ruedas (cambia de lugar por día) · solo a
  domicilio · carrito o puesto.
- **Quién lo opera:** una persona · equipo · sucursales.
- **Etapa en Patio:** nuevo (primera semana, sin comparación) · creciendo · establecido.
- **Plan:** Gratis · Pro · Fundador (arriba).

**Segmentos:**

| Segmento | Giros típicos | Trabajo («quiero que…») | Lo que hace cada día en Patio |
|---|---|---|---|
| La comida del día | fonda, cocina económica, comida corrida | sepan qué hay hoy antes de la hora de comer | publicar el menú partiendo del último, «Se acabó», «Hoy no abro» |
| La carta fija | taquería, restaurante, cafetería, antojitos | me encuentren y vuelvan | «Se acabó» en la carta, «Hoy no abro», contestar reseñas, promociones |
| El que se mueve | tianguis, sobre ruedas, carrito | sepan dónde estoy hoy y qué traigo | lo de la carta fija más dónde se pone hoy |
| La cocina en casa | solo a domicilio | me pidan por WhatsApp | publicar y compartir el menú; sin mapa ni distancia |
| El equipo o la cadena | negocio con empleados, sucursales | publique quien esté, sin depender de mí | un solo Hoy; lo que hace uno sale de los pendientes de todos |

**La etapa cambia lo que se ve, no el segmento:** el nuevo ve «Comparte tu menú» y no ve
comparación (no hay días normales todavía); el establecido ve la comparación y la mejor hora
(gratis en el arranque, Pro después: `docs/HOY_NEGOCIO_2026-12-20.md`).

**Lado difícil:** que el negocio publique o actualice cada día. Para «La comida del día» es
publicar; para la carta fija y el que se mueve es marcar lo que se acabó, decir que hoy no
abre o dónde se pone. Toda pantalla de negocio se revisa con los cinco segmentos y con las
tres etapas.

## Reglas

- La privacidad vive en cada lista, no en el perfil. Lo que se administra:
  cuentas bloqueadas (Perfil → Sesión / Cuenta).
- Bloquear y reportar: ••• en ficha de lugar, reseña, perfil y lista pública
  (exigido por App Review 1.2 para contenido de usuarios).
- Cobro apagado hasta conectar tiendas y entitlements en servidor
  ([billing](BILLING_SETUP_2026-10-26.md)).

## Abierto

- Quien ya es Foodie y registra un negocio: ¿misma cuenta y correo, o aparte?
  Pendiente de Jev. Hoy usa la misma cuenta.
