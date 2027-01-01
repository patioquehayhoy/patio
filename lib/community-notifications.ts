import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';
import { rememberPushDevice } from './push-device-session';
import { withSessionLock } from './session-queue';

type NotificationsModule = typeof import('expo-notifications');

export type NotificationPreferences = {
  patioPublications: boolean;
  businessActivity: boolean;
  productUpdates: boolean;
  specialNotices: boolean;
  newPlaces: boolean;
  socialActivity: boolean;
  dailySummary: boolean;
  paused: boolean;
  /** Correos (16 dic 2026, migración 20261216100000): cada uno con su enlace para dejar de recibirlos. */
  emailNews: boolean;
  emailSocial: boolean;
  emailTips: boolean;
};

const EMAIL_KEYS: (keyof NotificationPreferences)[] = ['emailNews', 'emailSocial', 'emailTips'];

const PREFERENCE_COLUMNS: Record<keyof NotificationPreferences, string> = {
  patioPublications: 'patio_publications',
  businessActivity: 'business_activity',
  productUpdates: 'product_updates',
  specialNotices: 'special_notices',
  newPlaces: 'new_places',
  socialActivity: 'social_activity',
  dailySummary: 'daily_summary',
  paused: 'paused',
  emailNews: 'email_news',
  emailSocial: 'email_social',
  emailTips: 'email_tips',
};

export class CommunitySignInRequiredError extends Error {
  constructor() {
    super('COMMUNITY_SIGN_IN_REQUIRED');
    this.name = 'CommunitySignInRequiredError';
  }
}

function notificationsModule(): NotificationsModule | null {
  try {
    return require('expo-notifications') as NotificationsModule;
  } catch {
    return null;
  }
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function requestSystemNotificationPermission(): Promise<boolean> {
  const Notifications = notificationsModule();
  if (!Notifications || Platform.OS === 'web') return false;
  // Android 13 only presents permission after a channel exists; the push
  // service uses this same channel id when publishing today's menu.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Avisos de Patio',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
    // Recién dado (al seguir, un recordatorio, Notificaciones): con sesión,
    // este teléfono queda listo para los avisos de su cuenta.
    if (permission.granted) void refreshPushDevice(true).catch(() => false);
  }
  return permission.granted;
}

async function currentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (!data.session?.user.id) throw new CommunitySignInRequiredError();
  return data.session.user.id;
}

export async function getSystemNotificationStatus(): Promise<'granted' | 'denied' | 'undetermined' | 'unavailable'> {
  const Notifications = notificationsModule();
  if (!Notifications || Platform.OS === 'web') return 'unavailable';
  const permission = await Notifications.getPermissionsAsync();
  if (permission.granted) return 'granted';
  if (!permission.canAskAgain) return 'denied';
  return 'undetermined';
}

/**
 * Pide el permiso si hace falta: solo después de un gesto que lo explica
 * (prender un aviso o seguir un lugar con cuenta), nunca al abrir Patio.
 */
export async function registerCurrentDeviceForPush(): Promise<boolean> {
  return withSessionLock(registerPushDevice);
}

let lastPushRefresh: { userId: string; at: number } | null = null;
const PUSH_REFRESH_MS = 6 * 60 * 60_000;

/**
 * Con sesión y el permiso ya dado, este teléfono queda registrado para los
 * avisos de su cuenta (push_devices) al abrir Patio, al volver a ella y al
 * entrar. No pregunta nada. Hasta el 5 dic 2026 solo se registraba al prender
 * un interruptor en Notificaciones: quien seguía lugares sin entrar ahí nunca
 * recibía sus avisos, y un teléfono que cambiaba de token dejaba de recibirlos.
 */
export async function refreshPushDevice(force = false): Promise<boolean> {
  const Notifications = notificationsModule();
  if (!Notifications || Platform.OS === 'web') return false;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.is_anonymous) return false;
  if (!force && lastPushRefresh?.userId === user.id && Date.now() - lastPushRefresh.at < PUSH_REFRESH_MS) return true;
  if (!(await Notifications.getPermissionsAsync()).granted) return false;
  const registered = await registerCurrentDeviceForPush();
  if (registered) lastPushRefresh = { userId: user.id, at: Date.now() };
  return registered;
}

async function registerPushDevice(): Promise<boolean> {
  await currentUserId();
  const Notifications = notificationsModule();
  if (!Notifications || Platform.OS === 'web') return false;

  if (!await requestSystemNotificationPermission()) return false;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new Error('Falta extra.eas.projectId para registrar push.');
  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  // Persist before the write so even a lost response can be cleaned up on logout.
  await rememberPushDevice(token.data);

  // Por el servidor (migración 20261205120000): si el teléfono era de otra
  // cuenta (se borró la app sin cerrar sesión), pasa a la que entró, y los
  // avisos de la anterior dejan de llegar aquí.
  const { error } = await supabase.rpc('register_push_device', { p_token: token.data, p_platform: Platform.OS });
  if (error) throw error;
  return true;
}

