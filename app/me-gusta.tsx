import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizedPhoto } from '@/lib/photo-size';
import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { AvatarCircle } from '@/components/avatar-circle';
import { EmptyState } from '@/components/empty-state';
import { Group, IconTile, Row, Tile } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { compactCount } from '@/lib/compact-count';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { dateLabel, defaultHistoryTitle, menuPublicationState, useMenuHistoryController } from '@/lib/controllers/useMenuHistoryController';
import { getDishLikeDetail } from '@/lib/dish-likes';
import { hasDish, likedDishPhoto } from '@/lib/liked-dish';
import { localMenuDate } from '@/lib/menu-date';
import { demoNoticeLikeEvents, getNoticeLikeDetail, type NoticeLikeDetail } from '@/lib/notice-like-events';
import { getCartaData, getFonditaId } from '@/lib/menu-store';
import { getDemoPatioStats } from '@/lib/patio-stats';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

type Person = { name: string; avatarUrl?: string; fecha?: string };

// «Me gusta» de un platillo (Parco y Jev, 22 dic 2026), desde Actividad cuando ese platillo hoy no
// está en tu ficha o ya lo quitaste: el panel completo de Comentarios (nunca la hoja de vidrio a
// media pantalla), con el platillo arriba y quién le dio «me gusta» y en qué menú. El aviso se queda
// aunque lo quites: el platillo vuelve otro día y sus «me gusta» lo siguen.
// `aviso` (22 dic 2026): lo mismo para tu promoción cuando ya no está en tu ficha, con su imagen
// arriba y solo quién, como la lista de «Me gusta» de un post de Instagram.
export default function DishLikesScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { platillo = '', aviso = '' } = useLocalSearchParams<{ platillo?: string; aviso?: string }>();
  const { menus } = useMenuHistoryController();
  const [people, setPeople] = useState<Person[] | null>(null);
  const [promo, setPromo] = useState<NoticeLikeDetail | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    const fonditaId = getFonditaId();
    if (aviso) {
      try {
        const detail = fonditaId ? await getNoticeLikeDetail(fonditaId, aviso) : demoNoticeLikeEvents().find((event) => event.noticeId === aviso) ?? null;
        setPromo(detail);
        setPeople(detail?.authors ?? []);
      } catch {
        setFailed(true);
      }
      return;
    }
    if (fonditaId) {
      try {
        const detail = await getDishLikeDetail(fonditaId, platillo);
        setPeople(detail.authors);
      } catch {
        setFailed(true);
      }
      return;
    }
    // El negocio de ejemplo: sus «me gusta» de las últimas semanas, cada uno en el menú de ese día.
    const day = (daysAgo: number) => { const date = new Date(); date.setDate(date.getDate() - daysAgo); return localMenuDate(date); };
    setPeople((getDemoPatioStats(DEMO_BUSINESS_ID)?.dishLikes ?? [])
      .filter((event) => event.dishName === platillo)
      .sort((a, b) => a.daysAgo - b.daysAgo)
      .flatMap((event) => event.authors.map((name) => ({ name, fecha: day(event.daysAgo) }))));
  }, [platillo, aviso]);
  useEffect(() => { void load(); }, [load]);

  const carta = getCartaData();
  const photo = useMemo(() => likedDishPhoto(platillo, [...menus.map((menu) => menu.secciones), carta]), [menus, carta, platillo]);
  const live = menus.find((menu) => menuPublicationState(menu) === 'live');
  const onToday = hasDish(live?.secciones, platillo) || hasDish(carta, platillo);
  // En qué menú: su nombre, o el del día; sin menú guardado, la fecha.
  const menuOf = (fecha?: string) => {
    if (!fecha) return undefined;
    const menu = menus.find((entry) => entry.fecha === fecha && entry.published);
    return menu ? (menu.nombre || defaultHistoryTitle(menu)) : dateLabel(fecha);
  };
  // La promoción cuenta también a quien no tiene nombre público (la frase de Actividad dice lo mismo).
  const count = aviso ? Math.max(promo?.count ?? 0, people?.length ?? 0) : people?.length ?? 0;
  const summary = aviso
    ? `${compactCount(count)} me gusta${promo?.onFicha ? '' : ' · ya no está en tu ficha'}`
    : `${compactCount(count)} me gusta${onToday ? '' : ' · hoy no está en tu menú'}`;
  const title = aviso ? promo?.body ?? 'Tu promoción' : platillo;
  const headerPhoto = aviso ? promo?.image ?? undefined : photo;

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        <Group plain>
          <Row
            lead={headerPhoto ? <Tile><Image source={{ uri: sizedPhoto(headerPhoto, Layout.tile, true) }} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" transition={0} accessible={false} /></Tile> : <IconTile icon={aviso ? 'megaphone-outline' : 'restaurant-outline'} />}
            title={title}
            strong
            sub={people ? summary : undefined}
            accessibilityLabel={people ? `${title}, ${summary}` : title}
          />
        </Group>
        {failed ? (
          <LoadError title="No pudimos cargar quién le dio «me gusta»" onRetry={() => { setPeople(null); void load(); }} />
        ) : people === null ? (
          <Loading label="Cargando quién le dio me gusta" shape={<ListShape rows={5} lead="round" label={false} plain />} />
        ) : !people.length ? (
          <EmptyState icon="heart-outline" title={noWidow('Todavía nadie le da «me gusta»')} />
        ) : (
          <Group plain style={s.people}>
            {people.map((person, index) => (
              <Row
                key={`${person.name}-${person.fecha}-${index}`}
                lead={<AvatarCircle name={person.name} avatarUrl={person.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                title={person.name}
                strong
                sub={menuOf(person.fecha)}
              />
            ))}
          </Group>
        )}
      </FadeScrollView>
      <NavBar title="Me gusta" onBack={() => (router.canGoBack() ? router.back() : router.replace('/resenas'))} floating={true} icon="close" backLabel="Cerrar" />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  people: { marginTop: Layout.labelGap },
});
