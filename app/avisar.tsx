import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { Group, GroupLabel } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { setDemoOwnNotice } from '@/lib/business-pro';
import { getBusinessStats } from '@/lib/business-stats';
import { loadCarta, loadMenuHoy } from '@/lib/db';
import { getFonditaId, getFonditaName } from '@/lib/menu-store';
import {
  dateFromTime, OPERATION_OPTIONS, operationHourLabel, operationNoticeText, sendOperationNotice, timeFromDate, type OperationKind,
} from '@/lib/operation-notice';
import { Layout, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

// «Avisar a quienes te siguen» (v4 §4): avisos de operación gratis, uno al
// día. El negocio elige qué pasa hoy y la hora; ve cómo les llega y avisa.
export default function AvisarScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  // Desde el botón «Hoy no abro» del aviso de publicar llega ya elegido.
  const { tipo, auto } = useLocalSearchParams<{ tipo?: string; auto?: string }>();
  const [kind, setKind] = useState<OperationKind>(OPERATION_OPTIONS.some((item) => item.kind === tipo) ? tipo as OperationKind : 'late');
  const [times, setTimes] = useState<Record<string, string>>({});
  const [androidPicker, setAndroidPicker] = useState(false);
  const [followers, setFollowers] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    const id = getFonditaId();
    if (id) getBusinessStats(id).then((stats) => setFollowers(stats?.saves ?? 0)).catch(() => setFollowers(null));
  }, []));

  const option = OPERATION_OPTIONS.find((item) => item.kind === kind)!;
  const time = option.needsTime ? times[kind] ?? option.defaultTime ?? '12:00' : null;
  // «Recién salido»: el platillo sale de tu menú de hoy o de tu carta.
  const [dish, setDish] = useState<string | null>(null);
  const [dishOptions, setDishOptions] = useState<string[] | null>(null);
  useEffect(() => {
    if (!option.needsDish || dishOptions) return;
    const id = getFonditaId();
    if (!id) { setDishOptions([]); return; }
    Promise.all([loadMenuHoy(id), loadCarta(id)]).then(([menu, carta]) => {
      const names = [menu, carta].flatMap((data) => (data?.secciones ?? []).flatMap((section) => section.platillos.map((platillo) => platillo.nombre.trim()))).filter(Boolean);
      setDishOptions([...new Set(names)].slice(0, 30));
    }).catch(() => setDishOptions([]));
  }, [option.needsDish, dishOptions]);
  const text = operationNoticeText(kind, time, dish) ?? '';
  const name = getFonditaName().trim() || 'Tu negocio';
  // Al momento solo le llega a quienes tienen tus notificaciones en «Todas»;
  // «Hoy no abrimos» va también en el resumen de los demás (2026-11-21).
  const sendLabel = state === 'sending' ? 'Avisando…'
    : state === 'sent' ? 'Avisado'
      : followers ? 'Avisar' : 'Publicar en tu ficha';


  const choose = (next: OperationKind) => {
    Haptics.selectionAsync().catch(() => {});
    setKind(next);
    setError('');
  };
  const changeTime = (date?: Date) => {
    setAndroidPicker(false);
    if (date) setTimes((current) => ({ ...current, [kind]: timeFromDate(date) }));
  };
  const sending = useRef(false);
  const send = async () => {
    const id = getFonditaId();
    if (state !== 'idle' || sending.current) return;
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
      await sendOperationNotice(id, kind, time, option.needsDish ? dish : null);
      track('notice_sent', { negocio_id: id, kind });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setState('sent');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Inténtalo de nuevo.');
      setState('idle');
    } finally {
      sending.current = false;
    }
  };
  // «Hoy no abro» desde el aviso de publicar: un toque y listo (Jev, 99 %).
  // Llega con «Hoy no abrimos» elegido y se manda al abrir; la pantalla
  // muestra «Avisado».
  const autoSent = useRef(false);
  useEffect(() => {
    if (auto !== '1' || kind !== 'closed' || autoSent.current) return;
    autoSent.current = true;
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, kind]);

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar onBack={() => router.back()} />
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={s.title} accessibilityRole="header">{noWidow('Avisar a quienes te siguen')}</Text>

        <View style={s.chips} accessibilityRole="radiogroup">
          {OPERATION_OPTIONS.map((item) => (
            <Chip key={item.kind} label={item.label} selected={item.kind === kind} disabled={state !== 'idle'} onPress={() => choose(item.kind)} />
          ))}
        </View>

        {option.needsDish && (
          <View style={s.dishPick}>
            <Text style={s.timeLabel}>{noWidow('¿Qué acaba de salir?')}</Text>
            {dishOptions === null ? (
              <ActivityIndicator style={{ marginTop: 12 }} color={theme.textSecondary} accessibilityLabel="Cargando tus platillos" />
            ) : dishOptions.length ? (
              <View style={s.chips}>
                {dishOptions.map((name) => (
                  <Chip key={name} label={name} selected={dish === name} disabled={state !== 'idle'} onPress={() => { Haptics.selectionAsync().catch(() => {}); setDish(dish === name ? null : name); setError(''); }} />
                ))}
              </View>
            ) : (
              <Text style={s.help}>{noWidow('Publica tu menú o guarda tu carta para elegir el platillo.')}</Text>
            )}
          </View>
        )}

        {option.needsTime && !!time && (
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
              <TouchableOpacity activeOpacity={0.7} style={s.timeChip} onPress={() => setAndroidPicker(true)} disabled={state !== 'idle'} accessibilityRole="button" accessibilityLabel={`Hora, ${operationHourLabel(time)}`}>
                <Text style={s.timeChipText}>{operationHourLabel(time)}</Text>
              </TouchableOpacity>
            )}
            {androidPicker && (
              <DateTimePicker value={dateFromTime(time)} mode="time" minuteInterval={15} onChange={(_, date) => changeTime(date)} />
            )}
          </Group>
        )}

        <GroupLabel>Así les llega</GroupLabel>
        <Group padded style={s.preview} accessible accessibilityLabel={`Así les llega: ${name}. ${text}`}>
          <Image source={require('../assets/images/p-icon.png')} style={s.previewIcon} />
          <View style={s.previewBody}>
            <View style={s.previewHead}>
              <Text style={s.previewTitle}>{noWidow(name)}</Text>
              <Text style={s.previewTime}>ahora</Text>
            </View>
            <Text style={s.previewText}>{noWidow(text)}</Text>
          </View>
        </Group>

        <GroupLabel>Así se ve en tu ficha</GroupLabel>
        <Group padded outline={null} style={s.fichaPreview} accessible accessibilityLabel={`Así se ve en tu ficha: ${text}`}>
          <Ionicons name={kind === 'fresh' ? 'flame-outline' : 'time-outline'} size={20} color={theme.accent} />
          <Text style={s.previewText}>{noWidow(text)}</Text>
        </Group>

        {!!error && <Text accessibilityLiveRegion="polite" style={s.error}>{noWidow(error)}</Text>}
        <Button label={sendLabel} tone={state === 'sent' ? 'neutral' : 'accent'} icon={state === 'sent' ? 'checkmark' : undefined} busy={state === 'sending'} disabled={state === 'sent' || !text} onPress={() => { void send(); }} style={s.send} />
        {state === 'sent' ? (
          <Button label="Ver en tu ficha" tone="neutral" onPress={() => router.push('/mi-patio')} style={s.after} />
        ) : (
          <Text style={s.foot}>{noWidow('Gratis. Uno al día.')}</Text>
        )}
      </ScrollView>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
    title: { ...Type.title, color: t.text },
    help: { ...Type.body, marginTop: 8, color: t.textSecondary },
    chips: { marginTop: 24, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    dishPick: { marginTop: 24 },
    timeRow: { marginTop: 16, minHeight: Layout.plainRow, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    timeLabel: { flexShrink: 1, fontSize: 16, lineHeight: 21, fontWeight: '400', color: t.text },
    timeChip: { minHeight: 36, paddingHorizontal: 12, borderRadius: Radius.compact, borderCurve: 'continuous', backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' },
    timeChipText: { fontSize: 16, lineHeight: 21, fontWeight: '600', color: t.text, fontVariant: ['tabular-nums'] },
    preview: { flexDirection: 'row', alignItems: 'flex-start', gap: Layout.gap },
    previewIcon: { width: Layout.tile, height: Layout.tile, borderRadius: Radius.option, borderCurve: 'continuous' },
    previewBody: { flex: 1, minWidth: 0 },
    previewHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
    previewTitle: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    previewTime: { fontSize: 13, lineHeight: 18, color: t.textMute },
    previewText: { marginTop: 1, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    error: { marginTop: 12, fontSize: 13, lineHeight: 18, color: t.accent },
    send: { marginTop: 24 },
    after: { marginTop: 12 },
    // La misma tarjeta del aviso en la ficha (fondo acento suave, ícono y texto).
    fichaPreview: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: t.accentSoft },
    foot: { marginTop: 8, fontSize: 13, lineHeight: 18, color: t.textSecondary, textAlign: 'center' },
  });
}
