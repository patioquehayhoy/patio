import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ReactNode } from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion } from '@/lib/use-reduce-motion';

import { Button } from '@/components/button';
import { Contour } from '@/components/group';
import { FadeScrollView } from '@/components/top-content-fade';
import { TextButton } from '@/components/text-button';
import { completeOnboarding } from '@/lib/entry-flow';
import { Colors } from '@/lib/colors';
import { Layout, Radius, Type } from '@/lib/theme';
import { noWidow, noWidowSegments, type RichSegment } from '@/lib/typography';

// Recorrido con la calma de Leica LUX (decisión de Parco, 2026-11-08): una
// idea por pantalla, palabras clave en negrita, puntos de avance, «Siguiente»
// de vidrio y «Omitir» en texto. Orden: tres pantallas → el Mapa, que pide la ubicación
// (Parco, 1 ene 2027; antes había «Permisos» y «Crea tu cuenta» en medio). Sin «¿Cómo vas a usar Patio?» (Parco, 5 dic 2026;
// Jev: 73 % de comensales y 57 % de negocios llegan más rápido sin la pregunta):
// el negocio entra por «¿Tienes un negocio?», en la bienvenida y en Ajustes, directo a su
// acceso; la cámara y los avisos se le piden cuando los usa (al tomar la foto y al
// publicar por primera vez, lib/first-save-offer).
// Copy abierto a cualquier lugar: «lo de hoy» y «lugares», sin nombrar giros
// (IDENTITY_VERBAL). Siempre oscura: el texto vive sobre fondo negro y fotos botánicas.

type Segment = RichSegment;
type Art = 'map' | 'notice' | 'list';
type Slide = { key: string; title: string; body: Segment[]; art: Art; photo: ImageSourcePropType };

const APP_ICON = require('../assets/images/p-app-icon-small.png');
const PHOTO = {
  b1: require('../assets/hero/botanica-1.jpg'),
  b5: require('../assets/hero/botanica-5.jpg'),
  b7: require('../assets/hero/botanica-7.jpg'),
};

const SLIDES: Slide[] = [
  // El tono de barrio (Parco, 5 dic 2026; la primera, tal cual la eligió).
  { key: 'mapa', title: 'Lo que guisaron hoy, en tu cel', art: 'map', photo: PHOTO.b5,
    body: [{ b: 'Fondas, taquerías y cafés' }, ' de tu colonia: checa ', { b: 'cuánto cuesta' }, ' y ', { b: 'a qué hora cierran' }, '.'] },
  { key: 'seguir', title: 'Sigue tus lugares', art: 'notice', photo: PHOTO.b1,
    body: ['Te avisamos en cuanto ', { b: 'suben su menú' }, ' o tienen ', { b: 'promo' }, ', antes de que se acabe.'] },
  { key: 'favoritos', title: 'Tus lugares de siempre', art: 'list', photo: PHOTO.b7,
    body: ['Guárdalos por ', { b: 'ocasión' }, ' —la cita, el domingo, la quincena— y ', { b: 'pásaselos' }, ' a quien quieras.'] },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const large = fontScale > 1.2;
  const reduce = useReduceMotion();
  const [page, setPage] = useState(0);
  const [pageHeight, setPageHeight] = useState(0);
  const [routing, setRouting] = useState(false);
  const pager = useRef<FlatList<Slide>>(null);
  const finishing = useRef(false);
  const slides = SLIDES;

  const nextSlide = () => {
    if (page < slides.length - 1) pager.current?.scrollToIndex({ index: page + 1, animated: !reduce });
    else void finish();
  };

  const onPageEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(event.nativeEvent.contentOffset.x / Math.max(1, width)));
  };

  // De aquí, directo al Mapa: la ubicación se pide ahí y los avisos y la cuenta, cuando hacen falta
  // (al seguir, reseñar o compartir).
  const finish = async () => {
    if (finishing.current) return;
    finishing.current = true;
    setRouting(true);
    const destination = await completeOnboarding('foodie');
    router.replace(destination === '/explorar' ? { pathname: destination, params: { llegada: '1' } } : destination);
  };

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <View style={s.fill}>
        <View style={s.fill} onLayout={(event) => setPageHeight(event.nativeEvent.layout.height)}>
          {pageHeight > 0 && (
            <FlatList
              ref={pager}
              data={slides}
              keyExtractor={(item) => item.key}
              horizontal
              scrollsToTop={false}
              pagingEnabled
              bounces={false}
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onPageEnd}
              getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
              renderItem={({ item }) => (
                <Page large={large} style={{ width, height: pageHeight }} contentStyle={[s.slide, { paddingTop: insets.top + 28 }]}>
                  <Text style={s.title} accessibilityRole="header" allowFontScaling={true}>{noWidow(item.title)}</Text>
                  <View style={[s.frame, large && s.frameLarge]}>
                    <ImageBackground source={item.photo} style={StyleSheet.absoluteFill} resizeMode="cover">
                      <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.0)', 'rgba(0,0,0,0.55)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
                      {/* Es un dibujo de ejemplo: no se lee como un lugar de verdad. */}
                      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                        <SlideArt art={item.art} />
                      </View>
                    </ImageBackground>
                  </View>
                  <RichBody segments={item.body} />
                </Page>
              )}
            />
          )}
        </View>
        <View style={[s.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={s.dots} accessible accessibilityLabel={`Pantalla ${page + 1} de ${slides.length}`}>
            {slides.map((slide, index) => <View key={slide.key} style={[s.dot, index === page && s.dotOn]} />)}
          </View>
          <GlassButton label="Siguiente" disabled={routing} onPress={nextSlide} />
          <TextButton label="Omitir" onDark disabled={routing} onPress={() => void finish()} />
        </View>
      </View>
    </View>
  );
}

