import { distanceKm } from './geo';
import { ahoraCDMX, hhmmToMin, proximaAperturaTexto, untilHour } from './horario';
import { getPatioCardInfo } from './patio-card-info';
import type { Patio } from './patios';
import { nextPunto, puntoWhen, spotDays, type Coordinates, type Punto } from './puntos';
import { NEAR_KM, travelLine } from './travel';

// El mapa de un lugar (Parco, 5 dic 2026: «tener nuestro propio mapa en la aplicación»): el
// mapita de la ficha y, al tocarlo, el mapa en grande dentro de Patio (app/mapa/[id].tsx).
// - En su local: la gota; sus sucursales, también, y se elige a cuál ir.
// - Tianguis o sobre ruedas: el doble círculo. En el mapita, solo el lugar de hoy (o el
//   siguiente, si hoy no sale); en grande, todos, los otros días en gris con su día.
// - Solo a domicilio: sin mapa (señalaría la casa de quien cocina).
// Sin dependencias nativas, para probarlo en Node.

/** Lo que la ficha ya tiene, para que el mapa en grande abra sin esperar a la red. */
const remembered = new Map<string, Patio>();
export function rememberPlace(patio: Patio): void { remembered.set(patio.id, patio); }
export function rememberedPlace(id: string | undefined): Patio | null { return id ? remembered.get(id) ?? null : null; }

export type PlaceMark = {
  key: string;
  kind: 'place' | 'spot';
  latitude: number;
  longitude: number;
  title: string;
  detail: string | null;
  /** Solo de un tianguis: ¿se pone hoy?, y sus días («jue», «sáb y dom»). */
  today?: boolean;
  days?: string;
  /** El local principal (no una sucursal). */
  main?: boolean;
};

const valid = (point: Coordinates) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
  && Math.abs(point.latitude) <= 90 && Math.abs(point.longitude) <= 180 && !(point.latitude === 0 && point.longitude === 0);

const isActive = (punto: Punto, weekday: number) => !punto.dias?.length || punto.dias.includes(weekday);

/** Todo lo que va en el mapa en grande. */
export function placeMarks(patio: Patio, weekday: number): PlaceMark[] {
  const modalidad = patio.modalidad ?? 'local';
  const puntos = (patio.puntos ?? []).filter(valid);
  if (modalidad === 'domicilio') return [];
  if (modalidad === 'itinerante') {
    return puntos.map((punto) => ({
      key: punto.id, kind: 'spot', latitude: punto.latitude, longitude: punto.longitude,
      title: punto.nombre, detail: punto.direccion?.trim() || null,
      today: isActive(punto, weekday), days: spotDays(punto),
    }));
  }
  const main: PlaceMark[] = valid(patio)
    ? [{ key: 'main', kind: 'place', latitude: patio.latitude, longitude: patio.longitude, title: patio.name, detail: patio.address?.trim() || null, main: true }]
    : [];
  return [...main, ...puntos.map((punto): PlaceMark => ({
    key: punto.id, kind: 'place', latitude: punto.latitude, longitude: punto.longitude,
    title: punto.nombre, detail: punto.direccion?.trim() || null,
  }))];
}

/** A dónde lleva al abrir: el local o, en un tianguis, donde se pone hoy (o el siguiente día que sale). */
export function mainMark(patio: Patio, marks: PlaceMark[], weekday: number): PlaceMark | null {
  if ((patio.modalidad ?? 'local') !== 'itinerante') return marks.find((mark) => mark.main) ?? marks[0] ?? null;
  const next = nextPunto(patio.puntos ?? [], weekday);
  return next ? marks.find((mark) => mark.key === next.punto.id) ?? null : null;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** «El jueves: Tianguis de Tacuba» para un lugar de tianguis que hoy no se pone. null si hoy sí. */
export function spotWhen(patio: Patio, mark: PlaceMark, weekday: number): string | null {
  if (mark.kind !== 'spot' || mark.today) return null;
  const punto = (patio.puntos ?? []).find((item) => item.id === mark.key);
  const next = punto ? nextPunto([punto], weekday) : null;
  return next ? puntoWhen(next) : null;
}

/**
 * Bajo el nombre, en la barra del mapa en grande:
 * su local, «Abierto · cierra a las 5 pm · Menú $85» o «Cerrado · mañana abre a las 8 am»;
 * una sucursal, su nombre y su dirección;
 * un tianguis, «Hoy: Tianguis de la Pensil · hasta las 4 pm» o «El jueves: Tianguis de Tacuba».
 */
export function markMeta(patio: Patio, mark: PlaceMark, now = new Date()): string {
  const { dia } = ahoraCDMX(now);
  if (mark.kind === 'spot') {
    if (!mark.today) return spotWhen(patio, mark, dia) ?? mark.title;
    const today = patio.weeklyHours?.find((day) => day.dia === dia);
    const closes = today && !today.cerrado ? hhmmToMin(today.cierra) : null;
    return [`Hoy: ${mark.title}`, closes == null ? null : untilHour(closes)].filter(Boolean).join(' · ');
  }
  if (!mark.main) return [mark.title, mark.detail].filter(Boolean).join(' · ');
  const info = getPatioCardInfo(patio, { now });
  const parts: string[] = [];
  if (info.open === true) {
    parts.push(!info.closingLabel ? 'Abierto' : info.closingLabel === 'Abierto 24 h' ? info.closingLabel : `Abierto · ${lowerFirst(info.closingLabel)}`);
  } else if (info.open === false) {
    const next = proximaAperturaTexto(patio.weeklyHours, ahoraCDMX(now));
    parts.push(next ? `Cerrado · ${lowerFirst(next)}` : 'Cerrado');
  }
  if (info.price.source !== 'missing') parts.push(info.price.label);
  return parts.join(' · ');
}

/** Qué tan lejos está esa marca de ti; null sin tu ubicación o si hoy no se pone. */
export function markDistance(here: Coordinates | null, mark: PlaceMark | null): number | null {
  if (!here || !mark || (mark.kind === 'spot' && !mark.today) || !valid(here)) return null;
  const km = distanceKm(here, mark);
  return Number.isFinite(km) ? km : null;
}

/**
 * Arriba de la dirección, en la ficha: «8 min a pie · 650 m»; en un tianguis que hoy no se
 * pone, cuándo y dónde («El jueves: Tianguis de Tacuba»). null sin nada que decir.
 */
export function arrivalLine(patio: Patio, here: Coordinates | null, mark: PlaceMark | null, weekday: number): string | null {
  if (!mark) return null;
  return spotWhen(patio, mark, weekday) ?? travelLine(markDistance(here, mark));
}

/** En el mapita, tú y el lugar si estás cerca (hasta 2 km); más lejos, solo el lugar. */
export function miniMapPoints(here: Coordinates | null, mark: PlaceMark): Coordinates[] {
  const km = markDistance(here, mark);
  return here && km !== null && km <= NEAR_KM ? [mark, here] : [mark];
}

/** En grande: todas sus marcas y tú, si estás a menos de 10 km (más lejos se perderían las calles). */
export const FAR_KM = 10;
export function bigMapPoints(here: Coordinates | null, marks: PlaceMark[], target: PlaceMark | null): Coordinates[] {
  const points: Coordinates[] = marks.map(({ latitude, longitude }) => ({ latitude, longitude }));
  const km = here && target && valid(here) ? distanceKm(here, target) : null;
  return here && km !== null && km <= FAR_KM ? [...points, here] : points;
}
