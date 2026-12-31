import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Group } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { getUserRole } from '@/lib/entry-flow';
import { CLAIM_MESSAGES, claimInviteCode, normalizeInviteCode, rememberInviteCode } from '@/lib/invites';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// «Tengo un código» (16 dic 2026, lib/invites.ts): en la bienvenida, en Ajustes, o con el enlace
// patio://invita/CÓDIGO (app/invita/[code].tsx), que llega con el código escrito. Una sola
// pantalla para los tres caminos, como el código de un correo: se escribe, se usa y listo.
// Sin cuenta, se guarda y se regresa a donde estabas: se usa solo en cuanto entres
// (lib/background-sync.ts). Nadie tiene que entrar en ese momento.
function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function CodigoScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ code?: string; para?: string }>();
  const [value, setValue] = useState(() => normalizeInviteCode(params.code) ?? '');
  const [business, setBusiness] = useState(params.para === 'negocio');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const code = normalizeInviteCode(value);

  useEffect(() => {
    let active = true;
    getUserRole().then((role) => { if (active && role === 'fondero') setBusiness(true); }).catch(() => {});
    return () => { active = false; };
  }, []);

  // Se pega un enlace o se escribe con espacios: queda el código solo, en mayúsculas.
  const change = (text: string) => {
    setError('');
    setValue(normalizeInviteCode(text) ?? text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
  };

  const submit = async () => {
    if (!code || busy) return;
    setBusy(true);
    try {
      const result = await claimInviteCode(code);
      if (result === 'ok') {
        if (business) {
          Alert.alert(noWidow('Listo'), noWidow('Cuando publiques tu menú tres días distintos, ganas un mes de Patio Pro.'), [{ text: 'Entendido', onPress: close }]);
        } else {
          // Quien te invitó sale primero en tus sugerencias, con su botón de seguir.
          router.replace('/personas');
        }
        return;
      }
      if (result === 'sign_in') {
        await rememberInviteCode(code);
        Alert.alert(noWidow('Guardamos tu código'), noWidow('Se usa solo en cuanto entres a tu cuenta.'), [{ text: 'Entendido', onPress: close }]);
        return;
      }
      setError(CLAIM_MESSAGES[result]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={[s.root, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.title} accessibilityRole="header">{noWidow('Código de invitación')}</Text>
        <Text style={s.help}>{noWidow(business ? 'Si otro negocio te invitó, escribe aquí su código.' : 'Si alguien te invitó a Patio, escribe aquí su código.')}</Text>
        <Group padded>
          <Field
            first
            label="Código"
            value={value}
            onChangeText={change}
            placeholder="ABC234"
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            autoFocus={!value}
            returnKeyType="go"
            onSubmitEditing={() => { void submit(); }}
          />
        </Group>
        {error ? <Text style={s.error} accessibilityRole="alert">{noWidow(error)}</Text> : null}
      </FadeScrollView>
      <ActionBar>
        <Button label="Usar código" busy={busy} disabled={!code} onPress={() => { void submit(); }} />
      </ActionBar>
      <NavBar floating onBack={close} />
      </BackLight>
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    content: { paddingHorizontal: Layout.screen, paddingTop: 4, paddingBottom: Layout.section },
    title: { ...Type.title, color: t.text },
    help: { ...Type.body, marginTop: 8, marginBottom: 16, color: t.textSecondary },
    error: { ...Type.note, marginTop: 8, paddingHorizontal: Layout.inset, color: t.danger },
  });
}
