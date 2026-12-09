import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Keyboard,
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

import { EmailCodeForm } from '@/components/email-code-form';
import { PrivacyConsentLine } from '@/components/privacy-consent-line';
import { AgentSpinner } from '@/components/agent-spinner';
import { LOGIN_CALLBACK_URL } from '@/lib/auth';
import { isValidEmail } from '@/lib/auth-links';
import { completeOnboarding, getUserRole, saveUserRole, type UserRole } from '@/lib/entry-flow';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/lib/colors';
import { Fonts, Layout, Radius, Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Acceso de quien publica — decisión 2026-07-18 (Alejandro): mix A+B.
// Botánica full-bleed (idioma del onboarding), logo + par de marca al centro
// de la pantalla, texto y campo en glass abajo. Siempre oscura.
// Lógica de auth intacta (magic link vía Supabase).
const HERO = require('../assets/hero/botanica-3.jpg');
const LOGO_BLANCO = require('../assets/images/logo-blanco.png');

const DARK = {
  text: '#F8F8F5',
  textSecondary: 'rgba(248,248,245,0.7)',
  textMute: 'rgba(248,248,245,0.45)',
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
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const sending = useRef(false);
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
      Animated.timing(brandFade, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    });
    const hide = Keyboard.addListener('keyboardWillHide', () => {
      Animated.timing(brandFade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
    return () => { show.remove(); hide.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async () => {
    if (sending.current) return false;
    const trimmed = email.trim().toLowerCase();
    if (!isValidEmail(trimmed)) { setError('Escribe un correo válido.'); return false; }
    setError('');
    sending.current = true;
    setLoading(true);
    try {
      await saveUserRole('fondero');
      const { error: err } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: LOGIN_CALLBACK_URL, shouldCreateUser: true },
      });
      if (err) { showAuthError(err); return false; }
      askedCode.current = true;
      setEmail(trimmed);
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

  const handleBack = () => {
    if (sent) { setSent(false); return; }
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const exploreInstead = async () => {
    await saveUserRole('foodie').catch(() => {});
    const destination = await completeOnboarding('foodie');
    router.replace(destination);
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
      <TouchableOpacity
        style={[s.backBtn, { top: insets.top + 10 }]}
        onPress={handleBack}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Volver">
        <Ionicons name="chevron-back" size={20} color={DARK.text} />
      </TouchableOpacity>

      {/* Logo en el centro EXACTO de la pantalla (overlay fuera del teclado);
          el par de marca cuelga debajo sin mover el ancla */}
      <Animated.View style={[s.brandOverlay, { opacity: sent ? 0 : brandFade }]} pointerEvents="none">
        <View>
          <Image source={LOGO_BLANCO} style={s.logo} resizeMode="contain" />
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
            <View style={s.actionArea}>
              <Text style={s.title} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{noWidow('Que te encuentren hoy.')}</Text>
              <Text style={s.sub} allowFontScaling={true} maxFontSizeMultiplier={1.7}>
                {noWidow('Publica lo que preparas y aparece en el mapa de quien busca dónde comer cerca. Entras con tu correo, sin contraseñas.')}
              </Text>
              <View style={[s.field, error ? { borderColor: '#E5484D' } : null]}>
                <BlurView intensity={16} tint="dark" style={s.fieldInner}>
                  <TextInput
                    style={s.input}
                    placeholder="tu@correo.com"
                    placeholderTextColor={DARK.textMute}
                    value={email}
                    onChangeText={(v) => { setEmail(v); setError(''); }}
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
                    {loading
                      ? <AgentSpinner variant="dots" size={18} color="#FFFFFF" />
                      : <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />}
                  </TouchableOpacity>
                </BlurView>
              </View>
              {error ? <Text style={s.errorText} allowFontScaling={true}>{error}</Text> : null}
              <PrivacyConsentLine />
            </View>
          ) : (
            <View style={s.actionArea}>
              <Text style={s.title} allowFontScaling={true} maxFontSizeMultiplier={1.4}>{noWidow('Revisa tu correo.')}</Text>
              <Text style={[s.sub, s.sentLead]} allowFontScaling={true} maxFontSizeMultiplier={1.7}>{noWidow('Te mandamos un código y un enlace a')}</Text>
              <Text style={s.emailHi} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.4}>{email}</Text>
              <Text style={s.sentHint} allowFontScaling={true} maxFontSizeMultiplier={1.7}>{noWidow('Revisa spam si el correo no aparece.')}</Text>
              <EmailCodeForm email={email} role="fondero" onResend={handleSend} />
              <TouchableOpacity
                style={s.changeLink}
                onPress={() => setSent(false)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Cambiar correo">
                <Text style={s.changeText} allowFontScaling={true} numberOfLines={1} maxFontSizeMultiplier={1.3}>{noWidow('Cambiar correo')}</Text>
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
  root: { flex: 1, backgroundColor: '#0B0B0C' },
  bg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },

  backBtn: { position: 'absolute', left: Layout.navSide, zIndex: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', alignItems: 'center', justifyContent: 'center' },

  content: { flexGrow: 1, paddingHorizontal: Layout.screen },

  // flex 1 arriba y abajo del bloque de marca lo dejan al centro óptico;
  // el bloque de acción vive abajo (ley: todo accionable abajo).
  brandOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  // Idéntico a la entrada (index.tsx): mismo tamaño y misma ancla de centro.
  logo: { width: 230, height: 86 },
  pairBelow: { position: 'absolute', top: '100%', left: 0, right: 0, alignItems: 'center', marginTop: 12 },
  claim: { fontSize: 15, lineHeight: 20, fontFamily: Fonts.brand, textAlign: 'center', color: '#F8F8F5' },
  tagline: { fontSize: 15, lineHeight: 20, fontFamily: Fonts.brand, textAlign: 'center', color: 'rgba(248,248,245,0.7)' },

  actionArea: { alignItems: 'center' },
  title: { ...Type.title, color: '#F8F8F5', textAlign: 'center', marginBottom: 8 },
  sub: { fontSize: 15, fontWeight: '400', lineHeight: 20, color: 'rgba(248,248,245,0.7)', textAlign: 'center', marginBottom: 16, maxWidth: 320 },
  sentLead: { marginBottom: 4 },
  emailHi: { maxWidth: 320, fontSize: 15, lineHeight: 20, fontWeight: '700', color: '#F8F8F5', textAlign: 'center' },
  sentHint: { marginTop: 8, maxWidth: 320, fontSize: 15, fontWeight: '400', lineHeight: 20, color: 'rgba(248,248,245,0.7)', textAlign: 'center' },

  field: { alignSelf: 'stretch', borderRadius: Radius.control, borderCurve: 'continuous', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)' },
  fieldInner: { minHeight: Layout.field, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4 },
  input: { flex: 1, minHeight: 40, fontSize: 16, fontWeight: '400', color: '#F8F8F5', paddingVertical: 0 },
  // Única acción prominente de esta pantalla (regla homologada 2026-08-16
  // en CLAUDE.md) — mismo tratamiento que su gemela Foodie en comunidad-acceso.tsx.
  sendBtn: { width: 40, height: 40, borderRadius: Radius.filter, borderCurve: 'continuous', backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  sendBtnOff: { opacity: 0.4 },
  errorText: { marginTop: 8, fontSize: 13, lineHeight: 18, fontWeight: '400', color: '#FF8A8E', textAlign: 'center' },

  changeLink: { marginTop: 6 },
  changeText: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: '#F8F8F5', textDecorationLine: 'underline' },

  footer: { alignItems: 'center', paddingTop: 24 },
  footerText: { fontSize: 13, lineHeight: 18, fontWeight: '400', color: 'rgba(248,248,245,0.45)' },
  footerAccent: { fontWeight: '700', color: 'rgba(248,248,245,0.7)' },
});
