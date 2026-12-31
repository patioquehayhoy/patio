# PatioGiros

Giros que Ionicons no trae, con la misma línea que Ionicons (1.5 en retícula
de 24, equivalente a 32 en 512). Se empaquetan como fuente
(`assets/fonts/PatioGiros.ttf`) para no agregar dependencias nativas.

| Archivo | Origen | Licencia |
|---|---|---|
| `jugos.svg` | piezas de Ionicons: vaso de `fast-food-outline` + manzana de `nutrition-outline`, con línea de nivel | MIT (Ionic) |
| `tacos.svg` | Flaticon (Freepik), icono 10305288, vectorizado y sin las pecas; elegido con Jev (2A); trazo ajustado por Alejandro (2026-10-26) | Licencia Flaticon con atribución. El crédito salió de Ayuda (Parco, 31 dic 2026): antes del lanzamiento, Flaticon Premium o un taco dibujado por Patio |
| `elotes.svg` | Hugeicons `corn` | MIT (Hugeicons) |
| `postres.svg` | Hugeicons `cheese-cake-01` (elegida con Jev entre dos rebanadas) | MIT (Hugeicons) |
| `botanas.svg` | IconPark `popcorn`, trazo 3 en retícula de 48 | Apache 2.0 (ByteDance) |
| `mipatio.svg`, `mipatiofilled.svg` | Ícono de la pestaña Mi Patio (puestito con piso), copia de `assets/icons/mi-patio*.svg`. En fuente para que no parpadee al cambiar de pestaña | Propia |
| `fondita.svg` | Olla con tapa dibujada para Patio en la retícula de Ionicons (2026-11-02); la tiendita queda para Mi Patio | Propia |

Regenerar: expandir trazos con `picosvg NAME.svg > NAME.pico.svg` (el relleno de
`mipatiofilled` usa una máscara para las rayas del toldo, que picosvg ignora:
restarlas con `skia-pathops`) y correr
`scripts/design/build-patio-giros-font.py <dir> assets/fonts/PatioGiros.ttf "$(cat codepoints.json)"`.
Al cambiar los glifos, cambiar también el nombre de la familia en el script y en
`components/business-category-icon.tsx` para que el teléfono no use la versión en caché.
