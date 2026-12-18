// Qué dice la ficha de los pagos (Parco, 17 dic 2026), en el centro del renglón de datos y con
// palabra: el efectivo se da por hecho (toda fonda, taquería y puesto lo acepta), así que solo va
// lo que cambia la decisión: «Tarjeta», «Transferencia», «Tarjeta y transferencia» o «Solo
// efectivo». Nunca «Sin efectivo»: un negocio que no marcó efectivo casi siempre lo olvidó.
// Si el negocio puso su cuenta, dice lo mismo y lleva la flecha: «Transferencia ⌄» o «Tarjeta y
// transferencia ⌄» se toca para desplegar la cuenta ahí mismo, como el horario. El renglón
// nombra cómo se paga (un dato, como la hora); la única acción, «Copiar», va en la caja (Parco y
// Codex, 18 dic 2026; antes decía «Transferir»). Sin íconos: con la palabra cabe y se entiende
// mejor (Jev: los íconos solos, 20 a 38 %).
// Jev (docs/research/jev-pagos-que-mostrar-2026-12-17.json): negocios 56 % sin el efectivo;
// saber que es «solo efectivo» sirve 2.9 de 4; las marcas de tarjeta, 1.9 (no van).

export type PaymentSummary = { label: string; opensAccount: boolean };

export function paymentSummary(payments: readonly string[], hasAccount: boolean): PaymentSummary | null {
  const card = payments.includes('Tarjeta');
  // La cuenta solo llega si el negocio marcó transferencia (`lib/patios.ts`); aun así, con cuenta
  // se puede transferir.
  const transfer = payments.includes('Transferencia') || hasAccount;
  const opensAccount = hasAccount;
  if (card && transfer) return { label: 'Tarjeta y transferencia', opensAccount };
  if (card) return { label: 'Tarjeta', opensAccount: false };
  if (transfer) return { label: 'Transferencia', opensAccount };
  if (payments.includes('Efectivo')) return { label: 'Solo efectivo', opensAccount: false };
  return null;
}

/** Lo que dice VoiceOver del renglón: todo lo que acepta, también el efectivo. */
export function paymentsSpoken(payments: readonly string[]): string {
  const names = payments.map((payment) => payment.toLowerCase());
  if (!names.length) return '';
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
  return `Acepta ${list}`;
}
