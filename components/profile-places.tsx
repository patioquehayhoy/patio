import { useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';

import { BusinessCategoryIcon } from '@/components/business-category-icon';
import { MAP_TINT } from '@/lib/map-style';
import { categoryCountWord, categoryPluralName } from '@/lib/patio-categories';
import type { PlacesOfGiro } from '@/lib/person-places';
import { EDGE_BACK } from '@/lib/sheet-motion';
import { Layout, Type, useTheme } from '@/lib/theme';

// «Sus lugares» en un perfil, como las historias destacadas de Instagram (Parco, 25 dic 2026,
// opción A de docs/design/sus-lugares-instagram-2026-12-25.png; antes, 24 dic, círculos de 64 con
// el número y la palabra debajo, «enormes»): un aro de 60 con un filo, adentro un círculo de 54 y,
// a 6, su nombre en 12/16. El primero es su mapa, «Todos»; luego uno por giro con su dibujo de 24,
// del que más tiene al que menos (`placesByGiro`). Cuántos lo dice el Mapa al tocarlo, y VoiceOver.
// Tocar uno abre el Mapa con la persona en el buscador (lib/person-places.ts) y, si es un giro, con
// ese giro en Filtros. Un solo paso para todos: la palabra más ancha más 8 y nunca menos de 76, así
// nada se corta y con letra grande crecen todos; el primer aro queda en 16. Excepción del sistema
// (scripts/tests/interface-system): el aro de 60, el dibujo de 24 y el paso.
const RING = 60;
const INNER = 54;
// El mapita se dibuja a 64 y se lleva a 54.
const MAP = 64;
const MIN_STEP = 76;
const LABEL_AIR = 8;

/** De un aro al otro: la palabra más ancha más 8, nunca menos de 76 (60 y 16 de aire). */
export function placeStep(widest: number): number {
  return Math.max(MIN_STEP, Math.ceil(widest) + LABEL_AIR);
}

// El mapita: la tierra, un parque, tres calles de cada lado y un punto por lugar, hasta cinco.
const DOTS = [[30, 38], [40, 20], [20, 24], [46, 42], [18, 46]] as const;
// Calles de (x, 0) a (x + 10, 64) y de (0, y) a (64, y − 6), un poco más largas que el círculo.
const DOWN = [8, 30, 52];
const ACROSS = [16, 36, 56];
const DOWN_LONG = Math.hypot(10, 64) + 8;
const ACROSS_LONG = Math.hypot(64, 6) + 8;
const DOWN_TURN = `${(-Math.atan2(10, 64) * 180) / Math.PI}deg`;
const ACROSS_TURN = `${(-Math.atan2(6, 64) * 180) / Math.PI}deg`;
// x, y, ancho y alto.
const PARK = [34, 8, 18, 12] as const;

function MiniMap({ dots }: { dots: number }) {
  const { theme } = useTheme();
  const tint = MAP_TINT[theme.isDark ? 'dark' : 'light'];
  return (
    <View style={[s.inner, { backgroundColor: tint.land }]}>
      <View style={s.map}>
        <View style={[s.park, { left: PARK[0], top: PARK[1], width: PARK[2], height: PARK[3], backgroundColor: tint.park }]} />
        {DOWN.map((x) => (
          <View key={`d${x}`} style={[s.street, { left: x + 5 - 1, top: 32 - DOWN_LONG / 2, width: 2, height: DOWN_LONG, backgroundColor: tint.road, transform: [{ rotate: DOWN_TURN }] }]} />
        ))}
        {ACROSS.map((y) => (
          <View key={`a${y}`} style={[s.street, { left: 32 - ACROSS_LONG / 2, top: y - 3 - 1, width: ACROSS_LONG, height: 2, backgroundColor: tint.road, transform: [{ rotate: ACROSS_TURN }] }]} />
        ))}
        {DOTS.slice(0, dots).map(([x, y]) => <View key={`${x}-${y}`} style={[s.dot, { left: x - 3, top: y - 3, backgroundColor: theme.accent }]} />)}
      </View>
    </View>
  );
}

function Circle({ name, label, step, lead = 0, onPress, children }: {
  name: string; label: string; step: number;
  /** Lo que el primero se mete bajo la orilla para que su aro quede en 16 cuando el paso es ancho. */
  lead?: number;
  onPress: () => void; children: ReactNode;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity activeOpacity={0.7} style={[s.item, { width: step, marginLeft: lead }]} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Ver en el mapa">
      <View style={[s.ring, { borderColor: theme.line }]}>{children}</View>
      <Text style={[s.name, { color: theme.text }]} numberOfLines={1} allowFontScaling={true}>{name}</Text>
    </TouchableOpacity>
  );
}

export function ProfilePlaces({ name, total, giros, onOpen, style }: {
  /** Su nombre público, para VoiceOver («820 fonditas de Fer G.»). */
  name: string;
  /** Sus lugares que salen en Patio. Sin ninguno, no se dibuja. */
  total: number;
  giros: readonly PlacesOfGiro[];
  /** Sin giro, todos sus lugares. */
  onOpen: (category?: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const widths = useRef<Record<string, number>>({});
  const [step, setStep] = useState<number | null>(null);
  if (!total) return null;
  const names = ['Todos', ...giros.map(({ category }) => categoryPluralName(category))];
  // Cada nombre se mide sin cortarse (como la columna de «me gusta», components/dish-like) y la
  // fila no se ve hasta saber su paso: así no brinca.
  const report = () => {
    if (!names.every((label) => widths.current[label] !== undefined)) return;
    setStep(placeStep(names.reduce((widest, label) => Math.max(widest, widths.current[label]), 0)));
  };
  const at = step ?? MIN_STEP;
  // El primer aro en 16: con un paso de más de 92 (letra grande), la orilla de su columna, que no
  // lleva nada, queda bajo la orilla de la pantalla.
  const side = Layout.screen - (at - RING) / 2;
  const places = `${total.toLocaleString('es-MX')} ${total === 1 ? 'lugar' : 'lugares'}`;
  return (
    <View style={style}>
      <View style={s.measure} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
        {[...new Set(names)].map((label) => (
          <Text key={label} style={s.name} allowFontScaling={true}
            onLayout={(event) => { widths.current[label] = event.nativeEvent.layout.width; report(); }}>{label}</Text>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={step === null && s.waiting}
        contentContainerStyle={{ paddingHorizontal: Math.max(0, side) }}>
        <Circle name="Todos" step={at} lead={Math.min(0, side)} label={`Todos, ${places} de ${name}`} onPress={() => onOpen()}>
          <MiniMap dots={Math.min(total, DOTS.length)} />
        </Circle>
        {giros.map(({ category, count }, index) => {
          const word = categoryCountWord(category, count) ?? category;
          return (
            <Circle key={category} name={names[index + 1]} step={at} label={`${count.toLocaleString('es-MX')} ${word} de ${name}`} onPress={() => onOpen(category)}>
              <View style={[s.inner, { backgroundColor: theme.fill }]}>
                <BusinessCategoryIcon category={category} size={24} color={theme.text} />
              </View>
            </Circle>
          );
        })}
      </ScrollView>
      {/* Deslizar desde la orilla regresa también sobre la fila (components/push-screen): sin esto,
          la fila se queda con el dedo y el perfil no se cierra. */}
      <View style={[s.edge, { width: EDGE_BACK.edge }]} />
    </View>
  );
}

const s = StyleSheet.create({
  item: { alignItems: 'center' },
  // RING y INNER: el aro y, a 2 de su filo, el círculo de adentro.
  ring: { width: 60, height: 60, borderRadius: 30, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  inner: { width: 54, height: 54, borderRadius: 27, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  // Centrado en el círculo y llevado a su tamaño: el mismo dibujo, sin rehacer sus medidas.
  map: { position: 'absolute', left: (INNER - MAP) / 2, top: (INNER - MAP) / 2, width: MAP, height: MAP, transform: [{ scale: INNER / MAP }] },
  park: { position: 'absolute', borderRadius: 3 },
  street: { position: 'absolute' },
  dot: { position: 'absolute', width: 6, height: 6, borderRadius: 3 },
  name: { ...Type.caption, marginTop: 6 },
  measure: { position: 'absolute', top: 0, left: 0, opacity: 0, alignItems: 'flex-start' },
  waiting: { opacity: 0 },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0 },
});
