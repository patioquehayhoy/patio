import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { withStorageLock } from '@/lib/storage-queue';
import { syncFollows } from '@/lib/favorites';
import { recordRecentPatio } from '@/lib/recent-patios';
import { CONTENT_REJECTED_MESSAGE, isContentRejected } from '@/lib/content-safety';
import { track } from './analytics';

export type CollectionVisibility = 'private' | 'unlisted' | 'public';

export type PatioCollection = {
  id: string;
  title: string;
  description: string;
  visibility: CollectionVisibility;
  patioIds: string[];
  createdAt: string;
  remoteId?: string;
  pinned?: boolean;
  /** Lo que escribes de cada lugar en tu lista (hasta `PLACE_NOTE_MAX` letras), por id del lugar. */
  notes?: Record<string, string>;
  /** Compartida y con cambios que el servidor aún no tiene: se mandan solos. */
  dirty?: boolean;
  /** Esos cambios ya se intentaron mandar y no llegaron: el enlace está atrasado. */
  late?: boolean;
  /** Se perdió la respuesta al cambiar quién la ve: falta preguntarle al servidor. */
  unconfirmed?: boolean;
};

export type SavedPatioMeta = {
  patioId: string;
  note?: string;
  status?: 'want_to_go' | 'visited';
  rating?: number;
  visitedAt?: string;
};

const KEY = 'patio:collections:v1';
const META_KEY = 'patio:saved-meta:v1';

/**
 * La lista es una página, como en Notion (Parco, 25 dic 2026): el nombre, lo que escribes de ella
 * (una frase o toda una nota, también pegada de Notas o de la compu) y lo de cada lugar. Lo que
 * acepta el servidor (migración 20261225120000; antes 240 y 300).
 */
export const LIST_TITLE_MAX = 60;
export const LIST_NOTE_MAX = 5000;
export const PLACE_NOTE_MAX = 2000;
/** Una lista que se quedó sin nombre (se te fue el nombre o solo agregaste lugares). */
export const UNTITLED_LIST = 'Lista nueva';

// Lists have readable names; their rows handle wrapping and truncation.
export function normalizeCollectionTitle(title: string) {
  return title.replace(/\s+/g, ' ').trim().slice(0, LIST_TITLE_MAX);
}

/** El nombre que se ve y que se comparte: el tuyo o, sin nombre, «Lista nueva». */
export function collectionTitle(collection: Pick<PatioCollection, 'title'>) {
  return normalizeCollectionTitle(collection.title) || UNTITLED_LIST;
}

/** Sin nombre, sin nota y sin lugares: la que abriste con «+» y dejaste así no se guarda. */
export function isBlankCollection(collection: Pick<PatioCollection, 'title' | 'description' | 'patioIds'>) {
  return !collection.title.trim() && !collection.description.trim() && !collection.patioIds.length;
}

// Quien muestra tus listas (el Mapa y su hoja de Listas) se entera de cada cambio, venga de
// donde venga: la página de la lista, «Agregar lugares», la ficha.
type CollectionsListener = (collections: PatioCollection[]) => void;
const listeners = new Set<CollectionsListener>();
export function subscribeCollections(listener: CollectionsListener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function newRemoteId(): string {
  // Identificador de recurso, nunca credencial. Persistirlo antes del RPC
  // hace idempotente un reintento incluso si se perdió la respuesta de red.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random & 3) | 8).toString(16);
  });
}

async function readCollections(): Promise<PatioCollection[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('No se pudieron recuperar tus listas.');
  return parsed.flatMap((item): PatioCollection[] => {
    if (!item || typeof item.id !== 'string' || typeof item.title !== 'string' || !Array.isArray(item.patioIds)) return [];
    return [{
      ...item,
      title: normalizeCollectionTitle(item.title),
      description: typeof item.description === 'string' ? item.description : '',
      visibility: ['public', 'unlisted'].includes(item.visibility) ? item.visibility : 'private',
      patioIds: [...new Set(item.patioIds.filter((id: unknown): id is string => typeof id === 'string'))] as string[],
    }];
  });
}

async function writeCollections(collections: PatioCollection[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(collections));
  if (listeners.size) {
    const sorted = [...collections].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
    listeners.forEach((listener) => { try { listener(sorted); } catch {} });
  }
}

