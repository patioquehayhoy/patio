import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavBar } from '@/components/nav-bar';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { getBlockedUsers } from '@/lib/content-safety';
import { supabase } from '@/lib/supabase';
import { Layout, useTheme } from '@/lib/theme';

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

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Tu cuenta" onBack={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]} showsVerticalScrollIndicator={false}>
        <SettingsGroup c={sc} flush>
          <SettingsRow c={sc} icon="mail-outline" title="Correo" sub={email ?? undefined} />
          {blocked > 0 && <SettingsRow c={sc} icon="ban-outline" title="Cuentas bloqueadas" sub={`${blocked}`} onPress={() => router.push('/privacidad')} />}
        </SettingsGroup>
        <SettingsGroup c={sc}>
          <SettingsRow c={sc} icon="trash-outline" title="Eliminar cuenta" danger onPress={() => router.push('/eliminar-cuenta')} />
        </SettingsGroup>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8 },
});
