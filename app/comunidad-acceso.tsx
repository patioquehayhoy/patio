import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { EmailCodeForm } from '@/components/email-code-form';
import { SheetSafeArea } from '@/components/sheet-safe-area';
import { PrivacyConsentLine } from '@/components/privacy-consent-line';
import { confirmOtherAccount, hasSocialMethods, SocialSignIn, useLastSignIn, useSocialMethods } from '@/components/social-sign-in';
import { LOGIN_CALLBACK_URL } from '@/lib/auth';
import { isValidEmail, safeReturnTo } from '@/lib/auth-links';
import { COMMUNITY_RETURN_TO_KEY } from '@/lib/community-auth';
import { saveUserRole } from '@/lib/entry-flow';
import { supabase } from '@/lib/supabase';
import { Layout, Radius, Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const HERO = require('../assets/hero/botanica-5.jpg');

// Para qué entras, según de dónde vienes: la pantalla solo explica la acción
// de ahora y su beneficio (una frase, sin oraciones que empiecen a media línea).
// 16 dic 2026: igual que el acceso del negocio, el título y una sola línea («Para guardar
// lugares, seguirlos y opinar.»); con qué se entra ya lo dicen los botones.
function purposeFor(returnTo: string | undefined, para?: string): string {
  // Lo que pidió entrar, cuando la ruta sola no lo dice (lib/after-sign-in.ts).
  if (para === 'compartir') return 'compartir tu lista';
  if (para === 'perfil') return 'ponerla en tu perfil';
  if (para === 'avisos') return 'avisarte cuando publique';
  const to = returnTo ?? '';
  if (to.startsWith('/resena/')) return 'publicar tu reseña';
  if (to.startsWith('/aviso/') || to.startsWith('/comentarios/')) return 'comentar';
  if (to.startsWith('/avisos')) return 'avisarte cuando tus lugares publiquen';
  if (to.startsWith('/foodie/')) return 'seguir a esta persona';
  if (to.startsWith('/coleccion-publica/')) return 'guardar esta lista';
  return 'guardar lugares, seguirlos y opinar';
}
const MARK = require('../assets/images/p-icon-transparent-blanco.png');

// Puede abrirse como hoja (desde la reseña, encima de la ficha): su área segura es la de la hoja.
export default function ComunidadAccesoScreen() {
  return <SheetSafeArea><ComunidadAcceso /></SheetSafeArea>;
}

function ComunidadAcceso() {
  const insets = useSafeAreaInsets();
  const { returnTo, para } = useLocalSearchParams<{ returnTo?: string; para?: string }>();
  const [typed, setTyped] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const sending = useRef(false);
  const methods = useSocialMethods();
  const social = hasSocialMethods(methods);
  // El correo de la última vez ya escrito (lib/last-sign-in.ts); lo que escribas manda.
  const last = useLastSignIn();
  const email = typed ?? (last?.method === 'email' ? last.email ?? '' : '');
  const purpose = purposeFor(Array.isArray(returnTo) ? returnTo[0] : returnTo, Array.isArray(para) ? para[0] : para);

  useEffect(() => {
    saveUserRole('foodie').catch(() => {});
    AsyncStorage.setItem(COMMUNITY_RETURN_TO_KEY, safeReturnTo(returnTo)).catch(() => {});
  }, [returnTo]);

  const sendCode = async (value: string) => {
    if (sending.current) return false;
    sending.current = true;
    setBusy(true);
    try {
      await saveUserRole('foodie');
      const { error } = await supabase.auth.signInWithOtp({
        email: value,
        options: { emailRedirectTo: LOGIN_CALLBACK_URL, shouldCreateUser: true },
      });
      if (error) throw error;
      setTyped(value);
      setSent(true);
      return true;
    } catch {
      Alert.alert(noWidow('No pudimos enviar el enlace'), noWidow('Revisa tu conexión e inténtalo de nuevo.'));
      return false;
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  const send = async () => {
    if (sending.current) return;
    const value = email.trim().toLowerCase();
    if (!isValidEmail(value)) {
      Alert.alert(noWidow('Revisa tu correo'), noWidow('Escribe un correo válido.'));
      return;
    }
    // Otro correo que el de la última vez es otra cuenta: se pregunta antes (Jev, 88 %).
    if (!(await confirmOtherAccount(last, value))) return;
    await sendCode(value);
  };

  return (
    <ImageBackground source={HERO} style={s.root} resizeMode="cover">
      <Stack.Screen options={{ headerShown: false }} />
      <LinearGradient colors={['rgba(0,0,0,0.18)', 'rgba(0,0,0,0.30)', 'rgba(0,0,0,0.82)']} locations={[0, 0.46, 1]} style={StyleSheet.absoluteFillObject} />
      <TouchableOpacity activeOpacity={0.7} style={[s.back, { top: insets.top + 8 }]} onPress={() => router.canGoBack() ? router.back() : router.replace('/cuenta')} accessibilityRole="button" accessibilityLabel="Volver">
        <Ionicons name="chevron-back" size={20} color="#fff" />
      </TouchableOpacity>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + Layout.end }]}>
          <Image source={MARK} style={s.mark} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text style={s.title} accessibilityRole="header">
            {noWidow(sent ? 'Revisa tu correo.' : 'Entra a Patio.')}
          </Text>
          {/* Lo mismo que el acceso del negocio: el título y una línea; ya enviado, a qué correo. */}
          <Text style={s.body}>{noWidow(sent ? 'Te mandamos un código y un enlace a' : `Para ${purpose}.`)}</Text>
          {sent ? (
            <>
              <Text style={s.emailHi} numberOfLines={1} adjustsFontSizeToFit>{email}</Text>
              <Text style={s.body}>{noWidow('Revisa spam si el correo no aparece.')}</Text>
            </>
          ) : null}

          {!sent ? (
            <>
              {/* Apple primero y al menos igual de visible que el correo (App Store 4.8). */}
              {social && <View style={s.social}><SocialSignIn role="foodie" methods={methods} last={last} /></View>}
              <Text style={s.label}>Correo</Text>
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setTyped}
                placeholder="tu@correo.com"
                placeholderTextColor="rgba(255,255,255,0.55)"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                accessibilityLabel="Correo"
                returnKeyType="go"
                onSubmitEditing={send}
              />
              {/* Única acción prominente de esta pantalla (regla homologada 2026-08-16). */}
              <Button label="Enviar código" dark busy={busy} onPress={send} accessibilityLabel={busy ? 'Enviando código' : 'Enviar código'} style={s.button} />
              <PrivacyConsentLine />
            </>
          ) : (
            <>
            <EmailCodeForm email={email} role="foodie" onResend={() => sendCode(email)} />
            <TouchableOpacity activeOpacity={0.7} style={s.change} onPress={() => setSent(false)} accessibilityRole="button" accessibilityLabel="Usar otro correo">
              <Text style={s.changeText}>{noWidow('Usar otro correo')}</Text>
            </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111214' },
  flex: { flex: 1, zIndex: 1 },
  back: { position: 'absolute', zIndex: 5, width: 44, height: 44, left: Layout.navSide, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.22)', alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: Layout.screen },
  // La «P» ocupa poco de su cuadro (la imagen trae aire): a 64 se lee a la
  // par del título de 34. Número de Patio.
  mark: { width: 64, height: 64, marginBottom: 16, marginLeft: -6 },
  title: { ...Type.screen, maxWidth: 350, color: '#fff' },
  body: { ...Type.body, maxWidth: 350, marginTop: 8, color: 'rgba(255,255,255,0.76)' },
  emailHi: { ...Type.body, maxWidth: 350, marginTop: 4, fontWeight: '700', color: '#fff' },
  label: { marginTop: 24, fontSize: 13, lineHeight: 18, fontWeight: '700', color: 'rgba(255,255,255,0.76)' },
  input: { minHeight: Layout.field, marginTop: 6, paddingVertical: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', backgroundColor: 'rgba(0,0,0,0.28)', borderRadius: Radius.control, borderCurve: 'continuous', paddingHorizontal: 16, fontSize: 16, color: '#fff' },
  button: { marginTop: 16 },
  social: { marginTop: 24 },
  change: { minHeight: 44, marginTop: 16, justifyContent: 'center', alignItems: 'center' },
  changeText: { fontSize: 15, lineHeight: 20, textDecorationLine: 'underline', color: 'rgba(255,255,255,0.76)' },
});
