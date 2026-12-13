import AsyncStorage from '@react-native-async-storage/async-storage';

import { track } from './analytics';
import { withStorageLock } from './storage-queue';
import { pendingOutbox, queueOutbox } from './sync-outbox';

// «Guardar lista» (Parco, 8 dic 2026; docs/LISTAS_VIRALES_2026-12-06.md §3.5): la lista de
// alguien, viva y con su nombre, como guardar un álbum en Spotify. Quien la armó la cambia y
// cambia para todos; si la hace privada, se quita. Él ve cuántas personas la guardaron y
// recibe un aviso a las 10, 50, 100…; nunca quién.
//
// Primero en el teléfono, también sin cuenta; con cuenta, al servidor (lib/sync-outbox).
export const SAVED_LISTS_KEY = 'patio:saved-lists:v1';

export type SavedList = {
  id: string;
  /** Con qué se abre: su código si tiene enlace; si no, su id. */
  ref: string;
  title: string;
  ownerId: string;
  ownerName: string;
  count: number;
  savedAt: string;
  /** El servidor ya la tiene: si después no viene de ahí, su dueño la quitó. */
  synced?: boolean;
};

export type SharedListPlace = { id: string; nombre: string; note?: string };
export type SharedList = {
  id: string;
  ref: string;
  link: string | null;
  title: string;
  description: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar?: string;
  places: SharedListPlace[];
  saved: boolean;
  /** Cuántas personas la guardaron; solo lo recibe quien la armó. */
  saves: number | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

async function readSaved(): Promise<SavedList[]> {
  const raw = await AsyncStorage.getItem(SAVED_LISTS_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed.filter((item): item is SavedList => !!item && typeof item.id === 'string' && typeof item.title === 'string') : [];
}

const writeSaved = (lists: SavedList[]) => AsyncStorage.setItem(SAVED_LISTS_KEY, JSON.stringify(lists));

/** Las que guardaste, de la más reciente a la más vieja. */
export async function getSavedLists(): Promise<SavedList[]> {
  try { return await readSaved(); } catch { return []; }
}

export async function isListSaved(id: string): Promise<boolean> {
  return (await getSavedLists()).some((item) => item.id === id);
}

/** Guardar o quitar. El teléfono cambia al momento; el servidor, en cuanto se pueda. */
export async function setListSaved(list: Omit<SavedList, 'savedAt' | 'synced'>, saved: boolean): Promise<void> {
  await withStorageLock(SAVED_LISTS_KEY, async () => {
    const rest = (await readSaved()).filter((item) => item.id !== list.id);
    await writeSaved(saved ? [{ ...list, savedAt: new Date().toISOString() }, ...rest] : rest);
  });
  track(saved ? 'list_followed' : 'list_unfollowed', { places: list.count });
  if (UUID.test(list.id)) await queueOutbox('savedList', { [list.id]: { saved, ref: list.ref } }).catch(() => {});
}

/** El servidor contestó: ya la tiene o no la acepta (dejó de existir o es privada). */
export async function settleSavedList(id: string, accepted: boolean): Promise<void> {
  await withStorageLock(SAVED_LISTS_KEY, async () => {
    const current = await readSaved();
    await writeSaved(accepted ? current.map((item) => (item.id === id ? { ...item, synced: true } : item)) : current.filter((item) => item.id !== id));
  });
}

/** Al abrirla ya no está (su dueño la hizo privada o la borró): se quita de tus guardadas. */
export async function forgetSavedList(ref: string): Promise<void> {
  await withStorageLock(SAVED_LISTS_KEY, async () => {
    const current = await readSaved();
    const next = current.filter((item) => item.id !== ref && item.ref !== ref);
    if (next.length !== current.length) await writeSaved(next);
  });
}

/** Al abrirla: el nombre, el autor y cuántos lugares tiene hoy. */
export async function refreshSavedList(list: Omit<SavedList, 'savedAt' | 'synced'>): Promise<void> {
  await withStorageLock(SAVED_LISTS_KEY, async () => {
    const current = await readSaved();
    if (current.some((item) => item.id === list.id)) await writeSaved(current.map((item) => (item.id === list.id ? { ...item, ...list } : item)));
  });
}

/**
 * La lista de alguien, completa, con su código (o su id si es pública). `null` si no existe,
 * es privada o hay un bloqueo: el servidor no dice cuál. Lanza si no hay conexión.
 */
export async function openSharedList(ref: string): Promise<SharedList | null> {
  const { supabase } = await import('./supabase');
  const { data, error } = await supabase.rpc('shared_list', { p_ref: ref });
  if (error) throw error;
  const row = data as Record<string, any> | null;
  if (!row || !text(row.id)) return null;
  return {
    id: text(row.id),
    ref: text(row.code) || text(row.id),
    link: text(row.link) || null,
    title: text(row.title),
    description: text(row.description),
    ownerId: text(row.owner_id),
    ownerName: text(row.owner_name),
    ...(text(row.owner_avatar) ? { ownerAvatar: text(row.owner_avatar) } : {}),
    places: Array.isArray(row.places) ? row.places.flatMap((place: any): SharedListPlace[] => (text(place?.id) && text(place?.nombre)
      ? [{ id: text(place.id), nombre: text(place.nombre), ...(text(place.note) ? { note: text(place.note) } : {}) }] : [])) : [],
    saved: row.saved === true,
    saves: typeof row.saves === 'number' ? row.saves : null,
  };
}

/** «24 personas la guardaron»; nada si todavía nadie. */
export function savesLine(saves: number | null | undefined): string | null {
  if (!saves) return null;
  return saves === 1 ? '1 persona la guardó' : `${saves.toLocaleString('es-MX')} personas la guardaron`;
}

/**
 * Junta las de este teléfono con las de tu cuenta, al abrir Patio y al entrar. Lo que se
 * guardó sin cuenta sube; lo que su dueño hizo privado se quita.
 */
export async function syncSavedLists(): Promise<void> {
  const [{ supabase }, { activeLocalAccount }] = await Promise.all([import('./supabase'), import('./account-storage')]);
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.is_anonymous || (await activeLocalAccount()) !== user.id) return;
  // Lo pendiente se lee antes de preguntar: lo que se guarde mientras tanto no se pierde.
  const pending = await pendingOutbox('savedList');
  const known = new Set((await getSavedLists()).map((item) => item.id));
  const { data: rows, error } = await supabase.rpc('saved_lists');
  if (error) throw error;
  const remote = (Array.isArray(rows) ? rows : []).map((row: any): SavedList => ({
    id: String(row.id), ref: text(row.code) || String(row.id), title: text(row.title), ownerId: text(row.owner_id),
    ownerName: text(row.owner_name), count: Number(row.places ?? 0), savedAt: text(row.saved_at), synced: true,
  }));
  const remoteIds = new Set(remote.map((item) => item.id));
  const missing = await withStorageLock(SAVED_LISTS_KEY, async () => {
    const local = await readSaved();
    const here = new Set(local.map((item) => item.id));
    const own = local.filter((item) => !remoteIds.has(item.id) && (!item.synced || pending[item.id]?.saved || !known.has(item.id)));
    // Quitada aquí y todavía sin avisar al servidor, o quitada mientras se preguntaba: no vuelve.
    const fromServer = remote.filter((item) => pending[item.id]?.saved !== false && (here.has(item.id) || !known.has(item.id)));
    await writeSaved([...own, ...fromServer].sort((a, b) => b.savedAt.localeCompare(a.savedAt)));
    return own.filter((item) => UUID.test(item.id) && !item.synced && !pending[item.id]);
  });
  if (missing.length) await queueOutbox('savedList', Object.fromEntries(missing.map((item) => [item.id, { saved: true, ref: item.ref }])));
}
