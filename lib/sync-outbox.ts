import AsyncStorage from '@react-native-async-storage/async-storage';

import { localMenuDate } from './menu-date';
import type { MenuData } from './menu-store';
import { withStorageLock } from './storage-queue';

// Lo que la persona hace se guarda primero en el teléfono y luego en el
// servidor: seguir un lugar (saved_patios, lo que el negocio ve como
// seguidores, y patio_follows, lo que le manda sus avisos) y los «me gusta».
// Si el servidor no contesta (sin red, o todavía sin cuenta), el cambio se
// queda aquí y se manda al abrir Patio, al volver a ella, al entrar a la cuenta
// y con el siguiente cambio. Auditoría del 5 dic 2026: antes se intentaba una
// sola vez y, si fallaba, el teléfono y el servidor quedaban distintos para
// siempre (y seguir un lugar ya con sesión ni siquiera llegaba a saved_patios).
//
// Va con la cuenta (ACCOUNT_DATA_KEYS en lib/account-storage.ts): lo pendiente
// de una cuenta nunca sale con la sesión de otra.
export const OUTBOX_KEY = 'patio:outbox:v1';

/** Seguir: id del lugar → sí/no. Platillo: `lugar::platillo canónico` → me gusta y su nombre. Reseña: id → sí/no. Lista de alguien: su id → guardada y con qué se abre (código o id). */
export type OutboxEntries = {
  follow: Record<string, boolean>;
  dishLike: Record<string, { liked: boolean; display: string }>;
  reviewLike: Record<string, boolean>;
  savedList: Record<string, { saved: boolean; ref: string }>;
  /** Negocio → carta que no llegó. `merge`: no se había leído la del servidor y se junta con ella. */
  carta: Record<string, { carta: MenuData; merge: boolean }>;
  /** Negocio → día del menú que se publicó y falta avisar a quienes lo siguen. */
  announce: Record<string, { fecha: string }>;
};
type Kind = keyof OutboxEntries;
type Outbox = { [K in Kind]?: OutboxEntries[K] };
type DbError = { code?: string; message?: string } | null;

const KINDS: Kind[] = ['follow', 'dishLike', 'reviewLike', 'savedList', 'carta', 'announce'];
const MAX_PER_KIND = 500;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function readOutbox(): Promise<Outbox> {
  try {
    const parsed: unknown = JSON.parse((await AsyncStorage.getItem(OUTBOX_KEY)) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Outbox : {};
  } catch {
    return {};
  }
}

/** Lo que aún no llega al servidor, de un tipo. */
export async function pendingOutbox<K extends Kind>(kind: K): Promise<OutboxEntries[K]> {
  return ((await readOutbox())[kind] ?? {}) as OutboxEntries[K];
}

/** Apunta cambios (el último gana) y los manda en cuanto se pueda. */
export async function queueOutbox<K extends Kind>(kind: K, changes: OutboxEntries[K]): Promise<void> {
  if (!Object.keys(changes).length) return;
  await withStorageLock(OUTBOX_KEY, async () => {
    const outbox = await readOutbox();
    const entries: Record<string, unknown> = { ...(outbox[kind] ?? {}) };
    for (const [key, value] of Object.entries(changes)) {
      delete entries[key];
      entries[key] = value;
    }
    const keys = Object.keys(entries);
    for (const key of keys.slice(0, Math.max(0, keys.length - MAX_PER_KIND))) delete entries[key];
    await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify({ ...outbox, [kind]: entries }));
  });
  void flushOutbox();
}

/** Olvida un pendiente que ya salió por otro camino. */
export async function dropOutbox(kind: Kind, key: string): Promise<void> {
  await withStorageLock(OUTBOX_KEY, async () => {
    const outbox = await readOutbox();
    const entries = outbox[kind] as Record<string, unknown> | undefined;
    if (!entries || !(key in entries)) return;
    delete entries[key];
    await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(outbox));
  });
}

const sameName = (a: string, b: string) => a.trim().toLocaleLowerCase('es-MX') === b.trim().toLocaleLowerCase('es-MX');

/**
 * Lo escrito sin haber visto la carta guardada se le suma: nada de lo que ya había se pierde
 * (mismo platillo en la misma sección: gana lo escrito).
 */
