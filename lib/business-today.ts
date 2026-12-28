import { supabase } from '@/lib/supabase';
import type { RichSegment } from '@/lib/typography';
import { getDemoBusinessSnapshot } from './business-demo';

// «Hoy» del negocio (v4 §3): vistas de su menú contra un día igual, los
// últimos 7 días y lo demás que pasó hoy. Solo responde al equipo del negocio
// (business_today; migraciones 20261109110000, 20261124090000 y, con quién y
// qué, 20261208120000).
export type TodayPerson = { id: string; name: string; avatarUrl?: string };
export type TodayReview = { id: string; authorId: string; name: string; avatarUrl?: string; stars: number; text?: string };

export type BusinessToday = {
  viewsToday: number;
  /** Promedio del mismo día en las últimas cuatro semanas con datos; null sin historia. */
  viewsUsual: number | null;
  week: { day: string; views: number }[];
  followersToday: number;
  dishLikesToday: number;
  reviewsToday: number;
  topDishes: { name: string; likes: number }[];
  /** Cuántos te siguen en total («312 seguidores»); null si el servidor aún no lo manda. */
  followersTotal: number | null;
  /** Los dos más recientes de hoy que se pueden mostrar: con nombre público y sin bloqueos. */
  newFollowers: TodayPerson[];
  /** Platillos con «me gusta» hoy, del que más al que menos (hasta 3), y cuántos fueron. Nunca quién. */
  likedDishes: string[];
  likedDishCount: number;
  /** La última reseña de hoy que se puede mostrar; cuántas fueron lo dice `reviewsToday`. */
  latestReview: TodayReview | null;
  /** Personas que abrieron tu ficha hoy, hora por hora (0 a 23, Ciudad de México); null sin el servidor nuevo. */
  viewsHours: number[] | null;
  /** Un día igual, hora por hora (promedio de cuatro semanas); null sin historia. */
  viewsHoursUsual: number[] | null;
  /** Cuándo hay más interés (90 días, con 20 vistas o más): gratis en el arranque (20 dic 2026). */
  peak: { weekday: number; hour: number } | null;
  /** Reseñas sin respuesta del negocio (30 días) y la más reciente: van en «Para hoy». */
  unansweredReviews: number;
  latestUnanswered: TodayReview | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

function personOf(raw: any): TodayPerson | null {
  const id = text(raw?.id);
  const name = text(raw?.name);
  if (!id || !name) return null;
  const avatar = text(raw?.avatar);
  return { id, name, ...(avatar ? { avatarUrl: avatar } : {}) };
}

function reviewOf(raw: any): TodayReview | null {
  const id = text(raw?.id);
  const name = text(raw?.name);
  const stars = Math.round(Number(raw?.stars));
  if (!id || !name || !(stars >= 1 && stars <= 5)) return null;
  const avatar = text(raw?.avatar);
  const note = text(raw?.text);
  return { id, authorId: text(raw?.author_id), name, stars, ...(avatar ? { avatarUrl: avatar } : {}), ...(note ? { text: note } : {}) };
}

function hoursOf(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length !== 24) return null;
  return raw.map((value) => Math.max(0, Number(value) || 0));
}

function peakOf(raw: any): BusinessToday['peak'] {
  const weekday = Number(raw?.weekday);
  const hour = Number(raw?.hour);
  return Number.isInteger(weekday) && weekday >= 0 && weekday <= 6 && Number.isInteger(hour) && hour >= 0 && hour <= 23 ? { weekday, hour } : null;
}

