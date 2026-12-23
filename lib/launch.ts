import * as SplashScreen from 'expo-splash-screen';

/**
 * El arranque (Parco, 22 dic 2026; «Cargar» en el sistema). Apple (HIG, Launching): «Design a
 * launch screen that's nearly identical to the first screen of your app… an unpleasant flash».
 * La pantalla de arranque se queda hasta que la primera pantalla de verdad está completa, sin la
 * pantalla negra con rueda de en medio (el arranque, el puente y el Mapa tapado 0.9 s). El Mapa y
 * Hoy avisan solos (`launchReady`); las demás, en cuanto se dibujan (`app/_layout`). Si nadie
 * avisa, se quita sola a los 1.5 s de tener las letras (`armLaunchFallback`): nunca se queda
 * pegada.
 */

let hidden = false;
let fallback: ReturnType<typeof setTimeout> | null = null;

/** Lo que tarda como máximo, desde que están las letras. Número de Patio. */
export const LAUNCH_CAP_MS = 1500;

/** Pantallas que pasan sin verse: el arranque, el puente y la entrada por enlace. */
export const LAUNCH_PASSING = ['/', '/index', '/warmup', '/login-callback'];

/** Pantallas que avisan cuando ya están completas. */
export const LAUNCH_WAITERS = ['/explorar', '/hoy'];

/** La primera pantalla ya está completa: se quita el arranque (una sola vez). */
export function launchReady() {
  if (hidden) return;
  hidden = true;
  if (fallback) clearTimeout(fallback);
  fallback = null;
  // Una pintada después, para que lo de abajo ya esté dibujado.
  requestAnimationFrame(() => { SplashScreen.hideAsync().catch(() => {}); });
}

/** Si la primera pantalla no avisa, el arranque se quita solo. */
export function armLaunchFallback(ms = LAUNCH_CAP_MS) {
  if (hidden || fallback) return;
  fallback = setTimeout(launchReady, ms);
}
