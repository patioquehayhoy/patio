import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { Group, Row } from '@/components/group';
import { POST_PHOTO_RATIO } from '@/components/post-photos';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { tileSize } from '@/lib/menu-tile';
import { Layout, Radius, Type, useTheme } from '@/lib/theme';

/**
 * La forma de lo que viene (Parco, 22 dic 2026; «Cargar» en el sistema, still «Brillo · nuevo» de
 * docs/design/cargar-brillo-2026-12-22.png). Apple (HIG, Loading): «consider showing placeholder
 * text, graphics, or animations as content loads». Sale solo si tarda (`components/loading`): cada
 * pantalla dibuja aquí sus renglones, recuadros y fotos en el gris de siempre (`theme.fill`), con
 * las mismas medidas que lo que va a llegar, y una luz angosta los cruza en diagonal.
 *
 * La luz: una franja de 246 inclinada 20°, que cruza en 1.1 s con entrada y salida suaves y
 * descansa 0.4 s; los renglones de abajo la ven después (la diagonal). Va en el hilo nativo y,
 * con Reducir movimiento, no se dibuja (HIG, Motion: «Make motion optional»).
 */

const BAND = 246;
const TILT = Math.tan((20 * Math.PI) / 180);
const SWEEP_MS = 1100;
const REST_MS = 400;
// Cruza en los primeros 1.1 s del ciclo de 1.5 y se queda afuera lo demás.
const SWEEP = SWEEP_MS / (SWEEP_MS + REST_MS);
const easeInOut = Easing.bezier(0.42, 0, 0.58, 1);
const sweepEasing = (t: number) => (t >= SWEEP ? 1 : easeInOut(t / SWEEP));
const STOPS = [0, 0.28, 0.5, 0.72, 1] as const;
// Sobre el gris: en claro casi blanco; en oscuro, apenas.
const LIGHT = ['rgba(255,255,255,0)', 'rgba(255,255,255,0.34)', 'rgba(255,255,255,0.8)', 'rgba(255,255,255,0.34)', 'rgba(255,255,255,0)'] as const;
const DARK = ['rgba(248,248,245,0)', 'rgba(248,248,245,0.06)', 'rgba(248,248,245,0.14)', 'rgba(248,248,245,0.06)', 'rgba(248,248,245,0)'] as const;

type ShineValue = { root: RefObject<View | null>; progress: Animated.Value; from: number; to: number };
const ShineContext = createContext<ShineValue | null>(null);

/** La luz de una forma: una sola para todas sus piezas, así la diagonal es una. */
export function Shine({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion();
  const root = useRef<View>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.timing(progress, { toValue: 1, duration: SWEEP_MS + REST_MS, easing: sweepEasing, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [reduce, progress]);
  // De antes de la orilla izquierda hasta pasar la derecha también en el último renglón.
  const value = useMemo(() => (reduce || !size ? null : { root, progress, from: -BAND, to: size.width + size.height * TILT + BAND }), [reduce, size, progress]);
  return (
    <View
      ref={root}
      collapsable={false}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize((current) => (current && current.width === width && current.height === height ? current : { width, height }));
      }}>
      <ShineContext.Provider value={value}>{children}</ShineContext.Provider>
    </View>
  );
}

