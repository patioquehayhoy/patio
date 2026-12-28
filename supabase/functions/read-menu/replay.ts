// Una lectura cobrada no se pierde si la respuesta no llega (auditoría sin red, 28 dic 2026: M4).
// El teléfono manda un id por cada juego de fotos: el que lo pide primero lo aparta, y quien lo
// vuelve a pedir recibe lo ya leído sin que se cobre otra vez. Si la tabla no responde, se lee
// como antes.
import { HttpError } from '../_shared/http.ts';

const TABLE = 'ai_read_results';
/** Un apartado sin resultado más viejo que esto se quedó a medias (el servidor corta a los 100 s). */
const STALE_MS = 130_000;
const KEEP_MS = 24 * 60 * 60_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// deno-lint-ignore no-explicit-any
type Admin = { from: (table: string) => any };
export type Claim = { admin: Admin; userId: string; requestId: string };

/**
 * `result`: ya se había leído. `claim`: es tuya, léela y guárdala. Vacío: sin id o sin tabla.
 * Si otra petición la está leyendo, la espera hasta `until`.
 */
export async function claimRead(admin: Admin, userId: string, requestId: unknown, until: number, pause = 2_000): Promise<{ result?: unknown; claim?: Claim }> {
  if (typeof requestId !== 'string' || !UUID.test(requestId)) return {};
  const claim: Claim = { admin, userId, requestId };
  await admin.from(TABLE).delete().eq('user_id', userId).lt('created_at', new Date(Date.now() - KEEP_MS).toISOString());
  for (;;) {
    const { error } = await admin.from(TABLE).insert({ user_id: userId, request_id: requestId });
    if (!error) return { claim };
    if (error.code !== '23505') return {};
    const { data, error: readError } = await admin.from(TABLE).select('result, created_at')
      .eq('user_id', userId).eq('request_id', requestId).maybeSingle();
    if (readError) return {};
    if (data?.result) return { result: data.result };
    if (data && Date.now() - Date.parse(data.created_at) > STALE_MS) await releaseRead(claim);
    if (Date.now() >= until) throw new HttpError(503, 'Todavía la estamos leyendo. Inténtalo otra vez en un momento.');
    if (data) await new Promise((resolve) => setTimeout(resolve, pause));
  }
}

export async function saveRead({ admin, userId, requestId }: Claim, result: unknown): Promise<void> {
  const { error } = await admin.from(TABLE).update({ result }).eq('user_id', userId).eq('request_id', requestId);
  if (error) console.error('No se guardó la lectura', error.code);
}

/** No salió: el siguiente intento empieza de cero. */
export async function releaseRead({ admin, userId, requestId }: Claim): Promise<void> {
  await admin.from(TABLE).delete().eq('user_id', userId).eq('request_id', requestId);
}
