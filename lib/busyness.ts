import type { HourText } from './hour-chart';
import { ahoraCDMX, hourLabel, type HorarioSemanal } from './horario';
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
  /** Es el día de hoy; otro día (‹ Sáb ›) no tiene «ahora» ni «en vivo». */
  isToday: boolean;
  /** A qué hora abre y cierra ese día según su horario («9:00», «19:00»); null sin horario. */
  opens: string | null;
  closes: string | null;
  /** Los siete días (0 = domingo), cada uno con su forma; null el día sin visitas suficientes. */
  week: (Busyness | null)[];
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
  const today = shapeDay(rows, now, weeklyHours, null);
  if (!today) return null;
  const week = Array.from({ length: 7 }, (_, weekday) => (weekday === today.weekday ? today : shapeDay(rows, now, weeklyHours, weekday)));
  week.forEach((day) => { if (day) day.week = week; });
  return today;
}

/** La forma de un día: hoy (`weekday` null) o el que eligieron con ‹ ›. */
function shapeDay(rows: BusynessRow[], now: Date, weeklyHours: HorarioSemanal | null | undefined, weekday: number | null): Busyness | null {
  const clock = ahoraCDMX(now);
  const isToday = weekday === null || weekday === clock.dia;
  const dia = isToday ? clock.dia : weekday!;
  const currentHour = isToday ? Math.floor(clock.minutos / 60) : -1;
  const today = rows.filter((row) => row.weekday === dia && row.level > 0);
  if (!today.length) return null;
  const day0 = weeklyHours?.find((item) => item.dia === dia);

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
  if (isToday && current && current.weekday === dia && current.hour_of_day === currentHour) {
    const usual = Number(current.usual_present ?? 0);
    const ratio = usual > 0 ? (current.present_now ?? 0) / usual : Infinity;
    live = ratio >= 1.3 ? 'more' : ratio <= 0.7 ? 'less' : 'usual';
    // La barra en vivo crece desde la de costumbre de esta hora; sin costumbre no hay con qué medirla.
    const usualLevel = levels.get(currentHour) ?? 0;
    if (usualLevel > 0 && Number.isFinite(ratio)) liveLevel = Math.min(100, Math.max(4, Math.round(usualLevel * ratio)));
  }
  const open = !!day0 && !day0.cerrado && !!opens && lastHour != null && lastHour >= opens.hour;
  return { weekday: dia, currentHour, hours, peak: peakWindow(hours), live, liveLevel, isToday, opens: open ? clockLabel(day0!.abre) : null, closes: open ? clockLabel(day0!.cierra) : null, week: [] };
}

