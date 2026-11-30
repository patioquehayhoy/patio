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
};

const PREFERENCE_COLUMNS: Record<keyof NotificationPreferences, string> = {
  patioPublications: 'patio_publications',
  businessActivity: 'business_activity',
  productUpdates: 'product_updates',
  specialNotices: 'special_notices',
  newPlaces: 'new_places',
  socialActivity: 'social_activity',
  dailySummary: 'daily_summary',
  paused: 'paused',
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
 * Called only after an explicit high-value action (enabling an alert category),
 * never from saving a Patio or during app launch.
 */
export async function registerCurrentDeviceForPush(): Promise<boolean> {
  return withSessionLock(registerPushDevice);
}

async function registerPushDevice(): Promise<boolean> {
  const userId = await currentUserId();
  const Notifications = notificationsModule();
  if (!Notifications || Platform.OS === 'web') return false;

  if (!await requestSystemNotificationPermission()) return false;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new Error('Falta extra.eas.projectId para registrar push.');
  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  // Persist before the write so even a lost response can be cleaned up on logout.
  await rememberPushDevice(token.data);

  const { error } = await supabase.from('push_devices').upsert(
    {
      user_id: userId,
      expo_push_token: token.data,
      platform: Platform.OS,
      active: true,
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: 'expo_push_token' },
  );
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
    patioPublications: data?.patio_publications ?? false,
    businessActivity: data?.business_activity ?? true,
    productUpdates: data?.product_updates ?? false,
    specialNotices: data?.special_notices ?? false,
    newPlaces: data?.new_places ?? false,
    socialActivity: data?.social_activity ?? true,
    dailySummary: data?.daily_summary ?? true,
    paused: data?.paused ?? false,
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
  if (Object.values(patch).some(Boolean)) await registerCurrentDeviceForPush().catch(() => false);
  return getRemoteNotificationPreferences();
}

// Seguir un lugar y recibir sus avisos son cosas distintas, como la campana
// de YouTube o de Instagram: patio_follows guarda, por lugar, si la persona
// quiere sus avisos (notifications_enabled). La fila vive mientras lo sigue,
// aunque apague «Menú de hoy» en general, para no perder lo que eligió lugar
// por lugar; el servidor revisa también ese interruptor general.
export async function syncSavedPatioNotificationSubscriptions(savedPatioIds: string[]): Promise<void> {
  const userId = await currentUserId();
  const desired = [...new Set(savedPatioIds.filter(isUuid))];
  const { data: current, error: readError } = await supabase
    .from('patio_follows')
    .select('negocio_id')
    .eq('user_id', userId);
  if (readError) throw readError;

  const currentIds = (current ?? []).map((row) => row.negocio_id as string);
  const toRemove = currentIds.filter((id) => !desired.includes(id));
  const toAdd = desired.filter((id) => !currentIds.includes(id));

  if (toRemove.length) {
    const { error } = await supabase
      .from('patio_follows')
      .delete()
      .eq('user_id', userId)
      .in('negocio_id', toRemove);
    if (error) throw error;
  }
  if (toAdd.length) {
    const { error } = await supabase.from('patio_follows').upsert(
      toAdd.map((fonditaId) => ({
        user_id: userId,
        negocio_id: fonditaId,
        notifications_enabled: true,
        updated_at: new Date().toISOString(),
      })),
      // Nunca pisa una fila existente: un «Silenciar» tocado al mismo tiempo gana.
      { onConflict: 'user_id,negocio_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  }
}

/** Deja de seguir en el servidor solo estos lugares; los demás no se tocan. */
export async function removePatioFollows(patioIds: string[]): Promise<void> {
  const ids = [...new Set(patioIds.filter(isUuid))];
  if (!ids.length) return;
  const { error } = await supabase
    .from('patio_follows')
    .delete()
    .eq('user_id', await currentUserId())
    .in('negocio_id', ids);
  if (error) throw error;
}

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

export async function getPatioNotificationModes(): Promise<Map<string, PatioNotifyMode>> {
  const userId = await currentUserId();
  const { data, error } = await supabase.from('patio_follows').select('negocio_id,notifications_enabled,every_time').eq('user_id', userId);
  if (error) throw error;
  return new Map((data ?? []).map((row) => [
    row.negocio_id as string,
    !row.notifications_enabled ? 'off' : row.every_time ? 'every' : 'digest',
  ]));
}

export async function setPatioNotificationMode(patioId: string, mode: PatioNotifyMode): Promise<void> {
  if (!isUuid(patioId)) return;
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
