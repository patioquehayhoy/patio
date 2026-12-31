import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { goBack, useOpenTab } from '@/lib/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { Group } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { NoticePreview, NoticeSent, NoticeStrip } from '@/components/notice-compose';
import { setDemoOwnNotice } from '@/lib/business-pro';
import { getBusinessStats } from '@/lib/business-stats';
import { getFonditaId, getFonditaName } from '@/lib/menu-store';
import {
  dateFromTime, FRESH_MAX, lettersOver, OPERATION_OPTIONS, operationHourLabel, operationNoticeText, removeLettersLabel, sendOperationNotice, timeFromDate, type OperationKind,
} from '@/lib/operation-notice';
import { Layout, Radius, type Theme, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

// «Aviso» (v4 §4; still aprobado por Parco, 8 dic 2026): avisos de operación gratis. Arriba,
// fijo, cómo les llega y cómo se ve en la ficha; el negocio elige qué pasa hoy y la hora, o
// con «Escribir» escribe en la tira («Recién salió la sopa»). El botón, fijo sobre el teclado.
// Nada viene elegido: el naranja llega cuando el negocio elige (Parco, 12 dic 2026).
export default function AvisarScreen() {
  const openTab = useOpenTab();
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  // Desde el botón «Hoy no abro» del aviso de publicar llega ya elegido.
  const { tipo, auto } = useLocalSearchParams<{ tipo?: string; auto?: string }>();
  const [kind, setKind] = useState<OperationKind | null>(OPERATION_OPTIONS.find((item) => item.kind === tipo)?.kind ?? null);
  const [times, setTimes] = useState<Record<string, string>>({});
  const [androidPicker, setAndroidPicker] = useState(false);
  const [followers, setFollowers] = useState<number | null>(null);
  // A cuántos les llegó, según el servidor; null si no se sabe.
  const [delivered, setDelivered] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  // «Escribir»: el aviso lo escribe el negocio completo (Parco, 6 dic 2026).
  const [note, setNote] = useState('');

  useFocusEffect(useCallback(() => {
    const id = getFonditaId();
    if (id) getBusinessStats(id).then((stats) => setFollowers(stats?.saves ?? null)).catch(() => {});
  }, []));

  const option = OPERATION_OPTIONS.find((item) => item.kind === kind);
  const time = option?.needsTime ? times[option.kind] ?? option.defaultTime ?? '12:00' : null;
  const text = kind ? operationNoticeText(kind, time, note) ?? '' : '';
  // Un renglón de 40 (7 dic 2026): lo que pasa no se recorta; el botón dice cuánto quitar.
  const over = option?.needsText ? lettersOver(note, FRESH_MAX) : 0;
  const name = getFonditaName().trim() || 'Tu negocio';
  const missing = !option ? 'Elige un aviso' : option.needsText && !text ? 'Escribe tu aviso' : over ? removeLettersLabel(over) : '';
  // Al momento solo le llega a quienes tienen tus notificaciones en «Todas»;
  // «Hoy no abrimos» va también en el resumen de los demás (2026-11-21).
  const sendLabel = state === 'sending' ? 'Avisando…' : missing || (followers === 0 ? 'Publicar en tu ficha' : 'Avisar');

  const choose = (next: OperationKind) => {
    Haptics.selectionAsync().catch(() => {});
    setKind(next);
    setError('');
  };
  const changeTime = (date?: Date) => {
    setAndroidPicker(false);
    if (date && kind) setTimes((current) => ({ ...current, [kind]: timeFromDate(date) }));
  };
  const sending = useRef(false);
  const send = async () => {
    const id = getFonditaId();
    if (state !== 'idle' || sending.current || !kind || !text || over > 0) return;
    // Negocio de ejemplo (desarrollo, sin cuenta): se ve el resultado sin mandar nada.
    if (!id) {
      if (__DEV__) {
        setDemoOwnNotice({ body: text, createdAt: new Date(), kind: kind === 'fresh' ? 'fresh' : 'operation' });
        setState('sent');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      return;
    }
    sending.current = true;
    setState('sending');
    setError('');
    try {
      const sent = await sendOperationNotice(id, kind, time, option?.needsText ? text : null);
      setDelivered(sent.delivered);
      track('notice_sent', { negocio_id: id, kind });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setState('sent');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Inténtalo otra vez.');
      setState('idle');
    } finally {
      sending.current = false;
    }
  };
  // «Hoy no abro» desde el aviso de publicar: un toque y listo (Jev, 99 %).
  // Llega con «Hoy no abrimos» elegido y se manda al abrir; la pantalla
  // muestra la confirmación.
  const autoSent = useRef(false);
  useEffect(() => {
    if (auto !== '1' || kind !== 'closed' || autoSent.current) return;
    autoSent.current = true;
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, kind]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <NavBar title="Aviso" onBack={() => goBack('/hoy')} />
      <NoticeStrip placeName={name} text={text} write={option?.needsText && state !== 'sent' ? {
        max: FRESH_MAX,
        value: note,
        onChangeText: (value) => { setNote(value); setError(''); },
        placeholder: 'Recién salió la sopa de fideo',
        autoFocus: true,
        editable: state === 'idle',
      } : undefined}>
        <NoticePreview pinned placeName={name} notice={{ body: text, kind: kind === 'fresh' ? 'fresh' : kind ? 'operation' : 'promo', image: null }} />
      </NoticeStrip>
      <ScrollView style={s.options} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {state === 'sent' ? <NoticeSent title={delivered ? 'Listo, ya les avisamos' : 'Listo, ya está en tu ficha'} /> : <>
        <View style={s.chips} accessibilityRole="radiogroup">
          {OPERATION_OPTIONS.map((item) => (
            <Chip key={item.kind} label={item.label} selected={item.kind === kind} disabled={state !== 'idle'} onPress={() => choose(item.kind)} />
          ))}
        </View>

        {!!time && (
          <Group style={s.timeRow}>
            <Text style={s.timeLabel}>{kind === 'late' ? 'Abrimos a las' : 'Cerramos a las'}</Text>
            {Platform.OS === 'ios' ? (
              <DateTimePicker
                value={dateFromTime(time)}
                mode="time"
                display="compact"
                minuteInterval={15}
                locale="es-MX"
                themeVariant={theme.isDark ? 'dark' : 'light'}
                accentColor={theme.accent}
                disabled={state !== 'idle'}
                onChange={(_, date) => changeTime(date)}
                accessibilityLabel="Hora"
              />
            ) : (
              <TouchableOpacity activeOpacity={0.7} style={s.timeChip} hitSlop={4} onPress={() => setAndroidPicker(true)} disabled={state !== 'idle'} accessibilityRole="button" accessibilityLabel={`Hora, ${operationHourLabel(time)}`}>
                <Text style={s.timeChipText}>{operationHourLabel(time)}</Text>
              </TouchableOpacity>
            )}
            {androidPicker && (
              <DateTimePicker value={dateFromTime(time)} mode="time" minuteInterval={15} onChange={(_, date) => changeTime(date)} />
            )}
          </Group>
        )}
        </>}
      </ScrollView>

      <ActionBar>
        {!!error && <Text accessibilityLiveRegion="polite" style={s.error}>{noWidow(error)}</Text>}
        {state === 'sent'
          ? <Button label="Ver en tu ficha" onPress={() => openTab('/mi-patio')} />
          : <Button label={sendLabel} busy={state === 'sending'} disabled={!text || over > 0} onPress={() => { void send(); }} />}
      </ActionBar>
      </BackLight>
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    options: { flex: 1 },
    content: { paddingHorizontal: Layout.screen, paddingTop: 16, paddingBottom: Layout.section },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    timeRow: { marginTop: 16, minHeight: Layout.plainRow, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    timeLabel: { flexShrink: 1, fontSize: 16, lineHeight: 21, fontWeight: '400', color: t.text },
    timeChip: { minHeight: 36, paddingHorizontal: 12, borderRadius: Radius.compact, borderCurve: 'continuous', backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' },
    timeChipText: { fontSize: 16, lineHeight: 21, fontWeight: '600', color: t.text, fontVariant: ['tabular-nums'] },
    error: { marginBottom: 8, fontSize: 13, lineHeight: 18, color: t.accent },
  });
}
