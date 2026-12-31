import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useCallback, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hasUnseenFoodieActivity } from '@/lib/activity-feed';
import { prefetchSettings } from '@/lib/settings-state';
import { BackLight, useGlow } from '@/components/back-light';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { Button } from '@/components/button';
import { Loading } from '@/components/loading';
import { ProfileShape } from '@/components/placeholder';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { supabase } from '@/lib/supabase';
import { noWidow } from '@/lib/typography';
import { DEMO_ME } from '@/lib/demo-community';
import { ProfileView } from './foodie/[id]';

// Pestaña Perfil (2026-11-16): tu perfil público, tal como lo ven los demás.
// Arriba a la derecha, la campana (Actividad) y el engrane (Ajustes). Sin
// cuenta, la misma pestaña invita a entrar.
// En desarrollo, sin cuenta, se ve un perfil de ejemplo (lib/demo-community).
const DEV_PROFILE = __DEV__ ? DEMO_ME.id : null;

export default function CuentaScreen() {
  const { theme } = useTheme();
  const glow = useGlow();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const { onScroll } = useTabBarScroll();
  // undefined mientras se sabe; null sin cuenta.
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [hasNews, setHasNews] = useState(false);
  useFocusEffect(useCallback(() => {
    let active = true;
    supabase.auth.getUser()
      .then(({ data }) => { if (active) setUserId(data.user && !data.user.is_anonymous ? data.user.id : DEV_PROFILE); })
      .catch(() => { if (active) setUserId(DEV_PROFILE); });
    hasUnseenFoodieActivity().then((value) => { if (active) setHasNews(value); }).catch(() => {});
    // Ajustes (el engrane) se pide antes de tocarlo: así abre de una vez.
    prefetchSettings('foodie');
    return () => { active = false; };
  }, []));

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false, presentation: 'card' }} />
      <BackLight>
      {userId ? (
        <ProfileView id={userId} root hasNews={hasNews} bottomInset={bottomTabClearance(insets.bottom)} onScroll={onScroll} />
      ) : userId === null ? (
        <View style={[s.signedOut, { paddingTop: insets.top }]}>
          <View style={s.nav}>
            <TouchableOpacity activeOpacity={0.7} style={s.navButton} onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel="Ajustes">
              <Ionicons name="settings-outline" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
          <View style={s.head}>
            <View style={s.avatar}><Ionicons name="person" size={32} color={theme.textMute} /></View>
            <Text style={s.name}>{noWidow('Tu perfil')}</Text>
            <Text style={s.body}>{noWidow('Entra para reseñar, armar tus listas y seguir a quien recomienda.')}</Text>
            <Button label="Entrar" onPress={() => router.push('/comunidad-acceso')} style={s.enter} />
          </View>
        </View>
      ) : (
        <Loading label="Cargando perfil" shape={<ProfileShape />} top={insets.top + Layout.nav} />
      )}
      {/* Con la luz, sin desvanecido abajo: el de la luz pintaba de naranja la orilla de las fotos (QA de Parco, 31 dic 2026). */}
      <BottomTabBar variant="foodie" lit={theme.isDark} fade={!(theme.isDark && glow)} />
      </BackLight>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    signedOut: { flex: 1, paddingHorizontal: Layout.screen },
    nav: { height: Layout.nav, marginHorizontal: -2, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
    navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    head: { alignItems: 'center', paddingVertical: 24 },
    avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface },
    name: { ...Type.title, color: t.text, marginTop: 12, textAlign: 'center' },
    body: { fontSize: 15, lineHeight: 20, color: t.textSecondary, textAlign: 'center', marginTop: 8, maxWidth: 300 },
    enter: { marginTop: 24, paddingHorizontal: 32 },
  });
}
