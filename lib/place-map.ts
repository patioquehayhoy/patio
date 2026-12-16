import { distanceKm } from './geo';
import type { Patio } from './patios';
import { nextPunto, puntoWhen, spotDays, type Coordinates, type Punto } from './puntos';

// Dónde está un lugar: el mapita de la ficha y los pins del Mapa. Tocar el mapita abre Mapas
// directo (15 dic 2026: el mapa en grande dentro de Patio se quitó, Parco lo sintió a medias).
// - En su local: la gota. Con varias sucursales, Patio enseña una, la que le queda más cerca
//   a la persona o la que tocó en el Mapa; las demás se ven en el Mapa principal.
// - Tianguis o sobre ruedas: el doble círculo, el lugar de hoy (o el siguiente, si hoy no sale).
// - Solo a domicilio: sin mapa (señalaría la casa de quien cocina).
// Sin dependencias nativas, para probarlo en Node.


export type PlaceMark = {
  key: string;
  kind: 'place' | 'spot';
  latitude: number;
  longitude: number;
  title: string;
  detail: string | null;
  /** Dónde es, en corto y sin repetir el nombre del negocio: «Narvarte», «Tianguis de Tacuba». */
  area: string;
  /** Solo de un tianguis: ¿se pone hoy?, y sus días («jue», «sáb y dom»). */
  today?: boolean;
  days?: string;
  /** El local principal (no una sucursal). */
  main?: boolean;
};

const valid = (point: Coordinates) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
  && Math.abs(point.latitude) <= 90 && Math.abs(point.longitude) <= 180 && !(point.latitude === 0 && point.longitude === 0);

const isActive = (punto: Punto, weekday: number) => !punto.dias?.length || punto.dias.includes(weekday);

/**
 * Cómo se llama una sucursal, sin repetir lo que ya se sabe: «Sucursal Roma» y «Toks Roma»
 * son «Roma». «Sucursal 2» se queda como la escribió el negocio.
 */
export function branchName(business: string, written: string): string {
  const clean = written.trim().replace(/\s+/g, ' ');
  const brand = words(business);
  let rest = words(clean.replace(/^(?:sucursal|suc\.)\s+(?:de\s+)?/i, ''));
  if (rest.length > brand.length && brand.every((word, index) => fold(word) === fold(rest[index]))) rest = rest.slice(brand.length);
  const name = rest.join(' ').replace(/^[\s\-–—·:,]+/, '');
  if (!/\p{L}{3}/u.test(name)) return clean;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);
/** Sin acentos ni mayúsculas, para comparar. */
const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Todo lo que va en el mapa en grande. */
export function placeMarks(patio: Patio, weekday: number): PlaceMark[] {
  const modalidad = patio.modalidad ?? 'local';
  const puntos = (patio.puntos ?? []).filter(valid);
  if (modalidad === 'domicilio') return [];
  if (modalidad === 'itinerante') {
    return puntos.map((punto) => ({
      key: punto.id, kind: 'spot', latitude: punto.latitude, longitude: punto.longitude,
      title: punto.nombre, detail: punto.direccion?.trim() || null, area: punto.nombre.trim(),
      today: isActive(punto, weekday), days: spotDays(punto),
    }));
  }
  const main: PlaceMark[] = valid(patio)
    ? [{ key: 'main', kind: 'place', latitude: patio.latitude, longitude: patio.longitude, title: patio.name, detail: patio.address?.trim() || null, area: patio.area?.trim() ?? '', main: true }]
    : [];
  return [...main, ...puntos.map((punto): PlaceMark => ({
    key: punto.id, kind: 'place', latitude: punto.latitude, longitude: punto.longitude,
    title: punto.nombre, detail: punto.direccion?.trim() || null, area: branchName(patio.name, punto.nombre),
  }))];
}

const kmTo = (from: Coordinates, mark: PlaceMark) => distanceKm(from, mark);

/** Las marcas de la más cercana a la más lejana; sin desde dónde medir, como las puso el negocio. */
function byDistance(from: Coordinates | null, marks: PlaceMark[]): PlaceMark[] {
  return from && valid(from) ? [...marks].sort((a, b) => kmTo(from, a) - kmTo(from, b)) : marks;
}

/**
 * A dónde lleva al abrir: la sucursal que la persona tocó o, si no tocó ninguna, la que le
 * queda más cerca (sin su ubicación, la principal). En un tianguis, donde se pone hoy o el
 * siguiente día que sale.
 */
export function mainMark(
  patio: Patio, marks: PlaceMark[], weekday: number, { here = null, key = null }: { here?: Coordinates | null; key?: string | null } = {},
): PlaceMark | null {
  const chosen = key ? marks.find((mark) => mark.key === key) : undefined;
  if (chosen) return chosen;
  if ((patio.modalidad ?? 'local') !== 'itinerante') return byDistance(here, marks)[0] ?? null;
  const next = nextPunto(patio.puntos ?? [], weekday);
  return next ? marks.find((mark) => mark.key === next.punto.id) ?? null : null;
}

/** Donde está hoy: todas sus sucursales, o el lugar de hoy de un tianguis. */
function todayMarks(patio: Patio, weekday: number): PlaceMark[] {
  return patio.offMap ? [] : placeMarks(patio, weekday).filter((mark) => mark.kind === 'place' || mark.today);
}

/** Dónde es y a cuánto queda, para una fila. `key`: el punto; `main`, la dirección del negocio. */
export type PlaceWhere = Coordinates & { key: string; area: string; km: number | null };

