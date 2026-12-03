import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Group, GroupLabel } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { getProStatus, sendSpecialNotice } from '@/lib/business-pro';
import { getFonditaId } from '@/lib/menu-store';
import { PLANS } from '@/lib/plans';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';

const MAX = 140;

// Aviso especial (Pro): una promoción corta que llega a quien guardó el lugar
// y activó Promociones, y que la ficha muestra durante 24 horas.
export default function AvisoEspecialScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [left, setLeft] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    const id = getFonditaId();
    if (id) getProStatus(id).then((status) => setLeft(status?.proUntil ? status.noticesLeft : 0)).catch(() => setLeft(0));
  }, []));

  const clean = text.replace(/\s+/g, ' ').trim();
  const missing = !clean ? 'Escribe tu aviso' : left === 0 ? 'Sin avisos este mes' : '';
  const send = async () => {
    const id = getFonditaId();
    if (!id || missing || state !== 'idle') return;
    setState('sending');
    setError('');
    try {
      await sendSpecialNotice(id, clean);
      track('notice_sent', { negocio_id: id, kind: 'promo' });
      setLeft((value) => (value === null ? value : Math.max(0, value - 1)));
      setState('sent');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Inténtalo de nuevo.');
      setState('idle');
    }
  };
  const edit = (value: string) => { setText(value.slice(0, MAX)); setError(''); if (state === 'sent') setState('idle'); };
  const label = state === 'sending' ? 'Enviando…' : state === 'sent' ? 'Enviado' : missing || 'Enviar aviso';
  const ready = !missing && state !== 'sent';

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
        {!!error && <Text accessibilityLiveRegion="polite" style={[s.error, { color: theme.accent }]}>{noWidow(error)}</Text>}
        {left !== null && <Text style={[s.left, { color: theme.textSecondary }]}>{noWidow(`Te quedan ${left} de ${PLANS.pro.specialNotices} este mes`)}</Text>}
        <Button label={label} icon={state === 'sent' ? 'checkmark' : undefined} busy={state === 'sending'} disabled={!ready} onPress={() => { void send(); }} style={s.send} />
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
  error: { marginTop: 8, fontSize: 13, lineHeight: 18 },
  left: { marginTop: 16, fontSize: 13, lineHeight: 18 },
  send: { marginTop: 16 },
});
