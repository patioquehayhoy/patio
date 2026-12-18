import { StyleSheet, Text, View } from 'react-native';

import { Field } from '@/components/field';
import { Group } from '@/components/group';
import { Layout, Type, useTheme } from '@/lib/theme';
import { accountIsValid, accountLabel, cleanAccount, formatAccount, TITULAR_MAX } from '@/lib/transfer-account';
import { noWidow } from '@/lib/typography';

// La cuenta para que te paguen por transferencia (Parco y Jev, 17 dic 2026): opcional. Sale en tu
// ficha, al abrir tus formas de pago, con «Copiar». El banco no se pregunta: sale de la CLABE.
export function BusinessTransferEditor({ cuenta, titular, editable = true, onChangeCuenta, onChangeTitular }: {
  cuenta: string;
  titular: string;
  editable?: boolean;
  onChangeCuenta: (value: string) => void;
  onChangeTitular: (value: string) => void;
}) {
  const { theme } = useTheme();
  const complete = accountIsValid(cuenta);
  // Lo que ya se sabe de la cuenta, debajo: el banco cuando la CLABE está completa, o que un número no cuadra.
  const note = !cuenta ? null
    : complete ? accountLabel(cuenta)
      : cuenta.length === 16 || cuenta.length === 18 ? 'Revisa el número: no cuadra con su último dígito.'
        : null;
  return (
    <Group>
      <View style={s.field}>
        <Field
          first
          label="CLABE o número de tarjeta"
          value={formatAccount(cuenta)}
          onChangeText={(value) => onChangeCuenta(cleanAccount(value))}
          placeholder="18 o 16 dígitos"
          keyboardType="number-pad"
          editable={editable}
          accessibilityHint="Sale en tu ficha para que tus clientes la copien y te paguen."
        />
        {!!note && <Text style={[s.note, { color: complete ? theme.textSecondary : theme.danger }]} allowFontScaling={true}>{noWidow(note)}</Text>}
        {!!cuenta && (
          <Field
            label="A nombre de"
            value={titular}
            onChangeText={onChangeTitular}
            placeholder="Como lo dice tu banco"
            autoCapitalize="words"
            autoComplete="name"
            maxLength={TITULAR_MAX}
            editable={editable}
            accessibilityHint="Tus clientes lo comparan con lo que les dice su banco antes de enviar."
          />
        )}
      </View>
    </Group>
  );
}

const s = StyleSheet.create({
  field: { padding: Layout.inset },
  note: { ...Type.note, marginTop: 6 },
});