// Quien guardó tu lista la ve como la dejas (12 dic 2026): cambiarle el nombre, la
// descripción, los lugares o las notas sale solo al servidor; fijarla es solo tuyo.
const published = (item: PatioCollection) => JSON.stringify([item.title, item.description, item.patioIds, item.notes ?? {}]);
function withChanges(previous: PatioCollection, next: PatioCollection): PatioCollection {
  const shared = next.visibility !== 'private' && !!next.remoteId;
  const dirty = shared && (!!previous.dirty || published(previous) !== published(next));
  if (dirty) sendSharedChangesSoon();
  return { ...next, dirty: dirty || undefined };
}

export async function getCollections(): Promise<PatioCollection[]> {
  try { return (await readCollections()).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)); } catch { return []; }
}

export async function getCollection(id: string) {
  return (await getCollections()).find((item) => item.id === id) ?? null;
}

export async function createCollection(title: string, visibility: CollectionVisibility = 'private') {
  return withStorageLock(KEY, async () => {
    const current = await readCollections();
    const collection: PatioCollection = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: normalizeCollectionTitle(title), description: '', visibility, patioIds: [], createdAt: new Date().toISOString(),
    };
    await writeCollections([collection, ...current]);
    return collection;
  });
}

export async function updateCollection(next: PatioCollection) {
  return withStorageLock(KEY, async () => {
    const current = await readCollections();
    await writeCollections(current.map((item) => item.id === next.id ? withChanges(item, { ...next, remoteId: item.remoteId ?? next.remoteId }) : item));
  });
}

export async function deleteCollection(id: string) {
  return withStorageLock(KEY, async () => {
    const current = await readCollections();
    const target = current.find((item) => item.id === id);
    if (target?.remoteId) {
      const ownerId = await sessionUserId('Inicia sesión para eliminar esta lista.');
      // En orden con los envíos: un cambio que iba saliendo no la vuelve a crear.
      return inOrder(async () => {
        // FK ON DELETE CASCADE retira los lugares en la misma transacción.
        const { error } = await supabase.from('collections').delete().eq('id', target.remoteId).eq('owner_id', ownerId);
        if (error) throw error;
        await writeCollections(current.filter((item) => item.id !== id));
      });
    }
    await writeCollections(current.filter((item) => item.id !== id));
  });
}

async function mutateCollection(id: string, change: (item: PatioCollection) => PatioCollection) {
  return withStorageLock(KEY, async () => {
    const current = await readCollections();
    const target = current.find((item) => item.id === id);
    if (!target) return null;
    const next = withChanges(target, change(target));
    await writeCollections(current.map((item) => item.id === id ? next : item));
    return next;
  });
}

export async function renameCollection(id: string, title: string) {
  return mutateCollection(id, (item) => ({ ...item, title: normalizeCollectionTitle(title) }));
}

/**
 * Lo que se escribe en la página de la lista, tal cual mientras se escribe (con sus espacios y
 * sus renglones): el nombre se limpia al salir (`finishCollectionPage`).
 */
export async function writeCollectionText(id: string, text: { title?: string; description?: string }) {
  return mutateCollection(id, (item) => ({
    ...item,
    ...(text.title !== undefined ? { title: text.title.slice(0, LIST_TITLE_MAX) } : null),
    ...(text.description !== undefined ? { description: text.description.slice(0, LIST_NOTE_MAX) } : null),
  }));
}

/** Lo que escribes de un lugar en tu lista; vacío, se quita. */
export async function setPlaceNote(id: string, patioId: string, note: string) {
  return mutateCollection(id, (item) => {
    const notes = { ...(item.notes ?? {}) };
    const clean = note.replace(/[ \t]+$/gm, '').trim().slice(0, PLACE_NOTE_MAX);
    if (clean) notes[patioId] = clean; else delete notes[patioId];
    return { ...item, notes };
  });
}

/**
 * Al salir de la página: la que quedó en blanco se borra (como una nota vacía en Notas) y la que
 * se quedó sin nombre se llama «Lista nueva». Regresa la lista como quedó, o `null` si se borró.
 */
export async function finishCollectionPage(id: string): Promise<PatioCollection | null> {
  const current = await getCollection(id);
  if (!current) return null;
  if (isBlankCollection(current) && current.visibility === 'private' && !current.remoteId) {
    await deleteCollection(id);
    return null;
  }
  return mutateCollection(id, (item) => ({
    ...item,
    title: collectionTitle(item),
    description: item.description.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim(),
  }));
}

export async function togglePatioInCollection(collectionId: string, patioId: string) {
  return mutateCollection(collectionId, (item) => ({
    ...item,
    patioIds: item.patioIds.includes(patioId) ? item.patioIds.filter((id) => id !== patioId) : [...item.patioIds, patioId],
  }));
}

