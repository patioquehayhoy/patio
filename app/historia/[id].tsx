import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizedPhoto } from '@/lib/photo-size';
import { BackLight } from '@/components/back-light';
import { noteParagraphs } from '@/components/clamped-note';
import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { NavBar } from '@/components/nav-bar';
import { StoryShape } from '@/components/placeholder';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { FadeScrollView } from '@/components/top-content-fade';
import { fetchPlaceStory, type PlaceStory } from '@/lib/place-story';
import { Layout, Motion, Type, useTheme } from '@/lib/theme';
import { headline, noWidow } from '@/lib/typography';

/**
 * La historia del lugar, como una nota (Parco y Jev, 28 dic 2026; `lib/place-story.ts`): se abre
 * desde «Abrió en» de la ficha y entra desde la derecha, como una lista. Arriba «Desde 1998» y el
 * lugar; luego lo que escribió el negocio, con sus años como subtítulos y sus fotos de orilla a
 * orilla, sin esquinas, como las fotos de un perfil.
 */
export default function PlaceStoryScreen() {
  return <PushScreen><PlaceStoryPage /></PushScreen>;
}

// Las fotos en 4:3, de orilla a orilla.
const PHOTO_RATIO = 3 / 4;

function PlaceStoryPage() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = String(Array.isArray(params.id) ? params.id[0] : params.id);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pushBack = usePushBack();
  const [story, setStory] = useState<PlaceStory | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading');
  const [openedAt] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const found = await fetchPlaceStory(id);
      if (!found || !found.blocks.length) { setState('missing'); return; }
      setStory(found);
      setState('ready');
    } catch { setState('error'); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);

  const back = () => { if (pushBack) pushBack(); else if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const title = story?.openedYear ? `Desde ${story.openedYear}` : 'Su historia';
  const byline = [story?.name, story?.area].filter(Boolean).join(' · ');

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <View style={s.fill}>
      {state === 'loading' ? <View style={s.state}><Loading label="Cargando la historia" shape={<StoryShape />} since={openedAt} /></View> : state === 'error' ? (
        <View style={[s.state, { paddingBottom: insets.bottom }]}><LoadError title="No pudimos cargar la historia" onRetry={() => { setState('loading'); void load(); }} /></View>
      ) : state === 'missing' || !story ? (
        <View style={[s.state, { paddingBottom: insets.bottom }]}><EmptyState icon="book-outline" title="Este lugar todavía no cuenta su historia." /></View>
      ) : (
        <FadeScrollView top={insets.top} under={Layout.nav} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}>
          <Text accessibilityRole="header" style={[s.title, { color: theme.text }]}>{headline(title)}</Text>
          {!!byline && <Text style={[s.byline, { color: theme.textSecondary }]}>{noWidow(byline)}</Text>}
          <View style={s.blocks}>
            {story.blocks.map((block, index) => {
              if (block.t === 'anio') return <Text key={index} accessibilityRole="header" style={[s.year, { color: theme.text }]}>{block.v}</Text>;
              if (block.t === 'foto') {
                return <Image key={index} source={{ uri: sizedPhoto(block.url, width) }} contentFit="cover" cachePolicy="memory-disk" transition={Motion.ms} accessibilityIgnoresInvertColors
                  style={[s.photo, { width, height: Math.round(width * PHOTO_RATIO), backgroundColor: theme.fill }]} />;
              }
              return noteParagraphs(block.v).map((paragraph, at) => (
                <Text key={`${index}-${at}`} style={[s.paragraph, { color: theme.text }]}>{noWidow(paragraph)}</Text>
              ));
            })}
          </View>
        </FadeScrollView>
      )}
      <NavBar floating onBack={back} />
      </View>
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  // La envoltura llega a las orillas; el margen lo pone el contenido.
  fill: { flex: 1, marginHorizontal: -Layout.screen },
  state: { flex: 1, paddingTop: Layout.nav, paddingHorizontal: Layout.screen },
  title: { ...Type.story, marginTop: 4 },
  byline: { ...Type.note, marginTop: 4 },
  blocks: { marginTop: 12 },
  year: { ...Type.storySection, marginTop: 24 },
  paragraph: { ...Type.headline, fontWeight: '400', marginTop: 12 },
  photo: { marginTop: 24, marginHorizontal: -Layout.screen },
});
