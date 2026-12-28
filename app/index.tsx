import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { initializeSignedInUser } from '@/lib/auth';
import { activateLocalAccount } from '@/lib/account-storage';
import { withSessionLock } from '@/lib/session-queue';
import { getUserRole, hasCompletedOnboarding, offlineDestination } from '@/lib/entry-flow';
import { isNetworkError } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';

// Boot puro: decide a dónde mandar a la persona (sesión guardada o /entrada
// si no hay nada que resolver) y SIEMPRE pasa por /warmup antes de mostrar
// esa pantalla.
//
// index.tsx dejó de pintar la UI de bienvenida — reproducido en simulador
// 2026-07-24 en dos builds distintos (dev client Y build Release con
// instalación limpia, sin Metro — descartado que fuera artefacto de
// desarrollo): en cold start, el PRIMER montaje nativo de cualquier pantalla
// en este Stack (New Architecture + react-native-screens) no entrega
// touches a sus TouchableOpacity, sea /entrada, /menu o cualquier otra. Un
// SEGUNDO montaje de una pantalla DISTINTA sí responde de inmediato —
// confirmado con tap real (no solo texto) navegando fuera y de regreso.
// /warmup existe solo para ser ese primer montaje desechable antes del
// destino real. Ver docs/HANDOFF.md sesión 2026-07-24 para el resto del
// diagnóstico (incluye por qué la primera versión de este fix parecía no
// funcionar: se probó por error contra un build que seguía conectado a
// Metro).
function goVia(destination: { pathname: string; params?: Record<string, string> }) {
  router.replace({ pathname: '/warmup', params: { to: JSON.stringify(destination) } });
}

export default function BootScreen() {
  const { theme } = useTheme();
  useEffect(() => {
    let active = true;
    void withSessionLock(async () => {
      if (!active) return;
      // Sin señal se entra con lo guardado: un error de red no es «sin sesión».
      const enterOffline = async () => {
        const pathname = await offlineDestination(await getUserRole()).catch(() => null);
        if (pathname && active) goVia({ pathname });
        return !!pathname;
      };
      try {
        const [{ data, error }, savedRole, onboardingDone] = await Promise.all([
          supabase.auth.getSession(),
          getUserRole(),
          hasCompletedOnboarding(),
        ]);
        if (!data.session && error && isNetworkError(error)) {
          // La cuenta del teléfono no se toca: nada se aparta ni se borra.
          if (await enterOffline()) return;
        } else {
          await activateLocalAccount(data.session?.user.id ?? null);
        }
        if (!active) return;
        // Una sesión autenticada de negocio manda sobre el modo de desarrollo y
        // sobre un rol local viejo. Esto también recupera un magic link que
        // Supabase alcanzó a verificar aunque iOS reabra la app sin conservar
        // todos los parámetros del deep link.
        if (data.session && savedRole !== 'foodie') {
          const setup = await initializeSignedInUser(data.session);
          if (!active) return;
          // Un Fondero recurrente (ya dado de alta) aterriza en su base real
          // (Hoy, 1 dic 2026), no en el chooser de "cómo quieres empezar" —
          // ese chooser es primera vez / recién dado de alta, no el arranque
          // diario de alguien que ya publicó antes (auditado 2026-08-24).
          goVia({ pathname: setup?.needsSetup ? '/patio-smart' : '/hoy' });
          return;
        }
        if (__DEV__) {
          goVia({ pathname: '/entrada' });
          return;
        }
        if (savedRole === 'foodie') {
          goVia(
            onboardingDone
              ? { pathname: '/explorar' }
              : { pathname: '/onboarding', params: { intent: 'foodie' } }
          );
          return;
        }
      } catch (error) {
        if (isNetworkError(error) && await enterOffline()) return;
      }
      if (active) goVia({ pathname: '/entrada' });
    });
    return () => { active = false; };
  }, []);

  // Nunca se ve: la pantalla de arranque la tapa hasta la primera pantalla de verdad (lib/launch).
  // Antes era negra con una rueda y se veía entre el arranque y el Mapa.
  return <View style={{ flex: 1, backgroundColor: theme.bg }} />;
}
