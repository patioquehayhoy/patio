// Moverse entre pestañas y regresar, igual en toda la app.
//
// Las pestañas de abajo (Mapa, Patios, Perfil; Hoy, Menús, Mi Patio) cambian con `replace`: la
// pestaña es la raíz de la pila (components/bottom-tab-bar). Ir a una pestaña desde una pantalla
// o una hoja de encima es lo mismo que tocarla abajo: si ya está en la pila, se cierra lo de
// encima y recibe lo que se le pidió (`dismissTo`); si no, se cierra todo y pasa a ser la raíz.
// `push` la apilaba encima de otra pestaña y `dismissTo` solo, sin ella abajo, la ponía en lugar de
// la de arriba: quedaban dos pestañas en la pila o un Mapa enmarcado encima de la ficha (QA de
// Parco y revisión general, 25 dic 2026).
import { useCallback } from 'react';
import { router, useNavigation, type Href } from 'expo-router';

export type TabPath = '/explorar' | '/favoritos' | '/cuenta' | '/hoy' | '/historial' | '/mi-patio';
type TabParams = Record<string, string>;
type Nav = { getParent?: () => Nav | undefined; getState?: () => { routeNames?: string[]; routes?: { name: string }[] } | undefined };

export function useOpenTab() {
  const navigation = useNavigation() as unknown as Nav;
  return useCallback((path: TabPath, params?: TabParams) => {
    const name = path.slice(1);
    const href = (params ? { pathname: path, params } : path) as Href;
    // La pila donde vive la pestaña: la de arriba de todo que la conoce.
    let nav: Nav | undefined = navigation;
    let stack = nav?.getState?.();
    while (nav && !stack?.routeNames?.includes(name)) {
      nav = nav.getParent?.();
      stack = nav?.getState?.();
    }
    const routes = stack?.routes ?? [];
    if (routes.some((route) => route.name === name)) {
      router.dismissTo(href);
      return;
    }
    if (routes.length > 1) router.dismissAll();
    router.replace(href);
  }, [navigation]);
}

/**
 * Cambiar de papel (comensal ↔ negocio): lo de abajo es del otro papel, así que se cierra todo y
 * `href` pasa a ser la raíz. Para fuera de un componente (lib/business-door); adentro, `useOpenTab`.
 */
export function resetTo(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

/**
 * «‹» y «✕»: regresan a donde estabas. Si la pantalla se abrió sola (un enlace, un aviso con la
 * app cerrada) y no hay a dónde regresar, va a `fallback`, que pasa a ser la raíz.
 */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