/** Una pieza de la forma: el gris de siempre, con su esquina, y la luz cuando pasa por ella. */
export function Bone({ width, height, radius: corner, round = false, style, children }: {
  width?: DimensionValue;
  height?: DimensionValue;
  /** Por defecto, su alto ÷ 4, como todo en Patio. */
  radius?: number;
  /** Personas y lo redondo. */
  round?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const { theme } = useTheme();
  const shine = useContext(ShineContext);
  const ref = useRef<View>(null);
  const [at, setAt] = useState<{ x: number; y: number; height: number } | null>(null);
  const measure = () => {
    const root = shine?.root.current;
    if (!root || !ref.current) return;
    ref.current.measureLayout(root, (x, y, _width, measured) => {
      setAt((current) => (current && current.x === x && current.y === y && current.height === measured ? current : { x, y, height: measured }));
    }, () => {});
  };
  // Se vuelve a medir cuando la luz cambia (otro tamaño de la forma).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { measure(); }, [shine]);
  const size = typeof height === 'number' ? height : Layout.tile;
  const radius = corner ?? size / 4;
  return (
    <View
      ref={ref}
      collapsable={false}
      onLayout={measure}
      style={[s.bone, { width, height, backgroundColor: theme.fill }, round ? { borderRadius: size / 2 } : { borderRadius: radius, borderCurve: 'continuous' }, style]}>
      {shine && at && <Light shine={shine} at={at} dark={theme.isDark} />}
      {children}
    </View>
  );
}

function Light({ shine, at, dark }: { shine: ShineValue; at: { x: number; y: number; height: number }; dark: boolean }) {
  // La franja, girada sobre su centro, cubre la pieza a todo lo alto.
  const tall = at.height + BAND;
  const offset = at.x + (at.y + at.height / 2) * TILT + BAND / 2;
  const translateX = useMemo(
    () => shine.progress.interpolate({ inputRange: [0, 1], outputRange: [shine.from - offset, shine.to - offset] }),
    [shine, offset],
  );
  return (
    <Animated.View pointerEvents="none" style={[s.light, { top: (at.height - tall) / 2, height: tall, transform: [{ translateX }, { rotate: '20deg' }] }]}>
      <LinearGradient colors={dark ? DARK : LIGHT} locations={STOPS} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

type TextType = { fontSize: number; lineHeight: number };

/** Un renglón que todavía no llega: 3/4 de su letra, al centro de su interlineado, y crece con la letra. */
export function Line({ type, width, style }: { type: TextType; width: DimensionValue; style?: StyleProp<ViewStyle> }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={[{ width, height: type.lineHeight * fontScale, justifyContent: 'center' }, style]}>
      <Bone width="100%" height={Math.round(type.fontSize * 0.75 * fontScale)} />
    </View>
  );
}

// Largos que cambian de renglón en renglón, como lo que llega.
const TITLE: readonly DimensionValue[] = ['56%', '44%', '64%', '50%', '60%', '40%', '52%', '46%'];
const SUB: readonly DimensionValue[] = ['38%', '52%', '30%', '46%', '34%', '42%', '36%', '48%'];

/** La etiqueta de un grupo, donde va la de `GroupLabel`. */
export function LabelShape({ first = false, plain = false }: { first?: boolean; plain?: boolean }) {
  return (
    <View style={[s.label, first && s.labelFirst, plain && s.labelPlain]}>
      <Line type={Type.label} width="30%" />
    </View>
  );
}

/** Una fila con la misma `Row`: su recuadro (o círculo), su nombre y su segundo renglón. */
export function RowShape({ index = 0, lead = 'tile', sub = true, right = false }: {
  index?: number;
  lead?: 'tile' | 'round' | false;
  sub?: boolean;
  /** «Seguir» o un botón compacto; `value`, un dato corto a la derecha. */
  right?: 'button' | 'value' | false;
}) {
  const { fontScale } = useWindowDimensions();
  const size = tileSize(fontScale);
  return (
    <Row
      lead={lead ? <Bone width={size} height={size} round={lead === 'round'} /> : undefined}
      right={right === 'button' ? <Bone width={96} height={Layout.compact} radius={Radius.compact} /> : right === 'value' ? <Line type={Type.note} width={40} /> : undefined}>
      <Line type={Type.row} width={TITLE[index % TITLE.length]} />
      {sub && <Line type={Type.note} width={SUB[index % SUB.length]} style={s.sub} />}
    </Row>
  );
}

/**
 * Una lista en cajas (Menús, Patios, Ajustes, Actividad, Equipo…). `rows`: cuántas filas, o
 * cuántas en cada caja. `plain`: sin caja (seguidores). `first`: la primera etiqueta va a 8.
 * `intro`: renglones de un párrafo antes de la lista; `search`: el buscador arriba.
 */
export function ListShape({ rows = 4, lead = 'tile', sub = true, right = false, label = true, first = true, plain = false, intro = 0, search = false }: {
  rows?: number | readonly number[];
  lead?: 'tile' | 'round' | false;
  sub?: boolean;
  right?: 'button' | 'value' | false;
  label?: boolean;
  first?: boolean;
  plain?: boolean;
  intro?: number;
  search?: boolean;
}) {
  const groups = typeof rows === 'number' ? [rows] : rows;
  const starts = groups.map((_, index) => groups.slice(0, index).reduce((sum, count) => sum + count, 0));
  return (
    <View>
      {intro > 0 && (
        <View style={s.intro}>
          {Array.from({ length: intro }, (_, index) => <Line key={index} type={Type.body} width={index === intro - 1 ? '64%' : '92%'} />)}
        </View>
      )}
      {search && <Bone width="100%" height={Layout.field} radius={Radius.control} style={s.search} />}
      {groups.map((count, group) => (
        <View key={group} style={!label && group > 0 ? s.nextGroup : undefined}>
          {label && <LabelShape first={first && group === 0} plain={plain} />}
          <Group plain={plain}>
            {Array.from({ length: count }, (_, index) => (
              <RowShape key={index} index={starts[group] + index} lead={lead} sub={sub} right={right} />
            ))}
          </Group>
        </View>
      ))}
    </View>
  );
}

/** Un formulario: cada etiqueta a 6 de su campo de 50 y 16 entre campos. */
export function FormShape({ fields = 3, title = false }: { fields?: number; title?: boolean }) {
  return (
    <View>
      {title && <Line type={Type.screen} width="58%" style={s.formTitle} />}
      {Array.from({ length: fields }, (_, index) => (
        <View key={index} style={index > 0 ? s.nextField : undefined}>
          <Line type={Type.label} width={TITLE[(index + 3) % TITLE.length]} style={s.fieldLabel} />
          <Bone width="100%" height={Layout.field} radius={Radius.control} />
        </View>
      ))}
    </View>
  );
}

/** Un perfil, como lo dibuja `app/foodie/[id].tsx`: foto de 80, nombre, tres números, botón y su primera reseña. */
export function ProfileShape() {
  return (
    <View>
      <View style={s.profileHead}>
        <View style={s.profileIdentity}>
          <Bone width={80} height={80} round />
          <View style={s.profileWho}>
            <Line type={Type.row} width="54%" />
            <View style={s.profileStats}>
              {[0, 1, 2].map((index) => (
                <View key={index}>
                  <Line type={Type.body} width={28} />
                  <Line type={Type.note} width={56} />
                </View>
              ))}
            </View>
          </View>
        </View>
        <Line type={Type.body} width="78%" style={s.profileBio} />
        <Bone width="100%" height={Layout.compact} radius={Radius.compact} style={s.profileButton} />
      </View>
      {/* Sus lugares (components/profile-places): su mapa y sus giros, aros de 60 a 76 uno de otro. */}
      <View style={s.profilePlaces}>
        {[0, 1, 2, 3].map((index) => (
          <View key={index} style={s.profilePlace}>
            <Bone width={60} height={60} round />
            <Line type={Type.caption} width={44} style={s.profilePlaceName} />
          </View>
        ))}
      </View>
      <View style={s.profileTabs}>
        {[0, 1, 2].map((index) => <View key={index} style={s.profileTab}><Bone width={20} height={20} /></View>)}
      </View>
      {/* Reseñas, la primera pestaña: una publicación. */}
      <View style={s.profilePosts}><PostShape /></View>
    </View>
  );
}

/** Una publicación (`components/review-post`): quién, la foto de orilla a orilla en 4:5, sus botones y su texto. */
export function PostShape({ count = 1 }: { count?: number }) {
  const { width } = useWindowDimensions();
  return (
    <View>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={index > 0 ? s.nextPost : undefined}>
          <View style={s.postHead}>
            <Bone width={32} height={32} round />
            <View style={s.postWho}>
              <Line type={Type.body} width={TITLE[index % TITLE.length]} />
              <Line type={Type.note} width={SUB[index % SUB.length]} />
            </View>
          </View>
          <Bone width="100%" height={Math.round(width * POST_PHOTO_RATIO)} radius={0} />
          <View style={s.postActions}>
            {[0, 1, 2].map((action) => <Bone key={action} width={20} height={20} />)}
          </View>
          <Line type={Type.body} width="84%" style={s.postText} />
          <Line type={Type.body} width="52%" style={s.postText} />
        </View>
      ))}
    </View>
  );
}

