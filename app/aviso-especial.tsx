import * as Haptics from 'expo-haptics';
import { Stack, useFocusEffect } from 'expo-router';
import { goBack, useOpenTab } from '@/lib/navigation';
import { useCallback, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { Group, IconTile, Row, Tile } from '@/components/group';
import { RetryLine } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { NoticeField, NoticePreview, NoticeSent, NoticeStrip } from '@/components/notice-compose';
import { getProStatus, setDemoOwnNotice } from '@/lib/business-pro';
import { getFonditaId, getFonditaName } from '@/lib/menu-store';
import { uploadNoticeImage } from '@/lib/notice-image';
import { cleanNoticeText, lettersOver, NOTICE_LINE_MAX, PROMO_DETAILS_MAX, removeLettersLabel, sendPromoNotice } from '@/lib/operation-notice';
import { pickPlacePhoto, PlacePhotoPermissionError } from '@/lib/place-photo';
import { PLANS } from '@/lib/plans';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

type Picked = { uri: string; width?: number; height?: number };

// «Promoción» (Pro; still aprobado por Parco, 8 dic 2026): llega a quien sigue el lugar y
// activó Promociones, y la ficha la muestra durante 24 horas. En dos partes (7 dic 2026;
// docs/AVISOS_LARGO_2026-12-06.md): el renglón de 40 se escribe en la tira, arriba, y es lo
// único que va en la notificación y en el resumen; los detalles, opcionales y de hasta 140,
// se ven con la imagen en la ficha. La imagen, si la marca la tiene, es cuadrada, como un
// post de Instagram (2 dic 2026).
export default function PromotionScreen() {
  const openTab = useOpenTab();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [details, setDetails] = useState('');
  const [image, setImage] = useState<Picked | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  // Sin respuesta, lo que queda no se sabe (no es cero): el servidor cuida el cupo al enviar.
  const [statusFailed, setStatusFailed] = useState(false);
  const loadStatus = useCallback(() => {
    const id = getFonditaId();
    if (!id) {
      if (__DEV__) setLeft(PLANS.pro.specialNotices);
      return;
    }
    getProStatus(id).then((status) => {
      setStatusFailed(!status);
      if (status) setLeft(status.proUntil ? status.noticesLeft : 0);
    }).catch(() => setStatusFailed(true));
  }, []);
  useFocusEffect(loadStatus);

  const line = cleanNoticeText(text);
  const more = cleanNoticeText(details) || null;
  // Nada se recorta: lo que sobra de las dos partes es lo que el botón pide quitar.
  const over = lettersOver(text, NOTICE_LINE_MAX) + lettersOver(details, PROMO_DETAILS_MAX);
  const name = getFonditaName().trim() || 'Tu negocio';
  const missing = !line ? 'Escribe tu aviso' : left === 0 ? 'Sin promociones este mes' : over ? removeLettersLabel(over) : '';
  // Los detalles nunca quedan bajo el teclado: la lista corre hasta ellos.
  const scroll = useRef<ScrollView>(null);
  const typingDetails = useRef(false);
  const showDetails = () => { if (typingDetails.current) scroll.current?.scrollTo({ y: 0, animated: true }); };
  const sending = useRef(false);
  const send = async () => {
    const id = getFonditaId();
    if (missing || state !== 'idle' || sending.current) return;
    // Negocio de ejemplo (desarrollo, sin cuenta): se ve el resultado, también en Mi Patio.
    if (!id) {
      if (!__DEV__) return;
      setDemoOwnNotice({ body: line, details: more, createdAt: new Date(), kind: 'promo', image: image?.uri ?? null });
      setState('sent');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }
    sending.current = true;
    setState('sending');
    setError('');
    try {
      await sendPromoNotice(id, line, more, image?.uri ?? null, async () => (image ? uploadNoticeImage(image) : null));
      track('notice_sent', { negocio_id: id, kind: 'promo', image: !!image });
      setLeft((value) => (value === null ? value : Math.max(0, value - 1)));
      setState('sent');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Inténtalo otra vez.');
      setState('idle');
    } finally {
      sending.current = false;
    }
  };
  const edit = (set: (value: string) => void) => (value: string) => { set(value); setError(''); };
  const pickImage = async () => {
    try {
      // En iOS el recorte es cuadrado; en Android se pide 1:1.
      const asset = await pickPlacePhoto('library', { allowsEditing: true, aspect: [1, 1] });
      if (!asset) return;
      setImage({ uri: asset.uri, width: asset.width, height: asset.height });
      setError('');
    } catch (pickError) {
      Alert.alert(noWidow('No pudimos abrir tus fotos'), noWidow(pickError instanceof PlacePhotoPermissionError
        ? 'Permite a Patio ver tus fotos en Ajustes e inténtalo otra vez.'
        : 'Inténtalo otra vez.'));
    }
  };
  const label = state === 'sending' ? 'Enviando…' : missing || 'Enviar promoción';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <NavBar title="Promoción" onBack={() => goBack('/hoy')} />
      <NoticeStrip placeName={name} text={line} write={state === 'sent' ? undefined : {
        max: NOTICE_LINE_MAX,
        value: text,
        onChangeText: edit(setText),
        placeholder: 'Hoy el café va gratis con la comida',
        autoFocus: true,
        editable: state !== 'sending',
      }} />
      <ScrollView ref={scroll} style={s.options} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content, state === 'sent' && s.contentSent]} onLayout={showDetails}>
        {state === 'sent' ? <NoticeSent title="Listo, ya salió tu promoción" sub="Se ve en tu ficha durante 24 horas" /> : <>
        <NoticeField
          first
          label="Detalles · opcional"
          accessibilityLabel="Detalles, opcional"
          max={PROMO_DETAILS_MAX}
          value={details}
          onChangeText={edit(setDetails)}
          editable={state !== 'sending'}
          placeholder={noWidow('De 2 a 4 de la tarde, con cualquier comida corrida. Uno por persona.')}
          onFocus={() => { typingDetails.current = true; showDetails(); }}
          onBlur={() => { typingDetails.current = false; }}
        />

        <Group style={s.image}>
          <Row
            lead={image
              ? <Tile><Image source={{ uri: image.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors /></Tile>
              : <IconTile icon="image-outline" />}
            title={image ? 'Cambiar imagen' : 'Agregar imagen'}
            chevron
            disabled={state === 'sending'}
            accessibilityHint="Cuadrada, como un post"
            onPress={() => { void pickImage(); }}
          />
          {!!image && (
            <Row lead={<IconTile icon="trash-outline" color={theme.danger} />} title="Quitar foto" color={theme.danger} disabled={state === 'sending'}
              onPress={() => { setImage(null); }} />
          )}
        </Group>
        </>}
        <NoticePreview placeName={name} notice={{ body: line, details: more, kind: 'promo', image: image?.uri ?? null }} />
      </ScrollView>

      <ActionBar>
        {statusFailed && state !== 'sent' && <RetryLine text="No pudimos ver tus promociones" onRetry={loadStatus} />}
        {!!error && <Text accessibilityLiveRegion="polite" style={[s.note, { color: theme.accent }]}>{noWidow(error)}</Text>}
        {state === 'sent'
          ? <Button label="Ver en tu ficha" onPress={() => openTab('/mi-patio')} />
          : <Button label={label} busy={state === 'sending'} disabled={!!missing} onPress={() => { void send(); }} />}
      </ActionBar>
      </BackLight>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  options: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.section },
  // Sin etiqueta arriba: a 16 de la barra, como en «Aviso».
  contentSent: { paddingTop: 16 },
  image: { marginTop: 16 },
  note: { marginBottom: 8, fontSize: 13, lineHeight: 18 },
});