export async function setPatiosInCollection(collectionId: string, patioIds: string[], present: boolean) {
  if (present) patioIds.forEach((id) => track('list_saved', { negocio_id: id }));
  return mutateCollection(collectionId, (item) => ({
    ...item,
    patioIds: present ? [...new Set([...item.patioIds, ...patioIds])] : item.patioIds.filter((id) => !patioIds.includes(id)),
  }));
}

export async function setCollectionsPinned(ids: string[], pinned: boolean) {
  return withStorageLock(KEY, async () => {
    const current = await readCollections();
    const next = current.map((item) => ids.includes(item.id) ? { ...item, pinned } : item);
    await writeCollections(next);
    return next.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  });
}

// One local write adds the destination and removes only the selected sources.
// Favorites and membership in unrelated lists are unchanged.
export async function movePatiosToCollection(patioIds: string[], sourceIds: string[], destinationId: string) {
  return withStorageLock(KEY, async () => {
    const current = await readCollections();
    if (!current.some((item) => item.id === destinationId)) throw new Error('La lista de destino ya no existe.');
    if (!sourceIds.length || sourceIds.includes(destinationId)) throw new Error('Elige otra lista de destino.');
    if (sourceIds.some((id) => !current.some((item) => item.id === id))) throw new Error('Una lista de origen ya no existe.');
    const selected = new Set(patioIds);
    const moving = [...new Set(current.filter((item) => sourceIds.includes(item.id)).flatMap((item) => item.patioIds.filter((id) => selected.has(id))))];
    if (!moving.length) throw new Error('No hay lugares de la selección en las listas de origen.');
    const next = current.map((item) => item.id === destinationId
      ? withChanges(item, { ...item, patioIds: [...new Set([...item.patioIds, ...moving])] })
      : sourceIds.includes(item.id) ? withChanges(item, { ...item, patioIds: item.patioIds.filter((id) => !selected.has(id)) }) : item);
    await writeCollections(next);
    return next;
  });
}

async function readSavedMeta(): Promise<SavedPatioMeta[]> {
  const raw = await AsyncStorage.getItem(META_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('No se pudieron recuperar los lugares que sigues.');
  return parsed.filter((item): item is SavedPatioMeta => item && typeof item.patioId === 'string');
}

export async function getSavedPatioMeta(patioId: string): Promise<SavedPatioMeta> {
  try { return (await readSavedMeta()).find((item) => item.patioId === patioId) ?? { patioId }; } catch { return { patioId }; }
}

export async function getAllSavedPatioMeta(): Promise<Record<string, SavedPatioMeta>> {
  try { return Object.fromEntries((await readSavedMeta()).map((item) => [item.patioId, item])); } catch { return {}; }
}

export async function saveSavedPatioMeta(meta: SavedPatioMeta) {
  return withStorageLock(META_KEY, async () => {
    const all = await readSavedMeta();
    const previous = all.find((item) => item.patioId === meta.patioId);
    const newlyVisited = meta.status === 'visited' && previous?.status !== 'visited';
    const next = { ...meta, visitedAt: newlyVisited ? new Date().toISOString() : previous?.visitedAt };
    await AsyncStorage.setItem(META_KEY, JSON.stringify([...all.filter((item) => item.patioId !== meta.patioId), next]));
    if (newlyVisited) await recordRecentPatio(meta.patioId, 'visited').catch(() => {});
    if (!uuidPattern.test(meta.patioId)) return;
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user || user.is_anonymous) return;
    const { error } = await supabase.from('saved_patios').upsert({
      user_id: user.id, negocio_id: meta.patioId, note: meta.note?.trim() || null,
      status: meta.status ?? null, personal_rating: meta.rating ?? null, updated_at: new Date().toISOString(),
    });
    if (error) throw error;
  });
}

// Lo que dice una lista que necesita cuenta para salir del teléfono.
export const SIGN_IN_TO_SHARE = 'Inicia sesión para compartir esta lista.';
export const SIGN_IN_FOR_PROFILE = 'Inicia sesión para ponerla en tu perfil.';

// Un envío a la vez, en orden: un cambio que iba saliendo nunca llega después de «Hacer
// privada» y la vuelve a abrir.
let sending: Promise<unknown> = Promise.resolve();
function inOrder<T>(operation: () => Promise<T>): Promise<T> {
  const next = sending.then(operation, operation);
  sending = next.catch(() => {});
  return next;
}

