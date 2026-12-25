import { router } from 'expo-router';

import { completeOnboarding, saveUserRole } from './entry-flow';
import { resetTo } from './navigation';
import { supabase } from './supabase';

// «¿Tienes un negocio?» (Parco, 5 dic 2026, al quitar la pregunta «¿Cómo vas a usar
// Patio?»): en la bienvenida y en Ajustes. Bajo el buscador del mapa quedaba encimado y
// se quitó (6 dic 2026).

/**
 * «¿Tienes un negocio?», desde la bienvenida o desde Ajustes. Sin sesión, al acceso del negocio
 * (correo y código; ahí se guarda el papel de negocio); con sesión, directo a darlo de alta.
 * En desarrollo, el negocio de ejemplo.
 */
export async function openBusinessDoor(): Promise<void> {
  if (__DEV__) {
    await saveUserRole('fondero').catch(() => {});
    resetTo('/hoy');
    return;
  }
  const { data } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
  if (!data.session) { router.push('/fondero-acceso'); return; }
  // Hoy queda sola como raíz del negocio (con `replace`, desde Ajustes quedaba encima de Cuenta);
  // el alta es un paso hacia adelante: su «‹» regresa a donde tocaste.
  const next = await completeOnboarding('fondero');
  if (next === '/hoy') resetTo('/hoy');
  else router.push(next);
}
