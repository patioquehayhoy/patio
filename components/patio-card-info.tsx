import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { FriendFaces, openFriendsPanel } from '@/components/friend-faces';
import { VerifiedMark } from '@/components/verified-mark';
import { friendsSpoken, useFriendsAt } from '@/lib/friends-by-place';
import { getPatioCardInfo, patioCardPrice } from '@/lib/patio-card-info';
import { publicCurrency } from '@/lib/prices';
import type { Patio } from '@/lib/patios';
import { IconSize, Press, Type, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/** El nombre del lugar, 16/21; el sello mide con él. */
const NAME_SIZE = 16;

/** Columna del precio: 84, para que el nombre quepa junto al recuadro de 44 (28 nov; antes 112). */
export const PRICE_COLUMN = 84;

export type PatioCardInfoProps = {
  patio: Patio;
  variant?: 'list' | 'grid';
  /** Colonia y distancia van juntas y son del mismo lugar: la sucursal más cercana (`placeWhere`). */
  area?: string;
  distanceLabel?: string | null;
  personalRating?: number | null;
  /** Accent the public-rating star when this person has rated the place. */
  showPersonalRating?: boolean;
  /** Grid cards place the same price in their leading icon row. */
  showPrice?: boolean;
  style?: StyleProp<ViewStyle>;
  /**
   * Resultado de buscar un platillo (Jev, 1 dic 2026: 75 % decide más rápido
   * así): el platillo y su precio primero; abajo el lugar con su cierre y la
   * colonia con la distancia. Mismos tres renglones que la fila del lugar.
   */
  dish?: { name: string; price?: string };
};

/** Shared content only: the parent owns navigation, selection and materials. */
export function PatioCardInfo({
  patio, variant = 'list', area, distanceLabel, personalRating, showPersonalRating = false, showPrice = true, style, dish,
}: PatioCardInfoProps) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { fontScale, width } = useWindowDimensions();
  const grid = variant === 'grid';
  const stackPrice = fontScale > 1.4 && width < 600;
  const info = getPatioCardInfo(patio, { area, distanceLabel, personalRating });
  const friends = useFriendsAt(patio.id);
  // Si falta lugar, primero ceden las caras: dos en un teléfono angosto, una con letra grande.
  const maxFaces = !info.rowClosingLabel || stackPrice ? 3 : fontScale > 1.2 ? 1 : width < 375 ? 2 : 3;
  const ratedByMe = showPersonalRating && info.personalRatingValue !== null;
  const ratingAccessibilityLabel = [info.publicRatingAccessibilityLabel,
    ratedByMe ? info.personalRatingAccessibilityLabel : null].filter(Boolean).join('. ');

  if (dish) {
    const dishPrice = publicCurrency(dish.price);
    return (
      <View style={[s.content, style]}>
        <View style={[s.heading, stackPrice && s.stackedHeading]}>
          <Text style={[s.name, stackPrice ? s.stackedIdentity : s.dishName]} allowFontScaling>{noWidow(dish.name)}</Text>
          {!!dishPrice && <View style={[s.priceSlot, stackPrice ? s.stackedPrice : [s.trailingPrice, { width: PRICE_COLUMN * fontScale }]]}>
            <Text style={s.price} allowFontScaling>{dishPrice}</Text>
          </View>}
        </View>
        <View style={[s.facts, stackPrice && s.stackedFacts, { minHeight: 18 * fontScale }]}>
          <Text style={[s.area, s.dishPlace]} allowFontScaling>{noWidow(info.name)}</Text>
          {!!info.rowClosingLabel && <Text style={[s.meta, s.numeric, s.closing, stackPrice && s.stackedClosing]} accessibilityLabel={info.closingAccessibilityLabel ?? undefined} allowFontScaling>{noWidow(info.rowClosingLabel)}</Text>}
        </View>
        <PatioCardLocation area={info.area} distanceLabel={distanceLabel} reserveLine />
      </View>
    );
  }

  return (
    <View style={[s.content, style]}>
      <View style={[s.heading, stackPrice && s.stackedHeading]}>
        <View style={[s.identity, stackPrice && s.stackedIdentity, { minHeight: 21 * fontScale }]}>
          <Text style={s.name} accessibilityLabel={info.verified ? `${info.name}, negocio verificado` : info.name} allowFontScaling>
            {noWidow(info.name)}
            {info.verified && <VerifiedMark fontSize={NAME_SIZE} />}
          </Text>
        </View>
        {showPrice && <PatioCardPrice patio={patio} style={stackPrice ? s.stackedPrice : [s.trailingPrice, { width: PRICE_COLUMN * fontScale }]} />}
      </View>
      <PatioCardLocation area={info.area} distanceLabel={distanceLabel} reserveLine />
      {/* Lo de hoy (still que-hay-hoy-2026-12-28.png): punto verde y platillos, o por qué no hay. */}
      {!grid && !!info.today.text && (
        <Text style={[s.today, info.today.kind === 'carta' ? s.todayCarta : info.today.kind !== 'menu' && s.todayMissing]} numberOfLines={2} allowFontScaling>
          {info.today.kind === 'menu' && <View style={s.todayDotSlot}><View style={s.todayDot} /></View>}
          {noWidow(info.today.text)}
        </Text>
      )}
      <View style={[s.facts, stackPrice && s.stackedFacts, { minHeight: 18 * fontScale }]}>
        <View style={s.publicRating} accessible accessibilityLabel={ratingAccessibilityLabel}>
          <View style={s.icon}><Ionicons name="star" size={12} color={ratedByMe ? theme.accent : theme.textSecondary} /></View>
          <Text style={[s.meta, s.numeric]} allowFontScaling>{grid ? info.publicRatingValue?.toFixed(1) ?? '—' : info.publicRating}</Text>
        </View>
        {/* Tocar las caras abre quiénes son (16 dic 2026); el resto de la fila abre la ficha. */}
        {!!friends.length && (
          <TouchableOpacity activeOpacity={Press.control} hitSlop={FACES_SLOP} onPress={() => openFriendsPanel([patio.id], patio.name)}
            accessibilityRole="button" accessibilityLabel={friendsSpoken(friends)} accessibilityHint="Ver quiénes son">
            <FriendFaces friends={friends} max={maxFaces} />
          </TouchableOpacity>
        )}
        {!!info.rowClosingLabel && <Text style={[s.meta, s.numeric, s.closing, stackPrice && s.stackedClosing]} accessibilityLabel={info.closingAccessibilityLabel ?? undefined} allowFontScaling>{noWidow(info.rowClosingLabel)}</Text>}
      </View>
    </View>
  );
}

