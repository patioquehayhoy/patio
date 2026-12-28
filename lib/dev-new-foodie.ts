import AsyncStorage from '@react-native-async-storage/async-storage';

// «Comensal nuevo», solo en desarrollo (28 dic 2026), el par de «Negocio nuevo»
// (lib/dev-new-business.ts). Prendido en Ajustes, el comensal queda como recién llegado: sin lugares
// seguidos, listas, reseñas, fotos, seguidores, actividad ni vistos. El Mapa y los lugares de
// ejemplo se quedan. Al prenderlo, lo guardado en el teléfono se aparta y al apagarlo regresa (lo
// hecho mientras estaba prendido se descarta). Nunca existe en la app de la tienda.

const KEY = '@patio_dev_comensal_nuevo';
const BACKUP = '_respaldo_comensal_nuevo';
const OWN_KEYS = [
  'patio:favorites', 'patio:collections:v1', 'patio:saved-meta:v1', 'patio:saved-lists:v1',
  'patio:recent-patios:v1', 'patio:saved-map-categories', '@patio_viewed_ids', '@patio_ratings',
  '@patio_dish_likes', '@patio_review_likes', '@patio_notice_likes', '@patio_visits_pending',
];

let on = false;

export const isNewFoodieDemo = () => typeof __DEV__ !== 'undefined' && __DEV__ && on;

/** Lo lee una vez al abrir la app y vacía los datos de ejemplo que viven en memoria. */
export async function loadNewFoodieDemo(): Promise<boolean> {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return false;
  try { on = (await AsyncStorage.getItem(KEY)) === '1'; } catch { on = false; }
  if (on) {
    /* eslint-disable @typescript-eslint/no-require-imports -- los datos de ejemplo no viajan a producción */
    (require('./demo-community') as typeof import('./demo-community')).emptyDemoCommunity();
    (require('./friends-by-place') as typeof import('./friends-by-place')).emptyDemoFriends();
    (require('./controllers/usePatioDetailController') as typeof import('./controllers/usePatioDetailController')).emptyDemoMyReviews();
    /* eslint-enable @typescript-eslint/no-require-imports */
  }
  return on;
}

async function move(from: string, to: string): Promise<void> {
  const value = await AsyncStorage.getItem(from);
  if (value === null) await AsyncStorage.removeItem(to); else await AsyncStorage.setItem(to, value);
  await AsyncStorage.removeItem(from);
}

export async function setNewFoodieDemo(value: boolean): Promise<void> {
  if (typeof __DEV__ === 'undefined' || !__DEV__ || value === on) return;
  for (const key of OWN_KEYS) {
    if (value) await move(key, `${key}${BACKUP}`);
    else await move(`${key}${BACKUP}`, key);
  }
  on = value;
  await AsyncStorage.setItem(KEY, value ? '1' : '0');
}
