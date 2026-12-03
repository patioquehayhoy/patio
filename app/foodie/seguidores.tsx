import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ReactElement } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Segmented } from '@/components/choice';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { AvatarCircle } from '@/components/avatar-circle';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { closeOpenSwipeRow, closeSwipeRowOnTouch, SwipeRow } from '@/components/swipe-row';
import { getPatioFollowers } from '@/lib/business-stats';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { demoPeople } from '@/lib/controllers/usePatioDetailController';
import { DEMO_ME, demoFollowList, isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { getPatioById } from '@/lib/patios';
import { removePatioFollows } from '@/lib/community-notifications';
import { getFavoritePatioIds, removeFavoritePatios } from '@/lib/favorites';
import { getFollowedPlaces, getFollowList, unfollowProfile, type FollowedPlace, type FollowListPerson } from '@/lib/profile-privacy';
import { supabase } from '@/lib/supabase';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

type Tab = 'seguidores' | 'siguiendo';

// Seguidores y siguiendo de un perfil, como al tocar los números en Instagram.
// Si el perfil es privado y no lo sigues, el servidor no entrega la lista.
// Con `patio`, la misma pantalla muestra quién sigue a ese lugar. Siguiendo
// incluye personas y lugares.
// Entra desde la derecha y regresa deslizando (components/push-screen).
export default function FollowListRoute() {
  return <PushScreen><FollowListScreen /></PushScreen>;
}

function FollowListScreen() {
  const params = useLocalSearchParams<{ id?: string; tipo?: string; patio?: string }>();
  const patioId = typeof params.patio === 'string' ? params.patio : '';
  const id = typeof params.id === 'string' ? params.id : '';
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const pushBack = usePushBack();
  const [tab, setTab] = useState<Tab>(params.tipo === 'siguiendo' ? 'siguiendo' : 'seguidores');
  const [people, setPeople] = useState<FollowListPerson[] | null>(null);
  const [places, setPlaces] = useState<FollowedPlace[]>([]);
  const [failed, setFailed] = useState(false);
  const [mine, setMine] = useState(false);
  // Perfiles de ejemplo (solo en desarrollo): listas de lib/demo-community; lo
  // que tú sigues incluye los lugares que guardaste en este teléfono.
  const demo = !patioId && isDemoProfileId(id);
  useEffect(() => {
    let active = true;
    if (demo) { setMine(id === DEMO_ME.id); return; }
    supabase.auth.getSession().then(({ data }) => { if (active) setMine(!!id && data.session?.user.id === id); }).catch(() => {});
    return () => { active = false; };
  }, [id, demo]);

  useEffect(() => {
    let active = true;
    setPeople(null);
    setPlaces([]);
    setFailed(false);
    const load = demo
      ? (id === DEMO_ME.id && tab === 'siguiendo' ? getFavoritePatioIds() : Promise.resolve([] as string[]))
        .then((ids) => ({
          list: demoFollowList(id, tab, demoPeople()),
          placesList: ids.map((placeId) => ({ id: placeId, name: getPatioById(placeId)?.name ?? '' })).filter((place) => place.name),
        }))
      : patioId
      ? getPatioFollowers(patioId).then((list) => ({ list, placesList: [] as FollowedPlace[] }))
      : Promise.all([getFollowList(id, tab), tab === 'siguiendo' ? getFollowedPlaces(id) : Promise.resolve([])])
        .then(([list, placesList]) => ({ list, placesList }));
    load
      .then(({ list, placesList }) => { if (active) { setPeople(list); setPlaces(placesList); } })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, patioId, tab, demo]);

  // Lo que tú sigues se quita deslizando, como en Patios; pide confirmar.
  const unfollow = (key: string, name: string, kind: 'person' | 'place') => {
    Alert.alert('Dejar de seguir', noWidow(`Dejarás de seguir ${kind === 'person' ? 'a ' : ''}${name}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: () => {
        const work = kind === 'person'
          ? (demo ? Promise.resolve(setDemoFollow({ userId: key, name }, false)) : unfollowProfile(key)) : removeFavoritePatios([key]).then(() => removePatioFollows([key]));
        work.then(() => {
          if (kind === 'person') setPeople((current) => (current ?? []).filter((person) => person.userId !== key));
          else setPlaces((current) => current.filter((place) => place.id !== key));
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }).catch(() => Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Revisa tu conexión e inténtalo otra vez.')));
      } },
    ]);
  };
  const unfollowable = (key: string, name: string, kind: 'person' | 'place', row: ReactElement) => (mine && tab === 'siguiendo' && !patioId ? (
    <SwipeRow key={key} enabled background={[theme.surface]} actions={[{ label: 'Dejar\nde seguir', color: theme.danger, accessibilityLabel: `Dejar de seguir ${name}`, onPress: () => unfollow(key, name, kind) }]}>
      {row}
    </SwipeRow>
  ) : row);

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.nav}>
        <TouchableOpacity activeOpacity={0.7} style={s.navButton} onPress={() => { if (pushBack) pushBack(); else if (router.canGoBack()) router.back(); else router.replace('/explorar'); }} accessibilityRole="button" accessibilityLabel="Volver">
          <Ionicons name="chevron-back" size={20} color={theme.text} />
        </TouchableOpacity>
        {patioId ? <Text accessibilityRole="header" style={[s.navTitle, { color: theme.text }]}>Seguidores</Text> : <Segmented value={tab} onChange={setTab} minWidth={104} options={[{ key: 'seguidores', label: 'Seguidores' }, { key: 'siguiendo', label: 'Siguiendo' }]} />}
        <View style={s.navButton} />
      </View>
      <ScrollView onScrollBeginDrag={() => closeOpenSwipeRow()} onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}>
        {__DEV__ && patioId === DEMO_BUSINESS_ID && <Text style={[s.empty, { color: theme.textSecondary, marginTop: 0, marginBottom: 16 }]}>{noWidow('Seguidores de ejemplo')}</Text>}
        {people === null && !failed ? (
          <ActivityIndicator style={{ marginTop: 48 }} color={theme.textSecondary} accessibilityLabel="Cargando" />
        ) : failed ? (
          <Text style={[s.empty, { color: theme.textSecondary }]}>{noWidow('No pudimos cargar la lista. Revisa tu conexión.')}</Text>
        ) : !people?.length && !places.length ? (
          <Text style={[s.empty, { color: theme.textSecondary }]}>{noWidow(patioId ? 'Todavía nadie sigue este lugar.' : tab === 'seguidores' ? 'Todavía nadie sigue este perfil, o es privado.' : 'Este perfil todavía no sigue a nadie, o es privado.')}</Text>
        ) : (<>
          {!!people?.length && (
            <>
              {places.length ? <GroupLabel first>Personas</GroupLabel> : <View style={s.unlabeled} />}
              <Group>
                {people.map((person) => unfollowable(person.userId, person.name, 'person', (
                  <Row key={person.userId} lead={<AvatarCircle name={person.name} avatarUrl={person.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                    title={person.name} strong sub={person.handle ? `@${person.handle}` : undefined} chevron accessibilityLabel={`Ver perfil de ${person.name}`}
                    onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: person.userId, name: person.name } })} />
                )))}
              </Group>
            </>
          )}
          {!!places.length && (
            <>
              <GroupLabel first={!people?.length}>Lugares</GroupLabel>
              <Group>
                {places.map((place) => unfollowable(place.id, place.name, 'place', (
                  <Row key={place.id} lead={<IconTile icon="storefront-outline" />} title={place.name} strong chevron accessibilityLabel={`Ver ${place.name}`}
                    onPress={() => router.push({ pathname: '/patio/[id]', params: { id: place.id } })} />
                )))}
              </Group>
            </>
          )}
        </>)}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  nav: { minHeight: Layout.nav, paddingHorizontal: Layout.navSide, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navTitle: { flex: 1, textAlign: 'center', fontSize: 17, lineHeight: 22, fontWeight: '700' },
  unlabeled: { height: 8 },
  empty: { marginTop: 48, textAlign: 'center', fontSize: 15, lineHeight: 20 },
});
