import { router, Stack } from 'expo-router';
import { useRef } from 'react';
import { Animated, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePullRefresh } from '@/lib/use-pull-refresh';
import { LoadError } from '@/components/load-error';
import { EmptyState } from '@/components/empty-state';
import { Group } from '@/components/group';
import { PlaceRow, usePlaceActions } from '@/components/place-list';
import { closeOpenSwipeRow, closeSwipeRowOnTouch } from '@/components/swipe-row';
import { CollapsingHeader, CollapsingTitle } from '@/components/collapsing-header';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { useViewedPatiosController } from '@/lib/controllers/useViewedPatiosController';
import { Layout, type Theme, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

function makeStyles(t: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: t.bg },
    content: { paddingBottom: Layout.end },
    list: { marginHorizontal: Layout.screen, marginTop: 16 },
  });
}

export default function VistosScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const { patios, loading, loadError, reload, remove } = useViewedPatiosController();
  const pull = usePullRefresh(reload);
  const actions = usePlaceActions({
    label: 'Quitar de lo que viste',
    swipe: 'Quitar',
    icon: 'eye-off-outline',
    message: (patio) => `Se quitará ${patio.name} de lo que viste.`,
    onConfirm: (patio) => remove(patio.id),
  });
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <View style={s.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <CollapsingHeader
        scrollY={scrollY}
        c={theme}
        onBack={() => router.replace('/actividad')}
        title="Lo que viste"
      />

      <Animated.ScrollView
        contentContainerStyle={[s.content, { paddingTop: insets.top + 48 }]}
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} progressViewOffset={insets.top + 48} />}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => closeOpenSwipeRow()}
        onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}>

        <CollapsingTitle
          scrollY={scrollY}
          c={theme}
          eyebrow={`${patios.length} ${patios.length === 1 ? 'lugar' : 'lugares'}`}
          title="Lo que viste"
          subtitle={noWidow('Las cocinas que abriste, lo más reciente primero')}
        />

        {loading && !patios.length ? <Loading label="Cargando lugares" shape={<ListShape rows={6} label={false} />} style={s.list} /> : loadError ? <LoadError title="No pudimos cargar los lugares" onRetry={reload} /> : patios.length === 0 ? (
          <EmptyState icon="eye-outline" title="Aún no has visto nada" body="Lo que abras en el mapa se queda aquí, para regresar rápido." action="Ver qué hay hoy" onAction={() => router.replace('/explorar')} />
        ) : (
          <Group style={s.list}>
            {patios.map((patio, index) => (
              <PlaceRow key={patio.id} patio={patio} actions={actions} onPress={() => router.push(`/patio/${patio.id}`)} />
            ))}
          </Group>
        )}
      </Animated.ScrollView>
      {actions.element}
    </View>
  );
}
