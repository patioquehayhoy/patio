import { supabase } from './supabase';

export type ReportTarget = 'review' | 'profile' | 'patio' | 'collection' | 'comment' | 'notice_comment';
export type ReportReason = 'spam' | 'abuse' | 'inaccurate' | 'other';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireUserId() {
  // La sesión vive en el teléfono: sin señal no es «sin cuenta» (auditoría sin red, A22).
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.is_anonymous) throw new Error('Inicia sesión para continuar.');
  return user.id;
}

export async function reportContent(targetType: ReportTarget, targetId: string, reason: ReportReason, details = '') {
  if (!UUID.test(targetId) || !['review', 'profile', 'patio', 'collection', 'comment', 'notice_comment'].includes(targetType) ||
      !['spam', 'abuse', 'inaccurate', 'other'].includes(reason)) throw new Error('Este contenido no está disponible.');
  const reporterId = await requireUserId();
  const report = { reporter_id: reporterId, target_type: targetType, target_id: targetId, reason, details: details.trim().slice(0, 500) };
  let { data, error } = await supabase.from('content_reports').insert(report).select('id').single();
  // Ya estaba (un reintento, o se perdió la respuesta): el reporte abierto cuenta como enviado.
  if (error) ({ data } = await supabase.from('content_reports').select('id').match({ ...report, status: 'open' }).limit(1).maybeSingle());
  if (!data) throw new Error('No pudimos enviar el reporte. Inténtalo otra vez.');
  // Aviso a soporte de mejor esfuerzo: el reporte ya quedó guardado.
  void supabase.functions.invoke('notify-content-report', { body: { reportId: data.id } }).catch(() => {});
}

export async function blockUser(userId: string) {
  if (!UUID.test(userId)) throw new Error('Este perfil no está disponible.');
  const blockerId = await requireUserId();
  if (blockerId === userId) throw new Error('No puedes bloquear tu propia cuenta.');
  const { error } = await supabase.from('blocked_users').insert({ blocker_id: blockerId, blocked_user_id: userId });
  if (error && error.code !== '23505') throw new Error('No pudimos bloquear esta cuenta. Inténtalo otra vez.');
}

export type BlockedProfile = { user_id: string; display_name: string | null };

export async function getBlockedUsers(): Promise<BlockedProfile[]> {
  await requireUserId();
  const { data, error } = await supabase.rpc('get_blocked_profiles');
  if (error) throw new Error('No pudimos cargar las cuentas bloqueadas.');
  return data ?? [];
}

export async function unblockUser(userId: string) {
  const blockerId = await requireUserId();
  const { error } = await supabase.from('blocked_users').delete().eq('blocker_id', blockerId).eq('blocked_user_id', userId);
  if (error) throw new Error('No pudimos desbloquear esta cuenta. Inténtalo otra vez.');
}

// El servidor rechaza textos públicos con insultos o lenguaje ofensivo
// (filtro de contenido, Apple 1.2) y cambios de nombre de más (dos cada 14
// días). Las pantallas muestran estas frases en lugar de un error genérico.
export const CONTENT_REJECTED_MESSAGE = 'Patio no permite insultos ni lenguaje ofensivo. Cambia esas palabras para publicar.';
export const NAME_CHANGE_LIMIT_MESSAGE = 'Ya cambiaste el nombre dos veces en los últimos 14 días. Podrás cambiarlo otra vez después.';
export const TYPE_CHANGE_LIMIT_MESSAGE = 'Ya cambiaste el tipo de lugar dos veces en los últimos 14 días. Podrás cambiarlo otra vez después.';
// Solo el nombre idéntico al de una marca registrada (migración 20261124090000):
// «Samborcito» o «Starbucksito» sí se pueden usar.
export const RESERVED_NAME_MESSAGE = 'Ese nombre ya es de una marca registrada. Prueba con otro. Si trabajas ahí, pide que te inviten a su equipo.';
// @usuario y «Sobre ti» (migración 20261203090000).
export const HANDLE_TAKEN_MESSAGE = 'Ese usuario ya está en uso. Elige otro.';
export const HANDLE_INVALID_MESSAGE = 'Usa de 3 a 24 letras, números, punto o guion bajo, sin punto al principio ni al final.';
export const BIO_LINK_MESSAGE = 'Quita el enlace de «Sobre ti»: ahí va solo texto.';

function errorText(error: unknown): string {
  if (!error || typeof error !== 'object') return String(error ?? '');
  const { message, details, hint } = error as { message?: unknown; details?: unknown; hint?: unknown };
  return [message, details, hint].filter((part) => typeof part === 'string').join(' ');
}

export function isContentRejected(error: unknown): boolean {
  return errorText(error).includes('CONTENT_REJECTED');
}

export function isNameChangeLimited(error: unknown): boolean {
  return errorText(error).includes('NAME_CHANGE_LIMIT');
}

export function isReservedName(error: unknown): boolean {
  return errorText(error).includes('RESERVED_NAME');
}

/**
 * ¿El nombre es idéntico al de una marca registrada? Se pregunta al escribir
 * el nombre; si la consulta falla, se deja seguir y el servidor decide al
 * guardar.
 */
export async function checkReservedName(name: string): Promise<boolean> {
  if (!name.trim()) return false;
  try {
    const { data, error } = await supabase.rpc('nombre_reservado', { p_nombre: name });
    return !error && data === true;
  } catch {
    return false;
  }
}

/** Frase para la persona según lo que respondió el servidor, o `fallback`. */
export function writeErrorMessage(error: unknown, fallback: string): string {
  if (isContentRejected(error)) return CONTENT_REJECTED_MESSAGE;
  if (isNameChangeLimited(error)) return NAME_CHANGE_LIMIT_MESSAGE;
  if (isReservedName(error)) return RESERVED_NAME_MESSAGE;
  const text = errorText(error);
  if (text.includes('user_profiles_handle_key')) return HANDLE_TAKEN_MESSAGE;
  if (text.includes('user_profiles_handle_format')) return HANDLE_INVALID_MESSAGE;
  if (text.includes('BIO_LINK')) return BIO_LINK_MESSAGE;
  return fallback;
}