/** Location is one readable group; distance stays intact when the area is long. */
export function PatioCardLocation({ area, distanceLabel, reserveLine = false, variant = 'card', style }: {
  area: string;
  distanceLabel?: string | null;
  reserveLine?: boolean;
  variant?: 'card' | 'detail';
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const s = makeStyles(theme);
  const cleanArea = area.trim();
  const distance = distanceLabel?.trim();
  if (!cleanArea && !distance && !reserveLine) return null;
  const accessibilityLabel = [cleanArea, distance ? `Distancia, ${distance}` : null].filter(Boolean).join('. ');
  // Un solo texto que baja de renglón las veces que haga falta: la colonia
  // completa (nunca con «…», ley de casos de largo) y la distancia pegada al
  // final para que jamás quede sola en otro renglón.
  return <View style={[s.location, reserveLine && { minHeight: 18 * fontScale }, style]} accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel || undefined}>
    <Text style={[s.area, variant === 'detail' && s.detailLocation]} allowFontScaling>
      {cleanArea ? noWidow(cleanArea) : null}
      {!!distance && <Text style={s.numeric}>{`${cleanArea ? '\u00A0·\u00A0' : ''}${distance.replace(/ /g, '\u00A0')}`}</Text>}
    </Text>
  </View>;
}

/**
 * Published price is a comparison anchor: never truncated, shrunk or hidden
 * (ley de casos de largo, 2026-11-08). A range that does not fit its column
 * splits after the dash into two right-aligned lines: «$12,500–» / «25,000».
 */
/**
 * Una línea gris con lo que ayuda a decidir: «Anáhuac · ★ 4.5 (54) · $142». Sin horario
 * (el punto del recuadro ya dice si abre). Cada dato va entero: si no cabe, baja completo
 * al siguiente renglón; nunca se parte un precio ni una colonia en dos (3 dic 2026).
 */