export async function getBusinessToday(negocioId: string): Promise<BusinessToday | null> {
  const demo = getDemoBusinessSnapshot(negocioId);
  if (demo) return demo.today;
  if (!UUID.test(negocioId)) return null;
  const { data, error } = await supabase.rpc('business_today', { target: negocioId });
  // Lanza: «no se pudo leer» no es «cero personas».
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  const topDishes: BusinessToday['topDishes'] = Array.isArray(row.top_dishes) ? row.top_dishes.map((dish: { name: string; likes: number }) => ({ name: String(dish.name ?? ''), likes: Number(dish.likes ?? 0) })).filter((dish: { name: string }) => dish.name) : [];
  return {
    viewsToday: Number(row.views_today ?? 0),
    viewsUsual: row.views_usual === null || row.views_usual === undefined ? null : Number(row.views_usual),
    week: Array.isArray(row.views_week) ? row.views_week.map((entry: { day: string; views: number }) => ({ day: String(entry.day), views: Number(entry.views ?? 0) })) : [],
    followersToday: Number(row.followers_today ?? 0),
    dishLikesToday: Number(row.dish_likes_today ?? 0),
    reviewsToday: Number(row.reviews_today ?? 0),
    topDishes,
    followersTotal: row.followers_total === null || row.followers_total === undefined ? null : Number(row.followers_total),
    newFollowers: Array.isArray(row.new_followers) ? row.new_followers.map(personOf).filter((person: TodayPerson | null): person is TodayPerson => !!person).slice(0, 2) : [],
    // Sin la migración de quién y qué, los nombres salen de lo que más gustó hoy (el mismo orden).
    likedDishes: (Array.isArray(row.liked_dishes) ? row.liked_dishes.map(text) : topDishes.map((dish) => dish.name)).filter(Boolean).slice(0, 3),
    likedDishCount: row.liked_dish_count === null || row.liked_dish_count === undefined ? topDishes.length : Number(row.liked_dish_count),
    latestReview: reviewOf(row.latest_review),
    viewsHours: hoursOf(row.views_hours),
    viewsHoursUsual: hoursOf(row.views_hours_usual),
    peak: peakOf(row.peak),
    unansweredReviews: Number(row.unanswered_reviews ?? 0),
    latestUnanswered: reviewOf(row.latest_unanswered),
  };
}

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** «8 más que un viernes normal», «Igual que un viernes normal». null sin historia. */
export function viewsComparison(today: number, usual: number | null, weekday: number, atThisHour = false): string | null {
  if (usual === null) return null;
  const diff = Math.round(today - usual);
  // Con las horas de un día igual se compara contra lo que llevaba a esta hora (22 dic 2026).
  const day = `un ${WEEKDAYS[weekday]} normal${atThisHour ? ' a esta hora' : ''}`;
  if (diff === 0) return `Igual que ${day}`;
  return `${Math.abs(diff).toLocaleString('es-MX')} ${diff > 0 ? 'más' : 'menos'} que ${day}`;
}

/**
 * Un renglón de «Lo de hoy» (Parco, 8 dic 2026, opción C): quién y qué, en una frase, como la
 * Actividad de Instagram. Los nombres van en negritas; quién da «me gusta» nunca se dice.
 */
export type TodayActivity = {
  key: 'followers' | 'likes' | 'reviews';
  /** La frase, con los nombres en negritas (`{ b }`). */
  sentence: RichSegment[];
  /** El segundo renglón, en gris. */
  detail?: string;
  /** Es lo que escribió quien reseñó: hasta tres renglones; tocarla la abre completa. */
  quote?: boolean;
  /** Las caras del recuadro: quienes te siguieron o quien reseñó. Sin nadie que mostrar, el ícono. */
  people: TodayPerson[];
  /** Con una sola reseña hoy, la que se abre. */
  reviewId?: string;
  /** Lo que lee VoiceOver: la fila completa. */
  label: string;
};

const amount = (value: number) => value.toLocaleString('es-MX');
/** «Caro M.» nunca se parte: la inicial va con su nombre. */
const glued = (name: string) => name.replace(/\s+(\p{L}\.)$/u, ' $1');
const spoken = (segments: RichSegment[]) => segments.map((part) => (typeof part === 'string' ? part : part.b)).join('').replace(/ /g, ' ');
/** Dentro de la frase, «Sopa de fideo» va como «sopa de fideo»; lo que trae otras mayúsculas se queda. */
const inSentence = (name: string) => (/^\p{Lu}[^\p{Lu}]*$/u.test(name) ? name.charAt(0).toLocaleLowerCase('es-MX') + name.slice(1) : name);

