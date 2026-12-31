import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Dimensions, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { sizedPhoto } from '@/lib/photo-size';
import { Group } from '@/components/group';
import { LikeBurst, useDoubleTap, useLikeBurst } from '@/components/like-burst';
import { PostActions } from '@/components/post-actions';
import type { PatioNotice } from '@/lib/business-pro';
import { IconSize, Layout, Motion, Radius, Type, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

type Props = {
  notice: Pick<PatioNotice, 'body' | 'kind' | 'image' | 'likes' | 'liked' | 'comments' | 'details'>;
  placeName: string;
  /**
   * public: corazón (y dos toques en la imagen), comentar y compartir. own: el negocio ve
   * cuántos «me gusta» lleva, lee y responde comentarios y comparte; no se da «me gusta» a
   * sí mismo. preview: solo cómo se ve.
   */
  mode: 'public' | 'own' | 'preview';
  /** Vista previa sin aviso todavía: en gris; el naranja llega con el aviso. */
  empty?: boolean;
  /** Lo que dice Patio, no el negocio («Se acabó por hoy»): en el gris del sistema, para que no
   *  se confunda con un aviso suyo (Jev, 15 dic 2026: 94 % lo distingue en gris). */
  system?: boolean;
  onToggleLike?: (like: boolean) => void;
  onComment?: () => void;
  onShare?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * El aviso del lugar en su ficha. El aviso especial se ve como un post: la imagen de la
 * marca de orilla a orilla (cuadrada, 1080 × 1080), debajo me gusta, comentar y compartir
 * (en ese orden, como Instagram, Facebook y TikTok) y el texto: su renglón y, si los tiene,
 * sus detalles (7 dic 2026). Sin «volver a publicar».
 * La misma tarjeta en la ficha, en Mi Patio y en la vista previa de «Promoción».
 */
export function NoticeCard({ notice, placeName, mode, empty = false, system = false, onToggleLike, onComment, onShare, style }: Props) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { burst, show } = useLikeBurst();
  const image = notice.image ?? null;
  const promo = (notice.kind ?? 'promo') === 'promo';
  const likes = notice.likes ?? 0;
  const liked = !!notice.liked;
  const canLike = mode === 'public' && promo && !!onToggleLike;
  const canShare = mode !== 'preview' && promo && !!onShare;
  const canComment = mode !== 'preview' && promo && !!onComment;
  const showLikes = canLike || (mode === 'own' && promo && likes > 0);
  const withActions = showLikes || canComment || canShare;
  const comments = notice.comments ?? 0;
  // Los detalles de la promoción (7 dic 2026): solo aquí, durante sus 24 horas; nunca en la notificación.
  const details = notice.details?.trim() || null;
  const icon = notice.kind === 'operation' ? 'time-outline' : notice.kind === 'fresh' ? 'flame-outline' : 'megaphone-outline';

  // Dos toques: me gusta (nunca lo quita). Un toque no hace nada, como en Instagram.
  const tapImage = useDoubleTap(() => {
    if (!liked) onToggleLike?.(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    show();
  });
  const actions = withActions && (
    <PostActions
      style={image ? s.actionsUnderImage : s.actionsUnderText}
      like={showLikes ? {
        count: likes,
        mine: liked,
        onPress: canLike ? () => onToggleLike?.(!liked) : undefined,
        label: liked ? 'Quitar me gusta' : `Me gusta el aviso de ${placeName}`,
      } : undefined}
      comment={canComment && onComment ? { count: comments, onPress: onComment, label: comments ? `Ver ${comments.toLocaleString('es-MX')} comentarios` : 'Comentar' } : undefined}
      share={canShare && onShare ? { onPress: onShare, label: 'Compartir el aviso' } : undefined}
    />
  );

  return (
    <Group padded={!image} outline={null} style={[s.notice, (empty || system) && s.noticeEmpty, !!image && s.noticeWithImage, style]}>
      {!!image && (
        <Pressable onPress={tapImage} disabled={!canLike} accessible={false}>
          <Image source={{ uri: sizedPhoto(image, Dimensions.get('window').width) }} style={[s.noticeImage, { backgroundColor: theme.fill }]} contentFit="cover" cachePolicy="memory-disk" transition={Motion.ms} accessibilityIgnoresInvertColors />
          {canLike && <LikeBurst burst={burst} />}
        </Pressable>
      )}
      {!!image && actions}
      <View style={image ? [s.noticeRow, withActions && s.noticeRowAfterActions] : s.noticeRowPlain}
        accessible accessibilityLabel={`Aviso de ${placeName}: ${notice.body}${details ? `. ${details}` : ''}`} accessibilityValue={image ? { text: 'Con imagen' } : undefined}>
        <Ionicons name={icon} size={IconSize.control} color={empty ? theme.textMute : system ? theme.textSecondary : theme.accent} />
        <View style={s.noticeCopy}>
          <Text style={[s.noticeText, empty && s.noticeTextEmpty]} allowFontScaling={true}>{noWidow(notice.body)}</Text>
          {!!details && <Text style={s.noticeDetails} allowFontScaling={true}>{noWidow(details)}</Text>}
        </View>
      </View>
      {!image && actions}
    </Group>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    // Esquina de la hoja menos su margen: concéntrica con la ficha.
    notice: { borderRadius: Radius.sheet - Layout.screen, borderCurve: 'continuous', backgroundColor: t.accentSoft },
    noticeEmpty: { backgroundColor: t.fill },
    noticeWithImage: { overflow: 'hidden' },
    noticeImage: { width: '100%', aspectRatio: 1 },
    noticeRowPlain: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    noticeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: Layout.inset },
    // La fila de acciones mide 36 (el ícono de 20 con 8 arriba y abajo): 12 a la vista.
    noticeRowAfterActions: { paddingTop: 4 },
    noticeCopy: { flex: 1, minWidth: 0 },
    noticeText: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    noticeTextEmpty: { color: t.textSecondary },
    // Los detalles de la promoción, bajo el renglón: el segundo renglón del sistema, a 2.
    noticeDetails: { ...Type.note, marginTop: 2, color: t.textSecondary },
    // Como un post (components/post-actions): debajo de la imagen, a 12 a la vista.
    actionsUnderImage: { paddingHorizontal: Layout.inset, paddingTop: 4 },
    actionsUnderText: { marginTop: 4 },
  });
}