export function PatioMetaLine({ patio, area, personalRating, showPersonalRating = false, compact = false, style }: {
  patio: Patio;
  area?: string;
  personalRating?: number | null;
  showPersonalRating?: boolean;
  /** Sin la cuenta de reseñas, para lo angosto (la cuadrícula). */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const info = getPatioCardInfo(patio, { area, personalRating });
  const price = patioCardPrice(patio);
  const ratedByMe = showPersonalRating && info.personalRatingValue !== null;
  const items: { key: string; node: ReactNode }[] = [];
  if (info.area) items.push({ key: 'area', node: <Text style={[s.metaLine, s.metaShrink]} allowFontScaling>{info.area}</Text> });
  if (info.publicRatingValue !== null) items.push({ key: 'rating', node: <>
    <Ionicons name="star" size={IconSize.tiny} color={ratedByMe ? theme.accent : theme.textSecondary} accessible={false} />
    <Text style={s.metaLine} allowFontScaling>{`\u00A0${compact ? info.publicRatingValue.toFixed(1) : info.publicRating}`}</Text>
  </> });
  if (price.source !== 'missing') items.push({ key: 'price', node: <Text style={s.metaLine} allowFontScaling accessibilityLabel={price.accessibilityLabel}>{price.label}</Text> });
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }, style]}>
      {items.map((item, index) => (
        <View key={item.key} style={{ flexDirection: 'row', alignItems: 'center', maxWidth: '100%' }}>
          {item.node}
          {index < items.length - 1 && <Text style={s.metaLine} allowFontScaling>{' · '}</Text>}
        </View>
      ))}
    </View>
  );
}

export function PatioCardPrice({ patio, style }: { patio: Patio; style?: StyleProp<ViewStyle> }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const price = patioCardPrice(patio);
  // En la columna, sin «por persona»; un rango solo puede bajar de renglón después del guion.
  const label = price.source === 'missing' ? noWidow(price.short) : /\s/.test(price.short) ? price.short : price.short.replace('–', '–\u200B');
  return <View style={[s.priceSlot, style]}>
    <Text style={[s.price, price.source === 'missing' && s.missingPrice]} allowFontScaling accessibilityLabel={price.accessibilityLabel}>
      {label}
    </Text>
  </View>;
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    content: { flex: 1, minWidth: 0 },
    heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    stackedHeading: { flexDirection: 'column', gap: 4 },
    stackedIdentity: { flex: 0, width: '100%' },
    identity: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
    // Como Instagram/X: el sello va pegado al nombre; un nombre largo baja de renglón (nunca «…») y el sello conserva su columna.
    name: { flexShrink: 1, minWidth: 0, fontSize: NAME_SIZE, lineHeight: 21, fontWeight: '700', color: t.text },
    dishName: { flex: 1 },
    // El lugar del platillo: 13/18 en negritas, el nombre de algo.
    dishPlace: { flex: 1, fontWeight: '700', color: t.text },
    area: { flexShrink: 1, minWidth: 0, fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    location: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, minWidth: 0 },
    locationSeparator: { flexShrink: 0 },
    distance: { flexShrink: 0 },
    detailLocation: { fontSize: 15, lineHeight: 20 },
    facts: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2, minWidth: 0 },
    // Con letra grande el cierre baja a su propia línea (como ViewThatFits).
    stackedFacts: { flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
    // La calificación es corta y acotada («4.5 (1.3k)»): nunca se encoge. El
    // cierre ocupa lo que queda y baja de renglón si hace falta.
    publicRating: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 4 },
    closing: { flex: 1, minWidth: 0, textAlign: 'right' },
    stackedClosing: { flex: 0, textAlign: 'left' },
    icon: { width: 16, height: 18, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
    meta: { flexShrink: 1, fontSize: 12, lineHeight: 16, fontWeight: '400', color: t.textSecondary },
    today: { ...Type.body, marginTop: 4, color: t.text },
    todayCarta: { color: t.textSecondary },
    todayMissing: { color: t.textMute },
    // El punto va dentro del texto: el segundo renglón empieza a la orilla.
    todayDotSlot: { width: 12, height: 8 },
    todayDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: t.open },
    numeric: { fontVariant: ['tabular-nums'] },
    metaLine: { fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary, fontVariant: ['tabular-nums'] },
    metaShrink: { flexShrink: 1 },
    priceSlot: { minWidth: 0, alignItems: 'flex-end' },
    trailingPrice: { flexShrink: 0 },
    stackedPrice: { alignSelf: 'flex-end', maxWidth: '100%' },
    price: { fontSize: 15, lineHeight: 20, fontWeight: '700', textAlign: 'right', color: t.text, fontVariant: ['tabular-nums'] },
    missingPrice: { fontSize: 12, lineHeight: 16, fontWeight: '400', color: t.textSecondary },
  });
}

// Las caras miden 18: el toque llega a 44 de alto sin mover la fila.
const FACES_SLOP = { top: 13, bottom: 13, left: 4, right: 4 };