/** «Chiles en nogada, sopa de fideo y 2 más»: hasta tres por su nombre y, si hay más, cuántos. */
export function dishesLine(names: string[], total: number): string | undefined {
  const all = Math.max(total, names.length);
  if (!names.length) return undefined;
  const shown = all > names.length ? names.slice(0, Math.min(2, names.length)) : names.slice(0, 3);
  const parts = shown.map((name, index) => (index ? inSentence(name) : name));
  const rest = all - shown.length;
  if (rest > 0) return `${parts.join(', ')} y ${amount(rest)} más`;
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`;
}

function followersRow(today: BusinessToday): TodayActivity | null {
  const people = today.newFollowers.slice(0, 2);
  const count = Math.max(today.followersToday, people.length);
  if (!count) return null;
  const rest = count - people.length;
  const [first, second] = people.map((person) => ({ b: glued(person.name) }));
  const sentence: RichSegment[] = !first
    ? [count === 1 ? '1 persona empezó a seguirte' : `${amount(count)} personas empezaron a seguirte`]
    : !second
    ? (rest ? [first, ` y ${amount(rest)} más empezaron a seguirte`] : [first, ' empezó a seguirte'])
    : (rest ? [first, ', ', second, ` y ${amount(rest)} más empezaron a seguirte`] : [first, ' y ', second, ' empezaron a seguirte']);
  const total = today.followersTotal;
  const detail = total === null ? undefined : `${amount(total)} ${total === 1 ? 'seguidor' : 'seguidores'}`;
  return { key: 'followers', sentence, detail, people, label: label(sentence, detail) };
}

function likesRow(today: BusinessToday): TodayActivity | null {
  const count = today.dishLikesToday;
  if (!count) return null;
  // «me gusta» no cambia en plural: «1 me gusta», «14 me gusta».
  const sentence: RichSegment[] = [`${amount(count)} me gusta en tus platillos`];
  const detail = dishesLine(today.likedDishes, today.likedDishCount);
  return { key: 'likes', sentence, detail, people: [], label: label(sentence, detail) };
}

function reviewsRow(today: BusinessToday): TodayActivity | null {
  const review = today.latestReview;
  const count = Math.max(today.reviewsToday, review ? 1 : 0);
  if (!count) return null;
  if (!review) {
    const sentence: RichSegment[] = [count === 1 ? '1 persona te dejó reseña' : `${amount(count)} personas te dejaron reseña`];
    return { key: 'reviews', sentence, people: [], label: label(sentence) };
  }
  const name = { b: glued(review.name) };
  const sentence: RichSegment[] = count === 1
    ? [name, ` te dejó ${review.stars} ${review.stars === 1 ? 'estrella' : 'estrellas'}`]
    : [name, ` y ${amount(count - 1)} más te dejaron reseña`];
  // De corrido y entre comillas; los saltos de línea de quien la escribió no cuentan aquí.
  const detail = review.text ? `«${review.text.replace(/\s+/g, ' ')}»` : undefined;
  return {
    key: 'reviews', sentence, detail, quote: !!detail, people: [{ id: review.authorId, name: review.name, ...(review.avatarUrl ? { avatarUrl: review.avatarUrl } : {}) }],
    ...(count === 1 ? { reviewId: review.id } : {}), label: label(sentence, detail),
  };
}

const label = (sentence: RichSegment[], detail?: string) => [spoken(sentence), detail].filter(Boolean).map((part) => `${part}.`).join(' ');

/** Lo de hoy, en este orden: quién te siguió, qué gustó y quién te reseñó. Solo lo que pasó. */
export function todayActivity(today: BusinessToday): TodayActivity[] {
  return [followersRow(today), likesRow(today), reviewsRow(today)].filter((row): row is TodayActivity => !!row);
}

const PLURAL_DAYS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

/** «Los domingos de 13:00 a 14:00» (reloj de 24 horas, como toda la app). */
export function peakLabel(peak: { weekday: number; hour: number }): string {
  return `Los ${PLURAL_DAYS[peak.weekday]} de ${peak.hour}:00 a ${(peak.hour + 1) % 24}:00`;
}

/**
 * Las horas que enseña la gráfica: de las 9 a las 18 por lo menos, y más si hubo gente antes o
 * después (hoy o en un día igual). Las horas que aún no llegan van vacías.
 */
export function chartHours(today: number[], usual: number[] | null): number[] {
  const busy = (index: number) => (today[index] ?? 0) > 0 || (usual?.[index] ?? 0) > 0;
  let first = 9;
  let last = 18;
  for (let hour = 0; hour < 24; hour++) if (busy(hour)) { first = Math.min(first, hour); break; }
  for (let hour = 23; hour >= 0; hour--) if (busy(hour)) { last = Math.max(last, hour); break; }
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}
