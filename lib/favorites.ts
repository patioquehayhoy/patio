import AsyncStorage from '@react-native-async-storage/async-storage';

import { withStorageLock } from './storage-queue';
import { track } from './analytics';
import { dropPlaceOutbox, flushPlaceOutbox } from './place-outbox';
import { flushOutbox, pendingOutbox, queueOutbox } from './sync-outbox';

const FAVORITES_KEY = 'patio:favorites';
// Por cuenta, los lugares que ya se vieron en el servidor: si uno ya no está allá, se dejó de
// seguir en otro teléfono.
const SYNCED_KEY = 'patio:follows-synced:v1';

async function readSynced(): Promise<Record<string, string[]>> {
  try {
    const parsed = JSON.parse((await AsyncStorage.getItem(SYNCED_KEY)) ?? '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function changeSynced(change: (all: Record<string, string[]>) => void) {
  await withStorageLock(SYNCED_KEY, async () => {
    const all = await readSynced();
    change(all);
    await AsyncStorage.setItem(SYNCED_KEY, JSON.stringify(all));
  });
}

// Copia en memoria (2026-11-15): la ficha sabe al instante si ya sigues el
// lugar y el botón sale completo con todo lo demás, sin esperar al disco.
let memory: string[] | null = null;

/** Lo último que se leyó o escribió; null si aún no se ha leído en esta sesión. */
export function peekFavoritePatioIds(): string[] | null {
  return memory;
}

export async function getFavoritePatioIds() {
  const raw = await AsyncStorage.getItem(FAVORITES_KEY);
  if (!raw) { memory = []; return []; }

  try {
    const parsed = JSON.parse(raw);
    memory = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    memory = [];
  }
  return memory;
}

async function writeFavorites(ids: string[]) {
  memory = Array.from(new Set(ids));
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(memory));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Seguir también es del servidor: el negocio cuenta a quien lo sigue y le manda
// sus avisos (lib/sync-outbox.ts). Si no llega ahora, se manda después; un
// fallo al apuntarlo no deshace lo que la persona ya ve en su teléfono.
async function queueFollowChanges(before: string[], after: string[]) {
  const changes: Record<string, boolean> = {};
  for (const id of after) if (!before.includes(id) && UUID.test(id)) changes[id] = true;
  for (const id of before) if (!after.includes(id) && UUID.test(id)) changes[id] = false;
  await queueOutbox('follow', changes).catch(() => {});
  const gone = Object.keys(changes).filter((id) => !changes[id]);
  if (!gone.length) return;
  // Lo dejaste tú, aquí: si lo vuelves a seguir es nuevo y su campana vieja no sale.
  await changeSynced((all) => { for (const user of Object.keys(all)) all[user] = all[user].filter((id) => !gone.includes(id)); }).catch(() => {});
  await dropPlaceOutbox('bell', gone).catch(() => {});
}

// Se lee una vez al abrir la app: al entrar a la primera ficha ya se sabe.
void getFavoritePatioIds().catch(() => {});

export async function setFavoritePatioIds(ids: string[]) {
  return withStorageLock(FAVORITES_KEY, async () => {
    const before = await getFavoritePatioIds();
    await writeFavorites(ids);
    await queueFollowChanges(before, memory ?? ids);
  });
}

// El nuevo id va AL FRENTE (no al final): Guardados se lee más-reciente-
// primero, igual que Guardado de Instagram o Marcadores de Safari — antes
// se agregaba al final y lo que acababas de guardar quedaba hasta abajo
// (pedido de Alejandro 2026-08-30).
export async function toggleFavoritePatio(id: string) {
  return withStorageLock(FAVORITES_KEY, async () => {
    const current = await getFavoritePatioIds();
    const next = current.includes(id) ? current.filter((favoriteId) => favoriteId !== id) : [id, ...current];
    await writeFavorites(next);
    track(next.includes(id) ? 'follow_place' : 'unfollow_place', { negocio_id: id });
    await queueFollowChanges(current, next);
    return next;
  });
}

export async function removeFavoritePatio(id: string) {
  return withStorageLock(FAVORITES_KEY, async () => {
    const current = await getFavoritePatioIds();
    const next = current.filter((favoriteId) => favoriteId !== id);
    await writeFavorites(next);
    await queueFollowChanges(current, next);
    return next;
  });
}

// Una sola lectura/escritura para varios ids a la vez — llamar
// removeFavoritePatio en un Promise.all pierde ids (cada llamada lee el
// storage antes de que la anterior termine de escribir).
export async function removeFavoritePatios(ids: string[]) {
  return withStorageLock(FAVORITES_KEY, async () => {
    const current = await getFavoritePatioIds();
    const toRemove = new Set(ids);
    const next = current.filter((favoriteId) => !toRemove.has(favoriteId));
    await writeFavorites(next);
    await queueFollowChanges(current, next);
    return next;
  });
}

/**
 * Junta lo que sigues en este teléfono con lo que sigues en tu cuenta: al
 * entrar, al abrir Patio y al volver a ella. En otro teléfono, o después de
 * reinstalar, vuelven tus lugares; lo que este teléfono siguió y no llegó se
 * manda. Lo que ya estaba en tu cuenta y ya no está (lo dejaste en otro
 * teléfono) se quita aquí, en vez de volverlo a mandar.
 */
export async function syncFollows(): Promise<void> {
  void flushPlaceOutbox();
  const [{ supabase }, { activeLocalAccount }] = await Promise.all([import('./supabase'), import('./account-storage')]);
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.is_anonymous || (await activeLocalAccount()) !== user.id) return;
  const before = await pendingOutbox('follow');
  const [saved, follows] = await Promise.all([
    supabase.from('saved_patios').select('negocio_id, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('patio_follows').select('negocio_id').eq('user_id', user.id),
  ]);
  if (saved.error) throw saved.error;
  if (follows.error) throw follows.error;
  const savedIds = (saved.data ?? []).map((row) => String(row.negocio_id));
  const followIds = (follows.data ?? []).map((row) => String(row.negocio_id));
  const onServer = new Set([...savedIds, ...followIds]);
  const synced = new Set((await readSynced())[user.id] ?? []);
  const pending = { ...before, ...await pendingOutbox('follow') };
  const local = await withStorageLock(FAVORITES_KEY, async () => {
    const current = await getFavoritePatioIds();
    const kept = current.filter((id) => !synced.has(id) || onServer.has(id) || pending[id] !== undefined);
    const fromServer = [...onServer].filter((id) => !current.includes(id) && pending[id] !== false);
    if (!fromServer.length && kept.length === current.length) return current;
    await writeFavorites([...kept, ...fromServer]);
    return [...kept, ...fromServer];
  });
  const missing = local.filter((id) => UUID.test(id) && pending[id] === undefined && (!savedIds.includes(id) || !followIds.includes(id)));
  if (missing.length) await queueOutbox('follow', Object.fromEntries(missing.map((id) => [id, true])));
  await flushOutbox();
  // Lo que ya está allá (lo que se leyó y lo que acaba de llegar).
  const waiting = await pendingOutbox('follow');
  await changeSynced((all) => { all[user.id] = local.filter((id) => onServer.has(id) || (missing.includes(id) && waiting[id] === undefined)); });
}
