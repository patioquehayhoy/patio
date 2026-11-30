import { router, Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavBar } from '@/components/nav-bar';
import { BlockedAccounts } from '@/components/blocked-accounts';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Modelo Instagram: el perfil es público y cada lista decide quién la ve; aquí
// solo vive lo que sí se administra, las cuentas bloqueadas.
export default function BlockedAccountsScreen() {
  const { theme } = useTheme();
  const ins = useSafeAreaInsets();
  return <View style={[s.root, { backgroundColor: theme.bg, paddingTop: ins.top }]}>
    <Stack.Screen options={{ headerShown: false }} />
    <NavBar style={s.nav} title="Cuentas bloqueadas" onBack={() => router.canGoBack() ? router.back() : router.replace('/cuenta')} />
    <ScrollView contentContainerStyle={{ paddingBottom: ins.bottom + Layout.end }}>
      <BlockedAccounts />
      <Text style={[s.footnote, { color: theme.textSecondary }]}>{noWidow('Para bloquear a alguien, toca ••• en su perfil o en su reseña.')}</Text>
    </ScrollView>
  </View>;
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { marginHorizontal: -Layout.screen },
  footnote: { ...Type.note, marginTop: 16, paddingHorizontal: Layout.inset },
});
