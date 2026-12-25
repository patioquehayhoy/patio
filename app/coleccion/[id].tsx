import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Alert, RefreshControl, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePullRefresh } from '@/lib/use-pull-refresh';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { GlassIcon } from '@/components/glass-icon';
import { Group, GroupLabel } from '@/components/group';
import { PlaceRow, usePlaceActions } from '@/components/place-list';
import { closeOpenSwipeRow, closeSwipeRowOnTouch } from '@/components/swipe-row';
import { ActionSheet } from '@/components/action-sheet';
import { confirmMakePrivate } from '@/components/make-list-private';
import { RenameDialog } from '@/components/rename-dialog';
import { deleteCollection, getCollection, makeCollectionPrivate, setCollectionOnProfile, setPatiosInCollection, shareableCollection, SIGN_IN_FOR_PROFILE, SIGN_IN_TO_SHARE, updateCollection, type PatioCollection } from '@/lib/collections';
import { rememberAfterSignIn, takeAfterSignIn, type AfterSignIn } from '@/lib/after-sign-in';
import { supabase } from '@/lib/supabase';
import { openSharedList, savesLine } from '@/lib/saved-lists';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { fetchPublicFonditas, type Patio } from '@/lib/patios';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';


export default function CollectionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [item, setItem] = useState<PatioCollection | null>(null);
  const itemRef = useRef<PatioCollection | null>(null);
  const confirmedItem = useRef<PatioCollection | null>(null);
  const editRevision = useRef(0);
  const actionPending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading');
  const loadRequest = useRef(0);
  const [patios, setPatios] = useState<Patio[]>([]);
  // Cuántas personas la guardaron, nunca quién (Parco, 8 dic 2026).
  const [saves, setSaves] = useState<number | null>(null);
  const load = useCallback(async () => {
    const request = ++loadRequest.current;
    // Al volver o al jalar, la lista se queda a la vista mientras se actualiza.
    if (!itemRef.current) setLoadState('loading');
    try {
      const [collection, all] = await Promise.all([getCollection(String(id)), fetchPublicFonditas({ throwOnError: true })]);
      if (request !== loadRequest.current) return;
      setItem(collection);
      itemRef.current = collection;
      confirmedItem.current = collection;
      setPatios(collection ? all.filter((patio) => collection.patioIds.includes(patio.id)) : []);
      setLoadState(collection ? 'ready' : 'missing');
      if (collection?.remoteId && collection.visibility !== 'private') {
        openSharedList(collection.remoteId).then((shared) => { if (request === loadRequest.current) setSaves(shared?.saves ?? null); }).catch(() => {});
      } else setSaves(null);
    } catch { if (request === loadRequest.current) setLoadState('error'); }
  }, [id]);
  useFocusEffect(useCallback(() => { void load(); return () => { loadRequest.current += 1; }; }, [load]));
  // Sin cuenta, compartir o «Agregar al perfil» llevan a entrar; al volver con ella, sigue solo
  // (lib/after-sign-in.ts). Antes terminaba en una alerta sin camino (hueco 6 de las listas).
  const [resume, setResume] = useState<AfterSignIn['kind'] | null>(null);
  useFocusEffect(useCallback(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      const kind = takeAfterSignIn(String(id), !!data.session && !data.session.user.is_anonymous);
      if (alive && kind) setResume(kind);
    }, () => {});
    return () => { alive = false; };
  }, [id]));
  const askToSignIn = (kind: AfterSignIn['kind']) => {
    rememberAfterSignIn({ kind, id: String(id) });
    router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/coleccion/${id}`, para: kind === 'share-list' ? 'compartir' : 'perfil' } });
  };

  const patch = async (value: Partial<PatioCollection>) => {
    if (!itemRef.current || actionPending.current) return;
    const next = { ...itemRef.current, ...value };
    const revision = ++editRevision.current;
    itemRef.current = next;
    setItem(next);
    try {
      await updateCollection(next);
      confirmedItem.current = next;
    } catch {
      if (revision !== editRevision.current) return;
      itemRef.current = confirmedItem.current;
      setItem(confirmedItem.current);
      Alert.alert(noWidow('No pudimos guardar la lista'), noWidow('Se conserva la última versión guardada. Inténtalo de nuevo.'));
    }
  };
  const share = async () => {
    if (!item || actionPending.current) return;
    actionPending.current = true;
    setBusy(true);
    // Bug real corregido en auditoría 2026-08-23: antes, si la lista era
    // privada, NUNCA se publicaba — se compartía sin link, solo texto suelto.
    // Ahora sube automáticamente a `unlisted` para que el link sí funcione.
    try {
      const { collection: published, link } = await shareableCollection(item);
      setItem(published);
      itemRef.current = published;
      confirmedItem.current = published;
      await Share.share({ message: `${published.title}\n${patios.map((patio) => `• ${patio.name}`).join('\n')}\n\n${link}` });
      track('list_shared', { from: 'lista', places: patios.length });
    } catch (error) {
      if (error instanceof Error && error.message === SIGN_IN_TO_SHARE) askToSignIn('share-list');
      else Alert.alert(noWidow('No pudimos compartir la lista'), noWidow('Revisa tu conexión e inténtalo de nuevo.'));
    } finally {
      actionPending.current = false;
      setBusy(false);
    }
  };

  const pull = usePullRefresh(load);
  // Nota por lugar (2 dic 2026): lo que escribes de cada lugar se ve en tu lista
  // y, si la compartes, en la de quien la abra, como las listas de quien recomienda.
  const [noteFor, setNoteFor] = useState<Patio | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const setNote = async (patio: Patio, note: string | null) => {
    const current = itemRef.current?.notes ?? {};
    const next = { ...current };
    if (note?.trim()) next[patio.id] = note.trim().slice(0, 300); else delete next[patio.id];
    await patch({ notes: next });
    return true;
  };
  const actions = usePlaceActions({
    label: 'Quitar de la lista',
    swipe: 'Quitar',
    icon: 'remove-circle-outline',
    message: (patio) => `Se quitará ${patio.name} de esta lista. Lo sigues igual.`,
    onConfirm: async (patio) => {
      const next = await setPatiosInCollection(String(id), [patio.id], false);
      if (next) { setItem(next); itemRef.current = next; confirmedItem.current = next; }
      setPatios((current) => current.filter((entry) => entry.id !== patio.id));
    },
  }, [
    { label: (patio) => (itemRef.current?.notes?.[patio.id] ? 'Cambiar nota' : 'Escribir nota'), icon: 'create-outline', onPress: (patio) => { setNoteDraft(itemRef.current?.notes?.[patio.id] ?? ''); setNoteFor(patio); } },
  ]);
  const [actionsOpen, setActionsOpen] = useState(false);
  // «Agregar al perfil» / «Quitar del perfil» (Spotify): se ve en la pestaña «Listas» de tu perfil.
  const toggleProfile = async () => {
    const current = itemRef.current;
    if (!current || actionPending.current) return;
    const adding = current.visibility !== 'public';
    actionPending.current = true;
    setBusy(true);
    try {
      const next = await setCollectionOnProfile(current, adding);
      setItem(next);
      itemRef.current = next;
      confirmedItem.current = next;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (error) {
      if (error instanceof Error && error.message === SIGN_IN_FOR_PROFILE) askToSignIn('list-on-profile');
      else Alert.alert(noWidow(adding ? 'No pudimos ponerla en tu perfil' : 'No pudimos quitarla de tu perfil'), noWidow('Revisa tu conexión e inténtalo de nuevo.'));
    } finally {
      actionPending.current = false;
      setBusy(false);
    }
  };
  // Lo que iba a hacer antes de entrar, en cuanto la lista está a la vista (con lo de este render).
  const resumeActions = useRef({ share, toggleProfile });
  resumeActions.current = { share, toggleProfile };
  useEffect(() => {
    if (!resume || loadState !== 'ready' || !item) return;
    setResume(null);
    if (resume === 'share-list') void resumeActions.current.share();
    else if (item.visibility !== 'public') void resumeActions.current.toggleProfile();
  }, [resume, loadState, item]);
  const confirmPrivate = () => confirmMakePrivate(async () => {
    const current = itemRef.current;
    if (!current || actionPending.current) return;
    actionPending.current = true;
    setBusy(true);
    try {
      const next = await makeCollectionPrivate(current);
      setItem(next);
      itemRef.current = next;
      confirmedItem.current = next;
      setSaves(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos hacerla privada'), noWidow('Su enlace sigue abriendo. Revisa tu conexión e inténtalo de nuevo.'));
    } finally {
      actionPending.current = false;
      setBusy(false);
    }
  }, itemRef.current?.visibility === 'public');
  const moreRef = useRef<View | null>(null);

  const confirmDelete = () => {
    if (!item) return;
    Alert.alert(
      noWidow('Eliminar lista'),
      noWidow(`Se borrará "${item.title}". No se puede deshacer.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (actionPending.current) return;
            actionPending.current = true;
            setBusy(true);
            try {
              await deleteCollection(item.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              router.back();
            } catch {
              Alert.alert(noWidow('No pudimos eliminar la lista'), noWidow('La lista sigue disponible. Revisa tu conexión e inténtalo de nuevo.'));
            } finally {
              actionPending.current = false;
              setBusy(false);
            }
          },
        },
      ],
    );
  };

  if (!item || loadState !== 'ready') return <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
    <Stack.Screen options={{ headerShown: false }} />
    <View style={s.nav}><TouchableOpacity activeOpacity={0.7} style={s.navButton} accessibilityRole="button" accessibilityLabel="Volver" onPress={() => router.canGoBack() ? router.back() : router.replace('/favoritos')}><Ionicons name="chevron-back" size={20} color={theme.text} /></TouchableOpacity></View>
    {loadState === 'loading' ? <Loading label="Cargando lista" shape={<ListShape rows={5} first={false} />} /> : loadState === 'error'
      ? <LoadError title="No pudimos cargar la lista" onRetry={() => { void load(); }} />
      : <EmptyState icon="list-outline" title="Esta lista no está disponible" />}
  </View>;
  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} showsVerticalScrollIndicator={false} onScrollBeginDrag={() => closeOpenSwipeRow()} onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }}>
        <View style={s.nav}>
          <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Volver" style={s.navButton} onPress={() => router.back()}><Ionicons name="chevron-back" size={20} color={theme.text} /></TouchableOpacity>
          {/* Arriba a la derecha, como en la ficha: «···» y compartir en su círculo de vidrio (6 dic 2026). */}
          <View style={s.navActions}>
            <TouchableOpacity activeOpacity={0.7} ref={moreRef} accessibilityRole="button" accessibilityLabel="Acciones de la lista" style={s.navButton} onPress={() => { Haptics.selectionAsync().catch(() => {}); setActionsOpen(true); }}><Ionicons name="ellipsis-horizontal" size={20} color={theme.text} /></TouchableOpacity>
            {!!patios.length && <GlassIcon name="arrow-redo-outline" label="Compartir lista" disabled={busy} onPress={share} />}
          </View>
        </View>

        <TextInput accessibilityLabel="Nombre de la lista" maxLength={60} value={item.title} editable={!busy} onChangeText={(title) => patch({ title })} multiline style={[s.title, { color: theme.text }]} />
        <TextInput
          accessibilityLabel="Descripción de la lista"
          // El servidor acepta 240 (collections.description); con 300, compartir fallaba.
          maxLength={240}
          value={item.description}
          editable={!busy}
          onChangeText={(description) => patch({ description })}
          placeholder="Añade una nota a esta lista"
          placeholderTextColor={theme.textMute}
          multiline
          style={[s.description, { color: theme.textSecondary }]}
        />

        {!!savesLine(saves) && <Text style={[s.saves, { color: theme.textSecondary }]}>{noWidow(savesLine(saves)!)}</Text>}

        {!!patios.length && (
          <View style={s.actions}>
            <Button label="Ver en el mapa" icon="map-outline" accessibilityLabel="Ver esta lista en el mapa" style={s.primaryAction} onPress={() => router.replace({ pathname: '/explorar', params: { collection: item.id } })} />
          </View>
        )}

        {!!patios.length && <GroupLabel right={String(patios.length)}>En esta lista</GroupLabel>}
        {!!patios.length && (
          <Group>
            {patios.map((patio) => (
              <PlaceRow key={patio.id} patio={patio} note={item.notes?.[patio.id]} inList actions={actions} onPress={() => router.push(`/patio/${patio.id}`)} />
            ))}
          </Group>
        )}

        {!patios.length && (
          <EmptyState icon="bookmark-outline" title="Esta lista está esperando" body="Cuando guardes un lugar, lo puedes agregar aquí." action="Explorar lugares" onAction={() => router.replace('/explorar')} minHeight={320} />
        )}
      </ScrollView>
      {actions.element}
      <RenameDialog
        visible={!!noteFor}
        title={noteFor ? `Tu nota de ${noteFor.name}` : 'Tu nota'}
        value={noteDraft}
        onChangeText={setNoteDraft}
        maxLength={300}
        onClose={() => setNoteFor(null)}
        onSave={() => (noteFor ? setNote(noteFor, noteDraft) : Promise.resolve(false))}
      />
      <ActionSheet
        visible={actionsOpen}
        anchorRef={moreRef}
        title={item.title}
        onDismiss={() => setActionsOpen(false)}
        options={[
          { label: 'Compartir', icon: 'arrow-redo-outline', onPress: share },
          ...(item.visibility === 'public'
            ? [{ label: 'Quitar del perfil', icon: 'person-remove-outline' as const, onPress: toggleProfile }]
            : patios.length ? [{ label: 'Agregar al perfil', icon: 'person-add-outline' as const, onPress: toggleProfile }] : []),
          ...(item.visibility !== 'private' ? [{ label: 'Hacer privada', icon: 'lock-closed-outline' as const, afterDismiss: true, onPress: confirmPrivate }] : []),
          { label: 'Eliminar lista', icon: 'trash-outline', destructive: true, onPress: confirmDelete },
        ]}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { height: Layout.nav, marginHorizontal: -2, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { ...Type.screen, padding: 0 },
  description: { fontSize: 15, lineHeight: 20, marginTop: 8, padding: 0, minHeight: 24 },
  saves: { ...Type.note, marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  primaryAction: { flex: 1 },
});
