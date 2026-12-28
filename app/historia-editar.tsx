import { usePreventRemove } from '@react-navigation/native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { PhotoBusy } from '@/components/busy';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { NavBar } from '@/components/nav-bar';
import { StoryShape } from '@/components/placeholder';
import { TextButton } from '@/components/text-button';
import { PlacePhotoPermissionError, pickPlacePhoto } from '@/lib/place-photo';
import { cleanStory, fetchPlaceStory, saveStory, STORY_BLOCKS_MAX, STORY_TEXT_MAX, uploadStoryPhoto, type StoryBlock } from '@/lib/place-story';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Escribir la historia del lugar (Parco y Jev, 28 dic 2026; `lib/place-story.ts`): una nota que se
 * escribe de corrido y, si quieres, años como subtítulos y fotos en medio. Se abre desde «Editar mi
 * negocio» y se ve en la ficha al tocar «Abrió en». Opcional: nunca se pide en el alta ni en Hoy.
 */
type Draft = { key: number; block: StoryBlock; uploading?: string };

const PHOTO_RATIO = 3 / 4;

export default function PlaceStoryEditor() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = String(Array.isArray(params.id) ? params.id[0] : params.id);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const navigation = useNavigation();
  const nextKey = useRef(0);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [saved, setSaved] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saving, setSaving] = useState(false);
  const leaving = useRef(false);

  const wrap = useCallback((block: StoryBlock): Draft => ({ key: nextKey.current++, block }), []);
  const load = useCallback(async () => {
    try {
      const story = await fetchPlaceStory(id);
      const blocks = story?.blocks.length ? story.blocks : [{ t: 'texto', v: '' } as StoryBlock];
      setDrafts(blocks.map(wrap));
      setSaved(JSON.stringify(cleanStory(story?.blocks ?? [])));
      setState('ready');
    } catch { setState('error'); }
  }, [id, wrap]);
  useEffect(() => { void load(); }, [load]);

  const uploading = drafts.some((draft) => draft.uploading);
  const dirty = state === 'ready' && JSON.stringify(cleanStory(drafts.map((draft) => draft.block))) !== saved;
  usePreventRemove(dirty && !leaving.current, ({ data }) => {
    Alert.alert('¿Descartar cambios?', 'Hiciste cambios que no has guardado. Si sales, se pierden.', [
      { text: 'Seguir editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const update = (key: number, block: StoryBlock) => setDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, block } : draft)));
  const remove = (key: number) => setDrafts((current) => current.filter((draft) => draft.key !== key));
  const add = (block: StoryBlock) => setDrafts((current) => (current.length >= STORY_BLOCKS_MAX ? current : [...current, wrap(block)]));

  const addPhoto = async () => {
    if (drafts.length >= STORY_BLOCKS_MAX) return;
    try {
      const asset = await pickPlacePhoto('library');
      if (!asset) return;
      const draft = { ...wrap({ t: 'foto', url: '' }), uploading: asset.uri };
      setDrafts((current) => [...current, draft]);
      try {
        const url = await uploadStoryPhoto(id, asset);
        setDrafts((current) => current.map((item) => (item.key === draft.key ? { key: item.key, block: { t: 'foto', url } } : item)));
      } catch {
        setDrafts((current) => current.filter((item) => item.key !== draft.key));
        Alert.alert(noWidow('No pudimos subir la foto'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
      }
    } catch (error) {
      if (error instanceof PlacePhotoPermissionError) {
        Alert.alert(noWidow('Patio no tiene acceso a tus fotos'), noWidow('Puedes darle permiso en Ajustes.'), [
          { text: 'Ahora no', style: 'cancel' }, { text: 'Abrir Ajustes', onPress: () => { Linking.openSettings().catch(() => {}); } },
        ]);
      }
    }
  };

  const save = async () => {
    if (saving || uploading) return;
    setSaving(true);
    try {
      await saveStory(id, drafts.map((draft) => draft.block));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      leaving.current = true;
      setSaved(JSON.stringify(cleanStory(drafts.map((draft) => draft.block))));
      if (router.canGoBack()) router.back();
    } catch {
      Alert.alert(noWidow('No pudimos guardar tu historia'), noWidow('Tus cambios siguen aquí. Revisa tu conexión e inténtalo otra vez.'));
    } finally { setSaving(false); }
  };

  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/perfil-editar'); };
  const full = drafts.length >= STORY_BLOCKS_MAX;

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Tu historia" onBack={back} />
      {state === 'loading' ? <View style={s.pad}><Loading label="Cargando tu historia" shape={<StoryShape />} /></View> : state === 'error' ? (
        <LoadError title="No pudimos cargar tu historia" onRetry={() => { setState('loading'); void load(); }} />
      ) : (
        <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView style={s.flex} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[s.help, { color: theme.textSecondary }]}>{noWidow('Cuéntala como se la contarías a alguien. Si quieres, sepárala por años y agrega fotos.')}</Text>
            {drafts.map((draft) => {
              const { block } = draft;
              if (block.t === 'anio') {
                return (
                  <View key={draft.key} style={s.yearRow}>
                    <TextInput value={block.v} onChangeText={(v) => update(draft.key, { t: 'anio', v: v.replace(/\D/g, '').slice(0, 4) })}
                      placeholder="Año" placeholderTextColor={theme.textMute} keyboardType="number-pad" maxLength={4}
                      style={[s.year, { color: theme.text }]} accessibilityLabel="Año" />
                    <TextButton label="Quitar" tone="danger" size={15} onPress={() => remove(draft.key)} accessibilityLabel={`Quitar el año ${block.v}`} />
                  </View>
                );
              }
              if (block.t === 'foto') {
                return (
                  <View key={draft.key} style={s.photoBlock}>
                    <View style={[s.photo, { width, height: Math.round(width * PHOTO_RATIO), backgroundColor: theme.fill }]}>
                      <Image source={{ uri: draft.uploading ?? block.url }} contentFit="cover" style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
                      {!!draft.uploading && <PhotoBusy />}
                    </View>
                    {!draft.uploading && <TextButton label="Quitar foto" tone="danger" size={15} style={s.photoAction} onPress={() => remove(draft.key)} />}
                  </View>
                );
              }
              return (
                <TextInput key={draft.key} value={block.v} onChangeText={(v) => update(draft.key, { t: 'texto', v: v.slice(0, STORY_TEXT_MAX) })}
                  placeholder="Escribe aquí…" placeholderTextColor={theme.textMute} multiline scrollEnabled={false} textAlignVertical="top"
                  style={[s.text, { color: theme.text }]} accessibilityLabel="Tu historia" />
              );
            })}
            {!full && (
              <View style={s.adds}>
                <TextButton label="Año" icon="add" tone="neutral" size={15} onPress={() => add({ t: 'anio', v: '' })} accessibilityLabel="Agregar un año" />
                <TextButton label="Texto" icon="add" tone="neutral" size={15} onPress={() => add({ t: 'texto', v: '' })} accessibilityLabel="Agregar texto" />
                <TextButton label="Foto" icon="add" tone="neutral" size={15} onPress={() => { void addPhoto(); }} accessibilityLabel="Agregar una foto" />
              </View>
            )}
          </ScrollView>
          <ActionBar>
            <Button label={uploading ? 'Subiendo foto' : 'Guardar'} busy={saving} disabled={!dirty || uploading} onPress={() => { void save(); }} />
          </ActionBar>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  pad: { paddingHorizontal: Layout.screen },
  scroll: { paddingHorizontal: Layout.screen, paddingBottom: Layout.end },
  help: { ...Type.body, marginTop: 4 },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, gap: 12 },
  year: { ...Type.section, flex: 1, padding: 0 },
  text: { ...Type.headline, fontWeight: '400', marginTop: 12, padding: 0, minHeight: 44 },
  photoBlock: { marginTop: 24 },
  photo: { marginHorizontal: -Layout.screen, overflow: 'hidden' },
  photoAction: { marginTop: 8, alignSelf: 'flex-start' },
  adds: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, rowGap: 8, marginTop: 24 },
});
