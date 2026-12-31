import { BackLight } from '@/components/back-light';
import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { AvatarCircle } from '@/components/avatar-circle';
import { Group, Row, Tile } from '@/components/group';
import { PlaceIcon } from '@/components/place-icon';
import { NavBar } from '@/components/nav-bar';
import { PushScreen, usePushBack } from '@/components/push-screen';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClampedNote } from '@/components/clamped-note';
import { ContentSafetyMenu } from '@/components/content-safety-menu';
import { FriendsLine } from '@/components/friend-faces';
import { GlassIcon } from '@/components/glass-icon';
import { Toast } from '@/components/toast';
import { friendsAcross, friendsNames, refreshFriendsByPlace, useFriendsByPlace } from '@/lib/friends-by-place';
import { supabase } from '@/lib/supabase';
import { IconSize, Layout, Press, Type, useTheme } from '@/lib/theme';
import { headline, noWidow } from '@/lib/typography';
import { DEMO_ME, demoList, isDemoProfileId } from '@/lib/demo-community';
import { fetchPublicFonditas, getPatioById, type Patio } from '@/lib/patios';
import { PlaceName, PlaceNote, PlaceRow, usePlaceActions } from '@/components/place-list';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { FadeScrollView } from '@/components/top-content-fade';
import { getReviewsByAuthor, type AuthorReview } from '@/lib/ratings';
import { demoReviewsByAuthor } from '@/lib/controllers/usePatioDetailController';
import { track } from '@/lib/analytics';
import { forgetSavedList, isListSaved, openSharedList, refreshSavedList, savesLine, setListSaved, type SharedList } from '@/lib/saved-lists';

