import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Group } from '@/components/group';
import { PostActions } from '@/components/post-actions';
import type { PatioNotice } from '@/lib/business-pro';
import { IconSize, Layout, Radius, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Dos toques seguidos en la imagen, como en Instagram (el mismo tiempo que las fotos de
// los platillos, components/dish-gallery.tsx).
const TAP_MS = 280;

type Props = {
  notice: Pick<PatioNotice, 'body' | 'kind' | 'image' | 'likes' | 'liked' | 'comments'>;
  placeName: string;
  /**
   * public: corazón (y dos toques en la imagen), comentar y compartir. own: el negocio ve
   * cuántos «me gusta» lleva, lee y responde comentarios y comparte; no se da «me gusta» a
   * sí mismo. preview: solo cómo se ve.
   */
  mode: 'public' | 'own' | 'preview';
  onToggleLike?: (like: boolean) => void;
  onComment?: () => void;
  onShare?: () => void;
  /** El texto de ejemplo, mientras no se escribe el aviso. */
  muted?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * El aviso del lugar en su ficha. El aviso especial se ve como un post: la imagen de la
 * marca de orilla a orilla (cuadrada, 1080 × 1080), debajo me gusta, comentar y compartir
 * (en ese orden, como Instagram, Facebook y TikTok) y el texto. Sin «volver a publicar».
 * La misma tarjeta en la ficha, en Mi Patio y en la vista previa de «Aviso especial».
 */
export function NoticeCard({ notice, placeName, mode, onToggleLike, onComment, onShare, muted = false, style }: Props) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const burst = useRef(new Animated.Value(0)).current;
  const lastTap = useRef(0);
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
  const icon = notice.kind === 'operation' ? 'time-outline' : notice.kind === 'fresh' ? 'flame-outline' : 'megaphone-outline';

  const showBurst = () => {
    burst.setValue(0);
    Animated.sequence([
      Animated.spring(burst, { toValue: 1, stiffness: 320, damping: 14, mass: 0.6, useNativeDriver: true }),
      Animated.timing(burst, { toValue: 0, duration: 200, delay: 260, useNativeDriver: true }),
    ]).start();
  };
  // Dos toques: me gusta (nunca lo quita). Un toque no hace nada, como en Instagram.
  const tapImage = () => {
    const now = Date.now();
    if (now - lastTap.current >= TAP_MS) { lastTap.current = now; return; }
    lastTap.current = 0;
    if (!liked) onToggleLike?.(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    showBurst();
  };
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
    <Group padded={!image} outline={null} style={[s.notice, !!image && s.noticeWithImage, style]}>
      {!!image && (
        <Pressable onPress={tapImage} disabled={!canLike} accessible={false}>
          <Image source={{ uri: image }} style={s.noticeImage} contentFit="cover" transition={200} accessibilityIgnoresInvertColors />
          {canLike && (
            <Animated.View
              pointerEvents="none"
              style={[s.burst, { opacity: burst, transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
              <Ionicons name="heart" size={72} color="#FFFFFF" />
            </Animated.View>
          )}
        </Pressable>
      )}
      {!!image && actions}
      <View style={image ? [s.noticeRow, withActions && s.noticeRowAfterActions] : s.noticeRowPlain}
        accessible accessibilityLabel={`Aviso de ${placeName}: ${notice.body}`}>
        <Ionicons name={icon} size={IconSize.control} color={theme.accent} />
        <Text style={[s.noticeText, muted && { color: theme.textMute }]} allowFontScaling={true}>{noWidow(notice.body)}</Text>
      </View>
      {!image && actions}
    </Group>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    // Esquina de la hoja menos su margen: concéntrica con la ficha.
    notice: { borderRadius: Radius.sheet - Layout.screen, borderCurve: 'continuous', backgroundColor: t.accentSoft },
    noticeWithImage: { overflow: 'hidden' },
    noticeImage: { width: '100%', aspectRatio: 1 },
    burst: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
    noticeRowPlain: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    noticeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: Layout.inset },
    // La fila de acciones mide 36 (el ícono de 20 con 8 arriba y abajo): 12 a la vista.
    noticeRowAfterActions: { paddingTop: 4 },
    noticeText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    // Como un post (components/post-actions): debajo de la imagen, a 12 a la vista.
    actionsUnderImage: { paddingHorizontal: Layout.inset, paddingTop: 4 },
    actionsUnderText: { marginTop: 4 },
  });
}
