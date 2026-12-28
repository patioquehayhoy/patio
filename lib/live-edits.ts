// Los cambios a un menú que ya se ve no salen hasta «Actualizar», pero tampoco se pierden si la
// app se cierra: se guardan en el teléfono, aparte del menú publicado, uno por negocio y día
// (auditoría sin red, 28 dic 2026: M1).
import AsyncStorage from '@react-native-async-storage/async-storage';

import { localMenuDate } from '@/lib/menu-date';
import type { MenuData } from '@/lib/menu-store';

export type LiveEdits = {
  data: MenuData;
  /** La carta también cambió. */
  cartaChanged: boolean;
  /** Se escribió sin haber podido leer la carta guardada: al recuperar se juntan. */
  cartaUnread: boolean;
};

const KEY = '@patio_live_edits';

// Una operación a la vez: cada una lee lo que dejó la anterior.
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(run: () => Promise<T>): Promise<T> {
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}

async function readAll(): Promise<Record<string, LiveEdits>> {
  try {
    const all: unknown = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
    return all && typeof all === 'object' ? all as Record<string, LiveEdits> : {};
  } catch {
    return {};
  }
}

export const liveEditsKey = (businessId: string | null, fecha: string) => `${businessId ?? 'dev'}:${fecha}`;

export function readLiveEdits(key: string): Promise<LiveEdits | null> {
  return serial(async () => (await readAll())[key] ?? null);
}

/** `null` los quita. Los de días que ya pasaron se van solos. */
export function writeLiveEdits(key: string, edits: LiveEdits | null): Promise<void> {
  return serial(async () => {
    const all = await readAll();
    if (!edits && !(key in all)) return;
    delete all[key];
    if (edits) all[key] = edits;
    const today = localMenuDate();
    const kept = Object.entries(all).filter(([entry]) => entry.slice(entry.lastIndexOf(':') + 1) >= today);
    await AsyncStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)));
  });
}
