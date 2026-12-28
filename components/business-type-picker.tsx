import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { BusinessCategoryIcon } from '@/components/business-category-icon';
import { Field } from '@/components/field';
import { Group, Row, Tile } from '@/components/group';
import { fonderoPalette } from '@/lib/fondero-palette';
import { BUSINESS_TYPE_LABELS, type BusinessType } from '@/lib/smart-setup';
import { useTheme } from '@/lib/theme';

export const MAX_BUSINESS_TYPES = 3;

// Hasta 3 (modelo Google Places/Yelp). 'Elotes' y 'Botanas' viven separados.
export const BUSINESS_TYPES: { id: BusinessType; label: string }[] = [
  { id: 'fondita', label: BUSINESS_TYPE_LABELS.fondita },
  { id: 'taqueria', label: BUSINESS_TYPE_LABELS.taqueria },
  { id: 'antojitos', label: BUSINESS_TYPE_LABELS.antojitos },
  { id: 'elotes', label: BUSINESS_TYPE_LABELS.elotes },
  { id: 'botanas', label: BUSINESS_TYPE_LABELS.botanas },
  { id: 'reposteria', label: BUSINESS_TYPE_LABELS.reposteria },
  { id: 'cafeteria', label: BUSINESS_TYPE_LABELS.cafeteria },
  { id: 'mariscos', label: BUSINESS_TYPE_LABELS.mariscos },
  { id: 'bebidas', label: BUSINESS_TYPE_LABELS.bebidas },
  { id: 'jugos', label: BUSINESS_TYPE_LABELS.jugos },
  { id: 'restaurante', label: BUSINESS_TYPE_LABELS.restaurante },
  { id: 'casa', label: BUSINESS_TYPE_LABELS.casa },
  { id: 'otro', label: 'Otro' },
];

/** Lo guardado en `categorias` (etiquetas) de vuelta a tipos; lo que no es de la lista es «Otro». */
export function typesFromLabels(labels: string[]): { tipos: BusinessType[]; otroGiro?: string } {
  const tipos: BusinessType[] = [];
  let otroGiro: string | undefined;
  for (const label of labels) {
    const known = BUSINESS_TYPES.find((item) => item.id !== 'otro' && item.label === label);
    if (known) { if (!tipos.includes(known.id)) tipos.push(known.id); continue; }
    if (!tipos.includes('otro')) { tipos.push('otro'); if (label !== 'Otro') otroGiro = label; }
  }
  return { tipos: tipos.slice(0, MAX_BUSINESS_TYPES), otroGiro };
}

/** El mismo selector en el alta y en «Editar negocio»: hasta tres, con su dibujo y su círculo. */
export function BusinessTypePicker({ tipos, otroGiro, onChange, disabled, style }: {
  tipos: BusinessType[];
  otroGiro?: string;
  onChange: (next: { tipos: BusinessType[]; otroGiro?: string }) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const colors = fonderoPalette(theme.isDark);
  const atMax = tipos.length >= MAX_BUSINESS_TYPES;
  return (
    <View style={style}>
      <Group>
        {BUSINESS_TYPES.map((item) => {
          const selected = tipos.includes(item.id);
          const locked = disabled || (atMax && !selected);
          return (
            <Row
              key={item.id}
              lead={<Tile background={colors.iconBg}><BusinessCategoryIcon category={item.id} size={22} color={selected ? colors.accent : colors.textSecondary} /></Tile>}
              title={item.label}
              selected={selected}
              right={<Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? colors.accent : locked ? colors.border : colors.textMute} />}
              color={locked ? colors.textMute : undefined}
              disabled={locked}
              accessibilityRole="checkbox"
              accessibilityLabel={item.label}
              accessibilityState={{ checked: selected, disabled: locked }}
              onPress={() => {
                if (selected) {
                  onChange({ tipos: tipos.filter((id) => id !== item.id), otroGiro });
                  Haptics.selectionAsync().catch(() => {});
                } else if (!atMax) {
                  onChange({ tipos: [...tipos, item.id], otroGiro });
                  Haptics.selectionAsync().catch(() => {});
                } else {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
                }
              }}
            />
          );
        })}
      </Group>
      {tipos.includes('otro') ? (
        <Group padded style={s.otro}>
          <Field
            first
            label="¿De qué es tu negocio?"
            accessibilityLabel="De qué es tu negocio"
            value={otroGiro ?? ''}
            onChangeText={(text) => onChange({ tipos, otroGiro: text.slice(0, 40) })}
            placeholder="Tamales, crepas, pozole…"
            returnKeyType="done"
            autoCapitalize="sentences"
            editable={!disabled}
            maxFontSizeMultiplier={1.4}
          />
        </Group>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  otro: { marginTop: 12 },
});
