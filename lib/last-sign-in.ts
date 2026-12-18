import AsyncStorage from '@react-native-async-storage/async-storage';

// «La última vez entraste con Google.» (16 dic 2026). Jev, 60 personas: 88 % quiere que el
// acceso diga con qué entró la última vez y que pregunte antes de entrar con otro correo; así
// nadie abre una segunda cuenta sin querer (con el negocio, la fonda se queda en la otra). Lo
// recuerda este teléfono, no la cuenta: sirve al volver a entrar después de salir. Se borra al
// eliminar la cuenta (lib/account-storage.ts).

export type SignInMethod = 'apple' | 'google' | 'email';
export type LastSignIn = { method: SignInMethod; email: string | null };

export const LAST_SIGN_IN_KEY = '@patio_last_sign_in';
const METHODS: readonly string[] = ['apple', 'google', 'email'];
const NAMES: Record<SignInMethod, string> = { apple: 'Apple', google: 'Google', email: 'tu correo' };

const cleanEmail = (email: string | null | undefined) => email?.trim().toLowerCase() || null;

export async function rememberSignIn(method: SignInMethod, email?: string | null): Promise<void> {
  const value: LastSignIn = { method, email: cleanEmail(email) };
  await AsyncStorage.setItem(LAST_SIGN_IN_KEY, JSON.stringify(value));
}

export async function loadLastSignIn(): Promise<LastSignIn | null> {
  try {
    const raw = await AsyncStorage.getItem(LAST_SIGN_IN_KEY);
    const parsed = raw ? (JSON.parse(raw) as { method?: unknown; email?: unknown } | null) : null;
    if (!parsed || typeof parsed.method !== 'string' || !METHODS.includes(parsed.method)) return null;
    return { method: parsed.method as SignInMethod, email: typeof parsed.email === 'string' ? cleanEmail(parsed.email) : null };
  } catch {
    return null;
  }
}

/**
 * «La última vez entraste con Google.», arriba de los botones; solo si ese botón está en
 * pantalla (con el correo, siempre). Sin registro, null.
 */
export function lastSignInLine(last: LastSignIn | null, shown: { apple: boolean; google: boolean }): string | null {
  if (!last) return null;
  if (last.method !== 'email' && !shown[last.method]) return null;
  return `La última vez entraste con ${NAMES[last.method]}.`;
}

/**
 * Antes de mandar el código a un correo distinto del de la última vez: ¿es otra cuenta? Con
 * Apple no se dice el correo (puede ser el que Apple oculta). null si es el mismo o no hay registro.
 */
export function otherAccountQuestion(last: LastSignIn | null, email: string): { title: string; message: string } | null {
  if (!last?.email || last.email === cleanEmail(email)) return null;
  const where = last.method === 'email' ? last.email : NAMES[last.method];
  return { title: '¿Entrar con otra cuenta?', message: `La última vez entraste con ${where}. Con otro correo entras a otra cuenta.` };
}

/**
 * El enlace del correo no dice con qué se entró: si la cuenta tiene una sola forma de entrar,
 * es esa. Con varias, null (no se adivina).
 */
export function onlyMethodOf(user: { app_metadata?: Record<string, unknown> } | null | undefined): SignInMethod | null {
  const providers = user?.app_metadata?.providers;
  if (!Array.isArray(providers) || providers.length !== 1) return null;
  const [provider] = providers;
  return typeof provider === 'string' && METHODS.includes(provider) ? (provider as SignInMethod) : null;
}
