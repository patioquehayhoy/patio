import { useEffect } from 'react';
import type { View } from 'react-native';

// La transición zoom (Parco, 3 dic 2026: «cuando abres algo a pantalla completa y al cerrarlo
// regresa a su mismo lugar, así no te pierdes»; Apple la llama zoom y la usan Fotos e
// Instagram). Lo que se toca (un cuadro de la cuadrícula, una tarjeta) es la fuente; la
// pantalla que se abre crece desde ella y, al cerrar, se encoge de vuelta a su cuadro, aunque
// mientras tanto hayas avanzado a otro. Aquí solo vive el registro de fuentes; el vuelo se
// dibuja en components/zoom-flight.tsx.

export type ZoomRect = { x: number; y: number; width: number; height: number };

export type ZoomSource = {
  /** Dónde está ahora en la pantalla el cuadro con esa clave; null si ya no está. */
  measure: (key: string) => Promise<ZoomRect | null>;
  /** Mientras vuela, el cuadro de origen se esconde (null: ninguno escondido). */
  hide: (key: string | null) => void;
  /** Lo deja a la vista antes de regresar (desplaza la cuadrícula si hace falta). */
  reveal?: (key: string) => Promise<void>;
};

const sources = new Map<string, ZoomSource>();
let pending: { source: string; key: string; rect: ZoomRect } | null = null;

/** Una pantalla con cuadros que se abren con zoom se registra con un nombre. */
export function useZoomSource(name: string | undefined, source: ZoomSource) {
  useEffect(() => {
    if (!name) return;
    sources.set(name, source);
    return () => { if (sources.get(name) === source) sources.delete(name); };
  }, [name, source]);
}

export function zoomSource(name: string | undefined): ZoomSource | null {
  return name ? sources.get(name) ?? null : null;
}

/** Al tocar un cuadro: se mide y se guarda para que la pantalla que se abre crezca desde él. */
export async function beginZoom(name: string, key: string) {
  pending = null;
  const source = sources.get(name);
  const rect = await source?.measure(key).catch(() => null);
  if (!source || !rect) return;
  pending = { source: name, key, rect };
  source.hide(key);
}

/** La pantalla que se abre toma el cuadro de donde sale (una sola vez). */
export function takeZoom(name: string | undefined) {
  const flight = pending && pending.source === name ? pending : null;
  pending = null;
  return flight;
}

/** El rectángulo de una vista en la ventana. */
export function measureView(view: View | null | undefined): Promise<ZoomRect | null> {
  return new Promise((done) => {
    if (!view) { done(null); return; }
    view.measureInWindow((x, y, width, height) => done(width > 0 && height > 0 ? { x, y, width, height } : null));
  });
}

/** Espera a que la pantalla se pinte (después de desplazar algo). */
export const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
