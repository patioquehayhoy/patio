import { Ionicons } from '@expo/vector-icons';
import type { ReactNode, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { IconSize, Layout, type Theme } from '@/lib/theme';

// Fila/grupo de ajustes compartido entre Cuenta (Foodie) y Mi Patio (Fondero).
// Antes cada pantalla tenía su propia Row con look distinto (una sin iconBox,
// otra con) y sin labels de sección — dos secciones "espejo" que en código no
// se veían igual. Este componente es la única fuente de ese patrón: grupo con
// label opcional (en minúsculas, como los de Apple) + filas con icono en caja,
// título/subtítulo y trailing (chevron o control).

export type SettingsColors = {
  surface: string;
  border: string;
  text: string;
  textSecondary: string;
  textMute: string;
  accent: string;
  iconBg: string;   // fondo neutro del icono
  accentBg: string; // fondo tibio del icono cuando accent=true
  danger: string;   // lo que borra
};

export function settingsColors(theme: Theme): SettingsColors {
  return {
    surface: theme.surface,
    border: theme.border,
    text: theme.text,
    textSecondary: theme.textSecondary,
    textMute: theme.textMute,
    accent: theme.accent,
    iconBg: theme.iconBg,
    accentBg: theme.accentSoft,
    danger: theme.danger,
  };
}

type SettingsRowProps = {
  c: SettingsColors;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub?: string;
  accent?: boolean;
  /** Lo que borra (Eliminar cuenta): ícono y texto en el rojo de iOS. */
  danger?: boolean;
  /** Una opción de varias: la elegida se ilumina y lleva su palomita. */
  selected?: boolean;
  onPress?: () => void;
  trailing?: ReactNode;
  rowRef?: Ref<View>;
};

export function SettingsRow({ c, icon, title, sub, accent, danger, selected, onPress, trailing, rowRef }: SettingsRowProps) {
  return (
    <Row
      lead={<IconTile icon={icon} color={danger ? c.danger : accent || selected ? c.accent : c.textSecondary} background={accent ? c.accentBg : c.iconBg} />}
      title={title}
      sub={sub}
      color={danger ? c.danger : accent ? c.accent : undefined}
      selected={selected}
      right={selected === undefined ? trailing : <View style={styles.mark}>{selected && <Ionicons name="checkmark" size={IconSize.control} color={c.accent} />}</View>}
      chevron={!trailing && selected === undefined && !!onPress}
      accessibilityRole={selected === undefined ? undefined : 'radio'}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      onPress={onPress}
      rowRef={rowRef}
    />
  );
}

/** `flush`: dentro de un formulario, donde el bloque ya trae su etiqueta y su aire. */
export function SettingsGroup({ label, children, flush = false }: { c: SettingsColors; label?: string; children: ReactNode; flush?: boolean }) {
  return (
    <View style={!label && !flush && styles.unlabeled}>
      {label ? <GroupLabel>{label}</GroupLabel> : null}
      <Group>{children}</Group>
    </View>
  );
}

const styles = StyleSheet.create({
  unlabeled: { marginTop: Layout.section },
  mark: { width: IconSize.control },
});
