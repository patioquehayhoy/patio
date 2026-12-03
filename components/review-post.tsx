import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Group, Row } from '@/components/group';
import { LikeBurst, useDoubleTap, useLikeBurst } from '@/components/like-burst';
import { PostActions } from '@/components/post-actions';
import { photoPlaceholder } from '@/lib/photo-hash';
import type { AuthorReview } from '@/lib/ratings';
import { Layout, useTheme, type Theme } from '@/lib/theme';

type Props = {
  review: AuthorReview;
  /** Ancho de la tarjeta: las fotos van de orilla a orilla, cuadradas. */
  width: number;
  /** La foto que se tocó en el perfil. */
  initialPhoto?: number;
  /** Falso mientras la reseña está lejos: solo se pinta la vista previa difuminada. */
  loadPhotos: boolean;
  like: { count: number; mine: boolean };
  comments: number;
  /** Sin esto (lo propio), solo se ve cuántos «me gusta». */
  onToggleLike?: (like: boolean) => void;
  onComment: () => void;
  onShare: () => void;
  onOpenPlace: () => void;
  /** Tocar el platillo escrito sobre la foto: la ficha ya en ese platillo. */
  onOpenDish?: (dish: string) => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Una reseña en el perfil de quien la escribió, como un post (Parco, 3 dic 2026: tocar una
 * foto del perfil se queda en el perfil; el lugar es la segunda acción). Arriba el lugar
 * (se toca para ir a su ficha), las fotos de orilla a orilla, me gusta · comentar ·
 * compartir y lo que escribió. Igual que el aviso especial (components/notice-card). El
 * platillo escrito sobre la foto lleva a ese platillo en la ficha (Parco: «que sí haya una
 * forma de ir a ver el platillo exacto»).
 */
export function ReviewPost({ review, width, initialPhoto = 0, loadPhotos, like, comments, onToggleLike, onComment, onShare, onOpenPlace, onOpenDish, style }: Props) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const photos = review.photos ?? [];
  const many = photos.length > 1;
  const { burst, show } = useLikeBurst();
  // Dos toques: me gusta (nunca lo quita). Un toque no hace nada, como en Instagram.
  const tapPhoto = useDoubleTap(() => {
    if (!onToggleLike) return;
    if (!like.mine) onToggleLike(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    show();
  });
  const date = new Date(review.timestamp).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const start = Math.min(Math.max(0, initialPhoto), Math.max(0, photos.length - 1));

  const actions = (
    <PostActions
      style={photos.length ? s.actionsUnderPhotos : s.actionsUnderText}
      like={{
        count: like.count,
        mine: like.mine,
        onPress: onToggleLike ? () => onToggleLike(!like.mine) : undefined,
        label: like.mine ? 'Quitar me gusta' : `Me gusta la reseña de ${review.placeName}`,
      }}
      comment={{ count: comments, onPress: onComment, label: comments ? `Ver ${comments.toLocaleString('es-MX')} comentarios` : 'Comentar' }}
      share={{ onPress: onShare, label: 'Compartir reseña' }}
    />
  );

  return (
    <Group style={[s.post, style]}>
      {/* La segunda acción: el lugar, con su flecha. */}
      <Row title={review.placeName} strong sub={date} chevron onPress={onOpenPlace}
        accessibilityRole="link" accessibilityLabel={`${review.placeName}, ${date}. Ver el lugar`} />
      {!!photos.length && (
        <View style={{ width, height: width }}>
          <FlatList
            data={photos}
            horizontal
            pagingEnabled
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={start}
            initialNumToRender={start + 1}
            windowSize={3}
            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            keyExtractor={(photo, index) => `${photo.id ?? photo.url}-${index}`}
            renderItem={({ item: photo, index }) => (
              <Pressable
                onPress={tapPhoto}
                accessibilityRole="image"
                accessibilityLabel={`${photo.dish ? `Foto de ${photo.dish}` : 'Foto de la visita'}${many ? `. ${index + 1} de ${photos.length}` : ''}`}
                accessibilityActions={[
                  ...(onToggleLike ? [{ name: 'like', label: like.mine ? 'Quitar me gusta' : 'Me gusta' }] : []),
                  ...(onOpenDish && photo.dish ? [{ name: 'dish', label: `Ver ${photo.dish} en ${review.placeName}` }] : []),
                ]}
                onAccessibilityAction={(event) => {
                  if (event.nativeEvent.actionName === 'dish' && photo.dish) onOpenDish?.(photo.dish);
                  else onToggleLike?.(!like.mine);
                }}>
                <Image
                  source={loadPhotos ? { uri: photo.url } : null}
                  placeholder={photoPlaceholder(photo.hash)}
                  placeholderContentFit="cover"
                  style={{ width, height: width, backgroundColor: theme.border }}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  priority={index === start ? 'high' : 'low'}
                  transition={120}
                  accessibilityIgnoresInvertColors
                />
                {/* De qué platillo es y cuál de cuántas, fundidos dentro de la foto (como las
                    fotos de un platillo en la ficha): viajan con ella. El platillo, con su
                    flecha, abre la ficha en él. */}
                {(!!photo.dish || many) && (
                  <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)']} style={s.fade} pointerEvents="box-none">
                    <View style={s.dishSlot} pointerEvents="box-none">
                      {!!photo.dish && (onOpenDish ? (
                        <Pressable style={s.dishLink} hitSlop={{ top: 13, bottom: 13, left: 12, right: 12 }} onPress={() => onOpenDish(photo.dish!)}
                          accessibilityRole="link" accessibilityLabel={`Ver ${photo.dish} en ${review.placeName}`}>
                          <Text style={s.dishText} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{photo.dish}</Text>
                          <Ionicons name="chevron-forward" size={12} color="#FFFFFF" style={s.dishChevron} />
                        </Pressable>
                      ) : (
                        <Text style={s.dishText} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{photo.dish}</Text>
                      ))}
                    </View>
                    {many && (
                      <Text style={s.counter} allowFontScaling={true} maxFontSizeMultiplier={1.4}>
                        {`${(index + 1).toLocaleString('es-MX')}/${photos.length.toLocaleString('es-MX')}`}
                      </Text>
                    )}
                  </LinearGradient>
                )}
              </Pressable>
            )}
          />
          {!!onToggleLike && <LikeBurst burst={burst} />}
        </View>
      )}
      {!!photos.length && actions}
      <View style={photos.length ? s.captionAfterActions : s.caption}>
        <View style={s.stars} accessible accessibilityLabel={`${review.stars} de 5 estrellas`}>
          {Array.from({ length: 5 }, (_, star) => (
            <Ionicons key={star} name={star < review.stars ? 'star' : 'star-outline'} size={16} color={theme.accent} />
          ))}
        </View>
        {!!review.note && <Text style={s.note} allowFontScaling={true}>{review.note}</Text>}
        {!photos.length && actions}
      </View>
    </Group>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    post: { overflow: 'hidden' },
    // Velo abajo de la foto: el platillo y «2/3» se leen sobre cualquier foto.
    fade: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 32, paddingBottom: 12, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
    dishSlot: { flex: 1, minWidth: 0, alignItems: 'flex-start' },
    dishLink: { flexDirection: 'row', alignItems: 'center', gap: 2, maxWidth: '100%' },
    dishText: { flexShrink: 1, color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
    dishChevron: { textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
    counter: { color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '500', fontVariant: ['tabular-nums'], textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
    // Como el aviso: la fila de acciones mide 36 (el ícono de 20 con 8 arriba y abajo).
    actionsUnderPhotos: { paddingHorizontal: Layout.inset, paddingTop: 4 },
    actionsUnderText: { marginTop: 4 },
    // Sin fotos, las acciones cierran la tarjeta: 8 bajo el ícono y 4 más, 12.
    caption: { paddingHorizontal: Layout.inset, paddingBottom: 4 },
    captionAfterActions: { paddingHorizontal: Layout.inset, paddingTop: 4, paddingBottom: Layout.inset },
    stars: { flexDirection: 'row', gap: 4 },
    note: { marginTop: 8, fontSize: 15, lineHeight: 20, color: t.text },
  });
}
