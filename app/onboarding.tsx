import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import {
  Animated,
  BackHandler,
  FlatList,
  Image,
  ImageBackground,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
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
import { getSystemNotificationStatus, requestSystemNotificationPermission } from '@/lib/community-notifications';
import { completeOnboarding } from '@/lib/entry-flow';
import { Colors } from '@/lib/colors';
import { Layout, Motion, Radius, Type } from '@/lib/theme';
import { noWidow, noWidowSegments, type RichSegment } from '@/lib/typography';

// Recorrido con la calma de Leica LUX (decisión de Parco, 2026-11-08): una
// idea por pantalla, palabras clave en negrita, puntos de avance, «Siguiente»
// de vidrio y «Omitir» en texto. Orden: tres pantallas → permisos explicados →
// cuenta (opcional) → el mapa. Sin «¿Cómo vas a usar Patio?» (Parco, 5 dic 2026;
// Jev: 73 % de comensales y 57 % de negocios llegan más rápido sin la pregunta):
// el negocio entra por «¿Tienes un negocio?», en la bienvenida y en Ajustes, directo a su
// acceso; la cámara y los avisos se le piden cuando los usa (al tomar la foto y al
// publicar por primera vez, lib/first-save-offer).
// Copy abierto a cualquier lugar: «lo de hoy» y «lugares», sin nombrar giros
// (IDENTITY_VERBAL). Siempre oscura: el texto vive sobre fondo negro y fotos botánicas.

type IoniconName = ComponentProps<typeof Ionicons>['name'];
type Segment = RichSegment;
type Art = 'map' | 'notice' | 'list';
type Slide = { key: string; title: string; body: Segment[]; art: Art; photo: ImageSourcePropType };
type Step = 'tour' | 'permisos' | 'cuenta';
type PermKey = 'location' | 'notifications';
type PermState = 'granted' | 'denied' | 'undetermined';

const MARK = require('../assets/images/p-mark-blanco.png');
const APP_ICON = require('../assets/images/p-app-icon-small.png');
const PHOTO = {
  b1: require('../assets/hero/botanica-1.jpg'),
  b2: require('../assets/hero/botanica-2.jpg'),
  b3: require('../assets/hero/botanica-3.jpg'),
  b4: require('../assets/hero/botanica-4.jpg'),
  b5: require('../assets/hero/botanica-5.jpg'),
  b6: require('../assets/hero/botanica-6.jpg'),
  b7: require('../assets/hero/botanica-7.jpg'),
  b8: require('../assets/hero/botanica-8.jpg'),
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

const PERMS: { key: PermKey; icon: IoniconName; title: string; sub: string }[] = [
  { key: 'location', icon: 'location-outline', title: 'Ubicación', sub: 'Para mostrarte lo que hay cerca' },
  { key: 'notifications', icon: 'notifications-outline', title: 'Notificaciones', sub: 'Para avisarte cuando publican tus lugares' },
];

function toState(permission: { granted: boolean; canAskAgain: boolean } | null): PermState {
  if (!permission) return 'undetermined';
  if (permission.granted) return 'granted';
  return permission.canAskAgain ? 'undetermined' : 'denied';
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const large = fontScale > 1.2;
  const reduce = useReduceMotion();
  const [step, setStep] = useState<Step>('tour');
  const [page, setPage] = useState(0);
  const [pageHeight, setPageHeight] = useState(0);
  const [routing, setRouting] = useState(false);
  const [perms, setPerms] = useState<Record<PermKey, PermState>>({ location: 'undetermined', notifications: 'undetermined' });
  const fade = useRef(new Animated.Value(1)).current;
  const pager = useRef<FlatList<Slide>>(null);
  const finishing = useRef(false);
  const slides = SLIDES;

  // Cambio de paso: desvanecido (solo opacidad, vale con Reducir movimiento), sin deslizar la pantalla entera.
  const go = (next: Step) => {
    Animated.timing(fade, { toValue: 0, duration: Motion.ms, useNativeDriver: true }).start(() => {
      setStep(next);
      Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
    });
  };

  // Android: «atrás» regresa un paso del recorrido antes de salir.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 'tour' || routing) return false;
      go(step === 'cuenta' ? 'permisos' : 'tour');
      return true;
    });
    return () => sub.remove();
    // `go` solo usa refs y setters estables.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, routing]);

  // Estado real de cada permiso al llegar a Permisos (puede venir dado).
  useEffect(() => {
    if (step !== 'permisos') return;
    let alive = true;
    void (async () => {
      const [location, notifications] = await Promise.all([
        Location.getForegroundPermissionsAsync().catch(() => null),
        getSystemNotificationStatus().catch(() => 'unavailable' as const),
      ]);
      if (!alive) return;
      setPerms({
        location: toState(location),
        notifications: notifications === 'granted' ? 'granted' : notifications === 'denied' ? 'denied' : 'undetermined',
      });
    })();
    return () => { alive = false; };
  }, [step]);

  const nextSlide = () => {
    if (page < slides.length - 1) pager.current?.scrollToIndex({ index: page + 1, animated: !reduce });
    else go('permisos');
  };

  const onPageEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(event.nativeEvent.contentOffset.x / Math.max(1, width)));
  };

  // Cada fila pide su permiso al tocarla; si iOS ya lo negó, abre Ajustes.
  // Se puede continuar sin darlos.
  const ask = async (key: PermKey) => {
    if (perms[key] === 'granted') return;
    if (perms[key] === 'denied') {
      Linking.openSettings().catch(() => {});
      return;
    }
    let state: PermState = 'undetermined';
    try {
      if (key === 'location') state = toState(await Location.requestForegroundPermissionsAsync());
      else state = (await requestSystemNotificationPermission()) ? 'granted' : 'denied';
    } catch {
      state = 'undetermined';
    }
    setPerms((current) => ({ ...current, [key]: state }));
  };

  // Quien busca puede crear su cuenta al final o dejarlo para después; en
  // ambos casos el mapa queda debajo, para volver con «atrás».
  const finish = async (createAccount: boolean) => {
    if (finishing.current) return;
    finishing.current = true;
    setRouting(true);
    const destination = await completeOnboarding('foodie');
    router.replace(destination);
    if (createAccount) router.push('/comunidad-acceso');
  };


  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <Animated.View style={[s.fill, { opacity: fade }]}>
        {step === 'tour' && (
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
              <GlassButton label="Siguiente" onPress={nextSlide} />
              <TextButton label="Omitir" onDark onPress={() => go('permisos')} />
            </View>
          </View>
        )}

        {step === 'permisos' && (
          <Page large={large} style={s.fill} contentStyle={[s.page, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }]}>
            <Image source={MARK} style={s.mark} resizeMode="contain" accessibilityLabel="Patio" />
            <Text style={s.title} accessibilityRole="header" allowFontScaling={true}>Permisos</Text>
            <Text style={s.lead} allowFontScaling={true}>{noWidow('Dos cosas y arrancamos.')}</Text>
            <View style={s.perms}>
              {PERMS.map((row) => {
                const state = perms[row.key];
                return (
                  <TouchableOpacity
                    key={row.key}
                    style={s.permRow}
                    activeOpacity={0.7}
                    onPress={() => void ask(row.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`${row.title}. ${state === 'denied' ? 'No la diste' : state === 'granted' ? `Permitida${row.key === 'notifications' ? 's' : ''}. ${row.sub}` : row.sub}`}
                    accessibilityHint={state === 'denied' ? 'Abre Ajustes' : undefined}
                    accessibilityState={{ checked: state === 'granted' }}>
                    {/* Opción C (Parco y Jev, 23 dic 2026; docs/design/permisos-c-estados-2026-12-23.png):
                        el ícono se queda en su recuadro y lo dado lleva la palomita a la derecha; lo
                        negado dice «No la diste» y «Ajustes ›» (antes el ícono se volvía palomita y lo
                        negado se veía igual que lo pendiente). */}
                    <View style={s.permIcon}>
                      <Ionicons name={row.icon} size={22} color="#FFFFFF" />
                    </View>
                    <View style={s.permCopy}>
                      <Text style={s.permTitle} allowFontScaling={true}>{row.title}</Text>
                      <Text style={s.permSub} allowFontScaling={true}>{noWidow(state === 'denied' ? 'No la diste' : row.sub)}</Text>
                    </View>
                    {state === 'granted' && <View style={s.permCheck}><Ionicons name="checkmark" size={16} color="#FFFFFF" /></View>}
                    {state === 'denied' && <Text style={s.permSettings} allowFontScaling={true}>Ajustes ›</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={s.fill} />
            <GlassButton label="Continuar" disabled={routing} onPress={() => go('cuenta')} />
          </Page>
        )}

        {step === 'cuenta' && (
          <Page large={large} style={s.fill} contentStyle={[s.page, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 12 }]}>
            <Collage photos={[PHOTO.b2, PHOTO.b6, PHOTO.b3, PHOTO.b8]} style={large && s.collageLarge} />
            <Image source={MARK} style={s.mark} resizeMode="contain" accessibilityLabel="Patio" />
            <Text style={s.title} accessibilityRole="header" allowFontScaling={true}>{noWidow('Crea tu cuenta')}</Text>
            <Text style={s.lead} allowFontScaling={true}>{noWidow('Para seguir lugares, reseñar y que no se te pierda ninguno.')}</Text>
            <View style={s.cuentaActions}>
              <GlassButton label="Crear cuenta" disabled={routing} onPress={() => void finish(true)} />
              <TextButton label="Quizás más tarde" onDark disabled={routing} onPress={() => void finish(false)} />
            </View>
          </Page>
        )}
      </Animated.View>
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

function Collage({ photos, style }: { photos: ImageSourcePropType[]; style?: StyleProp<ViewStyle> }) {
  const [a, b, c, d] = photos;
  return (
    <View style={[s.collage, style]}>
      <View style={s.collageRow}>
        <Image source={a} style={s.collageCell} resizeMode="cover" />
        <Image source={b} style={s.collageCell} resizeMode="cover" />
      </View>
      <View style={s.collageRow}>
        <Image source={c} style={s.collageCell} resizeMode="cover" />
        <Image source={d} style={s.collageCell} resizeMode="cover" />
      </View>
    </View>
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
  page: { paddingHorizontal: GUTTER },
  slide: { paddingHorizontal: GUTTER, paddingBottom: 8 },
  mark: { width: 53, height: 24, alignSelf: 'center', marginBottom: 24 },
  title: { ...Type.storyTitle, color: '#FFFFFF', textAlign: 'center' },
  lead: { marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400', color: Colors.textSecondaryDark, textAlign: 'center' },
  body: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: Colors.textSecondaryDark, textAlign: 'center' },
  bold: { fontWeight: '700', color: '#FFFFFF' },
  frame: { flex: 1, marginVertical: 24, borderRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#161618' },
  footer: { paddingHorizontal: GUTTER },
  // Con letra grande el paso se desplaza: la foto deja de repartirse el alto y toma uno fijo.
  frameLarge: { flex: 0, height: 220 },
  collageLarge: { flex: 0, height: 200 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: 'rgba(255,255,255,0.28)' },
  dotOn: { backgroundColor: '#FFFFFF' },
  // Vidrio solo en entrada y bienvenida (excepción de marca de CLAUDE.md).
  cta: { alignSelf: 'stretch' },
  collage: { flex: 1, gap: 8, marginBottom: 24 },
  collageRow: { flex: 1, flexDirection: 'row', gap: 8 },
  // Alto y ancho de su celda: una imagen local trae su propio alto (el del archivo) y, en
  // una fila, se salía hasta abajo de la pantalla (la cuadrícula de «Crea tu cuenta», 4 dic).
  collageCell: { flex: 1, width: '100%', height: '100%', borderRadius: Radius.row, borderCurve: 'continuous' },
  noticeCopy: { flex: 1, minWidth: 0 },
  perms: { marginTop: 24 },
  permRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: Layout.gap },
  permIcon: { width: Layout.tile, height: Layout.tile, borderRadius: Radius.option, borderCurve: 'continuous', backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  permCheck: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  permSettings: { ...Type.body, fontWeight: '700', color: Colors.accent },
  permCopy: { flex: 1, minWidth: 0 },
  permTitle: { fontSize: 16, lineHeight: 21, fontWeight: '700', color: '#FFFFFF' },
  permSub: { marginTop: 2, fontSize: 13, lineHeight: 18, fontWeight: '400', color: 'rgba(255,255,255,0.62)' },
  cuentaActions: { marginTop: 24 },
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
