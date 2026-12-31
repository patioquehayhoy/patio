import { router, Stack } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMenuPreviewController } from '@/lib/controllers/useMenuPreviewController';
import { Layout, Radius, useTheme } from '@/lib/theme';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { NavBar } from '@/components/nav-bar';
import { Loading } from '@/components/loading';
import { Bone } from '@/components/placeholder';
import { LoadError, RetryLine } from '@/components/load-error';
import { TextButton } from '@/components/text-button';
import { GlassIcon } from '@/components/glass-icon';
import { PosterPages, type PosterPagesHandle } from '@/components/menu-poster-card';
import { FadeScrollView } from '@/components/top-content-fade';
import { track } from '@/lib/analytics';
import { getFonditaId } from '@/lib/menu-store';
import { menuWeekday, usePosterPlace } from '@/lib/poster-place';
import { shareImages } from '@/lib/share-images';

// El menú publicado en hojas de 9:16, para compartirlas como imágenes (WhatsApp,
// estados; Parco, 28 dic 2026). Se llega desde «Compartir imagen» al publicar y desde
// Lo que ocupa la barra flotante bajo la hora.
const TOP_BAR = 74;

// «Imagen» al deslizar un menú en Menús. Publicar ya no abre esta pantalla: el aviso de
// «Publicado» vive en Menús (Parco, 24 nov).
export default function PreviewScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const s = makeStyles(c);
  const { businessName, fecha, menuDate, patioId, handleBack, handleOpenProfile, handleShare, menuPrices, priceLabel, priceName, sections, carta, loading, refreshing, stale, retry } = useMenuPreviewController();
  const place = usePosterPlace(patioId, menuWeekday(menuDate));
  const pagesRef = useRef<PosterPagesHandle>(null);
  const [ready, setReady] = useState(0);
  const [sharing, setSharing] = useState(false);

  // Cada hoja es una imagen de 1080 × 1920; se comparten todas juntas, en orden.
  const sharePoster = async () => {
    const pages = pagesRef.current?.pages() ?? [];
    if (sharing || refreshing || !ready || !pages.length) return;
    setSharing(true);
    try {
      const uris: string[] = [];
      for (const page of pages) uris.push(await captureRef(page, { format: 'jpg', quality: 1, result: 'tmpfile' }));
      track('poster_shared', { negocio_id: getFonditaId() || undefined, hojas: uris.length });
      if (!(await shareImages(uris, `Menú de ${businessName}`))) await handleShare();
    } catch {
      Alert.alert('No pudimos compartir', 'Inténtalo otra vez.');
    } finally {
      setSharing(false);
    }
  };

  const shareLabel = ready > 1 ? `Compartir ${ready} imágenes` : 'Compartir como imagen';

  if (loading) {
    return (
      <View style={[s.root, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <NavBar title="Póster" onBack={handleBack} />
        <Loading label="Cargando tu menú" shape={<Bone width="100%" height={Math.round((width - Layout.screen * 2) * 16 / 9)} radius={Radius.row} />} style={s.posterWrap} />
      </View>
    );
  }

  if (sections.length === 0) {
    // Sin señal no se sabe si hay menú: nunca se dice que falta publicarlo.
    if (stale) {
      return (
        <View style={[s.root, { paddingTop: insets.top + 6 }]}>
          <Stack.Screen options={{ headerShown: false }} />
          <View style={s.errorTop}><GlassIcon name="chevron-back" label="Volver" onPress={handleBack} /></View>
          <View style={{ flex: 1, paddingBottom: insets.bottom }}><LoadError title="No pudimos ver tu menú" onRetry={retry} /></View>
        </View>
      );
    }
    return (
      <View style={[s.root, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <NavBar title="Póster" onBack={handleBack} />
        <View style={{ flex: 1, paddingBottom: insets.bottom }}><EmptyState icon="document-text-outline" title="Aquí sale tu menú para compartirlo." action="Crear menú" onAction={() => router.replace('/crear')} /></View>
      </View>
    );
  }

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[s.top, { top: insets.top + 6 }]}>
        <GlassIcon name="chevron-back" label="Volver" onPress={handleBack} />
        <Text style={s.topTitle} allowFontScaling={true}>Póster</Text>
        <View style={s.navBtn} />
      </View>

      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <FadeScrollView top={insets.top} under={TOP_BAR} contentContainerStyle={[s.posterWrap, { paddingBottom: Layout.section }]} showsVerticalScrollIndicator={false}>
        <PosterPages ref={pagesRef} fecha={fecha} businessName={businessName} place={place} onReady={setReady} priceLabel={priceLabel} priceName={priceName} menuPrices={menuPrices} sections={sections} carta={carta} />
      </FadeScrollView>

      {/* Las hojas son imágenes de verdad: la acción principal las guarda en JPG y abre la hoja
          de compartir del teléfono con todas. */}
      <ActionBar>
        {stale && <RetryLine text="Puede no estar al día" onRetry={retry} style={s.stale} />}
        <Button label={shareLabel} icon="arrow-redo-outline" busy={sharing || refreshing || !ready} onPress={sharePoster} accessibilityLabel={refreshing ? 'Actualizando menú' : sharing ? 'Preparando imágenes' : !ready ? 'Preparando tus hojas' : shareLabel} />
        <TextButton label="Ver en tu ficha" tone="neutral" onPress={handleOpenProfile} style={s.shareLink} />
      </ActionBar>
    </View>
  );
}

function makeStyles(c: FonderoColors) {
  return StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  top: { position: 'absolute', left: Layout.navSide, right: Layout.navSide, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 20 },
  // Espaciador de la top bar: mismo ancho que el botón de volver, SIN fondo —
  // solo existe para centrar el título.
  navBtn: { width: 44, height: 44 },
  topTitle: { fontSize: 17, fontWeight: '700', color: c.text, lineHeight: 22 },

  posterWrap: { alignItems: 'center', paddingHorizontal: Layout.screen },
  shareLink: { marginTop: 4 },
  stale: { alignSelf: 'center' },
  errorTop: { paddingHorizontal: Layout.navSide, alignItems: 'flex-start' },
  });
}