export function mergeCarta(saved: MenuData | null, typed: MenuData): MenuData {
  if (!saved?.secciones?.length) return typed;
  const secciones = saved.secciones.map((section) => ({ ...section, platillos: [...section.platillos] }));
  for (const section of typed.secciones) {
    const target = secciones.find((item) => sameName(item.nombre, section.nombre));
    if (!target) { secciones.push({ ...section, platillos: [...section.platillos] }); continue; }
    if (section.precio) target.precio = section.precio;
    for (const dish of section.platillos) {
      const at = target.platillos.findIndex((item) => sameName(item.nombre, dish.nombre));
      if (at < 0) target.platillos.push(dish);
      else target.platillos[at] = dish;
    }
  }
  return { ...saved, secciones };
}

let running: Promise<void> | null = null;
let again = false;

/** Manda lo pendiente. Lo que no llega se queda para la próxima; nunca lanza. */
export function flushOutbox(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      await flushOnce().catch(() => {});
    } while (again);
  })().finally(() => { running = null; });
  return running;
}

/**
 * El servidor contestó y no lo acepta (el lugar o la reseña ya no existen, un
 * dato inválido): no tiene caso reintentar. Un permiso negado sí se reintenta:
 * solo pasa si la sesión cambió a media entrega, y lo suyo sale con su cuenta.
 */
function refused(error: DbError): boolean {
  return Boolean(error?.code && /^(22|23)/.test(error.code));
}

/**
 * Manda en un solo paso; si el servidor rechaza el grupo, uno por uno para
 * soltar solo lo que no acepta. Sin red, todo se queda. Regresa lo resuelto.
 */
async function sendGroup(keys: string[], send: (keys: string[]) => Promise<DbError>): Promise<string[]> {
  if (!keys.length) return [];
  const error = await send(keys);
  if (!error) return keys;
  if (!refused(error)) return [];
  if (keys.length === 1) return keys;
  const done: string[] = [];
  for (const key of keys) {
    const one = await send([key]);
    if (one && !refused(one)) break;
    done.push(key);
  }
  return done;
}

function splitDishKey(key: string): { negocioId: string; dish: string } | null {
  const at = key.indexOf('::');
  if (at < 0) return null;
  const negocioId = key.slice(0, at);
  const dish = key.slice(at + 2);
  return UUID.test(negocioId) && dish ? { negocioId, dish } : null;
}