export async function getRemoteNotificationPreferences(): Promise<NotificationPreferences> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('notification_preferences')
    // `*`: las columnas nuevas pueden faltar mientras su migración no corre.
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return {
    patioPublications: data?.patio_publications ?? true,
    businessActivity: data?.business_activity ?? true,
    productUpdates: data?.product_updates ?? false,
    specialNotices: data?.special_notices ?? false,
    newPlaces: data?.new_places ?? false,
    socialActivity: data?.social_activity ?? true,
    dailySummary: data?.daily_summary ?? true,
    paused: data?.paused ?? false,
    emailNews: data?.email_news ?? true,
    emailSocial: data?.email_social ?? true,
    emailTips: data?.email_tips ?? true,
  };
}

export async function updateRemoteNotificationPreferences(
  patch: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  const userId = await currentUserId();
  const payload: Record<string, boolean | string> = {
    user_id: userId,
    updated_at: new Date().toISOString(),
  };
  for (const [key, value] of Object.entries(patch) as [keyof NotificationPreferences, boolean | undefined][]) {
    if (value !== undefined) payload[PREFERENCE_COLUMNS[key]] = value;
  }
  const { error } = await supabase.from('notification_preferences').upsert(payload, { onConflict: 'user_id' });
  if (error) throw error;
  // Prender un aviso registra el teléfono; un correo no lo necesita.
  const pushOn = (Object.entries(patch) as [keyof NotificationPreferences, boolean | undefined][])
    .some(([key, value]) => value && !EMAIL_KEYS.includes(key));
  if (pushOn) await registerCurrentDeviceForPush().catch(() => false);
  return getRemoteNotificationPreferences();
}

// Seguir un lugar y recibir sus avisos son cosas distintas, como la campana
// de YouTube o de Instagram: patio_follows guarda, por lugar, si la persona
// quiere sus avisos (notifications_enabled). La fila nace al seguir y se va al
// dejar de seguir, siempre por lib/favorites.ts y lib/sync-outbox.ts; vive
// aunque apague «Menú de hoy» en general, para no perder lo que eligió lugar
// por lugar; el servidor revisa también ese interruptor general.

/**
 * Notificaciones de cada lugar que sigues (2026-11-21): la campana de YouTube
 * tal cual, con sus palabras y su valor por defecto (Ayuda de YouTube,
 * «Administra las notificaciones de YouTube»): «Todas» (al momento),
 * «Personalizadas» (por defecto; en Patio, dentro de tu resumen del día) y
 * «Ninguna».
 */
export type PatioNotifyMode = 'every' | 'digest' | 'off';

export const PATIO_NOTIFY_LABELS: Record<PatioNotifyMode, string> = {
  every: 'Todas',
  digest: 'Personalizadas',
  off: 'Ninguna',
};

/** Qué significa cada una, en una línea (para ayudas y lectores de pantalla). */
export const PATIO_NOTIFY_HINTS: Record<PatioNotifyMode, string> = {
  every: 'Te avisamos al momento en que publica',
  digest: 'Va en tu resumen del día, junto con tus otros lugares',
  off: 'No te avisamos; lo ves en la app',
};

export const PATIO_NOTIFY_ICONS: Record<PatioNotifyMode, 'notifications' | 'notifications-outline' | 'notifications-off-outline'> = {
  every: 'notifications',
  digest: 'notifications-outline',
  off: 'notifications-off-outline',
};

// Los lugares de ejemplo de la app de desarrollo no existen en el servidor: su
// campana vive aquí mientras la app está abierta, para que «Elegir lugares» y
// la ficha digan lo mismo (Parco, 18 dic 2026: «mete ahí lugares sintéticos»).
const exampleNotifyModes = new Map<string, PatioNotifyMode>();

export async function getPatioNotificationModes(): Promise<Map<string, PatioNotifyMode>> {
  let userId: string;
  try {
    userId = await currentUserId();
  } catch (error) {
    // Sin cuenta, la app de desarrollo se ve como con cuenta (app/avisos.tsx).
    if (__DEV__ && error instanceof CommunitySignInRequiredError) return new Map(exampleNotifyModes);
    throw error;
  }
  const { data, error } = await supabase.from('patio_follows').select('negocio_id,notifications_enabled,every_time').eq('user_id', userId);
  if (error) throw error;
  const modes = new Map<string, PatioNotifyMode>((data ?? []).map((row) => [
    row.negocio_id as string,
    !row.notifications_enabled ? 'off' : row.every_time ? 'every' : 'digest',
  ]));
  if (__DEV__) exampleNotifyModes.forEach((mode, id) => modes.set(id, mode));
  return modes;
}

export async function setPatioNotificationMode(patioId: string, mode: PatioNotifyMode): Promise<void> {
  if (!isUuid(patioId)) {
    if (__DEV__) exampleNotifyModes.set(patioId, mode);
    return;
  }
  const userId = await currentUserId();
  const { error } = await supabase.from('patio_follows').upsert(
    { user_id: userId, negocio_id: patioId, notifications_enabled: mode !== 'off', every_time: mode === 'every', updated_at: new Date().toISOString() },
    { onConflict: 'user_id,negocio_id' },
  );
  if (error) throw error;
}

export async function announceMenuPublication(fonditaId: string): Promise<void> {
  const { error } = await supabase.functions.invoke('send-publication-notifications', {
    body: { fonditaId, kind: 'menu_published' },
  });
  if (error) throw error;
}
