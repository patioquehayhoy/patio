import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { AvatarCircle } from '@/components/avatar-circle';
import { FollowButton } from '@/components/follow-button';
import { Group, GroupLabel, Row } from '@/components/group';
import { track } from '@/lib/analytics';
import { isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { useFlag } from '@/lib/flags';
import { dismissSuggestion, getPeopleSuggestions, type PersonSuggestion } from '@/lib/people-suggestions';
import { followProfile, unfollowProfile, type FollowStatus } from '@/lib/profile-privacy';
import { IconSize, Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * «Sugerencias para ti» (16 dic 2026), como Instagram: al final de Actividad y de tus seguidos,
 * tres personas y «Ver todo», que abre el panel completo (`app/personas.tsx`). Las filas son las
 * de Seguidores (foto, nombre, por qué sale y «Seguir» o «Seguir también»); seguir deja la fila
 * en su lugar con «Siguiendo». Mantener presionada una fila la quita, con su confirmación; con
 * VoiceOver es una acción de la fila. Sin sugerencias, no se dibuja nada.
 */
export function usePeopleSuggestions(limit: number) {
  const enabled = useFlag('sugerencias_personas');
  const [people, setPeople] = useState<PersonSuggestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, FollowStatus>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!enabled) { setPeople([]); return Promise.resolve(); }
    setFailed(false);
    return getPeopleSuggestions(limit)
      .then((next) => setPeople(next))
      .catch(() => { setFailed(true); setPeople((current) => current ?? []); });
  }, [enabled, limit]);
  // Al volver a la pantalla: lo que seguiste en otro lado ya no sale.
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

  const apply = async (person: PersonSuggestion, on: boolean) => {
    if (isDemoProfileId(person.userId)) {
      setDemoFollow({ userId: person.userId, name: person.name, avatarUrl: person.avatarUrl }, on);
      setStatuses((current) => ({ ...current, [person.userId]: on ? 'accepted' : 'none' }));
      return;
    }
    setBusyId(person.userId);
    try {
      let next: FollowStatus = 'none';
      if (on) {
        next = await followProfile(person.userId);
        track('suggestion_followed', { status: next, reason: person.reason });
      } else {
        await unfollowProfile(person.userId);
      }
      setStatuses((current) => ({ ...current, [person.userId]: next }));
      Haptics.selectionAsync().catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos actualizar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setBusyId(null);
    }
  };
  // Como toda lista de Patio: «Siguiendo» pregunta antes de dejar de seguir.
  const pressFollow = (person: PersonSuggestion) => {
    if (busyId) return;
    const status = statuses[person.userId] ?? 'none';
    if (status !== 'accepted') { void apply(person, status === 'none'); return; }
    Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir a ${person.name}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: () => { void apply(person, false); } },
    ]);
  };
  const remove = (person: PersonSuggestion) => {
    Alert.alert(noWidow(`¿Quitar a ${person.name} de tus sugerencias?`), noWidow('Ya no saldrá aquí. A nadie se le avisa.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: () => {
          setPeople((current) => current?.filter((item) => item.userId !== person.userId) ?? null);
          dismissSuggestion(person.userId).catch(() => {
            setPeople((current) => (current ? [person, ...current.filter((item) => item.userId !== person.userId)] : current));
            Alert.alert(noWidow('No pudimos quitar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
          });
        },
      },
    ]);
  };

  return { enabled, people, failed, statuses, busyId, reload, pressFollow, remove };
}

type SuggestionsState = ReturnType<typeof usePeopleSuggestions>;

/** Las filas: las mismas de Seguidores; sin caja (`plain`) en una lista sin cajas, en caja donde todo va en cajas. */
export function SuggestionRows({ state, people, plain = true }: { state: SuggestionsState; people: PersonSuggestion[]; plain?: boolean }) {
  const { theme } = useTheme();
  return (
    <Group plain={plain}>
      {people.map((person) => (
        <Row key={person.userId}
          lead={<AvatarCircle name={person.name} avatarUrl={person.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
          title={person.name} strong sub={person.reason || undefined}
          accessory={(
            <FollowButton style={s.follow} status={state.statuses[person.userId] ?? 'none'} followsYou={person.followsYou} name={person.name}
              busy={state.busyId === person.userId} onPress={() => state.pressFollow(person)} />
          )}
          accessibilityLabel={`Ver perfil de ${person.name}${person.reason ? `, ${person.reason}` : ''}`}
          accessibilityActions={[{ name: 'quitar', label: 'Quitar sugerencia' }]}
          onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'quitar') state.remove(person); }}
          onLongPress={() => state.remove(person)}
          onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: person.userId, name: person.name } })} />
      ))}
    </Group>
  );
}

/** El bloque corto, al final de una lista: «Sugerencias para ti», tres personas y «Ver todo». */
export function PeopleSuggestions({ first = false, plain = true }: { first?: boolean; plain?: boolean }) {
  const { theme } = useTheme();
  const state = usePeopleSuggestions(12);
  const shown = (state.people ?? []).slice(0, 3);
  if (!state.enabled || !shown.length) return null;
  const more = (state.people?.length ?? 0) > shown.length;
  return (
    <>
      <GroupLabel plain={plain} first={first} right={more ? (
        <TouchableOpacity activeOpacity={0.7} style={s.seeAll} onPress={() => router.push('/personas')} accessibilityRole="link" accessibilityLabel="Ver todas las sugerencias">
          <Text style={[s.seeAllText, { color: theme.accent }]} allowFontScaling={true}>Ver todo</Text>
          <Ionicons name="chevron-forward" size={IconSize.tiny} color={theme.accent} />
        </TouchableOpacity>
      ) : undefined}>Sugerencias para ti</GroupLabel>
      <SuggestionRows state={state} people={shown} plain={plain} />
    </>
  );
}

const s = StyleSheet.create({
  // Como en Seguidores: el botón a la orilla de la fila.
  follow: { marginRight: Layout.inset },
  seeAll: { minHeight: 44, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { ...Type.label, fontWeight: '600' },
});
