import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { LoadError } from '@/components/load-error';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { AvatarCircle } from '@/components/avatar-circle';
import { Loading } from '@/components/loading';
import { MoreButton } from '@/components/more-button';
import { ListShape } from '@/components/placeholder';
import { localMenuDate } from '@/lib/menu-date';
import { activityDay, activityTime, describeActivity, getActivity, type ActivityEntry } from '@/lib/team';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { getFonditaId } from '@/lib/user-store';

// Registro de actividad (Equipo): quién publicó o cambió algo y a qué hora,
// como el de Meta y Square. Lo ven quienes manejan el equipo; quien come
// nunca ve quién fue. Cada persona con su nombre, nunca «Tú».
export default function RegistroActividadScreen() {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const negocioId = getFonditaId();
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async () => {
    if (!negocioId) { setLoading(false); return; }
    try {
      const rows = await getActivity(negocioId);
      setEntries(rows);
      setMore(rows.length >= 60);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [negocioId]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const pull = usePullRefresh(load);

  const loadMore = async () => {
    if (!negocioId || loadingMore || !entries.length) return;
    setLoadingMore(true);
    try {
      const rows = await getActivity(negocioId, entries[entries.length - 1].at);
      setEntries((current) => [...current, ...rows]);
      setMore(rows.length >= 60);
    } catch {
      // Se queda lo que ya se ve; el botón sigue para volver a intentar.
    } finally {
      setLoadingMore(false);
    }
  };

  const groups = useMemo(() => {
    const today = localMenuDate();
    const yesterday = localMenuDate(new Date(Date.now() - 86_400_000));
    const byDay = new Map<string, ActivityEntry[]>();
    for (const entry of entries) {
      const day = activityDay(entry.at);
      byDay.set(day, [...(byDay.get(day) ?? []), entry]);
    }
    return [...byDay.entries()].map(([day, items]) => ({
      day,
      label: day === today ? 'Hoy' : day === yesterday ? 'Ayer'
        : new Date(`${day}T12:00:00`).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }),
      items,
    }));
  }, [entries]);

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav}
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}
        showsVerticalScrollIndicator={false}>
        {loading ? <Loading label="Cargando el registro" shape={<ListShape rows={[3, 4]} lead="round" />} /> : failed ? (
          <LoadError title="No pudimos cargar el registro" onRetry={() => { setLoading(true); void load(); }} />
        ) : groups.length === 0 ? (
          <EmptyState icon="time-outline" title="Aquí sale lo que cambia tu equipo, con su nombre y la hora." />
        ) : (
          <>
            {groups.map((group, groupIndex) => (
              <View key={group.day}>
                <GroupLabel first={groupIndex === 0}>{group.label}</GroupLabel>
                <Group>
                  {group.items.map((entry) => {
                    const what = describeActivity(entry);
                    const time = activityTime(entry.at);
                    return (
                      <Row key={entry.id} lead={<AvatarCircle name={entry.name} backgroundColor={theme.surface2} textColor={theme.textSecondary} />} accessibilityLabel={`${entry.name} ${what}, ${time}`}>
                        <Text style={s.rowText}><Text style={s.rowAuthor}>{entry.name}</Text> {what}</Text>
                        <Text style={s.rowTime}>{time}</Text>
                      </Row>
                    );
                  })}
                </Group>
              </View>
            ))}
            {more && (
              <MoreButton label="Ver anteriores" busy={loadingMore} onPress={() => { void loadMore(); }} style={s.more} />
            )}
            <Text style={s.footnote}>{noWidow('Se guardan los últimos 180 días.')}</Text>
          </>
        )}
      </FadeScrollView>
      <NavBar floating title="Registro de actividad" onBack={() => router.canGoBack() ? router.back() : router.replace('/perfil')} />
      </BackLight>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    rowText: { ...Type.body, color: t.text },
    rowAuthor: { fontWeight: '700' },
    rowTime: { ...Type.caption, marginTop: 2, color: t.textSecondary },
    more: { marginTop: 16 },
    footnote: { marginTop: 16, fontSize: 12, lineHeight: 16, color: t.textSecondary, textAlign: 'center' },
  });
}
