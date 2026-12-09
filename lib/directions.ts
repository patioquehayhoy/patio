import * as Haptics from 'expo-haptics';
import { Alert, Linking, Platform } from 'react-native';

import type { TravelMode } from './travel';
import { noWidow } from './typography';

// «Cómo llegar» abre la app de mapas del teléfono ya con la ruta (Apple Maps en iPhone,
// Google Maps en Android): la navegación vuelta por vuelta la hace mejor el teléfono,
// como en Airbnb o Uber Eats. Lo usan la ficha, sus sucursales y el mapa de un lugar.

type Point = { latitude: number; longitude: number };

/** La dirección para la app de mapas, a pie o en auto. */
export function directionsUrl(point: Point, mode: TravelMode, os: string = Platform.OS): string {
  const at = `${point.latitude},${point.longitude}`;
  if (os === 'ios') return `maps://maps.apple.com/?daddr=${at}&dirflg=${mode === 'walk' ? 'w' : 'd'}`;
  if (os === 'android') return `google.navigation:q=${at}&mode=${mode === 'walk' ? 'w' : 'd'}`;
  return webDirectionsUrl(point, mode);
}

/** Google Maps en el navegador, si no abre la app. */
export function webDirectionsUrl(point: Point, mode: TravelMode): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${point.latitude},${point.longitude}&travelmode=${mode === 'walk' ? 'walking' : 'driving'}`;
}

export function openDirections(point: Point, mode: TravelMode = 'car'): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  Linking.openURL(directionsUrl(point, mode)).catch(() => {
    Linking.openURL(webDirectionsUrl(point, mode)).catch(() => {
      Alert.alert(noWidow('No pudimos abrir el mapa'), noWidow('Inténtalo de nuevo.'));
    });
  });
}
