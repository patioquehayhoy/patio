import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { CompactButton } from '@/components/compact-button';
import { AvatarCircle } from '@/components/avatar-circle';
import { Group, Row, Tile } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { PlaceIcon } from '@/components/place-icon';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContentSafetyMenu } from '@/components/content-safety-menu';
import { followProfile, getFollowStatus, unfollowProfile, type FollowStatus } from '@/lib/profile-privacy';
import { supabase } from '@/lib/supabase';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { DEMO_ME, demoList, isDemoFollowing, isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { fetchPublicFonditas, getPatioById, type Patio } from '@/lib/patios';
import { PlaceRow, usePlaceActions } from '@/components/place-list';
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
  // Se sigue a la persona que armó la lista, como en Instagram se sigue la
  // cuenta y no cada publicación: sus listas viven en su perfil.
  const [ownerName, setOwnerName] = useState('');
  const [follow, setFollow] = useState<FollowStatus>('none');
  // «Seguir» solo si no la seguías al abrir, como el autor de una publicación en Instagram:
  // si ya la sigues no se repite el «Siguiendo» de su perfil (Parco, 3 dic 2026: redundancia).
  const [offerFollow, setOfferFollow] = useState(false);
  const [own, setOwn] = useState(false);
  const [state, setState] = useState<LoadState>('loading');
  const [saving, setSaving] = useState(false);
  const requestRef = useRef(0);
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setState('loading');
    setItem(null);
    setPlaces([]);
    setOwnerName('');
    setFollow('none');
    setOfferFollow(false);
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
        setFollow(isDemoFollowing(list.ownerId) ? 'accepted' : 'none');
        setOfferFollow(!isDemoFollowing(list.ownerId));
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
      const [owner, relation, authorReviews, patios] = await Promise.all([
        supabase.from('user_profiles').select('display_name').eq('user_id', collection.data.owner_id).maybeSingle(),
        getFollowStatus(collection.data.owner_id),
        getReviewsByAuthor(collection.data.owner_id).catch(() => [] as AuthorReview[]),
        fetchPublicFonditas().catch(() => [] as Patio[]),
      ]);
      if (request !== requestRef.current) return;
      setOwnerName(owner.data?.display_name?.trim() ?? '');
      setFollow(relation);
      setOfferFollow(relation === 'none');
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

  const toggleFollow = async () => {
    if (!item || own || savingRef.current) return;
    if (isDemoProfileId(item.id)) {
      setDemoFollow({ userId: item.owner_id, name: ownerName }, follow === 'none');
      setFollow(follow === 'none' ? 'accepted' : 'none');
      return;
    }
    savingRef.current = true;
    setSaving(true);
    const request = requestRef.current;
    try {
      const { data, error } = await supabase.auth.getUser();
      if (request !== requestRef.current) return;
      if (!data.user || data.user.is_anonymous) {
        router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/coleccion-publica/${id}` } });
        return;
      }
      if (error) throw error;
      if (follow === 'none') {
        const next = await followProfile(item.owner_id);
        if (request === requestRef.current) setFollow(next);
      } else {
        await unfollowProfile(item.owner_id);
        if (request === requestRef.current) setFollow('none');
      }
    } catch {
      if (request === requestRef.current) Alert.alert(noWidow('No se pudo actualizar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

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
  const blocked = () => { requestRef.current += 1; setItem(null); setPlaces([]); setFollow('none'); setState('missing'); };
  const placeActions = usePlaceActions();
  const firstName = ownerName.split(/\s+/)[0] ?? '';
  const followLabel = follow === 'accepted' ? 'Siguiendo' : follow === 'pending' ? 'Solicitado' : firstName ? `Seguir a ${firstName}` : 'Seguir';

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
          {!!item.description && <Text style={[s.desc, { color: theme.textSecondary }]}>{noWidow(item.description)}</Text>}
          {/* Quién la armó en un renglón (como el autor de una publicación): tocarlo abre su
              perfil; a la derecha, «Seguir» si todavía no la sigues. La misma foto gris del perfil. */}
          <View style={s.byline}>
            <TouchableOpacity activeOpacity={0.7} style={s.author} accessibilityRole="link" accessibilityLabel={ownerName ? `Ver perfil de ${ownerName}` : 'Ver perfil de quien la armó'}
              onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: item.owner_id, ...(ownerName ? { name: ownerName } : {}) } })}>
              <AvatarCircle name={ownerName || '?'} size={32} backgroundColor={theme.fill} textColor={theme.textSecondary} />
              <Text style={[s.authorName, { color: theme.text }]} numberOfLines={1}>{ownerName || 'Quien la armó'}</Text>
            </TouchableOpacity>
            {!own && offerFollow && <CompactButton tone={follow === 'none' ? 'accent' : 'neutral'} label={followLabel} busy={saving} selected={follow !== 'none'} onPress={toggleFollow}
              accessibilityLabel={follow === 'accepted' ? `Dejar de seguir a ${ownerName || 'esta persona'}` : follow === 'pending' ? 'Retirar solicitud para seguir' : `Seguir a ${ownerName || 'esta persona'}`} />}
          </View>
          {/* Sin «Lugares 3» encima: la fila del perfil ya dijo cuántos y aquí se ven. */}
          {!!places.length && (
            <Group style={s.places}>
              {places.map((place) => place.patio ? (
                <PlaceRow key={place.id} patio={place.patio} note={place.note} actions={placeActions} onPress={() => router.push(`/patio/${place.id}`)} />
              ) : (
                <Row key={place.id} lead={<Tile><PlaceIcon size={22} color={theme.textSecondary} /></Tile>} title={place.nombre} strong sub={place.note ? `«${place.note}»` : undefined} chevron accessibilityLabel={`Abrir ${place.nombre}`} onPress={() => router.push(`/patio/${place.id}`)} />
              ))}
            </Group>
          )}
          {!places.length && <Text style={[s.desc, { color: theme.textSecondary }]}>{noWidow('Esta lista todavía no tiene lugares disponibles.')}</Text>}
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { marginHorizontal: -Layout.screen },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feedback: { alignItems: 'center', marginTop: 48 },
  title: { ...Type.screen, marginTop: 4 },
  desc: { ...Type.body, marginTop: 8 },
  byline: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  author: { flex: 1, minWidth: 0, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  authorName: { flexShrink: 1, fontSize: 15, lineHeight: 20, fontWeight: '700' },
  places: { marginTop: 24 },
});