type Collection = Pick<SharedList, 'id' | 'ref' | 'link' | 'title' | 'description' | 'ownerId' | 'saves'>;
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
  const [saved, setSaved] = useState(false);
  // Al guardarla, un aviso dice a dónde fue (Parco, 22 dic 2026: «no se sabe qué hace… ¿se guarda
  // en…?»): el mismo de cuando sigues un lugar. Se va al cerrarlo o al desplazarte.
  const [savedToast, setSavedToast] = useState(false);
  const toastScrollY = useRef<number | null>(null);
  // Gente que sigues y que sigue estos lugares, para el renglón del autor (16 dic 2026).
  const allFriends = useFriendsByPlace();
  const placeIds = useMemo(() => places.map((place) => place.id), [places]);
  const friends = useMemo(() => friendsAcross(allFriends, placeIds), [allFriends, placeIds]);
  useEffect(() => { if (placeIds.length) void refreshFriendsByPlace(); }, [placeIds.length]);
  const requestRef = useRef(0);
  const openedRef = useRef<string | null>(null);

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
        const saved = await isListSaved(list.id);
        if (request !== requestRef.current) return;
        setSaved(saved);
        setItem({ id: list.id, ref: list.id, link: null, title: list.title, description: list.description, ownerId: list.ownerId, saves: list.saves ?? null });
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
      // Con enlace, solo se abre con su código; el servidor también revisa los bloqueos (12 dic 2026).
      const [list, auth] = await Promise.all([openSharedList(id), supabase.auth.getUser()]);
      if (request !== requestRef.current) return;
      if (!list) { void forgetSavedList(id).catch(() => {}); setState('missing'); return; }
      const [authorReviews, patios, savedHere] = await Promise.all([
        getReviewsByAuthor(list.ownerId).catch(() => [] as AuthorReview[]),
        fetchPublicFonditas().catch(() => [] as Patio[]),
        isListSaved(list.id),
      ]);
      if (request !== requestRef.current) return;
      const mine = auth.data.user?.id === list.ownerId;
      setOwnerName(list.ownerName);
      setOwnerAvatar(list.ownerAvatar);
      setItem(list);
      setSaved(savedHere);
      const reviews = new Map(authorReviews.map((review) => [review.placeId, review]));
      const byId = new Map(patios.map((patio) => [patio.id, patio]));
      setPlaces(list.places.map((place) => ({ id: place.id, nombre: place.nombre, patio: byId.get(place.id) ?? null, note: placeNote(place.note, reviews.get(place.id)) })));
      setOwn(mine);
      if (savedHere) void refreshSavedList({ id: list.id, ref: list.ref, title: list.title, ownerId: list.ownerId, ownerName: list.ownerName, count: list.places.length, placeIds: list.places.map((place) => place.id) }).catch(() => {});
      if (!mine && openedRef.current !== list.id) { openedRef.current = list.id; track('list_opened', { places: list.places.length }); }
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
      await Share.share({ message: `${item.title}\n${item.link ?? `patio://coleccion-publica/${item.ref}`}` });
      track('list_shared', { from: 'de_otra_persona', places: places.length });
    } catch {
      Alert.alert(noWidow('No pudimos compartir'), noWidow('Inténtalo otra vez.'));
    }
  };
  const pushBack = usePushBack();
  const back = () => { if (pushBack) pushBack(); else if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const blocked = () => { requestRef.current += 1; setItem(null); setPlaces([]); setState('missing'); };
  const openAuthor = () => { if (item) router.push({ pathname: '/foodie/[id]', params: { id: item.ownerId, ...(ownerName ? { name: ownerName } : {}) } }); };
  const placeActions = usePlaceActions();
  // Guardar no pide cuenta: queda en el teléfono y, con cuenta, en el servidor.
  const toggleSaved = async () => {
    if (!item) return;
    const next = !saved;
    setSaved(next);
    toastScrollY.current = null;
    setSavedToast(next);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await setListSaved({ id: item.id, ref: item.ref, title: item.title, ownerId: item.ownerId, ownerName, count: places.length, placeIds }, next);
    } catch {
      setSaved(!next);
      setSavedToast(false);
      Alert.alert(noWidow(next ? 'No pudimos guardar la lista' : 'No pudimos quitar la lista'), noWidow('Inténtalo otra vez.'));
    }
  };

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <View style={s.fill}>
      {state === 'loading' ? <View style={s.state}><Loading label="Cargando lista" shape={<ListShape rows={5} label={false} />} style={s.places} /></View> : state !== 'ready' ? (
        state === 'error'
          ? <View style={[s.state, { paddingBottom: insets.bottom }]}><LoadError title="No pudimos cargar esta lista" onRetry={() => { void load(); }} /></View>
          : <View style={[s.state, { paddingBottom: insets.bottom }]}><EmptyState icon="list-outline" title="Esta lista no está disponible" /></View>
      ) : item && (
        <FadeScrollView top={insets.top} under={Layout.nav} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }} scrollEventThrottle={16}
          onScroll={savedToast ? (event) => {
            const y = event.nativeEvent.contentOffset.y;
            if (toastScrollY.current === null) toastScrollY.current = y;
            else if (Math.abs(y - toastScrollY.current) > 48) setSavedToast(false);
          } : undefined}>
          <Text style={[s.title, { color: theme.text }]} accessibilityRole="header">{headline(item.title)}</Text>
          {/* Lo que escribió, como texto de nota (17/22): una frase o toda una nota, en párrafos; pasando
              de seis renglones, «… más» la abre ahí mismo (Parco, 25 dic 2026). */}
          {!!item.description && <ClampedNote text={item.description} lines={6} style={[s.desc, { color: theme.text }]} containerStyle={s.descBox} />}
          {/* Un renglón: quien la armó a la izquierda y, a la derecha, gente que sigues y que
              sigue estos lugares (16 dic 2026). En la tuya, cuántos la guardaron: nunca quién. */}
          <View style={s.byline}>
            <TouchableOpacity activeOpacity={Press.control} style={s.author} hitSlop={AUTHOR_SLOP} onPress={openAuthor} accessibilityRole="link"
              accessibilityLabel={ownerName ? `De ${ownerName}. Ver su perfil` : 'Ver el perfil de quien la armó'}>
              <AvatarCircle name={ownerName || '?'} avatarUrl={ownerAvatar} size={IconSize.control} backgroundColor={theme.fill} textColor={theme.textSecondary} />
              <Text style={[s.authorName, { color: theme.textSecondary }]} allowFontScaling>{noWidow(ownerName || 'Quien la armó')}</Text>
            </TouchableOpacity>
            {own
              ? !!savesLine(item.saves) && <Text style={[s.saves, { color: theme.textSecondary }]} allowFontScaling>{noWidow(savesLine(item.saves)!)}</Text>
              : <FriendsLine friends={friends} text={friendsNames(friends)} placeIds={placeIds} about={item.title} style={s.friends} />}
          </View>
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
        </FadeScrollView>
      )}
      <NavBar floating onBack={back} right={item ? (
        // Como en la ficha (6 dic 2026): «···» y, a la orilla, compartir en su círculo de vidrio.
        <View style={s.navActions}>
          {!own && <ContentSafetyMenu targetType="collection" targetId={item.id} authorId={item.ownerId} authorName={ownerName || undefined} onBlocked={blocked} />}
          {/* Guardar arriba, junto a compartir (Parco, 16 dic 2026): sin botón grande en la lista.
              Guardada, el ícono lleno en acento. */}
          {!own && (
            <GlassIcon name={saved ? 'bookmark' : 'bookmark-outline'} color={saved ? theme.accent : undefined} selected={saved}
              label={saved ? 'Quitar de tus listas guardadas' : 'Guardar lista'} onPress={() => { void toggleSaved(); }} />
          )}
          <GlassIcon name="arrow-redo-outline" label="Compartir lista" onPress={share} />
        </View>
      ) : undefined} />
      </View>
      {savedToast && <Toast icon="bookmark-outline" text="Guardada en tus listas" bottom={insets.bottom + 16} onClose={() => setSavedToast(false)} />}
      {placeActions.element}
      </BackLight>
    </View>
  );
}

// El nombre mide 20 de alto: el toque llega a 44 sin mover nada.
const AUTHOR_SLOP = { top: 12, bottom: 12 };

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  // La envoltura llega a las orillas; el margen lo pone el contenido.
  fill: { flex: 1, marginHorizontal: -Layout.screen },
  state: { flex: 1, paddingTop: Layout.nav, paddingHorizontal: Layout.screen },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { ...Type.story, marginTop: 4 },
  // Quien la armó, como en la referencia: su círculo de 20 y su nombre en gris, a 8.
  byline: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 16, rowGap: 8 },
  author: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  friends: { flexShrink: 1 },
  authorName: { ...Type.body, flexShrink: 1 },
  desc: { ...Type.headline, fontWeight: '400' },
  descBox: { marginTop: 8 },
  places: { marginTop: 24 },
  saves: { ...Type.note, flexShrink: 1 },
  empty: { ...Type.body, marginTop: 24 },
});
