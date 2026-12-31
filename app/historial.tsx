import { EmptyState } from '@/components/empty-state';
import { TextButton } from '@/components/text-button';
import { BottomContentFade } from '@/components/bottom-content-fade';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { RenameDialog } from '@/components/rename-dialog';
import { useScrollEdges } from '@/lib/use-scroll-edges';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useOpenTab } from '@/lib/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionSheet } from '@/components/action-sheet';
import { BackLight } from '@/components/back-light';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { FadeScrollView } from '@/components/top-content-fade';
import { bottomActionClearance, bottomTabClearance } from '@/lib/layout-metrics';
import { SelectionActions } from '@/components/selection-actions';
import { SelectionHeader } from '@/components/selection-header';
import { DateTile } from '@/components/date-tile';
import { CheckTile, Group, GroupLabel, Row } from '@/components/group';
import { closeOpenSwipeRow, closeSwipeRowOnTouch, SwipeRow } from '@/components/swipe-row';
import { LoadError, RetryLine } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { dateLabel, defaultHistoryTitle, editorSeed, menuPublicationState, useMenuHistoryController, type PublishedMenu } from '@/lib/controllers/useMenuHistoryController';
import { setMenuData } from '@/lib/menu-store';
import { fonderoPalette } from '@/lib/fondero-palette';
import { menuMeta, menuPeriod, menuTile, PERIOD_LABELS } from '@/lib/menu-tile';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { useNow } from '@/lib/use-now';
import { Layout, Radius, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { syncPublishReminder } from '@/lib/local-reminders';
import { offerPublishReminderOnce } from '@/lib/first-save-offer';
import { localMenuDate } from '@/lib/menu-date';
import { scheduledLabel } from '@/lib/publish-timing';

// Menús es, a propósito, la misma pantalla que Patios (app/favoritos.tsx)
// — decisión de Alejandro 2026-08-24: "organizar tus cosas" (lugares
// guardados o menús propios) es el MISMO problema, así que comparten
// tarjeta, selección, gestos y estados vacíos, en vez de
// reinventarse por separado como pasaba antes (causa real de 3 bugs en la
// sesión anterior: checkmark, estilos de action bar, normalización de
// texto). Ver CLAUDE.md — la prohibición de mezclar Fondero/Foodie se
// derogó para permitir justo esto; lo que sigue distinto es el CONTENIDO
// (un Fondero no ve lugares, un Foodie no ve menús), no la forma.
export default function HistorialScreen() {
  const openTab = useOpenTab();
  const edges = useScrollEdges();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  // En oscuro, el gris de texto deja el blanco del deslizado sin contraste.
  const swipeColor = theme.isDark ? theme.raised : theme.textMute;
  const { onScroll } = useTabBarScroll();
  const { refresh, unread, closeRename, deleteMenu, deleteMenus, draftName, editing, loading, menus, openRename, reuse, saveName, setDraftName } = useMenuHistoryController();
  const [actionsFor, setActionsFor] = useState<PublishedMenu | null>(null);
  const pull = usePullRefresh(refresh);
  // Al regresar a la app al día siguiente, el menú de ayer deja de ser «Lo que ven hoy».
  const now = useNow();
  const rowRefs = useRef<Map<string, View | null>>(new Map());
  const rowAnchor = useRef<View | null>(null);
  const headerMore = useRef<View>(null);
  const [headerMenu, setHeaderMenu] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selectionBarHeight, setSelectionBarHeight] = useState(60);
  const [selectedFechas, setSelectedFechas] = useState<Set<string>>(new Set());
  // El recordatorio de las 10 se salta hoy en cuanto el menú de hoy existe.
  const publishedToday = menus.some((menu) => menu.published && menu.fecha === localMenuDate());
  const liveMenu = menus.find((menu) => menuPublicationState(menu) === 'live');
  const viewPublished = () => {
    if (!liveMenu) return;
    setMenuData(editorSeed(liveMenu));
    openTab('/mi-patio');
  };
  const shareImage = (menu: PublishedMenu) => { setMenuData(editorSeed(menu)); router.push('/preview'); };

  // Al publicar se vuelve aquí (Parco, 24 nov: antes se abría el póster con
  // «Publicado» y luego se veía otra vez). El aviso se queda arriba hasta que
  // la persona lo cierra o sale de Menús; nunca se va solo.
  const params = useLocalSearchParams<{ publicado?: string; at?: string }>();
  const [notice, setNotice] = useState<{ kind: 'hoy' | 'actualizado' | 'programado'; at?: string } | null>(null);
  useEffect(() => {
    const kind = params.publicado;
    if (kind !== 'hoy' && kind !== 'actualizado' && kind !== 'programado') return;
    setNotice({ kind, at: typeof params.at === 'string' ? params.at : undefined });
    router.setParams({ publicado: undefined, at: undefined });
  }, [params.publicado, params.at]);
  // Al salir de Menús, el aviso ya se vio.
  useFocusEffect(useCallback(() => () => setNotice(null), []));
  // La primera vez que publica, se le ofrece el recordatorio (lib/first-save-offer).
  useEffect(() => {
    if (notice?.kind === 'hoy' || notice?.kind === 'programado') void offerPublishReminderOnce();
  }, [notice?.kind]);
  useEffect(() => {
    if (!loading) syncPublishReminder(publishedToday).catch(() => {});
  }, [loading, publishedToday]);

  // El que ven hoy va solo, en su grupo arriba de todos (Parco, 6 dic 2026; antes iba
  // mezclado en «Esta semana»), como en Hoy: con su cuadrito en acento y sus acciones
  // (Ficha, Imagen, Eliminar). Los demás, por periodo.
  const visibleMenus = menus;

  const exitSelecting = () => {
    setSelecting(false);
    setSelectedFechas(new Set());
  };

  const toggleSelect = (fecha: string) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedFechas((current) => {
      const next = new Set(current);
      if (next.has(fecha)) next.delete(fecha); else next.add(fecha);
      return next;
    });
  };

  // Por periodo, con la misma regla que el cuadrito de fecha (lib/menu-tile.ts).
  const groups = [
    ...(liveMenu ? [{ key: 'live', label: 'Lo que ven hoy', menus: [liveMenu] }] : []),
    ...(['week', 'month', 'older'] as const)
      .map((key) => ({ key, label: PERIOD_LABELS[key], menus: visibleMenus.filter((menu) => menu.id !== liveMenu?.id && menuPeriod(menu.fecha, now) === key) })),
  ].filter((group) => group.menus.length > 0);

  // Grupos en cajas, con su etiqueta chica y el cuadrito de fecha (28 nov,
  // Parco: «me gusta la agrupación y el día del mes como ícono»; Jev 78 % las
  // cajas y 96 % la etiqueta). Deslizar: «Más» y «Eliminar»; mantener presionado
  // abre el mismo menú de la fila, como iOS (antes entraba a seleccionar).
  const menuName = (menu: PublishedMenu) => menu.nombre || 'Menú del día';
  const dishCount = (menu: PublishedMenu) => menu.secciones.secciones.reduce((sum, section) => sum + section.platillos.filter((dish) => dish.nombre.trim()).length, 0);
  const openRowMenu = (menu: PublishedMenu) => {
    rowAnchor.current = rowRefs.current.get(menu.id) ?? null;
    setActionsFor(menu);
  };
  const renderRow = (menu: PublishedMenu, live = false) => {
    const key = menu.id;
    const isSelected = selectedFechas.has(key);
    const state = menuPublicationState(menu);
    const tile = menuTile(menu.fecha, now);
    // En su grupo, la etiqueta ya dice «Lo que ven hoy».
    const meta = menuMeta({ state, dishes: dishCount(menu), publishAt: menu.publishAt, year: tile.year, showLive: !live });
    const name = menuName(menu);
    const openActions = () => openRowMenu(menu);
    return (
      <SwipeRow
        key={key}
        enabled={!selecting}
        // La fila se desliza con el fondo de su caja; las esquinas las recorta la caja.
        background={[c.surface]}
        rowRef={(el) => { rowRefs.current.set(key, el); }}
        actions={live ? [
          { label: 'Ficha', color: swipeColor, accessibilityLabel: 'Ver en tu ficha', onPress: viewPublished },
          { label: 'Imagen', color: swipeColor, accessibilityLabel: 'Ver imagen para compartir', onPress: () => shareImage(menu) },
          { label: 'Eliminar', color: c.danger, accessibilityLabel: 'Eliminar el menú publicado', onPress: () => deleteMenu(menu) },
        ] : [
          { label: 'Más', color: swipeColor, accessibilityLabel: 'Más acciones del menú', onPress: openActions },
          { label: 'Eliminar', color: c.danger, accessibilityLabel: 'Eliminar el menú', onPress: () => deleteMenu(menu) },
        ]}>
        <Row
          top
          lit={selecting && isSelected}
          lead={selecting ? <CheckTile checked={isSelected} /> : <DateTile tile={tile} today={live} />}
          title={name}
          strong
          sub={meta}
          onPress={() => (selecting ? toggleSelect(key) : reuse(menu))}
          onLongPress={() => {
            if (selecting) return;
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            openActions();
          }}
          accessibilityRole={selecting ? 'checkbox' : 'button'}
          accessibilityState={selecting ? { checked: isSelected } : undefined}
          accessibilityLabel={selecting
            ? `${isSelected ? 'Quitar de la selección' : 'Seleccionar'} ${name}, ${dateLabel(menu.fecha)}`
            : `${live ? 'Editar el menú que ven hoy' : 'Editar'}: ${name}, ${dateLabel(menu.fecha)}, ${meta}`}
          // Con VoiceOver, lo mismo que deslizar y que mantener presionado.
          accessibilityActions={selecting ? undefined : live
            ? [{ name: 'profile', label: 'Ver en tu ficha' }, { name: 'image', label: 'Ver imagen para compartir' }, { name: 'more', label: 'Más acciones' }, { name: 'delete', label: 'Eliminar' }]
            : [{ name: 'more', label: 'Más acciones' }, { name: 'delete', label: 'Eliminar' }]}
          onAccessibilityAction={(event) => {
            const action = event.nativeEvent.actionName;
            if (action === 'more') openActions();
            if (action === 'delete') deleteMenu(menu);
            if (action === 'image') shareImage(menu);
            if (action === 'profile') viewPublished();
          }}
        />
      </SwipeRow>
    );
  };
  // A la derecha de la primera etiqueta (Racha y Listas se quitaron, Parco 28 nov).
  const headerControls = (
    <TouchableOpacity
      ref={headerMore}
      style={[s.control, { borderColor: c.line, backgroundColor: c.surface }]}
      hitSlop={2}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); setHeaderMenu(true); }}
      accessibilityRole="button"
      accessibilityLabel="Organizar menús"
      accessibilityHint="Seleccionar menús y lo que ven hoy"
      activeOpacity={0.7}>
      <Ionicons name="ellipsis-horizontal" size={20} color={c.text} />
    </TouchableOpacity>
  );

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Sin título de pantalla (14 ago): la pestaña ya lo dice. En selección,
          la cabecera va fija arriba de la lista. */}
      {menus.length > 0 && selecting && (
        <SelectionHeader
          style={s.selectRow}
          label={selectedFechas.size ? `${selectedFechas.size} ${selectedFechas.size === 1 ? 'menú seleccionado' : 'menús seleccionados'}` : 'Seleccionar menús'}
          allSelected={visibleMenus.length > 0 && visibleMenus.every((menu) => selectedFechas.has(menu.id))}
          canSelectAll={visibleMenus.length > 0}
          onToggleAll={() => setSelectedFechas((current) => { const next = new Set(current); const all = visibleMenus.every((menu) => current.has(menu.id)); visibleMenus.forEach((menu) => all ? next.delete(menu.id) : next.add(menu.id)); return next; })}
          onCancel={exitSelecting}
        />
      )}
      <View style={{ flex: 1 }}>
      <FadeScrollView top={selecting ? 0 : insets.top} refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} onLayout={edges.onLayout} onContentSizeChange={edges.onContentSizeChange} onScroll={(event) => { edges.onScroll?.(event); onScroll?.(event); }} onScrollBeginDrag={() => closeOpenSwipeRow()} onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)} scrollEventThrottle={16} contentContainerStyle={{ flexGrow: 1, paddingTop: 4, paddingBottom: selecting ? bottomActionClearance(insets.bottom, selectionBarHeight) : bottomTabClearance(insets.bottom) }} showsVerticalScrollIndicator indicatorStyle={theme.isDark ? 'white' : 'black'}>
        {!!notice && !selecting && (
          <Group padded style={s.notice} accessibilityLiveRegion="polite">
            <View style={[s.noticeCheck, { backgroundColor: c.accent }]}><Ionicons name="checkmark" size={14} color="#FFFFFF" /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[s.noticeTitle, { color: c.text }]} accessibilityRole="header">
                {notice.kind === 'programado' ? 'Programado' : notice.kind === 'actualizado' ? 'Actualizado' : 'Publicado'}
              </Text>
              <Text style={[s.noticeBody, { color: c.textSecondary }]}>
                {noWidow(notice.kind === 'programado' && notice.at
                  ? `Sale solo ${scheduledLabel(notice.at).replace(/^./, (first) => first.toLowerCase())}.`
                  : notice.kind === 'actualizado' ? 'Ya se ve el cambio en tu ficha.' : 'Ya lo ven en tu ficha.')}
              </Text>
              {notice.kind !== 'programado' && liveMenu && (
                <View style={s.noticeActions}>
                  <TextButton label="Compartir como imagen" tone="accent" size={15} onPress={() => shareImage(liveMenu)} hitSlop={NOTICE_ACTION_SLOP} style={s.noticeAction} />
                  <TextButton label="Ver en tu ficha" size={15} onPress={viewPublished} hitSlop={NOTICE_ACTION_SLOP} style={s.noticeAction} />
                </View>
              )}
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => setNotice(null)} accessibilityRole="button" accessibilityLabel="Cerrar aviso" hitSlop={6} style={s.noticeClose}>
              <Ionicons name="close" size={20} color={c.textMute} />
            </TouchableOpacity>
          </Group>
        )}
        {!loading && unread && menus.length > 0 && !selecting && <RetryLine text="No pudimos actualizar" onRetry={() => { void refresh(); }} style={s.side} />}
        {loading ? <Loading label="Cargando menús" shape={<ListShape rows={5} />} style={s.side} /> : menus.length === 0 && unread ? (
          <LoadError title="No pudimos cargar tus menús" onRetry={() => { void refresh(); }} />
        ) : menus.length === 0 ? (
          <EmptyState icon="book-outline" title="Aquí se guardan tus menús." action="Crear menú" onAction={() => router.push('/crear')} />
        ) : (
          <>
            {groups.map((group, groupIndex) => (
              <View key={group.key}>
                <GroupLabel style={[s.side, groupIndex === 0 && !selecting && s.firstLabel]} first={selecting && groupIndex === 0} right={groupIndex === 0 && !selecting ? headerControls : undefined}>{group.label}</GroupLabel>
                <Group style={s.side}>{group.menus.map((menu) => renderRow(menu, menu.id === liveMenu?.id))}</Group>
              </View>
            ))}
          </>
        )}
      </FadeScrollView>
      </View>
      </BackLight>
      <RenameDialog visible={!!editing} title="Renombrar menú" value={draftName} onChangeText={setDraftName} maxLength={48} onClose={closeRename} onSave={saveName} />
      {selecting ? (
        <View onLayout={(event) => setSelectionBarHeight(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 8 }}>
          <BottomContentFade height={Math.max(52, selectionBarHeight) + insets.bottom + 8 + 16} bottom={-(insets.bottom + 8)} inset={16} />
          <SelectionActions actions={[
            { label: 'Eliminar', icon: 'trash-outline', disabled: !selectedFechas.size, onPress: () => deleteMenus(Array.from(selectedFechas), exitSelecting) },
          ]} />
        </View>
      ) : (
        <BottomTabBar variant="fondero" fade={!theme.isDark} />
      )}
      <ActionSheet
        visible={headerMenu}
        anchorRef={headerMore}
        onDismiss={() => setHeaderMenu(false)}
        options={[
          { label: 'Seleccionar menús', icon: 'checkmark-circle-outline', onPress: () => { Haptics.selectionAsync().catch(() => {}); setSelecting(true); } },
          ...(liveMenu ? [
            { label: 'Ver en tu ficha', icon: 'storefront-outline' as const, afterDismiss: true, onPress: viewPublished },
            { label: 'Compartir como imagen', icon: 'image-outline' as const, afterDismiss: true, onPress: () => shareImage(liveMenu) },
          ] : []),
        ]}
      />
      <ActionSheet
        visible={!!actionsFor}
        anchorRef={rowAnchor}
        title={actionsFor ? (actionsFor.nombre || defaultHistoryTitle(actionsFor)) : undefined}
        onDismiss={() => setActionsFor(null)}
        options={actionsFor ? [
          ...(menuPublicationState(actionsFor) === 'live'
            ? [
              { label: 'Editar publicado', icon: 'create-outline' as const, onPress: () => reuse(actionsFor) },
              { label: 'Ver en tu ficha', icon: 'storefront-outline' as const, afterDismiss: true, onPress: viewPublished },
              { label: 'Compartir como imagen', icon: 'image-outline' as const, afterDismiss: true, onPress: () => shareImage(actionsFor) },
            ]
            : [
              // Abre el editor con este menú: lo revisas y publicas desde ahí (28 dic 2026).
              { label: 'Usar para hoy', icon: 'create-outline' as const, onPress: () => reuse(actionsFor) },
            ]),
          { label: 'Renombrar', icon: 'pencil', sectionLabel: 'Organizar', onPress: () => openRename(actionsFor) },
          { label: 'Seleccionar varios', icon: 'checkmark-circle-outline', onPress: () => { setSelecting(true); toggleSelect(actionsFor.id); } },
          { label: 'Eliminar', icon: 'trash-outline', destructive: true, afterDismiss: true, onPress: () => deleteMenu(actionsFor) },
        ] : []}
      />
    </View>
  );
}

const NOTICE_ACTION_SLOP = { top: 12, bottom: 12, left: 8, right: 8 };

const s = StyleSheet.create({
  root: { flex: 1 },
  side: { marginHorizontal: Layout.screen },
  firstLabel: { paddingTop: 4 },
  control: { width: 40, height: 40, borderRadius: Radius.filter, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  notice: { marginHorizontal: 16, marginTop: 8, marginBottom: 8, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  noticeCheck: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  noticeTitle: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  noticeBody: { marginTop: 2, fontSize: 15, lineHeight: 20 },
  noticeActions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 8, marginTop: 8 },
  // Dentro del aviso, a su renglón: el toque llega a 44 sin abrir aire.
  noticeAction: { minWidth: 0, minHeight: 0 },
  noticeClose: { width: 32, height: 32, marginTop: -6, marginRight: -8, alignItems: 'center', justifyContent: 'center' },
  // Misma altura que la primera etiqueta: entrar o salir de la selección no mueve la lista.
  selectRow: { paddingHorizontal: 16, paddingTop: 4 },
});
