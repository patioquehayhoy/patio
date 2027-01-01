import { BlurView } from 'expo-blur';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { Edge } from '@/components/edge';
import { ANDROID_ICONS, TintIcon } from '@/components/tint-icon';
import { VerifiedMark } from '@/components/verified-mark';
import { compactCount } from '@/lib/compact-count';
import { floatingSurfaceShadow, regularGlass } from '@/lib/surface-styles';
import { Layout, Radius, useTheme, type Theme } from '@/lib/theme';

// Un comentario y el campo para escribir uno: lo mismo en las reseñas de la ficha y en
// el aviso especial (Parco, 3 dic 2026: «homologa»). La burbuja va en el gris del sistema
// (`fill`), translúcido: sobre la caja, sobre el lienzo del panel y sobre la luz de atrás
// (Parco, 31 dic 2026; antes iba en el negro del fondo y en el panel no se veía).

type CommentItemProps = {
  /** Como se muestra: el nombre público o el del negocio, nunca «Tú». */
  author: string;
  body: string;
  timeLabel?: string;
  mine?: boolean;
  /** Lo escribió el negocio: lleva su sello. */
  byPatio?: boolean;
  like: { count: number; mine: boolean };
  onLike: () => void;
  onOpenAuthor?: () => void;
  onReply?: () => void;
  onDelete?: () => void;
  onReport?: () => void;
};

export function CommentItem({ author, body, timeLabel, mine = false, byPatio = false, like, onLike, onOpenAuthor, onReply, onDelete, onReport }: CommentItemProps) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const action = (label: string, accessibilityLabel: string, onPress: () => void, selected?: boolean) => (
    <TouchableOpacity activeOpacity={0.7}
      style={s.textAction}
      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected !== undefined ? { selected } : undefined}>
      <Text style={[s.textActionLabel, selected && { color: theme.accent }]}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={s.item}>
      <View style={s.bubble}>
        <View style={s.head}>
          {onOpenAuthor ? (
            <TouchableOpacity activeOpacity={0.7} onPress={onOpenAuthor} accessibilityRole="link" accessibilityLabel={`Ver perfil de ${author}${byPatio ? ', negocio verificado' : ''}`} hitSlop={{ top: 6, bottom: 6 }} style={s.authorLink}>
              <Text style={s.author}>{author}{byPatio && <VerifiedMark fontSize={AUTHOR_SIZE} />}</Text>
            </TouchableOpacity>
          ) : <Text style={s.author} accessibilityLabel={byPatio ? `${author}, negocio verificado` : undefined}>{author}{byPatio && <VerifiedMark fontSize={AUTHOR_SIZE} />}</Text>}
        </View>
        <Text style={s.text}>{body}</Text>
      </View>
      <View style={s.actions}>
        {!!timeLabel && <Text style={s.time}>{timeLabel}</Text>}
        {action(`Me gusta${like.count ? ` · ${compactCount(like.count)}` : ''}`, `Me gusta el comentario de ${mine ? 'ti' : author}`, onLike, like.mine)}
        {!!onReply && action('Responder', `Responder a ${mine ? 'tu comentario' : author}`, onReply)}
        {!!onDelete && action('Eliminar', mine ? 'Eliminar tu comentario' : `Eliminar el comentario de ${author}`, onDelete)}
        {!!onReport && action('Reportar', `Reportar el comentario de ${author}`, onReport)}
      </View>
    </View>
  );
}

