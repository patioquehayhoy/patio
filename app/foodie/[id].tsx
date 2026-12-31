import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image as PhotoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Dimensions, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizedPhoto } from '@/lib/photo-size';
import { BackLight, useBackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { CompactButton } from '@/components/compact-button';
import { FollowButton } from '@/components/follow-button';
import { IconTabs, type TabIcon } from '@/components/choice';
import { ActionSheet, type ActionSheetOption } from '@/components/action-sheet';
import { AvatarCircle } from '@/components/avatar-circle';
import { AvatarViewer } from '@/components/avatar-viewer';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { ReviewPost } from '@/components/review-post';
import { Group } from '@/components/group';
import { ContentSafetyMenu } from '@/components/content-safety-menu';
import { ListEditorial, type EditorialList } from '@/components/list-editorial';
import { getCollections } from '@/lib/collections';
import { Loading } from '@/components/loading';
import { PhotoBusy } from '@/components/busy';
import { ProfileShape } from '@/components/placeholder';
import { ProfilePlaces } from '@/components/profile-places';
import { refreshFriendsByPlace } from '@/lib/friends-by-place';
import { fetchPublicFonditas, knownPublicPlaces, type Patio } from '@/lib/patios';
import { getReviewedPlaceIds, personPlaceIds, placesByGiro, placesOnPatio, rememberPersonOnMap } from '@/lib/person-places';
import { useOpenMap } from '@/lib/open-map';
import { changeProfileAvatar } from '@/lib/avatar';
import { supabase } from '@/lib/supabase';
import { followProfile, getFollowsMe, getFollowStatus, getProfileStats, unfollowProfile, type FollowStatus, type ProfileStats } from '@/lib/profile-privacy';
import { demoPeople, demoReviewsByAuthor } from '@/lib/controllers/usePatioDetailController';
import { DEMO_ME, demoFollowList, demoListsOf, isDemoFollowing, isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { photoPlaceholder } from '@/lib/photo-hash';
import { holdProfilePosts } from '@/lib/profile-posts';
import { getReviewsByAuthor, type AuthorReview } from '@/lib/ratings';
import { shareReview } from '@/lib/share-review';
import { useReviewPosts } from '@/lib/use-review-posts';
import { beginZoom, measureView, nextFrame, useZoomSource, type ZoomSource } from '@/lib/zoom-transition';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

type Profile = { user_id: string; display_name: string; handle?: string; avatar_url?: string; bio?: string; visibility?: string };
type PublicCollection = EditorialList;
type LoadState = 'loading' | 'ready' | 'missing' | 'error';
// Secciones del perfil (2026-11-16), como en las redes: una fila para cambiar
// entre lo que contó (reseñas), lo que comió (fotos) y lo que recomienda (sus listas).
// Reseñas primero (Parco y Jev, 22 dic 2026; docs/design/perfil-pestanas-2026-12-22.png):
// cada foto sale de una reseña y la foto es opcional, así que una reseña sin foto no
// sale en Fotos; quien abre un perfil quiere ver primero sus reseñas (Jev: 80 % desde
// una reseña, 73 % el de un amigo, 83 % los negocios). Instagram abre en la cuadrícula
// porque ahí toda publicación lleva foto.
type ProfileSection = 'fotos' | 'resenas' | 'listas';
const SECTIONS = [
  { key: 'resenas', label: 'Reseñas', icon: 'star-outline', iconOn: 'star' },
  // Fotos: la cuadrícula de 3 de Instagram (components/choice, `GridGlyph`).
  { key: 'fotos', label: 'Fotos', icon: 'cuadricula', iconOn: 'cuadricula' },
  { key: 'listas', label: 'Listas', icon: 'list-outline', iconOn: 'list' },
] as const satisfies readonly { key: ProfileSection; label: string; icon: TabIcon; iconOn: TabIcon }[];

export default function FoodieProfile() {
  const params = useLocalSearchParams<{ id: string | string[]; name?: string | string[]; regreso?: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const demoName = Array.isArray(params.name) ? params.name[0] : params.name;
  // La misma pantalla que la pestaña Perfil, como componente: llamada como
  // función, el compilador de React la memorizaba y su carga nunca corría
  // (el perfil de otra persona se quedaba cargando, 2 dic 2026).
  // Entra desde la derecha y regresa deslizando (components/push-screen).
  // Desde la «‹» del Mapa con sus lugares, regresa: entra desde la izquierda.
  return <PushScreen fromLeft={params.regreso === '1'}><BackLight><ProfileView id={id} demoName={demoName} /></BackLight></PushScreen>;
}

/**
 * Un perfil, tal como lo ven los demás. Con `root` es la pestaña Perfil: tu
 * propio perfil, sin flecha atrás, con la campana (Actividad) y el engrane
 * (Ajustes) arriba a la derecha.
 */
export function ProfileView({ id, demoName, root = false, hasNews = false, bottomInset, onScroll }: {
  id?: string;
  demoName?: string;
  root?: boolean;
  hasNews?: boolean;
  bottomInset?: number;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}) {
  // Sobre la luz de atrás (tu perfil, en oscuro) el fondo queda transparente para que se vea.
  const lit = useBackLight();
  // Perfil de prueba (solo en desarrollo): la gente de las reseñas «Dev».
  const demo = isDemoProfileId(id);
  const { theme } = useTheme();
  const ins = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [lists, setLists] = useState<PublicCollection[]>([]);
  // Los lugares de sus listas (nombre y fotito), una vez, cuando ya hay listas.
  const [placesById, setPlacesById] = useState<ReadonlyMap<string, Patio>>(new Map());
  const hasLists = lists.length > 0;
  useEffect(() => {
    if (!hasLists) return;
    let active = true;
    void refreshFriendsByPlace();
    fetchPublicFonditas().then((all) => { if (active) setPlacesById(new Map(all.map((patio) => [patio.id, patio]))); }).catch(() => {});
    return () => { active = false; };
  }, [hasLists]);
  // Sus fotos y sus reseñas (2026-11-15): lo que comió y lo que contó.
  const [activity, setActivity] = useState<AuthorReview[]>([]);
  // Todos los lugares que reseñó (sus reseñas llegan hasta 60): sus círculos de lugares.
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const { width: screenWidth } = useWindowDimensions();
  const [follow, setFollow] = useState<FollowStatus>('none');
  // Ya te sigue: el botón dice «Seguir también», como Instagram.
  const [followsMe, setFollowsMe] = useState(false);
  const [own, setOwn] = useState(false);
  const [counts, setCounts] = useState<ProfileStats>({ reviews: 0, likes: 0, followers: 0, following: 0 });
  const [state, setState] = useState<LoadState>('loading');
  const [saving, setSaving] = useState(false);
  const [picked, setPicked] = useState<ProfileSection | null>(null);
  // Tu foto, como Instagram (5 dic 2026): en tu perfil, tocarla abre «Ver foto», «Nueva foto
  // del perfil» y «Quitar foto», y se guarda al momento; en el de otra persona, la abre en grande.
  const [photoMenu, setPhotoMenu] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  // Mientras sube, la foto que elegiste, con el velo y la rueda blanca (components/busy).
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const avatarAnchor = useRef<View>(null);
  const requestRef = useRef(0);
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setState('loading');
    setProfile(null);
    setLists([]);
    setActivity([]);
    setReviewedIds([]);
    setFollow('none');
    setFollowsMe(false);
    setOwn(false);
    try {
      if (!id) { setState('missing'); return; }
      if (demo) {
        // De ejemplo: tu perfil o el de alguien de las reseñas «Dev», con
        // seguidores y seguidos que sí se abren y lo que tú sigues.
        const reviews = demoReviewsByAuthor(id);
        const mine = id === DEMO_ME.id;
        const people = demoPeople();
        const places = knownPublicPlaces() ?? await fetchPublicFonditas();
        if (request !== requestRef.current) return;
        setProfile(mine
          ? { user_id: id, display_name: DEMO_ME.name, handle: DEMO_ME.handle, bio: DEMO_ME.bio, visibility: 'public' }
          : { user_id: id, display_name: demoName || people.find((person) => person.userId === id)?.name || 'Persona de prueba', visibility: 'public' });
        setActivity(reviews);
        setReviewedIds([...new Set(reviews.map((review) => review.placeId))]);
        setPlacesById(new Map(places.map((patio) => [patio.id, patio])));
        setLists(demoListsOf(id).map(({ id: listId, title, description, placeIds }) => ({ id: listId, title, description, placeIds })));
        setOwn(mine);
        setFollow(!mine && isDemoFollowing(id) ? 'accepted' : 'none');
        setFollowsMe(!mine && demoFollowList(DEMO_ME.id, 'seguidores', people).some((person) => person.userId === id));
        setCounts({
          reviews: reviews.length,
          likes: reviews.length ? 12 : 0,
          followers: demoFollowList(id, 'seguidores', people).length,
          following: demoFollowList(id, 'siguiendo', people).length,
        });
        setState('ready');
        return;
      }
      // Las listas de un perfil privado solo llegan si ya lo sigues: el
      // servidor las filtra; aquí solo se explica por qué no se ven.
      // Los lugares que ya se sabían (el Mapa los trae) salen de una vez: el perfil abre completo.
      const [person, collections, auth, followCounts, relation, reviews, followers, reviewed, places] = await Promise.all([
        supabase.from('user_profiles').select('user_id,display_name,handle,avatar_url,bio,visibility').eq('user_id', id).maybeSingle(),
        supabase.from('collections').select('id,title,description,collection_places(negocio_id,sort_order)').eq('owner_id', id).eq('visibility', 'public'),
        supabase.auth.getSession(),
        getProfileStats(id),
        getFollowStatus(id),
        getReviewsByAuthor(id).catch(() => [] as AuthorReview[]),
        getFollowsMe([id]).catch(() => new Set<string>()),
        getReviewedPlaceIds(id).catch(() => [] as string[]),
        knownPublicPlaces() ?? fetchPublicFonditas({ throwOnError: true }),
      ]);
      if (request !== requestRef.current) return;
      if (person.error || collections.error) throw new Error('Profile unavailable');
      if (!person.data) { setState('missing'); return; }
      const user = auth.data.session?.user;
      if (user?.id !== id) track('open_profile');
      setProfile(person.data);
      setLists((collections.data ?? []).map((list: any) => ({
        id: list.id, title: list.title, description: list.description ?? '',
        placeIds: [...(list.collection_places ?? [])].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((place: any) => place.negocio_id as string),
      })));
      setActivity(reviews);
      setReviewedIds(reviewed);
      setPlacesById(new Map(places.map((patio) => [patio.id, patio])));
      setOwn(user?.id === id);
      setFollow(relation);
      setFollowsMe(user?.id !== id && followers.has(id));
      setCounts(followCounts);
      setState('ready');
    } catch {
      if (request === requestRef.current) setState('error');
    }
  }, [id, demo, demoName]);

  useFocusEffect(useCallback(() => {
    void load();
    return () => { requestRef.current += 1; };
  }, [load]));

  const toggleFollow = async () => {
    if (!profile || own || savingRef.current) return;
    // De prueba: solo cambia aquí, sin servidor.
    if (demo) {
      setDemoFollow({ userId: profile.user_id, name: profile.display_name }, follow === 'none');
      setFollow(follow === 'none' ? 'accepted' : 'none');
      setCounts((current) => ({ ...current, followers: current.followers + (follow === 'none' ? 1 : -1) }));
      Haptics.selectionAsync().catch(() => {});
      return;
    }
    savingRef.current = true;
    setSaving(true);
    const request = requestRef.current;
    try {
      const { data, error } = await supabase.auth.getSession();
      if (request !== requestRef.current) return;
      const user = data.session?.user;
      // Sin señal no es «sin sesión».
      if (error && !user) throw error;
      if (!user || user.is_anonymous) {
        router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/foodie/${id}` } });
        return;
      }
      // Seguir, dejar de seguir o retirar la solicitud, como en Instagram.
      if (follow === 'none') {
        const next = await followProfile(id!, profile.visibility === 'private');
        track('follow_person', { status: next });
        if (request !== requestRef.current) return;
        setFollow(next);
        Haptics.selectionAsync().catch(() => {});
        if (next === 'accepted') {
          setCounts((current) => ({ ...current, followers: current.followers + 1 }));
          void load();
        }
      } else {
        await unfollowProfile(id!);
        if (request !== requestRef.current) return;
        if (follow === 'accepted') setCounts((current) => ({ ...current, followers: Math.max(0, current.followers - 1) }));
        setFollow('none');
        Haptics.selectionAsync().catch(() => {});
        if (profile.visibility === 'private') setLists([]);
      }
    } catch {
      if (request === requestRef.current) Alert.alert(noWidow('No pudimos actualizar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // «Siguiendo» pregunta antes de dejar de seguir, como en toda lista; «Seguir» y «Solicitado»
  // cambian de un toque (revisión general, 25 dic 2026: aquí dejaba de seguir sin preguntar).
  const pressFollow = async () => {
    if (follow !== 'accepted') { await toggleFollow(); return; }
    Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir a ${profile?.display_name || 'esta persona'}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: () => { void toggleFollow(); } },
    ]);
  };

  const applyAvatar = async (uri: string | null) => {
    if (!profile || photoBusy) return;
    // De prueba: solo cambia aquí, sin servidor.
    if (demo) { setProfile({ ...profile, avatar_url: uri ?? undefined }); return; }
    setPhotoBusy(true);
    setPhotoPreview(uri);
    try {
      const url = await changeProfileAvatar(uri);
      setProfile((current) => current && { ...current, avatar_url: url ?? undefined });
    } catch {
      Alert.alert(noWidow(uri ? 'No pudimos cambiar tu foto' : 'No pudimos eliminar tu foto'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setPhotoBusy(false);
      setPhotoPreview(null);
    }
  };
  const pickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.75 });
      if (!result.canceled && result.assets[0]) await applyAvatar(result.assets[0].uri);
    } catch {
      Alert.alert(noWidow('No pudimos abrir tus fotos'), noWidow('Revisa los permisos de Patio en Ajustes e inténtalo otra vez.'));
    }
  };

  const pushBack = usePushBack();
  const back = () => { if (pushBack) pushBack(); else if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const blocked = () => { requestRef.current += 1; setProfile(null); setLists([]); setActivity([]); setFollow('none'); setState('missing'); };
  // «Eliminar seguidor» desde su «···»: ya no te sigue y su número de seguidos baja al momento.
  const removedFollower = () => { setFollowsMe(false); setCounts((current) => ({ ...current, following: Math.max(0, current.following - 1) })); };
  // Cada foto de cada visita (hasta 5 por reseña), más nuevas primero. `zoom`: su cuadro.
  const photos = activity.flatMap((review) => (review.photos ?? []).map((photo, index) => ({ review, photo, index, key: `${review.reviewId}-${photo.id ?? index}`, zoom: `${review.reviewId}:${index}` })));
  // Cuadrícula de 3 de orilla a orilla, con cuadros verticales (3:4), como Instagram.
  const tileWidth = (screenWidth - GRID_GAP * 2) / 3;
  const tileHeight = tileWidth * TILE_RATIO;
  const rows = Array.from({ length: Math.ceil(photos.length / 3) }, (_, row) => photos.slice(row * 3, row * 3 + 3));
  const locked = !!profile && profile.visibility === 'private' && !own && follow !== 'accepted';
  // Abre en la primera sección que tiene algo; sin nada, en la primera.
  const filled: Record<ProfileSection, boolean> = { resenas: activity.length > 0, fotos: photos.length > 0, listas: lists.length > 0 };
  const section: ProfileSection = picked ?? SECTIONS.find(({ key }) => filled[key])?.key ?? SECTIONS[0].key;
  const isMine = own || root;
  const author = { name: profile?.display_name || 'Sin nombre', avatarUrl: profile?.avatar_url };
  const { likes, comments, toggleLike } = useReviewPosts(section === 'resenas' ? activity : null, profile?.user_id ?? '');
  const hold = () => { if (profile) holdProfilePosts(profile.user_id, profile.display_name, activity, profile.avatar_url); };
  // Tus listas abren su página, donde las escribes; las de alguien, como las ve todo el mundo.
  const openList = async (remoteId: string) => {
    const page = isMine ? (await getCollections()).find((item) => item.remoteId === remoteId) : undefined;
    if (page) router.push({ pathname: '/coleccion/[id]', params: { id: page.id } });
    else router.push({ pathname: '/coleccion-publica/[id]', params: { id: remoteId } });
  };

  // Sus lugares (Parco, 24 dic 2026, opción A de docs/design/sus-lugares-escala-2026-12-24.png): lo
  // que reseñó y lo de las listas de su perfil, los mismos que el Mapa enseña con su nombre en el
  // buscador. Su mapa con cuántos y un círculo por giro.
  const placeIds = useMemo(() => personPlaceIds(reviewedIds, lists), [reviewedIds, lists]);
  const placesTotal = placesOnPatio(placeIds, placesById);
  const giros = useMemo(() => placesByGiro(placeIds, placesById), [placeIds, placesById]);
  const openMap = useOpenMap();
  const openPlaces = (category?: string) => {
    if (!profile) return;
    rememberPersonOnMap({ id: profile.user_id, name: author.name, avatarUrl: profile.avatar_url, placeIds });
    const params = { persona: profile.user_id, vez: String(Date.now()), ...(category ? { giro: category } : {}) };
    // Tu perfil es la pestaña Perfil: se pasa al Mapa, como con la barra de abajo. El de alguien
    // regresa al Mapa de abajo, como las sucursales desde una ficha (lib/open-map).
    if (root) router.replace({ pathname: '/explorar', params });
    else openMap(params);
  };

  // ── La transición zoom (lib/zoom-transition): cada cuadro es una fuente. Al cerrar la
  // reseña, la cuadrícula se desplaza para que su cuadro se vea y la foto regresa a él.
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const viewport = useRef(0);
  // Lo que tapa arriba (la hora y la barra): la lista pasa por detrás y se desvanece (QA de Parco, 31 dic 2026). En las
  // cuentas, lo visible empieza ahí; en iOS el desplazamiento en reposo es −inset.
  const covered = useRef(0);
  covered.current = ins.top + Layout.nav;
  const gridY = useRef(0);
  const tiles = useRef<Record<string, View | null>>({});
  const [hiddenTile, setHiddenTile] = useState<string | null>(null);
  const layoutRef = useRef({ photos, tileHeight });
  layoutRef.current = { photos, tileHeight };
  const zoom = useMemo<ZoomSource>(() => ({
    measure: (key) => measureView(tiles.current[key]),
    hide: setHiddenTile,
    reveal: async (key) => {
      const { photos: all, tileHeight: height } = layoutRef.current;
      const index = all.findIndex((item) => item.zoom === key);
      if (index < 0 || !scrollRef.current) return;
      const top = gridY.current + Math.floor(index / 3) * (height + GRID_GAP);
      const inset = covered.current;
      if (top >= scrollY.current + inset && top + height <= scrollY.current + viewport.current) return;
      const lowest = Platform.OS === 'ios' ? -inset : 0;
      scrollRef.current.scrollTo({ y: Math.max(lowest, top - inset - (viewport.current - inset - height) / 2), animated: false });
      await nextFrame();
    },
  }), []);
  const zoomName = profile ? `perfil:${profile.user_id}` : undefined;
  useZoomSource(zoomName, zoom);

  // Tocar una foto se queda en el perfil: sus reseñas como publicaciones, abiertas en esa foto,
  // que crece desde su cuadro (Parco, 3 dic 2026). Su lugar es la segunda acción.
  const opening = useRef(false);
  const openPost = async (review: AuthorReview, photo = 0) => {
    if (!profile || !zoomName || opening.current) return;
    opening.current = true;
    hold();
    await beginZoom(zoomName, `${review.reviewId}:${photo}`);
    router.push({
      pathname: '/foodie/publicaciones',
      params: { id: profile.user_id, desde: review.reviewId, foto: String(photo), nombre: profile.display_name, ...(isMine ? { propio: '1' } : {}) },
    });
    setTimeout(() => { opening.current = false; }, 400);
  };

  // Tocar «reseñas» en sus números abre esa pestaña y baja hasta ella, como «publicaciones» en
  // Instagram (Parco, 22 dic 2026: «así como en seguidores»).
  const tabsY = useRef(0);
  const showReviews = () => {
    setPicked('resenas');
    scrollRef.current?.scrollTo({ y: tabsY.current - covered.current, animated: true });
  };

  // En la pestaña Reseñas, las fotos bajan conforme te acercas (dos pantallas adelante).
  const postsY = useRef(0);
  const [loadUntil, setLoadUntil] = useState(3);
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
    if (section === 'resenas') {
      const reach = Math.floor((scrollY.current + viewport.current * 2 - postsY.current) / (screenWidth * 1.25 + 160)) + 2;
      if (reach > loadUntil) setLoadUntil(reach);
    }
    onScroll?.(event);
  };

  // La pestaña Perfil: campana (Actividad, con su punto) y engrane (Ajustes).
  const rootActions = (
    <View style={s.navActions}>
      <TouchableOpacity activeOpacity={0.7} style={s.navButton} onPress={() => router.push('/notificaciones')} accessibilityRole="button" accessibilityLabel="Actividad" accessibilityValue={hasNews ? { text: 'Tienes novedades' } : undefined}>
        <Ionicons name="notifications-outline" size={22} color={theme.text} />
        {hasNews && <View style={[s.dot, { backgroundColor: theme.accent }]} />}
      </TouchableOpacity>
      <TouchableOpacity activeOpacity={0.7} style={s.navButton} onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel="Ajustes">
        <Ionicons name="settings-outline" size={22} color={theme.text} />
      </TouchableOpacity>
    </View>
  );
  // El título va al centro: los dos lados miden lo mismo.
  const side = { width: root ? 88 : 44 };

  return (
    <View style={[s.root, { backgroundColor: lit ? undefined : theme.bg, paddingTop: ins.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[s.fill, state !== 'ready' && state !== 'loading' && { paddingTop: Layout.nav }]}>
      {state === 'loading' ? <Loading label="Cargando perfil" shape={<ProfileShape />} top={Layout.nav} /> : state !== 'ready' ? (
        root && state === 'missing' ? (
          // Tu perfil todavía no tiene nombre: el primer paso es ponérselo.
          <View style={s.head}>
            <View style={s.identity}>
              {/* Sin foto, la silueta de persona de Instagram y de «Editar perfil», no un «?». */}
              <TouchableOpacity activeOpacity={0.7} style={[s.emptyAvatar, { backgroundColor: theme.fill }]} onPress={() => router.push('/perfil-comunidad')}
                accessibilityRole="button" accessibilityLabel="Agregar foto de perfil">
                <Ionicons name="person" size={32} color={theme.textMute} />
              </TouchableOpacity>
              <View style={s.who}>
                <Text style={[s.name, { color: theme.text }]} allowFontScaling={true}>{noWidow('Tu perfil')}</Text>
                <Text style={[s.bio, s.bioBeside, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow('Ponle tu nombre y tu foto para reseñar y armar listas.')}</Text>
              </View>
            </View>
            <CompactButton style={s.follow} tone="neutral" label="Editar perfil" onPress={() => router.push('/perfil-comunidad')} />
          </View>
        ) : (
          state === 'error'
            ? <View style={{ flex: 1, paddingBottom: bottomInset ?? ins.bottom }}><LoadError title="No pudimos cargar este perfil" onRetry={() => { void load(); }} /></View>
            : <View style={{ flex: 1, paddingBottom: bottomInset ?? ins.bottom }}><EmptyState icon="person-outline" title="Este perfil no está disponible" /></View>
        )
      ) : profile && (
        <FadeScrollView ref={scrollRef} top={ins.top} under={Layout.nav} onLayout={(event) => { viewport.current = event.nativeEvent.layout.height; }}
          contentContainerStyle={{ paddingBottom: bottomInset ?? ins.bottom + Layout.end }} onScroll={handleScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
          {/* Como Instagram: su foto a la izquierda y, a su lado, su nombre y sus números. */}
          <View style={s.head}>
            <View style={s.identity}>
              <View ref={avatarAnchor} collapsable={false}>
                <TouchableOpacity activeOpacity={0.7} disabled={photoBusy || (!isMine && !profile.avatar_url)}
                  onPress={() => (isMine ? setPhotoMenu(true) : setViewing(true))}
                  accessibilityRole="button"
                  accessibilityLabel={photoBusy ? 'Guardando tu foto' : isMine ? 'Tu foto de perfil' : `Ver foto de perfil de ${author.name}`}
                  accessibilityHint={isMine && !photoBusy ? 'Ver, cambiar o eliminar' : undefined}
                  accessibilityState={{ disabled: photoBusy, busy: photoBusy }}>
                  <AvatarCircle name={author.name} avatarUrl={photoPreview ?? profile.avatar_url} size={AVATAR} backgroundColor={theme.fill} textColor={theme.textSecondary} />
                  {photoBusy && <PhotoBusy size={AVATAR} />}
                </TouchableOpacity>
              </View>
              <View style={s.who}>
                <Text style={[s.name, { color: theme.text }]} allowFontScaling={true}>{noWidow(author.name)}</Text>
                {/* Los números del perfil se ven aunque sea privado. */}
                <View style={s.stats} accessibilityRole="summary">
                  {([
                    [counts.reviews, counts.reviews === 1 ? 'reseña' : 'reseñas', 'resenas'],
                    [counts.followers, counts.followers === 1 ? 'seguidor' : 'seguidores', 'seguidores'],
                    [counts.following, counts.following === 1 ? 'seguido' : 'seguidos', 'siguiendo'],
                  ] as const).map(([value, label, list]) => {
                    const content = <>
                      <Text style={[s.statValue, { color: theme.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76} allowFontScaling={true}>{value.toLocaleString('es-MX')}</Text>
                      <Text style={[s.statLabel, { color: theme.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76} allowFontScaling={true}>{label}</Text>
                    </>;
                    // Tocar reseñas baja a sus reseñas, como «publicaciones» en Instagram; seguidores
                    // o seguidos abre la lista. Nada de eso en un perfil privado que todavía no sigues.
                    return !locked && value > 0 ? (
                      <TouchableOpacity activeOpacity={0.7} key={label} style={s.stat} accessibilityRole="button" accessibilityLabel={`${value} ${label}. ${list === 'resenas' ? 'Ver reseñas' : 'Ver lista'}`}
                        onPress={list === 'resenas' ? showReviews : () => router.push({ pathname: '/foodie/seguidores', params: { id: profile.user_id, tipo: list, name: author.name, seguidores: String(counts.followers), seguidos: String(counts.following) } })}>
                        {content}
                      </TouchableOpacity>
                    ) : (
                      <View key={label} style={s.stat} accessible accessibilityLabel={`${value} ${label}`}>{content}</View>
                    );
                  })}
                </View>
              </View>
            </View>
            {!!profile.bio && <Text style={[s.bio, { color: theme.text }]} allowFontScaling={true}>{noWidow(profile.bio)}</Text>}
            {isMine ? (
              <CompactButton style={s.follow} tone="neutral" label="Editar perfil" onPress={() => router.push('/perfil-comunidad')} />
            ) : (
              <FollowButton style={s.follow} status={follow} followsYou={followsMe} name={author.name} disabled={saving} onPress={pressFollow} />
            )}
          </View>
          {locked ? (
            <Group padded style={s.locked}>
              <Ionicons name="lock-closed-outline" size={22} color={theme.textSecondary} />
              <Text style={[s.listName, { color: theme.text, marginTop: 8 }]} allowFontScaling={true}>{noWidow('Este perfil es privado')}</Text>
              <Text style={[s.desc, { color: theme.textSecondary, textAlign: 'center' }]} allowFontScaling={true}>{noWidow(follow === 'pending' ? 'Cuando acepte tu solicitud, verás sus fotos, reseñas y listas.' : 'Síguelo para ver sus fotos, reseñas y listas.')}</Text>
            </Group>
          ) : <>
            {/* Sus lugares, como las historias destacadas de Instagram: su mapa y sus giros. */}
            <ProfilePlaces style={s.places} name={author.name} total={placesTotal} giros={giros} onOpen={openPlaces} />
            {/* Un ícono por sección, con su rayita, como Instagram. */}
            <IconTabs style={s.sections} value={section} onChange={setPicked} options={SECTIONS} onLayout={(event) => { tabsY.current = event.nativeEvent.layout.y; }} />

            {/* Lo que comió: tocar una foto la abre en su reseña, creciendo desde su cuadro. */}
            {section === 'fotos' && (photos.length ? (
              <View style={s.grid} onLayout={(event) => { gridY.current = event.nativeEvent.layout.y; }}>
                {rows.map((row, rowIndex) => (
                  <View key={rowIndex} style={s.gridRow}>
                    {[0, 1, 2].map((slot) => {
                      const item = row[slot];
                      if (!item) return <View key={slot} style={s.tile} />;
                      const { review, photo, index, key, zoom: zoomKey } = item;
                      return (
                        <View key={key} ref={(view) => { tiles.current[zoomKey] = view; }} collapsable={false} style={[s.tile, hiddenTile === zoomKey && s.away]}>
                          <TouchableOpacity
                            activeOpacity={0.7}
                            style={StyleSheet.absoluteFill}
                            accessibilityRole="imagebutton"
                            accessibilityLabel={`${photo.dish ?? 'Foto'} en ${review.placeName}`}
                            onPress={() => { void openPost(review, index); }}>
                            <PhotoImage
                              source={{ uri: sizedPhoto(photo.url, Dimensions.get('window').width / 3, true) }}
                              recyclingKey={key}
                              placeholder={photoPlaceholder(photo.hash)}
                              placeholderContentFit="cover"
                              style={[StyleSheet.absoluteFill, { backgroundColor: theme.border }]}
                              contentFit="cover"
                              cachePolicy="memory-disk"
                              transition={120}
                              accessibilityIgnoresInvertColors
                            />
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            ) : <EmptyState icon="images-outline" title={isMine ? 'Aquí salen las fotos de tus reseñas.' : 'Todavía no hay fotos.'} minHeight={240} />)}

            {/* Lo que contó: sus reseñas como publicaciones, una debajo de otra. */}
            {section === 'resenas' && (activity.length ? (
              <View style={s.posts} onLayout={(event) => { postsY.current = event.nativeEvent.layout.y; }}>
                {activity.map((review, index) => (
                  <ReviewPost
                    key={review.reviewId}
                    style={index > 0 ? s.postGap : undefined}
                    review={review}
                    author={author}
                    width={screenWidth}
                    loadPhotos={index < loadUntil}
                    like={likes[review.reviewId] ?? { count: 0, mine: false }}
                    comments={comments[review.reviewId] ?? 0}
                    onToggleLike={isMine ? undefined : (like) => toggleLike(review, like)}
                    onComment={() => { hold(); router.push({ pathname: '/comentarios/[id]', params: { id: review.reviewId, autor: profile.user_id, ...(isMine ? { propio: '1' } : {}) } }); }}
                    onShare={() => { void shareReview({ author: author.name, stars: review.stars, note: review.note, placeId: review.placeId, placeName: review.placeName }); }}
                    onOpenPlace={() => router.push({ pathname: '/patio/[id]', params: { id: review.placeId } })}
                    onOpenDish={(dish) => router.push({ pathname: '/patio/[id]', params: { id: review.placeId, platillo: dish } })}
                  />
                ))}
              </View>
            ) : <EmptyState icon="star-outline" title={isMine ? 'Aquí salen tus reseñas.' : 'Todavía no hay reseñas.'} action={isMine ? 'Buscar un lugar' : undefined} onAction={isMine ? () => (root ? router.replace('/explorar') : openMap({})) : undefined} minHeight={240} />)}

            {/* Lo que recomienda: sus listas (2 dic 2026, Parco: «ahí deberían estar las
                listas de Caro»). Cada una abre sus lugares con lo que escribió de cada uno. */}
            {section === 'listas' && (lists.length ? (
              // Como índice de revista (16 dic 2026): sin caja, sin recuadro y sin flecha.
              <View style={s.lists}>
                {lists.map((list) => (
                  <ListEditorial key={list.id} list={list} places={placesById} onPress={() => { void openList(list.id); }} />
                ))}
              </View>
            ) : <EmptyState icon="list-outline" title={isMine ? 'Aquí salen las listas que agregues a tu perfil.' : 'Todavía no hay listas públicas.'} minHeight={240} />)}
          </>}
        </FadeScrollView>
      )}
      </View>
      {/* Arriba, su usuario, como Instagram; su nombre va junto a su foto. */}
      {/* Flota sobre la lista: lo absoluto se mide desde la orilla de la vista, sin su `paddingTop`, así que baja la hora a mano
          (QA de Parco, 31 dic 2026: el engrane y la campana se subían a la hora). */}
      <View style={[s.nav, s.navFloat, { top: ins.top }]}>
        <View style={side}>
          {!root && (
            <TouchableOpacity activeOpacity={0.7} style={s.navButton} accessibilityRole="button" accessibilityLabel="Volver" onPress={back}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
          )}
        </View>
        {profile?.handle ? (
          <Text style={[s.navTitle, { color: theme.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.76} accessibilityRole="header" allowFontScaling={true}>{profile.handle}</Text>
        ) : <View style={s.navTitle} />}
        <View style={[side, s.navRight]}>
          {root ? rootActions : profile && !own && <ContentSafetyMenu targetType="profile" targetId={profile.user_id} authorId={profile.user_id} authorName={author.name} followsYou={followsMe} onBlocked={blocked} onRemovedFollower={removedFollower} />}
        </View>
      </View>
      {!!profile && <>
        <AvatarViewer url={profile.avatar_url} name={author.name} visible={viewing} onClose={() => setViewing(false)} />
        <ActionSheet
          visible={photoMenu}
          anchorRef={avatarAnchor}
          onDismiss={() => setPhotoMenu(false)}
          options={[
            ...(profile.avatar_url ? [{ label: 'Ver foto', icon: 'expand-outline', afterDismiss: true, onPress: () => setViewing(true) } satisfies ActionSheetOption] : []),
            { label: 'Nueva foto del perfil', icon: 'image-outline', afterDismiss: true, onPress: () => { void pickAvatar(); } },
            ...(profile.avatar_url ? [{ label: 'Quitar foto', icon: 'trash-outline', destructive: true, onPress: () => { void applyAvatar(null); } } satisfies ActionSheetOption] : []),
          ]} />
      </>}
    </View>
  );
}

// La foto del perfil (Parco, 3 dic 2026: a la escala de Instagram, sin que se vea tosca).
const AVATAR = 80;
// Cuadrícula de orilla a orilla: 2 entre cuadros, verticales de 3:4.
const GRID_GAP = 2;
const TILE_RATIO = 4 / 3;

const s = StyleSheet.create({
  emptyAvatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  root: { flex: 1 },
  nav: { height: Layout.nav, paddingHorizontal: Layout.navSide, flexDirection: 'row', alignItems: 'center' },
  navFloat: { position: 'absolute', top: 0, left: 0, right: 0 },
  fill: { flex: 1 },
  navTitle: { ...Type.headline, flex: 1, textAlign: 'center' },
  navRight: { flexDirection: 'row', justifyContent: 'flex-end' },
  navActions: { flexDirection: 'row', alignItems: 'center' },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4 },
  head: { paddingHorizontal: Layout.screen, paddingTop: 8 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  who: { flex: 1, minWidth: 0 },
  name: { ...Type.row },
  bio: { ...Type.body, marginTop: 12 },
  bioBeside: { marginTop: 4 },
  follow: { marginTop: 12 },
  places: { marginTop: 16 },
  sections: { marginTop: 16 },
  grid: { marginTop: 2, gap: GRID_GAP },
  gridRow: { flexDirection: 'row', gap: GRID_GAP },
  tile: { flex: 1, aspectRatio: 1 / TILE_RATIO },
  away: { opacity: 0 },
  posts: { paddingTop: 8 },
  postGap: { marginTop: 16 },
  lists: { paddingHorizontal: Layout.screen, paddingTop: 12 },
  listName: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  desc: { ...Type.caption, marginTop: 2 },
  // Como Instagram: los tres números juntos bajo el nombre, cada uno sobre su palabra, sin
  // estirarse a lo ancho (Parco, 3 dic 2026: repartidos y en 17/15 se veían «columnotas»).
  stats: { flexDirection: 'row', gap: 24, marginTop: 4 },
  stat: { flexShrink: 1, minWidth: 0 },
  statValue: { ...Type.body, fontWeight: '700', fontVariant: ['tabular-nums'] },
  statLabel: { ...Type.note },
  locked: { alignItems: 'center', marginTop: 24, marginHorizontal: Layout.screen, paddingVertical: 24 },
});
