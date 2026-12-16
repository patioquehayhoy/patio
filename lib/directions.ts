import * as Haptics from 'expo-haptics';
import { Alert, Linking, Platform } from 'react-native';

import { noWidow } from './typography';

// Tocar el mapita de la ficha abre la app de mapas del teléfono ya con la ruta (Apple Maps en
// iPhone, Google Maps en Android): la navegación vuelta por vuelta la hace mejor el teléfono,
// como en Airbnb o Uber Eats.

type Point = { latitude: number; longitude: number };

/**
 * Ver el lugar en la app de mapas, sin escoger cómo vas (Parco, 15 dic 2026: «¿cómo sabes que
 * vengo en coche?»): como Google Maps, la app de mapas usa el modo que la persona ya usa ahí.
 * Lo abre el mapita de la ficha, sin pantalla de en medio.
 */
export function placeUrl(point: Point, os: string = Platform.OS): string {
  const at = `${point.latitude},${point.longitude}`;
  if (os === 'ios') return `maps://maps.apple.com/?daddr=${at}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${at}`;
}

export function openInMaps(point: Point): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  Linking.openURL(placeUrl(point)).catch(() => {
    Linking.openURL(placeUrl(point, 'web')).catch(() => {
      Alert.alert(noWidow('No pudimos abrir el mapa'), noWidow('Inténtalo de nuevo.'));
    });
  });
}
