import { formatDistance } from './geo';

// Cuánto tardas en llegar (Parco, 5 dic 2026: «tener nuestro propio mapa en la aplicación»).
// En iPhone los minutos son los de la ruta de Apple (lib/route.ts). Mientras llega, o donde
// no la hay, se estiman con la distancia en línea recta. Números de Patio, no de Apple:
// - las calles no van en línea recta: 1.3 veces la distancia;
// - a pie, 80 m por minuto (4.8 km/h, el paso de una persona en la calle);
// - en auto, 333 m por minuto (20 km/h, la velocidad promedio de la Ciudad de México);
// - hasta 2 km se dice a pie; más lejos, en auto (en el mapita ya no caben los dos).
// Sin dependencias nativas, para probarlo en Node.

export type TravelMode = 'walk' | 'car';

const DETOUR = 1.3;
const METERS_PER_MINUTE: Record<TravelMode, number> = { walk: 80, car: 333 };
export const NEAR_KM = 2;

const NBSP = ' ';

/** Minutos estimados para recorrer `km` (en línea recta), al menos 1. */
export function travelMinutes(km: number, mode: TravelMode): number {
  return Math.max(1, Math.round((km * 1000 * DETOUR) / METERS_PER_MINUTE[mode]));
}

/** Los minutos de una ruta de Apple, al menos 1. */
export function routeMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}

/** A pie si está cerca; en auto si está lejos. */
export function preferredMode(km: number): TravelMode {
  return km <= NEAR_KM ? 'walk' : 'car';
}

/** «8 min» · «1 h 5 min» · «2 h»: un dato, nunca en dos renglones. */
export function minutesLabel(minutes: number): string {
  const total = Math.max(1, Math.round(minutes));
  if (total < 60) return `${total}${NBSP}min`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${hours}${NBSP}h ${rest}${NBSP}min` : `${hours}${NBSP}h`;
}

/** «8 min a pie · 650 m» · «37 min en auto · 9.4 km». `minutes`: los de la ruta, si ya llegó. null sin distancia. */
export function travelLine(km: number | null, minutes: number | null = null): string | null {
  if (km === null || !Number.isFinite(km)) return null;
  const mode = preferredMode(km);
  const distance = formatDistance(km);
  return `${minutesLabel(minutes ?? travelMinutes(km, mode))} ${mode === 'walk' ? 'a pie' : 'en auto'}${distance ? ` · ${distance}` : ''}`;
}

/** Para VoiceOver: «8 minutos» · «1 hora y 5 minutos» · «2 horas». */
export function minutesSpoken(minutes: number): string {
  const total = Math.max(1, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  const h = hours === 1 ? '1 hora' : `${hours} horas`;
  const m = rest === 1 ? '1 minuto' : `${rest} minutos`;
  if (!hours) return m;
  return rest ? `${h} y ${m}` : h;
}
