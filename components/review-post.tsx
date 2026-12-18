import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';

import { AvatarCircle } from '@/components/avatar-circle';
import { LikeBurst, useDoubleTap, useLikeBurst } from '@/components/like-burst';
import { PostActions } from '@/components/post-actions';
import { PostPhotos } from '@/components/post-photos';
import type { AuthorReview } from '@/lib/ratings';
import { Layout, Press, useTheme, type Theme } from '@/lib/theme';
import type { PostLike } from '@/lib/use-review-posts';

export { POST_PHOTO_RATIO } from '@/components/post-photos';

type Props = {
  review: AuthorReview;
  /** Quién la escribió: su nombre público y su foto. */
  author: { name: string; avatarUrl?: string };
  /** Ancho de la pantalla: las fotos van de orilla a orilla. */
  width: number;
  /** La foto que se tocó en el perfil. */
  initialPhoto?: number;
  /** Falso mientras la reseña está lejos: solo se pinta la vista previa difuminada. */
  loadPhotos: boolean;
  like: PostLike;
  comments: number;
  /** Sin esto (lo propio), solo se ve cuántos «me gusta». */
  onToggleLike?: (like: boolean) => void;
  onComment: () => void;
  onShare: () => void;
  onOpenPlace: () => void;
  /** Tocar el platillo escrito sobre la foto: la ficha ya en ese platillo. */
  onOpenDish?: (dish: string) => void;
  /** Las fotos de la reseña: de aquí sale y aquí regresa el zoom. */
  photoRef?: (view: View | null) => void;
  /** Cuál foto se ve ahora (para regresar a su cuadro). */
  onPhotoChange?: (index: number) => void;
  /** En «Hoy» todo es de hoy: sin fecha. */
  showDate?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Una reseña como un post de Instagram (Parco, 3 dic 2026: «inspirémonos de Instagram, la
 * colocación de la foto y la jerarquía de la info»). Arriba quién la escribió y, debajo, el
 * lugar: tocarlo abre su ficha. Las fotos de orilla a orilla (el platillo, con su flecha,
 * abre la ficha en él), me gusta · comentar · compartir, las estrellas y lo que escribió
 * (dos renglones y «más»), «Ver los 2 comentarios» y la fecha. Sin caja.
 */
export function ReviewPost({ review, author, width, initialPhoto = 0, loadPhotos, like, comments, onToggleLike, onComment, onShare, onOpenPlace, onOpenDish, photoRef, onPhotoChange, showDate = true, style }: Props) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const photos = review.photos ?? [];
  const { burst, show } = useLikeBurst();
  // Dos toques: me gusta (nunca lo quita). Un toque no hace nada, como en Instagram.
  const tapPhoto = useDoubleTap(() => {
    if (!onToggleLike) return;
    if (!like.mine) onToggleLike(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    show();
  });

  const actions = (
    <PostActions
      style={s.actions}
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
  const stars = (
    <View style={s.stars} accessible accessibilityLabel={`${review.stars} de 5 estrellas`}>
      {Array.from({ length: 5 }, (_, star) => (
        <Ionicons key={star} name={star < review.stars ? 'star' : 'star-outline'} size={16} color={theme.accent} />
      ))}
    </View>
  );

  return (
    <View style={style}>
      {/* Quién y, debajo, el lugar: la segunda acción. */}
      <TouchableOpacity activeOpacity={Press.control} style={s.head} onPress={onOpenPlace}
        accessibilityRole="link" accessibilityLabel={`${author.name} en ${review.placeName}. Ver el lugar`}>
        <AvatarCircle name={author.name} avatarUrl={author.avatarUrl} size={32} backgroundColor={theme.fill} textColor={theme.textSecondary} />
        <View style={s.headText}>
          <Text style={s.author} allowFontScaling={true}>{author.name}</Text>
          <Text style={s.place} allowFontScaling={true}>{review.placeName}</Text>
        </View>
      </TouchableOpacity>
      {!!photos.length && (
        <PostPhotos
          photos={photos}
          width={width}
          initialPhoto={initialPhoto}
          loadPhotos={loadPhotos}
          placeName={review.placeName}
          onTap={tapPhoto}
          like={onToggleLike ? { mine: like.mine, onToggle: () => onToggleLike(!like.mine) } : undefined}
          onOpenDish={onOpenDish}
          photoRef={photoRef}
          onPhotoChange={onPhotoChange}>
          {!!onToggleLike && <LikeBurst burst={burst} />}
        </PostPhotos>
      )}
      {photos.length ? <>{actions}{stars}</> : stars}
      {!!review.note && <Caption name={author.name} note={review.note} theme={theme} />}
      {!photos.length && actions}
      {comments > 0 && (
        <TouchableOpacity activeOpacity={Press.control} style={s.line} onPress={onComment} accessibilityRole="button">
          <Text style={s.allComments} allowFontScaling={true}>
            {comments === 1 ? 'Ver 1 comentario' : `Ver los ${comments.toLocaleString('es-MX')} comentarios`}
          </Text>
        </TouchableOpacity>
      )}
      {showDate && <Text style={s.date} allowFontScaling={true}>{postDate(review.timestamp)}</Text>}
    </View>
  );
}

/**
 * Lo que escribió, después de su nombre en negritas, como el pie de un post: dos renglones y
 * «más»; tocarlo lo abre completo ahí mismo. El texto completo se mide sin verse.
 */
export function Caption({ name, note, theme }: { name: string; note: string; theme: Theme }) {
  const s = makeStyles(theme);
  const [lines, setLines] = useState<string[] | null>(null);
  const [open, setOpen] = useState(false);
  const clamp = !open && !!lines && lines.length > 2;
  // Los dos primeros renglones sin el nombre; del final se quitan palabras hasta dejar lugar a «… más».
  let cut = clamp ? `${lines[0]}${lines[1]}`.slice(name.length).trimEnd() : '';
  for (let freed = 0; clamp && freed < 6;) {
    const last = /\s+\S+$/.exec(cut)?.[0];
    if (!last) break;
    cut = cut.slice(0, -last.length);
    freed += last.length;
  }
  return (
    <View style={s.caption}>
      {!open && (
        <Text style={[s.captionText, s.measure]} onTextLayout={(event) => setLines(event.nativeEvent.lines.map((line) => line.text))}
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants" allowFontScaling={true}>
          {`${name} ${note}`}
        </Text>
      )}
      {clamp ? (
        <Text style={s.captionText} onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${name}. ${note}`} accessibilityHint="Muestra la reseña completa" allowFontScaling={true}>
          <Text style={s.captionName}>{name}</Text>{`${cut}… `}<Text style={s.captionMore}>más</Text>
        </Text>
      ) : (
        <Text style={s.captionText} allowFontScaling={true}>
          <Text style={s.captionName}>{name}</Text>{` ${note}`}
        </Text>
      )}
    </View>
  );
}

/** «Hace 5 horas» el mismo día; después, «1 de diciembre» (con año si es de otro). */
export function postDate(timestamp: number) {
  const minutes = Math.floor((Date.now() - timestamp) / 60_000);
  if (minutes < 1) return 'Hace un momento';
  if (minutes < 60) return `Hace ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
  const date = new Date(timestamp);
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', ...(date.getFullYear() === new Date().getFullYear() ? null : { year: 'numeric' }) });
}

export function postStyles(t: Theme) {
  return makeStyles(t);
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    head: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Layout.screen, paddingVertical: 8 },
    headText: { flex: 1, minWidth: 0 },
    author: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    place: { fontSize: 13, lineHeight: 18, color: t.text },
    // La fila de acciones mide 36 (el ícono de 20 con 8 arriba y abajo).
    actions: { paddingHorizontal: Layout.screen, paddingTop: 4 },
    stars: { flexDirection: 'row', gap: 4, paddingHorizontal: Layout.screen, marginTop: 4 },
    caption: { paddingHorizontal: Layout.screen, marginTop: 4 },
    captionText: { fontSize: 15, lineHeight: 20, color: t.text },
    captionName: { fontWeight: '700' },
    captionMore: { color: t.textSecondary },
    measure: { position: 'absolute', left: Layout.screen, right: Layout.screen, opacity: 0 },
    line: { paddingHorizontal: Layout.screen, marginTop: 4 },
    allComments: { fontSize: 15, lineHeight: 20, color: t.textSecondary },
    date: { fontSize: 12, lineHeight: 16, color: t.textSecondary, paddingHorizontal: Layout.screen, marginTop: 4 },
  });
}
