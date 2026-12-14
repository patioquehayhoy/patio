import { requireOptionalNativeModule } from 'expo-modules-core';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { distanceKm } from './geo';
import type { Coordinates } from './puntos';
import { createStore, useStore } from './tiny-store';
import type { TravelMode } from './travel';

// La ruta dibujada dentro de Patio (Parco, 13 dic 2026: «¿no se puede que marque la ruta y
// todo?»). En iPhone la calcula Apple en el propio teléfono (MKDirections, en
// modules/patio-rutas): sin llave, sin costo y sin pasar por nuestro servidor. Trae la línea
// por las calles y los minutos de verdad. Sin el módulo (Android, donde Apple no deja dibujar
// sus rutas sobre el mapa de Google, y las versiones instaladas antes de él) o sin red, no hay
// línea y los minutos son los estimados de lib/travel.ts.
// Solo se pide para enseñarla y solo vive en la memoria: es lo que Apple permite.

export type Route = { points: Coordinates[]; meters: number; seconds: number };

type NativeRoute = { points: number[]; meters: number; seconds: number };
type RoutesModule = { route: (from: number[], to: number[], walking: boolean) => Promise<NativeRoute | null> };

const native = Platform.OS === 'ios' ? requireOptionalNativeModule<RoutesModule>('PatioRutas') : null;

const FRESH_MS = 10 * 60_000;
/** Con menos que esto, la línea de hace un momento sigue sirviendo mientras llega la nueva. */
const SAME_START_KM = 0.3;
const KEEP = 20;

// La última ruta a cada destino, a pie y en auto.
type Found = { from: Coordinates; at: number; route: Route | null };
const routes = createStore<Record<string, Found>>({});
const asking = new Set<string>();

const goal = (to: Coordinates, mode: TravelMode) => `${mode}:${to.latitude},${to.longitude}`;

/** De [lat, lng, lat, lng…] a puntos. Con menos de dos no hay línea que dibujar. */
export function parseRoute(raw: NativeRoute | null): Route | null {
  if (!raw || !Number.isFinite(raw.seconds) || !Number.isFinite(raw.meters)) return null;
  const points: Coordinates[] = [];
  for (let index = 0; index + 1 < raw.points.length; index += 2) points.push({ latitude: raw.points[index], longitude: raw.points[index + 1] });
  return points.length > 1 ? { points, meters: raw.meters, seconds: raw.seconds } : null;
}

async function ask(from: Coordinates, to: Coordinates, mode: TravelMode): Promise<void> {
  const key = goal(to, mode);
  const trip = `${key}<${from.latitude},${from.longitude}`;
  const last = routes.get()[key];
  const fresh = last && Date.now() - last.at < FRESH_MS && last.from.latitude === from.latitude && last.from.longitude === from.longitude;
  if (!native || fresh || asking.has(trip)) return;
  asking.add(trip);
  try {
    const route = parseRoute(await native.route([from.latitude, from.longitude], [to.latitude, to.longitude], mode === 'walk'));
    const kept = Object.entries(routes.get()).filter(([other]) => other !== key).slice(1 - KEEP);
    routes.set({ ...Object.fromEntries(kept), [key]: { from, at: Date.now(), route } });
  } catch {
    // Sin red, o demasiadas preguntas seguidas: se queda el estimado y se vuelve a pedir al abrirlo.
  } finally {
    asking.delete(trip);
  }
}

/** La ruta de tu punto azul a ese lugar; null mientras llega o si no hay. */
export function useRoute(from: Coordinates | null, to: Coordinates | null, mode: TravelMode): Route | null {
  const key = to ? goal(to, mode) : '';
  const found = useStore(routes, (all) => all[key]);
  const [fromLat, fromLng, toLat, toLng] = [from?.latitude, from?.longitude, to?.latitude, to?.longitude];
  useEffect(() => {
    if (fromLat === undefined || fromLng === undefined || toLat === undefined || toLng === undefined) return;
    void ask({ latitude: fromLat, longitude: fromLng }, { latitude: toLat, longitude: toLng }, mode);
  }, [fromLat, fromLng, toLat, toLng, mode]);
  return from && found && distanceKm(found.from, from) < SAME_START_KM ? found.route : null;
}