async function flushOnce(): Promise<void> {
  const outbox = await readOutbox();
  if (!KINDS.some((kind) => Object.keys(outbox[kind] ?? {}).length)) return;
  const [{ supabase }, { activeLocalAccount }] = await Promise.all([import('./supabase'), import('./account-storage')]);
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.is_anonymous) return;
  // Solo con la cuenta dueña de estos datos en el teléfono.
  if ((await activeLocalAccount()) !== user.id) return;
  const userId = user.id;
  const done: Record<Kind, string[]> = { follow: [], dishLike: [], reviewLike: [], savedList: [], carta: [], announce: [] };

  const follow = outbox.follow ?? {};
  const followKeys = Object.keys(follow);
  done.follow.push(...followKeys.filter((id) => !UUID.test(id)));
  done.follow.push(...await sendGroup(followKeys.filter((id) => UUID.test(id) && follow[id]), async (ids) => {
    // Seguir: el negocio lo cuenta (saved_patios) y le llegan sus avisos
    // (patio_follows). Nunca pisa una fila que ya existe: la nota, el estado o la
    // campana elegidos para ese lugar se quedan.
    const saved = await supabase.from('saved_patios').upsert(
      ids.map((negocio_id) => ({ user_id: userId, negocio_id })),
      { onConflict: 'user_id,negocio_id', ignoreDuplicates: true },
    );
    if (saved.error) return saved.error;
    const now = new Date().toISOString();
    const follows = await supabase.from('patio_follows').upsert(
      ids.map((negocio_id) => ({ user_id: userId, negocio_id, notifications_enabled: true, updated_at: now })),
      { onConflict: 'user_id,negocio_id', ignoreDuplicates: true },
    );
    return follows.error;
  }));
  done.follow.push(...await sendGroup(followKeys.filter((id) => UUID.test(id) && !follow[id]), async (ids) => {
    const saved = await supabase.from('saved_patios').delete().eq('user_id', userId).in('negocio_id', ids);
    if (saved.error) return saved.error;
    const follows = await supabase.from('patio_follows').delete().eq('user_id', userId).in('negocio_id', ids);
    return follows.error;
  }));

  const dishLike = outbox.dishLike ?? {};
  const dishKeys = Object.keys(dishLike);
  done.dishLike.push(...dishKeys.filter((key) => !splitDishKey(key)));
  done.dishLike.push(...await sendGroup(dishKeys.filter((key) => splitDishKey(key) && dishLike[key]?.liked), async (keys) => {
    const { error } = await supabase.from('dish_likes').upsert(keys.map((key) => {
      const { negocioId, dish } = splitDishKey(key)!;
      return { negocio_id: negocioId, user_id: userId, dish_name: dish, dish_name_display: dishLike[key].display };
    }), { onConflict: 'user_id,negocio_id,dish_name' });
    return error;
  }));
  for (const key of dishKeys.filter((item) => splitDishKey(item) && !dishLike[item]?.liked)) {
    const { negocioId, dish } = splitDishKey(key)!;
    const { error } = await supabase.from('dish_likes').delete().eq('user_id', userId).eq('negocio_id', negocioId).eq('dish_name', dish);
    if (error && !refused(error)) break;
    done.dishLike.push(key);
  }

  const reviewLike = outbox.reviewLike ?? {};
  const reviewKeys = Object.keys(reviewLike);
  done.reviewLike.push(...reviewKeys.filter((id) => !UUID.test(id)));
  done.reviewLike.push(...await sendGroup(reviewKeys.filter((id) => UUID.test(id) && reviewLike[id]), async (ids) => {
    const { error } = await supabase.from('review_likes').upsert(
      ids.map((review_id) => ({ user_id: userId, review_id })),
      { onConflict: 'user_id,review_id', ignoreDuplicates: true },
    );
    return error;
  }));
  done.reviewLike.push(...await sendGroup(reviewKeys.filter((id) => UUID.test(id) && !reviewLike[id]), async (ids) => {
    const { error } = await supabase.from('review_likes').delete().eq('user_id', userId).in('review_id', ids);
    return error;
  }));

  // Guardar la lista de alguien: el servidor revisa su código y los bloqueos. Al guardarla,
  // a su dueño se le avisa por cantidad (10, 50, 100…), nunca quién.
  const savedList = outbox.savedList ?? {};
  for (const [id, entry] of Object.entries(savedList)) {
    if (!UUID.test(id)) { done.savedList.push(id); continue; }
    const { error } = await supabase.rpc('save_list', { p_ref: entry.saved ? entry.ref : id, p_saved: entry.saved });
    if (error && !refused(error)) break;
    done.savedList.push(id);
    if (!entry.saved) continue;
    const { settleSavedList } = await import('./saved-lists');
    await settleSavedList(id, !error).catch(() => {});
    if (!error) void supabase.functions.invoke('send-community-notification', { body: { kind: 'list_saved', listId: id } }).catch(() => {});
  }

  // La carta que no llegó al publicar. Si había que juntarla y no se puede leer, se espera.
  for (const [negocioId, entry] of Object.entries(outbox.carta ?? {})) {
    const { loadCarta, saveCarta } = await import('./db');
    try {
      await saveCarta(negocioId, entry.merge ? mergeCarta(await loadCarta(negocioId), entry.carta) : entry.carta);
      done.carta.push(negocioId);
    } catch (error) {
      if (refused(error as DbError)) done.carta.push(negocioId);
    }
  }

  // El aviso de «ya hay menú». Solo el mismo día; el servidor avisa una vez al día.
  for (const [negocioId, entry] of Object.entries(outbox.announce ?? {})) {
    if (entry.fecha !== localMenuDate()) { done.announce.push(negocioId); continue; }
    const { error } = await supabase.functions.invoke('send-publication-notifications', { body: { fonditaId: negocioId, kind: 'menu_published' } });
    const status = (error as { context?: { status?: number } } | null)?.context?.status;
    // Sin respuesta, saturado o caído: se reintenta. Un «no» del servidor, no.
    if (error && (!status || status === 429 || status >= 500)) continue;
    done.announce.push(negocioId);
  }

  // Se borra solo lo que no cambió mientras se mandaba: un toque nuevo se manda después.
  await withStorageLock(OUTBOX_KEY, async () => {
    const latest = await readOutbox();
    for (const kind of KINDS) {
      const entries = latest[kind] as Record<string, unknown> | undefined;
      if (!entries) continue;
      const sent = outbox[kind] as Record<string, unknown> | undefined;
      for (const key of done[kind]) {
        if (JSON.stringify(entries[key]) === JSON.stringify(sent?.[key])) delete entries[key];
      }
    }
    await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(latest));
  });
}
