// Texto de los avisos de operación (gratis). Lo arma el servidor; la app tiene
// una copia idéntica para la vista previa (lib/operation-notice.ts, con prueba
// que compara las dos). Sin dependencias de Deno para poder probarlo en Node.

// 'fresh' (2026-11-21): «Recién salido: Bolillo.» para lo que sale por tandas.
export const OPERATION_KINDS = ['late', 'early', 'closed', 'soldout', 'fresh'] as const;
export type OperationKind = typeof OPERATION_KINDS[number];

/**
 * «20:00» → «8 pm»; «08:30» → «8:30 am»; «13:00» → «1 pm». Como `hourLabel` de
 * lib/horario.ts: el número y su am/pm con un espacio que no se parte.
 */
export function operationHourLabel(hhmm: string): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const meridiem = hours < 12 ? 'am' : 'pm';
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}\u00A0${meridiem}`;
}


/**
 * Un renglón (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md): 40 letras llegan completas
 * en la notificación cerrada de Android (3 de cada 4 teléfonos en México) y en la del iPhone.
 * Es el tope del aviso que escribe el negocio («Recién salido», `fresh`) y del renglón de la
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
 * «Recién salido» lo escribe el negocio completo (Parco, 6 dic 2026: «Recién salió la sopa»,
 * «Ya hay agua de jamaica»). Llega tal cual: si pasa del renglón, se rechaza (7 dic 2026).
 */
export function freshNoticeText(text?: string | null): string | null {
  return cleanNoticeText(text) || null;
}

/** «Hoy abrimos a las 8 pm.» — «a la 1 pm» en singular. null si falta la hora (o el texto de «Recién salido»). */
export function operationNoticeText(kind: OperationKind, time?: string | null, text?: string | null): string | null {
  if (kind === 'closed') return 'Hoy no abrimos.';
  if (kind === 'soldout') return 'Se acabó lo de hoy.';
  if (kind === 'fresh') return freshNoticeText(text);
  const hour = time ? operationHourLabel(time) : null;
  if (!hour) return null;
  const article = /^1[:\u00A0]/.test(hour) ? 'a la' : 'a las';
  return kind === 'late' ? `Hoy abrimos ${article} ${hour}.` : `Hoy cerramos ${article} ${hour}.`;
}
