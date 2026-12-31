import { Ionicons } from '@expo/vector-icons';
import createIconSet from '@expo/vector-icons/createIconSet';
import type { ComponentProps } from 'react';

import { businessCategoryIcon, type CategoryIcon, type PatioGiroGlyph } from '@/lib/business-category-icons';
import { iconCentering } from '@/lib/icon-optics';

// Giros que Ionicons no trae, con su misma línea (origen y licencias en design-source/patio-giros/).
export const PATIO_GIROS_GLYPHS: Record<PatioGiroGlyph, number> = {
  'patio-jugos': 0xe001, 'patio-tacos': 0xe002, 'patio-elotes': 0xe003, 'patio-postres': 0xe004, 'patio-botanas': 0xe005, 'patio-fondita': 0xe006,
  // Mi Patio vive en la fuente (no en PNG): un glifo se dibuja al instante y no
  // parpadea al cambiar de pestaña, como los Ionicons de sus vecinos.
  'patio-mipatio': 0xe007, 'patio-mipatiofilled': 0xe008,
};
const GirosFont = createIconSet(PATIO_GIROS_GLYPHS, 'PatioGiros10', require('../assets/fonts/PatioGiros.ttf'));

/**
 * Un giro, con su dibujo en el centro de su caja (7 dic 2026): la fuente los trae corridos a la
 * izquierda (las palomitas, 3 pt a 22) y la olla, abajo; los corrige `lib/icon-optics`.
 */
export const PatioGiros = Object.assign(
  function PatioGiros({ name, size = 12, style, ...props }: ComponentProps<typeof GirosFont>) {
    return <GirosFont {...props} name={name} size={size} style={[iconCentering(name, size), style]} />;
  },
  { font: GirosFont.font },
);

/**
 * La única forma de dibujar el dibujo de un giro, venga de Ionicons o de PatioGiros (24 dic
 * 2026): las fotitos de una lista dibujaban la olla de las fonditas con Ionicons, que no la
 * trae, y salía «?».
 */
export function CategoryGlyph({ icon, size, color }: { icon: CategoryIcon; size: number; color: string }) {
  return icon in PATIO_GIROS_GLYPHS
    ? <PatioGiros name={icon as PatioGiroGlyph} size={size} color={color} />
    : <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={size} color={color} style={iconCentering(icon, size)} />;
}

export function BusinessCategoryIcon({ category, context = 'onboarding', size = 19, color }: { category: string; context?: 'onboarding' | 'map'; size?: number; color: string }) {
  return <CategoryGlyph icon={businessCategoryIcon(category, context)} size={size} color={color} />;
}
