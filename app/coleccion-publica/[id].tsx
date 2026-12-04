import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { AvatarCircle } from '@/components/avatar-circle';
import { Group, Row, Tile } from '@/components/group';
import { PlaceIcon } from '@/components/place-icon';
import { NavBar } from '@/components/nav-bar';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContentSafetyMenu } from '@/components/content-safety-menu';
import { supabase } from '@/lib/supabase';
import { IconSize, Layout, Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { DEMO_ME, demoList, isDemoProfileId } from '@/lib/demo-community';
import { fetchPublicFonditas, getPatioById, type Patio } from '@/lib/patios';
import { PlaceName, PlaceNote, PlaceRow, usePlaceActions } from '@/components/place-list';
import { getReviewsByAuthor, type AuthorReview } from '@/lib/ratings';
import { demoReviewsByAuthor } from '@/lib/controllers/usePatioDetailController';
import { track } from '@/lib/analytics';

type Collection = { id: string; title: string; description: string; owner_id: string };
// Cada lugar con lo que escribió quien armó la lista (o, si no escribió, su reseña de ahí).
type Place = { id: string; nombre: string; note?: string; patio?: Patio | null };
type LoadState = 'loading' | 'ready' | 'missing' | 'error';

function placeNote(listNote: string | null | undefined, review: AuthorReview | undefined): string | undefined {
  const own = listNote?.trim();
  if (own) return own;
  const said = review?.note?.trim();
  return said ? said : undefined;
}

// Entra desde la derecha y regresa deslizando (components/push-screen).
export default function PublicCollectionScreen() {
  return <PushScreen><PublicCollection /></PushScreen>;
}

function PublicCollection() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [item, setItem] = useState<Collection | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  // Quien la armó va chico y en gris bajo el título: ya sabes que estás en su lista. Tocar
  // su nombre abre su perfil, y ahí se le sigue (Parco, 3 dic 2026).
  const [ownerName, setOwnerName] = useState('');
  const [ownerAvatar, setOwnerAvatar] = useState<string | undefined>();
  const [own, setOwn] = useState(false);
  const [state, setState] = useState<LoadState>('loading');
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setState('loading');
    setItem(null);
    setPlaces([]);
    setOwnerName('');
    setOwn(false);
    try {
      if (!id) { setState('missing'); return; }
      // Lista de ejemplo (solo en desarrollo, lib/demo-community).
      if (isDemoProfileId(id)) {
        const list = demoList(id);
        if (!list) { setState('missing'); return; }
        setItem({ id: list.id, title: list.title, description: list.description, owner_id: list.ownerId });
        const reviews = new Map(demoReviewsByAuthor(list.ownerId).map((review) => [review.placeId, review]));
        setPlaces(list.placeIds.flatMap((placeId) => {
          const place = getPatioById(placeId);
          return place ? [{ id: place.id, nombre: place.name, patio: place, note: placeNote(list.notes?.[placeId], reviews.get(placeId)) }] : [];
        }));
        setOwnerName(list.ownerName);
        setOwn(list.ownerId === DEMO_ME.id);
        setState('ready');
        return;
      }
      const [collection, rows, auth] = await Promise.all([
        supabase.from('collections').select('id,title,description,owner_id').eq('id', id).maybeSingle(),
        supabase.from('collection_places').select('negocio_id,sort_order,note,negocios(id,nombre,categorias)').eq('collection_id', id).order('sort_order'),
        supabase.auth.getUser(),
      ]);
      if (request !== requestRef.current) return;
      if (collection.error || rows.error) throw new Error('Collection unavailable');
      if (!collection.data) { setState('missing'); return; }
      const user = auth.data.user;
      const [owner, authorReviews, patios] = await Promise.all([
        supabase.from('user_profiles').select('display_name,avatar_url').eq('user_id', collection.data.owner_id).maybeSingle(),
        getReviewsByAuthor(collection.data.owner_id).catch(() => [] as AuthorReview[]),
        fetchPublicFonditas().catch(() => [] as Patio[]),
      ]);
      if (request !== requestRef.current) return;
      setOwnerName(owner.data?.display_name?.trim() ?? '');
      setOwnerAvatar(owner.data?.avatar_url ?? undefined);
      setItem(collection.data);
      const reviews = new Map(authorReviews.map((review) => [review.placeId, review]));
      const byId = new Map(patios.map((patio) => [patio.id, patio]));
      setPlaces((rows.data ?? []).flatMap((row: any): Place[] => {
        const place = Array.isArray(row.negocios) ? row.negocios[0] : row.negocios;
        return place ? [{ id: place.id, nombre: place.nombre, patio: byId.get(place.id) ?? null, note: placeNote(row.note, reviews.get(place.id)) }] : [];
      }));
      setOwn(user?.id === collection.data.owner_id);
      setState('ready');
    } catch {
      if (request === requestRef.current) setState('error');
    }
  }, [id]);

  useFocusEffect(useCallback(() => {
    void load();
    return () => { requestRef.current += 1; };
  }, [load]));

  const share = async () => {
    if (!item) return;
    try {
      await Share.share({ message: `${item.title}\npatio://coleccion-publica/${item.id}` });
      track('list_shared', { from: 'de_otra_persona', places: places.length });
    } catch {
      Alert.alert(noWidow('No se pudo compartir'), noWidow('Inténtalo otra vez.'));
    }
  };
  const pushBack = usePushBack();
  const back = () => { if (pushBack) pushBack(); else if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const blocked = () => { requestRef.current += 1; setItem(null); setPlaces([]); setState('missing'); };
  const openAuthor = () => { if (item) router.push({ pathname: '/foodie/[id]', params: { id: item.owner_id, ...(ownerName ? { name: ownerName } : {}) } }); };
  const placeActions = usePlaceActions();

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar onBack={back} style={s.nav} right={item ? (
        <View style={s.navActions}>
          <TouchableOpacity activeOpacity={0.7} style={s.navButton} accessibilityRole="button" accessibilityLabel="Compartir lista" onPress={share}><Ionicons name="arrow-redo-outline" size={20} color={theme.text} /></TouchableOpacity>
          {!own && <ContentSafetyMenu targetType="collection" targetId={item.id} authorId={item.owner_id} onBlocked={blocked} />}
        </View>
      ) : undefined} />
      {state === 'loading' ? <ActivityIndicator style={s.feedback} color={theme.textSecondary} accessibilityLabel="Cargando lista" /> : state !== 'ready' ? (
        state === 'error'
          ? <LoadError title="No pudimos cargar esta lista" onRetry={() => { void load(); }} />
          : <EmptyState icon="list-outline" title="Esta lista no está disponible" />
      ) : item && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }}>
          <Text style={[s.title, { color: theme.text }]}>{noWidow(item.title)}</Text>
          <TouchableOpacity activeOpacity={Press.control} style={s.author} hitSlop={AUTHOR_SLOP} onPress={openAuthor} accessibilityRole="link"
            accessibilityLabel={ownerName ? `De ${ownerName}. Ver su perfil` : 'Ver el perfil de quien la armó'}>
            <AvatarCircle name={ownerName || '?'} avatarUrl={ownerAvatar} size={IconSize.control} backgroundColor={theme.fill} textColor={theme.textSecondary} />
            <Text style={[s.authorName, { color: theme.textSecondary }]} allowFontScaling>{noWidow(ownerName || 'Quien la armó')}</Text>
          </TouchableOpacity>
          {!!item.description && <Text style={[s.desc, { color: theme.text }]}>{noWidow(item.description)}</Text>}
          {/* Los lugares, en la caja y la fila de toda la app: nombre, una línea gris y la
              nota de quien la armó. */}
          {!!places.length && (
            <Group style={s.places}>
              {places.map((place) => place.patio ? (
                <PlaceRow key={place.id} patio={place.patio} note={place.note} inList actions={placeActions} onPress={() => router.push(`/patio/${place.id}`)} />
              ) : (
                <Row key={place.id} top lead={<Tile><PlaceIcon size={IconSize.tile} color={theme.textSecondary} /></Tile>}
                  accessibilityLabel={[`Abrir ${place.nombre}`, place.note ? `Nota: ${place.note}` : ''].filter(Boolean).join('. ')} onPress={() => router.push(`/patio/${place.id}`)}>
                  <PlaceName name={place.nombre} />
                  {!!place.note && <PlaceNote note={place.note} />}
                </Row>
              ))}
            </Group>
          )}
          {!places.length && <Text style={[s.empty, { color: theme.textSecondary }]}>{noWidow('Esta lista todavía no tiene lugares disponibles.')}</Text>}
        </ScrollView>
      )}
      {placeActions.element}
    </View>
  );
}

// El nombre mide 20 de alto: el toque llega a 44 sin mover nada.
const AUTHOR_SLOP = { top: 12, bottom: 12 };

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { marginHorizontal: -Layout.screen },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feedback: { alignItems: 'center', marginTop: 48 },
  title: { ...Type.screen, marginTop: 4 },
  // Quien la armó, como en la referencia: su círculo de 20 y su nombre en gris, a 8.
  author: { alignSelf: 'flex-start', maxWidth: '100%', marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  authorName: { ...Type.body, flexShrink: 1 },
  desc: { ...Type.body, marginTop: 12 },
  places: { marginTop: 24 },
  empty: { ...Type.body, marginTop: 24 },
});
