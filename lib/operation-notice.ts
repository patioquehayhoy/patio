import { markClosedToday, unmarkClosedToday } from '@/lib/closed-days';
import { atHour, hourLabel } from '@/lib/horario';
import { attemptId, settleAttempt } from '@/lib/request-id';
import { supabase } from '@/lib/supabase';

// Avisos de operación (gratis, v4 §4): el dueño elige qué pasa hoy y, si hace
// falta, la hora; el servidor arma el mismo texto (supabase/functions/_shared/
// operation-notice.ts; una prueba compara las dos copias).
export type OperationKind = 'late' | 'early' | 'closed' | 'soldout' | 'fresh';

export const OPERATION_OPTIONS: { kind: OperationKind; label: string; needsTime: boolean; needsText?: boolean; defaultTime?: string }[] = [
  { kind: 'late', label: 'Abrimos tarde', needsTime: true, defaultTime: '20:00' },
  { kind: 'early', label: 'Cerramos temprano', needsTime: true, defaultTime: '16:00' },
  { kind: 'closed', label: 'Hoy no abrimos', needsTime: false },
  { kind: 'soldout', label: 'Se acabó', needsTime: false },
  // Por tandas (2026-11-21), hasta 3 al día; el aviso lo escribe el negocio (6 dic 2026).
  { kind: 'fresh', label: 'Escribir', needsTime: false, needsText: true },
];

/** «20:00» → «20:00»; «08:30» → «8:30»; «13:00» → «13:00». null si no es «HH:MM». */
export function operationHourLabel(hhmm: string): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hourLabel(hours * 60 + minutes);
}


/**
 * Un renglón (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md): 40 letras llegan completas
 * en la notificación cerrada de Android (3 de cada 4 teléfonos en México) y en la del iPhone.
 * Es el tope del aviso que escribe el negocio («Escribir», `fresh`) y del renglón de la
 * promoción. Nada se recorta: lo que pasa, el servidor lo rechaza (422) y la app dice cuánto
 * quitar. Los detalles de la promoción (opcionales, hasta 140) solo se ven en la ficha.
 */
export const NOTICE_LINE_MAX = 40;
export const FRESH_MAX = NOTICE_LINE_MAX;
export const PROMO_DETAILS_MAX = 140;

