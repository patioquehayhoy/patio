import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://gjfjsjlrgycrgmcbjrus.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_oByo8H5l6DntBVlw78HoGA_TqeAEt2l';
export const SUPABASE_AUTH_STORAGE_KEY = `sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`;

// Con la señal a medias una petición puede quedarse colgada y la rueda no acaba nunca (auditoría
// sin red, 28 dic 2026: M3). Subir fotos y las funciones tienen más tiempo; la lectura del menú
// se corta sola a los 120 s (lib/vision.ts), así que aquí va más holgada.
export function requestLimit(url: string): number {
  if (url.includes('/functions/v1/read-menu')) return 150_000;
  if (url.includes('/storage/v1/')) return 120_000;
  if (url.includes('/functions/v1/')) return 90_000;
  return 30_000;
}

export async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === 'string' ? input : 'url' in input ? input.url : String(input);
  const controller = new AbortController();
  const outer = init?.signal;
  const cancel = () => controller.abort();
  if (outer?.aborted) cancel();
  else outer?.addEventListener('abort', cancel);
  let expired = false;
  const timer = setTimeout(() => { expired = true; controller.abort(); }, requestLimit(url));
  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    // eslint-disable-next-line no-console
    if (__DEV__ && response.status >= 400) console.warn('[red]', response.status, url.replace(/\?.*/, ''));
    return response;
  } catch (error) {
    // eslint-disable-next-line no-console
    if (__DEV__) console.warn('[red]', url.replace(/\?.*/, ''), expired ? 'timed out' : String((error as Error)?.message ?? error));
    // Se lee como falta de señal (`isNetworkError`), no como «vacío» ni «sin sesión».
    if (expired) throw new TypeError('Network request failed: timed out');
    throw error;
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener('abort', cancel);
  }
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: { fetch: fetchWithTimeout },
  auth: {
    storageKey: SUPABASE_AUTH_STORAGE_KEY,
    ...(Platform.OS !== 'web' && { storage: AsyncStorage }),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});

/** Only after Auth confirms account deletion: remove a stale token if logout's
 * network request fails. Supabase reads its session from this same storage. */
export async function clearDeletedAccountSession(): Promise<void> {
  const keys = [SUPABASE_AUTH_STORAGE_KEY, `${SUPABASE_AUTH_STORAGE_KEY}-code-verifier`, `${SUPABASE_AUTH_STORAGE_KEY}-user`];
  if (Platform.OS === 'web') {
    for (const key of keys) globalThis.localStorage?.removeItem(key);
  } else {
    await AsyncStorage.multiRemove(keys);
  }
}
