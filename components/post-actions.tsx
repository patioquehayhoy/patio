import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';

import { compactCount } from '@/lib/compact-count';
import { iconCentering } from '@/lib/icon-optics';
import { IconSize, useTheme, type Theme } from '@/lib/theme';

// Me gusta · Comentar · Compartir, en ese orden y a la izquierda, como Instagram, Facebook y
// TikTok (Parco, 3 dic 2026: «homologa»). La misma fila en las reseñas y en el aviso especial.
// «Compartir» es la flecha curva de YouTube, Facebook y TikTok, nunca la caja de archivo.

type Props = {
  /** Sin `onPress`, solo dice cuántos (lo propio: no se da «me gusta» a sí mismo). */
  like?: { count: number; mine: boolean; onPress?: () => void; label: string };
  comment?: { count: number; onPress: () => void; label: string; expanded?: boolean };
  share?: { onPress: () => void; label: string };
  style?: StyleProp<ViewStyle>;
};

const SLOP = { top: 4, bottom: 4, left: 8, right: 8 };

export function PostActions({ like, comment, share, style }: Props) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const count = (value: number) => (value > 0 ? compactCount(value) : '');
  return (
    <View style={[s.row, style]}>
      {!!like && (like.onPress ? (
        <TouchableOpacity activeOpacity={0.7} style={s.action} hitSlop={SLOP}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            like.onPress?.();
          }}
          accessibilityRole="button"
          accessibilityLabel={like.label}
          accessibilityValue={like.count ? { text: `${count(like.count)} me gusta` } : undefined}
          accessibilityState={{ selected: like.mine }}>
          <Ionicons name={like.mine ? 'heart' : 'heart-outline'} size={IconSize.control} color={like.mine ? theme.accent : theme.text} style={iconCentering(like.mine ? 'heart' : 'heart-outline', IconSize.control)} />
          {!!like.count && <Text style={[s.count, like.mine && { color: theme.accent }]} allowFontScaling={true}>{count(like.count)}</Text>}
        </TouchableOpacity>
      ) : like.count > 0 ? (
        // Lo propio: cuántos, sin corazón que se toque (como «3 ♥» en las fotos del negocio).
        <View style={s.action} accessible accessibilityLabel={`${count(like.count)} me gusta`}>
          <Ionicons name="heart" size={IconSize.control} color={theme.textMute} style={iconCentering('heart', IconSize.control)} />
          <Text style={[s.count, { color: theme.textSecondary }]} allowFontScaling={true}>{count(like.count)}</Text>
        </View>
      ) : null)}
      {!!comment && (
        <TouchableOpacity activeOpacity={0.7} style={s.action} hitSlop={SLOP}
          onPress={comment.onPress}
          accessibilityRole="button"
          accessibilityLabel={comment.label}
          accessibilityState={comment.expanded !== undefined ? { expanded: comment.expanded } : undefined}>
          <Ionicons name="chatbubble-outline" size={IconSize.control} color={theme.text} style={iconCentering('chatbubble-outline', IconSize.control)} />
          {!!comment.count && <Text style={s.count} allowFontScaling={true}>{count(comment.count)}</Text>}
        </TouchableOpacity>
      )}
      {!!share && (
        <TouchableOpacity activeOpacity={0.7} style={s.action} hitSlop={SLOP}
          onPress={share.onPress}
          accessibilityRole="button"
          accessibilityLabel={share.label}>
          <Ionicons name="arrow-redo-outline" size={IconSize.control} color={theme.text} style={iconCentering('arrow-redo-outline', IconSize.control)} />
        </TouchableOpacity>
      )}
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    // 36 de alto y 4 más arriba y abajo al tocar: 44.
    action: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6 },
    count: { fontSize: 13, lineHeight: 18, fontWeight: '500', color: t.text, fontVariant: ['tabular-nums'] },
  });
}
