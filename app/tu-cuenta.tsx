import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { NavBar } from '@/components/nav-bar';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { getBlockedUsers } from '@/lib/content-safety';
import { supabase } from '@/lib/supabase';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Tu cuenta (Parco, 5 dic 2026), en Ajustes de los dos lados: con qué correo entras, a quién
// bloqueaste (solo si hay alguien) y, al final y en rojo, «Eliminar cuenta», que abre el
// panel que dice qué se va antes de borrar nada (app/eliminar-cuenta.tsx).
export default function YourAccountScreen() {
  const { theme } = useTheme();
  const sc = settingsColors(theme);
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setEmail(data.session?.user.email ?? null);
      if (data.session) getBlockedUsers().then((list) => { if (active) setBlocked(list.length); }).catch(() => {});
    }).catch(() => {});
    return () => { active = false; };
  }, []));

  const signOutOthers = () => {
    Alert.alert(noWidow('¿Cerrar sesión en otros teléfonos?'), noWidow('En este teléfono sigues dentro. En los demás tendrán que volver a entrar con tu correo.'), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => {
        supabase.auth.signOut({ scope: 'others' }).then(({ error }) => {
          if (error) throw error;
          Alert.alert(noWidow('Listo'), noWidow('Solo este teléfono quedó dentro de tu cuenta.'));
        }).catch(() => Alert.alert(noWidow('No pudimos cerrar las otras sesiones'), noWidow('Revisa tu conexión e inténtalo otra vez.')));
      } },
    ]);
  };

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]} showsVerticalScrollIndicator={false}>
        <SettingsGroup c={sc} flush>
          <SettingsRow c={sc} icon="mail-outline" title="Correo" sub={email ?? undefined} />
          {blocked > 0 && <SettingsRow c={sc} icon="ban-outline" title="Cuentas bloqueadas" sub={`${blocked}`} onPress={() => router.push('/privacidad')} />}
          {/* Tu cuenta puede estar abierta en varios teléfonos, como Instagram o WhatsApp: aquí se
              cierra en todos los demás (28 dic 2026). Este se queda dentro. */}
          <SettingsRow c={sc} icon="phone-portrait-outline" title="Cerrar sesión en otros teléfonos" onPress={signOutOthers} />
        </SettingsGroup>
        <SettingsGroup c={sc}>
          <SettingsRow c={sc} icon="trash-outline" title="Eliminar cuenta" danger onPress={() => router.push('/eliminar-cuenta')} />
        </SettingsGroup>
      </FadeScrollView>
      <NavBar floating title="Tu cuenta" onBack={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8 },
});
