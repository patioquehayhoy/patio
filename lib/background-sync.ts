import { refreshPushDevice } from './community-notifications';
import { refreshFlags } from './flags';
import { claimPendingInvite } from './invites';
import { syncSharedCollections } from './collections';
import { syncFollows } from './favorites';
import { syncSavedLists } from './saved-lists';
import { flushPlaceOutbox } from './place-outbox';
import { flushOutbox } from './sync-outbox';
import { resendPendingVisits } from './visits';

const FULL_SYNC_MS = 10 * 60_000;
let lastFull = 0;

/**
 * Al abrir Patio, al volver a ella y al entrar a una cuenta (app/_layout.tsx):
 * sale lo pendiente (seguir, «me gusta», visitas, cambios de tus listas, el código de una
 * invitación), lo que
 * sigues y las listas que guardaste se ponen al día
 * con tu cuenta y este teléfono queda listo para sus avisos. En segundo plano y
 * sin preguntar nada; lo que falle se reintenta la próxima vez.
 */
export function syncInBackground(force = false): void {
  void flushOutbox();
  void flushPlaceOutbox().catch(() => {});
  // El código de una invitación que llegó antes que la cuenta (lib/invites.ts).
  void claimPendingInvite().catch(() => null);
  void syncSharedCollections().catch(() => {});
  void resendPendingVisits().catch(() => {});
  const now = Date.now();
  if (!force && now - lastFull < FULL_SYNC_MS) return;
  lastFull = now;
  void syncFollows().catch(() => {});
  void syncSavedLists().catch(() => {});
  void refreshPushDevice(force).catch(() => false);
  // Qué funciones están prendidas para esta persona (lib/flags.ts).
  void refreshFlags();
}
