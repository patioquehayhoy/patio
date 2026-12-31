import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Keyboard, Platform, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { ActionSheet } from '@/components/action-sheet';
import { EmptyState } from '@/components/empty-state';
import { GlassIcon } from '@/components/glass-icon';
import { Group } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { confirmMakePrivate } from '@/components/make-list-private';
import { NavBar } from '@/components/nav-bar';
import { ListShape } from '@/components/placeholder';
import { PlaceNote, PlaceRow, usePlaceActions } from '@/components/place-list';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { closeOpenSwipeRow, closeSwipeRowOnTouch } from '@/components/swipe-row';
import { TextButton } from '@/components/text-button';
import { FadeScrollView } from '@/components/top-content-fade';
import { rememberAfterSignIn, takeAfterSignIn, type AfterSignIn } from '@/lib/after-sign-in';
import { track } from '@/lib/analytics';
import {
  collectionTitle, deleteCollection, finishCollectionPage, getCollection, LIST_NOTE_MAX, LIST_TITLE_MAX, makeCollectionPrivate,
  PLACE_NOTE_MAX, setCollectionOnProfile, setPatiosInCollection, setPlaceNote, shareableCollection, SIGN_IN_FOR_PROFILE,
  SIGN_IN_TO_SHARE, subscribeCollections, syncSharedCollections, writeCollectionText, type PatioCollection,
} from '@/lib/collections';
import { useOpenMap } from '@/lib/open-map';
import { fetchPublicFonditas, knownPublicPlaces, type Patio } from '@/lib/patios';
import { openSharedList, savesLine } from '@/lib/saved-lists';
import { supabase } from '@/lib/supabase';
import { IconSize, Layout, Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Tu lista es una página, como en Notion (Parco, 25 dic 2026, opción A; still
 * `docs/design/agregar-lugares-lista-2026-12-25.png`): el nombre y lo que escribes de ella se escriben
 * ahí mismo, sin «Editar». Puede ser una frase o toda una nota, también pegada de Notas o de la compu
 * (hasta 5000 letras; cada lugar, 2000). Se guarda sola mientras escribes y «Listo» baja el teclado.
 * Una lista rápida, solo con lugares, también: «Agregar lugares» abre el buscador. La que dejas en
 * blanco no se guarda y la que se quedó sin nombre se llama «Lista nueva». Entra desde la derecha,
 * como la lista de alguien (components/push-screen).
 */
export default function CollectionPageScreen() {
  return <PushScreen><CollectionPage /></PushScreen>;
}

type LoadState = 'loading' | 'ready' | 'error' | 'missing';
type TextDraft = { title?: string; description?: string };

// Una pausa al escribir y ya quedó guardado (como el borrador del menú).
const TYPING_MS = 400;

function placesIn(collection: PatioCollection, all: readonly Patio[]): Patio[] {
  const byId = new Map(all.map((patio) => [patio.id, patio]));
  // En el orden en que los agregaste: lo nuevo va al final, como en Spotify.
  return collection.patioIds.flatMap((patioId) => byId.get(patioId) ?? []);
}

function CollectionPage() {
  const params = useLocalSearchParams<{ id: string | string[]; nueva?: string }>();
  const id = String(Array.isArray(params.id) ? params.id[0] : params.id);
  // Recién creada desde «+»: abre escribiendo el nombre.
  const fresh = params.nueva === '1';
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const openMap = useOpenMap();
  const pushBack = usePushBack();
  const [item, setItem] = useState<PatioCollection | null>(null);
  const itemRef = useRef<PatioCollection | null>(null);
  const [patios, setPatios] = useState<Patio[]>([]);
  const allPlaces = useRef<readonly Patio[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const loadRequest = useRef(0);
  // Lo que se escribe es de la página: lo de guardado nunca lo pisa mientras escribes.
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const noteText = useRef('');
  const draftsReady = useRef(false);
  const [busy, setBusy] = useState(false);
  const actionPending = useRef(false);
  const deleted = useRef(false);
  // Cuántas personas la guardaron, nunca quién (Parco, 8 dic 2026).
  const [saves, setSaves] = useState<number | null>(null);

  const show = useCallback((collection: PatioCollection) => {
    itemRef.current = collection;
    setItem(collection);
    setPatios(placesIn(collection, knownPublicPlaces() ?? allPlaces.current));
    if (!draftsReady.current) {
      draftsReady.current = true;
      setTitle(collection.title);
      setNote(collection.description);
      noteText.current = collection.description;
    }
  }, []);

  const load = useCallback(async () => {
    const request = ++loadRequest.current;
    try {
      const collection = await getCollection(id);
      if (request !== loadRequest.current) return;
      if (!collection) { setLoadState('missing'); return; }
      // Los lugares que ya se sabían salen de una vez y se ponen al día en su lugar (lib/patios).
      const known = knownPublicPlaces();
      if (!known && collection.patioIds.length) allPlaces.current = await fetchPublicFonditas({ throwOnError: true });
      if (request !== loadRequest.current) return;
      show(collection);
      setLoadState('ready');
      if (known) fetchPublicFonditas().then((places) => {
        allPlaces.current = places;
        if (request === loadRequest.current && itemRef.current) setPatios(placesIn(itemRef.current, places));
      }).catch(() => {});
      if (collection.remoteId && collection.visibility !== 'private') {
        openSharedList(collection.remoteId).then((shared) => { if (request === loadRequest.current) setSaves(shared?.saves ?? null); }).catch(() => {});
      } else setSaves(null);
    } catch { if (request === loadRequest.current) setLoadState('error'); }
  }, [id, show]);
  useEffect(() => {
    void load();
    // Lo que se quedó sin confirmar o sin salir se intenta al abrirla.
    syncSharedCollections?.().catch(() => {});
    return () => { loadRequest.current += 1; };
  }, [load]);
  // Lo que cambia en otro lado (agregar lugares, la ficha, quitar al deslizar) llega solo.
  const [noteOverrides, setNoteOverrides] = useState<Record<string, string>>({});
  useEffect(() => subscribeCollections((collections) => {
    const next = collections.find((entry) => entry.id === id);
    if (!next || deleted.current || !draftsReady.current) return;
    itemRef.current = next;
    setItem(next);
    setPatios(placesIn(next, knownPublicPlaces() ?? allPlaces.current));
    setNoteOverrides((current) => {
      const left = Object.entries(current).filter(([patioId, text]) => (next.notes?.[patioId] ?? '') !== text);
      return left.length === Object.keys(current).length ? current : Object.fromEntries(left);
    });
  }), [id]);

  // Se guarda en orden, en el teléfono; si es compartida, sale sola al servidor (lib/collections).
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  const warned = useRef(false);
  const enqueue = useCallback((write: () => Promise<unknown>) => {
    const next = writes.current.then(write, write);
    writes.current = next.catch(() => {
      if (warned.current) return;
      warned.current = true;
      Alert.alert(noWidow('No pudimos guardar la lista'), noWidow('Lo que escribiste sigue aquí. Inténtalo otra vez.'));
    });
    return writes.current;
  }, []);
  const pendingText = useRef<TextDraft>({});
  const textTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushText = useCallback(() => {
    if (textTimer.current) { clearTimeout(textTimer.current); textTimer.current = null; }
    const text = pendingText.current;
    pendingText.current = {};
    if (text.title === undefined && text.description === undefined) return writes.current;
    return enqueue(() => writeCollectionText(id, text));
  }, [id, enqueue]);
  const writeSoon = (text: TextDraft) => {
    pendingText.current = { ...pendingText.current, ...text };
    if (textTimer.current) clearTimeout(textTimer.current);
    textTimer.current = setTimeout(() => { void flushText(); }, TYPING_MS);
  };
  const changeTitle = (value: string) => {
    // El nombre va en un renglón aunque se pegue con saltos.
    const clean = value.replace(/\s*\n+\s*/g, ' ');
    setTitle(clean);
    writeSoon({ title: clean });
  };
  const changeNote = (value: string) => {
    setNote(value);
    noteText.current = value;
    writeSoon({ description: value });
  };

  // La nota de cada lugar se escribe en su fila, ahí mismo («Agregar nota»).
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [placeDraft, setPlaceDraft] = useState('');
  const placeDraftRef = useRef<{ patioId: string; text: string } | null>(null);
  const noteOf = (patioId: string) => noteOverrides[patioId] ?? itemRef.current?.notes?.[patioId] ?? '';
  const placeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savePlaceDraft = useCallback(() => {
    if (placeTimer.current) { clearTimeout(placeTimer.current); placeTimer.current = null; }
    const draft = placeDraftRef.current;
    if (!draft) return;
    const clean = draft.text.replace(/[ \t]+$/gm, '').trim().slice(0, PLACE_NOTE_MAX);
    if (clean === (itemRef.current?.notes?.[draft.patioId] ?? '')) return;
    setNoteOverrides((current) => ({ ...current, [draft.patioId]: clean }));
    void enqueue(() => setPlaceNote(id, draft.patioId, clean));
  }, [id, enqueue]);
  const commitPlaceNote = useCallback(() => {
    savePlaceDraft();
    placeDraftRef.current = null;
  }, [savePlaceDraft]);
  // Si cierras la app escribiendo, se guarda al pasar a segundo plano (la nota de un lugar, el
  // nombre y la nota de la lista).
  useEffect(() => {
    const subscription = AppState?.addEventListener('change', (state) => {
      if (state === 'active') return;
      savePlaceDraft();
      void flushText();
    });
    return () => subscription?.remove();
  }, [savePlaceDraft, flushText]);
  const editNote = (patioId: string) => {
    commitPlaceNote();
    const text = noteOf(patioId);
    placeDraftRef.current = { patioId, text };
    setPlaceDraft(text);
    setNoteFor(patioId);
  };
  const changePlaceDraft = (text: string) => {
    if (placeDraftRef.current) placeDraftRef.current.text = text;
    setPlaceDraft(text);
    if (placeTimer.current) clearTimeout(placeTimer.current);
    placeTimer.current = setTimeout(savePlaceDraft, TYPING_MS);
  };
  const endNote = (patioId: string) => {
    if (placeDraftRef.current?.patioId !== patioId) return;
    commitPlaceNote();
    setNoteFor(null);
  };

  // Al salir: lo que faltaba se guarda y la página se acomoda (en blanco se borra; sin nombre,
  // «Lista nueva»).
  useEffect(() => () => {
    commitPlaceNote();
    void Promise.resolve(flushText()).then(() => writes.current).then(() => (deleted.current ? null : finishCollectionPage(id))).catch(() => {});
  }, [id, flushText, commitPlaceNote]);

  // «Listo» mientras está el teclado; si no, «···» y compartir, como en la lista de alguien.
  const [keyboard, setKeyboard] = useState(false);
  const keyboardTop = useRef<number | null>(null);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const shown = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      setKeyboard(true);
      keyboardTop.current = event.endCoordinates.screenY;
    });
    const moved = ios ? Keyboard.addListener('keyboardWillChangeFrame', (event) => {
      keyboardTop.current = event.endCoordinates.height > 0 ? event.endCoordinates.screenY : null;
    }) : null;
    const hidden = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => {
      setKeyboard(false);
      keyboardTop.current = null;
    });
    return () => { shown.remove(); moved?.remove(); hidden.remove(); };
  }, []);

  // Mientras escribes al final de la nota, lo que escribes no se va debajo del teclado: iOS solo lo
  // acomoda al abrirse el teclado; Android lo sigue solo.
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const scrollTop = useRef(0);
  const noteBox = useRef({ y: 0, height: 0 });
  const noteFocused = useRef(false);
  const caretAtEnd = useRef(true);
  const followCaret = (event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    const grew = height > noteBox.current.height;
    noteBox.current = { y, height };
    const top = keyboardTop.current;
    if (Platform.OS !== 'ios' || !grew || !noteFocused.current || !caretAtEnd.current || top === null) return;
    const over = scrollTop.current + y + height - scrollY.current - (top - Layout.inset);
    if (over > 0) scrollRef.current?.scrollTo({ y: scrollY.current + over, animated: false });
  };

  const noteRef = useRef<TextInput>(null);
  const askToSignIn = (kind: AfterSignIn['kind']) => {
    rememberAfterSignIn({ kind, id });
    router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/coleccion/${id}`, para: kind === 'share-list' ? 'compartir' : 'perfil' } });
  };
  // Sin cuenta, compartir o «Agregar al perfil» llevan a entrar; al volver con ella, sigue solo
  // (lib/after-sign-in.ts).
  const [resume, setResume] = useState<AfterSignIn['kind'] | null>(null);
  useFocusEffect(useCallback(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      const kind = takeAfterSignIn(id, !!data.session && !data.session.user.is_anonymous);
      if (alive && kind) setResume(kind);
    }, () => {});
    return () => { alive = false; };
  }, [id]));

  // Lo que sale al servidor es lo guardado: primero se guarda lo que estabas escribiendo.
  const latest = async () => {
    commitPlaceNote();
    await flushText();
    await writes.current;
    return getCollection(id);
  };
  const adopt = (next: PatioCollection) => { itemRef.current = next; setItem(next); };
  const run = async (action: () => Promise<void>) => {
    if (actionPending.current) return;
    actionPending.current = true;
    setBusy(true);
    try { await action(); } finally { actionPending.current = false; setBusy(false); }
  };

  const share = () => run(async () => {
    try {
      const current = await latest();
      if (!current) return;
      const { collection: published, link } = await shareableCollection(current);
      adopt(published);
      await Share.share({ message: `${collectionTitle(published)}\n${patios.map((patio) => `• ${patio.name}`).join('\n')}\n\n${link}` });
      track('list_shared', { from: 'lista', places: patios.length });
    } catch (error) {
      if (error instanceof Error && error.message === SIGN_IN_TO_SHARE) askToSignIn('share-list');
      else Alert.alert(noWidow('No pudimos compartir la lista'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    }
  });
  // «Agregar al perfil» / «Quitar del perfil» (Spotify): se ve en la pestaña «Listas» de tu perfil.
  const toggleProfile = () => run(async () => {
    const adding = itemRef.current?.visibility !== 'public';
    try {
      const current = await latest();
      if (!current) return;
      adopt(await setCollectionOnProfile(current, adding));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (error) {
      if (error instanceof Error && error.message === SIGN_IN_FOR_PROFILE) askToSignIn('list-on-profile');
      else Alert.alert(noWidow(adding ? 'No pudimos ponerla en tu perfil' : 'No pudimos quitarla de tu perfil'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    }
  });
  // Lo que iba a hacer antes de entrar, en cuanto la lista está a la vista (con lo de este render).
  const resumeActions = useRef({ share, toggleProfile });
  resumeActions.current = { share, toggleProfile };
  useEffect(() => {
    if (!resume || loadState !== 'ready' || !item) return;
    setResume(null);
    if (resume === 'share-list') void resumeActions.current.share();
    else if (item.visibility !== 'public') void resumeActions.current.toggleProfile();
  }, [resume, loadState, item]);
  const confirmPrivate = () => confirmMakePrivate(() => {
    void run(async () => {
      try {
        const current = await latest();
        if (!current) return;
        adopt(await makeCollectionPrivate(current));
        setSaves(null);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } catch {
        Alert.alert(noWidow('No pudimos hacerla privada'), noWidow('Su enlace sigue abriendo. Revisa tu conexión e inténtalo otra vez.'));
      }
    });
  }, itemRef.current?.visibility === 'public');
  const back = () => {
    Keyboard.dismiss();
    if (pushBack) pushBack();
    else if (router.canGoBack()) router.back();
    else router.replace('/explorar');
  };
  const confirmDelete = () => {
    Keyboard.dismiss();
    Alert.alert(
      noWidow('Eliminar lista'),
      noWidow(`Se borrará "${collectionTitle({ title })}". No se puede deshacer.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => {
          void run(async () => {
            try {
              await latest();
              await deleteCollection(id);
              deleted.current = true;
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              back();
            } catch {
              Alert.alert(noWidow('No pudimos eliminar la lista'), noWidow('La lista sigue disponible. Revisa tu conexión e inténtalo otra vez.'));
            }
          });
        } },
      ],
    );
  };

  const actions = usePlaceActions({
    label: 'Quitar de la lista',
    swipe: 'Quitar',
    icon: 'remove-circle-outline',
    message: (patio) => `Se quitará ${patio.name} de esta lista. Lo sigues igual.`,
    onConfirm: async (patio) => {
      await latest();
      await setPatiosInCollection(id, [patio.id], false);
    },
  }, [
    // Con VoiceOver, la nota se escribe desde las acciones de la fila.
    { label: (patio) => (noteOf(patio.id) ? 'Cambiar nota' : 'Escribir nota'), icon: 'create-outline', onPress: (patio) => editNote(patio.id) },
  ]);
  const [actionsOpen, setActionsOpen] = useState(false);
  const moreRef = useRef<View | null>(null);
  const openPlace = (patio: Patio) => {
    Keyboard.dismiss();
    router.push(`/patio/${patio.id}`);
  };
  const addPlaces = () => {
    Keyboard.dismiss();
    commitPlaceNote();
    void flushText();
    router.push({ pathname: '/agregar-lugares/[id]', params: { id } });
  };

  if (!item || loadState !== 'ready') return <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
    <Stack.Screen options={{ headerShown: false }} />
    <BackLight>
      {loadState === 'loading' ? <View style={s.state}><Loading label="Cargando lista" shape={<ListShape rows={5} label={false} intro={2} />} /></View> : loadState === 'error'
        ? <View style={[s.state, { paddingBottom: insets.bottom }]}><LoadError title="No pudimos cargar la lista" onRetry={() => { setLoadState('loading'); void load(); }} /></View>
        : <View style={[s.state, { paddingBottom: insets.bottom }]}><EmptyState icon="list-outline" title="Esta lista no está disponible" /></View>}
      <NavBar floating onBack={back} />
    </BackLight>
  </View>;
  const saved = savesLine(saves);
  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <View style={s.fill}>
      <FadeScrollView top={insets.top} under={Layout.nav}
        ref={scrollRef}
        onLayout={(event) => { scrollTop.current = event.nativeEvent.layout.y; }}
        onScroll={(event) => { scrollY.current = event.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => closeOpenSwipeRow()}
        onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)}
        contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}>
        <TextInput
          accessibilityLabel="Nombre de la lista"
          value={title}
          onChangeText={changeTitle}
          placeholder="Nombre de la lista"
          placeholderTextColor={theme.textMute}
          selectionColor={theme.accent}
          keyboardAppearance={theme.isDark ? 'dark' : 'light'}
          maxLength={LIST_TITLE_MAX}
          autoFocus={fresh}
          autoCapitalize="sentences"
          multiline
          scrollEnabled={false}
          submitBehavior="submit"
          returnKeyType="next"
          onSubmitEditing={() => noteRef.current?.focus()}
          onBlur={() => { void flushText(); }}
          style={[s.title, { color: theme.text }]}
        />
        <TextInput
          ref={noteRef}
          accessibilityLabel="Nota de la lista"
          accessibilityHint="Una frase o toda una nota"
          value={note}
          onChangeText={changeNote}
          placeholder={noWidow('Escribe de qué va: una frase o toda una nota')}
          placeholderTextColor={theme.textMute}
          selectionColor={theme.accent}
          keyboardAppearance={theme.isDark ? 'dark' : 'light'}
          maxLength={LIST_NOTE_MAX}
          autoCapitalize="sentences"
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          onFocus={() => { noteFocused.current = true; }}
          onBlur={() => { noteFocused.current = false; void flushText(); }}
          onSelectionChange={(event) => { caretAtEnd.current = event.nativeEvent.selection.end >= noteText.current.length; }}
          onLayout={followCaret}
          style={[s.note, { color: theme.text }]}
        />
        {item.late && item.visibility !== 'private' && <Text style={[s.saves, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow('Tu enlace se pone al día cuando haya señal.')}</Text>}
        {!!saved && <Text style={[s.saves, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(saved)}</Text>}
        {!!patios.length && (
          <Group style={s.places}>
            {patios.map((patio) => (
              <PlaceRow key={patio.id} patio={patio} note={item.notes?.[patio.id]} inList writing={noteFor === patio.id} actions={actions} onPress={() => openPlace(patio)}
                noteSlot={<PlaceNoteSlot patio={patio} note={noteOf(patio.id)} editing={noteFor === patio.id} draft={placeDraft}
                  onEdit={() => editNote(patio.id)} onChange={changePlaceDraft} onEnd={() => endNote(patio.id)} />} />
            ))}
          </Group>
        )}
        {/* «Agregar lugares» en texto naranja, como «Listo»: sin botón grande (Parco: «chafa»). */}
        <TextButton icon="add" tone="accent" label="Agregar lugares" accessibilityLabel="Agregar lugares a la lista" style={patios.length ? s.add : s.addFirst} onPress={addPlaces} />
      </FadeScrollView>
      <NavBar floating onBack={back} right={keyboard
        ? <TextButton label="Listo" tone="accent" accessibilityLabel="Terminar de escribir" onPress={() => Keyboard.dismiss()} />
        : (
          // Arriba a la derecha, como en la ficha: «···» y compartir en su círculo de vidrio (6 dic 2026).
          <View style={s.navActions}>
            <TouchableOpacity activeOpacity={Press.control} ref={moreRef} accessibilityRole="button" accessibilityLabel="Acciones de la lista" style={s.navButton} onPress={() => { Haptics.selectionAsync().catch(() => {}); setActionsOpen(true); }}>
              <Ionicons name="ellipsis-horizontal" size={IconSize.control} color={theme.text} />
            </TouchableOpacity>
            {!!patios.length && <GlassIcon name="arrow-redo-outline" label="Compartir lista" busy={busy} onPress={() => { void share(); }} />}
          </View>
        )} />
      </View>
      {actions.element}
      <ActionSheet
        visible={actionsOpen}
        anchorRef={moreRef}
        title={collectionTitle({ title })}
        onDismiss={() => setActionsOpen(false)}
        options={[
          ...(patios.length ? [{ label: 'Ver en el mapa', icon: 'map-outline' as const, onPress: () => openMap({ collection: id }) }] : []),
          { label: 'Compartir', icon: 'arrow-redo-outline', onPress: () => { void share(); } },
          ...(item.visibility === 'public'
            ? [{ label: 'Quitar del perfil', icon: 'person-remove-outline' as const, onPress: () => { void toggleProfile(); } }]
            : patios.length ? [{ label: 'Agregar al perfil', icon: 'person-add-outline' as const, onPress: () => { void toggleProfile(); } }] : []),
          ...(item.visibility !== 'private' ? [{ label: 'Hacer privada', icon: 'lock-closed-outline' as const, afterDismiss: true, onPress: confirmPrivate }] : []),
          { label: 'Eliminar lista', icon: 'trash-outline', destructive: true, afterDismiss: true, onPress: confirmDelete },
        ]}
      />
      </BackLight>
    </View>
  );
}

