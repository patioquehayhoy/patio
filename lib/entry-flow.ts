import AsyncStorage from '@react-native-async-storage/async-storage';

import { activeLocalAccount } from '@/lib/account-storage';
import { initializeSignedInUser } from '@/lib/auth';
import { FONDITA_ID_KEY, isNetworkError } from '@/lib/db';
import { setFonditaId } from '@/lib/user-store';
import { supabase } from '@/lib/supabase';
import { setAnalyticsRole } from './analytics';

export const USER_ROLE_KEY = '@patio_user_role';
export const ONBOARDING_DONE_KEY = 'onboarding_done';

export type UserRole = 'foodie' | 'fondero';
export type PostOnboardingRoute = '/explorar' | '/fondero-acceso' | '/patio-smart' | '/hoy';

function parseRole(value: unknown): UserRole | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate === 'foodie' || candidate === 'fondero' ? candidate : null;
}

export async function saveUserRole(role: UserRole): Promise<void> {
  setAnalyticsRole(role === 'fondero' ? 'negocio' : 'comensal');
  await AsyncStorage.setItem(USER_ROLE_KEY, role);
}

export async function getUserRole(): Promise<UserRole | null> {
  return parseRole(await AsyncStorage.getItem(USER_ROLE_KEY).catch(() => null));
}

export async function hasCompletedOnboarding(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDING_DONE_KEY).catch(() => null)) === '1';
}

/**
 * Sin señal: a dónde va quien ya tiene su cuenta en este teléfono, con el negocio guardado.
 * No cambia de cuenta local. null si aquí no hay cuenta.
 */
export async function offlineDestination(role: UserRole | null): Promise<'/hoy' | '/explorar' | '/patio-smart' | null> {
  const account = await activeLocalAccount().catch(() => null);
  if (!account) return null;
  if (role === 'foodie') return '/explorar';
  const businessId = await AsyncStorage.getItem(FONDITA_ID_KEY).catch(() => null);
  if (businessId) {
    setFonditaId(businessId);
    return '/hoy';
  }
  // Negocio sin id guardado: el alta lo pide antes de guardar (lib/smart-setup.ts).
  return role === 'fondero' ? '/patio-smart' : null;
}

/**
 * Closes the shared introduction without losing the user's original intent.
 * An explicit route param wins; persisted role is the safe fallback for old
 * deep links and older persisted sessions.
 */
export async function completeOnboarding(intent?: unknown): Promise<PostOnboardingRoute> {
  const explicitRole = parseRole(intent);
  const role = explicitRole ?? await getUserRole() ?? 'foodie';

  await Promise.all([
    AsyncStorage.setItem(ONBOARDING_DONE_KEY, '1').catch(() => {}),
    saveUserRole(role).catch(() => {}),
  ]);

  if (role !== 'fondero') return '/explorar';

  const sessionResult = await supabase.auth.getSession().catch(() => null);
  const session = sessionResult?.data.session;
  if (!session) {
    // Con el token vencido y sin señal no hay sesión, pero tampoco se salió.
    if (!sessionResult || isNetworkError(sessionResult.error)) return await offlineDestination('fondero') ?? '/fondero-acceso';
    return '/fondero-acceso';
  }

  try {
    const { needsSetup } = await initializeSignedInUser(session);
    return needsSetup ? '/patio-smart' : '/hoy';
  } catch (error) {
    // Sin señal, el negocio guardado abre Hoy en vez de repetir el alta.
    if (isNetworkError(error)) return await offlineDestination('fondero') ?? '/patio-smart';
    // A signed-in business must never fall through to the Foodie map because
    // profile hydration failed. Patio Smart can recover once connectivity is back.
    return '/patio-smart';
  }
}
