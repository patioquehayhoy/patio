import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { TextButton } from '@/components/text-button';
import { openBusinessDoor } from '@/lib/business-door';
import { saveUserRole } from '@/lib/entry-flow';
import { Colors } from '@/lib/colors';
import { Fonts, Layout, Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Se calcula al cargar el módulo (cada cierre/apertura de la app vuelve a
// ejecutar este archivo desde cero) — así siempre muestra cuándo se cargó
// este build, sin mantener una fecha a mano que se queda vieja.
function formatDevBuildStamp(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
const DEV_VERSION = formatDevBuildStamp(new Date());

// Entrada rediseñada 2026-07-18: mismo idioma que onboarding/acceso —
// botánica full-bleed, logo + par de marca al centro, acciones abajo en glass.
// Siempre oscura: el texto vive sobre la imagen.
// Movida fuera de index.tsx 2026-07-24 — index.tsx ahora es un boot puro que
// hace una transición de navegación real (vía /warmup) antes de mostrar esta
// pantalla; ver el comentario en index.tsx para el porqué.
const HERO = require('../assets/hero/botanica-5.jpg');
const LOGO_BLANCO = require('../assets/images/logo-blanco.png');

export default function EntradaScreen() {
  const insets = useSafeAreaInsets();

  const handleStart = () => {
    // La primera entrada presenta Patio y termina en el mapa, sin preguntar para
    // qué la usas (5 dic 2026): el negocio entra por «¿Tienes un negocio?».
    router.push('/onboarding');
  };

  // Quien baja la app para su negocio no tiene que pasar por la bienvenida del comensal
  // (Parco, 5 dic 2026): va directo al acceso y al alta del negocio.
  const handleBusiness = () => { void openBusinessDoor(); };

  // Quien llega por una invitación escribe su código aquí, al abrir Patio (Jev, 16 dic 2026:
  // 71 % lo usa sin batallar al inicio; 1 % en Ajustes). Sin cuenta se guarda y se usa al
  // entrar; nadie está obligado a pasar por aquí.
  const handleCode = () => { router.push('/codigo'); };

  // El logo va al centro exacto; solo si con letra grande el par de marca alcanzara los botones,
  // se centra en el espacio libre de arriba.
  const { height: windowHeight } = useWindowDimensions();
  const [actionTop, setActionTop] = useState(0);
  const [pairHeight, setPairHeight] = useState(0);
  const overlapped = actionTop > 0 && windowHeight / 2 + LOGO_HEIGHT / 2 + 16 + pairHeight > actionTop;

  const handleDevFoodie = async () => {
    await saveUserRole('foodie').catch(() => {});
    router.replace('/explorar');
  };

  // Fonda Doña Rosa ya viva (Parco, 15 dic 2026): aterriza en Hoy, como un negocio que ya publica.
  const handleDevFondero = async () => {
    const { seedDemoBusiness } = await import('@/lib/demo');
    await seedDemoBusiness().catch(() => {});
    await saveUserRole('fondero').catch(() => {});
    router.replace('/hoy');
  };

  const handleDevOnboarding = async () => {
    router.replace('/onboarding');
  };

  return (
    <View style={s.root}>
      {/* Botánica full-bleed + velo */}
      <Image source={HERO} style={s.bg} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.78)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Logo en el centro EXACTO de la pantalla (overlay independiente del
          layout); el par de marca cuelga debajo sin mover el ancla */}
      <View style={[s.brandOverlay, overlapped && { bottom: windowHeight - actionTop }]} pointerEvents="none">
        <View>
          <Image source={LOGO_BLANCO} style={s.logo} resizeMode="contain" accessible accessibilityLabel="Patio" />
          <View style={s.pairBelow} onLayout={(event) => setPairHeight(event.nativeEvent.layout.height)}>
            <Text style={s.claim} allowFontScaling={true}>{noWidow('¿Qué hay hoy?')}</Text>
            <Text style={s.tagline} allowFontScaling={true}>Saaaaaaabes.</Text>
          </View>
        </View>
      </View>

      <View style={[s.content, { paddingBottom: insets.bottom + 16 }]}>
        {/* Acciones abajo */}
        <View style={s.actions} onLayout={(event) => setActionTop(event.nativeEvent.layout.y)}>
          <Button tone="glass" label="Entrar a Patio" onPress={handleStart} style={s.cta} />
          <TextButton label="¿Tienes un negocio?" onDark onPress={handleBusiness} accessibilityLabel="¿Tienes un negocio? Publica tu menú" />
          <TextButton label="Tengo un código" onDark onPress={handleCode} accessibilityLabel="Tengo un código de invitación" />

          {__DEV__ && (
            <>
              <Text style={s.devVersion} allowFontScaling={true}>DEV · {DEV_VERSION}</Text>
              <View style={s.devBar}>
                <TouchableOpacity style={s.devBtn} onPress={handleDevFoodie} accessibilityRole="button" accessibilityLabel="Abrir exploración de prueba" activeOpacity={0.7}>
                  <Text style={s.devBtnText} allowFontScaling={true}>Foodie</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.devBtn} onPress={handleDevFondero} accessibilityRole="button" accessibilityLabel="Abrir negocio de prueba" activeOpacity={0.7}>
                  <Text style={s.devBtnText} allowFontScaling={true}>Fondero</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.devBtn} onPress={handleDevOnboarding} accessibilityRole="button" accessibilityLabel="Abrir introducción de prueba" activeOpacity={0.7}>
                  <Text style={s.devBtnText} allowFontScaling={true}>Onboarding</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const LOGO_HEIGHT = 86;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bgDark },
  bg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: { flex: 1, paddingHorizontal: Layout.brand, justifyContent: 'flex-end' },
  brandOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 230, height: LOGO_HEIGHT },
  pairBelow: { position: 'absolute', top: '100%', left: 0, right: 0, alignItems: 'center', marginTop: 16 },
  claim: { ...Type.storySection, textAlign: 'center', color: Colors.textDark },
  tagline: { ...Type.storySection, fontFamily: Fonts.editorialItalic, textAlign: 'center', color: Colors.textSecondaryDark },
  actions: { alignItems: 'center', gap: 4 },
  cta: { alignSelf: 'stretch' },
  devVersion: { marginTop: 6, fontSize: 11, lineHeight: 14, fontWeight: '700', color: 'rgba(248,248,245,0.35)' },
  devBar: { flexDirection: 'row', gap: 8, marginTop: 8 },
  devBtn: { paddingHorizontal: 16, height: 32, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  devBtnText: { fontSize: 12, lineHeight: 16, fontWeight: '400', color: 'rgba(248,248,245,0.7)' },
});
