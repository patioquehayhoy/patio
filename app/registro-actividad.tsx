import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoadError } from '@/components/load-error';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { AvatarCircle } from '@/components/avatar-circle';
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
      <NavBar title="Registro de actividad" onBack={() => router.canGoBack() ? router.back() : router.replace('/equipo')} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />}
        contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}
        showsVerticalScrollIndicator={false}>
        {loading ? <ActivityIndicator style={{ marginTop: 32 }} color={theme.textSecondary} accessibilityLabel="Cargando el registro" /> : failed ? (
          <LoadError title="No pudimos cargar el registro" onRetry={() => { setLoading(true); void load(); }} />
        ) : groups.length === 0 ? (
          <EmptyState icon="time-outline" title="Todavía no hay cambios" body="Cuando alguien del equipo publique, marque lo que se acabó o cambie algo, aparecerá aquí con su nombre y la hora." />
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
              <TouchableOpacity activeOpacity={0.7} style={s.more} onPress={() => { void loadMore(); }} disabled={loadingMore} accessibilityRole="button" accessibilityLabel="Ver anteriores">
                {loadingMore ? <ActivityIndicator color={theme.textSecondary} /> : <Text style={{ color: theme.accent, fontSize: 15, lineHeight: 20, fontWeight: '500' }}>Ver anteriores</Text>}
              </TouchableOpacity>
            )}
            <Text style={s.footnote}>{noWidow('Se guardan los últimos 180 días.')}</Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    rowText: { ...Type.body, color: t.text },
    rowAuthor: { fontWeight: '700' },
    rowTime: { ...Type.caption, marginTop: 2, color: t.textSecondary },
    more: { marginTop: 16, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    footnote: { marginTop: 16, fontSize: 12, lineHeight: 16, color: t.textSecondary, textAlign: 'center' },
  });
}
