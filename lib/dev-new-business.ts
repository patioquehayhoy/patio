import AsyncStorage from '@react-native-async-storage/async-storage';

// «Negocio nuevo», solo en desarrollo (Parco, 28 dic 2026: «para asimilar y entender cómo se ve al
// inicio cuando un negocio empieza»). Prendido en Ajustes, el negocio de ejemplo (Fonda Doña Rosa)
// queda como recién dado de alta: sin menús, visitas, seguidores, reseñas, promoción ni «Qué tan
// lleno». Al prenderlo, los menús del teléfono se guardan aparte y al apagarlo regresan. Nunca
// existe en la app de la tienda.

const KEY = '@patio_dev_negocio_nuevo';
const MENUS = '@patio_menu_history';
const MENUS_BACKUP = '@patio_menu_history_respaldo_negocio_nuevo';

let on = false;

export const isNewBusinessDemo = () => typeof __DEV__ !== 'undefined' && __DEV__ && on;

/** Lo lee una vez al abrir la app, antes de pedir nada del negocio. */
export async function loadNewBusinessDemo(): Promise<boolean> {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return false;
  try { on = (await AsyncStorage.getItem(KEY)) === '1'; } catch { on = false; }
  return on;
}

export async function setNewBusinessDemo(value: boolean): Promise<void> {
  if (typeof __DEV__ === 'undefined' || !__DEV__ || value === on) return;
  if (value) {
    const menus = await AsyncStorage.getItem(MENUS);
    if (menus) await AsyncStorage.setItem(MENUS_BACKUP, menus);
    await AsyncStorage.removeItem(MENUS);
  } else {
    const backup = await AsyncStorage.getItem(MENUS_BACKUP);
    if (backup) await AsyncStorage.setItem(MENUS, backup); else await AsyncStorage.removeItem(MENUS);
    await AsyncStorage.removeItem(MENUS_BACKUP);
  }
  on = value;
  await AsyncStorage.setItem(KEY, value ? '1' : '0');
}