/** La conversación: una línea fina a la izquierda y las respuestas un paso adentro. */
export function CommentList({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { theme } = useTheme();
  return <View style={[makeStyles(theme).list, style]}>{children}</View>;
}
export function CommentReplies({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  return <View style={makeStyles(theme).replies}>{children}</View>;
}

type CommentComposerProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  sending: boolean;
  onSend: () => void;
  /** «Publicar comentario» o «Publicar respuesta». */
  sendLabel?: string;
  autoFocus?: boolean;
  /** 280 en un comentario; la respuesta del negocio a una reseña, 600. */
  maxLength?: number;
  /**
   * Abajo del panel de comentarios, flotando sobre la conversación: una cápsula de vidrio con
   * el botón de enviar adentro, sin barra detrás (Parco, 31 dic 2026: «sin la barra, solo la
   * pleca redonda»). Adentro de una caja (la ficha, Actividad) va el campo gris de siempre.
   */
  floating?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function CommentComposer({ value, onChangeText, placeholder, sending, onSend, sendLabel = 'Publicar comentario', autoFocus, maxLength = 280, floating = false, style }: CommentComposerProps) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { fontScale } = useWindowDimensions();
  const off = !value.trim() || sending;
  // Alto fijo, sin relleno arriba ni abajo y con su tamaño de letra, como el buscador: sin
  // eso iOS dejaba «Escribe un comentario» caído en el campo (Parco, 3 dic 2026).
  const height = Math.max(Layout.compact, Math.ceil(20 * fontScale + 16));
  const send = (
    <TouchableOpacity activeOpacity={0.85}
      // Apagado, en el gris (un solo sistema), no el naranja deslavado.
      style={[floating ? s.capsuleSend : s.send, off && { backgroundColor: theme.fill }]}
      hitSlop={floating ? 4 : 3}
      disabled={off}
      onPress={onSend}
      accessibilityRole="button"
      accessibilityLabel={sending ? sendLabel.replace('Publicar', 'Publicando') : sendLabel}
      accessibilityState={{ disabled: off, busy: sending }}>
      <SymbolView name="paperplane.fill" size={15} weight="semibold" tintColor={off ? theme.textMute : '#FFFFFF'} fallback={<TintIcon source={ANDROID_ICONS.send} size={15} color={off ? theme.textMute : '#FFFFFF'} />} />
    </TouchableOpacity>
  );
  if (floating) {
    // 44 de alto (el toque de Apple) y el botón de 36 a 4 de la orilla: sus curvas van juntas.
    const capsule = Math.max(CAPSULE, Math.ceil(20 * fontScale + 24));
    return (
      <View style={[s.capsuleShadow, floatingSurfaceShadow(theme.isDark), { borderRadius: capsule / 2 }, style]}>
        <View style={[s.capsule, { height: capsule, borderRadius: capsule / 2, backgroundColor: theme.glass }]}>
          <BlurView {...regularGlass(theme.isDark)} style={StyleSheet.absoluteFill} pointerEvents="none" />
          <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={theme.textMute} style={[s.capsuleInput, { height: capsule }]} maxLength={maxLength} autoFocus={autoFocus} accessibilityLabel={placeholder} />
          {send}
          <Edge radius={capsule / 2} round />
        </View>
      </View>
    );
  }
  return (
    <View style={[s.composer, style]}>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={theme.textMute} style={[s.input, { height }]} maxLength={maxLength} autoFocus={autoFocus} accessibilityLabel={placeholder} />
      {send}
    </View>
  );
}

// El nombre de quien comenta, 12/16 (el sello mide con él).
const AUTHOR_SIZE = 12;
// La cápsula que flota abajo del panel y su botón de enviar, redondos los dos.
const CAPSULE = 44;
const SEND = 36;

function makeStyles(t: Theme) {
  return StyleSheet.create({
    list: { marginTop: 8, gap: 4, paddingLeft: 8, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: t.border },
    replies: { marginLeft: 16, paddingLeft: 8, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: t.border, gap: 4 },
    item: { alignItems: 'flex-start' },
    bubble: { maxWidth: '94%', paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.row, borderCurve: 'continuous', backgroundColor: t.fill },
    head: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 4 },
    author: { flexShrink: 1, minWidth: 0, fontSize: AUTHOR_SIZE, lineHeight: 16, fontWeight: '700', color: t.text },
    authorLink: { flexShrink: 1, minWidth: 0 },
    text: { marginTop: 2, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    // Con letra grande las acciones bajan de renglón y crecen (nunca se enciman).
    actions: { minHeight: 28, paddingLeft: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
    time: { paddingHorizontal: 4, fontSize: 11, lineHeight: 14, color: t.textMute },
    textAction: { minHeight: 28, paddingHorizontal: 4, justifyContent: 'center' },
    textActionLabel: { fontSize: 11, lineHeight: 14, fontWeight: '700', color: t.textSecondary },
    // El campo cierra la caja: 12 abajo, como a los lados (la caja deja 4 y el renglón 8),
    // y en la esquina su curva es la de la caja menos 12.
    composer: { marginTop: 8, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
    input: { flex: 1, paddingVertical: 0, paddingHorizontal: 12, fontSize: 15, fontWeight: '400', borderRadius: Radius.card - Layout.inset, borderCurve: 'continuous', color: t.text, backgroundColor: t.fill },
    send: { width: Layout.compact, height: Layout.compact, borderRadius: Radius.card - Layout.inset, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', backgroundColor: t.accent },
    capsuleShadow: { flexDirection: 'row' },
    capsule: { flex: 1, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: (CAPSULE - SEND) / 2, gap: 8 },
    capsuleInput: { flex: 1, minWidth: 0, paddingVertical: 0, paddingHorizontal: 0, fontSize: 15, fontWeight: '400', color: t.text },
    capsuleSend: { width: SEND, height: SEND, borderRadius: SEND / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: t.accent },
  });
}
