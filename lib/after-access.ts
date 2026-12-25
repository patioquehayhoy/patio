// Qué pasa al terminar de entrar con la cuenta, igual para el correo, Apple y Google.
//
// `replace` cambiaba solo la pantalla de acceso y dejaba el origen debajo: desde una ficha quedaban
// dos fichas y desde Cuenta o Ajustes se montaba un Mapa nuevo encima (revisión general, 25 dic 2026).
// Regresar con `back()` deja a la persona donde pidió entrar; el negocio, en cambio, empieza en su
// propia raíz y nunca encima de pantallas del comensal.
import { useCallback } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useOpenTab } from './navigation';

export function useFinishAccess() {
  const openTab = useOpenTab();
  // `volver`: se pidió entrar a la mitad de algo (publicar, leer el menú); se regresa ahí.
  const { volver } = useLocalSearchParams<{ volver?: string }>();
  return useCallback((destination: string) => {
    // «Hoy» es la raíz del negocio: como tocarla abajo. Si se entró a la mitad de publicar, se
    // regresa a ese menú para terminarlo.
    if (destination === '/hoy') {
      if (volver === '1' && router.canGoBack()) router.back();
      else openTab('/hoy');
      return;
    }
    // El perfil y el alta del negocio son un paso hacia adelante.
    if (destination.startsWith('/perfil-comunidad') || destination.startsWith('/patio-smart')) {
      router.replace(destination as never);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace(destination as never);
  }, [openTab, volver]);
}
