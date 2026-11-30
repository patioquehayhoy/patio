import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Field } from '@/components/field';
import { Group, IconTile, Row } from '@/components/group';
import { IconSize, Layout } from '@/lib/theme';
import type { ScheduleEditorColors } from '@/components/business-schedule-editor';
import { cleanPhoneInput, formatPhone } from '@/lib/business-contact';

type Props = {
  colors: ScheduleEditorColors;
  telefono: string;
  whatsapp: boolean;
  editable?: boolean;
  onChangeTelefono: (value: string) => void;
  onChangeWhatsapp: (value: boolean) => void;
};

// Número del negocio (2026-11-11): solo el número, opcional. El mismo editor
// sirve para el alta y para «Editar mi negocio».
export function BusinessContactEditor({ colors, telefono, whatsapp, editable = true, onChangeTelefono, onChangeWhatsapp }: Props) {
  const hasNumber = telefono.length > 0;
  const on = hasNumber && whatsapp;
  return (
    <Group>
      <View style={s.field}>
      <Field
        first
        label="Número"
        value={formatPhone(telefono)}
        onChangeText={(value) => {
          const next = cleanPhoneInput(value);
          // Borrar justo sobre un espacio no cambia los dígitos: se borra el
          // dígito anterior, como en el teclado de Teléfono.
          onChangeTelefono(next === telefono && value.length < formatPhone(telefono).length ? telefono.slice(0, -1) : next);
        }}
        placeholder="55 1234 5678"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        editable={editable}
        accessibilityLabel="Número del negocio"
        accessibilityHint="Diez dígitos. La gente podrá llamarte desde tu ficha."
      />
      </View>
      {/* La misma fila que las formas de pago. */}
      <Row
        lead={<IconTile icon="logo-whatsapp" color={on ? colors.accent : colors.textSecondary} />}
        title="Este número tiene WhatsApp"
        selected={on}
        color={hasNumber ? undefined : colors.textSecondary}
        right={<Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={IconSize.tile} color={on ? colors.accent : colors.textMute} />}
        disabled={!editable || !hasNumber}
        onPress={() => onChangeWhatsapp(!whatsapp)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on, disabled: !editable || !hasNumber }}
      />
    </Group>
  );
}

const s = StyleSheet.create({
  field: { padding: Layout.inset },
});
