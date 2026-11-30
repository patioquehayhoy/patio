# Artifacts

- `patio-sistema.html`: el documento único de Patio. Cuatro partes: Marca
  (brand book), Interfaz (el sistema de la app, 28 y 29 nov 2026), Producto
  (pantallas y flujos) y Piezas (inventario con estado). Ábrelo en Chrome;
  se navega con las flechas del teclado y la vista de todas las páginas.
  Los teléfonos usan las medidas de `lib/theme.tsx`: si cambian ahí, cambian
  aquí. El número de página se pone solo.
- `img/`: la P en negro, en blanco y como ícono, que usa el documento.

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
