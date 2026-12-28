import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { CompactButton } from '@/components/compact-button';
import { Group } from '@/components/group';
import { RetryLine } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { TransferShape } from '@/components/placeholder';
import { copyText, systemConfirmsCopy } from '@/lib/clipboard';
import { fetchTransferAccount } from '@/lib/patios';
import { useTheme, Type, type Theme } from '@/lib/theme';
import { accountKind, formatAccount, transferHeading } from '@/lib/transfer-account';
import { noWidow } from '@/lib/typography';

// La cuenta para pagar por transferencia: se despliega en la ficha al tocar «Transferencia ⌄», al
// centro del renglón de datos, como el horario (Parco, 17 y 18 dic 2026). Como un dato de Contactos o Wallet, el dato es la fila y lo
// único que se toca es «Copiar».
// Arriba qué es, en grande el número, abajo a nombre de quién. Al copiar, el aviso va en el
// botón mismo y por tres vías, como pide Apple (HIG, Feedback: junto a lo que describe y
// accesible): «Copiado» con palomita, la vibración de éxito y VoiceOver; «Copiado» se queda hasta
// que la cuenta se cierra. Además, abajo, el aviso de la pantalla («CLABE copiada»; Parco y Jev,
// 24 dic 2026: 82 % quiere los dos), salvo en Android 13 o más, que ya avisa solo
// (`systemConfirmsCopy`). Con el aviso, VoiceOver lo dice el aviso.
// Con letra grande, «Copiar» baja a su renglón; el número nunca se parte: si no cabe, baja de
// tamaño.
export function TransferAccountBox({ account, titular, style, onCopied }: {
  account: string;
  titular?: string;
  style?: StyleProp<ViewStyle>;
  /** Lo dice el aviso de abajo de la pantalla; no se llama si el teléfono ya avisa solo. */
  onCopied?: (notice: string) => void;
}) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > 1.2;
  const [copied, setCopied] = useState(false);
  const heading = transferHeading(account);
  const copy = async () => {
    const how = await copyText(account);
    if (how !== 'copied') return;
    setCopied(true);
    // La vibración de «terminó bien» (Notification · Success), la que Apple documenta para el
    // resultado de una acción y la misma de Patio al enviar o guardar; «Impact» es para lo que embona.
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    const notice = accountKind(account) === 'tarjeta' ? 'Número de tarjeta copiado' : accountKind(account) === 'clabe' ? 'CLABE copiada' : 'Cuenta copiada';
    if (onCopied && !systemConfirmsCopy()) onCopied(notice);
    else AccessibilityInfo.announceForAccessibility(notice);
  };
  return (
    <Group padded style={style}>
      <View style={[s.row, stacked && s.rowStacked]}>
        <View
          style={s.body}
          accessible
          accessibilityLabel={`${heading}: ${account.split('').join(' ')}.${titular ? ` A nombre de ${titular}.` : ''}`}>
          <Text style={s.detail} allowFontScaling={true}>{noWidow(heading)}</Text>
          <Text style={s.number} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {formatAccount(account)}
          </Text>
          {!!titular && <Text style={s.detail} allowFontScaling={true}>{noWidow(titular)}</Text>}
        </View>
        <CompactButton
          tone="neutral"
          icon={copied ? 'checkmark' : 'copy-outline'}
          label={copied ? 'Copiado' : 'Copiar'}
          onPress={() => { void copy(); }}
          accessibilityLabel={copied ? 'Cuenta copiada' : 'Copiar la cuenta'}
          style={stacked && s.buttonStacked}
        />
      </View>
    </Group>
  );
}

// La cuenta se pide hasta que alguien la abre (el servidor la da de un negocio a la vez,
// 28 dic 2026). Los lugares de ejemplo la traen puesta.
export function TransferAccountPanel({ patioId, account, titular, style, onCopied }: {
  patioId: string;
  account?: string;
  titular?: string;
  style?: StyleProp<ViewStyle>;
  onCopied?: (notice: string) => void;
}) {
  const [loaded, setLoaded] = useState<{ account?: string; titular?: string } | null>(account ? { account, titular } : null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    fetchTransferAccount(patioId).then((value) => setLoaded(value ?? {})).catch(() => setFailed(true));
  }, [patioId]);
  useEffect(() => { if (!account) load(); }, [account, load]);
  if (failed) return <RetryLine text="No pudimos cargar la cuenta" onRetry={load} style={style} />;
  if (!loaded) return <Loading label="Cargando la cuenta" shape={<TransferShape />} style={style} />;
  // El negocio la quitó mientras tenías abierta su ficha.
  if (!loaded.account) return null;
  return <TransferAccountBox account={loaded.account} titular={loaded.titular} style={style} onCopied={onCopied} />;
}

const makeStyles = (t: Theme) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowStacked: { flexDirection: 'column', alignItems: 'flex-start', gap: 8 },
  body: { flex: 1, minWidth: 0, alignSelf: 'stretch' },
  detail: { ...Type.note, color: t.textSecondary },
  number: { ...Type.headline, color: t.text, fontVariant: ['tabular-nums'] },
  buttonStacked: { alignSelf: 'flex-start' },
});
