import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassIcon } from '@/components/glass-icon';
import { useOpenTab } from '@/lib/navigation';
import { EmailCodeForm } from '@/components/email-code-form';
import { BusySwap } from '@/components/busy';
import { PrivacyConsentLine } from '@/components/privacy-consent-line';
import { confirmOtherAccount, hasSocialMethods, SocialSignIn, useLastSignIn, useSocialMethods } from '@/components/social-sign-in';
import { Contour } from '@/components/group';
import { LOGIN_CALLBACK_URL } from '@/lib/auth';
import { isValidEmail } from '@/lib/auth-links';
import { completeOnboarding, getUserRole, saveUserRole, type UserRole } from '@/lib/entry-flow';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/lib/colors';
import { Fonts, Layout, Motion, Radius, Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Acceso de quien publica — decisión 2026-07-18 (Alejandro): mix A+B.
// Botánica full-bleed (idioma del onboarding), logo + par de marca al centro
// de la pantalla, texto y campo en glass abajo. Siempre oscura.
// Lógica de auth intacta (magic link vía Supabase).
// 16 dic 2026 (Parco y Jev): el texto va a la izquierda, como el acceso del comensal (centrado
// seguía al logo, pero en varios renglones cada uno empieza en otro lado y se lee peor), y es
// una sola línea: «Publica tu menú del día y apareces en el mapa.» (57 % se anima más con ella
// que con la larga; sin texto, 10 %). Los botones ya dicen con qué se entra.
const HERO = require('../assets/hero/botanica-3.jpg');
const LOGO_BLANCO = require('../assets/images/logo-blanco.png');

const DARK = {
  text: Colors.textDark,
  textSecondary: Colors.textSecondaryDark,
  textMute: Colors.textMuteDark,
};

function showAuthError(err: { message?: string; code?: string } | null) {
  if (!err) return;
  const code = err.code ?? '';
  const msg = (err.message ?? '').toLowerCase();
  let texto: string;
  if (code === 'over_email_send_rate_limit' || msg.includes('rate limit')) {
    texto = 'Demasiados intentos. Tómate un respiro e inténtalo en unos minutos.';
  } else if (code === 'invalid_email' || msg.includes('invalid email')) {
    texto = 'Algo raro tiene ese correo. ¿Lo revisas?';
  } else if (code === 'network_error' || msg.includes('fetch failed') || msg.includes('network')) {
    texto = 'Sin conexión. Revisa tu internet e intenta de nuevo.';
  } else {
    texto = 'Algo salió mal. Inténtalo de nuevo.';
  }
  Alert.alert(noWidow('No pudimos continuar'), noWidow(texto), [{ text: 'Entendido' }]);
}

export default function FonderoAccesoScreen() {
  const openTab = useOpenTab();
  const insets = useSafeAreaInsets();
  const [typed, setTyped] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const sending = useRef(false);
  const methods = useSocialMethods();
  const social = hasSocialMethods(methods);
  // El correo de la última vez ya escrito (lib/last-sign-in.ts); lo que escribas manda.
  const last = useLastSignIn();
  const email = typed ?? (last?.method === 'email' ? last.email ?? '' : '');
  const { height: screenHeight } = useWindowDimensions();
  const [actionTop, setActionTop] = useState<number | null>(null);
  const brandFade = useRef(new Animated.Value(1)).current;

  // Quien llega por «¿Tienes un negocio?» y se regresa sin pedir su código
  // sigue siendo comensal: al volver a abrir la app, ve el mapa y no la entrada.
  const askedCode = useRef(false);
  useEffect(() => {
    // Invariante de navegación: cualquier entrada —incluido un deep link— a
    // este acceso pertenece al recorrido de quien publica.
    let previous: UserRole | null = null;
    void getUserRole().then((role) => { previous = role; return saveUserRole('fondero'); }).catch(() => {});
    return () => { if (!askedCode.current && previous === 'foodie') saveUserRole('foodie').catch(() => {}); };
  }, []);

  // El logo vive en el centro exacto; al subir el teclado se desvanece
  // para no chocar con el campo.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', () => {
      Animated.timing(brandFade, { toValue: 0, duration: Motion.ms, useNativeDriver: true }).start();
    });
    const hide = Keyboard.addListener('keyboardWillHide', () => {
      Animated.timing(brandFade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
    });
    return () => { show.remove(); hide.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Android lo anuncia con `accessibilityLiveRegion`; en iOS hay que pedirlo.
  useEffect(() => { if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error); }, [error]);

  const sendCode = async (address: string) => {
    if (sending.current) return false;
    sending.current = true;
    setLoading(true);
    try {
      await saveUserRole('fondero');
      const { error: err } = await supabase.auth.signInWithOtp({
        email: address,
        options: { emailRedirectTo: LOGIN_CALLBACK_URL, shouldCreateUser: true },
      });
      if (err) { showAuthError(err); return false; }
      askedCode.current = true;
      setTyped(address);
      setSent(true);
      return true;
    } catch {
      showAuthError({ code: 'network_error' });
      return false;
    } finally {
      sending.current = false;
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (sending.current) return;
    const trimmed = email.trim().toLowerCase();
    if (!isValidEmail(trimmed)) { setError('Escribe un correo válido.'); return; }
    setError('');
    // Otro correo que el de la última vez es otra cuenta: se pregunta antes (Jev, 88 %).
    if (!(await confirmOtherAccount(last, trimmed))) return;
    await sendCode(trimmed);
  };

  const handleBack = () => {
    if (sent) { setSent(false); return; }
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const exploreInstead = async () => {
    await saveUserRole('foodie').catch(() => {});
    // Siempre el Mapa: como tocar la pestaña, sin dejar abajo la bienvenida ni Ajustes.
    await completeOnboarding('foodie');
    openTab('/explorar');
  };

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Botánica full-bleed + velo para legibilidad */}
      <Image source={HERO} style={s.bg} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.78)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Back */}
      <View style={[s.backBtn, { top: insets.top + 10 }]}>
        <GlassIcon onPhoto name="chevron-back" label="Volver" onPress={handleBack} />
      </View>

      {/* Logo en el centro EXACTO de la pantalla (overlay fuera del teclado);
          el par de marca cuelga debajo sin mover el ancla */}
      {/* Con Apple o Google arriba del correo, el bloque de abajo crece: la marca se centra en
          el espacio libre de arriba para no encimarse (16 dic 2026); solo con correo, al centro exacto. */}
      <Animated.View style={[s.brandOverlay, social && actionTop !== null ? { bottom: Math.max(0, screenHeight - actionTop) } : null, { opacity: sent ? 0 : brandFade }]} pointerEvents="none">
        <View>
          <Image source={LOGO_BLANCO} style={s.logo} resizeMode="contain" accessible accessibilityLabel="Patio" />
          <View style={s.pairBelow}>
            <Text style={s.claim} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{noWidow('¿Qué hay hoy?')}</Text>
            <Text style={s.tagline} allowFontScaling={true}>Saaaaaaabes.</Text>
          </View>
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}>

          <View style={{ flex: 1 }} />

          {!sent ? (
            <View style={s.actionArea} onLayout={(event) => setActionTop(event.nativeEvent.layout.y)}>
              <Text style={s.title} accessibilityRole="header" allowFontScaling={true} maxFontSizeMultiplier={1.4}>{noWidow('Que te encuentren hoy.')}</Text>
              <Text style={s.sub} allowFontScaling={true} maxFontSizeMultiplier={1.7}>{noWidow('Publica tu menú del día y apareces en el mapa.')}</Text>
              {/* Apple primero y al menos igual de visible que el correo (App Store 4.8). */}
              {social && <View style={s.social}><SocialSignIn role="fondero" methods={methods} last={last} /></View>}
              <View style={s.field}>
                <BlurView intensity={16} tint="dark" style={s.fieldInner}>
                  <TextInput
                    style={s.input}
                    placeholder="tu@correo.com"
                    accessibilityLabel="Correo"
                    placeholderTextColor={DARK.textMute}
                    value={email}
                    onChangeText={(v) => { setTyped(v); setError(''); }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                    returnKeyType="go"
                    onSubmitEditing={handleSend}
                    selectionColor={DARK.text}
                    allowFontScaling={true}
                  />
                  <TouchableOpacity
                    style={[s.sendBtn, loading && s.sendBtnOff]}
                    hitSlop={4}
                    onPress={handleSend}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel="Enviar código"
                    accessibilityState={{ disabled: loading, busy: loading }}
                    activeOpacity={0.85}>
                    <BusySwap busy={loading} color="#FFFFFF"><Ionicons name="arrow-forward" size={20} color="#FFFFFF" /></BusySwap>
                  </TouchableOpacity>
                </BlurView>
                <Contour radius={Radius.control} color={error ? Colors.dangerDark : 'rgba(255,255,255,0.20)'} />
              </View>
              {error ? <Text style={s.errorText} accessibilityLiveRegion="polite" allowFontScaling={true}>{error}</Text> : null}
              <PrivacyConsentLine />
            </View>
          ) : (
            <View style={s.actionArea}>
              <Text style={s.title} accessibilityRole="header" allowFontScaling={true} maxFontSizeMultiplier={1.4}>{noWidow('Revisa tu correo.')}</Text>
              <Text style={[s.sub, s.sentLead]} allowFontScaling={true} maxFontSizeMultiplier={1.7}>{noWidow('Te mandamos un código y un enlace a')}</Text>
              <Text style={s.emailHi} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.4}>{email}</Text>
              <Text style={s.sentHint} allowFontScaling={true} maxFontSizeMultiplier={1.7}>{noWidow('Revisa spam si el correo no aparece.')}</Text>
              <EmailCodeForm email={email} role="fondero" onResend={() => sendCode(email)} />
              <TouchableOpacity
                style={s.changeLink}
                onPress={() => setSent(false)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Usar otro correo">
                <Text style={s.changeText} allowFontScaling={true} numberOfLines={1} maxFontSizeMultiplier={1.3}>{noWidow('Usar otro correo')}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Pie: lado Foodie */}
          <TouchableOpacity
            style={s.footer}
            onPress={exploreInstead}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Ver lo de hoy, explorar sin publicar">
            <Text style={s.footerText} allowFontScaling={true} maxFontSizeMultiplier={1.5}>
              {noWidow('¿Solo buscas algo rico?')} <Text style={s.footerAccent}>{noWidow('Ver lo de hoy →')}</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bgDark },
  bg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },

  backBtn: { position: 'absolute', left: Layout.navSide, zIndex: 20 },

  content: { flexGrow: 1, paddingHorizontal: Layout.screen },

  // flex 1 arriba y abajo del bloque de marca lo dejan al centro óptico;
  // el bloque de acción vive abajo (ley: todo accionable abajo).
  brandOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  // Idéntico a la entrada (index.tsx): mismo tamaño y misma ancla de centro.
  logo: { width: 230, height: 86 },
  pairBelow: { position: 'absolute', top: '100%', left: 0, right: 0, alignItems: 'center', marginTop: 12 },
  claim: { fontSize: 15, lineHeight: 20, fontFamily: Fonts.brand, textAlign: 'center', color: DARK.text },
  tagline: { fontSize: 15, lineHeight: 20, fontFamily: Fonts.brand, textAlign: 'center', color: DARK.textSecondary },

  // Texto a la izquierda, como el acceso del comensal (16 dic 2026); los vínculos chicos bajo
  // los botones a lo ancho, al centro.
  actionArea: { alignSelf: 'stretch' },
  title: { ...Type.title, color: DARK.text, marginBottom: 8 },
  sub: { ...Type.body, color: DARK.textSecondary, marginBottom: 16 },
  sentLead: { marginBottom: 4 },
  emailHi: { ...Type.body, fontWeight: '700', color: DARK.text },
  sentHint: { ...Type.body, marginTop: 8, color: DARK.textSecondary },

  social: { alignSelf: 'stretch', marginBottom: 12 },
  // El contorno va encima del vidrio (`Contour`): en el mismo campo, el vidrio quedaba a 1 de la orilla y el campo medía 52.
  field: { alignSelf: 'stretch', borderRadius: Radius.control, borderCurve: 'continuous', overflow: 'hidden' },
  fieldInner: { minHeight: Layout.field, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4 },
  input: { flex: 1, minHeight: 40, fontSize: 16, fontWeight: '400', color: DARK.text, paddingVertical: 0 },
  // Única acción prominente de esta pantalla (regla homologada 2026-08-16
  // en CLAUDE.md) — mismo tratamiento que su gemela Foodie en comunidad-acceso.tsx.
  sendBtn: { width: 40, height: 40, borderRadius: Radius.filter, borderCurve: 'continuous', backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  sendBtnOff: { opacity: 0.4 },
  errorText: { ...Type.note, marginTop: 8, color: Colors.dangerDark },

  changeLink: { marginTop: 6, alignSelf: 'center' },
  changeText: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: DARK.text, textDecorationLine: 'underline' },

  footer: { alignItems: 'center', paddingTop: 24 },
  footerText: { fontSize: 13, lineHeight: 18, fontWeight: '400', color: DARK.textMute },
  footerAccent: { fontWeight: '700', color: DARK.textSecondary },
});
