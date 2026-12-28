import AsyncStorage from '@react-native-async-storage/async-storage';

import { activeLocalAccount } from '@/lib/account-storage';
import { withStorageLock } from './storage-queue';
import { flushOutbox, pendingOutbox } from './sync-outbox';

// Como lib/sync-outbox.ts (se guarda en el teléfono y sale cuando hay señal), para el «me gusta»
// de una promoción, la campana de un lugar y los datos de la cuenta (nombre y foto). Cada entrada
// lleva su cuenta: nunca sale con la sesión de otra.
const KEY = 'patio:place-outbox:v1';

type Values = {
  noticeLike: boolean;
  bell: 'every' | 'digest' | 'off';
  authMeta: Record<string, unknown>;
};
type Kind = keyof Values;
type Entry<K extends Kind> = { user: string; id: string; value: Values[K] };
type Box = { [K in Kind]?: Record<string, Entry<K>> };

const KINDS: Kind[] = ['noticeLike', 'bell', 'authMeta'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function read(): Promise<Box> {
  try {
    const parsed: unknown = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Box : {};
  } catch {
    return {};
  }
}

async function change(run: (box: Box) => void): Promise<void> {
  await withStorageLock(KEY, async () => {
    const box = await read();
    run(box);
    await AsyncStorage.setItem(KEY, JSON.stringify(box));
  });
}

async function session() {
  const { supabase } = await import('./supabase');
  const { data } = await supabase.auth.getSession();
  return { supabase, user: data.session?.user ?? null };
}

/** La cuenta de este teléfono, también sin señal. */
async function owner(): Promise<string | null> {
  return (await activeLocalAccount()) ?? (await session()).user?.id ?? null;
}

/** Lo de tu cuenta que aún no llega al servidor, por id. */
export async function pendingPlaceOutbox<K extends Kind>(kind: K): Promise<Record<string, Values[K]>> {
  const user = await owner();
  const entries = Object.values(((await read())[kind] ?? {}) as Record<string, Entry<K>>);
  return Object.fromEntries(entries.filter((entry) => entry.user === user).map((entry) => [entry.id, entry.value]));
}

/** Apunta un cambio (el último gana) y lo manda en cuanto se pueda. `false` si no hay cuenta. */
export async function queuePlaceOutbox<K extends Kind>(kind: K, id: string, value: Values[K]): Promise<boolean> {
  const user = await owner();
  if (!user) return false;
  await change((box) => {
    const entries = (box[kind] ?? {}) as Record<string, Entry<K>>;
    entries[`${user}:${id}`] = { user, id, value };
    (box as Record<string, unknown>)[kind] = entries;
  });
  void flushPlaceOutbox();
  return true;
}

/** Ya no hay que mandarlo (dejaste de seguir: su campana no lo vuelve a crear). */
export async function dropPlaceOutbox(kind: Kind, ids: string[]): Promise<void> {
  if (!ids.length) return;
  await change((box) => {
    const entries = (box[kind] ?? {}) as Record<string, Entry<Kind>>;
    for (const [key, entry] of Object.entries(entries)) if (ids.includes(entry.id)) delete entries[key];
  });
}

/** La campana de un lugar. `false` si no hay cuenta a la cual guardársela. */
export async function queueBell(patioId: string, mode: Values['bell']): Promise<boolean> {
  if (!UUID.test(patioId)) {
    // Los lugares de ejemplo (desarrollo) viven en memoria (lib/community-notifications.ts).
    const { setPatioNotificationMode } = await import('./community-notifications');
    await setPatioNotificationMode(patioId, mode);
    return true;
  }
  const { user } = await session();
  if (user?.is_anonymous) return false;
  return queuePlaceOutbox('bell', patioId, mode);
}

/** Guarda datos en la cuenta; si no llegan ahora, se mandan después. */
export async function saveAuthMeta(data: Record<string, unknown>): Promise<void> {
  const { supabase } = await session();
  const sent = await supabase.auth.updateUser({ data }).then(({ error }) => !error, () => false);
  const waiting = (await pendingPlaceOutbox('authMeta')).me ?? {};
  if (!sent) { await queuePlaceOutbox('authMeta', 'me', { ...waiting, ...data }); return; }
  // Lo que se esperaba de estos mismos campos ya es viejo.
  const left = Object.fromEntries(Object.entries(waiting).filter(([field]) => !(field in data)));
  await dropPlaceOutbox('authMeta', ['me']);
  if (Object.keys(left).length) await queuePlaceOutbox('authMeta', 'me', left);
}

let running: Promise<void> | null = null;
let again = false;

/** Manda lo pendiente. Lo que no llega se queda para la próxima; nunca lanza. */
export function flushPlaceOutbox(): Promise<void> {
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

async function flushOnce(): Promise<void> {
  const box = await read();
  if (!KINDS.some((kind) => Object.keys(box[kind] ?? {}).length)) return;
  const { supabase, user } = await session();
  if (!user) return;
  const local = await activeLocalAccount();
  if (local && local !== user.id) return;

  // `true`: entregado o el servidor ya no lo acepta; `false`: se reintenta.
  const settled = (error: { code?: string } | null) => !error || /^(22|23|42501)/.test(error.code ?? '');
  const send = async <K extends Kind>(kind: K, deliver: (entry: Entry<K>) => Promise<boolean>) => {
    for (const [key, entry] of Object.entries((box[kind] ?? {}) as Record<string, Entry<K>>)) {
      if (entry.user !== user.id || !(await deliver(entry).catch(() => false))) continue;
      // Se borra solo si no cambió mientras se mandaba.
      await change((latest) => {
        const entries = (latest[kind] ?? {}) as Record<string, Entry<K>>;
        if (JSON.stringify(entries[key]) === JSON.stringify(entry)) delete entries[key];
      });
    }
  };

  await send('noticeLike', async ({ id, value }) => {
    const { error } = value
      ? await supabase.from('notice_likes').upsert({ notice_id: id, user_id: user.id }, { ignoreDuplicates: true })
      : await supabase.from('notice_likes').delete().eq('notice_id', id).eq('user_id', user.id);
    return settled(error);
  });
  if (user.is_anonymous) return;

  if (Object.keys(box.bell ?? {}).length) {
    // Primero lo de seguir: la campana de un lugar que dejaste no lo vuelve a crear.
    await flushOutbox();
    const follows = await pendingOutbox('follow');
    const { setPatioNotificationMode } = await import('./community-notifications');
    await send('bell', async ({ id, value }) => {
      if (follows[id] === false) return true;
      return setPatioNotificationMode(id, value).then(() => true, (error: { code?: string }) => settled(error));
    });
  }
  await send('authMeta', async ({ value }) => !(await supabase.auth.updateUser({ data: value })).error);
}
