import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { NavBar } from '@/components/nav-bar';
import { PatioCardLocation } from '@/components/patio-card-info';
import { PatioIdentityIcon } from '@/components/patio-identity-icon';
import { ListShape } from '@/components/placeholder';
import { PlaceName } from '@/components/place-list';
import { SearchField } from '@/components/search-field';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';
import { TextButton } from '@/components/text-button';
import { getCollection, setPatiosInCollection } from '@/lib/collections';
import { getFavoritePatioIds, peekFavoritePatioIds } from '@/lib/favorites';
import { formatDistance } from '@/lib/geo';
import { iconCentering } from '@/lib/icon-optics';
import { goBack } from '@/lib/navigation';
import { getPatioCardInfo } from '@/lib/patio-card-info';
import { fetchPublicFonditas, knownPublicPlaces, type Patio } from '@/lib/patios';
import { placeAreas, placeWhere } from '@/lib/place-map';
import { getRecentPatios } from '@/lib/recent-patios';
import { noResultsTitle } from '@/lib/search-copy';
import { IconSize, Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { refreshKnownLocation, useHere } from '@/lib/use-known-location';

/**
 * Agregar lugares a tu lista (Parco, 25 dic 2026, opción A de
 * `docs/design/agregar-lugares-lista-2026-12-25.png`), como agregar canciones en Spotify o Apple Music:
 * el buscador de siempre y, sin buscar, los que viste hace poco y los que sigues. Tocar un lugar lo
 * agrega en ese momento (el marcador se llena en tinta, como en la ficha); tocarlo otra vez lo quita.
 * «Listo» regresa a la lista: no hay nada que confirmar. Sube desde abajo a pantalla completa.
 */
const RECENT = 5;
const FOUND = 40;
const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');

type LoadState = 'loading' | 'ready' | 'error' | 'missing';

export default function AddPlacesScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = String(Array.isArray(params.id) ? params.id[0] : params.id);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const here = useHere();
  const [places, setPlaces] = useState<Patio[] | null>(() => knownPublicPlaces());
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [recent, setRecent] = useState<string[]>([]);
  const [following, setFollowing] = useState<string[]>(() => peekFavoritePatioIds() ?? []);
  const [state, setState] = useState<LoadState>('loading');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    void refreshKnownLocation();
    const known = knownPublicPlaces();
    Promise.all([
      getCollection(id),
      getRecentPatios().catch(() => []),
      getFavoritePatioIds().catch(() => peekFavoritePatioIds() ?? []),
      known ? Promise.resolve(known) : fetchPublicFonditas({ throwOnError: true }),
    ]).then(([collection, recents, follows, all]) => {
      if (!alive) return;
      if (!collection) { setState('missing'); return; }
      setChosen(new Set(collection.patioIds));
      setRecent(recents.map((entry) => entry.patioId));
      setFollowing(follows);
      setPlaces(all);
      setState('ready');
    }).catch(() => { if (alive) setState('error'); });
    // Los que ya se sabían salen de una vez y se ponen al día en su lugar (lib/patios).
    if (known) fetchPublicFonditas().then((all) => { if (alive) setPlaces(all); }).catch(() => {});
    return () => { alive = false; };
  }, [id, attempt]);

  const byId = useMemo(() => new Map((places ?? []).map((patio) => [patio.id, patio])), [places]);
  const asked = fold(query.trim());
  // Por nombre, colonia o giro; primero los que empiezan como escribiste y luego los más cercanos.
  const found = useMemo(() => {
    if (!asked || !places) return [];
    const ranked = places
      .filter((patio) => fold([patio.name, placeAreas(patio), ...(patio.categories ?? [])].join(' ')).includes(asked))
      .map((patio) => {
        const name = fold(patio.name);
        return { patio, starts: name.startsWith(asked) || name.includes(` ${asked}`) ? 0 : 1, km: placeWhere(patio, here).km ?? Infinity };
      });
    ranked.sort((a, b) => a.starts - b.starts || a.km - b.km || a.patio.name.localeCompare(b.patio.name, 'es'));
    return ranked.slice(0, FOUND).map((entry) => entry.patio);
  }, [asked, places, here]);
  const recentPlaces = useMemo(() => recent.flatMap((patioId) => byId.get(patioId) ?? []).slice(0, RECENT), [recent, byId]);
  const followedPlaces = useMemo(() => {
    const above = new Set(recentPlaces.map((patio) => patio.id));
    return following.flatMap((patioId) => (above.has(patioId) ? [] : byId.get(patioId) ?? []))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [following, byId, recentPlaces]);

  const flip = (set: ReadonlySet<string>, patioId: string, on: boolean) => {
    const next = new Set(set);
    if (on) next.add(patioId); else next.delete(patioId);
    return next;
  };
  // Se agrega al tocar: el marcador se llena y vibra el golpecito de elegir.
  const toggle = async (patio: Patio) => {
    const on = !chosen.has(patio.id);
    Haptics.selectionAsync().catch(() => {});
    setChosen((current) => flip(current, patio.id, on));
    try {
      if (!(await setPatiosInCollection(id, [patio.id], on))) throw new Error('Missing list');
    } catch {
      setChosen((current) => flip(current, patio.id, !on));
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Inténtalo otra vez.'));
    }
  };
  const done = () => goBack(`/coleccion/${id}`);

  const row = (patio: Patio) => {
    const on = chosen.has(patio.id);
    const { area, km } = placeWhere(patio, here);
    const distance = km !== null ? formatDistance(km) : null;
    const mark = on ? 'bookmark' : 'bookmark-outline';
    return (
      <Row key={patio.id} top lead={<PatioIdentityIcon patio={patio} />}
        right={<View style={s.mark}><Ionicons name={mark} size={IconSize.tile} color={theme.text} style={iconCentering(mark, IconSize.tile)} /></View>}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        accessibilityLabel={[patio.name, area, distance].filter(Boolean).join(', ')}
        accessibilityHint={on ? 'Lo quita de la lista' : 'Lo agrega a la lista'}
        onPress={() => { void toggle(patio); }}>
        <PlaceName name={patio.name} verified={getPatioCardInfo(patio).verified} />
        <PatioCardLocation area={area} distanceLabel={distance} style={s.meta} />
      </Row>
    );
  };

  const nothingYet = !recentPlaces.length && !followedPlaces.length;
  // El vacío va al centro de lo que se ve: con el teclado abierto, arriba de él.
  const { keyboardInset } = useSheetKeyboard();
  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <NavBar title="Agregar lugares" style={s.nav} right={<TextButton label="Listo" tone="accent" accessibilityLabel="Listo, regresar a la lista" onPress={done} />} />
      <SearchField
        value={query}
        onChangeText={setQuery}
        onClear={() => setQuery('')}
        placeholder="Busca un lugar o una colonia"
        accessibilityLabel="Buscar lugares"
        style={s.search}
      />
      {state === 'loading' ? <Loading label="Cargando lugares" shape={<ListShape rows={[2, 4]} />} />
        : state === 'error' ? <View style={{ flex: 1, paddingBottom: insets.bottom }}><LoadError title="No pudimos cargar los lugares" onRetry={() => { setState('loading'); setAttempt((value) => value + 1); }} /></View>
        : state === 'missing' ? <View style={{ flex: 1, paddingBottom: insets.bottom }}><EmptyState icon="list-outline" title="Esta lista no está disponible" /></View>
        : (
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
            contentContainerStyle={{ flexGrow: 1, paddingBottom: keyboardInset ? keyboardInset + Layout.end : insets.bottom + Layout.end }}>
            {asked ? (found.length
              ? <Group style={s.found}>{found.map(row)}</Group>
              : <EmptyState icon="search-outline" title={noResultsTitle(query)} />
            ) : nothingYet ? (
              <EmptyState icon="search-outline" title="Busca un lugar para agregarlo" />
            ) : <>
              {!!recentPlaces.length && <GroupLabel>vistos hace poco</GroupLabel>}
              {!!recentPlaces.length && <Group>{recentPlaces.map(row)}</Group>}
              {!!followedPlaces.length && <GroupLabel>los que sigues</GroupLabel>}
              {!!followedPlaces.length && <Group>{followedPlaces.map(row)}</Group>}
            </>}
          </ScrollView>
        )}
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { marginHorizontal: -Layout.screen },
  search: { marginTop: 4 },
  found: { marginTop: 16 },
  meta: { marginTop: 2 },
  // El marcador a la mitad de la fila aunque el nombre ocupe dos renglones, como la flecha de iOS.
  mark: { alignSelf: 'center' },
});
