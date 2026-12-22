import { useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback } from 'react';

import { DEV_MY_PATIO_ID } from '@/lib/demo';
import { getFonditaId } from '@/lib/menu-store';
import { PatioDetailView } from './patio/[id]';

// Pestaña «Mi Patio»: la ficha pública del negocio, tal como la ve la gente.
// `platillo`: llega desde un «me gusta» de Actividad (Parco y Jev, 22 dic 2026): la ficha baja a ese
// platillo, iluminado. Al irse de la pantalla se suelta, para poder volver a llegar al mismo.
export default function MiPatioScreen() {
  const { platillo } = useLocalSearchParams<{ platillo?: string }>();
  const navigation = useNavigation();
  useFocusEffect(useCallback(() => () => {
    if (platillo) navigation.setParams({ platillo: undefined } as never);
  }, [navigation, platillo]));
  return <PatioDetailView id={getFonditaId() || (__DEV__ ? DEV_MY_PATIO_ID : undefined)} own focusDish={platillo} />;
}
