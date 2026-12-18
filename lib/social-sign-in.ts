import type { Session } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { withLocalAccountTransition } from './account-storage';
import { track } from './analytics';
import { LOGIN_CALLBACK_URL } from './auth';
import { resolveLoginSession } from './auth-callback';
import { rememberSignIn } from './last-sign-in';
import { supabase } from './supabase';

// Entrar con Apple o con Google (16 dic 2026), además del correo con código. Apple va primero y
// al menos igual de visible (App Store 4.8 y su guía de «Sign in with Apple»); Google, con su
// interruptor `entrar_google` (lib/flags.ts), hasta que su cliente de Google Cloud exista.
// Apple trae su módulo nativo: se pide al usarlo para que un build viejo no se caiga.

type AppleModule = typeof import('expo-apple-authentication');

export function appleModule(): AppleModule | null {
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-apple-authentication') as AppleModule;
  } catch {
    return null;
  }
}

export async function appleSignInAvailable(): Promise<boolean> {
  const apple = appleModule();
  if (!apple) return false;
  return apple.isAvailableAsync().catch(() => false);
}

/** La persona cerró la hoja de Apple o la ventana de Google: no es un error que haya que decir. */
export class SignInCancelled extends Error {
  constructor() {
    super('SIGN_IN_CANCELLED');
    this.name = 'SignInCancelled';
  }
}

export async function signInWithApple(): Promise<Session> {
  const apple = appleModule();
  if (!apple) throw new Error('Entrar con Apple no está disponible en este teléfono.');
  let credential: Awaited<ReturnType<AppleModule['signInAsync']>>;
  try {
    credential = await apple.signInAsync({
      requestedScopes: [apple.AppleAuthenticationScope.FULL_NAME, apple.AppleAuthenticationScope.EMAIL],
    });
  } catch (error) {
    if ((error as { code?: string } | null)?.code === 'ERR_REQUEST_CANCELED') throw new SignInCancelled();
    throw new Error('No pudimos entrar con Apple. Inténtalo otra vez.');
  }
  const token = credential.identityToken;
  if (!token) throw new Error('No pudimos entrar con Apple. Inténtalo otra vez.');
  return withLocalAccountTransition(async (activate) => {
    const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token });
    if (error || !data.session) throw new Error('No pudimos entrar con Apple. Inténtalo otra vez.');
    // Apple da el nombre solo la primera vez: se guarda para proponerlo en «Tu perfil».
    const given = credential.fullName?.givenName?.trim();
    const family = credential.fullName?.familyName?.trim();
    if (given || family) {
      await supabase.auth.updateUser({ data: { given_name: given ?? '', family_name: family ?? '', full_name: [given, family].filter(Boolean).join(' ') } }).catch(() => null);
    }
    await activate(data.session.user.id);
    track('sign_in', { method: 'apple' });
    await rememberSignIn('apple', data.session.user.email).catch(() => {});
    return data.session;
  });
}

export async function signInWithGoogle(): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: LOGIN_CALLBACK_URL, skipBrowserRedirect: true },
  });
  if (error || !data?.url) throw new Error('No pudimos abrir Google. Inténtalo otra vez.');
  const result = await WebBrowser.openAuthSessionAsync(data.url, LOGIN_CALLBACK_URL);
  if (result.type !== 'success') throw new SignInCancelled();
  // El mismo intercambio que el enlace del correo (PKCE): uno solo aunque llegue dos veces.
  const session = await resolveLoginSession(result.url);
  track('sign_in', { method: 'google' });
  await rememberSignIn('google', session.user.email).catch(() => {});
  return session;
}
