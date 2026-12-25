// Lo que la persona iba a hacer cuando Patio le pidió entrar (Parco y Jev, 24 dic 2026: la cuenta
// se pide en el momento en que sirve, 55 %, y casi nadie la quiere al abrir, 1 %). Al volver con
// su cuenta, sigue sola: compartir la lista abre la hoja y «Agregar al perfil» la pone. Si vuelve
// sin entrar, se olvida. Vive en memoria: si la app se cierra, se vuelve a tocar.

export type AfterSignIn = { kind: 'share-list' | 'list-on-profile'; id: string };

let pending: AfterSignIn | null = null;

export function rememberAfterSignIn(action: AfterSignIn): void {
  pending = action;
}

/** Si esto era lo pendiente, lo devuelve y lo olvida; sin cuenta, lo olvida igual. */
export function takeAfterSignIn(id: string, signedIn: boolean): AfterSignIn['kind'] | null {
  if (!pending || pending.id !== id) return null;
  const kind = pending.kind;
  pending = null;
  return signedIn ? kind : null;
}
