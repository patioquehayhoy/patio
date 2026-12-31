import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { goBack } from '@/lib/navigation';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Loading } from '@/components/loading';
import { emptyMenu, MenuComposer } from '@/components/menu-composer';
import { ListShape } from '@/components/placeholder';
import { latestMenuSeed, loadMenuHistory, menuCopy } from '@/lib/controllers/useMenuHistoryController';
import { localMenuDate } from '@/lib/menu-date';
import { clearMenuExtractionSnapshot, getFonditaHorarioSemanal, getMenuData, type MenuData } from '@/lib/menu-store';
import { nextPublishSlot } from '@/lib/publish-timing';
import { Layout, useTheme } from '@/lib/theme';

export default function MenuEditarScreen() {
  const { reuse, desde, para } = useLocalSearchParams<{ reuse?: string; desde?: string; para?: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  // Desde el «+», Hoy, Crear o el aviso de publicar: el último menú ya listo para cambiar lo
  // que no hay y publicar (`openLatestMenu`); con `para=manana`, una copia para el siguiente día
  // que abres (la misma hora que dice Hoy en «Deja listo lo de mañana»), que se programa.
  const fromLatest = desde === 'ultimo';
  const tomorrow = para === 'manana';
  const [seed, setSeed] = useState<{ data: MenuData; revision: number } | null>(null);
  useEffect(() => {
    clearMenuExtractionSnapshot();
  }, []);
  useFocusEffect(useCallback(() => {
    let active = true;
    const open = (data: MenuData) => { if (active) setSeed((previous) => ({ data, revision: (previous?.revision ?? 0) + 1 })); };
    if (fromLatest) {
      const slot = tomorrow ? nextPublishSlot(getFonditaHorarioSemanal()) : null;
      const forDay = slot ? { fecha: slot.fecha, publishAt: slot.at.toISOString() } : undefined;
      loadMenuHistory().then((menus) => open(latestMenuSeed(menus, localMenuDate(), forDay) ?? emptyMenu())).catch(() => open(emptyMenu()));
    } else {
      const incoming = reuse === '1' ? getMenuData() ?? emptyMenu() : emptyMenu();
      if (incoming.localLive && incoming.localFecha && incoming.localFecha < localMenuDate()) open(menuCopy(incoming));
      else open(incoming);
    }
    return () => { active = false; };
  }, [fromLatest, tomorrow, reuse]));
  // Si leer tus menús tarda, la forma de la lista (nunca una pantalla en blanco).
  if (!seed) return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Loading label="Cargando tu menú" shape={<ListShape rows={[3, 3]} plain />} top={insets.top + Layout.nav} style={{ paddingHorizontal: Layout.screen }} />
    </View>
  );
  return (
    <MenuComposer
      key={seed.revision}
      initialData={seed.data}
      source="manual"
      onBack={() => goBack('/historial')}
    />
  );
}
