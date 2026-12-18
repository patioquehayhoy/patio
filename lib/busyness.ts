import { ahoraCDMX, hourLabel, hourSpan, theHour, untilHour, type HorarioSemanal } from './horario';
import { supabase } from './supabase';

// «Qué tan lleno» en la ficha (DECISIONES §17 y §19), como «Horas concurridas» de
// Google Maps: historial de semanas con visitas reales y anónimas, y «En vivo» con
// quien está dentro en este momento (el servidor solo lo manda con 4 o más
// personas de Patio dentro). Sin visitas suficientes el servidor no devuelve nada
// y la sección no aparece. Parco, 5 dic 2026: «En vivo:» en acento y, en la barra
// de esta hora, lo de costumbre en gris con lo de ahora encima en naranja, del
// mismo ancho; sin dato en vivo, la barra de esta hora en naranja y cuándo ir.

export type BusynessRow = { weekday: number; hour_of_day: number; level: number; present_now: number | null; usual_present: number | string | null };
export type Busyness = {
  weekday: number;
  currentHour: number;
  hours: { hour: number; level: number }[];
  /** Cuándo se llena: la hora más llena y sus vecinas casi igual de llenas (hasta 3 horas). */
  peak: { from: number; to: number } | null;
  live: 'more' | 'less' | 'usual' | null;
  /** Alto de la barra en vivo de esta hora (4–100), encima de la de costumbre; null sin dato en vivo. */
  liveLevel: number | null;
};

// Números de Patio: «se llena» es al menos 3/4 de la hora más llena, y la ventana
// no pasa de 3 horas (más larga ya no ayuda a decidir cuándo ir).
const PEAK_SHARE = 0.75;
const PEAK_MAX_HOURS = 3;

function peakWindow(hours: { hour: number; level: number }[]): Busyness['peak'] {
  if (!hours.length) return null;
  let top = 0;
  hours.forEach((item, index) => { if (item.level > hours[top].level) top = index; });
  if (hours[top].level <= 0) return null;
  let first = top;
  let last = top;
  while (last - first + 1 < PEAK_MAX_HOURS) {
    const before = first > 0 ? hours[first - 1].level : -1;
    const after = last < hours.length - 1 ? hours[last + 1].level : -1;
    if (Math.max(before, after) < hours[top].level * PEAK_SHARE) break;
    if (after >= before) last += 1; else first -= 1;
  }
  return { from: hours[first].hour, to: hours[last].hour + 1 };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  // El servidor solo manda present_now si hay suficientes personas dentro.
  const current = rows.find((row) => row.present_now != null);
  let live: Busyness['live'] = null;
  let liveLevel: number | null = null;
  if (current && current.weekday === dia && current.hour_of_day === currentHour) {
    const usual = Number(current.usual_present ?? 0);
    const ratio = usual > 0 ? (current.present_now ?? 0) / usual : Infinity;
    live = ratio >= 1.3 ? 'more' : ratio <= 0.7 ? 'less' : 'usual';
    // La barra en vivo crece desde la de costumbre de esta hora; sin costumbre no hay con qué medirla.
    const usualLevel = levels.get(currentHour) ?? 0;
    if (usualLevel > 0 && Number.isFinite(ratio)) liveLevel = Math.min(100, Math.max(4, Math.round(usualLevel * ratio)));
  }
  return { weekday: dia, currentHour, hours, peak: peakWindow(hours), live, liveLevel };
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

/**
 * Eje de la gráfica (Parco, 4 dic 2026: «no sé qué significan los números»): la hora, cada 3
 * horas, como «Horas concurridas» de Google, con el reloj de 24 horas («9:00», «12:00», «15:00»).
 */
export function axisHour(hour: number): string {
  return hourLabel(hour * 60);
}

/** Lleva etiqueta: las horas en punto múltiplos de 3, sin la primera ni la última barra (la etiqueta se saldría de la tarjeta). */
export function axisLabelAt(hours: { hour: number }[], index: number): boolean {
  return index > 0 && index < hours.length - 1 && hours[index].hour % 3 === 0;
}

/** Lo que va después de «En vivo:», en minúsculas como Google. null sin dato en vivo. */
export function liveStatus(busyness: Busyness): string | null {
  if (busyness.live === 'more') return 'más lleno que de costumbre';
  if (busyness.live === 'less') return 'menos lleno que de costumbre';
  if (busyness.live === 'usual') return 'como de costumbre';
  return null;
}

/**
 * Sin dato en vivo, cuándo ir: «Con lugar antes de las 13:00» y, en gris, «se llena de
 * 13:00 a 15:00». A la hora en que se llena, «Suele estar lleno hasta las 15:00»; ya pasada,
 * «Ya pasó lo más lleno» y «suele ser de 13:00 a 15:00».
 */
export function usualLine(busyness: Busyness): { lead: string; rest: string | null } | null {
  const { peak, currentHour, hours } = busyness;
  if (!peak) return null;
  const span = hourSpan(peak.from, peak.to);
  if (currentHour < peak.from) {
    // Si se llena desde que abre, no hay «antes».
    return peak.from > (hours[0]?.hour ?? peak.from)
      ? { lead: `Con lugar antes de ${theHour(peak.from * 60)}`, rest: `se llena ${span}` }
      : { lead: `Se llena ${span}`, rest: null };
  }
  if (currentHour < peak.to) return { lead: `Suele estar lleno ${untilHour(peak.to * 60)}`, rest: null };
  return { lead: 'Ya pasó lo más lleno', rest: `suele ser ${span}` };
}

// ─── «Ahora»: «¿Hay lugar ahorita?» (2 dic 2026) ──────────────────────────────
// Lo contestan quienes están en el lugar (Jev: 53 % confía en eso, más que en
// cualquier otra fuente). La gráfica sale de visitas reales (geocercas), que
// vuelven después del lanzamiento (docs/CIERRE_MVP_2026-12-02.md). El negocio no
// edita «Qué tan lleno», como en Google; las funciones del servidor para eso
// (set_crowd_status, record_nearby) quedan sin uso.

/** 1 hay lugar, 2 algo lleno, 3 lleno. */
export type CrowdLevel = 1 | 2 | 3;
export type CrowdNow = { level: CrowdLevel; source: 'negocio' | 'personas'; reports: number | null; minutesAgo: number };

export const CROWD_OPTIONS: { level: CrowdLevel; label: string }[] = [
  { level: 1, label: 'Hay lugar' },
  { level: 2, label: 'Algo lleno' },
  { level: 3, label: 'Lleno' },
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
    return { level: ((seed % 3) + 1) as CrowdLevel, source: 'personas', reports: 2 + (seed % 4), minutesAgo: 5 + (seed % 30) };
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

/** «¿Hay lugar ahorita?» solo se pregunta a menos de esta distancia del lugar abierto. */
export const NEARBY_RADIUS_M = 100;
