import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountSettings } from '@/components/account-settings';
import { NavBar } from '@/components/nav-bar';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { fonderoPalette } from '@/lib/fondero-palette';
import { getFonditaId } from '@/lib/user-store';
import { getMyRole } from '@/lib/team';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Ajustes del negocio (1 dic 2026): lo abre el engrane de Mi Patio, como el del perfil
// del comensal. Solo ajustes: quién publica contigo, tu plan, avisos, apariencia, ayuda
// y la cuenta. Lo demás tiene su lugar: Hoy, Menús y Mi Patio (con «Editar perfil»);
// aquí no se repiten (Parco: «no seas redundante»).
export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  // El plan lo ve y lo paga solo el propietario principal (Equipo, fase 1).
  const [principal, setPrincipal] = useState(true);
  const demoMode = __DEV__ && !getFonditaId();

  useFocusEffect(useCallback(() => {
    let active = true;
    const actualId = getFonditaId();
    if (actualId) getMyRole(actualId).then((role) => { if (active && role) setPrincipal(role.principal); }).catch(() => {});
    return () => { active = false; };
  }, []));

  const sc = settingsColors(theme);

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Ajustes" onBack={() => (router.canGoBack() ? router.back() : router.replace('/mi-patio'))} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        {demoMode && <Text style={[s.demoLabel, { color: c.textSecondary }]}>{noWidow('Datos de ejemplo · acceso sin registro')}</Text>}
        <View>
          <SettingsGroup c={sc} label="Negocio">
            <SettingsRow c={sc} icon="people-outline" title="Equipo" sub="Quién más publica en tu negocio" onPress={() => router.push('/equipo')} />
            {principal && <SettingsRow c={sc} icon="rocket-outline" title="Plan" sub="Patio Gratis para negocios" onPress={() => router.push('/plan')} />}
          </SettingsGroup>
          <AccountSettings role="fondero" />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  demoLabel: { fontSize: 13, lineHeight: 18, marginTop: 4 },
});
