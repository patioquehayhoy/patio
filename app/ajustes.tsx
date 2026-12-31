import { router, Stack } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeScrollView } from '@/components/top-content-fade';
import { BackLight } from '@/components/back-light';
import { NavBar } from '@/components/nav-bar';
import { AccountSettings } from '@/components/account-settings';
import { InviteSettings } from '@/components/invite-settings';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { getFollowRequests, setProfilePrivate } from '@/lib/profile-privacy';
import { ToggleSwitch } from '@/components/toggle-switch';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { openBusinessDoor } from '@/lib/business-door';
import { patchSettings, useSettings } from '@/lib/settings-state';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Ajustes del Foodie (2026-11-16): lo que antes era la pestaña Perfil. La
// pestaña ahora es tu perfil público; esto se abre con su engrane. Abre completo (22 dic 2026): lo
// que dibuja llega junto (`useSettings`) y, mientras, el título y la rueda en su lugar.
function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    title: { ...Type.screen, color: t.text, paddingHorizontal: Layout.screen, marginTop: 4 },
    body: { paddingHorizontal: Layout.screen },
  });
}

export default function AjustesScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const sc = settingsColors(theme);
  const insets = useSafeAreaInsets();
  const settings = useSettings('foodie');
  const hasSession = !!settings?.hasSession;
  // Perfil privado, como Instagram: null mientras no hay perfil de Foodie.
  const isPrivate = settings?.privacy ?? null;
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const applyPrivacy = async (next: boolean) => {
    setSavingPrivacy(true);
    patchSettings('foodie', { privacy: next });
    try {
      await setProfilePrivate(next);
    } catch {
      patchSettings('foodie', { privacy: !next });
      Alert.alert(noWidow('No se guardó el cambio'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setSavingPrivacy(false);
    }
  };

  // Al volver a público, las solicitudes pendientes se aceptan (Instagram).
  const changePrivacy = async (next: boolean) => {
    if (next) { void applyPrivacy(true); return; }
    // Sin saber si hay solicitudes no se cambia: al hacerlo público se aceptan.
    const pending = await getFollowRequests().catch(() => null);
    if (!pending) { Alert.alert(noWidow('No se guardó el cambio'), noWidow('Revisa tu conexión e inténtalo otra vez.')); return; }
    if (!pending.length) { void applyPrivacy(false); return; }
    Alert.alert(
      noWidow('¿Cambiar a perfil público?'),
      noWidow(`Se aceptarán ${pending.length === 1 ? 'la solicitud pendiente' : `las ${pending.length} solicitudes pendientes`}.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cambiar', onPress: () => { void applyPrivacy(false); } },
      ],
    );
  };

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        <Text style={s.title} accessibilityRole="header">Ajustes</Text>
        {settings ? <View style={s.body}>
          <SettingsGroup c={sc} label="Perfil">
            <SettingsRow c={sc} icon="person-outline" title={hasSession ? 'Editar perfil' : 'Iniciar sesión'} sub={hasSession ? 'Nombre, foto y descripción' : 'Entra para reseñar y compartir listas'} onPress={() => router.push(hasSession ? '/perfil-comunidad' : '/comunidad-acceso')} />
            {isPrivate !== null && <SettingsRow
              c={sc}
              icon={isPrivate ? 'lock-closed-outline' : 'lock-open-outline'}
              title="Perfil privado"
              sub={isPrivate ? 'Solo tus seguidores aprobados ven tus reseñas y listas' : 'Cualquiera ve tus reseñas y listas públicas'}
              trailing={<ToggleSwitch value={isPrivate} disabled={savingPrivacy} onValueChange={(value) => { void changePrivacy(value); }} accessibilityLabel="Perfil privado" />}
            />}
          </SettingsGroup>

          <InviteSettings role="foodie" state={settings} />

          {/* El Foodie no tiene planes: la única puerta es registrar un negocio. */}
          <SettingsGroup c={sc}>
            <SettingsRow c={sc} icon="storefront-outline" title="¿Tienes un negocio?" sub="Publica tu menú gratis" onPress={() => { void openBusinessDoor(); }} />
          </SettingsGroup>

          <AccountSettings role="foodie" state={settings} />
        </View> : <Loading label="Cargando ajustes" shape={<ListShape rows={[2, 3, 2]} first={false} />} style={s.body} />}
      </FadeScrollView>
      <NavBar floating onBack={() => { if (router.canGoBack()) router.back(); else router.replace('/cuenta'); }} />
      </BackLight>
    </View>
  );
}
