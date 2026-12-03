import { ahoraCDMX, type HorarioSemanal } from './horario';
import { supabase } from './supabase';

// «Qué tan lleno» en la ficha (DECISIONES §17 y §19), como «Popular times» de
// Google: historial de semanas con visitas reales y anónimas, y «Ahora» con
// quien está dentro en este momento. Sin visitas suficientes el servidor no
// devuelve nada y la sección no aparece.

export type BusynessRow = { weekday: number; hour_of_day: number; level: number; present_now: number | null; usual_present: number | string | null };
export type Busyness = {
  weekday: number;
  currentHour: number;
  hours: { hour: number; level: number }[];
  peak: { from: number; to: number } | null;
  live: 'more' | 'less' | 'usual' | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY_PLURAL = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

function hourParts(hhmm: string | null | undefined): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm ?? '');
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null;
}

export function shapeBusyness(rows: BusynessRow[], now = new Date(), weeklyHours?: HorarioSemanal | null): Busyness | null {
  const { dia, minutos } = ahoraCDMX(now);
  const currentHour = Math.floor(minutos / 60);
  const today = rows.filter((row) => row.weekday === dia && row.level > 0);
  if (!today.length) return null;

  // Barras dentro del horario de hoy; sin horario, de la primera a la última hora con visitas.
  let from = Math.min(...today.map((row) => row.hour_of_day));
  let to = Math.max(...today.map((row) => row.hour_of_day));
  const day = weeklyHours?.find((item) => item.dia === dia);
  const opens = day && !day.cerrado ? hourParts(day.abre) : null;
  const closes = day && !day.cerrado ? hourParts(day.cierra) : null;
  // Abre 13:30 → la barra de la 1; cierra 17:15 → la última barra es la de las 5.
  const lastHour = closes ? closes.hour - (closes.minute === 0 ? 1 : 0) : null;
  if (opens && lastHour != null && lastHour >= opens.hour) { from = opens.hour; to = lastHour; }
  const levels = new Map(today.map((row) => [row.hour_of_day, row.level]));
  const hours = Array.from({ length: to - from + 1 }, (_, index) => ({ hour: from + index, level: levels.get(from + index) ?? 0 }));

  const top = today.reduce((best, row) => (row.level > best.level ? row : best));
  // El servidor solo manda present_now si hay suficientes personas dentro.
  const current = rows.find((row) => row.present_now != null);
  let live: Busyness['live'] = null;
  if (current && current.weekday === dia && current.hour_of_day === currentHour) {
    const usual = Number(current.usual_present ?? 0);
    const ratio = usual > 0 ? (current.present_now ?? 0) / usual : Infinity;
    live = ratio >= 1.3 ? 'more' : ratio <= 0.7 ? 'less' : 'usual';
  }
  return { weekday: dia, currentHour, hours, peak: { from: top.hour_of_day, to: top.hour_of_day + 1 }, live };
}

export async function getPlaceBusyness(id: string, weeklyHours?: HorarioSemanal | null): Promise<Busyness | null> {
  // Lugares de prueba en desarrollo: datos sintéticos para ver la sección.
  if (typeof __DEV__ !== 'undefined' && __DEV__ && id.startsWith('demo-')) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { demoBusynessRows } = require('./demo') as typeof import('./demo');
    return shapeBusyness(demoBusynessRows(id), new Date(), weeklyHours);
  }
  if (!UUID.test(id)) return null;
  const { data, error } = await supabase.rpc('place_busyness', { target: id });
  if (error || !Array.isArray(data)) return null;
  return shapeBusyness(data as BusynessRow[], new Date(), weeklyHours);
}

const h12 = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);
const meridiem = (hour: number) => (hour % 24 < 12 ? 'am' : 'pm');

/** «2 pm», «12 pm» — eje de la gráfica sin el sufijo, como Google. */
export function axisHour(hour: number): string {
  return String(h12(hour));
}

export function peakLabel(busyness: Busyness): string | null {
  if (!busyness.peak) return null;
  const { from, to } = busyness.peak;
  const range = meridiem(from) === meridiem(to)
    ? `${h12(from)} a ${h12(to)} ${meridiem(to)}`
    : `${h12(from)} ${meridiem(from)} a ${h12(to)} ${meridiem(to)}`;
  return `Los ${DAY_PLURAL[busyness.weekday]} suele llenarse de ${range}`;
}

export function liveLabel(busyness: Busyness): string | null {
  if (busyness.live === 'more') return 'Ahora: más lleno de lo normal';
  if (busyness.live === 'less') return 'Ahora: menos lleno de lo normal';
  if (busyness.live === 'usual') return 'Ahora: tan lleno como de costumbre';
  return null;
}

// ─── «Ahora» sin ubicación en segundo plano (2 dic 2026) ──────────────────────
// Tres señales (docs/QUE_TAN_LLENO_2026-12-01.md, migración 20261202090000): lo que
// dice el negocio («Hay mesa» / «Está lleno», vale dos horas), lo que contestan
// quienes están cerca («¿Hay lugar ahorita?») y las visitas cercanas para la gráfica.

/** 1 hay lugar, 2 algo lleno, 3 lleno. */
export type CrowdLevel = 1 | 2 | 3;
export type CrowdNow = { level: CrowdLevel; source: 'negocio' | 'personas'; reports: number | null; minutesAgo: number };

export const CROWD_OPTIONS: { level: CrowdLevel; label: string }[] = [
  { level: 1, label: 'Hay lugar' },
  { level: 2, label: 'Algo lleno' },
  { level: 3, label: 'Lleno' },
];
/** Lo que marca el negocio: dos opciones claras (Yelp, OpenTable: la señal del lugar). */
export const STATUS_OPTIONS: { level: 1 | 3; label: string }[] = [
  { level: 1, label: 'Hay mesa' },
  { level: 3, label: 'Está lleno' },
];

