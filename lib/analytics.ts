import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';

import { setFlagContext } from './flags';

// Registro de uso desde el primer día (2 dic 2026, migración 20261202110000): qué se
// busca, qué se abre, qué se sigue, qué gusta y qué publica cada negocio. La app solo
// manda un identificador de la instalación (aleatorio) y la zona del mapa redondeada a
// una colonia (geohash de 6, unos 1.2 × 0.6 km; 20261203110000); el lugar de cada evento
// va con su identificador exacto;
// si hay cuenta, el servidor anota quién es con la sesión. Los eventos se juntan y se
// mandan en lotes (cada 20 s o al irse la app al fondo) y sobreviven sin red.
// En desarrollo no se manda nada: solo cuentan las versiones de prueba y de tienda.

export type EventName =
  | 'app_open' | 'search' | 'open_place' | 'follow_place' | 'unfollow_place' | 'like_dish'
  | 'review_published' | 'open_profile' | 'follow_person' | 'list_saved'
  | 'list_opened' | 'list_followed' | 'list_unfollowed' | 'list_shared' | 'place_shared' | 'menu_published' | 'menu_updated' | 'notice_sent'
  | 'poster_shared' | 'notification_open' | 'notice_liked' | 'notice_shared' | 'notice_commented'
  | 'invite_shared' | 'invite_claimed' | 'suggestion_followed' | 'sign_in' | 'review_prompt';

type Props = Record<string, string | number | boolean | null | undefined>;
type QueuedEvent = {
  name: EventName;
  at: string;
  role?: 'comensal' | 'negocio';
  negocio_id?: string;
  zone?: string;
  props: Props;
  platform: string;
  app_version?: string;
};

const INSTALL_KEY = '@patio_install_id';
const QUEUE_KEY = '@patio_event_queue';
const MAX_QUEUE = 500;
const FLUSH_MS = 20_000;
const BATCH = 50;

let queue: QueuedEvent[] = [];
let ready: Promise<void> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;
let role: 'comensal' | 'negocio' | undefined;
let zone: string | undefined;

const enabled = () => typeof __DEV__ === 'undefined' || !__DEV__;

let version: string | undefined | null = null;
function appVersion(): string | undefined {
  if (version !== null) return version;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    version = (require('expo-constants').default?.expoConfig?.version as string | undefined) ?? undefined;
  } catch { version = undefined; }
  return version;
}

// El rol y la zona también deciden qué funciones ve cada quien (lib/flags.ts): se prenden por
// rol o por zona con las mismas dos piezas que ya se registran aquí.

/** El rol con que se usa la app ahora (lo pone el arranque y el cambio de modo). */
export function setAnalyticsRole(next: 'comensal' | 'negocio') {
  role = next;
  setFlagContext({ role: next });
}

/** Zona redondeada desde el centro del mapa: una colonia (geohash de 6), nunca el punto exacto. */
export const ZONE_PRECISION = 6;
export function setAnalyticsZone(point: { latitude: number; longitude: number } | null) {
  zone = point ? geohash(point.latitude, point.longitude, ZONE_PRECISION) : undefined;
  setFlagContext({ zone });
}

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
export function geohash(latitude: number, longitude: number, precision = 5): string {
  let latRange = [-90, 90];
  let lngRange = [-180, 180];
  let hash = '';
  let bit = 0;
  let value = 0;
  let even = true;
  while (hash.length < precision) {
    const range = even ? lngRange : latRange;
    const coordinate = even ? longitude : latitude;
    const middle = (range[0] + range[1]) / 2;
    if (coordinate >= middle) { value = (value << 1) | 1; range[0] = middle; } else { value <<= 1; range[1] = middle; }
    if (even) lngRange = range; else latRange = range;
    even = !even;
    if (++bit === 5) { hash += BASE32[value]; bit = 0; value = 0; }
  }
  return hash;
}

async function installId(): Promise<string> {
  let id = await AsyncStorage.getItem(INSTALL_KEY).catch(() => null);
  if (!id) {
    const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
    await AsyncStorage.setItem(INSTALL_KEY, id).catch(() => {});
  }
  return id;
}

// Lo pendiente de la vez pasada se lee una sola vez y antes de escribir nada: así lo
// nuevo se suma a lo guardado y ningún evento se manda dos veces.
function ensureLoaded(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      try {
        const saved = JSON.parse((await AsyncStorage.getItem(QUEUE_KEY)) ?? '[]');
        if (Array.isArray(saved)) queue = [...saved, ...queue].slice(-MAX_QUEUE);
      } catch { /* cola vacía */ }
    })();
  }
  return ready;
}

function persist() {
  void ensureLoaded()
    .then(() => AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE))))
    .catch(() => {});
}

function schedule() {
  if (timer) return;
  timer = setTimeout(() => { timer = null; void flushEvents(); }, FLUSH_MS);
}

/** Anota un evento. Nunca falla ni detiene a quien lo llama. */
export function track(name: EventName, props: Props & { negocio_id?: string } = {}) {
  if (!enabled()) return;
  const { negocio_id, ...rest } = props;
  const clean: Props = {};
  for (const [key, value] of Object.entries(rest)) {
    if (value === undefined) continue;
    clean[key] = typeof value === 'string' ? value.slice(0, 120) : value;
  }
  queue.push({
    name,
    at: new Date().toISOString(),
    role,
    negocio_id: typeof negocio_id === 'string' ? negocio_id : undefined,
    zone,
    props: clean,
    platform: Platform.OS,
    app_version: appVersion(),
  });
  if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
  persist();
  schedule();
}

/** Manda lo pendiente en lotes de 50; si no hay red, se queda para la próxima. */
export async function flushEvents(): Promise<void> {
  if (!enabled() || flushing) return;
  flushing = true;
  try {
    await ensureLoaded();
    if (!queue.length) return;
    const { supabase } = await import('./supabase');
    const install = await installId();
    while (queue.length) {
      const batch = queue.slice(0, BATCH);
      const { error } = await supabase.rpc('track_events', { p_install: install, p_events: batch });
      if (error) break;
      const sent = new Set(batch);
      queue = queue.filter((event) => !sent.has(event));
      persist();
    }
  } catch { /* sin red: se reintenta después */ } finally {
    flushing = false;
  }
}

let started = false;
/** Arranca el envío: al irse la app al fondo se manda lo pendiente. */
export function startAnalytics() {
  if (started || !enabled()) return;
  started = true;
  void ensureLoaded().then(() => { if (queue.length) schedule(); });
  AppState.addEventListener('change', (state) => { if (state === 'background') void flushEvents(); });
}
