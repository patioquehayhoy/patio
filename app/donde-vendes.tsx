import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { BusinessWhereEditor } from '@/components/business-where-editor';
import { NavBar } from '@/components/nav-bar';
import { goBack } from '@/lib/navigation';
import { Layout, useTheme } from '@/lib/theme';
import { getFonditaId } from '@/lib/user-store';

/**
 * Dónde vendes, en su pantalla (Parco, 28 dic 2026, opción B de docs/design/editar-negocio-b-2026-12-28.png):
 * Editar mi negocio la resume en una fila y aquí se elige, como una dirección en Contactos. Se guarda al elegir.
 */
export default function DondeVendesScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <BusinessWhereEditor colors={theme} negocioId={getFonditaId()} />
      </FadeScrollView>
      <NavBar floating title="Dónde vendes" onBack={() => goBack('/perfil-editar')} />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.floor },
});
