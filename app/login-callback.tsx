import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';

import { BackLight } from '@/components/back-light';
import { Busy } from '@/components/busy';
import { Button } from '@/components/button';
import { signedInDestination } from '@/lib/auth-destination';
import { resolveLoginSession } from '@/lib/auth-callback';
import { getUserRole } from '@/lib/entry-flow';
import { onlyMethodOf, rememberSignIn } from '@/lib/last-sign-in';
import { useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { withSessionLock } from '@/lib/session-queue';

export default function LoginCallback() {
  const router = useRouter();
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const liveUrl = Linking.useURL();
  const [error, setError] = useState<string | null>(null);
  const [accessRoute, setAccessRoute] = useState<'/comunidad-acceso' | '/fondero-acceso'>('/fondero-acceso');
  // Fresh route credentials take precedence over the app's stale launch URL.
  const query = new URLSearchParams();
  for (const key of ['code', 'token_hash', 'token', 'type', 'error', 'error_code', 'error_description']) {
    const value = params[key];
    const first = Array.isArray(value) ? value[0] : value;
    if (first) query.set(key, first);
  }
  const credentialQuery = query.toString();
  const callbackUrl = credentialQuery
    ? `patio://login-callback?${credentialQuery}`
    : liveUrl?.startsWith('patio://login-callback') ? liveUrl : null;

  useEffect(() => {
    let cancelled = false;
    setError(null);
    const handle = async () => {
      const role = await getUserRole();
      if (!cancelled) setAccessRoute(role === 'foodie' ? '/comunidad-acceso' : '/fondero-acceso');
      const rawUrl = callbackUrl ?? await Linking.getInitialURL();
      if (!rawUrl) throw new Error('No pudimos recuperar el enlace. Solicita uno nuevo.');
      const session = await resolveLoginSession(rawUrl);
      if (cancelled) return;
      // El enlace no dice con qué se entró: si la cuenta tiene una sola forma de entrar, es esa.
      const method = onlyMethodOf(session.user);
      if (method) await rememberSignIn(method, session.user.email).catch(() => {});
      const destination = await signedInDestination(session, role);
      if (!cancelled) router.replace(destination as never);
    };
    void withSessionLock(async () => { if (!cancelled) await handle(); }).catch((reason) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'No pudimos iniciar sesión. Solicita otro enlace.');
    });
    return () => { cancelled = true; };
  }, [callbackUrl, router]);

  return <View style={[s.root, { backgroundColor: theme.bg }]}>
    <BackLight><View style={s.body}>
    {/* Sola, porque no hay qué dibujar: la del sistema (components/busy); lo que pasa lo dice el texto. */}
    {!error && <Busy color={theme.textSecondary} />}
    <Text style={[s.message, { color: theme.textSecondary }]} accessibilityLiveRegion="polite">
      {noWidow(error ?? 'Abriendo tu cuenta…')}
    </Text>
    {error && <Button label="Solicitar otro enlace" onPress={() => router.replace(accessRoute)} style={s.button} />}
    </View></BackLight>
  </View>;
}

const s = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  message: { marginTop: 24, fontSize: 15, textAlign: 'center', lineHeight: 20 },
  button: { marginTop: 24, paddingHorizontal: 24 },
});
