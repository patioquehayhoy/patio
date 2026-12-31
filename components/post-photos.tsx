import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { sizedPhoto } from '@/lib/photo-size';
import { photoPlaceholder } from '@/lib/photo-hash';
import { useTheme } from '@/lib/theme';

/** Las fotos de un post, verticales como en Instagram (4:5). */
export const POST_PHOTO_RATIO = 5 / 4;

export type PostPhoto = { id?: string; url: string; dish?: string; hash?: string };

type Props = {
  photos: PostPhoto[];
  /** Ancho de la pantalla: las fotos van de orilla a orilla. */
  width: number;
  initialPhoto?: number;
  /** Falso mientras el post está lejos: solo se pinta la vista previa difuminada. */
  loadPhotos: boolean;
  /** De dónde son (VoiceOver): «Ver Suadero en Tacos El Güero». */
  placeName: string;
  /** Un toque en la foto (dos toques = me gusta lo decide quien la usa). */
  onTap?: () => void;
  /** «Me gusta» desde VoiceOver; sin esto, la foto no lo ofrece. */
  like?: { mine: boolean; onToggle: () => void };
  /** Tocar el platillo escrito sobre la foto: la ficha ya en ese platillo. */
  onOpenDish?: (dish: string) => void;
  photoRef?: (view: View | null) => void;
  onPhotoChange?: (index: number) => void;
  /** Lo que va encima (el corazón que salta). */
  children?: React.ReactNode;
};

/**
 * Las fotos de un post de orilla a orilla, como Instagram: se pasan de lado y, fundidos abajo,
 * de qué platillo es (con su flecha, abre la ficha en él) y cuál de cuántas («2/3»). La misma
 * pieza en una reseña y en el menú de hoy de un lugar.
 */
export function PostPhotos({ photos, width, initialPhoto = 0, loadPhotos, placeName, onTap, like, onOpenDish, photoRef, onPhotoChange, children }: Props) {
  const { theme } = useTheme();
  const many = photos.length > 1;
  const height = Math.round(width * POST_PHOTO_RATIO);
  const start = Math.min(Math.max(0, initialPhoto), Math.max(0, photos.length - 1));
  if (!photos.length) return null;
  return (
    <View ref={photoRef} collapsable={false} style={{ width, height }}>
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
        onMomentumScrollEnd={(event) => onPhotoChange?.(Math.round(event.nativeEvent.contentOffset.x / width))}
        renderItem={({ item: photo, index }) => (
          <Pressable
            onPress={onTap}
            accessibilityRole="image"
            accessibilityLabel={`${photo.dish ? `Foto de ${photo.dish}` : 'Foto'}${many ? `. ${index + 1} de ${photos.length}` : ''}`}
            accessibilityActions={[
              ...(like ? [{ name: 'like', label: like.mine ? 'Quitar me gusta' : 'Me gusta' }] : []),
              ...(onOpenDish && photo.dish ? [{ name: 'dish', label: `Ver ${photo.dish} en ${placeName}` }] : []),
            ]}
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === 'dish' && photo.dish) onOpenDish?.(photo.dish);
              else like?.onToggle();
            }}>
            <Image
              source={loadPhotos ? { uri: sizedPhoto(photo.url, width) } : null}
              placeholder={photoPlaceholder(photo.hash)}
              placeholderContentFit="cover"
              style={{ width, height, backgroundColor: theme.fill }}
              recyclingKey={photo.url}
              contentFit="cover"
              cachePolicy="memory-disk"
              priority={index === start ? 'high' : 'low'}
              transition={120}
              accessibilityIgnoresInvertColors
            />
            {/* De qué platillo es y cuál de cuántas, fundidos dentro de la foto (como las
                fotos de un platillo en la ficha): viajan con ella. */}
            {(!!photo.dish || many) && (
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)']} style={s.fade} pointerEvents="box-none">
                <View style={s.dishSlot} pointerEvents="box-none">
                  {!!photo.dish && (onOpenDish ? (
                    <Pressable style={s.dishLink} hitSlop={{ top: 13, bottom: 13, left: 12, right: 12 }} onPress={() => onOpenDish(photo.dish!)}
                      accessibilityRole="link" accessibilityLabel={`Ver ${photo.dish} en ${placeName}`}>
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
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  // Velo abajo de la foto: el platillo y «2/3» se leen sobre cualquier foto.
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 32, paddingBottom: 12, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  dishSlot: { flex: 1, minWidth: 0, alignItems: 'flex-start' },
  dishLink: { flexDirection: 'row', alignItems: 'center', gap: 2, maxWidth: '100%' },
  dishText: { flexShrink: 1, color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
  dishChevron: { textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
  counter: { color: '#FFFFFF', fontSize: 13, lineHeight: 18, fontWeight: '500', fontVariant: ['tabular-nums'], textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 4 },
});