async function sendCollection(item: PatioCollection): Promise<void> {
  const { data, error } = await supabase.rpc('publish_collection', {
    p_collection_id: item.remoteId, p_title: collectionTitle(item),
    p_description: item.description.trim().slice(0, LIST_NOTE_MAX), p_visibility: item.visibility,
    p_negocio_ids: [...new Set(item.patioIds.filter((id) => uuidPattern.test(id)))],
    // Solo de los lugares que siguen en la lista (2 dic 2026: listas con nota por lugar).
    p_notes: Object.fromEntries(Object.entries(item.notes ?? {})
      .filter(([id, note]) => uuidPattern.test(id) && item.patioIds.includes(id) && !!note.trim())
      .map(([id, note]) => [id, note.trim().slice(0, PLACE_NOTE_MAX)])),
  });
  if (error) throw isContentRejected(error) ? new Error(CONTENT_REJECTED_MESSAGE) : error;
  if (data !== item.remoteId) throw new Error('No se pudo confirmar la publicación de la lista.');
}

// La sesión se lee del teléfono. Sin señal no es «sin sesión»: ese error sube tal cual.
async function sessionUserId(signIn: string): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (user && !user.is_anonymous) return user.id;
  if (error && !user) throw error;
  throw new Error(signIn);
}

/** Quién ve la lista según el servidor; null si no se pudo preguntar. */
async function serverVisibility(remoteId: string): Promise<CollectionVisibility | null> {
  try {
    const { data, error } = await supabase.from('collections').select('visibility').eq('id', remoteId).maybeSingle();
    if (error) return null;
    return (data?.visibility as CollectionVisibility | undefined) ?? 'private';
  } catch {
    return null;
  }
}

// Privado: solo se llama dentro del lock. No anidar locks de la misma clave.
async function publishCollectionUnlocked(collection: PatioCollection): Promise<PatioCollection> {
  await sessionUserId(SIGN_IN_TO_SHARE);
  const current = await readCollections();
  const target = current.find((item) => item.id === collection.id);
  if (!target) throw new Error('Esta lista ya no está disponible.');
  const pending = { ...target, remoteId: target.remoteId ?? newRemoteId() };
  // Solo se reserva el ID. La visibilidad nueva se confirma tras el RPC.
  await writeCollections(current.map((item) => item.id === target.id ? pending : item));
  return inOrder(async () => {
    const next = { ...pending, visibility: collection.visibility, dirty: undefined, late: undefined, unconfirmed: undefined };
    try {
      await sendCollection(next);
    } catch (error) {
      // Cambiaba quién la ve: el servidor pudo aplicarlo y perderse solo la respuesta.
      if (next.visibility === target.visibility || (error instanceof Error && error.message === CONTENT_REJECTED_MESSAGE)) throw error;
      const server = await serverVisibility(next.remoteId!);
      if (server !== next.visibility) {
        if (server === null) await writeCollections(current.map((item) => item.id === target.id ? { ...pending, unconfirmed: true } : item));
        throw error;
      }
    }
    await writeCollections(current.map((item) => item.id === target.id ? next : item));
    return next;
  });
}

export async function publishCollection(collection: PatioCollection) {
  return withStorageLock(KEY, () => publishCollectionUnlocked(collection));
}

/**
 * El enlace de tu lista. Lo arma el servidor con su código: sin él, una lista con enlace no
 * se puede abrir ni encontrar (12 dic 2026), y con el dominio propio cambia sin otro build.
 */
export async function collectionLink(collection: PatioCollection): Promise<string> {
  const { data, error } = await supabase.rpc('list_link', { p_collection_id: collection.remoteId });
  if (error) throw error;
  if (typeof data !== 'string' || !data) throw new Error('No se pudo crear el enlace de la lista.');
  return data;
}

/** Compartir: si era privada, queda con enlace. Regresa la lista publicada y su enlace. */
export async function shareableCollection(collection: PatioCollection): Promise<{ collection: PatioCollection; link: string }> {
  const ready = await publishCollection(collection.visibility === 'private' ? { ...collection, visibility: 'unlisted' } : collection);
  return { collection: ready, link: await collectionLink(ready) };
}

/**
 * «Agregar al perfil» / «Quitar del perfil» (Spotify; Parco, 22 dic 2026): la lista se ve en la
 * pestaña «Listas» de tu perfil para quien puede ver tu perfil. Quitarla no la hace privada: su
 * enlace sigue abriendo, como en Spotify; para cortarlo está «Hacer privada».
 */
