import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

import { updateRemoteNotificationPreferences } from '@/lib/community-notifications';
import { getReminder, setReminder } from '@/lib/local-reminders';
import { noWidow } from '@/lib/typography';

const OFFER_KEY = 'patio.offer.lunch-reminder';

// El permiso de avisos se pide cuando tiene sentido: al guardar el primer
// lugar, no en la bienvenida (Apple HIG, Onboarding; decisión del 28 de julio:
// la bienvenida gana intención, no gasta el permiso). Una sola vez.
export async function offerLunchReminderOnce(): Promise<void> {
  const asked = await AsyncStorage.getItem(OFFER_KEY).catch(() => '1');
  if (asked) return;
  await AsyncStorage.setItem(OFFER_KEY, '1').catch(() => {});
  if (await getReminder('lunch').catch(() => true)) return;
  Alert.alert(
    noWidow('¿Te recordamos a la hora de la comida?'),
    noWidow('A la 1 te avisamos para ver qué hay hoy cerca. Lo cambias en Perfil, en Notificaciones.'),
    [
      { text: 'Ahora no', style: 'cancel' },
      { text: 'Avisarme', onPress: () => { void setReminder('lunch', true).catch(() => {}); } },
    ],
  );
}

const PUBLISH_OFFER_KEY = 'patio.offer.publish-reminder';

// El negocio, al publicar por primera vez (5 dic 2026: ya no hay pantalla de permisos
// antes de su acceso): el permiso se pide cuando se entiende para qué es. Una sola vez.
// «Recordarme» prende el aviso para publicar y los de su negocio (reseñas y seguidores).
export async function offerPublishReminderOnce(): Promise<void> {
  const asked = await AsyncStorage.getItem(PUBLISH_OFFER_KEY).catch(() => '1');
  if (asked) return;
  await AsyncStorage.setItem(PUBLISH_OFFER_KEY, '1').catch(() => {});
  if (await getReminder('publish').catch(() => true)) return;
  Alert.alert(
    noWidow('¿Te recordamos publicar?'),
    noWidow('Te avisamos antes de abrir para que quien te sigue vea lo de hoy, y cuando alguien te reseña. Lo cambias en Ajustes, en Notificaciones.'),
    [
      { text: 'Ahora no', style: 'cancel' },
      { text: 'Recordarme', onPress: () => {
        // Primero el permiso del teléfono (lo pide el recordatorio); con él, este teléfono
        // queda registrado para los avisos del negocio.
        void setReminder('publish', true, true)
          .then((granted) => (granted ? updateRemoteNotificationPreferences({ businessActivity: true }) : null))
          .catch(() => null);
      } },
    ],
  );
}
