import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { requestSystemNotificationPermission } from '@/lib/community-notifications';
import type { HorarioSemanal } from '@/lib/horario';
import { localMenuDate } from '@/lib/menu-date';
import { publishReminderMinute } from '@/lib/publish-timing';
import { getLocalMenus } from '@/lib/menu-history';
import { getFonditaHorarioSemanal, getFonditaId, getTipoNegocio } from '@/lib/menu-store';
import { defaultRitmo, getCachedRitmo } from '@/lib/ritmo';
import { getClosedDays } from '@/lib/closed-days';
import { cancelScheduledReminders, REMINDER_STORAGE_KEYS } from '@/lib/reminder-cleanup';

// Recordatorios que programa el propio teléfono: funcionan sin cuenta y sin
// servidor. «Publicar» avisa al negocio a las 10 solo los días que aún no
// publica; «Hora de comer» recuerda al Foodie a la 1 qué hay hoy.
export type ReminderKind = 'publish' | 'lunch';

const STORAGE_KEY: Record<ReminderKind, string> = {
  publish: REMINDER_STORAGE_KEYS[0],
  lunch: REMINDER_STORAGE_KEYS[1],
};
// La hora del aviso (una hora antes de abrir) vive en lib/publish-timing.ts:
// la comparten el aviso, el menú programado y el resumen del servidor.
export { publishReminderMinute };
const LUNCH_HOUR = 13;
// Se programa hasta 3 semanas (los avisos semanales caben; iOS guarda 64).
const PUBLISH_DAYS_AHEAD = 21;
// Jev (docs/research/jev-publicar-avisos-2026-11-21.json): tras 3 días que
// abres sin publicar, el aviso deja de ser diario (pausa 53 %, semanal 45 %,
// seguir diario 3 %). Pregunta una vez y luego avisa una vez por semana;
// publicar otra vez lo regresa a diario.
const MISSED_BEFORE_PAUSE = 3;
const WEEK_DAYS = 7;
// Desde cuándo cuentan los días sin publicar: no se castiga lo de antes de
// prender el aviso ni lo de antes de «Avísame a diario».
const PUBLISH_SINCE_KEY = '@patio_publish_reminder_since';
// Botones del aviso (categorías de iOS/Android).
export const PUBLISH_CATEGORY = 'publish-reminder';
export const PUBLISH_ASK_CATEGORY = 'publish-reminder-ask';
export const ACTION_CLOSED_TODAY = 'closed-today';
export const ACTION_DAILY_AGAIN = 'daily-again';
// Carta fija: una vez al mes «¿Siguen igual tus precios?» con «Siguen igual».
export const PRICES_CATEGORY = 'prices-check';
export const ACTION_PRICES_SAME = 'prices-same';

/**
 * Con carta fija (ritmo 'carta'): el primer día que abre de cada mes, a la
 * hora del aviso (1 h antes de abrir), los próximos `months` meses.
 */
export function planPriceChecks(now: Date, horario: HorarioSemanal | null, months = 3): Date[] {
  const dates: Date[] = [];
  for (let offset = 0; offset <= months && dates.length < months; offset++) {
    for (let dayOfMonth = 1; dayOfMonth <= 7; dayOfMonth++) {
      const day = new Date(now.getFullYear(), now.getMonth() + offset, dayOfMonth);
      const minute = publishReminderMinute(horario, day.getDay());
      if (minute == null) continue;
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(minute / 60), minute % 60, 0);
      if (at > now) dates.push(at);
      break;
    }
  }
  return dates;
}

export type PlannedReminder = { date: Date; kind: 'daily' | 'ask' | 'weekly' };

const dayKey = (date: Date) => localMenuDate(date);
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/**
 * Qué avisos programar (puro, para probarlo): diarios mientras lleve menos de
 * 3 días que abre sin publicar; al llegar a 3, uno que pregunta y después uno
 * por semana. Supone que los días que vienen no publica (si publica, se
 * vuelve a programar).
 */
