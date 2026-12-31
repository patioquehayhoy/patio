import { FadeScrollView } from '@/components/top-content-fade';
import { BackLight } from '@/components/back-light';
import { LoadError, RetryLine } from '@/components/load-error';
import { EmptyState } from '@/components/empty-state';
import { hasVegetarian } from '@/lib/dish-diet';
import { BottomContentFade } from '@/components/bottom-content-fade';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { patioTypicalPrice, sortPatiosByMetric, type PatioSortMode } from '@/lib/patio-sort';
import { placeAreas, placeWhere } from '@/lib/place-map';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { useScrollEdges } from '@/lib/use-scroll-edges';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View, type AccessibilityActionEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionSheet } from '@/components/action-sheet';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { bottomActionClearance, bottomTabClearance, patioGridColumns } from '@/lib/layout-metrics';
import { AlphabetIndex } from '@/components/alphabet-index';
import { EMPTY_FOODIE_FILTERS, FoodieFilterBar, matchesFoodieFilters } from '@/components/foodie-filter-bar';
import { SelectionActions } from '@/components/selection-actions';
import { SelectionHeader } from '@/components/selection-header';
import { SavedListsGroup, useSavedLists } from '@/components/saved-lists-group';
import { savedListFilters } from '@/lib/saved-lists';
import { SaveToListSheet } from '@/components/save-to-list-sheet';
import { SearchField } from '@/components/search-field';
import { closeOpenSwipeRow, closeSwipeRowOnTouch, SwipeRow } from '@/components/swipe-row';
import { BoxButton, CheckTile, Contour, Group, GroupLabel, Row, RowSlots } from '@/components/group';
import { PatioIdentityIcon } from '@/components/patio-identity-icon';
import { PlaceName } from '@/components/place-list';
import { FollowingActivityRow } from '@/components/following-rows';
import { PatioGiros } from '@/components/business-category-icon';
import { getFollowingActivity, type FollowingActivity } from '@/lib/profile-privacy';
import { getPatioCardInfo, patioCardAccessibilityLabel } from '@/lib/patio-card-info';
import { PatioCardInfo, PatioMetaLine } from '@/components/patio-card-info';
import { useFavoritePatiosController } from '@/lib/controllers/useFavoritePatiosController';
import { useFoodieFilters } from '@/lib/foodie-filters-context';
import { friendsSpoken, refreshFriendsByPlace, useFriendsByPlace } from '@/lib/friends-by-place';
import { formatDistance } from '@/lib/geo';
import { tileSize } from '@/lib/menu-tile';
import type { Patio } from '@/lib/patios';
import { groupByToday } from '@/lib/place-groups';
import { sharePatio } from '@/lib/share-patio';
import { Layout, Radius, type Theme, useTheme } from '@/lib/theme';
import { recordRecentPatio } from '@/lib/recent-patios';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { noWidow } from '@/lib/typography';
import { createCollection, getCollections, shareableCollection, setPatiosInCollection, type PatioCollection } from '@/lib/collections';
import { removeFavoritePatios } from '@/lib/favorites';
import { ALPHABET_RAIL, alphabeticalSections, INDEX_LETTERS, letterAtScroll, sectionForLetter, showsAlphabetIndex } from '@/lib/library-index';
import { resolveLibraryMoveSelection } from '@/lib/library-selection';
import { useKnownLocation } from '@/lib/use-known-location';
import { useNow } from '@/lib/use-now';
import { track } from '@/lib/analytics';

const FAVORITES_VIEW_KEY = '@patio_favorites_view';
const FAVORITES_SORT_KEY = '@patio_favorites_sort';

