import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TouchableOpacity, View } from 'react-native';

import { sizedPhoto } from '@/lib/photo-size';
import { FollowButton } from '@/components/follow-button';
import { FriendFaces } from '@/components/friend-faces';
import { LikeBurst, useDoubleTap, useLikeBurst } from '@/components/like-burst';
import { ListEditorial } from '@/components/list-editorial';
import { PatioIdentityIcon } from '@/components/patio-identity-icon';
import { PostActions } from '@/components/post-actions';
import { PostPhotos } from '@/components/post-photos';
import { postStyles } from '@/components/review-post';
import { PlaceName } from '@/components/place-list';
import { getPatioCardInfo } from '@/lib/patio-card-info';
import { getLikedDishNames, toggleDishLike } from '@/lib/dish-likes';
import { getFavoritePatioIds, toggleFavoritePatio } from '@/lib/favorites';
import { friendsNames, useFriendsAt } from '@/lib/friends-by-place';
import { formatDistance } from '@/lib/geo';
import { demoNoticeCommentCount } from '@/lib/notice-comments';
import { setNoticeLike } from '@/lib/notice-likes';
import { placeWhere } from '@/lib/place-map';
import type { Patio } from '@/lib/patios';
import { publicCurrency } from '@/lib/prices';
import { shareNotice } from '@/lib/share-notice';
import { sharePatio } from '@/lib/share-patio';
import type { TodayPost } from '@/lib/today-feed';
import { IconSize, Press, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { useHere } from '@/lib/use-known-location';

// Las publicaciones de «Hoy» que no son reseñas (esas son `ReviewPost` tal cual). Misma
// anatomía y mismas medidas que la reseña (`postStyles`): arriba quién, la imagen de orilla a
// orilla, las acciones, el texto y la fecha. Cuadrado lugar, redondo persona.

const openPlace = (id: string, dish?: string) => router.push({ pathname: '/patio/[id]', params: dish ? { id, platillo: dish } : { id } });

/** Arriba de un post de un lugar: su recuadro, su nombre y dónde está o quiénes lo siguen. */
function PlaceHead({ patio, followable }: { patio: Patio; followable: boolean }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const here = useHere();
  const friends = useFriendsAt(patio.id);
  const { area, km } = placeWhere(patio, here);
  const [following, setFollowing] = useState(false);
  const verified = getPatioCardInfo(patio).verified;
  const line = followable && friends.length
    ? `${friends.length === 1 ? 'Lo sigue' : 'Lo siguen'} ${friendsNames(friends)}`
    : [area, km !== null ? formatDistance(km) : null].filter(Boolean).join(' · ');
  return (
    <View style={[s.head, { paddingVertical: 8 }]}>
      <TouchableOpacity activeOpacity={Press.control} style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 }}
        onPress={() => openPlace(patio.id)} accessibilityRole="link" accessibilityLabel={`${patio.name}${verified ? ', negocio verificado' : ''}. ${line}. Ver el lugar`}>
        <PatioIdentityIcon patio={patio} size={32} status={false} />
        <View style={s.headText}>
          <PlaceName name={patio.name} verified={verified} style={s.author} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {followable && !!friends.length && <FriendFaces friends={friends} ringColor={theme.bg} />}
            <Text style={[s.place, followable && !!friends.length && { color: theme.textSecondary, flexShrink: 1 }]} allowFontScaling={true}>{noWidow(line)}</Text>
          </View>
        </View>
      </TouchableOpacity>
      {followable && (
        // De 32 y del ancho de su palabra (en un post hay uno solo; en las listas miden igual).
        <FollowButton status={following ? 'accepted' : 'none'} name={patio.name} place post
          onPress={() => {
            const toggle = () => { void toggleFavoritePatio(patio.id).then(() => getFavoritePatioIds()).then((ids) => { setFollowing(ids.includes(patio.id)); Haptics.selectionAsync().catch(() => {}); }); };
            if (!following) { toggle(); return; }
            Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir ${patio.name}.`), [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Dejar de seguir', style: 'destructive', onPress: toggle },
            ]);
          }} />
      )}
    </View>
  );
}

/** El menú de hoy de un lugar: las fotos de sus platillos y, abajo, qué hay y cuánto. */
function MenuPost({ post, width, loadPhotos }: { post: Extract<TodayPost, { kind: 'menu' }>; width: number; loadPhotos: boolean }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { patio, photos } = post;
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const { burst, show } = useLikeBurst();
  useEffect(() => { void getLikedDishNames(patio.id).then(setLiked).catch(() => {}); }, [patio.id]);
  // El «me gusta» es del platillo de la foto; con la foto del lugar, del primero de hoy.
  const dish = photos[index]?.dish ?? patio.menu.flatMap((section) => section.items)[0]?.name;
  const mine = !!dish && liked.has(dish);
  const toggle = (like: boolean) => {
    if (!dish || like === mine) return;
    setLiked((current) => { const next = new Set(current); if (like) next.add(dish); else next.delete(dish); return next; });
    void toggleDishLike(patio.id, dish).catch(() => {});
  };
  const tap = useDoubleTap(() => {
    if (!dish) return;
    toggle(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    show();
  });
  const price = publicCurrency(post.price);
  return (
    <View>
      <PlaceHead patio={patio} followable={!post.followed} />
      <PostPhotos photos={photos} width={width} loadPhotos={loadPhotos} placeName={patio.name} onTap={tap}
        like={dish ? { mine, onToggle: () => toggle(!mine) } : undefined}
        onOpenDish={(name) => openPlace(patio.id, name)} onPhotoChange={setIndex}>
        <LikeBurst burst={burst} />
      </PostPhotos>
      <PostActions style={s.actions}
        like={dish ? { count: 0, mine, onPress: () => toggle(!mine), label: mine ? `Quitar me gusta a ${dish}` : `Me gusta ${dish}` } : undefined}
        share={{ onPress: () => { void sharePatio(patio); }, label: `Compartir ${patio.name}` }} />
      {/* Qué hay y cuánto, en dos renglones; tocarlo abre su ficha (ahí está el menú completo). */}
      <TouchableOpacity activeOpacity={Press.control} style={s.caption} onPress={() => openPlace(patio.id)} accessibilityRole="link" accessibilityHint="Ver el menú completo">
        <Text style={s.captionText} allowFontScaling={true} numberOfLines={2}>
          <Text style={s.captionName}>{price ? `Menú de hoy · ${price}` : 'Menú de hoy'}</Text>{` ${noWidow(post.dishes)}`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/** La promoción de un lugar que sigues: la imagen de la marca de orilla a orilla (1080 × 1080). */
function PromoPost({ post, width }: { post: Extract<TodayPost, { kind: 'promo' }>; width: number }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const [liked, setLiked] = useState(false);
  const { burst, show } = useLikeBurst();
  const noticeId = `demo-notice-${post.patio.id}`;
  const comments = demoNoticeCommentCount(noticeId);
  const toggle = (like: boolean) => { setLiked(like); void setNoticeLike(noticeId, like).catch(() => {}); };
  const tap = useDoubleTap(() => {
    if (!liked) toggle(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    show();
  });
  return (
    <View>
      <PlaceHead patio={post.patio} followable={false} />
      <Pressable onPress={tap} accessible={false}>
        <Image source={{ uri: sizedPhoto(post.image, width) }} cachePolicy="memory-disk" style={{ width, height: width, backgroundColor: theme.border }} contentFit="cover" transition={120} accessibilityIgnoresInvertColors />
        <LikeBurst burst={burst} />
      </Pressable>
      <PostActions style={s.actions}
        like={{ count: post.likes + (liked ? 1 : 0), mine: liked, onPress: () => toggle(!liked), label: liked ? 'Quitar me gusta' : `Me gusta el aviso de ${post.patio.name}` }}
        comment={{ count: comments, label: comments ? `Ver ${comments.toLocaleString('es-MX')} comentarios` : 'Comentar',
          onPress: () => router.push({ pathname: '/aviso/[id]', params: { id: noticeId, lugar: post.patio.id, nombre: post.patio.name } }) }}
        share={{ onPress: () => { void shareNotice({ placeId: post.patio.id, placeName: post.patio.name, body: post.body, image: post.image, noticeId }); }, label: 'Compartir el aviso' }} />
      <View style={[s.caption, { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }]}
        accessible accessibilityLabel={`Aviso de ${post.patio.name}: ${post.body}`}>
        <Ionicons name="megaphone-outline" size={IconSize.control} color={theme.accent} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.captionText} allowFontScaling={true}>{noWidow(post.body)}</Text>
        </View>
      </View>
    </View>
  );
}

/** Una lista nueva de alguien que sigues, como en un perfil, con su circulito al final de lo que escribió. */
function ListPost({ post, places }: { post: Extract<TodayPost, { kind: 'list' }>; places: ReadonlyMap<string, Patio> }) {
  const { list } = post;
  return (
    <View>
      <View style={{ paddingHorizontal: 16 }}>
        <ListEditorial list={list} places={places} author={{ name: list.ownerName, handle: list.ownerHandle }} compact
          onPress={() => router.push({ pathname: '/coleccion-publica/[id]', params: { id: list.id } })} />
      </View>
    </View>
  );
}

export function TodayPostView({ post, width, loadPhotos, places }: { post: Exclude<TodayPost, { kind: 'review' }>; width: number; loadPhotos: boolean; places: ReadonlyMap<string, Patio> }) {
  if (post.kind === 'menu') return <MenuPost post={post} width={width} loadPhotos={loadPhotos} />;
  if (post.kind === 'promo') return <PromoPost post={post} width={width} />;
  return <ListPost post={post} places={places} />;
}

/** Las medidas de la reseña (`postStyles`), las mismas en cada publicación de «Hoy». */
function makeStyles(t: Theme) {
  const p = postStyles(t);
  return {
    head: { ...p.head }, headText: { ...p.headText }, actions: { ...p.actions }, caption: { ...p.caption }, line: { ...p.line },
    author: { ...p.author }, place: { ...p.place }, captionText: { ...p.captionText }, captionName: { ...p.captionName },
    allComments: { ...p.allComments }, date: { ...p.date },
  };
}
