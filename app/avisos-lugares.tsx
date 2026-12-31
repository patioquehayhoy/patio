import { Stack, useFocusEffect } from 'expo-router';
import { goBack } from '@/lib/navigation';
import { useOpenMap } from '@/lib/open-map';
import { createRef, useCallback, useMemo, useRef, useState, type RefObject } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { ActionSheet } from '@/components/action-sheet';
import { AlphabetIndex } from '@/components/alphabet-index';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { PatioIdentityIcon } from '@/components/patio-identity-icon';
import { LoadError, RetryLine } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { getPatioNotificationModes, PATIO_NOTIFY_HINTS, PATIO_NOTIFY_ICONS, PATIO_NOTIFY_LABELS, type PatioNotifyMode } from '@/lib/community-notifications';
import { getFavoritePatioIds } from '@/lib/favorites';
import { ALPHABET_RAIL, alphabeticalSections, INDEX_LETTERS, letterAtScroll, sectionForLetter, showsAlphabetIndex } from '@/lib/library-index';
import { fetchFonditaById, type Patio } from '@/lib/patios';
import { flushPlaceOutbox, pendingPlaceOutbox, queueBell } from '@/lib/place-outbox';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Notificaciones lugar por lugar, con la campana de YouTube tal cual
// (2026-11-21): «Todas», «Personalizadas» (por defecto) o «Ninguna». Tocar el
// lugar abre las tres ahí mismo, cada una con lo que hace. Sin párrafo arriba
// que las repita (Parco, 18 dic 2026: «demasiado texto»), como YouTube.
// Cada lugar con su recuadro, como en Patios (logo, foto o el dibujo de su tipo), y
// su campana en la esquina, como superíndice; con muchos, las letras a la derecha,
// como Patios (Parco, 18 dic 2026). Sin flecha en la fila: Apple pide no poner
// flechas junto a las letras (HIG, «Lists and tables») y el lugar se abre ahí mismo.
// Debajo del nombre, la opción en palabras: se probó solo con la campana y Parco la
// quiso «con info» (18 dic 2026).
const MODES: PatioNotifyMode[] = ['every', 'digest', 'off'];
const MODE_ICON = PATIO_NOTIFY_ICONS;
const isServerId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