// Patios comparte forma con Menús (28 nov 2026): grupos en cajas con su etiqueta
// chica y el recuadro de 44. Deslizar una fila y mantenerla presionada hacen lo
// mismo en las dos. Orden de lectura de cada lugar: nombre y precio; colonia y
// distancia; calificación y cierre.
type LibrarySort = PatioSortMode | 'open';
const SORTS = ['open', 'recent', 'distance', 'price', 'rating', 'az'] as const;
const SORT_LABELS: Record<LibrarySort, string> = {
  open: 'Con menú primero', recent: 'Más reciente', distance: 'Más cerca', price: 'Precio: menor a mayor', rating: 'Tu calificación', az: 'Alfabético A–Z',
};
const SORT_ICONS: Record<LibrarySort, keyof typeof Ionicons.glyphMap> = {
  open: 'storefront-outline', recent: 'time-outline', distance: 'navigate-outline', price: 'cash-outline', rating: 'star-outline', az: 'text-outline',
};
const SORT_HINTS: Partial<Record<LibrarySort, string>> = {
  open: 'Primero los abiertos ahora, después los cerrados y los que no publican horario.',
  price: 'Menor precio publicado primero. Sin precio al final.',
  distance: 'Distancia en línea recta desde tu ubicación. Sin coordenadas al final.',
};
const isSort = (value: string | null): value is LibrarySort => SORTS.includes(value as LibrarySort);

function makeStyles(t: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: t.bg },
    viewport: { flex: 1 },

    filterWrap: { paddingTop: 8, paddingBottom: 4, gap: 4 },
    searchWrap: { marginHorizontal: 16 },
    selectionHeader: { paddingHorizontal: 16 },

    side: { marginHorizontal: Layout.screen },
    // En A–Z con letras la caja va por pedazos (uno por letra) para saltar a cada uno.
    cardSection: { marginLeft: Layout.screen, backgroundColor: t.surface, borderCurve: 'continuous', overflow: 'hidden' },
    cardTop: { borderTopLeftRadius: Radius.card, borderTopRightRadius: Radius.card },
    cardBottom: { borderBottomLeftRadius: Radius.card, borderBottomRightRadius: Radius.card },

    grid: { paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    gridTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    gridMeta: { marginTop: 2 },
    body: { flex: 1, minWidth: 0, justifyContent: 'flex-start' },

    // Sin resultados de filtro: misma tarjeta que una fila, para no
    // introducir un cuarto tratamiento visual solo para este estado.
    filterEmptyCard: { marginHorizontal: 16, marginTop: 8, alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16 },
    filterEmptyText: { marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.textSecondary, textAlign: 'center' },
    resetButton: { minHeight: 44, paddingHorizontal: 16, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
    resetText: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },

    retry: { marginHorizontal: Layout.screen },
  });
}

