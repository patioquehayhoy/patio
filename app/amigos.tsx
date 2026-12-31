import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { AvatarCircle } from '@/components/avatar-circle';
import { EmptyState } from '@/components/empty-state';
import { FollowButton } from '@/components/follow-button';
import { Group, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { friendsAcross, refreshFriendsByPlace, useFriendsByPlace, type FriendAcross } from '@/lib/friends-by-place';
import { followProfile, unfollowProfile, type FollowStatus } from '@/lib/profile-privacy';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * «Personas que sigues» (Parco, 16 dic 2026; still `docs/design/lista-amigos-2026-12-16.png`):
 * al tocar las caras de una fila de lugar o el renglón de amigos de una lista, a pantalla
 * completa y con ✕, como los comentarios. Solo gente que sigues y que sigue ese lugar o esos
 * lugares; nunca quién guardó una lista (eso sigue privado, 12 dic). Cada fila abre su perfil.
 */
export default function FriendsPanel() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ lugares?: string; de?: string }>();
  const placeIds = useMemo(() => (params.lugares ?? '').split(',').filter(Boolean), [params.lugares]);
  const many = placeIds.length > 1;
  const all = useFriendsByPlace();
  const people = useMemo(() => friendsAcross(all, placeIds), [all, placeIds]);
  const [statuses, setStatuses] = useState<Record<string, FollowStatus>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  useEffect(() => { void refreshFriendsByPlace(); }, []);

  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const about = params.de?.trim();
  const subtitle = many ? 'Siguen estos lugares' : about ? `Siguen ${about}` : 'Siguen este lugar';

  const apply = async (person: FriendAcross, on: boolean) => {
    if (isDemoProfileId(person.id)) {
      setDemoFollow({ userId: person.id, name: person.name, avatarUrl: person.avatarUrl }, on);
      setStatuses((current) => ({ ...current, [person.id]: on ? 'accepted' : 'none' }));
      return;
    }
    setBusyId(person.id);
    try {
      const next = on ? await followProfile(person.id) : (await unfollowProfile(person.id), 'none' as const);
      setStatuses((current) => ({ ...current, [person.id]: next }));
      Haptics.selectionAsync().catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos actualizar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setBusyId(null);
    }
  };
  // Todos empiezan en «Siguiendo»: dejar de seguir pregunta, como en toda lista de Patio.
  const press = (person: FriendAcross) => {
    if (busyId) return;
    const status = statuses[person.id] ?? 'accepted';
    if (status !== 'accepted') { void apply(person, status === 'none'); return; }
    Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir a ${person.name}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: () => { void apply(person, false); } },
    ]);
  };

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}>
        <Text style={[s.subtitle, { color: theme.textSecondary }]} allowFontScaling>{noWidow(subtitle)}</Text>
        {!people.length ? (
          <EmptyState icon="people-outline" title={many ? 'Nadie que sigues sigue estos lugares todavía' : 'Nadie que sigues sigue este lugar todavía'} />
        ) : (
          <Group plain>
            {people.map((person) => (
              <Row key={person.id}
                lead={<AvatarCircle name={person.name} avatarUrl={person.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                title={person.name} strong
                sub={many && placeIds.length > 1 ? (person.places >= placeIds.length ? 'Sigue todos' : `Sigue ${person.places} de ${placeIds.length}`) : undefined}
                accessory={(
                  <FollowButton style={s.follow} status={statuses[person.id] ?? 'accepted'} name={person.name}
                    busy={busyId === person.id} onPress={() => press(person)} />
                )}
                accessibilityLabel={`Ver perfil de ${person.name}`}
                onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: person.id, name: person.name } })} />
            ))}
          </Group>
        )}
      </FadeScrollView>
      <NavBar floating title="Personas que sigues" icon="close" backLabel="Cerrar" onBack={close} />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  subtitle: { ...Type.note, textAlign: 'center', marginBottom: 8 },
  // Como en Seguidores: el botón a la orilla de la fila.
  follow: { marginRight: Layout.inset },
});
