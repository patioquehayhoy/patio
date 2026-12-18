# ¿Cuánto miden los nombres? (17 dic 2026)

Pregunta de Parco: ¿ponemos límite al nombre del negocio y al usuario? Fuente principal:
DENUE de INEGI, Ciudad de México, todos los negocios de preparación de alimentos (SCIAN
7225), descarga masiva `denue_09_csv.zip`. 55,857 registros; quitando «sin nombre»,
cooperativas escolares, claves de sucursal y nombres que son solo el giro, quedan
**49,099 nombres propios**. El ancho se midió con la letra de la app (Neue Montreal
Semibold 15, la del nombre en la cabeza del post).

## Nombre del negocio (Patio ya limita a 30: `lib/fondita-name.ts` y la base)
- Mediana 19 letras; 75 % ≤ 24; 90 % ≤ 30; 95 % ≤ 34; 99 % ≤ 43.
- Más de 30: 8.7 %. Más de 40: 1.7 %.
- Por giro, los más largos: autoservicio y mariscos (14 % pasan de 30); tacos y tortas, los
  más cortos (6.7 %).
- Lo que pasa de 30 casi siempre trae el giro o la colonia pegados al nombre («Cocina
  Económica Las Delicias de Emmita», «Taquería Don Cornelio Pericoapa»).
- Google Maps (96 lugares de `menus-gmaps`): mediana 18, 11 de 96 pasan de 30, con
  emojis, comillas y la dirección entre paréntesis.
- Con 30 letras, el más ancho mide 244 px: en un lugar que sigues (299 px libres) cabe
  siempre en un renglón. Con «Seguir» al lado (~210 px) baja a dos renglones desde ~29
  letras: completo, nunca con «…».

## Usuario de una persona (Patio: 24, `lib/profile-handle.ts`; Instagram: 30)
- Cuentas de Instagram de fondas y restaurantes de CDMX (74 de `menus-gmaps/ig.json`):
  mediana 14, 90 % ≤ 21, la más larga 25.

## Nombre de una persona (Patio: nombre 40 y apellido 40, `app/perfil-comunidad.tsx`)
- En público se ve «Nombre I.» (`publicNameFrom`), así que el apellido no pesa.