export function planPublishReminders({ now, horario, published, publishedToday, since, closed = new Set() }: {
  now: Date;
  horario: HorarioSemanal | null;
  /** Fechas publicadas («2026-11-21»). */
  published: Set<string>;
  publishedToday: boolean;
  /** Desde qué día cuentan los días sin publicar. */
  since: Date;
  /** Días que avisó «Hoy no abrimos»: no cuentan como días sin publicar. */
  closed?: Set<string>;
}): PlannedReminder[] {
  const opens = (date: Date) => publishReminderMinute(horario, date.getDay()) != null && !closed.has(dayKey(date));
  // Hoy cuenta como publicado también si ya está en la lista (un menú programado para hoy).
  const doneToday = publishedToday || published.has(dayKey(now));
  const start = new Date(since.getFullYear(), since.getMonth(), since.getDate());
  let missed = 0;
  for (let back = 1; back <= 30; back++) {
    const day = addDays(now, -back);
    if (day < start) break;
    if (published.has(dayKey(day))) break;
    if (opens(day)) missed += 1;
  }
  const plan: PlannedReminder[] = [];
  let nextWeekly: Date | null = null;
  for (let ahead = 0; ahead < PUBLISH_DAYS_AHEAD; ahead++) {
    const base = addDays(now, ahead);
    const minute = publishReminderMinute(horario, base.getDay());
    if (minute == null || closed.has(dayKey(base))) continue;
    // Un día que ya tiene menú (lo dejó programado) no lleva aviso y cuenta como publicado.
    if (ahead > 0 && published.has(dayKey(base))) { missed = 0; continue; }
    const date = new Date(base.getFullYear(), base.getMonth(), base.getDate(), Math.floor(minute / 60), minute % 60, 0);
    if (ahead === 0 && (doneToday || date <= now)) {
      // Hoy ya no hay aviso, pero si hoy no publica también cuenta.
      if (!doneToday && date <= now) missed += 1;
      continue;
    }
    if (missed < MISSED_BEFORE_PAUSE) {
      plan.push({ date, kind: 'daily' });
      missed += 1;
    } else if (!nextWeekly) {
      plan.push({ date, kind: 'ask' });
      nextWeekly = addDays(base, WEEK_DAYS);
    } else if (base >= nextWeekly) {
      plan.push({ date, kind: 'weekly' });
      nextWeekly = addDays(base, WEEK_DAYS);
    }
  }
  return plan;
}

async function publishSince(): Promise<Date> {
  const raw = await AsyncStorage.getItem(PUBLISH_SINCE_KEY).catch(() => null);
  const parsed = raw ? new Date(raw) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
  // Quien ya lo tenía prendido empieza a contar hoy.
  const now = new Date();
  await AsyncStorage.setItem(PUBLISH_SINCE_KEY, now.toISOString()).catch(() => {});
  return now;
}

/** «Avísame a diario» (o prenderlo): los días sin publicar empiezan a contar hoy. */
export async function resumeDailyPublishReminder(publishedToday = false) {
  await AsyncStorage.setItem(PUBLISH_SINCE_KEY, new Date().toISOString()).catch(() => {});
  await syncPublishReminder(publishedToday);
}

/** Los botones de los avisos de publicar. Se registran al abrir la app. */
export async function registerReminderCategories() {
  const N = notifications();
  if (!N) return;
  await N.setNotificationCategoryAsync(PUBLISH_CATEGORY, [
    { identifier: ACTION_CLOSED_TODAY, buttonTitle: 'Hoy no abro', options: { opensAppToForeground: true } },
  ]).catch(() => {});
  await N.setNotificationCategoryAsync(PRICES_CATEGORY, [
    { identifier: ACTION_PRICES_SAME, buttonTitle: 'Siguen igual', options: { opensAppToForeground: true } },
  ]).catch(() => {});
  await N.setNotificationCategoryAsync(PUBLISH_ASK_CATEGORY, [
    { identifier: ACTION_DAILY_AGAIN, buttonTitle: 'Avísame a diario', options: { opensAppToForeground: true } },
    { identifier: ACTION_CLOSED_TODAY, buttonTitle: 'Hoy no abro', options: { opensAppToForeground: true } },
  ]).catch(() => {});
}

function notifications(): typeof import('expo-notifications') | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications') as typeof import('expo-notifications');
  } catch {
    return null;
  }
}

export async function getReminder(kind: ReminderKind): Promise<boolean> {
  return (await AsyncStorage.getItem(STORAGE_KEY[kind]).catch(() => null)) === '1';
}


/** Devuelve false si el teléfono no dio permiso; en ese caso queda apagado. */
export async function setReminder(kind: ReminderKind, enabled: boolean, publishedToday = false): Promise<boolean> {
  if (enabled && !await requestSystemNotificationPermission()) return false;
  await AsyncStorage.setItem(STORAGE_KEY[kind], enabled ? '1' : '0');
  if (kind === 'publish' && enabled) await AsyncStorage.setItem(PUBLISH_SINCE_KEY, new Date().toISOString()).catch(() => {});
  if (kind === 'publish') await syncPublishReminder(publishedToday);
  else await syncLunchReminder();
  return true;
}

