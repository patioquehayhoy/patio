import { Ionicons } from '@expo/vector-icons';

import { Group, Row, Tile } from '@/components/group';
import { PaymentIcon, type PaymentMethod } from '@/components/payment-icon';
import type { ScheduleEditorColors } from '@/components/business-schedule-editor';

export type BusinessPayments = {
  efectivo: boolean;
  transferencia: boolean;
  tarjeta: boolean;
};

type Props = {
  colors: ScheduleEditorColors;
  value: BusinessPayments;
  onChange: (value: BusinessPayments) => void;
};

// Mismo orden y mismos dibujos que la ficha del negocio.
const OPTIONS: { key: keyof BusinessPayments; label: PaymentMethod }[] = [
  { key: 'efectivo', label: 'Efectivo' },
  { key: 'tarjeta', label: 'Tarjeta' },
  { key: 'transferencia', label: 'Transferencia' },
];

export function BusinessPaymentSelector({ colors, value, onChange }: Props) {
  return (
    <Group>
      {OPTIONS.map((option) => {
        const active = value[option.key];
        return (
          <Row
            key={option.key}
            lead={<Tile><PaymentIcon method={option.label} size={22} color={active ? colors.accent : colors.textSecondary} /></Tile>}
            title={option.label}
            selected={active}
            right={<Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={active ? colors.accent : colors.textMute} />}
            onPress={() => onChange({ ...value, [option.key]: !active })}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            accessibilityLabel={`${option.label}: ${active ? 'aceptado' : 'no aceptado'}`}
          />
        );
      })}
    </Group>
  );
}
