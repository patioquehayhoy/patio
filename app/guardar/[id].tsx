import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RetryLine } from '@/components/load-error';
import { Chip } from '@/components/choice';
import { NavBar } from '@/components/nav-bar';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { noWidow } from '@/lib/typography';
import { LibraryListRow } from '@/components/library-list-row';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';

import {
  createCollection,
  getCollections,
  getSavedPatioMeta,
  saveSavedPatioMeta,
  togglePatioInCollection,
  type PatioCollection,
  type SavedPatioMeta,
} from '@/lib/collections';
import { getFavoritePatioIds, setFavoritePatioIds } from '@/lib/favorites';
import { Layout, Radius, Type, useTheme } from '@/lib/theme';

export default function SavePlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patioId = String(id);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [collections, setCollections] = useState<PatioCollection[]>([]);
  const [meta, setMeta] = useState<SavedPatioMeta>({ patioId });
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [writeError, setWriteError] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const created = useRef<{ title: string; id: string } | null>(null);

  const load = useCallback(async (includeMeta = true) => {
    const [items, savedMeta, favoriteIds] = await Promise.all([
      getCollections(),
      getSavedPatioMeta(patioId),
      getFavoritePatioIds(),
    ]);
    if (!favoriteIds.includes(patioId)) await setFavoritePatioIds([...favoriteIds, patioId]);
    setCollections(items);
    if (includeMeta) setMeta(savedMeta);
  }, [patioId]);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try { await load(); } catch { setLoadError(true); } finally { setLoading(false); }
  }, [load]);
  useEffect(() => { void reload(); }, [reload]);

  const mutate = async (operation: () => Promise<void>) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await operation();
      await load(false);
      void Haptics.selectionAsync().catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Inténtalo otra vez. Tu selección se conserva.'));
    } finally { pending.current = false; setBusy(false); }
  };

  const updateMeta = async (patch: Partial<SavedPatioMeta>) => {
    const next = { ...meta, ...patch };
    setMeta(next);
    try { await saveSavedPatioMeta(next); setWriteError(false); } catch { setWriteError(true); }
  };

  const create = async () => {
    const title = newTitle.trim();
    if (!title) return;
    await mutate(async () => {
      if (created.current?.title !== title) {
        const collection = await createCollection(title);
        created.current = { title, id: collection.id };
      }
      const target = (await getCollections()).find((collection) => collection.id === created.current!.id);
      if (!target?.patioIds.includes(patioId)) await togglePatioInCollection(created.current!.id, patioId);
      created.current = null;
      setNewTitle('');
    });
  };

  return (
    <KeyboardAvoidingView style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Agregar a lista" icon="close" backLabel="Cerrar" onBack={() => router.back()} style={s.nav} right={(
        <TouchableOpacity activeOpacity={0.7} style={s.navButton} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Listo">
          <Text style={[s.done, { color: theme.accent }]}>Listo</Text>
        </TouchableOpacity>
      )} />

      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }}>
        <Text style={[s.heroBody, { color: theme.textSecondary }]}>{noWidow('Elige una o varias. Sigues el lugar aunque no elijas ninguna.')}</Text>

        {loading ? <Loading label="Cargando listas" shape={<ListShape rows={3} sub={false} label={false} />} style={s.listCard} /> : loadError ? <RetryLine text="No pudimos cargar tus listas" onRetry={reload} /> : <Group style={s.listCard}>
          {[...collections].sort((a, b) => a.title.localeCompare(b.title, 'es')).map((collection) => {
            const selected = collection.patioIds.includes(patioId);
            return (
              <LibraryListRow key={collection.id} title={collection.title} count={collection.patioIds.length} checked={selected} disabled={busy}
                onPress={() => { void mutate(async () => { await togglePatioInCollection(collection.id, patioId); }); }} />
            );
          })}
          <View style={s.newRow}>
            <IconTile icon="add" />
            <TextInput
              value={newTitle}
              maxLength={60}
              editable={!busy}
              accessibilityLabel="Nombre de nueva lista"
              onChangeText={setNewTitle}
              placeholder="Nueva lista"
              placeholderTextColor={theme.textMute}
              style={[s.newInput, { color: theme.text }]}
              returnKeyType="done"
              onSubmitEditing={create}
            />
            {!!newTitle.trim() && <TouchableOpacity activeOpacity={0.7} disabled={busy} accessibilityState={{ disabled: busy, busy }} style={s.createButton} onPress={create} accessibilityRole="button" accessibilityLabel="Crear lista"><Text style={[s.create, { color: theme.accent }]}>{busy ? 'Guardando…' : 'Crear'}</Text></TouchableOpacity>}
          </View>
        </Group>}

        <GroupLabel>Solo para ti</GroupLabel>
        <Group padded>
          <View style={s.statusRow}>
            {([
              ['want_to_go', 'Quiero ir', 'sparkles-outline'],
              ['visited', 'Ya fui', 'checkmark-outline'],
            ] as const).map(([key, label, icon]) => (
              <Chip key={key} label={label} icon={icon} selected={meta.status === key} onPress={() => updateMeta({ status: meta.status === key ? undefined : key })} />
            ))}
          </View>
          <TextInput
            multiline
            maxLength={300}
            value={meta.note ?? ''}
            accessibilityLabel="Nota privada sobre este lugar"
            onChangeText={(note) => updateMeta({ note })}
            placeholder="Qué pedir, quién te lo recomendó, cuándo volver…"
            placeholderTextColor={theme.textMute}
            style={[s.note, { color: theme.text, backgroundColor: theme.fill }]}
          />
          {writeError && <RetryLine text="No pudimos guardar tus cambios" onRetry={() => { void updateMeta({}); }} />}
          <View style={s.ratingRow}>
            <Text style={[s.ratingLabel, { color: theme.textSecondary }]}>{noWidow('Tu calificación')}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((value) => (
                <TouchableOpacity activeOpacity={0.7}
                  key={value}
                  onPress={() => updateMeta({ rating: meta.rating === value ? undefined : value })}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  accessibilityRole="button"
                  accessibilityLabel={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                  accessibilityState={{ selected: value <= (meta.rating ?? 0) }}>
                  <Ionicons name={value <= (meta.rating ?? 0) ? 'star' : 'star-outline'} size={20} color={value <= (meta.rating ?? 0) ? theme.accent : theme.textMute} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Group>

        <GroupLabel>Público</GroupLabel>
        <Group>
          <Row lead={<IconTile icon="chatbubble-outline" color={theme.accent} background={theme.accentSoft} />} title="Escribir una reseña" sub="Se publicará con tu perfil." chevron
            onPress={() => router.push({ pathname: '/resena/[id]', params: { id: patioId } })} accessibilityLabel="Escribir una reseña" />
        </Group>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { marginHorizontal: -Layout.screen },
  navButton: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  done: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  heroBody: { ...Type.body, marginTop: 8 },
  listCard: { marginTop: 16 },
  newRow: { minHeight: 68, paddingHorizontal: Layout.inset, paddingVertical: Layout.row, flexDirection: 'row', alignItems: 'center', gap: Layout.gap },
  newInput: { flex: 1, minWidth: 0, minHeight: 44, padding: 0, fontSize: 16 },
  createButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  create: { fontSize: 15, lineHeight: 20, fontWeight: '700' },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { minHeight: 88, marginTop: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: Radius.control, borderCurve: 'continuous', fontSize: 15, lineHeight: 20, textAlignVertical: 'top' },
  ratingRow: { minHeight: 48, marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' },
  ratingLabel: { fontSize: 15, lineHeight: 20 },
});
