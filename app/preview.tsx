import { router, Stack } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useMenuPreviewController } from '@/lib/controllers/useMenuPreviewController';
import { Layout, Type, useTheme } from '@/lib/theme';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { LoadError, RetryLine } from '@/components/load-error';
import { TextButton } from '@/components/text-button';
import { GlassIcon } from '@/components/glass-icon';
import { PosterCard } from '@/components/menu-poster-card';
import { noWidow } from '@/lib/typography';
import { track } from '@/lib/analytics';
import { getFonditaId } from '@/lib/menu-store';

// El póster del menú publicado, para compartirlo como imagen (WhatsApp,
// estados). Se llega desde «Compartir imagen» al publicar y desde «Imagen» al
// deslizar un menú en Menús. Publicar ya no abre esta pantalla: el aviso de
// «Publicado» vive en Menús (Parco, 24 nov).
export default function PreviewScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const s = makeStyles(c);
  const { businessName, fecha, handleBack, handleOpenProfile, handleShare, menuPrices, patioId, priceLabel, priceName, sections, carta, refreshing, stale, retry } = useMenuPreviewController();
  const posterRef = useRef<View>(null);
  const [sharing, setSharing] = useState(false);

  const sharePoster = async () => {
    if (sharing || refreshing || !posterRef.current) return;
    setSharing(true);
    try {
      const uri = await captureRef(posterRef, { format: 'jpg', quality: 1, result: 'tmpfile' });
      track('poster_shared', { negocio_id: getFonditaId() || undefined });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/jpeg',
          UTI: 'public.jpeg',
          dialogTitle: `Compartir póster de ${businessName}`,
        });
      } else {
        await handleShare();
      }
    } finally {
      setSharing(false);
    }
  };

  if (sections.length === 0) {
    // Sin señal no se sabe si hay menú: nunca se dice que falta publicarlo.
    if (stale) {
      return (
        <View style={[s.root, { paddingTop: insets.top + 6 }]}>
          <Stack.Screen options={{ headerShown: false }} />
          <View style={s.errorTop}><GlassIcon name="chevron-back" label="Volver" onPress={handleBack} /></View>
          <LoadError title="No pudimos ver tu menú" onRetry={retry} />
        </View>
      );
    }
    return (
      <View style={[s.root, s.emptyRoot, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={s.emptyIcon}>
          <Ionicons name="document-text-outline" size={32} color={c.accent} />
        </View>
        <Text style={s.emptyTitle}>{noWidow('Primero publica lo de hoy')}</Text>
        <Text style={s.emptyBody}>{noWidow('Cuando tu menú esté listo, aquí aparecerá para compartirlo.')}</Text>
        <Button label="Crear menú" onPress={() => router.replace('/crear')} style={s.emptyButton} />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[s.top, { top: insets.top + 6 }]}>
        <GlassIcon name="chevron-back" label="Volver" onPress={handleBack} />
        <Text style={s.topTitle} allowFontScaling={true}>Póster</Text>
        <View style={s.navBtn} />
      </View>

      <ScrollView contentContainerStyle={[s.posterWrap, { paddingTop: insets.top + 74, paddingBottom: Layout.section }]} showsVerticalScrollIndicator={false}>
        <PosterCard ref={posterRef} fecha={fecha} businessName={businessName} priceLabel={priceLabel} priceName={priceName} menuPrices={menuPrices} sections={sections} carta={carta} />
      </ScrollView>

      {/* El póster es un objeto compartible real: la acción principal genera
          un JPG y abre la hoja nativa de iOS. */}
      <ActionBar>
        {stale && <RetryLine text="Puede no estar al día" onRetry={retry} style={s.stale} />}
        <Button label="Compartir como imagen" icon="arrow-redo-outline" busy={sharing || refreshing} onPress={sharePoster} accessibilityLabel={refreshing ? 'Actualizando menú' : sharing ? 'Preparando imagen' : 'Compartir como imagen'} />
        <TextButton label="Ver en mi perfil" onPress={handleOpenProfile} disabled={!patioId} style={s.shareLink} />
      </ActionBar>
    </View>
  );
}

function makeStyles(c: FonderoColors) {
  return StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  emptyRoot: { paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { width: 68, height: 68, borderRadius: 17, borderCurve: 'continuous', backgroundColor: c.iconBg, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { ...Type.section, marginTop: 16, color: c.text, textAlign: 'center' },
  emptyBody: { maxWidth: 310, marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400', color: c.textSecondary, textAlign: 'center' },
  emptyButton: { width: '100%', maxWidth: 330, marginTop: 24 },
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
