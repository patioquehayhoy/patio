import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from './supabase';

// Funciones que se prenden por grupos (16 dic 2026; migración 20261216100000, «difusión de
// innovaciones»): primero quienes prueban, luego un porcentaje, una zona o un rol, y al final
// todos. El servidor manda las reglas (`feature_flags_for_me`) y el teléfono decide con un
// número estable de 0 a 99 por persona (el mismo que `patio_bucket` en la base): la misma
// persona cae siempre en el mismo grupo. Sin red, lo último que llegó; sin nada, lo de aquí.

export type FlagKey = 'entrar_apple' | 'entrar_google' | 'invitaciones' | 'sugerencias_personas' | 'busqueda_en_resenas' | 'calificar_app';
export type FlagRule = { key: string; enabled: boolean; percent: number; roles: string[]; zones: string[]; tester: boolean };
export type FlagContext = { id: string | null; role?: 'comensal' | 'negocio'; zone?: string };

/** Lo que vale cada una antes de saber nada del servidor. */
export const FLAG_DEFAULTS: Record<FlagKey, boolean> = {
  // Apagados hasta que su proveedor esté activo en Supabase (Apple: su Client ID es el bundle;
  // Google: su cliente de Google Cloud). Se prenden en `feature_flags`, sin build nuevo.
  entrar_apple: false,
  entrar_google: false,
  invitaciones: true,
  sugerencias_personas: true,
  busqueda_en_resenas: true,
  calificar_app: true,
};

/** FNV-1a de 32 bits, del 0 al 99: igual que `public.patio_bucket` (claves y uuid son ASCII). */
export function flagBucket(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash % 100;
}

export function flagOn(rule: FlagRule | undefined, fallback: boolean, context: FlagContext): boolean {
  if (!rule) return fallback;
  if (rule.tester) return true;
  if (!rule.enabled) return false;
  if (rule.roles.length && (!context.role || !rule.roles.includes(context.role))) return false;
  if (rule.zones.length && (!context.zone || !rule.zones.some((prefix) => context.zone!.startsWith(prefix)))) return false;
  if (rule.percent >= 100) return true;
  if (rule.percent <= 0 || !context.id) return false;
  return flagBucket(`${rule.key}:${context.id}`) < rule.percent;
}

const CACHE_KEY = '@patio_flags';
const INSTALL_KEY = '@patio_install_id';
let rules = new Map<string, FlagRule>();
let context: FlagContext = { id: null };
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function readRules(value: unknown): FlagRule[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row): FlagRule[] => {
    if (!row || typeof row !== 'object') return [];
    const item = row as Record<string, unknown>;
    if (typeof item.key !== 'string') return [];
    const list = (field: unknown) => (Array.isArray(field) ? field.filter((entry): entry is string => typeof entry === 'string') : []);
    return [{ key: item.key, enabled: item.enabled === true, percent: typeof item.percent === 'number' ? item.percent : 100, roles: list(item.roles), zones: list(item.zones), tester: item.tester === true }];
  });
}

/** Pide las reglas (al abrir, al volver y al entrar a una cuenta: lib/background-sync.ts). */
export async function refreshFlags(): Promise<void> {
  try {
    if (!rules.size) {
      const cached = await AsyncStorage.getItem(CACHE_KEY).catch(() => null);
      if (cached) { rules = new Map(readRules(JSON.parse(cached)).map((rule) => [rule.key, rule])); notify(); }
    }
    const [{ data: session }, install] = await Promise.all([
      supabase.auth.getSession(),
      AsyncStorage.getItem(INSTALL_KEY).catch(() => null),
    ]);
    const user = session.session?.user;
    context = { ...context, id: user && !user.is_anonymous ? user.id : install };
    const { data, error } = await supabase.rpc('feature_flags_for_me');
    if (error) return;
    const next = readRules(data);
    rules = new Map(next.map((rule) => [rule.key, rule]));
    AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next)).catch(() => {});
    notify();
  } catch {
    // Sin red: se queda lo último que llegó.
  }
}

/** El rol y la zona del mapa (geohash de 6) los pone lib/analytics.ts; solo avisa si cambian. */
export function setFlagContext(next: Partial<FlagContext>): void {
  const merged = { ...context, ...next };
  if (merged.id === context.id && merged.role === context.role && merged.zone === context.zone) return;
  context = merged;
  notify();
}

export function isFlagOn(key: FlagKey): boolean {
  return flagOn(rules.get(key), FLAG_DEFAULTS[key], context);
}

/** La función prendida o apagada para esta persona; cambia sola cuando llegan las reglas. */
export function useFlag(key: FlagKey): boolean {
  const [on, setOn] = useState(() => isFlagOn(key));
  useEffect(() => {
    const update = () => setOn(isFlagOn(key));
    listeners.add(update);
    loaded ??= refreshFlags();
    update();
    return () => { listeners.delete(update); };
  }, [key]);
  return on;
}
