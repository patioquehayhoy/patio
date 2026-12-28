import { DEMO_BUSINESS_ID } from './business-demo';
import { isNewBusinessDemo } from './dev-new-business';
import type { HorarioSemanal } from './horario';
import { localMenuDate } from './menu-date';
import { supabase } from './supabase';

// Las últimas 20 semanas del negocio, día por día (Parco, 27 dic 2026; still aprobado
// docs/design/hoy-tablero-2-2026-12-27.png). De aquí salen «Semana» (esta contra la pasada) y
// «Tu constancia»: un círculo por día, de menos a más gente, vacío si no hubo menú; los días
// seguidos publicando (los que cierras no rompen la racha), los menús publicados y tu mejor día.

export type BusinessDay = { day: string; views: number; published: boolean };
export type BusinessDays = { days: BusinessDay[]; menusTotal: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const CONSTANCY_WEEKS = 20;

const shift = (day: string, by: number) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
};
const weekdayOf = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

export async function getBusinessDays(negocioId: string): Promise<BusinessDays | null> {
  if (__DEV__ && negocioId === DEMO_BUSINESS_ID) return demoDays();
  if (!UUID.test(negocioId)) return null;
  const { data, error } = await supabase.rpc('business_days', { target: negocioId });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  const days: BusinessDay[] = Array.isArray(row.days)
    ? row.days.map((entry: { day: string; views: number; published: boolean }) => ({ day: String(entry.day), views: Number(entry.views ?? 0), published: !!entry.published }))
    : [];
  return { days, menusTotal: Number(row.menus_total ?? 0) };
}

/** El negocio de desarrollo: abre de lunes a sábado y casi siempre publica. */
function demoDays(today = localMenuDate()): BusinessDays {
  const days: BusinessDay[] = [];
  for (let back = CONSTANCY_WEEKS * 7 - 1; back >= 0; back--) {
    const day = shift(today, -back);
    const closed = weekdayOf(day) === 0;
    const ramp = 1 - back / (CONSTANCY_WEEKS * 7);
    const wave = (Math.sin(back * 1.7) + 1) / 2;
    const skipped = !closed && back > 40 && back % 9 === 0;
    const views = closed ? 0 : Math.round(60 + ramp * 260 + wave * 90);
    days.push({ day, views: skipped ? Math.round(views * 0.3) : views, published: !closed && !skipped && back > 0 });
  }
  if (isNewBusinessDemo()) return { days: days.map((day) => ({ ...day, views: 0, published: false })), menusTotal: 0 };
  return { days, menusTotal: 214 };
}

/** ¿Ese día abre? Sin horario, todos. */
export const opensOn = (day: string, weekly: HorarioSemanal | null) => !weekly || !weekly[weekdayOf(day)]?.cerrado;

/** Siete días que terminan `end` días antes de hoy (0: esta semana; 7: la pasada). */
export function weekOf(days: BusinessDay[], end: number): BusinessDay[] {
  const last = days.length - 1 - end;
  return days.slice(Math.max(0, last - 6), last + 1);
}

export const total = (days: BusinessDay[]) => days.reduce((sum, day) => sum + day.views, 0);

/**
 * Días seguidos publicando, hacia atrás desde hoy. Hoy cuenta si ya publicaste; si no, la racha
 * sigue viva desde ayer. Los días que cierras (horario o «Hoy no abro») no la rompen.
 */
export function streakOf(days: BusinessDay[], weekly: HorarioSemanal | null, closedDays: Set<string>): number {
  let streak = 0;
  for (let index = days.length - 1; index >= 0; index--) {
    const day = days[index];
    if (day.published) { streak++; continue; }
    if (index === days.length - 1) continue;
    if (!opensOn(day.day, weekly) || closedDays.has(day.day)) continue;
    break;
  }
  return streak;
}

/** El día de la semana con más gente en promedio (de los que abres). null sin datos. */
export function bestWeekday(days: BusinessDay[]): number | null {
  const sums = Array(7).fill(0);
  const counts = Array(7).fill(0);
  for (const day of days) {
    if (!day.published || !day.views) continue;
    const weekday = weekdayOf(day.day);
    sums[weekday] += day.views;
    counts[weekday]++;
  }
  let best: number | null = null;
  for (let weekday = 0; weekday < 7; weekday++) {
    if (!counts[weekday]) continue;
    if (best === null || sums[weekday] / counts[weekday] > sums[best] / counts[best]) best = weekday;
  }
  return best;
}

/** De 0 (no publicaste) a 4 (de tus días con más gente), por cuartos de tu mejor día. */
export function levelOf(day: BusinessDay, top: number): 0 | 1 | 2 | 3 | 4 {
  if (!day.published) return 0;
  if (!top) return 1;
  return Math.min(4, Math.max(1, Math.ceil((day.views / top) * 4))) as 1 | 2 | 3 | 4;
}

/**
 * Las 20 semanas en columnas de lunes a domingo; la última columna termina en hoy y los días
 * que no han llegado van como null.
 */
export function constancyGrid(days: BusinessDay[]): (BusinessDay | null)[][] {
  if (!days.length) return [];
  const today = days[days.length - 1].day;
  const mondayOffset = (weekdayOf(today) + 6) % 7;
  const start = shift(today, -mondayOffset - (CONSTANCY_WEEKS - 1) * 7);
  const byDay = new Map(days.map((day) => [day.day, day]));
  // Empieza el primer día con algo (una visita o un menú): un negocio que acaba de llegar no ve
  // meses en gris como si no hubiera publicado (Parco, 28 dic 2026). Sin nada todavía, solo hoy.
  const since = days.find((day) => day.views > 0 || day.published)?.day ?? today;
  return Array.from({ length: CONSTANCY_WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, row) => {
      const day = shift(start, week * 7 + row);
      return day > today || day < since ? null : byDay.get(day) ?? { day, views: 0, published: false };
    }));
}

/** El mes que empieza en cada columna («ago», «sep»…), solo donde cambia. */
export function monthLabels(grid: (BusinessDay | null)[][]): { week: number; label: string }[] {
  const out: { week: number; label: string }[] = [];
  let last = '';
  grid.forEach((column, week) => {
    const first = column.find(Boolean);
    if (!first) return;
    const label = new Date(`${first.day}T12:00:00Z`).toLocaleDateString('es-MX', { month: 'short', timeZone: 'UTC' }).replace('.', '');
    if (label !== last) { if (week > 0 || column.every(Boolean)) out.push({ week, label }); last = label; }
  });
  return out;
}