function agoLabel(minutes: number): string {
  if (minutes < 1) return 'hace un momento';
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `hace ${hours} h`;
}

/** «Ahora: hay mesa · lo dice el negocio, hace 20 min» / «Ahora: algo lleno · según 3 personas, hace 10 min». */
export function crowdLabel(now: CrowdNow): { lead: string; note: string } {
  const lead = now.source === 'negocio'
    ? (now.level === 1 ? 'Ahora: hay mesa' : 'Ahora: está lleno')
    : `Ahora: ${CROWD_OPTIONS.find((option) => option.level === now.level)?.label.toLowerCase() ?? 'algo lleno'}`;
  const note = now.source === 'negocio'
    ? `Lo dice el negocio, ${agoLabel(now.minutesAgo)}`
    : `Según ${now.reports ?? 2} personas que están cerca, ${agoLabel(now.minutesAgo)}`;
  return { lead, note };
}

export async function getCrowdNow(id: string, now = Date.now()): Promise<CrowdNow | null> {
  // Lugares de prueba en desarrollo: una respuesta sintética estable por lugar.
  if (typeof __DEV__ !== 'undefined' && __DEV__ && id.startsWith('demo-')) {
    const seed = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    if (seed % 3 === 0) return null;
    return seed % 2 === 0
      ? { level: (seed % 4 === 0 ? 1 : 3) as CrowdLevel, source: 'negocio', reports: null, minutesAgo: 20 }
      : { level: ((seed % 3) + 1) as CrowdLevel, source: 'personas', reports: 3, minutesAgo: 10 };
  }
  if (!UUID.test(id)) return null;
  const { data, error } = await supabase.rpc('place_crowd_now', { target: id });
  const row = Array.isArray(data) ? data[0] : null;
  if (error || !row) return null;
  const level = Number(row.level);
  if (level !== 1 && level !== 2 && level !== 3) return null;
  return {
    level: level as CrowdLevel,
    source: row.source === 'negocio' ? 'negocio' : 'personas',
    reports: row.reports == null ? null : Number(row.reports),
    minutesAgo: Math.max(0, Math.round((now - new Date(row.at).getTime()) / 60_000)),
  };
}

/** «¿Hay lugar ahorita?»: una respuesta por lugar cada media hora (el servidor cambia la anterior). */
export async function reportCrowd(id: string, level: CrowdLevel): Promise<boolean> {
  if (!UUID.test(id)) return true; // de prueba: se queda en el teléfono
  const { deviceDay } = await import('./visits');
  const { data, error } = await supabase.rpc('report_crowd', { p_negocio: id, p_device_day: await deviceDay(Date.now()), p_level: level });
  return !error && data === true;
}

/** El negocio dice cómo está ahora; `null` lo quita. Solo el equipo del negocio puede. */
export async function setCrowdStatus(id: string, level: 1 | 3 | null): Promise<boolean> {
  if (!UUID.test(id)) return true;
  const { data, error } = await supabase.rpc('set_crowd_status', { p_negocio: id, p_level: level });
  return !error && data === true;
}

export const NEARBY_RADIUS_M = 100;
const NEARBY_KEY = '@patio_nearby_days';

/**
 * SIN USO desde el 2 dic 2026 (Jev: 0 % confía en «abrir la app cerca»; no sabe si
 * entraste ni cuánto estuviste). Las visitas de la gráfica salen de las geocercas.
 * Visitas cercanas: abrir Patio a menos de 100 m de un lugar abierto cuenta una visita
 * (una por lugar y día). La cercanía se decide aquí, con el permiso «Al usar la app»;
 * al servidor solo llega el lugar y el identificador del día. Nunca en tu propio
 * negocio ni donde estás casi a diario (casa o trabajo: 5 de los últimos 7 días).
 */
export async function recordNearbyVisits(
  places: { id: string; latitude: number; longitude: number; weeklyHours?: HorarioSemanal | null }[],
  here: { latitude: number; longitude: number } | null,
  ownPlaceId: string | null,
  now = new Date(),
): Promise<string[]> {
  if (!here) return [];
  const [{ distanceM, cdmxDay, isFrequentPlace, deviceDay }, { estaAbiertoAhora: abierto }, AsyncStorage] = await Promise.all([
    import('./visits'), import('./horario'), import('@react-native-async-storage/async-storage').then((module) => module.default),
  ]);
  const near = places.filter((place) => UUID.test(place.id) && place.id !== ownPlaceId && place.latitude !== 0
    && distanceM(here, place) <= NEARBY_RADIUS_M && !!place.weeklyHours && abierto(place.weeklyHours, ahoraCDMX(now)) === true);
  if (!near.length) return [];
  const today = cdmxDay(now.getTime());
  let days: Record<string, string[]> = {};
  try { days = JSON.parse((await AsyncStorage.getItem(NEARBY_KEY)) ?? '{}'); } catch { days = {}; }
  const recorded: string[] = [];
  for (const place of near) {
    const seen = days[place.id] ?? [];
    if (seen.includes(today)) continue;
    const next = [...seen.filter((day) => day !== today), today].slice(-7);
    days[place.id] = next;
    if (isFrequentPlace(next, now.getTime())) continue;
    const { error } = await supabase.rpc('record_nearby', { p_negocio: place.id, p_device_day: await deviceDay(now.getTime()) });
    if (!error) recorded.push(place.id);
  }
  await AsyncStorage.setItem(NEARBY_KEY, JSON.stringify(days)).catch(() => {});
  return recorded;
}
