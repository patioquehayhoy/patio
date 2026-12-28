// Si la petición llega y la respuesta se pierde, reintentar manda el mismo id y el servidor
// reconoce que ya estaba: nada se duplica (auditoría sin red, 28 dic 2026).

/** UUID v4 hecho en el teléfono (Hermes no trae `crypto.randomUUID`). */
export function newId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random & 3) | 8).toString(16);
  });
}

/** Pasado este rato, mandar lo mismo ya cuenta como otro envío. */
const TTL = 30 * 60_000;
const attempts = new Map<string, { id: string; at: number }>();

/** ¿Ya se intentó mandar esto y no se supo que saliera? */
export function hasAttempt(key: string): boolean {
  const attempt = attempts.get(key);
  return !!attempt && Date.now() - attempt.at < TTL;
}

/** El id de este envío: el mismo al reintentar lo mismo. `key` lleva quién, dónde y qué. */
export function attemptId(key: string): string {
  if (hasAttempt(key)) return attempts.get(key)!.id;
  const id = newId();
  attempts.set(key, { id, at: Date.now() });
  return id;
}

/** Salió: lo siguiente es otro envío. */
export function settleAttempt(key: string): void {
  attempts.delete(key);
}