/**
 * La nota de un lugar en tu lista: entre comillas, como la ve quien la abre, o «Agregar nota» en
 * gris; al tocarla se escribe ahí mismo y se guarda al terminar.
 */
function PlaceNoteSlot({ patio, note, editing, draft, onEdit, onChange, onEnd }: {
  patio: Patio;
  note: string;
  editing: boolean;
  draft: string;
  onEdit: () => void;
  onChange: (text: string) => void;
  onEnd: () => void;
}) {
  const { theme } = useTheme();
  if (editing) return (
    <TextInput
      autoFocus
      multiline
      scrollEnabled={false}
      value={draft}
      onChangeText={onChange}
      onBlur={onEnd}
      maxLength={PLACE_NOTE_MAX}
      placeholder="Agregar nota"
      placeholderTextColor={theme.textMute}
      selectionColor={theme.accent}
      keyboardAppearance={theme.isDark ? 'dark' : 'light'}
      autoCapitalize="sentences"
      textAlignVertical="top"
      accessibilityLabel={`Tu nota de ${patio.name}`}
      style={[s.placeNote, s.placeNoteInput, { color: theme.text }]}
    />
  );
  return (
    <TouchableOpacity activeOpacity={Press.control} hitSlop={NOTE_SLOP} onPress={onEdit} accessibilityRole="button"
      accessibilityLabel={note ? `Cambiar tu nota de ${patio.name}` : `Agregar una nota a ${patio.name}`}>
      {note ? <PlaceNote note={note} /> : <Text style={[s.placeNote, { color: theme.textMute }]} allowFontScaling={true}>Agregar nota</Text>}
    </TouchableOpacity>
  );
}

// La nota mide 20 de alto: el toque baja hasta la orilla de la fila sin tapar lo de arriba.
const NOTE_SLOP = { top: 6, bottom: 12 };

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  // La envoltura llega a las orillas; el margen lo pone el contenido.
  fill: { flex: 1, marginHorizontal: -Layout.screen },
  state: { flex: 1, paddingTop: Layout.nav, paddingHorizontal: Layout.screen },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...Type.story, marginTop: 4, padding: 0 },
  // La nota, como el texto de una nota: 17/22, en párrafos como los escribas.
  note: { ...Type.headline, fontWeight: '400', marginTop: 8, padding: 0 },
  saves: { ...Type.note, marginTop: 8 },
  places: { marginTop: 24 },
  placeNote: { ...Type.body, marginTop: 6 },
  placeNoteInput: { padding: 0 },
  // El «+» a la orilla del texto de arriba.
  add: { alignSelf: 'flex-start', marginTop: 4, marginLeft: -2 },
  addFirst: { alignSelf: 'flex-start', marginTop: 12, marginLeft: -2 },
});