export default function AvisosLugaresScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const openMap = useOpenMap();
  const [places, setPlaces] = useState<Patio[] | null>(null);
  const [modes, setModes] = useState<Map<string, PatioNotifyMode>>(new Map());
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, RefObject<View | null>>());
  const refFor = (id: string) => {
    let ref = rowRefs.current.get(id);
    if (!ref) { ref = createRef<View>(); rowRefs.current.set(id, ref); }
    return ref;
  };
  const modeOf = (id: string): PatioNotifyMode => modes.get(id) ?? 'digest';
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Dónde empieza cada letra: la caja en la lista y su primera fila en la caja.
  const scrollRef = useRef<ScrollView>(null);
  const groupTop = useRef(0);
  const letterTops = useRef<Record<string, number>>({});
  const [activeLetter, setActiveLetter] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    setFailed(false);
    void flushPlaceOutbox();
    (async () => {
      const followed = await getFavoritePatioIds();
      // Los mismos lugares de Patios, con su logo o su foto. En la app de desarrollo también
      // salen los de ejemplo (Parco, 18 dic 2026: «mete ahí lugares sintéticos»); su campana
      // se queda en el teléfono (lib/community-notifications.ts).
      const examples = __DEV__ ? followed.filter((id) => !isServerId(id)) : [];
      const [found, current] = await Promise.all([
        Promise.all([
          ...followed.filter(isServerId).map((id) => fetchFonditaById(id, { throwOnError: true })),
          ...examples.map((id) => fetchFonditaById(id).catch(() => null)),
        ]),
        getPatioNotificationModes(),
      ]);
      if (!active) return;
      setPlaces(found.filter((patio): patio is Patio => !!patio?.name.trim()));
      // Lo que aún no sale manda sobre lo del servidor.
      const waiting = await pendingPlaceOutbox('bell');
      if (active) setModes(new Map([...current, ...Object.entries(waiting)]));
    })().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  // `attempt`: «Reintentar».
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]));
  const retry = () => setAttempt((value) => value + 1);

  const sections = useMemo(() => alphabeticalSections(places ?? []), [places]);
  const letters = sections.map((section) => section.letter);
  const showAlphabet = showsAlphabetIndex(places?.length ?? 0);
  const letterStarts = () => Object.fromEntries(letters.map((letter) => [letter, groupTop.current + (letterTops.current[letter] ?? Infinity)]));
  const jumpToLetter = (letter: string) => {
    const top = letterTops.current[letter];
    if (top === undefined) return;
    setActiveLetter(letter);
    scrollRef.current?.scrollTo({ y: groupTop.current + top - insets.top - Layout.nav, animated: false });
  };

  const choose = async (id: string, mode: PatioNotifyMode) => {
    const before = modeOf(id);
    if (before === mode) return;
    setModes((current) => new Map(current).set(id, mode));
    try {
      if (!(await queueBell(id, mode))) throw new Error('sin cuenta');
    } catch {
      setModes((current) => new Map(current).set(id, before));
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Entra a tu cuenta y revisa tu conexión.'));
    }
  };
  const menuPlace = places?.find((place) => place.id === menuFor) ?? null;

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <View style={s.list}>
        <FadeScrollView top={insets.top} under={Layout.nav}
          ref={scrollRef}
          scrollEventThrottle={16}
          onScroll={(event) => {
            if (!showAlphabet) return;
            const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
            const letter = letterAtScroll(letterStarts(), letters, contentOffset.y + insets.top + Layout.nav, contentOffset.y + layoutMeasurement.height >= contentSize.height - 4);
            if (letter) setActiveLetter(letter);
          }}
          contentContainerStyle={[s.content, showAlphabet && { paddingRight: ALPHABET_RAIL }, { paddingBottom: insets.bottom + Layout.end }]}>
          {failed && places !== null && <RetryLine text="No pudimos actualizar" onRetry={retry} />}
          {places === null && !failed ? (
            <Loading label="Cargando lugares" shape={<ListShape rows={6} first={false} />} />
          ) : places === null ? (
            <LoadError title="No pudimos cargar tus lugares" onRetry={retry} />
          ) : !places.length ? (
            <EmptyState icon="notifications-outline" title="Aquí salen los lugares que sigues." action="Buscar algo rico" onAction={() => openMap({})} />
          ) : (
            <>
              <GroupLabel>Lugares que sigues</GroupLabel>
              <Group onLayout={(event) => { groupTop.current = event.nativeEvent.layout.y; }}>
                {sections.flatMap((section) => section.items.map((place, at) => {
                  const mode = modeOf(place.id);
                  return (
                    <Row
                      key={place.id}
                      rowRef={refFor(place.id)}
                      lead={<PatioIdentityIcon patio={place} status={false} mark={{ icon: MODE_ICON[mode], muted: mode === 'off' }} />}
                      title={place.name.trim()}
                      sub={PATIO_NOTIFY_LABELS[mode]}
                      strong
                      top
                      onPress={() => setMenuFor(place.id)}
                      onLayout={at === 0 ? (event) => { letterTops.current[section.letter] = event.nativeEvent.layout.y; } : undefined}
                    />
                  );
                }))}
              </Group>
            </>
          )}
        </FadeScrollView>
        {showAlphabet && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFillObject, { top: Layout.nav, bottom: insets.bottom }]}>
            <AlphabetIndex letters={INDEX_LETTERS as string[]} activeLetter={activeLetter || letters[0]} onSelect={(letter) => { const target = sectionForLetter(letter, letters); if (target) jumpToLetter(target); }} />
          </View>
        )}
      </View>
      <NavBar floating title="Elegir lugares" onBack={() => goBack('/avisos')} />
      </BackLight>
      <ActionSheet
        visible={!!menuPlace}
        anchorRef={menuPlace ? refFor(menuPlace.id) : { current: null }}
        title={menuPlace ? `Notificaciones de ${menuPlace.name.trim()}` : undefined}
        onDismiss={() => setMenuFor(null)}
        options={menuPlace ? MODES.map((mode) => ({
          label: PATIO_NOTIFY_LABELS[mode],
          icon: MODE_ICON[mode],
          accessibilityHint: PATIO_NOTIFY_HINTS[mode],
          description: PATIO_NOTIFY_HINTS[mode],
          selected: modeOf(menuPlace.id) === mode,
          onPress: () => { void choose(menuPlace.id, mode); },
        })) : []}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  list: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: Layout.screen },
});
