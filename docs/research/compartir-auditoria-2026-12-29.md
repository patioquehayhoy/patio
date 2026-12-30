# Compartir e invitar: cómo lo hacen las apps grandes (29 dic 2026)

Cada dato lleva su fuente. «[sin verificar]» = no lo pude confirmar y no se usa como base. «Revisé» = pedí la página pública hoy y leí su código; no probé en un teléfono.

**Urgente:** Firebase Dynamic Links se apaga el **11 de enero de 2027**, en 13 días. No usarlo. [Firebase](https://firebase.google.com/support/dynamic-links-faq)

## 1. Lo que ve quien recibe el enlace en WhatsApp

La tarjeta sale de etiquetas **Open Graph**: renglones ocultos de la página que dicen qué título, texto e imagen mostrar.

| Qué necesita | Regla | Fuente |
|---|---|---|
| Título, texto y dirección | `og:title`, `og:description`, `og:url`, no vacíos, en el `<head>`, dentro de los primeros 300 KB | [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/) |
| Imagen | `og:image` con dirección completa, menos de 600 KB, 300 px de ancho o más, proporción 4:1 o menor | [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/) |
| Largo | Título: máximo 2 renglones. Texto: 1 o 2; bastan 80 caracteres | [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/) |
| Dirección limpia | `og:url` sin datos de sesión, de quién lo manda ni contadores | [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/) |
| Imagen grande en Facebook | Ideal 1200×630 (1.91:1); mínimo 200×200; máximo 8 MB | [Meta, imágenes](https://developers.facebook.com/docs/sharing/webmasters/images/) |
| Caché | La imagen se guarda por su dirección: si cambia, hay que darle una dirección nueva | [Meta](https://developers.facebook.com/docs/sharing/webmasters/) |
| Estándar | Básicas: `og:title`, `og:type`, `og:image`, `og:url` | [ogp.me](https://ogp.me/) |

- WhatsApp no publica ahí una regla sobre mostrar el dominio. Que se vea `patiosabe.com` en la tarjeta: [sin verificar].
- Que WhatsApp solo vuelva tocables los `https`: es la premisa de Patio; [sin verificar] en fuente oficial.

## 2. Qué pasa al tocar el enlace

**Universal Link** (Apple) y **App Link** (Android): un enlace `https` normal que abre la app si está instalada. El dominio publica un archivo que comprueba que la app es suya.

| Caso | iPhone | Android |
|---|---|---|
| Con app | Abre la app sin pasar por el navegador ([Apple](https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content)) | Abre la app sin preguntar cuál usar ([Android](https://developer.android.com/training/app-links/about)) |
| Sin app | Abre la página en el navegador (misma fuente) | Igual (misma fuente) |
| En Expo | `ios.associatedDomains` + archivo `apple-app-site-association` + build nuevo ([Expo](https://docs.expo.dev/linking/ios-universal-links/)) | `intentFilters` con `autoVerify` + `assetlinks.json` + build nuevo ([Expo](https://docs.expo.dev/linking/android-app-links/)) |

En iPhone, la página puede mostrar además la franja de Apple para bajar la app. [Expo](https://docs.expo.dev/linking/ios-universal-links/)

**Ejemplos que revisé**

| App | Qué entrega sin la app |
|---|---|
| Instagram, [perfil público](https://www.instagram.com/instagram/) | Página con título, seguidores y publicaciones en la tarjeta; imagen chica (150×150). Publica sus [archivo de Apple](https://instagram.com/.well-known/apple-app-site-association) y [de Android](https://instagram.com/.well-known/assetlinks.json) |
| Spotify, [una canción](https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC) | Tarjeta con canción, artista y portada 640×640, y dirección para abrir la app. [Archivo de Apple](https://open.spotify.com/.well-known/apple-app-site-association) |
| TikTok, [un perfil](https://www.tiktok.com/@tiktok) | Tarjeta con nombre, seguidores y foto 720×720. El dominio corto [vm.tiktok.com](https://vm.tiktok.com/.well-known/apple-app-site-association) también tiene archivo de Apple. Un enlace corto real: [sin verificar] |
| Google Maps, [un lugar](https://www.google.com/maps/place/Z%C3%B3calo/@19.4326,-99.1332,17z) | A WhatsApp: imagen de mapa 900×900, con título genérico «Google Maps» en la dirección que probé. Se comparte con el botón Compartir del lugar ([ayuda](https://support.google.com/maps/answer/144361?hl=es-419&co=GENIE.Platform%3DAndroid)) |

## 3. Que la invitación sobreviva a la instalación

**Deferred deep link** (enlace diferido): la persona no tiene la app, la instala, y al abrirla la app sabe de qué enlace venía.

| Camino | Qué hace | Pasos en Expo | Costo publicado |
|---|---|---|---|
| Play Install Referrer (solo Android) | El enlace a la tienda lleva `&referrer=CÓDIGO` ([Google](https://developer.android.com/games/playgames/native-pc/install_referrer)); la app lo lee, disponible 90 días ([Google](https://developer.android.com/google/play/installreferrer/library)) | `Application.getInstallReferrerAsync()` ([Expo](https://docs.expo.dev/versions/latest/sdk/application/)): agregar `expo-application`, build, leer una vez | Sin SDK de terceros |
| Branch | Android e iPhone. En iPhone usa **NativeLink**: pasa el dato por el portapapeles, y puede salir el aviso de pegado ([Branch](https://help.branch.io/developer-hub/docs/react-native-advanced-features)) | SDK + plugin (lo mantiene la comunidad) + llaves + dominios + build ([Branch](https://help.branch.io/developer-hub/docs/react-native-expo-integration)); NativeLink pide activarlo | El diferido es parte de su paquete «Engagement»; precio no revisado |
| AppsFlyer OneLink | Un enlace que manda a la tienda y abre el destino al primer arranque ([AppsFlyer](https://dev.appsflyer.com/hc/docs/dl_getting_started)) | Cuenta, dominio OneLink, plugin y código nativo manual en Android ([AppsFlyer](https://dev.appsflyer.com/hc/docs/rn_expodeeplinkintegration)) | No revisado |
| Adjust | Sus enlaces difieren solos ([Adjust](https://help.adjust.com/en/article/deep-links)) | [sin verificar] | No revisado |
| Código a mano | La persona escribe las 6 letras | Ya existe en Patio | Cero; depende de que lo escriba |

- Universal Links y App Links solos **no** difieren: sin app, abren la página.
- Google recomienda, si solo importan las apps ya instaladas, usar Universal Links y App Links. [Firebase](https://firebase.google.com/support/dynamic-links-faq)
- Un equivalente de Apple al Install Referrer: no lo encontré; [sin verificar].

## 4. Invitar y premiar

**Cómo se llama y dónde vive**

| App | Nombre y lugar | Fuente |
|---|---|---|
| Instagram | Perfil → Menú → **«Seguir e invitar a amigos»** | [Ayuda](https://help.instagram.com/1542122179895279) |
| WhatsApp | Ajustes → **«Invitar a un amigo»** (por SMS o «Compartir enlace»); también «Invitar a WhatsApp» al crear un chat. La tarjeta muestra el nombre de quien invita | [Ayuda](https://faq.whatsapp.com/1183494482518500/?locale=es_LA&cms_platform=android) |
| Facebook | Invita a algo concreto: en un grupo, **«+ Invitar»** bajo la portada | [Ayuda](https://www.facebook.com/help/162550990475119) |
| TikTok | Nombre de la fila, lugar y premios: [sin verificar] | — |

**Programas con premio**

| App | Gana quien invita | Gana el invitado | Cuándo cuenta | Cómo lo dice / estado |
|---|---|---|---|---|
| Uber ([ayuda](https://help.uber.com/en/riders/article/refer-a-friend-program?nodeId=4d918571-17ab-4d8f-8967-2be24bea8800)) | Premio a su cuenta | La página no lo dice | Primer viaje, con el código puesto antes de pedirlo | Por tiempo limitado y solo para quien recibió el correo. Montos hoy en México: [sin verificar] |
| Uber México, 2017 ([blog](https://www.uber.com/mx/es/blog/codigo-para-referir/)) | $50 por persona (quien invita: socio) | Descuento en 3 viajes, hasta $50 cada uno | Código al registrarse y primer viaje | Antiguo; no usar los montos |
| DiDi Food México ([blog](https://web.didiglobal.com/mx/food/blog/beneficios-app-didi-food/)) | Descuentos en viajes y comidas | No lo dice | Primer pedido del amigo | **«Comparte y gana»**, en el menú |
| DiDi pasajero | [sin verificar] (la página de [referidos](https://web.didiglobal.com/mx/centro-de-ayuda/como-referir-amigos/) es de conductores) | — | — | — |
| Rappi México | [sin verificar] | — | — | No abrí términos vigentes |
| Airbnb ([invitar](https://www.airbnb.com/invite)) | Nada: cerrado | Cupones ya enviados valen hasta vencer | — | «The referrals program is no longer open» |
| Duolingo | Premio por invitar: [sin verificar]; no hallé página oficial | — | — | — |

## 5. Presumir un logro

| App | Qué se gana | En el perfil público | ¿Automático? | Para compartir |
|---|---|---|---|---|
| Google Local Guides ([ayuda](https://support.google.com/local-guides/answer/6225851?hl=es-419)) | 10 niveles por puntos (reseña 10, foto 5, lugar 15) | Insignia desde nivel 4 (250 puntos), junto a sus aportes | Los puntos se suman solos, hasta 24 h | No lo dice |
| Duolingo ([logros](https://blog.duolingo.com/achievement-badges/)) | Logros por hitos y récords propios | Juntos en el perfil, «como trofeos en un estante» | Todo indica que sí; no lo dice tal cual | Tarjeta para guardar o publicar en hitos de racha, con animación ([blog](https://blog.duolingo.com/streak-milestone-design-animation/)) |
| Strava ([vitrina](https://support.strava.com/en-us/articles/15402068-the-strava-trophy-case)) | Insignia por completar retos | Las 4 más recientes | La página no lo dice | En web, a X. Resumen anual: cada escena a Instagram o TikTok ([ayuda](https://support.strava.com/en-us/articles/15401959-how-do-i-view-my-year-in-sport)) |
| Yelp Elite ([ayuda](https://www.yelp-support.com/article/What-is-Yelps-Elite-Squad?l=en_US)) | Insignia; oro a los 5 años, negra a los 10 | Insignia de color en el perfil | **No**: un consejo revisa y la entrega, normalmente en enero ([blog](https://blog.yelp.com/community/welcome-to-the-elite-squad-faqs/)) | Invitan a eventos |
| Spotify Wrapped ([ayuda](https://support.spotify.com/us/article/spotify-wrapped/)) | Resumen del año | No aplica | Sale de lo escuchado | Publicar directo, copiar enlace o bajar las imágenes |

## Lo que esto le dice a Patio

Son propuestas mías a partir de lo de arriba; las decisiones son del dueño.

1. **Un solo tipo de enlace `https://patiosabe.com/…`** para menú, lugar, lista e invitación: con app abre ahí; sin app, la página. [Apple](https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content), [Android](https://developer.android.com/training/app-links/about)
2. **La tarjeta es el anuncio.** Título = nombre del lugar; texto de ~80 caracteres = lo de hoy; imagen propia de 1200×630 y menos de 600 KB. Dirección nueva de imagen cada día, para que no salga el menú de ayer. [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/), [Meta](https://developers.facebook.com/docs/sharing/webmasters/)
3. **La página sin app muestra el menú**, no solo dos botones de tienda, como el perfil de Instagram o la canción de Spotify. Botón: abrir o bajar Patio. [Android](https://developer.android.com/training/app-links/about)
4. **Quién trajo a quién:** el código viaja en el enlace y se ve en la página. Android lo recoge solo con el Install Referrer. En iPhone, empezar con el código a mano (con botón de copiar) y medir cuántos lo escriben antes de meter Branch. Poner `og:url` sin el código. [Google](https://developer.android.com/games/playgames/native-pc/install_referrer), [Branch](https://help.branch.io/developer-hub/docs/react-native-advanced-features), [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/)
5. **La invitación cuenta cuando pasa algo real**, como el primer viaje en Uber o el primer pedido en DiDi Food. En Patio: el primer menú publicado. [Uber](https://help.uber.com/en/riders/article/refer-a-friend-program?nodeId=4d918571-17ab-4d8f-8967-2be24bea8800), [DiDi](https://web.didiglobal.com/mx/food/blog/beneficios-app-didi-food/)
6. **Invitar con nombre propio:** la tarjeta dice quién invita, como WhatsApp. [WhatsApp](https://faq.whatsapp.com/1183494482518500/?locale=es_LA&cms_platform=android)
7. **Una fila fija de invitar** en el menú del perfil, con verbo claro («Seguir e invitar a amigos», «Comparte y gana»). [Instagram](https://help.instagram.com/1542122179895279), [DiDi](https://web.didiglobal.com/mx/food/blog/beneficios-app-didi-food/)
8. **Celebrar al Fundador en el momento**, con tarjeta vertical para historias y estado de WhatsApp que se pueda publicar o guardar sin salir. [Duolingo](https://blog.duolingo.com/streak-milestone-design-animation/), [Spotify](https://support.spotify.com/us/article/spotify-wrapped/)
9. **Insignia Fundador visible en el perfil público y automática** si la regla se puede contar (como los puntos de Local Guides). Revisión a mano solo si hay juicio, como Yelp. [Local Guides](https://support.google.com/local-guides/answer/6225851?hl=es-419), [Yelp](https://blog.yelp.com/community/welcome-to-the-elite-squad-faqs/)
10. **Orden de trabajo:** primero dominio, página y enlaces; después el diferido. El cambio de app necesita build nuevo. [Expo](https://docs.expo.dev/linking/ios-universal-links/)

## Fuentes verificadas

- https://developers.facebook.com/docs/whatsapp/link-previews/
- https://developers.facebook.com/docs/sharing/webmasters/ · https://developers.facebook.com/docs/sharing/webmasters/images/
- https://ogp.me/
- https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content (leída por su versión de datos `/tutorials/data/…json`)
- https://developer.android.com/training/app-links/about · https://developer.android.com/google/play/installreferrer/library · https://developer.android.com/games/playgames/native-pc/install_referrer
- https://docs.expo.dev/linking/ios-universal-links/ · https://docs.expo.dev/linking/android-app-links/ · https://docs.expo.dev/versions/latest/sdk/application/
- https://firebase.google.com/support/dynamic-links-faq
- https://help.branch.io/developer-hub/docs/react-native-expo-integration · https://help.branch.io/developer-hub/docs/react-native-advanced-features
- https://dev.appsflyer.com/hc/docs/dl_getting_started · https://dev.appsflyer.com/hc/docs/rn_expodeeplinkintegration · https://help.adjust.com/en/article/deep-links
- https://help.instagram.com/1542122179895279 · https://faq.whatsapp.com/1183494482518500/ · https://www.facebook.com/help/162550990475119
- https://help.uber.com/en/riders/article/refer-a-friend-program · https://www.uber.com/mx/es/blog/codigo-para-referir/
- https://web.didiglobal.com/mx/food/blog/beneficios-app-didi-food/ · https://web.didiglobal.com/mx/centro-de-ayuda/como-referir-amigos/
- https://www.airbnb.com/invite
- https://support.google.com/local-guides/answer/6225851 · https://support.google.com/maps/answer/144361
- https://blog.duolingo.com/achievement-badges/ · https://blog.duolingo.com/streak-milestone-design-animation/
- https://support.strava.com/en-us/articles/15402068-the-strava-trophy-case · https://support.strava.com/en-us/articles/15401959-how-do-i-view-my-year-in-sport
- https://www.yelp-support.com/article/What-is-Yelps-Elite-Squad · https://blog.yelp.com/community/welcome-to-the-elite-squad-faqs/
- https://support.spotify.com/us/article/spotify-wrapped/
- Páginas y archivos revisados en la sección 2: instagram.com, open.spotify.com, tiktok.com, vm.tiktok.com, google.com/maps

TikTok, agregar contactos: solo vi el resumen del buscador de [su ayuda](https://support.tiktok.com/en/using-tiktok/followers-and-following/finding-friends-from-your-contacts); la página no cargó.
