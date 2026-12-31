import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { BoxButton, Group, GroupLabel, IconTile, Row } from '@/components/group';
import { GlassIcon } from '@/components/glass-icon';
import { FadeScrollView } from '@/components/top-content-fade';
import { getProStatus } from '@/lib/business-pro';
import { MAX_PAGES } from '@/lib/controllers/useFotoMenuController';
import { latestMenuSeed, loadMenuHistory } from '@/lib/controllers/useMenuHistoryController';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { getFonditaId } from '@/lib/menu-store';
import { PLANS } from '@/lib/plans';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// «Crear» del negocio (2026-11-24). Parco: la hoja que subía desde abajo
// «arruinaba la app», y abrir la cámara de golpe era invasivo. Queda una
// pantalla completa (HIG Modality: pantalla completa para una tarea; las
// hojas, para algo corto del contexto), como «Nueva publicación» de Instagram
// o «Menú» de Google Business Profile: la foto del menú es la opción grande
// (lo que más sirve al negocio, Jev 54 %), y la cámara solo se pide al
// tocarla (HIG Privacy: el permiso, cuando se usa la función).
export default function CrearScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const s = useMemo(() => makeStyles(c), [c]);
  const [lastMenu, setLastMenu] = useState<string | null>(null);
  const [promoLeft, setPromoLeft] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    let active = true;
    loadMenuHistory().then((menus) => {
      const seed = latestMenuSeed(menus);
      const count = seed?.secciones.reduce((sum, section) => sum + section.platillos.filter((dish) => dish.nombre.trim()).length, 0) ?? 0;
      if (active && seed && count) setLastMenu(`${count} ${count === 1 ? 'platillo' : 'platillos'}`);
    }).catch(() => {});
    const id = getFonditaId();
    if (id) getProStatus(id).then((status) => { if (active) setPromoLeft(status?.proUntil ? status.noticesLeft : null); }).catch(() => {});
    // Negocio de ejemplo (desarrollo): el aviso especial también se prueba.
    else if (__DEV__) setPromoLeft(PLANS.pro.specialNotices);
    return () => { active = false; };
  }, []);

  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/historial'); };

  // Fotos se abre desde aquí y solo con fotos elegidas se entra a leerlas:
  // cancelar deja a la persona en Crear.
  const pickFromLibrary = async () => {
    if (picking) return;
    setPicking(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85, allowsMultipleSelection: true, selectionLimit: MAX_PAGES, orderedSelection: true });
      const assets = !result.canceled ? result.assets ?? [] : [];
      if (!assets.length) return;
      const hojas = JSON.stringify(assets.slice(0, MAX_PAGES).map((asset) => ({ uri: asset.uri, width: asset.width ?? undefined, height: asset.height ?? undefined })));
      router.replace({ pathname: '/foto-menu', params: { source: 'library', hojas } });
    } catch {
      Alert.alert(noWidow('No pudimos abrir Fotos'), noWidow('Inténtalo otra vez.'));
    } finally {
      setPicking(false);
    }
  };

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <View style={s.nav}>
        <GlassIcon name="close" label="Cerrar" onPress={close} />
      </View>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <FadeScrollView color={c.bg} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        <Text style={s.title} accessibilityRole="header">Crear</Text>

        <GroupLabel style={s.firstLabel}>Menú de hoy</GroupLabel>
        <BoxButton style={s.hero} onPress={() => router.replace({ pathname: '/foto-menu', params: { source: 'camera' } })}
          accessibilityLabel="Tomar foto del menú" accessibilityHint="Abre la cámara. Patio escribe el menú solo.">
          <IconTile icon="camera-outline" color={c.accent} />
          <Text style={s.heroTitle}>{noWidow('Tomar foto del menú')}</Text>
          <Text style={s.heroSub}>{noWidow('El pizarrón, una hoja o la carta completa. Patio lo escribe solo.')}</Text>
        </BoxButton>
        <View style={s.pair}>
          <BoxButton style={s.tile} onPress={() => { void pickFromLibrary(); }} disabled={picking}
            accessibilityLabel="Elegir de Fotos" accessibilityState={{ busy: picking }}>
            <Ionicons name="images-outline" size={20} color={c.text} />
            <Text style={s.tileTitle}>{noWidow('Elegir de Fotos')}</Text>
            <Text style={s.tileSub}>{noWidow('Una o varias hojas')}</Text>
          </BoxButton>
          <BoxButton style={s.tile} onPress={() => router.replace('/menu-editar')}
            accessibilityLabel="Escribir a mano">
            <Ionicons name="create-outline" size={20} color={c.text} />
            <Text style={s.tileTitle}>{noWidow('Escribir a mano')}</Text>
            <Text style={s.tileSub}>{noWidow('Platillo por platillo')}</Text>
          </BoxButton>
        </View>
        {!!lastMenu && (
          <Group style={s.after}>
            <Row lead={<IconTile icon="copy-outline" />} title="Usar el último menú" sub={lastMenu} chevron
              onPress={() => router.replace({ pathname: '/menu-editar', params: { desde: 'ultimo' } })} accessibilityLabel={`Usar el último menú, ${lastMenu}`} />
          </Group>
        )}

        <GroupLabel>Avisos</GroupLabel>
        <Group>
          <Row lead={<IconTile icon="notifications-outline" />} title="Avisar a quienes te siguen" sub="Abrimos tarde, hoy no abrimos, se acabó" chevron
            onPress={() => router.replace('/avisar')} accessibilityLabel="Avisar a quienes te siguen. Abrimos tarde, hoy no abrimos, se acabó" />
          {promoLeft !== null && (
            <Row lead={<IconTile icon="megaphone-outline" />} title="Promoción" sub={`24 horas en tu ficha · te quedan ${promoLeft} de ${PLANS.pro.specialNotices}`} chevron
              onPress={() => router.replace('/aviso-especial')} accessibilityLabel={`Promoción. 24 horas en tu ficha. Te quedan ${promoLeft} de ${PLANS.pro.specialNotices} este mes`} />
          )}
        </Group>
      </FadeScrollView>
      </BackLight>
    </View>
  );
}

function makeStyles(c: FonderoColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    nav: { height: Layout.nav, paddingHorizontal: Layout.navSide, flexDirection: 'row', alignItems: 'center' },
    title: { ...Type.screen, color: c.text, marginTop: 4 },
    firstLabel: { paddingTop: 16 },
    after: { marginTop: 12 },
    hero: { minHeight: 160, justifyContent: 'flex-end' },
    heroTitle: { ...Type.section, color: c.text, marginTop: 16 },
    heroSub: { ...Type.note, marginTop: 4, color: c.textSecondary },
    pair: { flexDirection: 'row', gap: 12, marginTop: 12 },
    tile: { flex: 1, minHeight: 112, justifyContent: 'flex-end', gap: 2 },
    tileTitle: { ...Type.row, marginTop: 8, color: c.text },
    tileSub: { ...Type.note, color: c.textSecondary },
  });
}
