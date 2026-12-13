// Generado por scripts/design/icon-optics.mjs (node scripts/design/icon-optics.mjs): no se edita a mano.
//
// Cuánto mover cada ícono que dibuja Patio para que el centro de su dibujo caiga en el centro de
// su caja (7 dic 2026). React Native centra un ícono por su caja de letra, y el dibujo de algunos
// va corrido dentro de ella: los giros de PatioGiros, a 22 pt hasta 3 pt a la izquierda (la fuente
// trae lsb 0 y iOS empieza cada dibujo en la orilla de su caja) y la olla, 1 pt abajo; de Ionicons,
// unos pocos, medio punto. Medido de las fuentes; lo cuida scripts/tests/interface-system.test.cjs.
import { PixelRatio, type TextStyle } from 'react-native';

/** Unidades por em de Ionicons y de PatioGiros. */
export const ICON_EM = 512;

/**
 * [a la derecha, hacia abajo], en unidades de la fuente: lo que hay que mover el dibujo para que su
 * centro caiga en el centro de su em. Solo en el eje donde sin moverlo se ve corrido (medio punto o
 * más en algún tamaño de `IconSize`, en @2x o @3x); en los demás, 0.
 */
export const ICON_OPTICS: Readonly<Record<string, readonly [number, number]>> = {
  'add': [0, 0],
  'add-circle-outline': [0, 0],
  'alert-circle': [0, 0],
  'alert-circle-outline': [0, 0],
  'arrow-down': [0, 0],
  'arrow-forward': [0, 0],
  'arrow-redo-outline': [0, 0],
  'arrow-up': [0, 0],
  'ban-outline': [0, 0],
  'bicycle-outline': [0, 0],
  'book': [0, 8],
  'book-outline': [0, 0],
  'bookmark': [0, 0],
  'bookmark-outline': [0, 0],
  'bulb-outline': [0, 0],
  'cafe-outline': [0, 8],
  'calendar-outline': [0, 0],
  'camera-outline': [0, 0],
  'car': [0, 0],
  'card-outline': [0, 0],
  'cash-outline': [0, 0],
  'chatbubble': [0, 0],
  'chatbubble-ellipses-outline': [0, 0],
  'chatbubble-outline': [0, 0],
  'checkmark': [0, 0],
  'checkmark-circle': [0, 0],
  'checkmark-circle-outline': [0, 0],
  'checkmark-done-outline': [0, 0],
  'checkmark-outline': [0, 0],
  'chevron-back': [0, 0],
  'chevron-down': [0, 0],
  'chevron-forward': [0, 0],
  'chevron-up': [0, 0],
  'close': [0, 0],
  'close-circle': [0, 0],
  'cloud-offline-outline': [0, 0],
  'copy-outline': [0, 0],
  'create-outline': [0, 0],
  'document-text-outline': [0, 0],
  'ellipse-outline': [0, 0],
  'ellipsis-horizontal': [0, 0],
  'expand-outline': [0, 0],
  'eye-off-outline': [0, 0],
  'eye-outline': [0, 0],
  'fast-food-outline': [0, 0],
  'fish-outline': [0, 0],
  'flag-outline': [0, 0],
  'flame-outline': [0, 0],
  'flash': [0, 0],
  'flash-off-outline': [0, 0],
  'folder-open-outline': [0, 0],
  'folder-outline': [0, 0],
  'grid-outline': [0, 0],
  'heart': [0, 0],
  'heart-outline': [0, 0],
  'help-circle-outline': [0, 0],
  'home-outline': [0, 0],
  'image-outline': [0, 0],
  'images-outline': [0, 0],
  'information-circle-outline': [8, 8],
  'key-outline': [0, 0],
  'leaf': [0, 0],
  'leaf-outline': [0, 0],
  'link-outline': [0, 0],
  'list': [0, 0],
  'list-outline': [0, 0],
  'location': [0, 0],
  'location-outline': [0, 0],
  'lock-closed-outline': [0, 0],
  'lock-open-outline': [0, 0],
  'log-out-outline': [0, 0],
  'logo-whatsapp': [0, 0],
  'mail-outline': [0, 0],
  'map': [0, 0],
  'map-outline': [0, 0],
  'megaphone-outline': [0, 0],
  'moon': [0, 0],
  'moon-outline': [0, 0],
  'navigate': [0, 0],
  'navigate-outline': [0, 0],
  'notifications': [0, 0],
  'notifications-off-outline': [0, 0],
  'notifications-outline': [0, 0],
  'options-outline': [0, 0],
  'patio-botanas': [69, 0],
  'patio-elotes': [34, 0],
  'patio-fondita': [48, -24],
  'patio-jugos': [0, 0],
  'patio-mipatio': [32, 0],
  'patio-mipatiofilled': [32, 0],
  'patio-postres': [21, 0],
  'patio-tacos': [0, 0],
  'pencil': [0, 0],
  'people-outline': [0, 0],
  'person': [0, 0],
  'person-add-outline': [0, 0],
  'person-circle-outline': [0, 0],
  'person-outline': [0, 0],
  'person-remove-outline': [0, 0],
  'pin-outline': [0, 0],
  'play-circle-outline': [0, 0],
  'remove-circle-outline': [0, 0],
  'repeat-outline': [0, 0],
  'restaurant-outline': [0, 0],
  'return-down-forward-outline': [0, 0],
  'rocket-outline': [0, 0],
  'search': [0, 0],
  'search-outline': [0, 0],
  'settings-outline': [0, 0],
  'shield-checkmark-outline': [0, 0],
  'sparkles': [0, 0],
  'sparkles-outline': [0, 0],
  'star': [0, 0],
  'star-outline': [0, 0],
  'stats-chart-outline': [0, 0],
  'storefront': [0, 0],
  'storefront-outline': [0, 0],
  'sunny-outline': [0, 0],
  'text-outline': [0, 0],
  'time-outline': [0, 0],
  'today': [0, 0],
  'today-outline': [0, 0],
  'trash-outline': [0, 0],
  'walk': [0, 0],
  'wine-outline': [0, 0],
};

const styles = new Map<string, TextStyle | undefined>();

/**
 * El estilo que centra el dibujo de `name` a `size`: un `transform`, así no mueve nada
 * alrededor. Mueve píxeles enteros (una letra movida una fracción de píxel se ve borrosa).
 */
export function iconCentering(name: string, size: number): TextStyle | undefined {
  const key = `${name} ${size}`;
  if (!styles.has(key)) {
    const [x, y] = (ICON_OPTICS[name] ?? [0, 0]).map((v) => PixelRatio.roundToNearestPixel((v * size) / ICON_EM));
    styles.set(key, x || y ? { transform: [{ translateX: x }, { translateY: y }] } : undefined);
  }
  return styles.get(key);
}