/** Comentarios (`components/comment-thread`): cada uno en su burbuja y, debajo, su hora. */
export function CommentsShape({ count = 4 }: { count?: number }) {
  const widths: readonly DimensionValue[] = ['78%', '62%', '86%', '54%', '70%'];
  return (
    <View style={s.comments}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index}>
          <Bone width={widths[index % widths.length]} height={52} radius={Radius.row} />
          <View style={s.commentTime}><Line type={Type.caption} width={64} /></View>
        </View>
      ))}
    </View>
  );
}

/**
 * La ficha: su foto arriba de orilla a orilla con el nombre, y la tarjeta que la tapa 26 con el
 * renglón de datos y los primeros platillos. `hero`: el alto de la foto.
 */
export function FichaShape({ hero = 320 }: { hero?: number }) {
  const { theme } = useTheme();
  return (
    <View>
      <Bone width="100%" height={hero} radius={0}>
        <View style={s.fichaIdentity}>
          <Line type={Type.title} width="62%" />
          <Line type={Type.note} width="40%" style={s.sub} />
        </View>
      </Bone>
      <View style={[s.fichaCard, { backgroundColor: theme.bg }]}>
        <View style={s.fichaFacts}>
          {[0, 1, 2].map((index) => <Line key={index} type={Type.caption} width="26%" />)}
        </View>
        <Line type={Type.section} width="40%" style={s.fichaSection} />
        {[0, 1, 2, 3].map((index) => (
          <View key={index} style={s.fichaDish}>
            <View style={s.fichaDishText}>
              <Line type={Type.row} width={TITLE[index % TITLE.length]} />
              <Line type={Type.note} width={SUB[(index + 1) % SUB.length]} style={s.sub} />
            </View>
            <Line type={Type.row} width={36} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** La caja de la cuenta para transferir: qué es, el número, a nombre de quién y «Copiar». */
export function TransferShape() {
  return (
    <Group padded>
      <View style={s.transferRow}>
        <View style={s.transferText}>
          <Line type={Type.note} width="62%" />
          <Line type={Type.headline} width="88%" />
          <Line type={Type.note} width="48%" />
        </View>
        <Bone width={96} height={Layout.compact} radius={Radius.compact} />
      </View>
    </Group>
  );
}

/**
 * «Hoy» del negocio: la fecha, el número grande, tu menú con sus fotos y su botón, y lo que
 * falta, en el lugar exacto de cada cosa (`app/hoy.tsx`).
 */
export function HoyShape() {
  return (
    <View>
      <View style={s.hoyHead}>
        <Line type={Type.label} width="40%" />
        <View style={s.hoyBig}>
          <Bone width={64} height={Math.round(Type.number.fontSize * 0.75)} />
          <Line type={Type.headline} width={72} />
        </View>
        <Line type={Type.row} width="48%" />
        <Line type={Type.body} width="58%" style={s.sub} />
      </View>
      <Group style={s.hoyCard}>
        <RowShape index={2} lead={false} />
        <View style={s.hoyBody}>
          <View style={s.hoyStrip}>
            {[0, 1, 2, 3].map((index) => <Bone key={index} radius={Radius.row} style={s.hoyPhoto} />)}
          </View>
          <Bone width={132} height={Layout.compact} radius={Radius.compact} style={s.hoyButton} />
        </View>
      </Group>
      <ListShape rows={2} first={false} />
    </View>
  );
}

const s = StyleSheet.create({
  bone: { overflow: 'hidden' },
  light: { position: 'absolute', left: 0, width: BAND },
  sub: { marginTop: 2 },
  label: { paddingHorizontal: Layout.inset, paddingTop: Layout.section, paddingBottom: Layout.labelGap },
  labelFirst: { paddingTop: 8 },
  labelPlain: { paddingHorizontal: 0 },
  nextGroup: { marginTop: Layout.section },
  intro: { marginBottom: Layout.screen },
  search: { marginTop: 12, marginBottom: 4 },
  formTitle: { marginBottom: Layout.section },
  fieldLabel: { marginBottom: 6 },
  nextField: { marginTop: 16 },
  profileHead: { paddingHorizontal: Layout.screen, paddingTop: 8 },
  profileIdentity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileWho: { flex: 1, minWidth: 0 },
  profileStats: { flexDirection: 'row', gap: 24, marginTop: 4 },
  profileBio: { marginTop: 12 },
  profileButton: { marginTop: 12 },
  // El primer aro en 16: columnas de 76 con 8 de cada lado del aro.
  profilePlaces: { flexDirection: 'row', paddingHorizontal: 8, marginTop: 16 },
  profilePlace: { width: 76, alignItems: 'center' },
  profilePlaceName: { marginTop: 6 },
  profileTabs: { marginTop: 16, height: 44, flexDirection: 'row' },
  profileTab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  profilePosts: { paddingTop: 8 },
  nextPost: { marginTop: 16 },
  postHead: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Layout.screen, paddingVertical: 8 },
  postWho: { flex: 1, minWidth: 0 },
  postActions: { flexDirection: 'row', gap: 16, paddingHorizontal: Layout.screen, paddingTop: 12, paddingBottom: 8 },
  postText: { marginHorizontal: Layout.screen },
  comments: { paddingTop: 8, gap: 4 },
  commentTime: { height: 28, paddingLeft: 12, justifyContent: 'center' },
  fichaIdentity: { position: 'absolute', left: Layout.screen, right: Layout.screen, bottom: 44 },
  fichaCard: { marginTop: -Radius.sheet, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous', paddingHorizontal: Layout.screen, paddingTop: 24 },
  fichaFacts: { flexDirection: 'row', justifyContent: 'space-between' },
  fichaSection: { marginTop: 32, marginBottom: 8 },
  fichaDish: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 6 },
  fichaDishText: { flex: 1, minWidth: 0 },
  transferRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  transferText: { flex: 1, minWidth: 0 },
  hoyHead: { paddingHorizontal: Layout.inset, paddingTop: 4 },
  hoyBig: { marginTop: 2, height: Type.number.lineHeight, flexDirection: 'row', alignItems: 'center', gap: 8 },
  hoyCard: { marginTop: 24 },
  hoyBody: { paddingHorizontal: Layout.inset, paddingBottom: Layout.inset },
  hoyStrip: { flexDirection: 'row', gap: 4 },
  hoyPhoto: { flex: 1, aspectRatio: 1 },
  hoyButton: { marginTop: 12 },
});

/** La historia de un lugar (`app/historia/[id].tsx`): título, quién, una foto de orilla a orilla y la nota. */
export function StoryShape() {
  const { width } = useWindowDimensions();
  return (
    <View>
      <Line type={Type.screen} width="58%" />
      <Line type={Type.note} width="44%" style={{ marginTop: 4 }} />
      <Bone width={width} height={Math.round(width * 0.75)} radius={0} style={{ marginTop: 24, marginLeft: -Layout.screen }} />
      {['92%', '86%', '64%'].map((line) => <Line key={line} type={{ fontSize: 17, lineHeight: 22 }} width={line as DimensionValue} style={{ marginTop: 6 }} />)}
    </View>
  );
}