export async function getPlaceBusyness(id: string, weeklyHours?: HorarioSemanal | null): Promise<Busyness | null> {
  // Lugares de prueba en desarrollo: datos sintéticos para ver la sección.
  if (typeof __DEV__ !== 'undefined' && __DEV__ && id.startsWith('demo-')) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { demoBusynessRows } = require('./demo') as typeof import('./demo');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    if (id === 'demo-mi-patio' && (require('./dev-new-business') as typeof import('./dev-new-business')).isNewBusinessDemo()) return null;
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

const NB = '\u00A0';
/** «13:00 a 15:00»: un rango de horas nunca se parte, como en «A qué hora te abren». */
const spanOf = (from: number, to: number) => `${hourLabel(from * 60)}${NB}a${NB}${hourLabel(to * 60)}`;
/** El artículo de una hora: «las 13:00», «la 1:00». */
const article = (hour: number) => (/^1:/.test(hourLabel(hour * 60)) ? 'la' : 'las');

/** Suele estar lleno: al menos 3/4 de la hora más llena, la misma vara de «se llena». */
function fullAt(busyness: Busyness, hour: number): boolean {
  const top = Math.max(0, ...busyness.hours.map((item) => item.level));
  const level = busyness.hours.find((item) => item.hour === hour)?.level ?? 0;
  return top > 0 && level >= top * PEAK_SHARE;
}

/**
 * El titular de «Qué tan lleno», con los fundamentos de «A qué hora te abren» (Parco, 22 dic 2026,
 * docs/design/que-tan-lleno-homologar-2026-12-22.png): la frase con el dato en seminegrita y, debajo
 * en gris, cuándo se llena. Las palabras de siempre: en vivo, «En vivo:» en acento; si no, cuándo
 * ir: «Con lugar antes de las **13:00**» · «Se llena de 13:00 a 15:00»; si se llena desde que abre,
 * «Se llena de **13:00 a 15:00**»; a esa hora, «Suele estar lleno hasta las **15:00**»; ya pasada,
 * «Ya pasó lo más lleno» · «Suele ser de 13:00 a 15:00».
 */
export function busyHeadline(busyness: Busyness): HourText {
  const text = todayHeadline(busyness);
  if (busyness.isToday || !busyness.peak) return text;
  // Otro día: «Los sábados, con lugar antes de las 13:00» (sin «ahora»: no es hoy).
  const [first, ...rest] = text.title;
  const lead = typeof first === 'string' ? first.charAt(0).toLocaleLowerCase('es-MX') + first.slice(1) : first;
  return { ...text, title: [`${DAY_PLURAL[busyness.weekday]}, `, lead, ...rest] };
}

const DAY_PLURAL = ['Los domingos', 'Los lunes', 'Los martes', 'Los miércoles', 'Los jueves', 'Los viernes', 'Los sábados'];

function todayHeadline(busyness: Busyness): HourText {
  const { peak, currentHour, hours } = busyness;
  const fills = peak ? `Se llena de ${spanOf(peak.from, peak.to)}` : '';
  const live = liveStatus(busyness);
  if (live) return { title: [{ b: 'En vivo:', accent: true }, ` ${live}`], detail: fills };
  if (!peak) return { title: ['Qué tan lleno suele estar'], detail: '' };
  if (currentHour < peak.from) {
    // Si se llena desde que abre, no hay «antes».
    return peak.from > (hours[0]?.hour ?? peak.from)
      ? { title: [`Con lugar antes de ${article(peak.from)} `, { b: hourLabel(peak.from * 60) }], detail: fills }
      : { title: ['Se llena de ', { b: spanOf(peak.from, peak.to) }], detail: '' };
  }
  if (currentHour < peak.to) return { title: [`Suele estar lleno hasta ${article(peak.to)} `, { b: hourLabel(peak.to * 60) }], detail: '' };
  return { title: ['Ya pasó lo más lleno'], detail: `Suele ser de ${spanOf(peak.from, peak.to)}` };
}

/**
 * Con el dedo en una hora, como en «A qué hora te abren»: «De 14:00 a 15:00 suele estar **lleno**»
 * o «suele haber **lugar**», y debajo cuándo se llena. Es lo de costumbre: el dedo llega a todas.
 */
export function busyReadout(busyness: Busyness, hour: number): HourText {
  const from = `De ${spanOf(hour, hour + 1)} `;
  return {
    title: fullAt(busyness, hour) ? [`${from}suele estar `, { b: 'lleno' }] : [`${from}suele haber `, { b: 'lugar' }],
    detail: busyness.peak ? `Se llena de ${spanOf(busyness.peak.from, busyness.peak.to)}` : '',
  };
}

/** VoiceOver (Apple, Charts: el tipo de gráfica y lo que dice cada eje). Cada hora se oye al deslizar arriba o abajo. */
export function busyChartLabel(busyness: Busyness): string {
  const first = busyness.hours[0]?.hour ?? busyness.currentHour;
  const last = busyness.hours[busyness.hours.length - 1]?.hour ?? first;
  return `Gráfica de barras: qué tan lleno suele estar cada hora, de ${hourLabel(first * 60)} a ${hourLabel((last + 1) * 60)}.`;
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

/** «08:00» → «8:00», como el horario de la ficha. */
function clockLabel(hhmm: string | null): string | null {
  return hhmm ? hhmm.replace(/^0(\d)/, '$1') : null;
}
