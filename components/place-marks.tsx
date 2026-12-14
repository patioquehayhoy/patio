import { StyleSheet, Text, View } from 'react-native';

import { BusinessCategoryIcon } from '@/components/business-category-icon';
import { IconSize, useTheme } from '@/lib/theme';

// Las marcas de un lugar en el mapa, iguales en Explorar, en el mapita de la ficha y en el
// mapa de un lugar (Parco, 5 dic 2026: «la misma gota del mapa grande»).

/**
 * La gota: una sola pieza (cuadrado con tres esquinas redondas y la cuarta recta, rotado
 * -45°, el truco del marcador de Google Maps) con el giro del lugar adentro, derecho. En
 * acento si lo sigues. `opaque` cuando hay un degradado detrás (seleccionado o que coincide
 * con la búsqueda en Explorar): el relleno de 92 % lo dejaría pasar. `chosen`, en el mapa de
 * un lugar: a donde vas, en acento y más grande (34) que las demás sucursales (26).
 */
export function PlaceDrop({ category, followed = false, opaque = false, chosen = false }: { category: string; followed?: boolean; opaque?: boolean; chosen?: boolean }) {
  const { theme } = useTheme();
  const fill = chosen ? theme.accent : opaque
    ? (theme.isDark ? 'rgb(18,19,22)' : '#FFFFFF')
    : (theme.isDark ? 'rgba(18,19,22,0.90)' : 'rgba(255,255,255,0.92)');
  return (
    <View style={[s.drop, chosen && s.dropChosen, { backgroundColor: fill, shadowOpacity: theme.isDark ? 0.24 : 0.12 }]}>
      <View style={s.upright}>
        <BusinessCategoryIcon context="map" category={category} size={chosen ? IconSize.control : IconSize.inline} color={chosen ? '#FFFFFF' : followed ? theme.accent : theme.text} />
      </View>
    </View>
  );
}

// En el mapa de un lugar, la punta de la gota cae en la dirección exacta: ahí termina la
// ruta. El recuadro de 56 es su área de toque y deja entrar la grande con su sombra (Android
// recorta la marca a su recuadro); la punta queda a 4 de su orilla, chica o grande.
const PIN_BOX = 56;
const PIN_TIP = 4;
/** Dónde queda la punta, para `Marker`: `centerOffset` en iPhone, `anchor` en Android. */
export const DROP_PIN = {
  centerOffset: { x: 0, y: -(PIN_BOX / 2 - PIN_TIP) },
  anchor: { x: 0.5, y: (PIN_BOX - PIN_TIP) / PIN_BOX },
};
/** El lugar que pide la gota elegida arriba de su punta, para no cortarla al encuadrar. */
export const DROP_HEIGHT = 48;

export function DropPin({ category, chosen = false }: { category: string; chosen?: boolean }) {
  // Es un cuadrado girado: la punta sale de él la mitad de lo que crece su diagonal.
  const size = (chosen ? s.dropChosen : s.drop).width;
  return (
    <View style={[s.pin, { paddingBottom: PIN_TIP + (size * Math.SQRT2 - size) / 2 }]}>
      <PlaceDrop category={category} chosen={chosen} />
    </View>
  );
}

// Ancho de la etiqueta del día, a cada lado del círculo: así el círculo queda justo
// sobre su lugar aunque la etiqueta vaya a la derecha.
const DAY_SLOT = 72;

/**
 * Un lugar de un tianguis (Parco, 5 dic 2026): doble círculo sin contorno, quieto. Hoy, el
 * punto en acento con su halo; otro día, más chico y en gris, con su día a la derecha
 * («jue», «sáb y dom»).
 */
export function SpotMark({ today, days }: { today: boolean; days?: string }) {
  const { theme } = useTheme();
  const halo = today ? s.haloToday : s.haloDay;
  const dot = today ? s.dotToday : s.dotDay;
  const circle = (
    <View style={[halo, { backgroundColor: today ? theme.accentSoft : theme.fill }]}>
      <View style={[dot, { backgroundColor: today ? theme.accent : theme.textMute }]} />
    </View>
  );
  if (!days) return circle;
  return (
    <View style={s.spotRow}>
      <View style={s.daySlot} />
      {circle}
      <View style={s.daySlot}>
        <Text style={[s.day, { color: theme.textSecondary }]} allowFontScaling={false}>{days}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  drop: {
    width: 26, height: 26,
    borderTopLeftRadius: 13, borderTopRightRadius: 13, borderBottomRightRadius: 13, borderBottomLeftRadius: 0,
    transform: [{ rotate: '-45deg' }], alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowRadius: 6, elevation: 3,
  },
  dropChosen: { width: 34, height: 34, borderTopLeftRadius: 17, borderTopRightRadius: 17, borderBottomRightRadius: 17 },
  upright: { transform: [{ rotate: '45deg' }] },
  pin: { width: PIN_BOX, height: PIN_BOX, alignItems: 'center', justifyContent: 'flex-end' },
  // Hoy: punto de 14 con 21 de halo; otro día: punto de 10 con 11 de halo.
  haloToday: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  dotToday: { width: 14, height: 14, borderRadius: 7 },
  haloDay: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dotDay: { width: 10, height: 10, borderRadius: 5 },
  spotRow: { flexDirection: 'row', alignItems: 'center' },
  daySlot: { width: DAY_SLOT },
  day: { marginLeft: 2, fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
