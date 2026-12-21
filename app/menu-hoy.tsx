import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompactButton } from '@/components/compact-button';
import { GlassIconButton } from '@/components/glass-button';
import { Group, GroupLabel, IconTile, Row, Tile } from '@/components/group';
import { publishMenuNow } from '@/lib/controllers/useFonderoMenuDraftController';
import { loadMenuHistory } from '@/lib/controllers/useMenuHistoryController';
import { buildDishLibrary, dishHistoryLine, menuFromLibrary, type DishLibrary } from '@/lib/dish-library';
import { isDishPhotoUrl } from '@/lib/dish-photo-url';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { localMenuDate } from '@/lib/menu-date';
import { getFonditaHorarioSemanal, makePlatilloId, setMenuData } from '@/lib/menu-store';
import { nextPublishSlot } from '@/lib/publish-timing';
import { Layout, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// «Lo de hoy» (Parco, 20 dic 2026; stills 9, 10 y 11 de docs/design/hoy-negocio-2026-12-20/):
// tus platillos de siempre, por sección, con lo de la última vez ya palomeado. Quitas lo que no
// hay, palomeas lo que vuelve y publicas. Lo nuevo se escribe o se fotografía («Algo nuevo»).
// Nunca se publica sin pasar por aquí (21 nov: un menú viejo sin mirar rompe «¿Qué hay hoy?»).
// Sin menús todavía, la primera vez es Crear: foto, Fotos o a mano.
export default function MenuHoyScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const s = useMemo(() => makeStyles(c), [c]);
  const { para } = useLocalSearchParams<{ para?: string }>();
  const tomorrow = para === 'manana';
  const [library, setLibrary] = useState<DishLibrary | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const today = localMenuDate();

  useEffect(() => {
    let active = true;
    loadMenuHistory().then((menus) => {
      if (!active) return;
      const built = buildDishLibrary(menus, today);
      if (!built.sections.length) { router.replace('/crear'); return; }
      setLibrary(built);
      setChecked(new Set(built.checked));
    }).catch(() => { if (active) router.replace('/crear'); });
    return () => { active = false; };
  }, [today]);

  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/hoy'); };
  const toggle = (key: string) => setChecked((previous) => {
    const next = new Set(previous);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });
  const total = checked.size;
  const slot = nextPublishSlot(getFonditaHorarioSemanal());

  const publish = async () => {
    if (!library || !total || busy) return;
    setBusy(true);
    try {
      const data = menuFromLibrary(library, checked, makePlatilloId);
      await publishMenuNow(data, tomorrow ? { source: 'manual', schedule: { fecha: slot.fecha, publishAt: slot.at.toISOString() } } : { source: 'manual' });
      router.replace('/hoy');
    } catch (error) {
      Alert.alert(noWidow('No se pudo publicar'), noWidow(error instanceof Error ? error.message : 'Inténtalo otra vez.'));
      setBusy(false);
    }
  };
  // Algo que no está en tu lista: el editor con lo palomeado y un renglón nuevo para escribirlo.
  const addNew = () => {
    if (!library) return;
    const data = menuFromLibrary(library, checked, makePlatilloId);
    setMenuData({ ...data, secciones: data.secciones.length ? data.secciones : [{ id: makePlatilloId(), nombre: '', precio: '', platillos: [] }] });
    router.replace({ pathname: '/menu-editar', params: { reuse: '1' } });
  };

  const intro = tomorrow
    ? `Ya están palomeados los de la última vez. Sale solo ${slot.label.charAt(0).toLocaleLowerCase('es-MX')}${slot.label.slice(1)}.`
    : 'Ya están palomeados los de la última vez. Quita lo que no hay y palomea lo que volvió.';

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: !busy }} />
      <View style={s.nav}>
        <GlassIconButton icon="close" accessibilityLabel="Cerrar" onPress={close} />
        <Text style={s.navTitle} accessibilityRole="header" numberOfLines={1}>{tomorrow ? 'Lo de mañana' : 'Lo de hoy'}</Text>
        <CompactButton
          label={tomorrow ? 'Programar' : 'Publicar'}
          busy={busy}
          disabled={!total}
          onPress={() => { void publish(); }}
          accessibilityLabel={`${tomorrow ? 'Programar' : 'Publicar'} ${total} ${total === 1 ? 'platillo' : 'platillos'}`}
        />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        {!!library && (
          <>
            <Text style={s.intro}>{noWidow(intro)}</Text>
            {library.sections.map((section, index) => (
              <View key={section.key}>
                <GroupLabel first={index === 0}>{[section.nombre.trim() || 'Platillos', priceLabel(section.precio)].filter(Boolean).join(' · ')}</GroupLabel>
                <Group>
                  {section.dishes.map((entry) => {
                    const on = checked.has(entry.key);
                    const photo = entry.dish.foto && isDishPhotoUrl(entry.dish.foto) ? entry.dish.foto : null;
                    return (
                      <Row
                        key={entry.key}
                        lit={on}
                        lead={photo ? <Tile><Image source={{ uri: photo }} style={s.photo} contentFit="cover" cachePolicy="memory-disk" /></Tile> : <IconTile icon="restaurant-outline" />}
                        title={entry.dish.nombre.trim()}
                        strong
                        sub={[dishHistoryLine(entry, today), priceLabel(entry.dish.precio)].filter(Boolean).join(' · ')}
                        right={<Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? c.accent : c.textMute} style={s.check} />}
                        onPress={() => toggle(entry.key)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                        accessibilityLabel={`${entry.dish.nombre.trim()}, ${dishHistoryLine(entry, today)}`}
                      />
                    );
                  })}
                </Group>
              </View>
            ))}
            <Group style={s.after}>
              <Row lead={<IconTile icon="create-outline" color={c.accent} />} title="Algo nuevo" strong sub="Escríbelo o tómale foto" chevron onPress={addNew}
                accessibilityHint="Abre tu menú con lo palomeado para agregar lo que falta" />
              <Row lead={<IconTile icon="camera-outline" />} title="Tomar foto del menú" sub="Si cambió casi todo, Patio lo escribe" chevron
                onPress={() => router.replace({ pathname: '/foto-menu', params: { source: 'camera' } })} />
            </Group>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const priceLabel = (precio: string) => {
  const amount = precio.replace(/[^0-9.]/g, '');
  return amount ? `$${amount}` : '';
};

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  nav: { height: Layout.nav, paddingHorizontal: Layout.navSide, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  navTitle: { ...Type.headline, color: c.text, flexShrink: 1 },
  intro: { ...Type.note, color: c.textSecondary, marginTop: 8, marginHorizontal: 12 },
  photo: { width: '100%', height: '100%', borderRadius: Radius.option, borderCurve: 'continuous' },
  check: { marginLeft: 8 },
  after: { marginTop: 24 },
});
