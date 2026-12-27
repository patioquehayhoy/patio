# Letra editorial de Patio: criterio con fuente — 27 dic 2026

Propuesta en revisión: Neue Montreal + Editorial New (Pangram). No cambia nada hasta que Parco la apruebe.
Still: `docs/design/letra-editorial-2026-12-27.png` (generador `docs/design/editorial-2026-12-27/editorial.py`).

Cada regla dice de dónde sale. Si la fuente la contradice, se corrigió. Si ninguna fuente la respalda, dice
«decisión de Patio».

Fuentes leídas el 27 dic 2026:
- Matthew Butterick, *Practical Typography*: [mixing fonts], [line spacing], [headings], [bold or italic] y
  [centered text].
- Apple, Human Interface Guidelines, Typography (versión JSON de developer.apple.com).

No se pudieron leer Material 3 (la página no carga sin JavaScript) ni la ficha de Editorial New en Pangram (error 429).

| # | Regla | Fuente | Qué dice |
|---|---|---|---|
| 1 | Dos familias y nada más | Butterick, mixing fonts · Apple | «Most documents can tolerate a second font. Few can tolerate a third.» Apple: «Minimize the number of typefaces you use». |
| 2 | Cada letra con un solo papel: Editorial New en los titulares, Neue Montreal en todo lo que se usa (menú, precios, datos, botones, @, instrucciones) | Butterick, mixing fonts | «Font mixing is most successful when each font has a consistent role». **Qué papel le toca a cada una es decisión de Patio.** Butterick aclara que no es ley mezclar serif con sans, y Apple no le asigna papel a la serif. |
| 3 | Jerarquía por papel, peso y aire, sin una proporción fija de tamaño | Apple · Butterick, headings | Apple: «Adjust font weight, size, and color… to help people visualize hierarchy»; en sus estilos, Headline y Body tienen el mismo tamaño. Butterick: agrandar el título «just a little»; «The best way to emphasize a heading is by putting space above and below». **Corregido:** el «titular al doble» de la primera versión no tiene fuente y se quitó. |
| 4 | Interlineado de 1.22 en los titulares y de 1.33 en el texto | Apple · Butterick, line spacing | Apple: Large Title 32/39 (1.22) y Body 15/20 (1.33); «avoid tight leading» con tres renglones o más. Butterick: texto entre 120 y 145 %. **Corregido:** el 1.04–1.1 de la primera versión no tiene fuente; queda el 1.22 que ya pide CLAUDE.md. |
| 5 | Itálica poca, solo en la serif | Butterick, bold or italic | «use bold and italic as little as possible»; con serif, «use italic for gentle emphasis»; con sans, «skip italic». Por eso «sabe.» va en itálica de Editorial New y Neue Montreal no lleva itálica. |
| 6 | Todo a una orilla; al centro, solo el cierre | Butterick, centered text · headings | «Centered text is overused.» «Whole text blocks should not be centered.» En títulos: «Don't center». |
| 7 | La serif no baja de 30 en la app | Decisión de Patio | Sin fuente. Sale de la regla 2: en la app, lo chico es interfaz y va en Neue Montreal. No es una limitación de Editorial New, que sirve también para texto corrido. |

Lo que esto reabre en `CLAUDE.md`, si Parco lo aprueba:
- «`Fonts.brand` (Monument) para identidad ≥ 20pt». Pasaría a Editorial New, solo en los titulares de la regla 2.
- Los títulos de grupo y del menú se quedan en Neue Montreal.

[mixing fonts]: https://practicaltypography.com/mixing-fonts.html
[line spacing]: https://practicaltypography.com/line-spacing.html
[headings]: https://practicaltypography.com/headings.html
[bold or italic]: https://practicaltypography.com/bold-or-italic.html
[centered text]: https://practicaltypography.com/centered-text.html
