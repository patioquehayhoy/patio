// Ir al Mapa con algo que enseñar (los lugares de alguien, las sucursales de un lugar) desde una
// hoja de encima: el perfil de alguien o la ficha. Es ir a la pestaña Mapa (lib/navigation): si
// está abajo, las hojas se cierran y recibe lo que pidió; si abajo hay otra pestaña (Patios, Hoy),
// se cierran todas y la pestaña pasa a ser el Mapa. Con `dismissTo` solo, sin el Mapa abajo, salía
// un Mapa nuevo enmarcado como tarjeta encima de la ficha (QA de Parco, 25 dic 2026).
import { useCallback } from 'react';

import { useOpenTab } from '@/lib/navigation';

export function useOpenMap() {
  const openTab = useOpenTab();
  return useCallback((params: Record<string, string>) => openTab('/explorar', params), [openTab]);
}