// Un paso de la bienvenida: con letra grande se desplaza, para llegar siempre a sus botones.
// Lo que sube se desvanece bajo la hora con el fondo de la bienvenida, como el resto de la app (QA de Parco, 31 dic 2026):
// el aire de arriba que ya traía el paso pasa a ser el de la orilla del desvanecido.
function Page({ large, style, contentStyle, children }: { large: boolean; style: StyleProp<ViewStyle>; contentStyle: StyleProp<ViewStyle>; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  if (!large) return <View style={[style, contentStyle]}>{children}</View>;
  const padTop = (StyleSheet.flatten(contentStyle)?.paddingTop as number | undefined) ?? 0;
  return (
    <View style={style}>
      <FadeScrollView top={insets.top} color={Colors.bgDark} contentContainerStyle={[contentStyle, { flexGrow: 1, paddingTop: Math.max(0, padTop - insets.top) }]}>{children}</FadeScrollView>
    </View>
  );
}

function RichBody({ segments }: { segments: Segment[] }) {
  return (
    <Text style={s.body} allowFontScaling={true}>
      {noWidowSegments(segments).map((segment, index) => (typeof segment === 'string'
        ? segment
        : <Text key={index} style={s.bold}>{segment.b}</Text>))}
    </Text>
  );
}

function GlassButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Button tone="glass" label={label} onPress={onPress} disabled={disabled} style={s.cta} />
  );
}

// Ilustraciones sobre la foto: muestran la función sin fingir capturas.
function SlideArt({ art }: { art: Art }) {
  if (art === 'map') {
    const pins = [{ left: '22%', top: '24%' }, { left: '62%', top: '36%' }, { left: '38%', top: '54%' }];
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {pins.map((pin, index) => (
          <View key={index} style={[s.pinHalo, { left: pin.left as `${number}%`, top: pin.top as `${number}%` }]}>
            <View style={s.pin} />
          </View>
        ))}
        <ArtCard>
          <Text style={s.artTitle} allowFontScaling={false}>La Esquina</Text>
          <Text style={s.artSub} allowFontScaling={false}>$85 · a 300 m · abierto</Text>
        </ArtCard>
      </View>
    );
  }
  if (art === 'notice') {
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <ArtCard>
          <View style={s.noticeRow}>
            <Image source={APP_ICON} style={s.noticeIcon} />
            <View style={s.noticeCopy}>
              <Text style={s.artTitle} allowFontScaling={false}>La Esquina</Text>
              <Text style={s.artSub} allowFontScaling={false}>Publicó su menú de hoy.</Text>
            </View>
          </View>
        </ArtCard>
      </View>
    );
  }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <ArtCard>
        <Text style={s.artTitle} allowFontScaling={false}>Para el viernes</Text>
        <Text style={s.artSub} allowFontScaling={false}>4 lugares</Text>
        <View style={s.listLines}>
          {[0.7, 0.55, 0.62].map((w, index) => (
            <View key={index} style={s.listLine}>
              <View style={s.listDot} />
              <View style={[s.listBar, { width: `${Math.round(w * 100)}%` as `${number}%` }]} />
            </View>
          ))}
        </View>
      </ArtCard>
    </View>
  );
}

function ArtCard({ children }: { children: ReactNode }) {
  return (
    <View style={s.artCardWrap}>
      <BlurView intensity={20} tint="dark" style={s.artCard}>{children}</BlurView>
      <Contour radius={Radius.card} color="rgba(255,255,255,0.20)" />
    </View>
  );
}

const GUTTER = Layout.brand;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bgDark },
  fill: { flex: 1 },
  slide: { paddingHorizontal: GUTTER, paddingBottom: 8 },
  title: { ...Type.storyTitle, color: '#FFFFFF', textAlign: 'center' },
  body: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: Colors.textSecondaryDark, textAlign: 'center' },
  bold: { fontWeight: '700', color: '#FFFFFF' },
  frame: { flex: 1, marginVertical: 24, borderRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#161618' },
  footer: { paddingHorizontal: GUTTER },
  // Con letra grande el paso se desplaza: la foto deja de repartirse el alto y toma uno fijo.
  frameLarge: { flex: 0, height: 220 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: 'rgba(255,255,255,0.28)' },
  dotOn: { backgroundColor: '#FFFFFF' },
  // Vidrio solo en entrada y bienvenida (excepción de marca de CLAUDE.md).
  cta: { alignSelf: 'stretch' },
  noticeCopy: { flex: 1, minWidth: 0 },
  pinHalo: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(242,97,47,0.28)', alignItems: 'center', justifyContent: 'center' },
  pin: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.accent },
  // La tarjeta va a 8 de la foto: 26 − 8 = 18, una adentro de la otra.
  // El contorno va encima del vidrio (`Contour`), como en todo lo de vidrio.
  artCardWrap: { position: 'absolute', left: 8, right: 8, bottom: 8, borderRadius: Radius.card, borderCurve: 'continuous', overflow: 'hidden' },
  artCard: { padding: Layout.inset, backgroundColor: 'rgba(20,20,22,0.35)' },
  artTitle: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: '#FFFFFF' },
  artSub: { marginTop: 2, fontSize: 13, lineHeight: 18, fontWeight: '400', color: 'rgba(255,255,255,0.72)' },
  noticeRow: { flexDirection: 'row', alignItems: 'center', gap: Layout.gap },
  noticeIcon: { width: 34, height: 34, borderRadius: Radius.section, borderCurve: 'continuous' },
  listLines: { marginTop: 8, gap: 8 },
  listLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.accent },
  listBar: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.32)' },
});
