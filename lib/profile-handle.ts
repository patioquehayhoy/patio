import { supabase } from './supabase';

// @usuario y «Sobre ti» como en Instagram (migración 20261203090000): un usuario por
// persona, único, de 3 a 24 letras minúsculas, números, punto o guion bajo, sin punto al
// principio, al final ni dos seguidos. «Sobre ti», 160 letras de puro texto.

export const HANDLE_MAX = 24;
export const BIO_MAX = 160;

export type HandleStatus = 'available' | 'taken' | 'reserved' | 'invalid' | 'unknown';

/** Lo que se escribe, ya como usuario: sin @, sin acentos ni espacios, en minúsculas. */
export function cleanHandle(raw: string): string {
  return raw
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, HANDLE_MAX);
}

/** ¿Cumple el formato? (lo mismo que revisa el servidor) */
export function handleIsValid(handle: string): boolean {
  return /^[a-z0-9._]{3,24}$/.test(handle) && !/(^\.|\.$|\.\.)/.test(handle);
}

/** La primera propuesta, como Instagram al crear la cuenta: nombre.apellido. */
export function suggestHandle(first: string, last: string): string {
  const part = (value: string) => cleanHandle(value.replace(/[\s'-]+/g, '')).replace(/\./g, '');
  const joined = [part(first), part(last)].filter(Boolean).join('.');
  return joined.slice(0, HANDLE_MAX).replace(/[._]+$/, '');
}

// El mismo patrón que el servidor (user_profiles_bio_without_links).
const LINK = /(https?:\/\/|www\.|\.(com|mx|net|org|link|ly|ee|app|io|gg|site|store|shop)(\/|\s|$))/i;
/** ¿Trae un enlace? «Sobre ti» es solo texto: los enlaces son la puerta del spam. */
export function hasLink(text: string): boolean {
  return LINK.test(text);
}

// En desarrollo, sin cuenta: unos usuarios ya tomados para ver ese caso.
const DEMO_TAKEN = new Set(['arturito', 'diego', 'carol.cafe', 'tacosorinoco']);

/** ¿Está libre? Si no se puede preguntar (sin red), `unknown`: decide el servidor al guardar. */
export async function checkHandle(handle: string): Promise<HandleStatus> {
  if (!handleIsValid(handle)) return 'invalid';
  try {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session && typeof __DEV__ !== 'undefined' && __DEV__) {
      if (/^(patio|quehayhoy)/.test(handle)) return 'reserved';
      return DEMO_TAKEN.has(handle) ? 'taken' : 'available';
    }
    const { data, error } = await supabase.rpc('handle_available', { p_handle: handle });
    if (error || typeof data !== 'string') return 'unknown';
    return ['available', 'taken', 'reserved', 'invalid'].includes(data) ? data as HandleStatus : 'unknown';
  } catch {
    return 'unknown';
  }
}
