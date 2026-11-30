import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { ActionSheet, type ActionSheetOption } from '@/components/action-sheet';
import { Button } from '@/components/button';
import { Group, IconTile, Row } from '@/components/group';
import { LogoTooSmallError, LOGO_MIN_PX, pickBusinessLogo, prepareBusinessLogo, removeBusinessLogo, uploadBusinessLogo, type PreparedLogo } from '@/lib/business-logo';
import { writeErrorMessage } from '@/lib/content-safety';
import { PlacePhotoPermissionError, type PlacePhotoSource } from '@/lib/place-photo';
import { useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * El logo del negocio (opcional): se recorta cuadrado, se ve como quedará en
 * las listas y se guarda aparte de «Guardar cambios». Un letrero pintado
 * también sirve: se le toma una foto.
 */
export function BusinessLogoPicker({ negocioId, logoUrl, name, onChange }: {
  negocioId: string | null;
  logoUrl: string | null;
  /** Nombre del negocio, para la vista previa. */
  name: string;
  onChange: (url: string | null) => void;
}) {
  const { theme } = useTheme();
  const row = useRef<View>(null);
  const [menu, setMenu] = useState(false);
  const [draft, setDraft] = useState<PreparedLogo | null>(null);
  const [busy, setBusy] = useState(false);

  const choose = async (source: PlacePhotoSource) => {
    setMenu(false);
    if (!negocioId) {
      Alert.alert(noWidow('Primero entra a tu negocio'), noWidow('Inicia sesión para poner el logo de tu lugar.'));
      return;
    }
    try {
      const asset = await pickBusinessLogo(source);
      if (!asset) return;
      setBusy(true);
      setDraft(await prepareBusinessLogo(asset));
    } catch (error) {
      if (error instanceof LogoTooSmallError) {
        Alert.alert(noWidow('Esa imagen es muy chica'), noWidow(`Usa una de al menos ${LOGO_MIN_PX} píxeles por lado para que se vea nítida.`));
      } else if (error instanceof PlacePhotoPermissionError) {
        Alert.alert(
          noWidow(source === 'camera' ? 'Patio no tiene acceso a la cámara' : 'Patio no tiene acceso a tus fotos'),
          noWidow('Puedes darle permiso en Ajustes.'),
          [{ text: 'Ahora no', style: 'cancel' }, { text: 'Abrir Ajustes', onPress: () => { Linking.openSettings().catch(() => {}); } }],
        );
      } else {
        Alert.alert(noWidow('No pudimos abrir la imagen'), noWidow('Inténtalo otra vez con otra.'));
      }
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!negocioId || !draft || busy) return;
    setBusy(true);
    try {
      onChange(await uploadBusinessLogo(negocioId, draft));
      setDraft(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (error) {
      Alert.alert(noWidow('No pudimos guardar el logo'), noWidow(writeErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez.')));
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    setMenu(false);
    if (!negocioId) return;
    Alert.alert(noWidow('¿Quitar el logo?'), noWidow('En las listas se verá tu foto o el dibujo de tu tipo de lugar.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar', style: 'destructive', onPress: () => {
          setBusy(true);
          removeBusinessLogo(negocioId).then(() => onChange(null))
            .catch(() => Alert.alert(noWidow('No pudimos quitar el logo'), noWidow('Revisa tu conexión e inténtalo otra vez.')))
            .finally(() => setBusy(false));
        },
      },
    ]);
  };

  const options: ActionSheetOption[] = [
    { label: 'Tomar foto', icon: 'camera-outline', afterDismiss: true, onPress: () => { void choose('camera'); } },
    { label: 'Elegir de Fotos', icon: 'images-outline', afterDismiss: true, onPress: () => { void choose('library'); } },
    ...(logoUrl ? [{ label: 'Quitar logo', icon: 'trash-outline' as const, destructive: true, afterDismiss: true, onPress: remove }] : []),
  ];

  const image = (uri: string, size: number) => (
    <View style={[s.tile, { width: size, height: size, borderRadius: size / 4, borderColor: theme.border, backgroundColor: '#FFFFFF' }]}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" accessible={false} />
    </View>
  );

  if (draft) {
    return (
      <Group padded style={s.card}>
        <Text style={[s.hint, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow('Así se ve en las listas')}</Text>
        <View style={s.preview}>
          {image(draft.uri, 44)}
          <Text style={[s.name, { color: theme.text }]} allowFontScaling={true}>{noWidow(name.trim() || 'Tu negocio')}</Text>
        </View>
        <View style={s.buttons}>
          <Button label="Cancelar" tone="neutral" disabled={busy} onPress={() => setDraft(null)} style={s.button} />
          <Button label="Guardar logo" tone="ink" busy={busy} onPress={() => { void save(); }} style={s.button} />
        </View>
      </Group>
    );
  }

  return (
    <>
      <Group>
        <Row
          rowRef={row}
          lead={logoUrl ? image(logoUrl, 44) : <IconTile icon="add" />}
          title={logoUrl ? 'Cambiar logo' : 'Añadir logo'}
          right={busy ? <ActivityIndicator color={theme.textSecondary} /> : undefined}
          disabled={busy}
          onPress={() => setMenu(true)}
          accessibilityLabel={logoUrl ? 'Cambiar o quitar el logo' : 'Añadir logo'}
          accessibilityState={{ busy }}
        />
      </Group>
      <ActionSheet visible={menu} anchorRef={row} title="Logo" options={options} onDismiss={() => setMenu(false)} />
    </>
  );
}

const s = StyleSheet.create({
  card: { gap: 12 },
  hint: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { flexShrink: 0, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  name: { flex: 1, minWidth: 0, fontSize: 16, lineHeight: 21, fontWeight: '700' },
  buttons: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, paddingHorizontal: 12 },
});