export async function setCollectionOnProfile(collection: PatioCollection, onProfile: boolean): Promise<PatioCollection> {
  try {
    return await publishCollection({ ...collection, visibility: onProfile ? 'public' : 'unlisted' });
  } catch (error) {
    if (error instanceof Error && error.message === SIGN_IN_TO_SHARE) throw new Error(SIGN_IN_FOR_PROFILE);
    throw error;
  }
}

/** «Hacer privada»: el enlace deja de abrir y la lista se quita a quienes la guardaron. */
export async function makeCollectionPrivate(collection: PatioCollection): Promise<PatioCollection> {
  return publishCollection({ ...collection, visibility: 'private' });
}

const SEND_DELAY_MS = 1500;
let sendTimer: ReturnType<typeof setTimeout> | null = null;
function sendSharedChangesSoon() {
  if (sendTimer) clearTimeout(sendTimer);
  sendTimer = setTimeout(() => { sendTimer = null; void syncSharedCollections().catch(() => {}); }, SEND_DELAY_MS);
  (sendTimer as unknown as { unref?: () => void }).unref?.();
}

/**
 * Manda los cambios de tus listas compartidas. Sin red se quedan apuntados y salen al volver
 * a Patio (lib/background-sync). No detiene lo que sigas cambiando mientras tanto.
 */
export async function syncSharedCollections(): Promise<void> {
  const { activeLocalAccount } = await import('./account-storage');
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.is_anonymous || (await activeLocalAccount()) !== user.id) return;
  const patch = (id: string, changes: (item: PatioCollection) => Partial<PatioCollection>) => withStorageLock(KEY, async () => {
    const current = await readCollections();
    await writeCollections(current.map((item) => item.id === id ? { ...item, ...changes(item) } : item));
  });
  for (const item of (await readCollections()).filter((entry) => entry.unconfirmed && entry.remoteId)) {
    const visibility = await serverVisibility(item.remoteId!);
    if (visibility) await patch(item.id, () => ({ visibility, unconfirmed: undefined }));
  }
  const pendingIds = (await readCollections()).filter((item) => item.dirty).map((item) => item.id);
  for (const id of pendingIds) {
    const sent = await inOrder(async () => {
      // Se lee justo antes de mandar: si entretanto se hizo privada o se borró, no sale nada.
      const item = (await readCollections()).find((entry) => entry.id === id);
      if (!item?.dirty || item.visibility === 'private' || !item.remoteId) return null;
      await sendCollection(item);
      return item;
    }).catch(async (error: unknown) => {
      if (!(error instanceof Error && error.message === CONTENT_REJECTED_MESSAGE)) await patch(id, () => ({ late: true }));
      return null;
    });
    if (!sent) continue;
    await patch(id, (item) => (published(item) === published(sent) ? { dirty: undefined, late: undefined } : { late: undefined }));
  }
}

/** En otro teléfono: lo que anotaste de cada lugar vuelve, sin pisar lo que este ya tiene. */
async function restoreSavedMeta(userId: string) {
  const { data, error } = await supabase.from('saved_patios').select('negocio_id, note, status, personal_rating').eq('user_id', userId);
  if (error) throw error;
  const rows = (data ?? []).filter((row) => row.note || row.status || row.personal_rating);
  if (!rows.length) return;
  await withStorageLock(META_KEY, async () => {
    const all = await readSavedMeta();
    const have = new Set(all.map((item) => item.patioId));
    const restored: SavedPatioMeta[] = rows.filter((row) => !have.has(String(row.negocio_id))).map((row) => ({
      patioId: String(row.negocio_id),
      ...(typeof row.note === 'string' && row.note.trim() ? { note: row.note } : {}),
      ...(row.status === 'want_to_go' || row.status === 'visited' ? { status: row.status } : {}),
      ...(typeof row.personal_rating === 'number' ? { rating: row.personal_rating } : {}),
    }));
    if (restored.length) await AsyncStorage.setItem(META_KEY, JSON.stringify([...all, ...restored]));
  });
}

export async function syncLocalLibraryToCloud() {
  return withStorageLock(KEY, async () => {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user || user.is_anonymous) return;
    // Lo que sigues, en los dos sentidos (lib/favorites.ts): lo de este teléfono
    // sube con sus avisos y lo de tu cuenta vuelve, con su nota, si ya fuiste y
    // tu calificación. Si no hay red, se reintenta al abrir Patio; las listas no
    // esperan por eso.
    await syncFollows().catch(() => {});
    await restoreSavedMeta(user.id).catch(() => {});
    for (const collection of await readCollections()) {
      if (collection.visibility !== 'private' || collection.remoteId) await publishCollectionUnlocked(collection);
    }
  });
}
