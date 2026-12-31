import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { AvatarCircle } from '@/components/avatar-circle';
import { IconTabs } from '@/components/choice';
import { EmptyState } from '@/components/empty-state';
import { FollowButton } from '@/components/follow-button';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { PeopleSuggestions } from '@/components/people-suggestions';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { SearchField } from '@/components/search-field';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { getPatioFollowers } from '@/lib/business-stats';
import { demoPeople } from '@/lib/controllers/usePatioDetailController';
import { DEMO_ME, demoFollowList, isDemoFollowing, isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { getPatioById } from '@/lib/patios';
import { getFavoritePatioIds, toggleFavoritePatio } from '@/lib/favorites';
import { followProfile, getFollowedPlaces, getFollowList, getFollowsMe, getMyFollowStatuses, getProfileStats, unfollowProfile, withColonias, type FollowedPlace, type FollowListPerson, type FollowStatus } from '@/lib/profile-privacy';
import { track } from '@/lib/analytics';
import { supabase } from '@/lib/supabase';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

type Tab = 'seguidores' | 'siguiendo';
type Counts = { seguidores: number; seguidos: number };

// Seguidores y seguidos de un perfil, copiados de Instagram (Parco, 6 dic 2026): arriba el
// nombre, las dos pestañas con su número y su rayita, y el buscador; las filas sin caja (la
// foto en 16 y el texto en 72) y en cada una su botón: «Seguir» o «Seguir también» (si ya te
// sigue) en naranja, «Siguiendo» o «Solicitado» en gris. «Siguiendo» pregunta antes de dejar
// de seguir y la fila se queda. No se quita a un seguidor desde aquí. Seguidos incluye los
// lugares, con su colonia. Si el perfil es privado y no lo sigues, el servidor no entrega la
// lista. Con `patio`, la misma pantalla muestra quién sigue a ese lugar: lo ve el negocio,
// sin botones. Entra desde la derecha y regresa deslizando (components/push-screen).
export default function FollowListRoute() {
  return <PushScreen><FollowListScreen /></PushScreen>;
}

// Buscar sin acentos ni mayúsculas: «sofia» encuentra a Sofía.
const fold = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const countLabel = (value: number | undefined, one: string, many: string) => (value === undefined ? many : `${value.toLocaleString('es-MX')} ${value === 1 ? one : many}`);

function FollowListScreen() {
  const params = useLocalSearchParams<{ id?: string; tipo?: string; patio?: string; name?: string; seguidores?: string; seguidos?: string }>();
  const patioId = typeof params.patio === 'string' ? params.patio : '';
  const id = typeof params.id === 'string' ? params.id : '';
  const title = patioId ? 'Seguidores' : typeof params.name === 'string' ? params.name : '';
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const pushBack = usePushBack();
  const [tab, setTab] = useState<Tab>(params.tipo === 'siguiendo' ? 'siguiendo' : 'seguidores');
  // Los números llegan del perfil para no parpadear; luego se piden otra vez.
  const [counts, setCounts] = useState<Counts | null>(() => {
    const seguidores = Number(params.seguidores);
    const seguidos = Number(params.seguidos);
    return params.seguidores !== undefined && Number.isFinite(seguidores) && Number.isFinite(seguidos) ? { seguidores, seguidos } : null;
  });
  const [people, setPeople] = useState<FollowListPerson[] | null>(null);
  const [places, setPlaces] = useState<FollowedPlace[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [mine, setMine] = useState(false);
  const [meId, setMeId] = useState<string | null>(null);
  // Con quién se leyó la lista; undefined mientras carga la primera vez.
  const loadedMe = useRef<string | null | undefined>(undefined);
  // Cómo sigues a cada persona de la lista; null mientras se sabe (sin botón).
  const [statuses, setStatuses] = useState<Record<string, FollowStatus> | null>(null);
  // Quiénes de la lista ya te siguen: «Seguir también».
  const [followsMe, setFollowsMe] = useState<Set<string>>(new Set());
  // Los lugares que tú sigues; null mientras se sabe (sin botón).
  const [placeIds, setPlaceIds] = useState<Set<string> | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  // Perfiles de ejemplo (solo en desarrollo): listas de lib/demo-community; lo
  // que tú sigues incluye los lugares que guardaste en este teléfono.
  const demo = !patioId && isDemoProfileId(id);

  useEffect(() => {
    let active = true;
    if (patioId || demo || !id) return;
    getProfileStats(id)
      .then((stats) => { if (active) setCounts({ seguidores: stats.followers, seguidos: stats.following }); })
      .catch(() => {});
    return () => { active = false; };
  }, [id, patioId, demo]);

  // Todo de una vez (6 dic 2026; Parco: «tarda en cargar o se reacomoda»): quién eres, la
  // lista, cómo sigues a cada quien, quién te sigue y tus lugares. Las filas aparecen ya con
  // su botón y nada brinca después; antes el botón llegaba solo y movía el renglón.
  useEffect(() => {
    let active = true;
    setPeople(null);
    setPlaces([]);
    setFailed(false);
    (async () => {
      let me: string | null = null;
      let isMine = false;
      if (demo) {
        me = DEMO_ME.id;
        isMine = id === DEMO_ME.id;
      } else if (!patioId) {
        const { data } = await supabase.auth.getSession();
        const user = data.session?.user;
        isMine = !!id && user?.id === id;
        me = user && !user.is_anonymous ? user.id : null;
      }
      const { list, placesList } = await (demo
        ? (id === DEMO_ME.id && tab === 'siguiendo' ? getFavoritePatioIds() : Promise.resolve([] as string[]))
          .then((ids) => ({
            list: demoFollowList(id, tab, demoPeople()),
            placesList: ids.flatMap((placeId): FollowedPlace[] => {
              const place = getPatioById(placeId);
              return place?.name ? [{ id: placeId, name: place.name, colonia: place.area || undefined }] : [];
            }),
          }))
        : patioId
        ? getPatioFollowers(patioId).then((found) => ({ list: found, placesList: [] as FollowedPlace[] }))
        : Promise.all([getFollowList(id, tab), tab === 'siguiendo' ? getFollowedPlaces(id).then(withColonias) : Promise.resolve([])])
          .then(([found, placesFound]) => ({ list: found, placesList: placesFound })));
      const ids = list.map((person) => person.userId);
      const withPeople = !patioId && ids.length > 0;
      const [nextStatuses, followers, myPlaces] = await Promise.all([
        !withPeople ? Promise.resolve(null)
          : demo ? Promise.resolve(Object.fromEntries(ids.map((personId) => [personId, isDemoFollowing(personId) ? 'accepted' : 'none'])) as Record<string, FollowStatus>)
          : getMyFollowStatuses(ids).catch(() => null),
        // En tus seguidores, todos ya te siguen.
        !withPeople ? Promise.resolve(new Set<string>())
          : demo ? Promise.resolve(new Set(demoFollowList(DEMO_ME.id, 'seguidores', demoPeople()).map((person) => person.userId)))
          : isMine && tab === 'seguidores' ? Promise.resolve(new Set(ids))
          : getFollowsMe(ids).catch(() => new Set<string>()),
        placesList.length ? getFavoritePatioIds().then((placeIds) => new Set(placeIds)).catch(() => null) : Promise.resolve(null),
      ]);
      if (!active) return;
      setMine(isMine);
      setMeId(me);
      loadedMe.current = me;
      setStatuses(nextStatuses);
      setFollowsMe(followers);
      setPlaceIds(myPlaces);
      setPlaces(placesList);
      setPeople(list);
    })().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, patioId, tab, demo, attempt]);

  // Al volver de entrar con tu cuenta (o de salir), la lista se lee otra vez con quién eres:
  // sin esto, «Seguir» seguía pidiendo la cuenta hasta reabrir la pantalla (revisión, 25 dic 2026).
  useFocusEffect(useCallback(() => {
    if (patioId || demo) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      const now = user && !user.is_anonymous ? user.id : null;
      if (active && loadedMe.current !== undefined && now !== loadedMe.current) setAttempt((n) => n + 1);
    }).catch(() => {});
    return () => { active = false; };
  }, [patioId, demo]));

  // Tus seguidos cambian al momento, como en Instagram.
  const bump = (delta: number) => {
    if (mine) setCounts((current) => current && { ...current, seguidos: Math.max(0, current.seguidos + delta) });
  };

  // «Seguir» sigue (o pide, si es privado); «Solicitado» retira la solicitud; «Siguiendo»
  // pregunta antes de dejar de seguir, como toda lista de Patio. La fila se queda.
  const applyFollow = async (person: FollowListPerson, on: boolean) => {
    const before = statuses?.[person.userId] ?? 'none';
    if (demo) {
      setDemoFollow(person, on);
      setStatuses((current) => ({ ...current, [person.userId]: on ? 'accepted' : 'none' }));
      bump(on ? 1 : -1);
      return;
    }
    if (!meId) {
      router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/foodie/${person.userId}` } });
      return;
    }
    setBusyId(person.userId);
    try {
      let next: FollowStatus = 'none';
      if (on) {
        next = await followProfile(person.userId);
        track('follow_person', { status: next });
      } else {
        await unfollowProfile(person.userId);
      }
      setStatuses((current) => ({ ...current, [person.userId]: next }));
      if (before !== 'accepted' && next === 'accepted') bump(1);
      if (before === 'accepted' && next !== 'accepted') bump(-1);
      Haptics.selectionAsync().catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos actualizar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setBusyId(null);
    }
  };
  const pressFollow = (person: FollowListPerson) => {
    if (busyId) return;
    const status = statuses?.[person.userId] ?? 'none';
    if (status !== 'accepted') { void applyFollow(person, status === 'none'); return; }
    Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir a ${person.name}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: () => { void applyFollow(person, false); } },
    ]);
  };
  const followButton = (person: FollowListPerson) => {
    if (patioId || !statuses || person.userId === meId) return undefined;
    return (
      <FollowButton style={s.followButton} status={statuses[person.userId] ?? 'none'} followsYou={followsMe.has(person.userId)} name={person.name}
        busy={busyId === person.userId} onPress={() => pressFollow(person)} />
    );
  };

  // Un lugar se sigue y se deja de seguir como en su ficha (lib/favorites); dejarlo pregunta.
  const pressPlace = (place: FollowedPlace) => {
    const on = !placeIds?.has(place.id);
    const run = () => {
      toggleFavoritePatio(place.id).then((next) => {
        setPlaceIds(new Set(next));
        bump(on ? 1 : -1);
        Haptics.selectionAsync().catch(() => {});
      }).catch(() => Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Revisa tu conexión e inténtalo otra vez.')));
    };
    if (on) { run(); return; }
    Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir ${place.name}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: run },
    ]);
  };
  const placeButton = (place: FollowedPlace) => (placeIds ? (
    <FollowButton style={s.followButton} place status={placeIds.has(place.id) ? 'accepted' : 'none'} name={place.name} onPress={() => pressPlace(place)} />
  ) : undefined);

  const searched = fold(query).replace(/^@/, '');
  const shownPeople = useMemo(() => (people ?? []).filter((person) => !searched || fold(person.name).includes(searched) || (!!person.handle && fold(person.handle).includes(searched))), [people, searched]);
  const shownPlaces = useMemo(() => places.filter((place) => !searched || fold(place.name).includes(searched) || (!!place.colonia && fold(place.colonia).includes(searched))), [places, searched]);
  const tabs = [
    { key: 'seguidores' as const, label: countLabel(counts?.seguidores, 'seguidor', 'seguidores') },
    { key: 'siguiendo' as const, label: countLabel(counts?.seguidos, 'seguido', 'seguidos') },
  ];
  const back = () => { if (pushBack) pushBack(); else if (router.canGoBack()) router.back(); else router.replace('/explorar'); };

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <NavBar title={title} onBack={back} />
      {!patioId && (
        <View style={[s.tabs, { borderColor: theme.border }]}>
          <IconTabs options={tabs} value={tab} onChange={(next) => { setQuery(''); setTab(next); }} />
        </View>
      )}
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}>
        {people === null && !failed ? (
          <Loading label="Cargando personas" shape={<ListShape rows={6} lead="round" right="button" label={false} plain search />} />
        ) : failed ? (
          <LoadError title="No pudimos cargar la lista" onRetry={() => setAttempt((current) => current + 1)} />
        ) : !people?.length && !places.length ? (
          <EmptyState icon="people-outline" title={patioId ? 'Todavía nadie sigue este lugar' : tab === 'seguidores' ? 'Todavía nadie sigue este perfil, o es privado' : 'Este perfil todavía no sigue a nadie, o es privado'} />
        ) : (<>
          <SearchField style={s.search} value={query} onChangeText={setQuery} placeholder="Buscar" accessibilityLabel={`Buscar en ${tab === 'seguidores' ? 'seguidores' : 'seguidos'}`} />
          {!shownPeople.length && !shownPlaces.length && <EmptyState icon="search-outline" title="Sin resultados" minHeight={240} />}
          {!!shownPeople.length && (
            <Group plain>
              {shownPeople.map((person) => (
                <Row key={person.userId} lead={<AvatarCircle name={person.name} avatarUrl={person.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                  title={person.name} strong sub={person.handle ? `@${person.handle}` : undefined} accessory={followButton(person)} accessibilityLabel={`Ver perfil de ${person.name}`}
                  onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: person.userId, name: person.name } })} />
              ))}
            </Group>
          )}
          {!!shownPlaces.length && (
            <>
              <GroupLabel plain first={!shownPeople.length}>Lugares</GroupLabel>
              <Group plain>
                {shownPlaces.map((place) => (
                  <Row key={place.id} lead={<IconTile icon="storefront-outline" />} title={place.name} strong sub={place.colonia} accessory={placeButton(place)}
                    accessibilityLabel={place.colonia ? `Ver ${place.name}, ${place.colonia}` : `Ver ${place.name}`}
                    onPress={() => router.push({ pathname: '/patio/[id]', params: { id: place.id } })} />
                ))}
              </Group>
            </>
          )}
        </>)}
        {/* Tus seguidores y seguidos terminan con «Sugerencias para ti», como Instagram. */}
        {mine && !searched && people !== null && !failed && <PeopleSuggestions />}
      </ScrollView>
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  // Orilla de la barra fija: la lista pasa por debajo de las pestañas.
  tabs: { borderBottomWidth: StyleSheet.hairlineWidth },
  search: { marginTop: 12, marginBottom: 4 },
  // A 12 de la orilla de la fila: 16 de la pantalla, como el margen.
  followButton: { marginRight: Layout.inset },
});
