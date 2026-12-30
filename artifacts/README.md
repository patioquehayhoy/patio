# Artifacts

- `patio-sistema.html`: el documento único de Patio. Ocho partes; las seis
  primeras, ordenadas como la HIG de Apple (16 dic 2026): Marca, Fundamentos
  (retícula, esquinas, íconos, materiales, movimiento, accesibilidad y
  escritura), Patrones (navegación, agrupación, gestos, respuesta y estados),
  Componentes (las piezas de la app), Producto (pantallas y flujos) y Piezas
  (inventario con estado). Luego Planes (qué es gratis, qué se paga y qué se
  gana) y Crecer (cómo llega la gente, compartir y quién trajo a quién), del
  29 dic 2026; la parte 8 la escribe
  `docs/design/planes-2026-12-29/libro_crecer.py`, que también saca las
  imágenes de las partes 7 y 8. Ábrelo en Chrome; se navega con las flechas del teclado, las
  rayitas de arriba y la vista de todas las páginas. Los teléfonos usan las
  medidas de `lib/theme.tsx`: si cambian ahí, cambian aquí. El número de
  página, el de cada sección y el sumario salen solos del orden de las
  páginas: para mover una, solo se cambia de lugar su `<section>` y su
  `data-part`.
- `img/`: la P en negro, en blanco y como ícono, que usa el documento; en
  `img/planes/` y `img/compartir/`, los teléfonos de las partes 7 y 8, que saca
  `docs/design/planes-2026-12-29/libro_pantallas.py`.

Las fuentes de prueba (Monument y Neue Montreal) se cargan desde
`assets/fonts/prueba/`, fuera de Git: el documento solo se ve completo en
la Mac que las tiene.

## Versiones anteriores

Las propuestas, comparativas y vistas previas anteriores (v2 a v4, tipografía,
giros, logo, paneles, planes y tarjetas de `docs/design/previews/`) se
borraron el 2026-11-11 al consolidarlas aquí. Siguen en el historial de Git:

```
git show 0590bc2:artifacts/propuesta-2026-11-07-v4.html > /tmp/v4.html
git ls-tree --name-only 0590bc2 artifacts/ docs/design/previews/
```
