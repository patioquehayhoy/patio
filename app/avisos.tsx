import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { NavBar } from '@/components/nav-bar';
import { defaultRitmo, getCachedRitmo } from '@/lib/ritmo';
import { getTipoNegocio } from '@/lib/menu-store';
import { BusinessRhythmEditor } from '@/components/business-rhythm-editor';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { GroupLabel } from '@/components/group';
import { getFonditaId } from '@/lib/user-store';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { ToggleSwitch } from '@/components/toggle-switch';
import {
  CommunitySignInRequiredError,
  getRemoteNotificationPreferences,
  getSystemNotificationStatus,
  type NotificationPreferences,
  updateRemoteNotificationPreferences,
} from '@/lib/community-notifications';
import { syncFollows } from '@/lib/favorites';
import { getReminder, setReminder } from '@/lib/local-reminders';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { disableVisits, enableVisits, visitsAvailable, visitsEnabled } from '@/lib/visits';
import { confirmVisitsDisclosure, explainVisitsDenied } from '@/lib/visits-offer';


export default function AvisosScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { role } = useLocalSearchParams<{ role?: 'foodie' | 'fondero' }>();
  const fondero = role === 'fondero';
  const sc = settingsColors(theme);
  // El recordatorio del negocio sigue su ritmo (lib/ritmo.ts): diario o, con carta fija, una vez al mes.
  const [cartaFija, setCartaFija] = useState(false);
  useEffect(() => {
    let active = true;
    getCachedRitmo().then((value) => { if (active) setCartaFija((value ?? defaultRitmo(getTipoNegocio())) === 'carta'); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const [system, setSystem] = useState<'granted' | 'denied' | 'undetermined' | 'unavailable'>('undetermined');
  const [signedIn, setSignedIn] = useState(true);
  // Antes de leer tus preferencias los interruptores enseñarían las de fábrica.
  const [known, setKnown] = useState(false);
  const [preview, setPreview] = useState(false);
  const [updating, setUpdating] = useState<keyof NotificationPreferences | 'reminder' | 'visits' | null>(null);
  const [reminder, setReminderOn] = useState(false);
  const [visits, setVisits] = useState(false);
  // Solo en los builds que ya traen las geocercas (expo-task-manager y
  // ubicación en segundo plano en el Info.plist / manifiesto).
  const [canAskOpinion, setCanAskOpinion] = useState(false);
  useEffect(() => {
    if (fondero) return;
    let active = true;
    visitsAvailable().then((ok) => { if (active) setCanAskOpinion(ok); }).catch(() => {});
    return () => { active = false; };
  }, [fondero]);
  const reminderKind = fondero ? 'publish' : 'lunch';
  const [remote, setRemote] = useState<NotificationPreferences>({
    patioPublications: true,
    businessActivity: true,
    productUpdates: false,
    specialNotices: false,
    newPlaces: false,
    socialActivity: true,
    dailySummary: true,
    paused: false,
    emailNews: true,
    emailSocial: true,
    emailTips: true,
  });

  useFocusEffect(useCallback(() => {
    let active = true;
    getReminder(reminderKind).then((on) => { if (active) setReminderOn(on); }).catch(() => {});
    visitsEnabled().then((on) => { if (active) setVisits(on); }).catch(() => {});
    getSystemNotificationStatus().then((status) => {
      if (!active) return;
      setSystem(status);
    });
    getRemoteNotificationPreferences()
      .then((prefs) => {
        if (active) {
          setRemote(prefs);
          setSignedIn(true);
        }
      })
      .catch((error) => {
        if (!active || !(error instanceof CommunitySignInRequiredError)) return;
        // En desarrollo, sin cuenta se ve la pantalla como con cuenta; los
        // cambios se quedan en memoria y no tocan el servidor.
        if (__DEV__) setPreview(true);
        else setSignedIn(false);
      })
      .finally(() => { if (active) setKnown(true); });
    return () => { active = false; };
  }, [reminderKind]));

  const updateRemote = async (patch: Partial<NotificationPreferences>) => {
    const key = Object.keys(patch)[0] as keyof NotificationPreferences;
    const previous = remote;
    setRemote((current) => ({ ...current, ...patch }));
    if (preview) return;
    setUpdating(key);
    try {
      const next = await updateRemoteNotificationPreferences(patch);
      setRemote(next);
      // Que cada lugar que sigues tenga sus avisos en el servidor; si no hay red,
      // se manda después (lib/sync-outbox.ts).
      if (patch.patioPublications !== undefined) void syncFollows().catch(() => {});
      setSystem(await getSystemNotificationStatus());
    } catch (error) {
      setRemote(previous);
      if (error instanceof CommunitySignInRequiredError) {
        router.push({ pathname: '/comunidad-acceso', params: { returnTo: '/avisos' } });
      } else {
        Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
      }
    } finally {
      setUpdating(null);
    }
  };

  const updateReminder = async (value: boolean) => {
    setReminderOn(value);
    setUpdating('reminder');
    try {
      const granted = await setReminder(reminderKind, value);
      if (!granted) setReminderOn(false);
      setSystem(await getSystemNotificationStatus());
    } catch {
      setReminderOn(!value);
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Inténtalo otra vez.'));
    } finally {
      setUpdating(null);
    }
  };

  // «Tus visitas»: necesita ubicación «Siempre» para notar visitas reales.
  const updateVisits = async (value: boolean) => {
    if (value && !(await confirmVisitsDisclosure())) return;
    setVisits(value);
    setUpdating('visits');
    try {
      if (!value) {
        await disableVisits();
        return;
      }
      const result = await enableVisits();
      if (result === 'enabled') return;
      setVisits(false);
      explainVisitsDenied(result);
    } catch {
      setVisits(!value);
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Inténtalo otra vez.'));
    } finally {
      setUpdating(null);
    }
  };

  const systemLabel = 'Tu teléfono bloqueó las notificaciones de Patio';
  const toggle = (key: keyof NotificationPreferences, label: string) => (
    <ToggleSwitch value={remote[key]} disabled={updating === key} accessibilityLabel={label} onValueChange={(value) => updateRemote({ [key]: value })} />
  );

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>

      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]} showsVerticalScrollIndicator={false}>
        {!known ? <Loading label="Cargando tus notificaciones" shape={<ListShape rows={[1, 3, 3]} right="value" first={false} />} /> : <>
          {system === 'denied' && <SettingsGroup c={sc}>
            <SettingsRow c={sc} icon="settings-outline" title="Activar en Ajustes" sub={systemLabel} onPress={() => Linking.openSettings()} />
          </SettingsGroup>}

          {/* Como Instagram: una sola llave que silencia todo lo que manda el servidor. */}
          {signedIn && <SettingsGroup c={sc}>
            <SettingsRow c={sc} icon="moon-outline" title="Pausar todo" sub="No te llega ningún aviso hasta que lo quites" trailing={toggle('paused', 'Pausar todo')} />
          </SettingsGroup>}

          {!signedIn ? (
            // Sin cuenta no hay a quién avisar: en vez de interruptores muertos, la entrada.
            <SettingsGroup c={sc} label={fondero ? 'Tu negocio' : 'Tus lugares'}>
              <SettingsRow
                c={sc}
                icon="person-circle-outline"
                title="Entra a tu cuenta"
                sub={fondero ? 'Para saber cuando alguien opina sobre tu Patio' : 'Para saber cuando tus lugares publican'}
                onPress={() => fondero ? router.push('/fondero-acceso') : router.push({ pathname: '/comunidad-acceso', params: { returnTo: '/avisos' } })}
              />
            </SettingsGroup>
          ) : fondero ? (
            <SettingsGroup c={sc} label="Tu negocio">
              <SettingsRow c={sc} icon="star-outline" title="Reseñas nuevas" sub="Cuando alguien opina sobre tu Patio" trailing={toggle('businessActivity', 'Reseñas nuevas')} />
              <SettingsRow c={sc} icon="chatbubble-ellipses-outline" title="Respuestas" sub="Cuando alguien responde lo que comentaste" trailing={toggle('socialActivity', 'Respuestas')} />
              <SettingsRow c={sc} icon="stats-chart-outline" title="Resumen de ayer" sub="En la mañana: cuántas personas vieron tu menú ayer" trailing={toggle('dailySummary', 'Resumen de ayer')} />
            </SettingsGroup>
          ) : (
            // Solo se ofrece lo que de verdad se envía. Lugares nuevos
            // (newPlaces) y Novedades (productUpdates) ya se guardan; vuelven
            // aquí cuando exista su envío. Promociones viene apagado (4.5.4).
            <>
              <SettingsGroup c={sc} label="Tus lugares">
                <SettingsRow c={sc} icon="document-text-outline" title="Menú de hoy" sub="Cuando los lugares que sigues publican" trailing={toggle('patioPublications', 'Menú de hoy')} />
                {remote.patioPublications && <SettingsRow c={sc} icon="options-outline" title="Elegir lugares" sub="Todas, Personalizadas o Ninguna, lugar por lugar" onPress={() => router.push('/avisos-lugares')} />}
                <SettingsRow c={sc} icon="megaphone-outline" title="Promociones" sub="De los lugares que sigues" trailing={toggle('specialNotices', 'Promociones')} />
              </SettingsGroup>
              <SettingsGroup c={sc} label="Tu comunidad">
                <SettingsRow c={sc} icon="chatbubble-ellipses-outline" title="Comentarios y seguidores" sub="Cuando comentan tus reseñas, te siguen o guardan tus listas" trailing={toggle('socialActivity', 'Comentarios y seguidores')} />
              </SettingsGroup>
            </>
          )}

          {/* Los correos (16 dic 2026): cada uno trae también su enlace para dejar de recibirlo. */}
          {signedIn && (
            <SettingsGroup c={sc} label="Correo">
              <SettingsRow c={sc} icon="mail-outline" title="Novedades de Patio" sub="Lo nuevo de Patio, de vez en cuando" trailing={toggle('emailNews', 'Novedades de Patio')} />
              <SettingsRow c={sc} icon="people-outline" title="Amigos y sugerencias" sub="Lo que pasó con tus reseñas y a quién quizá conozcas" trailing={toggle('emailSocial', 'Amigos y sugerencias')} />
              {fondero && <SettingsRow c={sc} icon="bulb-outline" title="Consejos para tu negocio" sub="Tus primeros días en Patio y lo que ganas por invitar" trailing={toggle('emailTips', 'Consejos para tu negocio')} />}
            </SettingsGroup>
          )}

          {/* Los programa el teléfono: funcionan con o sin cuenta. */}
          <SettingsGroup c={sc} label="Recordatorios">
            <SettingsRow
              c={sc}
              icon={fondero ? (cartaFija ? 'book-outline' : 'camera-outline') : 'restaurant-outline'}
              title={fondero ? (cartaFija ? 'Revisar precios' : 'Publicar el menú') : 'Hora de comer'}
              sub={fondero ? (cartaFija ? 'Una vez al mes, si tu carta sigue igual' : 'Una hora antes de abrir, si aún no publicas') : 'A la 1 de la tarde, para ver qué hay hoy'}
              trailing={<ToggleSwitch value={reminder} disabled={updating === 'reminder'} accessibilityLabel={fondero ? (cartaFija ? 'Revisar precios' : 'Publicar el menú') : 'Hora de comer'} onValueChange={updateReminder} />}
            />
            {canAskOpinion && (
              <SettingsRow
                c={sc}
                icon="location-outline"
                title="Tus visitas"
                sub="Al salir de un lugar, te preguntamos qué te pareció. Tu visita cuenta, sin tu nombre, para «Qué tan lleno»."
                trailing={<ToggleSwitch value={visits} disabled={updating === 'visits'} accessibilityLabel="Tus visitas" onValueChange={updateVisits} />}
              />
            )}
          </SettingsGroup>

          {/* Cada cuándo cambia tu menú decide este recordatorio: a diario o una vez al mes. Vivía en Editar mi negocio
              y salió de ahí (Parco, 28 dic 2026): aquí se entiende para qué sirve. Sin elegir, lo pone el tipo de lugar. */}
          {/* Sin negocio guardado no hay qué elegir: ni el grupo ni una nota (QA de Parco, 31 dic 2026). */}
          {fondero && !!getFonditaId() && (
            <View>
              <GroupLabel>Tu menú</GroupLabel>
              <BusinessRhythmEditor colors={theme} negocioId={getFonditaId()} onChange={(ritmo) => setCartaFija(ritmo === 'carta')} />
            </View>
          )}
        </>}
      </FadeScrollView>
      <NavBar floating title="Notificaciones" onBack={() => router.back()} />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen },
});
