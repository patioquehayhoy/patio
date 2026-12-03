import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';

import { Group } from '@/components/group';
import type { PatioNotice } from '@/lib/business-pro';
import { IconSize, Layout, Radius, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Dos toques seguidos en la imagen, como en Instagram (el mismo tiempo que las fotos de
// los platillos, components/dish-gallery.tsx).
const TAP_MS = 280;

type Props = {
  notice: Pick<PatioNotice, 'body' | 'kind' | 'image' | 'likes' | 'liked'>;
  placeName: string;
  /**
   * public: corazón (y dos toques en la imagen) y compartir. own: el negocio ve cuántos
   * «me gusta» lleva y comparte; no se da «me gusta» a sí mismo. preview: solo cómo se ve.
   */
  mode: 'public' | 'own' | 'preview';
  onToggleLike?: (like: boolean) => void;
  onShare?: () => void;
  /** El texto de ejemplo, mientras no se escribe el aviso. */
  muted?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * El aviso del lugar en su ficha. El aviso especial se ve como un post: la imagen de la
 * marca de orilla a orilla (cuadrada, 1080 × 1080), debajo el corazón y compartir, y el
 * texto. Sin comentarios ni «volver a publicar». La misma tarjeta en la ficha, en Mi Patio
 * y en la vista previa de «Aviso especial».
 */
export function NoticeCard({ notice, placeName, mode, onToggleLike, onShare, muted = false, style }: Props) {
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
  const showLikes = canLike || (mode === 'own' && promo && likes > 0);
  const withActions = showLikes || canShare;
  const count = likes > 0 ? likes.toLocaleString('es-MX') : '';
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
  const toggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onToggleLike?.(!liked);
  };

  const actions = withActions && (
    <View style={image ? s.actionsUnderImage : s.actionsUnderText}>
      {canLike ? (
        <TouchableOpacity activeOpacity={0.7} onPress={toggle} hitSlop={11} style={s.action}
          accessibilityRole="button"
          accessibilityLabel={liked ? 'Quitar me gusta' : `Me gusta el aviso de ${placeName}`}
          accessibilityValue={likes ? { text: `${count} me gusta` } : undefined}
          accessibilityState={{ selected: liked }}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={IconSize.tile} color={liked ? theme.accent : theme.text} />
          {!!count && <Text style={[s.count, liked && { color: theme.accent }]} allowFontScaling={true}>{count}</Text>}
        </TouchableOpacity>
      ) : showLikes ? (
        // Lo propio: cuántos, sin corazón que se toque (como «3 ♥» en las fotos del negocio).
        <View style={s.action} accessible accessibilityLabel={`${count} me gusta`}>
          <Ionicons name="heart" size={IconSize.tile} color={theme.textMute} />
          <Text style={[s.count, { color: theme.textSecondary }]} allowFontScaling={true}>{count}</Text>
        </View>
      ) : null}
      {canShare && (
        <TouchableOpacity activeOpacity={0.7} onPress={onShare} hitSlop={11} style={s.action}
          accessibilityRole="button" accessibilityLabel="Compartir el aviso">
          <Ionicons name="share-outline" size={IconSize.tile} color={theme.text} />
        </TouchableOpacity>
      )}
    </View>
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
    noticeRowAfterActions: { paddingTop: 8 },
    noticeText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    // Como un post: el corazón con su cuenta y compartir, a la izquierda, debajo de la imagen.
    actionsUnderImage: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: Layout.inset, paddingTop: Layout.inset },
    actionsUnderText: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: Layout.inset },
    action: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: 6 },
    count: { fontSize: 13, lineHeight: 18, fontWeight: '500', color: t.text, fontVariant: ['tabular-nums'] },
  });
}
