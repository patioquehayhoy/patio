import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizedPhoto } from '@/lib/photo-size';
import { Edge } from '@/components/edge';
import { SHEET_SPRING } from '@/lib/sheet-motion';
import { floatingSurfaceShadow } from '@/lib/surface-styles';
import { Layout, Motion, Radius, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { photoPlaceholder } from '@/lib/photo-hash';
import { noWidow } from '@/lib/typography';

export type DishPeekItem = {
  name: string;
  description?: string;
  price?: string;
  /** La mejor foto: la del negocio o, sin ella, la primera de un cliente. */
  photo: string;
  /** Vista previa instantánea (lib/photo-hash.ts). */
  hash?: string;
  /** Quién subió la foto (el lugar o la persona). */
  by?: string;
  /** Cuántas fotos tiene el platillo; con varias se dice dentro de la foto. */
  count?: number;
};

// Foto del platillo al mantenerlo presionado (2026-11-15, idea de Parco): el
// menú se queda como lista de texto; quien no sabe qué es algo lo mantiene
// presionado y ve la foto grande con su descripción. Se cierra al soltar,
// como la vista previa de iOS. Con VoiceOver se abre con una acción y se
// cierra tocando (`sticky`).
// La foto nunca sale debajo del dedo: si se presionó en la mitad de abajo
// aparece arriba, y al revés (`touchY` = dónde se presionó).
// Una sola foto: es un vistazo («¿qué es esto?»). Dentro de la foto, fundidos
// abajo, solo quién la subió y «1/5», igual que en el carrusel
// (`DishGallery`), que se abre al tocar el platillo. Sin frases encima.
export function DishPeek({ item, sticky, touchY, onClose }: { item: DishPeekItem | null; sticky: boolean; touchY?: number; onClose: () => void }) {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState<DishPeekItem | null>(item);
  // Al cerrarse conserva su lugar: no brinca al centro mientras se va.
  const [shownY, setShownY] = useState(touchY);
  useEffect(() => {
    if (item) { setShown(item); setShownY(touchY); }
    // Entra con resorte suave (crece desde donde está el dedo); sale rápido.
    // Reducir movimiento: sin resorte ni crecer; solo se desvanece.
    const animation = item
      ? reduce
        ? Animated.timing(progress, { toValue: 1, duration: Motion.ms, useNativeDriver: true })
        : Animated.spring(progress, { toValue: 1, ...SHEET_SPRING })
      : Animated.timing(progress, { toValue: 0, duration: Motion.ms, easing: Easing.in(Easing.cubic), useNativeDriver: true });
    animation.start(({ finished }) => { if (finished && !item) setShown(null); });
  }, [item, touchY, progress, reduce]);


  if (!shown) return null;
  const cardWidth = Math.min(width - 48, 380);
  // Sin punto de toque (VoiceOver) va al centro.
  const place = shownY == null ? 'center' : shownY > height / 2 ? 'top' : 'bottom';
  const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <Animated.View
      pointerEvents={sticky ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFillObject, s.layer, { opacity }]}
      accessibilityViewIsModal={sticky}
      onAccessibilityEscape={sticky ? onClose : undefined}>
      <BlurView intensity={theme.isDark ? 24 : 32} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
      <Pressable
        style={[
          s.center,
          place === 'top' && { justifyContent: 'flex-start', paddingTop: insets.top + 24 },
          place === 'bottom' && { justifyContent: 'flex-end', paddingBottom: insets.bottom + 24 },
        ]}
        onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar foto">
        {/* La sombra va afuera: con el recorte de las esquinas se perdería. */}
        <Animated.View
          style={[
            floatingSurfaceShadow(theme.isDark),
            {
              transform: [
                { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 0 : place === 'top' ? 24 : place === 'bottom' ? -24 : 0, 0] }) },
                { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 1 : 0.9, 1] }) },
              ],
            },
          ]}>
          <View style={[s.card, { width: cardWidth, backgroundColor: theme.surface }]}>
          <View style={{ width: cardWidth, height: cardWidth * 0.75, backgroundColor: theme.border }}>
            <Image
              source={{ uri: sizedPhoto(shown.photo, Dimensions.get('window').width) }}
              placeholder={photoPlaceholder(shown.hash)}
              placeholderContentFit="cover"
              style={StyleSheet.absoluteFillObject}
              contentFit="cover"
              cachePolicy="memory-disk"
              priority="high"
              transition={120}
              accessibilityIgnoresInvertColors
              accessibilityLabel={`Foto de ${shown.name}${shown.by ? `, de ${shown.by}` : ''}${(shown.count ?? 0) > 1 ? `, 1 de ${shown.count}` : ''}`}
            />
            {(!!shown.by || (shown.count ?? 0) > 1) && (
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)']} style={s.fade} pointerEvents="none">
                <View style={s.fadeFoot}>
                  <Text style={s.fadeAuthor} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{shown.by ?? ''}</Text>
                  {(shown.count ?? 0) > 1 && (
                    <Text style={s.fadeCount} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{`1/${shown.count!.toLocaleString('es-MX')}`}</Text>
                  )}
                </View>
              </LinearGradient>
            )}
          </View>
          <View style={s.body}>
            <View style={s.titleRow}>
              <Text style={[s.name, { color: theme.text }]} allowFontScaling={true}>{noWidow(shown.name)}</Text>
              {!!shown.price && <Text style={[s.price, { color: theme.text }]} allowFontScaling={true}>{shown.price}</Text>}
            </View>
            {!!shown.description && (
              <Text style={[s.description, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(shown.description)}</Text>
            )}
          </View>
          <Edge />
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  layer: { zIndex: 60 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  card: { borderRadius: Radius.card, borderCurve: 'continuous', overflow: 'hidden' },
  body: { padding: Layout.inset, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  name: { flex: 1, fontSize: 17, lineHeight: 22, fontWeight: '700' },
  price: { fontSize: 17, lineHeight: 22, fontWeight: '500', fontVariant: ['tabular-nums'] },
  description: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  // Velo abajo de la foto, como en el carrusel: quién a la izquierda, cuántas a la derecha.
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 32, paddingBottom: 12, paddingHorizontal: 12, gap: 4 },
  fadeFoot: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  fadeAuthor: { flex: 1, color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
  fadeCount: { color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '500', fontVariant: ['tabular-nums'], textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
});
