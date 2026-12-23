/**
 * Cuántas veces cambió en este teléfono un menú o una carta (publicar, actualizar, «Se acabó»,
 * programar, borrar). Lo que una pantalla recuerda para abrir de una vez (tu ficha en Mi Patio al
 * cambiar de pestaña, 23 dic 2026) solo vale si nada cambió desde que se leyó: así nunca se ve un
 * menú viejo. Lo llaman las funciones que escriben menús (`lib/db.ts`, el de desarrollo y Menús).
 */
let version = 0;

export function menuChanged(): void {
  version += 1;
}

export function menuVersion(): number {
  return version;
}
