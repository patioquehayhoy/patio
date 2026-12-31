import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { NavBar } from '@/components/nav-bar';
import { FadeScrollView } from '@/components/top-content-fade';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

function makeStyles(t: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.bg,
    },
    // Centrado cuando cabe; con letra grande se desplaza (antes se cortaba).
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: Layout.screen,
    },
    // La P, como en la bienvenida (QA de Parco, 31 dic 2026), al doble: abre el manifiesto.
    logo: {
      width: 106,
      height: 48,
      alignSelf: 'center',
      marginBottom: 32,
    },
    // Par de marca: mismas dos líneas, mismo rol; la segunda en el acento.
    closing: { alignItems: 'center', marginTop: 32 },
    // 20 pt: el mínimo de la fuente de marca; remate, no titular.
    intro: { ...Type.storySection, color: t.text, textAlign: 'center' },
    // Sin líneas entre bloques (un solo sistema): el aire los separa, 24 entre uno y
    // otro; título y texto son una unidad, a 4.
    block: { marginTop: 24 },
    blockFirst: { marginTop: 0 },
    blockLabel: { ...Type.headline, color: t.text, marginBottom: 4 },
    body: { ...Type.body, color: t.textSecondary },
  });
}

export default function ManifiestoScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  // La P y el texto entran juntos (QA de Parco, 31 dic 2026: «sigue apareciendo hasta después»): el texto espera a que la P
  // esté dibujada, y nunca más de 300 ms.
  const [logoReady, setLogoReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLogoReady(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Logo, bloques y par de marca son una sola pieza centrada en la pantalla; con letra grande se desplaza y se
          desvanece bajo la barra, como las demás pantallas (QA de Parco, 31 dic 2026). */}
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.nav, opacity: logoReady ? 1 : 0 }]} showsVerticalScrollIndicator={false}>
        <Image
          source={theme.isDark ? require('../assets/images/p-mark-blanco.png') : require('../assets/images/p-mark-negro.png')}
          style={s.logo}
          contentFit="contain"
          transition={0}
          cachePolicy="memory"
          priority="high"
          onDisplay={() => setLogoReady(true)}
          accessibilityLabel="Patio"
        />

        <View>
          <View style={[s.block, s.blockFirst]}>
            <Text style={s.blockLabel} allowFontScaling={true}>{noWidow('Lo de hoy, cerca de ti')}</Text>
            <Text style={s.body} allowFontScaling={true}>
              {noWidow('La fonda, la taquería, el puesto de elotes de la esquina: cada lugar publica lo que preparó hoy. Lo ves en el mapa, con su precio y qué tan cerca te queda.')}
            </Text>
          </View>
          <View style={s.block}>
            <Text style={s.blockLabel} allowFontScaling={true}>{noWidow('Para quien busca dónde comer')}</Text>
            <Text style={s.body} allowFontScaling={true}>
              {noWidow('Busca por platillo o por antojo, guarda tus lugares en listas y compártelas con quien quieras. Tus reseñas ayudan a que otras personas elijan bien.')}
            </Text>
          </View>
          <View style={s.block}>
            <Text style={s.blockLabel} allowFontScaling={true}>{noWidow('Para quien cocina')}</Text>
            <Text style={s.body} allowFontScaling={true}>
              {noWidow('Le tomas foto a tu menú y Patio lo pasa en limpio. Lo de hoy aparece para quien anda cerca y se oculta solo cuando cierras.')}
            </Text>
          </View>
          <View style={s.block}>
            <Text style={s.blockLabel} allowFontScaling={true}>{noWidow('Hecho en la Ciudad de México')}</Text>
            <Text style={s.body} allowFontScaling={true}>
              {noWidow('Aquí se come rico en cada esquina, aunque casi nada de eso salga en internet. Patio le da su lugar a la cocina de todos los días: la de la doña, la del puesto, la que ya es parte de tu rutina.')}
            </Text>
          </View>
        </View>
        {/* El nombre como remate (Parco, 28 dic 2026: sale el par «¿Qué hay hoy?» + «Saaaaaaabes.»). */}
        <View style={s.closing}>
          <Text style={s.intro} allowFontScaling={true}>{noWidow('Patio saaaabe.')}</Text>
        </View>
      </FadeScrollView>
      <NavBar floating onBack={handleBack} backLabel="Regresar" />
      </BackLight>
    </View>
  );
}
