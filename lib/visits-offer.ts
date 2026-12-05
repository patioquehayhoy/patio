import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Linking } from 'react-native';

import { noWidow } from '@/lib/typography';
import { enableVisits, visitsAvailable, visitsEnabled, type EnableVisitsResult } from '@/lib/visits';

// «Qué tan lleno» es 100 % automático (Parco, 4 dic 2026): sale de visitas
// reales de quienes dan la ubicación «Siempre», nunca de preguntarle a nadie.
// El permiso se pide en contexto y con un beneficio propio (Apple, «Requesting
// permission»): al publicar la primera reseña, una sola vez. También se prende
// en Perfil › Notificaciones › «Tus visitas».

const OFFER_KEY = 'patio.offer.visits';

// Google exige un aviso propio antes del permiso en segundo plano: qué se usa,
// que sigue con la app cerrada y para qué, con una aceptación explícita. El
// mismo aviso corre en iOS para que las dos plataformas digan lo mismo.
export function confirmVisitsDisclosure(title = 'Tus visitas'): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      noWidow(title),
      noWidow('Patio usa tu ubicación, también con la app cerrada, para notar cuándo visitas un lugar del mapa. Al salir te preguntamos qué te pareció, y tu visita cuenta, sin tu nombre, en «Qué tan lleno». Lo apagas cuando quieras.'),
      [{ text: 'Ahora no', style: 'cancel', onPress: () => resolve(false) }, { text: 'Continuar', onPress: () => resolve(true) }],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Si eligió «Al usar la app» o lo negó: a Ajustes, para «Siempre». */
export function explainVisitsDenied(result: EnableVisitsResult): void {
  if (result !== 'denied') return;
  Alert.alert(
    noWidow('Falta el permiso de ubicación'),
    noWidow('Elige «Siempre» en Ajustes para que Patio note tus visitas.'),
    [{ text: 'Ahora no', style: 'cancel' }, { text: 'Abrir Ajustes', onPress: () => { Linking.openSettings().catch(() => {}); } }],
  );
}

/** Después de la primera reseña: «¿Te preguntamos la próxima vez, al salir?». */
export async function offerVisitsOnce(): Promise<void> {
  const asked = await AsyncStorage.getItem(OFFER_KEY).catch(() => '1');
  if (asked) return;
  if (!(await visitsAvailable().catch(() => false)) || await visitsEnabled().catch(() => true)) return;
  await AsyncStorage.setItem(OFFER_KEY, '1').catch(() => {});
  if (!(await confirmVisitsDisclosure('¿Te preguntamos al salir de un lugar?'))) return;
  explainVisitsDenied(await enableVisits().catch((): EnableVisitsResult => 'unsupported'));
}
