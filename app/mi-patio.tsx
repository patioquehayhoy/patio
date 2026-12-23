import { useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback } from 'react';

import { DEV_MY_PATIO_ID } from '@/lib/demo';
import { getFonditaId } from '@/lib/menu-store';
import { prefetchSettings } from '@/lib/settings-state';
import { PatioDetailView } from './patio/[id]';

// Pestaña «Mi Patio»: la ficha pública del negocio, tal como la ve la gente.
// `platillo`: llega desde un «me gusta» de Actividad (Parco y Jev, 22 dic 2026): la ficha baja a ese
// platillo, iluminado. Al irse de la pantalla se suelta, para poder volver a llegar al mismo.
// `aviso`: desde un «me gusta» a tu promoción (22 dic 2026), la ficha sube a ella.
export default function MiPatioScreen() {
  const { platillo, aviso } = useLocalSearchParams<{ platillo?: string; aviso?: string }>();
  const navigation = useNavigation();
  useFocusEffect(useCallback(() => {
    // Ajustes (el engrane) se pide antes de tocarlo: así abre de una vez.
    prefetchSettings('fondero');
    return () => {
      if (platillo || aviso) navigation.setParams({ platillo: undefined, aviso: undefined } as never);
    };
  }, [navigation, platillo, aviso]));
  return <PatioDetailView id={getFonditaId() || (__DEV__ ? DEV_MY_PATIO_ID : undefined)} own focusDish={platillo} focusNotice={aviso} />;
}
