# Encaje lenguaje/mercado en el modo negocio (1 dic 2026)

Parco, leyendo «Hacking Growth» (Ellis y Brown; en español «El método Hacking Growth»):
la redacción puede ser lo que más mueve a la gente; «almacenar fotos» → «compartir fotos».

## Qué es (investigación con fuentes; no se pudo leer el libro completo)

- El término es de **James Currier** (charla de 2013; NFX 2019; Reforge 2017). Sus
  ejemplos: «Store your photos» → «Share your photos» y «Find a date» → «Help people find
  a date». Morgan Brown lo llevó a sus charlas y el libro lo recoge en el capítulo 5.
- Cómo se encuentra: las palabras con que los clientes describen el producto (entrevistas,
  «¿cómo se lo explicarías a un amigo?», encuesta de Sean Ellis); muchas versiones (Upworthy
  escribía 25 titulares por nota); se decide por la conducta, no por los clics.
- Reglas: el beneficio va en el mensaje (título, vacío, aviso) y el verbo de la
  plataforma en el botón; números reales y palabras verdaderas («personas» si son
  personas); revisar el lenguaje cada cierto tiempo.
- Convive con la regla de Parco de usar las palabras de las redes: en controles conocidos
  (Seguir, Me gusta, Publicar) el encaje es la palabra que la gente ya aprendió; en lo del
  oficio (menú del día, se acabó) la palabra de las fondas; en los mensajes, el beneficio.
Fuentes: backblaze.com (resumen 2013), reforge.com/blog/user-psychology-growth-james-currier,
nfx.com/post/psychology-startup-growth, review.firstround.com (Matt Lerner, 2021),
Apple HIG Writing y Notifications, NN/g.

## Jev, 24 negocios (`jev_lenguaje_negocio_2026-12-01.py`)

| Pregunta | Resultado |
|---|---|
| Nombre, claridad | Hoy 53 % · Del día 30 % · Mi día 9 % · Inicio 5 % · Resumen 3 % |
| Nombre, como hablan | Hoy 47 % · **Del día 40 %** (las fondas lo prefieren) · Mi día 11 % |
| Aún no publicas: entiendo qué pasa al tocar | **con el beneficio 57 %** · coloquial 31 % · solo el estado 13 % |
| Aún no publicas: me animo a publicar | **con el beneficio 60 %** · coloquial 35 % · solo el estado 5 % |
| Aviso: publico antes de abrir | **«Tus 186 seguidores todavía no ven el menú de hoy» 52 %** · pregunta 25 % · «Ayer 128…» 23 % |
| Aviso: no lo apago | seguidores 40 % · ayer 39 % · pregunta 21 % |

## Aplicado

- Hoy, sin menú publicado: «Todavía no publicas el menú de hoy.» + en gris «Al publicarlo,
  lo ven quienes te siguen y quien busca comer cerca.» + botón «Publicar el menú».
- Números del día sin «nuevos/nuevas»; «personas» es verdad (una por teléfono y día).

- Aviso de publicar (Parco: «sí, dale»): título «Menú de hoy» y «Tus 186 seguidores
  todavía no ven el menú de hoy» (1: «Tu seguidor…»; 0: «Quien busca comer cerca
  todavía no ve tu menú de hoy»), en `lib/local-reminders.ts` (`publishReminderBody`, con
  prueba). El resumen de la mañana del servidor («Ayer · N personas…») no cambia.

## Propuesto (espera a Parco)

2. Nombre de la pestaña: «Hoy» o «Del día» (la palabra de las fondas). Probar con 5 a 8
   fonderos reales: primer toque en «publica el de hoy» y «¿cuántos vieron tu menú?».
3. Números como frase («128 vieron tu menú», «3 te siguieron»): con fonderos reales.
