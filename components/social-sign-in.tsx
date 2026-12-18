import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { signedInDestination } from '@/lib/auth-destination';
import { saveUserRole } from '@/lib/entry-flow';
import { useFlag } from '@/lib/flags';
import { type LastSignIn, lastSignInLine, loadLastSignIn, otherAccountQuestion } from '@/lib/last-sign-in';
import { withSessionLock } from '@/lib/session-queue';
import { appleModule, appleSignInAvailable, SignInCancelled, signInWithApple, signInWithGoogle } from '@/lib/social-sign-in';
import { IconSize, Layout, Radius, Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const GOOGLE_G = require('../assets/images/google-g.png');

export type SocialMethods = { apple: boolean; google: boolean };

/**
 * Qué se puede usar en este teléfono: Apple (iOS 13+, con su interruptor) y Google (con el suyo).
 * En iPhone, Google solo junto a Apple: la App Store pide una opción como la de Apple (guía 4.8)
 * cuando hay entrada con otra cuenta.
 */
export function useSocialMethods(): SocialMethods {
  const appleOn = useFlag('entrar_apple');
  const googleOn = useFlag('entrar_google');
  const [apple, setApple] = useState(false);
  useEffect(() => {
    if (!appleOn) { setApple(false); return; }
    let active = true;
    appleSignInAvailable().then((ok) => { if (active) setApple(ok); }).catch(() => {});
    return () => { active = false; };
  }, [appleOn]);
  return { apple, google: googleOn && (Platform.OS !== 'ios' || apple) };
}

/** ¿Hay botones de Apple o Google arriba del correo? */
export function hasSocialMethods(methods: SocialMethods): boolean {
  return methods.apple || methods.google;
}

/** Con qué entró este teléfono la última vez (lib/last-sign-in.ts); null mientras se lee o si no hay. */
export function useLastSignIn(): LastSignIn | null {
  const [last, setLast] = useState<LastSignIn | null>(null);
  useEffect(() => {
    let active = true;
    loadLastSignIn().then((value) => { if (active) setLast(value); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return last;
}

/**
 * Antes de mandar el código a otro correo que el de la última vez, se pregunta (Jev, 88 %):
 * «¿Entrar con otra cuenta?». true si sigue; false si cancela.
 */
export function confirmOtherAccount(last: LastSignIn | null, email: string): Promise<boolean> {
  const question = otherAccountQuestion(last, email);
  if (!question) return Promise.resolve(true);
  return new Promise((resolve) => {
    Alert.alert(noWidow(question.title), noWidow(question.message), [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Otra cuenta', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

/**
 * Los botones de Apple y Google de los dos accesos (16 dic 2026), arriba del correo: Apple
 * primero, con su botón oficial blanco (sobre la foto oscura), de 50 y esquina 12.5 como
 * `Button`; Google, el mismo `Button` en blanco con su «G» de colores. Encima, con qué entró
 * este teléfono la última vez. Al entrar, el mismo destino que el código del correo
 * (`signedInDestination`).
 */
export function SocialSignIn({ role, methods, last = null }: { role: 'foodie' | 'fondero'; methods: SocialMethods; last?: LastSignIn | null }) {
  const [busy, setBusy] = useState<'apple' | 'google' | null>(null);
  const Apple = methods.apple ? appleModule() : null;
  if (!Apple && !methods.google) return null;
  const hint = lastSignInLine(last, { apple: !!Apple, google: methods.google });

  const run = async (method: 'apple' | 'google') => {
    if (busy) return;
    setBusy(method);
    try {
      await withSessionLock(async () => {
        await saveUserRole(role);
        const session = method === 'apple' ? await signInWithApple() : await signInWithGoogle();
        const destination = await signedInDestination(session, role);
        router.replace(destination as never);
      });
    } catch (error) {
      if (error instanceof SignInCancelled) return;
      Alert.alert(noWidow('No pudimos entrar'), noWidow(error instanceof Error ? error.message : 'Inténtalo otra vez.'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={s.block}>
      {hint ? <Text style={s.hint} allowFontScaling={true}>{noWidow(hint)}</Text> : null}
      <View style={s.wrap}>
        {Apple && (
          <Apple.AppleAuthenticationButton
            buttonType={Apple.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={Apple.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={Radius.control}
            style={s.apple}
            onPress={() => { void run('apple'); }}
          />
        )}
        {methods.google && (
          <Button label="Continuar con Google" disabled={!!busy} dark onPress={() => { void run('google'); }} style={s.google}>
            {busy === 'google' ? <ActivityIndicator size="small" color="#1F1F1F" accessibilityLabel="Entrando" /> : (
              <>
                <Image source={GOOGLE_G} style={s.g} accessibilityIgnoresInvertColors />
                <Text style={s.googleText} allowFontScaling={true}>Continuar con Google</Text>
              </>
            )}
          </Button>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  block: { alignSelf: 'stretch' },
  // Siempre sobre la foto oscura de los accesos: el gris claro de su texto secundario.
  hint: { ...Type.note, marginBottom: 8, color: 'rgba(255,255,255,0.76)' },
  wrap: { alignSelf: 'stretch', gap: 12 },
  apple: { height: Layout.button, alignSelf: 'stretch' },
  // El tema claro de la guía de marca de Google, tal cual: fondo #FFFFFF, filo de 1 pt #747775
  // por dentro y texto #1F1F1F, con su «G» de colores sin tocar. Es la única excepción a la
  // paleta y al botón sin contorno (interface-system.test.cjs).
  google: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#747775' },
  g: { width: IconSize.control, height: IconSize.control },
  googleText: { ...Type.headline, color: '#1F1F1F', textAlign: 'center', flexShrink: 1 },
});
