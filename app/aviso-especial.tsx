import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { NoticeBar, NoticeField } from '@/components/notice-compose';
import { getProStatus, sendSpecialNotice, setDemoOwnNotice } from '@/lib/business-pro';
import { getFonditaId, getFonditaName } from '@/lib/menu-store';
import { uploadNoticeImage } from '@/lib/notice-image';
import { cleanNoticeText, lettersOver, NOTICE_LINE_MAX, PROMO_DETAILS_MAX, removeLettersLabel } from '@/lib/operation-notice';
import { pickPlacePhoto, PlacePhotoPermissionError } from '@/lib/place-photo';
import { PLANS } from '@/lib/plans';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

type Picked = { uri: string; width?: number; height?: number };
type Part = 'line' | 'details';

// Aviso especial (Pro): una promoción corta que llega a quien sigue el lugar y
// activó Promociones, y que la ficha muestra durante 24 horas. Con imagen propia si
// la marca la tiene (Parco, 2 dic 2026): cuadrada, 1080 × 1080, como un post de
// Instagram; sin imagen, la tarjeta de siempre. Como «Avisar» (6 dic 2026): lo que se
// edita corre arriba y el aviso se queda fijo abajo, junto a «Enviar aviso».
// En dos partes (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md): «Tu aviso», un
// renglón de 40, es lo único que va en la notificación y en el resumen; los detalles,
// opcionales y de hasta 140, se ven con la imagen en la ficha.
export default function AvisoEspecialScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [details, setDetails] = useState('');
  const [image, setImage] = useState<Picked | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    const id = getFonditaId();
    if (id) getProStatus(id).then((status) => setLeft(status?.proUntil ? status.noticesLeft : 0)).catch(() => setLeft(0));
    else if (__DEV__) setLeft(PLANS.pro.specialNotices);
  }, []));

  const line = cleanNoticeText(text);
  const more = cleanNoticeText(details) || null;
  // Nada se recorta: lo que sobra de las dos partes es lo que el botón pide quitar.
  const over = lettersOver(text, NOTICE_LINE_MAX) + lettersOver(details, PROMO_DETAILS_MAX);
  const name = getFonditaName().trim() || 'Tu negocio';
  const missing = !line ? 'Escribe tu aviso' : left === 0 ? 'Sin avisos este mes' : over ? removeLettersLabel(over) : '';
  // El campo que se escribe nunca queda bajo el teclado ni bajo la barra: la lista corre hasta él.
  const scroll = useRef<ScrollView>(null);
  const fieldY = useRef<Record<Part, number>>({ line: 0, details: 0 });
  const typing = useRef<Part | null>(null);
  const showField = () => {
    const part = typing.current;
    if (part) scroll.current?.scrollTo({ y: Math.max(0, fieldY.current[part] - Layout.screen), animated: true });
  };
  const send = async () => {
    const id = getFonditaId();
    if (missing || state !== 'idle') return;
    // Negocio de ejemplo (desarrollo, sin cuenta): se ve el resultado, también en Mi Patio.
    if (!id) {
      if (!__DEV__) return;
      setDemoOwnNotice({ body: line, details: more, createdAt: new Date(), kind: 'promo', image: image?.uri ?? null });
      setState('sent');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }
    setState('sending');
    setError('');
    try {
      const imagePath = image ? await uploadNoticeImage(image) : null;
      await sendSpecialNotice(id, line, imagePath, more);
      track('notice_sent', { negocio_id: id, kind: 'promo', image: !!imagePath });
      setLeft((value) => (value === null ? value : Math.max(0, value - 1)));
      setState('sent');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Inténtalo de nuevo.');
      setState('idle');
    }
  };
  const edit = (set: (value: string) => void) => (value: string) => { set(value); setError(''); if (state === 'sent') setState('idle'); };
  const field = (part: Part) => ({
    onFocus: () => { typing.current = part; showField(); },
    onBlur: () => { if (typing.current === part) typing.current = null; },
    onLayout: (event: { nativeEvent: { layout: { y: number } } }) => { fieldY.current[part] = event.nativeEvent.layout.y; },
  });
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

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Aviso especial" onBack={() => router.back()} />
      <ScrollView ref={scroll} style={s.options} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content} onLayout={showField}>
        <Text style={[s.help, { color: theme.textSecondary }]}>
          {noWidow('Llega a tus seguidores que activaron Promociones y se ve en tu ficha durante 24 horas.')}
        </Text>
        <NoticeField
          max={NOTICE_LINE_MAX}
          value={text}
          onChangeText={edit(setText)}
          autoFocus
          editable={state !== 'sending'}
          placeholder={noWidow('Hoy el café va gratis con la comida')}
          {...field('line')}
        />
        <NoticeField
          label="Detalles · opcional"
          accessibilityLabel="Detalles, opcional"
          max={PROMO_DETAILS_MAX}
          value={details}
          onChangeText={edit(setDetails)}
          editable={state !== 'sending'}
          placeholder={noWidow('De 2 a 4 de la tarde, con cualquier comida corrida. Uno por persona.')}
          {...field('details')}
        />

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
      </ScrollView>

      <NoticeBar placeName={name} notice={{ body: line || 'Tu aviso', details: more, kind: 'promo', image: image?.uri ?? null }} muted={!line}>
        {!!error && <Text accessibilityLiveRegion="polite" style={[s.note, { color: theme.accent }]}>{noWidow(error)}</Text>}
        {left !== null && <Text style={[s.note, { color: theme.textSecondary }]}>{noWidow(`Te quedan ${left} de ${PLANS.pro.specialNotices} este mes`)}</Text>}
        <Button label={label} tone={state === 'sent' ? 'neutral' : 'accent'} icon={state === 'sent' ? 'checkmark' : undefined} busy={state === 'sending'} disabled={!ready} onPress={() => { void send(); }} />
        {state === 'sent' && <Button label="Ver en tu ficha" tone="neutral" onPress={() => router.push('/mi-patio')} style={s.after} />}
      </NoticeBar>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  options: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.section },
  help: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  note: { marginBottom: 8, fontSize: 13, lineHeight: 18 },
  after: { marginTop: 12 },
});
