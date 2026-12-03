import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { getProStatus, sendSpecialNotice, setDemoOwnNotice } from '@/lib/business-pro';
import { getFonditaId } from '@/lib/menu-store';
import { uploadNoticeImage } from '@/lib/notice-image';
import { pickPlacePhoto, PlacePhotoPermissionError } from '@/lib/place-photo';
import { PLANS } from '@/lib/plans';
import { Layout, Radius, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

const MAX = 140;
type Picked = { uri: string; width?: number; height?: number };

// Aviso especial (Pro): una promoción corta que llega a quien sigue el lugar y
// activó Promociones, y que la ficha muestra durante 24 horas. Con imagen propia si
// la marca la tiene (Parco, 2 dic 2026): cuadrada, 1080 × 1080, como un post de
// Instagram; sin imagen, la tarjeta de siempre.
export default function AvisoEspecialScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [image, setImage] = useState<Picked | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    const id = getFonditaId();
    if (id) getProStatus(id).then((status) => setLeft(status?.proUntil ? status.noticesLeft : 0)).catch(() => setLeft(0));
    else if (__DEV__) setLeft(PLANS.pro.specialNotices);
  }, []));

  const clean = text.replace(/\s+/g, ' ').trim();
  const missing = !clean ? 'Escribe tu aviso' : left === 0 ? 'Sin avisos este mes' : '';
  const send = async () => {
    const id = getFonditaId();
    if (missing || state !== 'idle') return;
    // Negocio de ejemplo (desarrollo, sin cuenta): se ve el resultado, también en Mi Patio.
    if (!id) {
      if (!__DEV__) return;
      setDemoOwnNotice({ body: clean, createdAt: new Date(), kind: 'promo', image: image?.uri ?? null });
      setState('sent');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }
    setState('sending');
    setError('');
    try {
      const imagePath = image ? await uploadNoticeImage(image) : null;
      await sendSpecialNotice(id, clean, imagePath);
      track('notice_sent', { negocio_id: id, kind: 'promo', image: !!imagePath });
      setLeft((value) => (value === null ? value : Math.max(0, value - 1)));
      setState('sent');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Inténtalo de nuevo.');
      setState('idle');
    }
  };
  const edit = (value: string) => { setText(value.slice(0, MAX)); setError(''); if (state === 'sent') setState('idle'); };
  const pickImage = async () => {
    try {
      // En iOS el recorte es cuadrado; en Android se pide 1:1.
      const asset = await pickPlacePhoto('library', { allowsEditing: true, aspect: [1, 1] });
      if (!asset) return;
      setImage({ uri: asset.uri, width: asset.width, height: asset.height });
      setError('');
      if (state === 'sent') setState('idle');
    } catch (pickError) {
      Alert.alert(noWidow('No pudimos abrir tus fotos'), noWidow(pickError instanceof PlacePhotoPermissionError
        ? 'Permite a Patio ver tus fotos en Ajustes e inténtalo de nuevo.'
        : 'Inténtalo de nuevo.'));
    }
  };
  const label = state === 'sending' ? 'Enviando…' : state === 'sent' ? 'Enviado' : missing || 'Enviar aviso';
  const ready = !missing && state !== 'sent';
  const preview = clean || 'Tu aviso';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Aviso especial" onBack={() => router.back()} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}>
        <Text style={[s.help, { color: theme.textSecondary }]}>
          {noWidow('Llega a tus seguidores que activaron Promociones y se ve en tu ficha durante 24 horas.')}
        </Text>
        <GroupLabel>Tu aviso</GroupLabel>
        <Group padded style={s.field}>
          <TextInput
            accessibilityLabel="Tu aviso"
            value={text}
            onChangeText={edit}
            multiline
            autoFocus
            placeholder="Hoy el café va gratis con la comida corrida"
            placeholderTextColor={theme.textMute}
            style={[s.input, { color: theme.text }]}
          />
          <Text style={[s.counter, { color: theme.textMute }]}>{text.length}/{MAX}</Text>
        </Group>

        <GroupLabel>Imagen · opcional</GroupLabel>
        <Group>
          <Row
            lead={<IconTile icon="image-outline" />}
            title={image ? 'Cambiar imagen' : 'Agregar imagen'}
            sub="Cuadrada, de 1080 × 1080 px, como un post de Instagram"
            chevron
            disabled={state === 'sending'}
            onPress={() => { void pickImage(); }}
          />
          {!!image && (
            <Row lead={<IconTile icon="trash-outline" color={theme.danger} />} title="Quitar imagen" color={theme.danger} disabled={state === 'sending'}
              onPress={() => { setImage(null); if (state === 'sent') setState('idle'); }} />
          )}
        </Group>

        <GroupLabel>Así se ve en tu ficha</GroupLabel>
        <Group padded={!image} outline={null} style={[s.notice, { backgroundColor: theme.accentSoft }, !!image && s.noticeWithImage]} accessible accessibilityLabel={`Así se ve en tu ficha: ${preview}`}>
          {!!image && <Image source={{ uri: image.uri }} style={s.noticeImage} contentFit="cover" accessibilityIgnoresInvertColors />}
          <View style={image ? s.noticeRow : s.noticeRowPlain}>
            <Ionicons name="megaphone-outline" size={20} color={theme.accent} />
            <Text style={[s.noticeText, { color: clean ? theme.text : theme.textMute }]}>{noWidow(preview)}</Text>
          </View>
        </Group>

        {!!error && <Text accessibilityLiveRegion="polite" style={[s.error, { color: theme.accent }]}>{noWidow(error)}</Text>}
        {left !== null && <Text style={[s.left, { color: theme.textSecondary }]}>{noWidow(`Te quedan ${left} de ${PLANS.pro.specialNotices} este mes`)}</Text>}
        <Button label={label} tone={state === 'sent' ? 'neutral' : 'accent'} icon={state === 'sent' ? 'checkmark' : undefined} busy={state === 'sending'} disabled={!ready} onPress={() => { void send(); }} style={s.send} />
        {state === 'sent' && <Button label="Ver en tu ficha" tone="neutral" onPress={() => router.push('/mi-patio')} style={s.after} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8 },
  help: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  field: { minHeight: 140 },
  input: { minHeight: 90, fontSize: 15, lineHeight: 20, textAlignVertical: 'top' },
  counter: { alignSelf: 'flex-end', fontSize: 11, lineHeight: 14 },
  // La misma tarjeta del aviso en la ficha (esquina de la hoja menos su margen).
  notice: { borderRadius: Radius.sheet - Layout.screen, borderCurve: 'continuous' },
  noticeWithImage: { overflow: 'hidden' },
  noticeImage: { width: '100%', aspectRatio: 1 },
  noticeRowPlain: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  noticeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: Layout.inset },
  noticeText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  error: { marginTop: 8, fontSize: 13, lineHeight: 18 },
  left: { marginTop: 16, fontSize: 13, lineHeight: 18 },
  send: { marginTop: 16 },
  after: { marginTop: 12 },
});
