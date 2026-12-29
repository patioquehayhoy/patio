import { forwardRef } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { isCartaName } from '@/lib/menu-carta';
import type { PosterData } from '@/lib/poster-data';
import { Layout, Radius, Type } from '@/lib/theme';
import { sectionDisplayName } from '@/lib/section-names';
import { headline, noWidow } from '@/lib/typography';

// El póster del menú: lo mismo en la vista previa del editor (antes de
// publicar) y en la imagen para compartir. Siempre claro, como el pizarrón.
export const LIGHT = { bg: '#F8F8F5', card: '#FFFFFF', ink: '#111214', inkSoft: '#4A4A47', mute: '#6F6F6A', sep: 'rgba(17,18,20,0.06)', accent: '#F2612F' };

export { posterFromMenu, type PosterData } from '@/lib/poster-data';

const POSTER_WIDTH = 360;
// Patio completo en el pie, en tinta (regla B de la marca, Parco, 24 dic 2026): el póster sale a
// Estados e historias, donde quien no nos conoce tiene que leer el nombre. Antes, la P gris (4 dic).
const WORDMARK = require('../assets/images/logo-negro.png');

export const PosterCard = forwardRef<View, PosterData & { fecha: string; businessName: string }>(function PosterCard(
  { fecha, businessName, priceLabel, priceName, menuPrices, sections, carta },
  ref,
) {
  // 360 = 1080 px, el ancho de Instagram y de Estados (29 nov, opción B). En un
  // teléfono angosto (375) se ajusta para dejar el margen de 16.
  const { width } = useWindowDimensions();
  return (
    <View ref={ref} collapsable={false} style={[s.poster, { width: Math.min(POSTER_WIDTH, width - Layout.screen * 2) }]}>
      {/* Header editorial: identidad primero. El precio único es un dato
          secundario y nunca compite con el nombre o los platillos. */}
      <View style={s.posterHead}>
        <Text style={s.posterDate} allowFontScaling={true}>{fecha}</Text>
        <Text style={[s.posterName, businessName.length > 20 ? s.nameLong : null]} allowFontScaling={true}>{headline(businessName)}</Text>
        {!!priceLabel && (
          <View style={s.posterPrice} accessible accessibilityLabel={`${priceName}, ${priceLabel}`}>
            <Text style={s.posterPriceLabel} allowFontScaling={true}>{sectionDisplayName(priceName)}</Text>
            <Text style={s.posterPriceValue} allowFontScaling={true}>{priceLabel}</Text>
          </View>
        )}
      </View>

      {/* Card de menú: las secciones hablan solas, sin label redundante. */}
      <View style={s.menuCard}>
        <View pointerEvents="none" style={s.contour} />
        {/* Con varios precios del menú, la lista completa va primero; el
            de arriba a la derecha es el principal. */}
        {menuPrices.length > 1 && (
          <View>
            <Text style={s.menuSectionTitle}>Precios</Text>
            {menuPrices.map((item, index) => (
              <View key={`${index}-${item.label}`} style={s.menuRow}>
                <Text style={[s.menuRowName, { flex: 1 }]} allowFontScaling={true}>{noWidow(item.label || 'Menú')}</Text>
                <Text style={s.menuRowPrice} allowFontScaling={true}>{item.price}</Text>
              </View>
            ))}
          </View>
        )}
        {sections.map((section, sectionIndex) => (
          <View key={section.id} style={(sectionIndex > 0 || menuPrices.length > 1) && s.menuSection}>
            <View style={s.menuSectionHead}>
              <Text style={[s.menuSectionTitle, { flex: 1 }]}>{sectionDisplayName(section.nombre)}</Text>
              {!!section.precio.trim() && <Text style={s.menuSectionPrice}>${section.precio.trim()}</Text>}
            </View>
            {section.platillos.map((dish) => (
              <View key={dish.id} style={s.menuRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.menuRowName, dish.agotado && s.unavailableName]} allowFontScaling={true}>{dish.nombre}</Text>
                  {dish.descripcion ? <Text style={s.menuRowDescription}>{noWidow(dish.descripcion)}</Text> : null}
                </View>
                {dish.agotado ? <Text style={s.unavailableLabel}>{noWidow('Se acabó')}</Text> : dish.precio ? <Text style={s.menuRowPrice} allowFontScaling={true}>${dish.precio}</Text> : null}
              </View>
            ))}
          </View>
        ))}
        {/* La carta, debajo de lo de hoy, como en el pizarrón: «CARTA
            $110» en su encabezado; solo las excepciones llevan precio. */}
        {carta.map((section, sectionIndex) => {
          const first = sectionIndex === 0;
          const merged = first && isCartaName(section.nombre);
          const price = section.precio.trim() ? `$${section.precio.trim()}` : '';
          return (
            <View key={`carta-${section.id}`} style={[s.menuSection, first && s.cartaStart]}>
              {first && (
                <View style={s.menuSectionHead}>
                  <Text style={[s.menuSectionTitle, { flex: 1 }]}>La carta</Text>
                  {merged && !!price && <Text style={s.menuSectionPrice}>{price}</Text>}
                </View>
              )}
              {!merged && (
                <View style={s.menuSectionHead}>
                  <Text style={[s.menuSectionTitle, { flex: 1 }]}>{sectionDisplayName(section.nombre)}</Text>
                  {!!price && <Text style={s.menuSectionPrice}>{price}</Text>}
                </View>
              )}
              {section.platillos.map((dish) => (
                <View key={dish.id} style={s.menuRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.menuRowName} allowFontScaling={true}>{dish.nombre}</Text>
                    {dish.descripcion ? <Text style={s.menuRowDescription}>{noWidow(dish.descripcion)}</Text> : null}
                  </View>
                  {dish.precio ? <Text style={s.menuRowPrice} allowFontScaling={true}>${dish.precio}</Text> : null}
                </View>
              ))}
            </View>
          );
        })}
      </View>

      {/* Firma: Patio solo en su renglón y, a 8, el par de marca en gris, como el cierre de
          un carrusel; sin rayita ni línea: la caja de arriba ya separa (Parco, 4 dic). */}
      <View style={s.posterFoot} accessible accessibilityLabel="Patio. Descubre qué comer cerca de ti.">
        <Image source={WORDMARK} style={s.posterWordmark} resizeMode="contain" />
        <Text style={s.posterSign} allowFontScaling={true}>{noWidow('Descubre qué comer cerca de ti.')}</Text>
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  poster: { borderRadius: Radius.sheet, borderCurve: 'continuous', backgroundColor: LIGHT.bg, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.24, shadowRadius: 34, elevation: 12 },
  posterHead: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 16 },
  posterPrice: { marginTop: 8, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 },
  menuSectionHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 4 },
  posterPriceLabel: { flexShrink: 1, fontSize: 15, lineHeight: 20, color: LIGHT.inkSoft },
  posterPriceValue: { ...Type.metricUnit, color: LIGHT.ink, fontVariant: ['tabular-nums'] },
  posterDate: { ...Type.label, color: LIGHT.accent, marginBottom: 4 },
  posterName: { ...Type.story, color: LIGHT.ink },
  // Un nombre de más de 20 letras baja a 26: a todo lo ancho, nunca se corta.
  nameLong: { ...Type.storyTitle },
  menuCard: { marginHorizontal: 16, padding: 12, borderRadius: Radius.card, borderCurve: 'continuous', backgroundColor: LIGHT.card },
  contour: { ...StyleSheet.absoluteFillObject, borderRadius: Radius.card, borderCurve: 'continuous', borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)' },
  menuSection: { marginTop: 16 },
  cartaStart: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.12)' },
  // Opción B (Parco, 28 dic 2026): secciones en tinta y precios en regular, en su columna; el naranja, solo en la fecha.
  menuSectionTitle: { ...Type.label, color: LIGHT.ink },
  menuSectionPrice: { fontSize: 15, lineHeight: 20, color: LIGHT.ink, fontVariant: ['tabular-nums'] },
  menuRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingVertical: 4 },
  menuRowName: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: LIGHT.ink },
  menuRowDescription: { fontSize: 13, lineHeight: 18, color: LIGHT.inkSoft },
  menuRowPrice: { fontSize: 15, lineHeight: 20, color: LIGHT.ink, fontVariant: ['tabular-nums'] },
  unavailableName: { color: LIGHT.inkSoft, textDecorationLine: 'line-through' },
  unavailableLabel: { fontSize: 13, lineHeight: 20, fontWeight: '500', color: LIGHT.inkSoft },
  posterFoot: { paddingHorizontal: 28, paddingVertical: 16, alignItems: 'center', gap: 8 },
  // 880 × 161: 16 de alto (48 px en la imagen de 1080), la medida mínima de la firma en redes; en
  // tinta, sin transparencia (Marca 03).
  posterWordmark: { height: 16, aspectRatio: 880 / 161, tintColor: LIGHT.ink },
  posterSign: { flexShrink: 1, textAlign: 'center', fontSize: 12, lineHeight: 16, fontWeight: '400', color: LIGHT.mute },
});
