import * as Location from 'expo-location';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { distanceKm } from './geo';
import type { Coordinates } from './puntos';
import { createStore, useStore } from './tiny-store';

// Dónde está la persona, una sola vez para toda la app (13 dic 2026): el Mapa, Patios, las
// listas, la ficha y el mapa de un lugar miden desde el mismo punto; así la fila y la ficha
// dicen la misma sucursal y los mismos metros. Vive en la memoria del teléfono: no se guarda
// ni pasa por nuestro servidor. Nunca pide permiso: eso lo hace el botón de ubicación del Mapa
// o el orden por cercanía de Patios.

const store = createStore<Coordinates | null>(null);
const FRESH_MS = 60_000;
/** El GPS baila unos metros aunque no te muevas: con menos de esto, nada se vuelve a dibujar. */
const SAME_SPOT_KM = 0.03;

let takenAt = 0;
let pending: Promise<void> | null = null;
let watching = 0;

export function setKnownLocation(point: Coordinates): void {
  const { latitude, longitude } = point;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return;
  takenAt = Date.now();
  const current = store.get();
  if (current && distanceKm(current, point) < SAME_SPOT_KM) return;
  store.set({ latitude, longitude });
}

async function locate(): Promise<void> {
  const permission = await Location.getForegroundPermissionsAsync();
  if (!permission.granted) { store.set(null); return; }
  const cached = await Location.getLastKnownPositionAsync({ maxAge: FRESH_MS, requiredAccuracy: 100 }).catch(() => null);
  // El GPS solo se prende si hay una pantalla que mide; las demás listas usan lo que ya se sabe.
  if (!cached && !watching) return;
  const position = cached ?? await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  setKnownLocation(position.coords);
}

/** Ponerla al día, si ya hay permiso y pasó un minuto. Si falla, todo sigue sin distancia. */
export function refreshKnownLocation(): Promise<void> {
  if (store.get() && Date.now() - takenAt < FRESH_MS) return Promise.resolve();
  pending ??= locate().catch(() => {}).finally(() => { pending = null; });
  return pending;
}

/** Para una pantalla que mide: se pone al día al abrirla y al volver a la app. */
export function useKnownLocation() {
  const here = useHere();
  useEffect(() => {
    watching += 1;
    void refreshKnownLocation();
    const app = AppState.addEventListener('change', (state) => { if (state === 'active') void refreshKnownLocation(); });
    return () => { watching -= 1; app.remove(); };
  }, []);
  return [here, setKnownLocation] as const;
}

/** Solo leerla, sin pedirla: cada fila de una lista. */
export function useHere(): Coordinates | null {
  return useStore(store, (value) => value);
}
