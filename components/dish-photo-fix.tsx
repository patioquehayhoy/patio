import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { sizedPhoto } from '@/lib/photo-size';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { GlassIcon } from '@/components/glass-icon';
import type { DishPhoto } from '@/lib/dish-photos-order';
import { Layout, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Corregir platillo (2026-11-15): subiste la de lengua y dijiste suadero. Es
// una tarea aparte y corta, por eso va en su propia hoja; al guardar, la foto
// se mueve al platillo correcto en la ficha.
export function DishPhotoFix({ photo, dish, dishOptions, onClose, onSave }: {
  photo: DishPhoto | null;
  /** Platillo en el que está hoy la foto. */
  dish: string;
  dishOptions: string[];
  onClose: () => void;
  onSave: (dish: string) => Promise<void>;
}) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const [picked, setPicked] = useState(dish);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (photo) setPicked(dish);
  }, [photo, dish]);

  const save = async () => {
    if (busy || !picked) return;
    setBusy(true);
    try {
      await onSave(picked);
      onClose();
    } catch {
      Alert.alert(noWidow('No se guardó el cambio'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={!!photo} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined} onAccessibilityEscape={onClose}>
        <View style={s.nav}>
          <View style={s.navSpacer} />
          <GlassIcon name="close" label="Cerrar" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={s.title} accessibilityRole="header" allowFontScaling={true}>{noWidow('Corregir platillo')}</Text>
          {!!photo && <Image source={{ uri: sizedPhoto(photo.url, 96, true) }} style={s.thumb} contentFit="cover" cachePolicy="memory-disk" accessibilityIgnoresInvertColors />}
          <Text style={s.label} allowFontScaling={true}>{noWidow('¿De qué platillo es?')}</Text>
          <View style={s.chips}>
            {dishOptions.map((name) => <Chip key={name} label={name} selected={picked === name} onPress={() => setPicked(name)} />)}
          </View>
        </ScrollView>
        <ActionBar>
          <Button label="Guardar" busy={busy} disabled={!picked} onPress={save} />
        </ActionBar>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Layout.navSide, paddingTop: 16, paddingBottom: 8 },
    navSpacer: { width: 44, height: 44 },
    content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.section },
    title: { ...Type.section, color: t.text },
    thumb: { width: 96, height: 96, borderRadius: Radius.row, borderCurve: 'continuous', marginTop: 16, backgroundColor: t.border },
    label: { marginTop: 24, marginBottom: 6, fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  });
}