async function syncLunchReminder() {
  const N = notifications();
  if (!N) return;
  await cancelScheduledReminders(['lunch-reminder']);
  if (!await getReminder('lunch')) return;
  await N.scheduleNotificationAsync({
    identifier: 'lunch-reminder',
    content: { title: 'Hora de comer', body: 'Descubre qué comer cerca de ti.', data: { route: '/explorar' } },
    trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: LUNCH_HOUR, minute: 0, channelId: 'default' },
  });
}

/**
 * El aviso de publicar dice quién se lo pierde (encaje lenguaje/mercado; Jev, 24 negocios,
 * 1 dic 2026: «Tus 186 seguidores todavía no ven el menú de hoy» 52 % publica antes de
 * abrir, frente a 25 % de «¿Ya publicaste lo de hoy?»). Sin seguidores, quien busca cerca.
 * Abre el editor con tu último menú: cambias lo que no hay y publicas.
 */
export function publishReminderBody(followers: number | null): string {
  if (!followers) return 'Quien busca comer cerca todavía no ve tu menú de hoy.';
  if (followers === 1) return 'Tu seguidor todavía no ve el menú de hoy.';
  return `Tus ${followers.toLocaleString('es-MX')} seguidores todavía no ven el menú de hoy.`;
}

const REMINDER_COPY: Record<PlannedReminder['kind'], { title: string; body?: string; categoryIdentifier: string }> = {
  daily: { title: 'Menú de hoy', categoryIdentifier: PUBLISH_CATEGORY },
  ask: { title: '¿Te seguimos avisando a diario?', body: 'Llevas unos días sin publicar. Desde hoy te avisamos una vez por semana.', categoryIdentifier: PUBLISH_ASK_CATEGORY },
  weekly: { title: 'Menú de hoy', categoryIdentifier: PUBLISH_ASK_CATEGORY },
};

/**
 * Reprograma los avisos de publicar: solo los días que abres, una hora antes
 * de abrir, se salta hoy si ya publicaste, y tras 3 días sin publicar pasa a
 * uno por semana (`planPublishReminders`).
 */
export async function syncPublishReminder(publishedToday: boolean) {
  const N = notifications();
  if (!N) return;
  await cancelScheduledReminders(['publish-reminder']);
  if (!await getReminder('publish')) return;
  // Carta fija: nada diario; una vez al mes, revisar precios.
  const ritmo = (await getCachedRitmo()) ?? defaultRitmo(getTipoNegocio());
  if (ritmo === 'carta') {
    for (const [index, date] of planPriceChecks(new Date(), getFonditaHorarioSemanal()).entries()) {
      await N.scheduleNotificationAsync({
        identifier: `publish-reminder-precios-${index}`,
        content: { title: '¿Siguen igual tus precios?', body: 'Si cambió algo, toca para ajustar tu carta.', categoryIdentifier: PRICES_CATEGORY, data: { type: 'prices_check' } },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date, channelId: 'default' },
      });
    }
    return;
  }
  const menus = await getLocalMenus().catch(() => []);
  const plan = planPublishReminders({
    now: new Date(),
    horario: getFonditaHorarioSemanal(),
    published: new Set(menus.filter((menu) => menu.published).map((menu) => menu.fecha)),
    publishedToday,
    since: await publishSince(),
    closed: await getClosedDays().catch(() => new Set<string>()),
  });
  // Cuántos te siguen, para decir quién se pierde el menú (sin red, el aviso habla de quien busca cerca).
  const businessId = getFonditaId();
  const followers = businessId ? await import('@/lib/business-stats')
    .then(({ getBusinessStats }) => getBusinessStats(businessId))
    .then((stats) => stats?.saves ?? null)
    .catch(() => null) : null;
  for (const [index, item] of plan.entries()) {
    const copy = REMINDER_COPY[item.kind];
    await N.scheduleNotificationAsync({
      identifier: `publish-reminder-${index}`,
      content: { title: copy.title, body: copy.body ?? publishReminderBody(followers), categoryIdentifier: copy.categoryIdentifier, data: { type: 'publish_reminder' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: item.date, channelId: 'default' },
    });
  }
}
