import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeScrollView } from '@/components/top-content-fade';
import { AccountSettings } from '@/components/account-settings';
import { BackLight } from '@/components/back-light';
import { InviteSettings } from '@/components/invite-settings';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { NavBar } from '@/components/nav-bar';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { getMyPlan } from '@/lib/business-pro';
import { fonderoPalette } from '@/lib/fondero-palette';
import { useSettings } from '@/lib/settings-state';
import { Layout, useTheme } from '@/lib/theme';

// Ajustes del negocio (1 dic 2026): lo abre el engrane de Mi Patio, como el del perfil
// del comensal. Solo ajustes: quién publica contigo, tu plan, avisos, apariencia, ayuda
// y la cuenta. Lo demás tiene su lugar: Hoy, Menús y Mi Patio (con «Editar perfil»);
// aquí no se repiten (Parco: «no seas redundante»). Abre completo (22 dic 2026): lo que dibuja llega
// junto (`useSettings`) y, mientras, la rueda en su lugar.
export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const settings = useSettings('fondero');
  const sc = settingsColors(theme);
  // El plan de verdad; si no se puede leer, la fila solo invita a verlo.
  const [plan, setPlan] = useState('Ver tu plan');
  useFocusEffect(useCallback(() => {
    let active = true;
    getMyPlan().then((mine) => { if (active) setPlan(!mine ? 'Patio Gratis' : mine.source === 'founder' ? 'Patio Pro · Fundador' : 'Patio Pro'); }).catch(() => { if (active) setPlan('Ver tu plan'); });
    return () => { active = false; };
  }, []));

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {settings ? (
        <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
          <View>
            {/* Equipo sale del lanzamiento (Parco, 31 dic 2026): vuelve en otra versión; la pantalla sigue en app/equipo.
                El plan lo ve y lo paga solo el propietario principal: sin él, el grupo no se dibuja. */}
            {settings.principal && (
              <SettingsGroup c={sc} label="Negocio">
                <SettingsRow c={sc} icon="rocket-outline" title="Plan" sub={plan} onPress={() => router.push('/plan')} />
              </SettingsGroup>
            )}
            <InviteSettings role="fondero" canInvite={settings.principal} state={settings} />
            <AccountSettings role="fondero" state={settings} />
          </View>
        </FadeScrollView>
      ) : <Loading label="Cargando ajustes" shape={<ListShape rows={[2, 3, 2]} first={false} />} style={{ paddingHorizontal: Layout.screen, paddingTop: Layout.nav }} />}
      {/* A prueba (Parco, 30 dic 2026): el título flota encima y la lista pasa por detrás, solo con el desvanecido. */}
      <View style={s.bar} pointerEvents="box-none">
        <NavBar floating title="Ajustes" onBack={() => (router.canGoBack() ? router.back() : router.replace('/mi-patio'))} />
      </View>
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  bar: { position: 'absolute', top: 0, left: 0, right: 0 },
});
