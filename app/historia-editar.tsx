import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Keyboard, KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { PhotoBusy } from '@/components/busy';
import { LoadError, RetryLine } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { NavBar } from '@/components/nav-bar';
import { StoryShape } from '@/components/placeholder';
import { TextButton } from '@/components/text-button';
import { FadeScrollView } from '@/components/top-content-fade';
import { PlacePhotoPermissionError, pickPlacePhoto } from '@/lib/place-photo';
import {
  cleanStory, fetchPlaceStory, isStoryYear, saveStory, STORY_BLOCKS_MAX, STORY_PHOTOS_MAX, STORY_TEXT_MAX, STORY_TOTAL_MAX,
  removeStoryPhotos, uploadStoryPhoto, type StoryBlock,
} from '@/lib/place-story';
import { Layout, Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Escribir la historia del lugar, como Divan y como la página de una lista (Parco, 28 dic 2026):
 * se escribe sobre la página tal como la ve la gente («Desde 1998», el lugar, el texto), sin cajas
 * ni botones de más. Se guarda sola a los 600 ms de dejar de escribir, al salir y al pasar a segundo
 * plano. Abajo, «+ Año» y «+ Foto»; cada uno deja un renglón para seguir escribiendo. Un año que
 * borras se va solo; una foto se quita al tocarla. Topes: 30 bloques, 6 fotos, 2000 letras por
 * párrafo y 8000 en total (el servidor revisa lo mismo, migraciones 20261228190000 y 191000).
 */
type Draft = { key: number; block: StoryBlock; uploading?: string };

const PHOTO_RATIO = 3 / 4;
const TYPING_MS = 600;

export default function PlaceStoryEditor() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = String(Array.isArray(params.id) ? params.id[0] : params.id);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const nextKey = useRef(0);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const draftsRef = useRef<Draft[]>([]);
  const [header, setHeader] = useState<{ title: string; byline: string }>({ title: 'Su historia', byline: '' });
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useRef('');
  const removed = useRef(new Set<string>());
  const saving = useRef<Promise<void>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusKey = useRef<number | null>(null);
  const inputs = useRef(new Map<number, TextInput | null>());

  const wrap = useCallback((block: StoryBlock): Draft => ({ key: nextKey.current++, block }), []);
  const load = useCallback(async () => {
    try {
      const story = await fetchPlaceStory(id);
      const blocks = story?.blocks.length ? story.blocks : [];
      // Siempre termina en un renglón para escribir.
      const list = blocks.at(-1)?.t === 'texto' ? blocks : [...blocks, { t: 'texto', v: '' } as StoryBlock];
      const next = list.map(wrap);
      draftsRef.current = next;
      setDrafts(next);
      saved.current = JSON.stringify(cleanStory(blocks));
      setHeader({
        title: story?.openedYear ? `Desde ${story.openedYear}` : 'Su historia',
        byline: [story?.name, story?.area].filter(Boolean).join(' · '),
      });
      setState('ready');
    } catch { setState('error'); }
  }, [id, wrap]);
  useEffect(() => { void load(); }, [load]);

  // Guarda lo que cambió, una vez a la vez. Una foto que sube no se guarda hasta tener su URL.
  const flush = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const blocks = draftsRef.current.map((draft) => draft.block);
    const next = JSON.stringify(cleanStory(blocks));
    if (next === saved.current) return saving.current;
    saving.current = saving.current.then(async () => {
      if (next === saved.current) return;
      try {
        await saveStory(id, blocks);
        // Lo que quitaste ya no está guardado en ningún lado: se borra el archivo.
        const kept = new Set(blocks.flatMap((block) => (block.t === 'foto' ? [block.url] : [])));
        const gone = [...removed.current].filter((url) => !kept.has(url));
        removed.current.clear();
        void removeStoryPhotos(gone).catch(() => {});
        saved.current = next;
        setSaveFailed(false);
      } catch { setSaveFailed(true); }
    });
    return saving.current;
  }, [id]);
  const change = useCallback((next: Draft[]) => {
    draftsRef.current = next;
    setDrafts(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush(); }, TYPING_MS);
  }, [flush]);

  // Al salir y al pasar a segundo plano, lo último queda guardado.
  useFocusEffect(useCallback(() => () => { void flush(); }, [flush]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => { if (next !== 'active') void flush(); });
    return () => sub.remove();
  }, [flush]);
  useEffect(() => {
    if (focusKey.current === null) return;
    const input = inputs.current.get(focusKey.current);
    focusKey.current = null;
    input?.focus();
  }, [drafts]);

  const update = (key: number, block: StoryBlock) => change(draftsRef.current.map((draft) => (draft.key === key ? { ...draft, block } : draft)));
  const without = (key: number) => change(draftsRef.current.filter((draft) => draft.key !== key));
  const photos = drafts.filter((draft) => draft.block.t === 'foto').length;
  const letters = drafts.reduce((sum, draft) => sum + (draft.block.t === 'texto' ? draft.block.v.length : 0), 0);
  const room = drafts.length < STORY_BLOCKS_MAX - 1;

  // Un año y, debajo, su renglón para escribir; el cursor va al año.
  const addYear = () => {
    if (!room) return;
    const year = wrap({ t: 'anio', v: '' });
    const last = draftsRef.current.at(-1);
    const tail = last?.block.t === 'texto' && !last.block.v.trim() ? draftsRef.current.slice(0, -1) : draftsRef.current;
    focusKey.current = year.key;
    change([...tail, year, wrap({ t: 'texto', v: '' })]);
  };
  const addPhoto = async () => {
    if (!room || photos >= STORY_PHOTOS_MAX) return;
    Keyboard.dismiss();
    try {
      const asset = await pickPlacePhoto('library');
      if (!asset) return;
      const photo = { ...wrap({ t: 'foto', url: '' }), uploading: asset.uri };
      const last = draftsRef.current.at(-1);
      const tail = last?.block.t === 'texto' && !last.block.v.trim() ? draftsRef.current.slice(0, -1) : draftsRef.current;
      change([...tail, photo, wrap({ t: 'texto', v: '' })]);
      try {
        const url = await uploadStoryPhoto(id, asset);
        change(draftsRef.current.map((item) => (item.key === photo.key ? { key: item.key, block: { t: 'foto', url } } : item)));
      } catch {
        change(draftsRef.current.filter((item) => item.key !== photo.key));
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
  const askRemovePhoto = (key: number) => {
    Haptics.selectionAsync().catch(() => {});
    Alert.alert(noWidow('¿Quitar esta foto?'), undefined, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: () => {
        const photo = draftsRef.current.find((item) => item.key === key)?.block;
        if (photo?.t === 'foto' && photo.url) removed.current.add(photo.url);
        without(key);
      } },
    ]);
  };

  const uploading = drafts.some((draft) => draft.uploading);
  const done = () => {
    Keyboard.dismiss();
    const leave = () => { void flush(); if (router.canGoBack()) router.back(); else router.replace('/perfil-editar'); };
    // Una foto a medio subir se perdería: se pregunta, como al descartar.
    if (uploading) {
      Alert.alert(noWidow('Todavía sube una foto'), noWidow('Si sales ahora, esa foto no se guarda.'), [
        { text: 'Esperar', style: 'cancel' }, { text: 'Salir', style: 'destructive', onPress: leave },
      ]);
    } else leave();
  };
  const firstText = drafts.find((draft) => draft.block.t === 'texto')?.key;

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {state === 'loading' ? <View style={[s.pad, s.belowNav]}><Loading label="Cargando tu historia" shape={<StoryShape />} /></View> : state === 'error' ? (
          <View style={[s.flex, s.belowNav, { paddingBottom: insets.bottom }]}><LoadError title="No pudimos cargar tu historia" onRetry={() => { setState('loading'); void load(); }} /></View>
        ) : (
            <FadeScrollView top={insets.top} under={Layout.nav} style={s.flex} contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + Layout.end }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text accessibilityRole="header" style={[s.title, { color: theme.text }]}>{noWidow(header.title)}</Text>
              {!!header.byline && <Text style={[s.byline, { color: theme.textSecondary }]}>{noWidow(header.byline)}</Text>}
              {saveFailed && <RetryLine text="No se guardó tu último cambio" onRetry={() => { void flush(); }} style={s.retry} />}
              <View style={s.blocks}>
                {drafts.map((draft) => {
                  const { block } = draft;
                  if (block.t === 'anio') {
                    const wrong = block.v.length === 4 && !isStoryYear(block.v);
                    return (
                      <TextInput key={draft.key} ref={(input) => { inputs.current.set(draft.key, input); }} value={block.v}
                        onChangeText={(v) => update(draft.key, { t: 'anio', v: v.replace(/\D/g, '').slice(0, 4) })}
                        // Borrado, se va solo.
                        onBlur={() => {
                          const current = draftsRef.current.find((item) => item.key === draft.key)?.block;
                          if (current?.t === 'anio' && !current.v) without(draft.key);
                        }}
                        placeholder="Año" placeholderTextColor={theme.textMute} keyboardType="number-pad" maxLength={4}
                        style={[s.year, { color: wrong ? theme.danger : theme.text }]}
                        accessibilityLabel={wrong ? `Año ${block.v}, no es un año válido` : 'Año'} />
                    );
                  }
                  if (block.t === 'foto') {
                    return (
                      <TouchableOpacity key={draft.key} activeOpacity={Press.control} disabled={!!draft.uploading} onPress={() => askRemovePhoto(draft.key)}
                        accessibilityRole="button" accessibilityLabel="Foto" accessibilityHint="Toca para quitarla" accessibilityState={{ busy: !!draft.uploading }}
                        style={[s.photo, { width, height: Math.round(width * PHOTO_RATIO), backgroundColor: theme.fill }]}>
                        <Image source={{ uri: draft.uploading ?? block.url }} contentFit="cover" cachePolicy="memory-disk" style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
                        {!!draft.uploading && <PhotoBusy />}
                      </TouchableOpacity>
                    );
                  }
                  return (
                    <TextInput key={draft.key} ref={(input) => { inputs.current.set(draft.key, input); }} value={block.v}
                      onChangeText={(v) => {
                        const others = letters - block.v.length;
                        update(draft.key, { t: 'texto', v: v.slice(0, Math.min(STORY_TEXT_MAX, STORY_TOTAL_MAX - others)) });
                      }}
                      placeholder={draft.key === firstText ? 'Cuéntala como se la contarías a alguien.' : 'Escribe aquí…'}
                      placeholderTextColor={theme.textMute} multiline scrollEnabled={false} textAlignVertical="top"
                      style={[s.text, { color: theme.text }]} accessibilityLabel="Tu historia" />
                  );
                })}
              </View>
              <View style={s.adds}>
                {room && <TextButton label="Año" icon="add" size={15} onPress={addYear} accessibilityLabel="Agregar un año" />}
                {room && photos < STORY_PHOTOS_MAX && <TextButton label="Foto" icon="add" size={15} onPress={() => { void addPhoto(); }} accessibilityLabel="Agregar una foto" />}
              </View>
            </FadeScrollView>
        )}
        <NavBar floating onBack={done} right={state === 'ready' ? <TextButton label="Listo" tone="accent" onPress={done} /> : undefined} />
      </KeyboardAvoidingView>
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  belowNav: { paddingTop: Layout.nav },
  pad: { paddingHorizontal: Layout.screen },
  scroll: { paddingHorizontal: Layout.screen },
  title: { ...Type.story, marginTop: 4 },
  byline: { ...Type.note, marginTop: 4 },
  retry: { marginTop: 12 },
  blocks: { marginTop: 12 },
  year: { ...Type.storySection, marginTop: 24, padding: 0 },
  text: { ...Type.headline, fontWeight: '400', marginTop: 12, padding: 0, minHeight: 44 },
  photo: { marginTop: 24, marginHorizontal: -Layout.screen, overflow: 'hidden' },
  adds: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, rowGap: 8, marginTop: 24 },
});