export default function FavoritosScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [selectionBarHeight, setSelectionBarHeight] = useState(60);
  const edges = useScrollEdges();
  const scrollRef = useRef<ScrollView>(null);
  const { onScroll: onTabBarScroll } = useTabBarScroll();
  const sectionOffsets = useRef<Record<string, number>>({});
  const [activeLetter, setActiveLetter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const { patios, metaById, removeLocally, loading, loadError, reload, refresh } = useFavoritePatiosController();
  const pull = usePullRefresh(refresh);
  const [here, setHere] = useKnownLocation();
  const now = useNow();

  // Filtros: pensados para cuando los guardados crecen (~70 items). 'hoy'
  // filtra por menú publicado; el resto son las categorías reales de lo
  // guardado — se construyen solas, sin taxonomía inventada.
  const { filters, setFilters } = useFoodieFilters();
  const [collections, setCollections] = useState<PatioCollection[]>([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    getCollections().then((items) => { if (active) setCollections(items); }).catch(() => {});
    return () => { active = false; };
  }, []));

  // Selección rápida (patrón Fotos/Archivos de iOS): "Seleccionar" activa
  // círculos de selección por fila y cambia la barra inferior por acciones
  // en lote — nada de esto compite con el tap normal de abrir un lugar.
  // Lo reciente de las personas que sigues, arriba de los lugares que sigues.
  const [followingActivity, setFollowingActivity] = useState<FollowingActivity[]>([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    void refreshFriendsByPlace();
    getFollowingActivity().then((events) => { if (active) setFollowingActivity(events); }).catch(() => {});
    return () => { active = false; };
  }, []));
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  // El menú de una fila (mantener presionado, o «Más» al deslizar), anclado a ella.
  const [actionsFor, setActionsFor] = useState<Patio | null>(null);
  const rowRefs = useRef<Map<string, View | null>>(new Map());
  const rowAnchor = useRef<View | null>(null);
  const [listTargets, setListTargets] = useState<string[]>([]);
  const [saveSheetVisible, setSaveSheetVisible] = useState(false);
  const [organizerOverlayVisible, setOrganizerOverlayVisible] = useState(false);
  const [saveMode, setSaveMode] = useState<'add' | 'move'>('add');
  const selectedActionPending = useRef(false);
  const shareDraft = useRef<PatioCollection | null>(null);

  const exitSelecting = () => {
    setSelecting(false);
    setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // Dejar de seguir siempre se confirma (no tiene «Deshacer»), desde la fila o
  // en lote. También se quita en el servidor: sin eso, sus avisos seguían llegando.
  const confirmUnfollow = (ids: string[], name?: string) => {
    Alert.alert(
      noWidow('Dejar de seguir'),
      noWidow(name ? `Dejarás de seguir ${name}.` : `Dejarás de seguir ${ids.length === 1 ? '1 lugar' : `${ids.length} lugares`}.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Dejar de seguir',
          style: 'destructive',
          onPress: async () => {
            if (selectedActionPending.current) return;
            selectedActionPending.current = true;
            try {
              await removeFavoritePatios(ids);
              removeLocally(ids);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              exitSelecting();
            } catch {
              Alert.alert(noWidow('No pudimos quitar los lugares'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
            } finally {
              selectedActionPending.current = false;
            }
          },
        },
      ],
    );
  };

  const shareSelected = async () => {
    const ids = Array.from(selectedIds);
    const names = patios.filter((patio) => selectedIds.has(patio.id)).map((patio) => patio.name);
    if (!names.length || selectedActionPending.current) return;
    selectedActionPending.current = true;
    Haptics.selectionAsync().catch(() => {});
    // A diferencia del share de texto plano: convierte la selección en una
    // lista real (unlisted) para que el link abra Patio con los lugares de
    // verdad — no solo nombres sueltos que la otra persona no puede tocar.
    try {
      let draft = shareDraft.current;
      if (!draft || draft.patioIds.length !== ids.length || !ids.every((id) => draft!.patioIds.includes(id))) {
        draft = await createCollection('Selección');
        // Retain a failed publication as a private list and reuse it on retry.
        shareDraft.current = draft;
        setCollections((previous) => [draft!, ...previous]);
      }
      const created = await setPatiosInCollection(draft.id, ids, true);
      if (!created) throw new Error('La lista ya no está disponible.');
      shareDraft.current = created;
      setCollections((previous) => previous.map((entry) => entry.id === created.id ? created : entry));
      const { collection: published, link } = await shareableCollection(created);
      shareDraft.current = published;
      setCollections((previous) => previous.map((entry) => entry.id === published.id ? published : entry));
      await Share.share({ message: `Mis lugares en Patio\n${names.map((name) => `• ${name}`).join('\n')}\n\n${link}` });
      track('list_shared', { from: 'patios', places: ids.length });
    } catch (error) {
      Alert.alert(noWidow('No pudimos compartir los lugares'), noWidow(
        error instanceof Error && error.message === 'Inicia sesión para compartir esta lista.'
          ? error.message : 'Revisa tu conexión e inténtalo otra vez.',
      ));
    } finally {
      selectedActionPending.current = false;
    }
  };
  const categories = useMemo(
    () => [...new Set(patios.flatMap((patio) => patio.categories).filter(Boolean))].sort(),
    [patios]
  );
  const normalizedQuery = searchQuery.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const searched = useMemo(() => normalizedQuery ? patios.filter((patio) => [
    patio.name, placeAreas(patio), ...patio.categories, ...(patio.menu ?? []).flatMap((section) => [section.section, ...section.items.map((item) => item.name)]),
  ].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').includes(normalizedQuery)) : patios, [normalizedQuery, patios]);
  // Una guardada filtra aquí también: los que sigues de esa lista (25 dic 2026).
  const savedLists = useSavedLists();
  const filterLists = useMemo(() => [...collections, ...savedListFilters(savedLists ?? [])], [collections, savedLists]);
  const filtered = useMemo(() => searched.filter((patio) => matchesFoodieFilters(filters, {
    patioId: patio.id,
    weeklyHours: patio.weeklyHours ?? null,
    categories: patio.categories,
    payments: patio.payments,
    collections: filterLists,
    hasVegetarian: hasVegetarian(patio),
  })), [filterLists, searched, filters]);

  // `patios` ya viene más-reciente-primero desde el storage (lib/favorites.ts).
  // Por defecto, los abiertos primero (28 nov; Jev 85 % con hambre), de la A a la
  // Z dentro de cada grupo. A–Z con la barra de letras sigue en «···» → Orden.
  const [sortMode, setSortMode] = useState<LibrarySort>('open');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const changedPreference = useRef({ view: false, sort: false });
  const preferenceWrites = useRef(Promise.resolve());
  const persistPreference = (key: string, value: string) => {
    preferenceWrites.current = preferenceWrites.current.then(() => AsyncStorage.setItem(key, value)).catch(() => {});
  };
  useEffect(() => {
    let mounted = true;
    Promise.all([AsyncStorage.getItem(FAVORITES_VIEW_KEY), AsyncStorage.getItem(FAVORITES_SORT_KEY)]).then(async ([savedView, savedSort]) => {
      if (!mounted) return;
      if (!changedPreference.current.view && (savedView === 'list' || savedView === 'grid')) setViewMode(savedView);
      if (savedSort === 'distance') {
        const permission = await Location.getForegroundPermissionsAsync();
        if (mounted && !changedPreference.current.sort && permission.granted) setSortMode('distance');
      } else if (!changedPreference.current.sort && isSort(savedSort)) setSortMode(savedSort);
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);
  const changeViewMode = (mode: 'list' | 'grid') => {
    changedPreference.current.view = true;
    setViewMode(mode);
    persistPreference(FAVORITES_VIEW_KEY, mode);
  };
  const changeSortMode = (mode: typeof sortMode) => {
    changedPreference.current.sort = true;
    sectionOffsets.current = {};
    setActiveLetter('');
    setSortMode(mode);
    persistPreference(FAVORITES_SORT_KEY, mode);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const sections = useMemo(() => sortMode === 'az' ? alphabeticalSections(filtered) : [], [filtered, sortMode]);
  // Cada grupo es una caja con su etiqueta: los de «Con menú primero», o uno
  // solo con el orden elegido y la cuenta.
  const groups = useMemo((): { key: string; label: string; count: string; items: Patio[] }[] => {
    if (!filtered.length) return [];
    if (sortMode === 'open') return groupByToday(filtered, now).map((group) => ({ ...group, count: String(group.items.length) }));
    // «Tu calificación»: primero lo que calificaste, de más a menos; lo demás, por sus
    // estrellas públicas, las que se ven en la fila. Sin calificaciones tuyas el orden no
    // cambiaba y parecía que no ordenaba (Parco, 3 dic 2026).
    const items = sortMode === 'rating' ? [...filtered].sort((a, b) => (metaById[b.id]?.rating ?? -1) - (metaById[a.id]?.rating ?? -1)
      || (getPatioCardInfo(b).publicRatingValue ?? 0) - (getPatioCardInfo(a).publicRatingValue ?? 0))
      : sortMode === 'price' ? sortPatiosByMetric(filtered, patioTypicalPrice)
        : sortMode === 'distance' ? sortPatiosByMetric(filtered, (patio) => placeWhere(patio, here).km)
          : sortMode === 'az' ? sections.flatMap((section) => section.items)
            : filtered;
    const count = filtered.length === patios.length ? String(patios.length) : `${filtered.length} de ${patios.length}`;
    return [{ key: 'all', label: SORT_LABELS[sortMode], count, items }];
  }, [filtered, here, metaById, now, patios.length, sections, sortMode]);
  const letters = sections.map((section) => section.letter);
  const showAlphabet = !selecting && viewMode === 'list' && sortMode === 'az' && !normalizedQuery && showsAlphabetIndex(filtered.length);
  const moveSelection = resolveLibraryMoveSelection({
    collections, activeCollectionIds: filters.collectionIds, selectedPatioIds: [...selectedIds],
  });
  const gridWidth = patioGridColumns(width, fontScale) === 1 ? width - 32 : (width - 44) / 2;
  const jumpToLetter = (letter: string) => {
    const offset = sectionOffsets.current[letter];
    if (offset === undefined) return;
    setActiveLetter(letter);
    scrollRef.current?.scrollTo({ y: offset, animated: false });
  };

  const beginSelecting = (id?: string) => {
    Haptics.selectionAsync().catch(() => {});
    closeOpenSwipeRow();
    setSelecting(true);
    if (id) setSelectedIds(new Set([id]));
  };
  const openRowMenu = (patio: Patio) => {
    rowAnchor.current = rowRefs.current.get(patio.id) ?? null;
    setActionsFor(patio);
  };
  const size = tileSize(fontScale);

  const friendsByPlace = useFriendsByPlace();
  const renderPatio = (patio: Patio) => {
    const isSelected = selectedIds.has(patio.id);
    const { area, km } = placeWhere(patio, here);
    const distance = km === null ? null : formatDistance(km);
    const rating = metaById[patio.id]?.rating;
    const grid = viewMode === 'grid';
    const lead = selecting
      ? <CheckTile checked={isSelected} />
      : <PatioIdentityIcon patio={patio} />;
    const touch = {
      onPress: () => {
        if (selecting) { toggleSelect(patio.id); return; }
        if (normalizedQuery) void recordRecentPatio(patio, 'searched').catch(() => {});
        router.push(`/patio/${patio.id}`);
      },
      // Mantener presionado abre el menú de la fila, como iOS y como en Menús.
      onLongPress: () => {
        if (selecting) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        openRowMenu(patio);
      },
      accessibilityRole: selecting ? 'checkbox' as const : 'button' as const,
      accessibilityState: selecting ? { checked: isSelected } : undefined,
      accessibilityLabel: selecting ? `${isSelected ? 'Quitar de la selección' : 'Seleccionar'} ${patio.name}` : patioCardAccessibilityLabel(patio, { area, distanceLabel: distance, personalRating: rating, includePersonalRating: true, friendsLabel: grid ? '' : friendsSpoken(friendsByPlace[patio.id]), includeToday: !grid }),
      // Con VoiceOver, lo mismo que deslizar y que mantener presionado.
      accessibilityActions: selecting ? undefined : [{ name: 'more', label: 'Más acciones' }, { name: 'unfollow', label: 'Dejar de seguir' }],
      onAccessibilityAction: (event: AccessibilityActionEvent) => {
        if (event.nativeEvent.actionName === 'more') openRowMenu(patio);
        if (event.nativeEvent.actionName === 'unfollow') confirmUnfollow([patio.id], patio.name);
      },
    };
    if (grid) {
      return (
        <BoxButton key={patio.id} boxRef={(el: View | null) => { rowRefs.current.set(patio.id, el); }} lit={selecting && isSelected} style={{ width: gridWidth }} {...touch}>
          {/* Sintetizada (Parco, 3 dic 2026): el recuadro, el nombre y una línea gris con
              colonia, estrellas y precio; sin precio grande ni horario. */}
          <View style={[s.gridTop, { minHeight: size }]}>{lead}</View>
          <View style={s.body}>
            <PlaceName name={patio.name} verified={getPatioCardInfo(patio).verified} />
            <PatioMetaLine patio={patio} area={area} personalRating={rating} showPersonalRating style={s.gridMeta} />
          </View>
        </BoxButton>
      );
    }
    return (
      <SwipeRow
        key={patio.id}
        enabled={!selecting}
        background={[theme.surface]}
        rowRef={(el) => { rowRefs.current.set(patio.id, el); }}
        actions={[
          { label: 'Más', color: theme.textMute, accessibilityLabel: `Más acciones de ${patio.name}`, onPress: () => openRowMenu(patio) },
          { label: 'Dejar\nde seguir', color: theme.danger, accessibilityLabel: `Dejar de seguir ${patio.name}`, onPress: () => confirmUnfollow([patio.id], patio.name) },
        ]}>
        <Row top lit={selecting && isSelected} lead={lead} {...touch}>
          <PatioCardInfo patio={patio} area={area} distanceLabel={distance} personalRating={rating} showPersonalRating />
        </Row>
      </SwipeRow>
    );
  };
  const renderLabel = ({ key, label, count }: (typeof groups)[number], first: boolean) => (
    <GroupLabel key={`${key}:label`} style={[s.side, showAlphabet && { marginRight: ALPHABET_RAIL }]} first={first} right={count} accessibilityLabel={`${label}, ${count} ${count === '1' ? 'lugar' : 'lugares'}`}>{label}</GroupLabel>
  );
  // La barra de letras necesita cada letra como hijo directo de la lista (mide dónde empieza).
  const renderGroup = (group: (typeof groups)[number], index: number) => [
    renderLabel(group, index === 0),
    ...(viewMode === 'grid'
      ? [<View key={group.key} style={s.grid}>{group.items.map(renderPatio)}</View>]
      : showAlphabet
        ? sections.map((section, at) => (
          <View
            key={section.letter}
            style={[s.cardSection, { marginRight: ALPHABET_RAIL }, at === 0 && s.cardTop, at === sections.length - 1 && s.cardBottom]}
            onLayout={(event) => { sectionOffsets.current[section.letter] = event.nativeEvent.layout.y; }}>
            <RowSlots>{section.items.map(renderPatio)}</RowSlots>
            <Contour first={at === 0} last={at === sections.length - 1} />
          </View>
        ))
        : [<Group key={group.key} style={s.side}>{group.items.map(renderPatio)}</Group>]),
  ];

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
        {patios.length > 0 && (
          <>
              <View style={s.filterWrap}>
                <SearchField
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Buscar en Patios"
                  accessibilityLabel="Buscar en Patios"
                  style={s.searchWrap}
                />
                <FoodieFilterBar
                  filters={filters}
                  onChange={setFilters}
                  floating={false}
                  onOverlayVisibilityChange={setOrganizerOverlayVisible}
                  collections={collections}
                  categories={categories}
                  onCollectionCreated={(c) => setCollections((prev) => [c, ...prev])}
                  onCollectionUpdated={(c) => setCollections((prev) => prev.map((item) => item.id === c.id ? c : item))}
                  onCollectionRemoved={(id) => setCollections((prev) => prev.filter((item) => item.id !== id))}
                  viewMode={viewMode}
                  onViewModeChange={changeViewMode}
                  libraryActions={[{ label: selecting ? 'Terminar selección' : 'Seleccionar lugares', icon: 'checkmark-circle-outline', afterDismiss: true, onPress: () => { if (selecting) { Haptics.selectionAsync().catch(() => {}); exitSelecting(); } else beginSelecting(); } }]}
                  organizationOptions={SORTS.map((mode, index) => ({
                    label: SORT_LABELS[mode],
                    sectionLabel: index === 0 ? 'Orden' : undefined,
                    icon: SORT_ICONS[mode],
                    selected: mode === sortMode,
                    accessibilityHint: SORT_HINTS[mode] ?? 'Ordenar Patios',
                    afterDismiss: mode === 'distance',
                    onPress: () => {
                      Haptics.selectionAsync().catch(() => {});
                      if (mode !== 'distance' || here) { changeSortMode(mode); return; }
                      void (async () => {
                        try {
                          const permission = await Location.requestForegroundPermissionsAsync();
                          if (!permission.granted) { Alert.alert(noWidow('Ubicación desactivada'), noWidow('Activa la ubicación de Patio en Ajustes para ordenar por cercanía.')); return; }
                          const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                          setHere({ latitude: position.coords.latitude, longitude: position.coords.longitude });
                          changeSortMode('distance');
                        } catch { Alert.alert(noWidow('No pudimos obtener tu ubicación'), noWidow('Inténtalo otra vez para ordenar por cercanía.')); }
                      })();
                    },
                  }))}
                />
              </View>
          </>
        )}
      {patios.length > 0 && selecting && (
        <SelectionHeader
          style={s.selectionHeader}
          label={selectedIds.size ? `${selectedIds.size} ${selectedIds.size === 1 ? 'lugar seleccionado' : 'lugares seleccionados'}` : 'Seleccionar lugares'}
          allSelected={filtered.length > 0 && filtered.every((item) => selectedIds.has(item.id))}
          canSelectAll={filtered.length > 0}
          onToggleAll={() => setSelectedIds((current) => { const next = new Set(current); const all = filtered.every((item) => current.has(item.id)); filtered.forEach((item) => all ? next.delete(item.id) : next.add(item.id)); return next; })}
          onCancel={exitSelecting}
        />
      )}
      <View style={s.viewport}>
      <FadeScrollView refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} onLayout={edges.onLayout} onContentSizeChange={edges.onContentSizeChange} ref={scrollRef} contentContainerStyle={{ flexGrow: 1, paddingBottom: selecting ? bottomActionClearance(insets.bottom, selectionBarHeight) : bottomTabClearance(insets.bottom) }} showsVerticalScrollIndicator indicatorStyle={theme.isDark ? 'white' : 'black'}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScrollBeginDrag={() => closeOpenSwipeRow()}
        onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)}
        scrollEventThrottle={16}
        onScroll={(event) => {
          edges.onScroll(event);
          onTabBarScroll?.(event);
          if (!showAlphabet) return;
          const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
          const y = contentOffset.y;
          const letter = letterAtScroll(sectionOffsets.current, letters, y, y + layoutMeasurement.height >= contentSize.height - 4);
          if (letter) setActiveLetter(letter);
        }}>
        {!selecting && !normalizedQuery && <>
          <FollowingActivityRow events={followingActivity} onOpen={(event) => {
            if (event.kind === 'list' && event.listId) router.push(`/coleccion-publica/${event.listId}`);
            else if (event.placeId) router.push(`/patio/${event.placeId}`);
          }} />
        </>}
        {loadError && patios.length > 0 && <RetryLine style={s.retry} text="No pudimos actualizar" onRetry={reload} />}
        {loading && patios.length === 0 ? <Loading label="Cargando lugares que sigues" shape={<ListShape rows={6} />} style={s.side} /> : loadError && patios.length === 0 ? <LoadError title="No pudimos cargar los lugares que sigues" onRetry={reload} /> : patios.length === 0 ? (
          <>
            <EmptyState icon={<PatioGiros name="patio-mipatio" size={32} color={theme.textMute} />} title="Sigue lugares y aquí ves qué hay hoy." action="Buscar algo rico" onAction={() => router.replace('/explorar')} />
            {/* Guardar la lista de alguien no sigue sus lugares: sin ninguno, aquí se encuentran. */}
            <SavedListsGroup onOpen={(list) => router.push({ pathname: '/coleccion-publica/[id]', params: { id: list.ref } })} />
          </>
        ) : filtered.length === 0 ? (
          <Group style={s.filterEmptyCard}>
            <Ionicons name={normalizedQuery ? 'search-outline' : 'options-outline'} size={22} color={theme.textSecondary} />
            <Text style={s.filterEmptyText} allowFontScaling={true}>{noWidow(normalizedQuery ? 'No encontramos lugares con esa búsqueda.' : 'Ningún lugar coincide con tu selección.')}</Text>
            <TouchableOpacity activeOpacity={0.7} style={s.resetButton} onPress={() => normalizedQuery ? setSearchQuery('') : setFilters(EMPTY_FOODIE_FILTERS)} accessibilityRole="button" accessibilityLabel={normalizedQuery ? 'Borrar búsqueda' : 'Ver todos'}>
              <Text style={s.resetText}>{noWidow(normalizedQuery ? 'Borrar búsqueda' : 'Ver todos')}</Text>
            </TouchableOpacity>
          </Group>
        ) : groups.flatMap(renderGroup)}
      </FadeScrollView>
      {showAlphabet && <View pointerEvents="box-none" style={[StyleSheet.absoluteFillObject, { bottom: insets.bottom + 90 }]}><AlphabetIndex letters={INDEX_LETTERS as string[]} activeLetter={activeLetter || letters[0]} onSelect={(letter) => { const target = sectionForLetter(letter, letters); if (target) jumpToLetter(target); }} /></View>}
      </View>
      {selecting ? !saveSheetVisible && !organizerOverlayVisible && <View onLayout={(event) => setSelectionBarHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 8 }}>
        <BottomContentFade height={Math.max(52, selectionBarHeight) + insets.bottom + 8 + 16} bottom={-(insets.bottom + 8)} inset={16} />
        <SelectionActions actions={[
          { label: 'Añadir', icon: 'folder-outline', disabled: !selectedIds.size, onPress: () => { setListTargets([...selectedIds]); setSaveMode('add'); setSaveSheetVisible(true); } },
          { label: 'Mover', icon: 'folder-open-outline', disabled: !moveSelection.canMove, onPress: () => {
            setListTargets([...selectedIds]);
            setSaveMode('move');
            setSaveSheetVisible(true);
          } },
          { label: 'Compartir', icon: 'arrow-redo-outline', disabled: !selectedIds.size, onPress: shareSelected },
          { label: 'Dejar de seguir', icon: 'person-remove-outline', disabled: !selectedIds.size, onPress: () => confirmUnfollow([...selectedIds]) },
        ]} />
      </View> : <BottomTabBar variant="foodie" lit={theme.isDark} />}
      </BackLight>
      <ActionSheet
        visible={!!actionsFor}
        anchorRef={rowAnchor}
        title={actionsFor?.name}
        onDismiss={() => setActionsFor(null)}
        options={actionsFor ? [
          { label: 'Agregar a una lista', icon: 'bookmark-outline', afterDismiss: true, onPress: () => { setListTargets([actionsFor.id]); setSaveMode('add'); setSaveSheetVisible(true); } },
          { label: 'Compartir', icon: 'arrow-redo-outline', afterDismiss: true, onPress: () => { void sharePatio(actionsFor); } },
          { label: 'Seleccionar varios', icon: 'checkmark-circle-outline', afterDismiss: true, onPress: () => beginSelecting(actionsFor.id) },
          { label: 'Dejar de seguir', icon: 'person-remove-outline', destructive: true, afterDismiss: true, onPress: () => confirmUnfollow([actionsFor.id], actionsFor.name) },
        ] : []}
      />
      <SaveToListSheet
        visible={saveSheetVisible}
        patioIds={listTargets}
        patioName={patios.find((patio) => patio.id === listTargets[0])?.name ?? ''}
        mode={saveMode}
        sourceCollectionIds={moveSelection.sourceCollectionIds}
        onChanged={() => { getCollections().then(setCollections).catch(() => {}); }}
        onDismiss={() => setSaveSheetVisible(false)}
        onMoved={exitSelecting}
      />
    </View>
  );
}
