import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Alert, RefreshControl, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePullRefresh } from '@/lib/use-pull-refresh';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel } from '@/components/group';
import { PlaceRow, usePlaceActions } from '@/components/place-list';
import { closeOpenSwipeRow, closeSwipeRowOnTouch } from '@/components/swipe-row';
import { ActionSheet } from '@/components/action-sheet';
import { RenameDialog } from '@/components/rename-dialog';
import { deleteCollection, getCollection, publishCollection, setPatiosInCollection, updateCollection, type PatioCollection } from '@/lib/collections';
import { FoodieLoading } from '@/components/foodie-loading';
import { fetchPublicFonditas, type Patio } from '@/lib/patios';
import { Layout, Press, Radius, Type, useTheme } from '@/lib/theme';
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
    } catch { if (request === loadRequest.current) setLoadState('error'); }
  }, [id]);
  useFocusEffect(useCallback(() => { void load(); return () => { loadRequest.current += 1; }; }, [load]));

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
      const target = item.visibility === 'private' ? { ...item, visibility: 'unlisted' as const } : item;
      const published = await publishCollection(target);
      setItem(published);
      itemRef.current = published;
      confirmedItem.current = published;
      await Share.share({ message: `${published.title}\n${patios.map((patio) => `• ${patio.name}`).join('\n')}\n\npatio://coleccion-publica/${published.remoteId}` });
      track('list_shared', { from: 'lista', places: patios.length });
    } catch (error) {
      Alert.alert(noWidow('No pudimos compartir la lista'), noWidow(
        error instanceof Error && error.message === 'Inicia sesión para compartir esta lista.'
          ? error.message : 'Revisa tu conexión e inténtalo de nuevo.',
      ));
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
    {loadState === 'loading' ? <FoodieLoading label="Cargando lista" /> : loadState === 'error'
      ? <LoadError title="No pudimos cargar la lista" onRetry={() => { void load(); }} />
      : <EmptyState icon="list-outline" title="Esta lista no está disponible" />}
  </View>;
  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} showsVerticalScrollIndicator={false} onScrollBeginDrag={() => closeOpenSwipeRow()} onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }}>
        <View style={s.nav}>
          <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Volver" style={s.navButton} onPress={() => router.back()}><Ionicons name="chevron-back" size={20} color={theme.text} /></TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7} ref={moreRef} accessibilityRole="button" accessibilityLabel="Acciones de la lista" style={s.navButton} onPress={() => { Haptics.selectionAsync().catch(() => {}); setActionsOpen(true); }}><Ionicons name="ellipsis-horizontal" size={20} color={theme.text} /></TouchableOpacity>
        </View>

        <TextInput accessibilityLabel="Nombre de la lista" maxLength={60} value={item.title} editable={!busy} onChangeText={(title) => patch({ title })} multiline style={[s.title, { color: theme.text }]} />
        <TextInput
          accessibilityLabel="Descripción de la lista"
          maxLength={300}
          value={item.description}
          editable={!busy}
          onChangeText={(description) => patch({ description })}
          placeholder="Añade una nota a esta lista"
          placeholderTextColor={theme.textMute}
          multiline
          style={[s.description, { color: theme.textSecondary }]}
        />

        {!!patios.length && (
          <View style={s.actions}>
            <Button label="Ver en el mapa" icon="map-outline" accessibilityLabel="Ver esta lista en el mapa" style={s.primaryAction} onPress={() => router.replace({ pathname: '/explorar', params: { collection: item.id } })} />
            <TouchableOpacity activeOpacity={Press.control} accessibilityRole="button" accessibilityLabel="Compartir" disabled={busy} accessibilityState={{ disabled: busy, busy }} style={[s.shareButton, { backgroundColor: theme.fill }]} onPress={share}>
              <Ionicons name="arrow-redo-outline" size={20} color={theme.text} />
            </TouchableOpacity>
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
          <EmptyState icon="bookmark-outline" title="Esta lista está esperando" body="Cuando guardes un lugar, podrás añadirlo aquí." action="Explorar lugares" onAction={() => router.replace('/explorar')} minHeight={320} />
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
  title: { ...Type.screen, padding: 0 },
  description: { fontSize: 15, lineHeight: 20, marginTop: 8, padding: 0, minHeight: 24 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  primaryAction: { flex: 1 },
  shareButton: { width: Layout.button, height: Layout.button, borderRadius: Radius.control, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});