/** Como se guarda: espacios y saltos seguidos cuentan uno y las orillas no cuentan. */
export function cleanNoticeText(text?: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** Letras como las cuenta la base (`char_length`): un emoji cuenta una. */
export function noticeLetters(text?: string | null): number {
  return Array.from(cleanNoticeText(text)).length;
}

/** Cuántas letras sobran; 0 si cabe. */
export function lettersOver(text: string | null | undefined, max: number): number {
  return Math.max(0, noticeLetters(text) - max);
}

/** «1 letra» · «8 letras». */
export function lettersCount(count: number): string {
  return `${count} ${count === 1 ? 'letra' : 'letras'}`;
}

/** Lo que contesta el servidor (422) si el renglón no cabe. */
export function lineTooLongMessage(over: number): string {
  return `Tu aviso es de un renglón, hasta ${NOTICE_LINE_MAX} letras. Quita ${lettersCount(over)}.`;
}

/** Lo que contesta el servidor (422) si los detalles de la promoción no caben. */
export function detailsTooLongMessage(over: number): string {
  return `Los detalles son de hasta ${PROMO_DETAILS_MAX} letras. Quita ${lettersCount(over)}.`;
}

/**
 * «Escribir» lo escribe el negocio completo (Parco, 6 dic 2026: «Recién salió la sopa»,
 * «Ya hay agua de jamaica»). Llega tal cual: si pasa del renglón, se rechaza (7 dic 2026).
 */
export function freshNoticeText(text?: string | null): string | null {
  return cleanNoticeText(text) || null;
}

/** El botón apagado cuando sobra (como «Escribe tu aviso»): «Quita 1 letra» · «Quita 8 letras». */
export function removeLettersLabel(over: number): string {
  return `Quita ${lettersCount(over)}`;
}

/** Lo que oye VoiceOver cuando sobra: «1 letra de más» · «8 letras de más». */
export function lettersOverLabel(over: number): string {
  return `${lettersCount(over)} de más`;
}

/**
 * Dónde empieza lo que sobra en lo escrito tal cual (con sus espacios), para marcarlo en la
 * caja; null si cabe. Cuenta como se guarda: espacios seguidos valen uno y las orillas, nada.
 */
export function noticeOverflowStart(raw: string, max: number): number | null {
  let counted = 0;
  let gap = false;
  let index = 0;
  for (const char of raw) {
    if (/\s/.test(char)) gap = counted > 0;
    else {
      counted += gap ? 2 : 1;
      gap = false;
      if (counted > max) return index;
    }
    index += char.length;
  }
  return null;
}

/** «Hoy abrimos a las 20:00.» — «a la 1:00» en singular. null si falta la hora (o el texto de «Escribir»). */
export function operationNoticeText(kind: OperationKind, time?: string | null, text?: string | null): string | null {
  if (kind === 'closed') return 'Hoy no abrimos.';
  if (kind === 'soldout') return 'Se acabó lo de hoy.';
  if (kind === 'fresh') return freshNoticeText(text);
  const hour = time ? operationHourLabel(time) : null;
  if (!hour) return null;
  const [hours, minutes] = time!.split(':').map(Number);
  const at = atHour(hours * 60 + minutes);
  return kind === 'late' ? `Hoy abrimos ${at}.` : `Hoy cerramos ${at}.`;
}

export function timeFromDate(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function dateFromTime(hhmm: string): Date {
  const [hours, minutes] = hhmm.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return date;
}

/** ¿El aviso de este intento ya está guardado? Sin red no se sabe: false. */
async function noticeSaved(negocioId: string, requestId: string): Promise<boolean> {
  try {
    const { data } = await supabase.from('special_notices').select('id').eq('negocio_id', negocioId).eq('request_id', requestId).maybeSingle();
    return !!data;
  } catch {
    return false;
  }
}

/**
 * Manda un aviso con el id del intento: reintentar no lo publica dos veces, y si se perdió la
 * respuesta se pregunta antes de decir que falló. `delivered` es null cuando no se sabe a cuántos llegó.
 */
async function sendNotice(fn: string, negocioId: string, body: Record<string, unknown>, rejections: number[]): Promise<number | null> {
  const key = `${fn}:${new Date().toDateString()}:${JSON.stringify(body)}`;
  const requestId = attemptId(key);
  const { data, error } = await supabase.functions.invoke(fn, { body: { ...body, requestId } });
  if (!error) {
    settleAttempt(key);
    const delivered = (data as { delivered?: unknown } | null)?.delivered;
    return delivered === null ? null : Number(delivered ?? 0);
  }
  const context = 'context' in error ? (error as { context?: unknown }).context : null;
  if (context instanceof Response && rejections.includes(context.status)) {
    const response = await context.clone().json().catch(() => null);
    if (typeof response?.error === 'string' && response.error.trim() && context.status !== 403) throw new Error(response.error.slice(0, 200));
  } else if (await noticeSaved(negocioId, requestId)) {
    settleAttempt(key);
    return null;
  }
  throw new Error('No pudimos enviar el aviso. Inténtalo otra vez.');
}

export async function sendOperationNotice(negocioId: string, kind: OperationKind, time: string | null, text?: string | null): Promise<{ delivered: number | null }> {
  const delivered = await sendNotice('send-operation-notice', negocioId, { fonditaId: negocioId, kind, time, ...(text ? { text } : {}) }, [400, 403, 422, 429]);
  // «Hoy no abrimos»: hoy no cuenta como día sin publicar (lib/local-reminders.ts).
  if (kind === 'closed') await markClosedToday().catch(() => {});
  return { delivered };
}

/**
 * La promoción en dos partes (7 dic 2026): `text`, el renglón (40) que llega en la notificación;
 * `details`, opcionales (140), solo para la ficha. `image` es la foto elegida en el teléfono: se
 * sube en cada intento, pero el intento es el mismo.
 */
export async function sendPromoNotice(negocioId: string, text: string, details: string | null, image: string | null, upload: () => Promise<string | null>): Promise<void> {
  const key = `promo:${new Date().toDateString()}:${JSON.stringify([negocioId, text, details, image])}`;
  const requestId = attemptId(key);
  const imagePath = await upload();
  const { error } = await supabase.functions.invoke('send-special-notice', {
    body: { fonditaId: negocioId, text, requestId, ...(details ? { details } : {}), ...(imagePath ? { imagePath } : {}) },
  });
  if (error) {
    const context = 'context' in error ? (error as { context?: unknown }).context : null;
    if (context instanceof Response && [400, 402, 422, 429].includes(context.status)) {
      const response = await context.clone().json().catch(() => null);
      if (typeof response?.error === 'string' && response.error.trim()) throw new Error(response.error.slice(0, 200));
    }
    if (!(await noticeSaved(negocioId, requestId))) throw new Error('No pudimos enviar el aviso. Inténtalo otra vez.');
  }
  settleAttempt(key);
}

/**
 * «Sí abro hoy» (Parco, 28 dic 2026): quita de tu ficha el «Hoy no abrimos» de hoy (RPC `reopen_today`) y el
 * día vuelve a contar como abierto. La notificación que ya llegó no se borra: lo que ven es el menú que publiques.
 */
export async function reopenToday(negocioId: string | null): Promise<void> {
  if (negocioId) {
    const { error } = await supabase.rpc('reopen_today', { target: negocioId });
    if (error) throw new Error('No pudimos quitar el aviso. Inténtalo otra vez.');
  }
  await unmarkClosedToday();
}
