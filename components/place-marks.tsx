import { StyleSheet, Text, View } from 'react-native';

import { BusinessCategoryIcon } from '@/components/business-category-icon';
import { useTheme } from '@/lib/theme';

// Las marcas de un lugar en el mapa, iguales en Explorar, en el mapita de la ficha y en el
// mapa de un lugar (Parco, 5 dic 2026: «la misma gota del mapa grande»).

/**
 * La gota: una sola pieza (cuadrado con tres esquinas redondas y la cuarta recta, rotado
 * -45°, el truco del marcador de Google Maps) con el giro del lugar adentro, derecho. En
 * acento si lo sigues. `opaque` cuando hay un degradado detrás (seleccionado o que coincide
 * con la búsqueda en Explorar): el relleno de 92 % lo dejaría pasar.
 */
export function PlaceDrop({ category, followed = false, opaque = false }: { category: string; followed?: boolean; opaque?: boolean }) {
  const { theme } = useTheme();
  const fill = opaque
    ? (theme.isDark ? 'rgb(18,19,22)' : '#FFFFFF')
    : (theme.isDark ? 'rgba(18,19,22,0.90)' : 'rgba(255,255,255,0.92)');
  return (
    <View style={[s.drop, { backgroundColor: fill, shadowOpacity: theme.isDark ? 0.24 : 0.12 }]}>
      <View style={s.upright}>
        <BusinessCategoryIcon context="map" category={category} size={16} color={followed ? theme.accent : theme.text} />
      </View>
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
  upright: { transform: [{ rotate: '45deg' }] },
  // Hoy: punto de 14 con 21 de halo; otro día: punto de 10 con 11 de halo.
  haloToday: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  dotToday: { width: 14, height: 14, borderRadius: 7 },
  haloDay: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dotDay: { width: 10, height: 10, borderRadius: 5 },
  spotRow: { flexDirection: 'row', alignItems: 'center' },
  daySlot: { width: DAY_SLOT },
  day: { marginLeft: 2, fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