/**
 * El lugar de un negocio que le toca a la persona (Parco, 13 dic 2026): su sucursal más
 * cercana o, en un tianguis, donde se pone hoy. La colonia y la distancia de toda fila salen
 * de aquí, así siempre son del mismo lugar. Sin su ubicación, la dirección principal y sin
 * distancia; a domicilio, solo su colonia (diría dónde vive quien cocina).
 * Al buscar en el Mapa: `near`, la zona que está viendo, si no es donde está; `asked`, lo que
 * escribió: si nombró una sucursal («toks roma»), esa.
 */
export function placeWhere(
  patio: Patio, here: Coordinates | null, { near = here, asked = '', weekday = new Date().getDay() }: { near?: Coordinates | null; asked?: string; weekday?: number } = {},
): PlaceWhere {
  const marks = todayMarks(patio, weekday);
  const named = asked ? marks.filter((mark) => namesArea(patio.name, mark.area, asked)) : [];
  const mark = byDistance(near, named.length ? named : marks)[0];
  if (!mark) return { key: 'main', area: patio.area?.trim() ?? '', latitude: patio.latitude, longitude: patio.longitude, km: null };
  return { key: mark.key, area: mark.area || (patio.area?.trim() ?? ''), latitude: mark.latitude, longitude: mark.longitude, km: markDistance(here, mark) };
}

/** ¿Lo que buscó nombra esa colonia? «roma» y «toks roma» nombran «Roma Norte»; «toks», no. */
function namesArea(business: string, area: string, asked: string): boolean {
  const brand = words(fold(business));
  const own = words(fold(area)).filter((word) => word.length > 3 && !brand.includes(word));
  return words(fold(asked)).some((word) => own.includes(word));
}

/** Todos los nombres por los que se busca dónde está: su colonia y cada sucursal o tianguis. */
export function placeAreas(patio: Pick<Patio, 'area' | 'modalidad' | 'puntos'>): string {
  const puntos = patio.modalidad === 'domicilio' ? [] : patio.puntos ?? [];
  return [patio.area, ...puntos.map((punto) => punto.nombre)].filter(Boolean).join(' ');
}

/** Un pin del Mapa. Un negocio con sucursales tiene uno por cada una, todos iguales. */
export type PlacePin = Coordinates & { id: string; key: string; patio: Patio; label: string };
export const pinId = (id: string, key: string) => `${id}#${key}`;

export function placePins(patio: Patio, weekday = new Date().getDay()): PlacePin[] {
  const marks = todayMarks(patio, weekday);
  return marks.map(({ key, area, latitude, longitude }) => ({
    id: pinId(patio.id, key), key, patio, latitude, longitude,
    label: marks.length > 1 && area ? `${patio.name}, ${area}` : patio.name,
  }));
}

/** Su ficha, abierta en la sucursal que tocaste. */
export function placeHref(patio: Patio, key: string, params: { platillo?: string } = {}) {
  return { pathname: '/patio/[id]' as const, params: { id: patio.id, ...(patio.puntos?.length ? { sucursal: key } : {}), ...params } };
}

type MapRegion = Coordinates & { latitudeDelta: number; longitudeDelta: number };
/** ¿Cae en lo que se ve del mapa? */
export function inRegion(point: Coordinates, region: MapRegion): boolean {
  return Math.abs(point.latitude - region.latitude) <= region.latitudeDelta / 2
    && Math.abs(point.longitude - region.longitude) <= region.longitudeDelta / 2;
}

/** Más lejos que esto ya es otra ciudad. */
const CITY_KM = 40;

/**
 * Desde dónde se busca en el Mapa: desde donde está la persona, salvo que haya movido el mapa
 * a otra zona (`moved`) o esté en otra ciudad; entonces, desde el centro de lo que ve.
 */
export function searchOrigin(here: Coordinates | null, region: MapRegion, moved: boolean): Coordinates {
  if (here && (inRegion(here, region) || (!moved && distanceKm(here, region) <= CITY_KM))) return here;
  return { latitude: region.latitude, longitude: region.longitude };
}





/** Su dirección con la colonia, sin decirla dos veces: «Dr. Vértiz 800, Narvarte». */
export function markAddress({ detail, area }: Pick<PlaceMark, 'detail' | 'area'>): string {
  const street = detail?.trim() ?? '';
  const where = area.trim();
  return [street, where && !fold(street).includes(fold(where)) ? where : ''].filter(Boolean).join(', ');
}


/** «El jueves: Tianguis de Tacuba» para un lugar de tianguis que hoy no se pone. null si hoy sí. */
export function spotWhen(patio: Patio, mark: PlaceMark, weekday: number): string | null {
  if (mark.kind !== 'spot' || mark.today) return null;
  const punto = (patio.puntos ?? []).find((item) => item.id === mark.key);
  const next = punto ? nextPunto([punto], weekday) : null;
  return next ? puntoWhen(next) : null;
}


/** Qué tan lejos está esa marca de ti; null sin tu ubicación o si hoy no se pone. */
export function markDistance(here: Coordinates | null, mark: PlaceMark | null): number | null {
  if (!here || !mark || (mark.kind === 'spot' && !mark.today) || !valid(here)) return null;
  const km = distanceKm(here, mark);
  return Number.isFinite(km) ? km : null;
}


const NEAR_KM = 2;

/** En el mapita, tú y el lugar si estás cerca (hasta 2 km); más lejos, solo el lugar. */
export function miniMapPoints(here: Coordinates | null, mark: PlaceMark): Coordinates[] {
  const km = markDistance(here, mark);
  return here && km !== null && km <= NEAR_KM ? [mark, here] : [mark];
}





