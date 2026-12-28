import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { deleteLocalMenus, getLocalMenus, renameLocalMenu, seedDemoHistory, type LocalMenuEntry } from '@/lib/menu-history';
import { normalizeMenuData, setMenuData, type MenuData } from '@/lib/menu-store';
import { localMenuDate } from '@/lib/menu-date';
import { noWidow } from '@/lib/typography';
import { supabase } from '@/lib/supabase';
import { getFonditaId } from '@/lib/user-store';
import { menuNameForDate } from '@/lib/menu-title';
import { saveDevPublishedMenu } from '@/lib/demo';
import { menuChanged } from '@/lib/menu-changes';

export type PublishedMenu = LocalMenuEntry;
type RemoteMenu = { fecha: string; secciones: MenuData; publishAt?: string };

/** Estado público por fecha y hora reales; el orden de la biblioteca no lo decide. */
export function menuPublicationState(menu: PublishedMenu, today = localMenuDate(), now = new Date()): 'draft' | 'scheduled' | 'live' | 'previous' {
  if (!menu.published) return 'draft';
  if (menu.fecha > today || (menu.fecha === today && !!menu.publishAt && Date.parse(menu.publishAt) > now.getTime())) return 'scheduled';
  return menu.fecha === today ? 'live' : 'previous';
}

export function mergeMenuHistory(local: LocalMenuEntry[], remote: RemoteMenu[], authoritative = true): PublishedMenu[] {
  const merged = new Map(local.map((menu) => [menu.id, { ...menu, published: authoritative ? false : menu.published }]));
  for (const menu of remote) {
    const existing = local.find((entry) => entry.fecha === menu.fecha && entry.published)
      ?? local.find((entry) => entry.fecha === menu.fecha && JSON.stringify(entry.secciones) === JSON.stringify(menu.secciones));
    const id = existing?.id ?? (merged.has(menu.fecha) ? `remote:${menu.fecha}` : menu.fecha);
    merged.set(id, { ...menu, id, nombre: existing?.nombre, published: true, ...(menu.publishAt ?? existing?.publishAt ? { publishAt: menu.publishAt ?? existing?.publishAt } : {}) });
  }
  return [...merged.values()].sort((a, b) => b.fecha.localeCompare(a.fecha));
}


export function dateLabel(fecha: string): string {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
}

/** «Se acabó» es solo de ese día: una copia para otro día empieza con todo disponible. */
export function withoutSoldOut(data: MenuData): MenuData {
  return {
    ...data,
    secciones: data.secciones.map((section) => ({
      ...section,
      platillos: section.platillos.map(({ agotado: _agotado, ...dish }) => dish),
    })),
  };
}

/**
 * Con qué abre el editor un menú de la lista (2026-11-16): el publicado hoy se
 * cambia en su lugar («Actualizar», sin otro renglón en Menús), igual que uno
 * programado para otro día (2026-11-21); uno publicado otro día se copia como
 * borrador nuevo (sin «Se acabó»); un borrador se sigue escribiendo.
 */
export function editorSeed(menu: PublishedMenu, today = localMenuDate()): MenuData {
  const { localLive: _live, localFecha: _fecha, localPublishAt: _at, localDraftId: _id, localNombre: _name, ...content } = menu.secciones;
  const base = { ...content, ...(menu.nombre ? { localNombre: menu.nombre } : {}) };
  if (menu.published && menu.fecha === today) return { ...base, localDraftId: menu.id, localLive: true, localFecha: menu.fecha, ...(menu.publishAt ? { localPublishAt: menu.publishAt } : {}) };
  if (menu.published && menu.fecha > today) {
    return { ...base, localDraftId: menu.id, localLive: true, localFecha: menu.fecha, ...(menu.publishAt ? { localPublishAt: menu.publishAt } : {}) };
  }
  return { ...withoutSoldOut(base), localDraftId: menu.published ? undefined : menu.id };
}

export function defaultHistoryTitle(menu: PublishedMenu): string {
  return menuNameForDate(menu.fecha);
}

/** Los menús del teléfono y los del servidor, juntos y más nuevos primero. */
export async function loadMenuHistory(): Promise<PublishedMenu[]> {
  return (await readMenuHistory()).menus;
}

/** Lo mismo, diciendo si el servidor no contestó: entonces «no está aquí» no es «no publicado». */
async function readMenuHistory(): Promise<{ menus: PublishedMenu[]; unread: boolean }> {
  await seedDemoHistory();
  const locales = await getLocalMenus();
  const id = getFonditaId();
  let remotos: RemoteMenu[] = [];
  let authoritative = !__DEV__;
  let unread = false;
  if (id) {
    const { data, error } = await supabase
      .from('menus')
      .select('fecha,secciones,publish_at')
      .eq('negocio_id', id)
      .order('fecha', { ascending: false })
      .limit(20);
    authoritative = !error;
    unread = !!error;
    remotos = (data ?? []).flatMap((row): RemoteMenu[] => {
      const secciones = normalizeMenuData(row.secciones);
      const publishAt = typeof row.publish_at === 'string' ? row.publish_at : undefined;
      return secciones && typeof row.fecha === 'string' ? [{ fecha: row.fecha, secciones, ...(publishAt ? { publishAt } : {}) }] : [];
    });
  }
  return { menus: mergeMenuHistory(locales, remotos, authoritative), unread };
}

/**
 * Con qué abre el editor el aviso «¿Ya publicaste lo de hoy?» (2026-11-21):
 * el último menú publicado, como borrador nuevo (o el de hoy, si ya salió).
 * Sin ninguno publicado, el borrador más reciente; si no hay nada, null.
 */
export function latestMenuSeed(menus: PublishedMenu[], today = localMenuDate(), forDay?: { fecha: string; publishAt: string }): MenuData | null {
  // Lo de hoy o lo último publicado antes; uno programado para otro día no es «lo de hoy».
  const current = menus.filter((menu) => menu.fecha <= today);
  const latest = current.find((menu) => menu.published) ?? current[0];
  if (!latest) return null;
  const seed = editorSeed(latest, today);
  // Lo de mañana parte del último como copia con su día y su hora: el de hoy no se toca y el
  // editor lo programa (`keptSchedule`).
  return forDay ? { ...menuCopy(seed), localFecha: forDay.fecha, localPublishAt: forDay.publishAt } : seed;
}

/**
 * Si hay un último menú del que partir (con al menos un platillo escrito). Sin ninguno, o con
 * todos borrados, el «+» no dice «Parte del último»: dice que empieza uno nuevo (Parco, 25 dic
 * 2026). El editor ya abre vacío en ese caso.
 */
export async function hasLatestMenu(): Promise<boolean> {
  const seed = latestMenuSeed(await loadMenuHistory());
  return !!seed?.secciones.some((section) => section.platillos.some((dish) => dish.nombre.trim()));
}

/** Una copia para otro día: sin «Se acabó» y sin ser el menú publicado ni un borrador guardado. */
export function menuCopy(data: MenuData): MenuData {
  const { localDraftId: _id, localLive: _live, localFecha: _day, localPublishAt: _at, ...copy } = withoutSoldOut(data);
  return copy;
}

/**
 * El menú de hoy parte del último (Parco, 21 dic 2026; Jev: 77 % cambia así un precio y un
 * guisado): el editor con tu último menú, donde quitas lo que no hay, corriges un precio o un
 * nombre ahí mismo y escribes lo nuevo. Si hoy ya publicaste, es el de hoy y se cambia en su
 * lugar. `para: 'manana'` abre una copia para el siguiente día que abres, con «Programar». Lo usan el «+», Hoy y tu
 * ficha, igual que Crear y el aviso de publicar (`desde=ultimo`). Sin ningún menú, el editor
 * abre vacío, como «Escribir a mano». Reemplaza la lista para palomear (no dejaba corregir).
 */
export function openLatestMenu(para?: 'manana'): void {
  router.push({ pathname: '/menu-editar', params: { desde: 'ultimo', ...(para ? { para } : {}) } });
}

export function useMenuHistoryController() {
  const [menus, setMenus] = useState<PublishedMenu[]>([]);
  const [editing, setEditing] = useState<PublishedMenu | null>(null);
  const [draftName, setDraftName] = useState('');
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(false);

  const load = useCallback(async (isActive: () => boolean = () => true) => {
    try {
      const history = await readMenuHistory();
      if (isActive()) {
        setMenus(history.menus);
        setUnread(history.unread);
        setLoading(false);
      }
    } catch {
      if (isActive()) {
        setLoading(false);
        setUnread(true);
        Alert.alert(noWidow('No se pudo cargar el historial'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
      }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    let active = true;
    void load(() => active);
    return () => {
      active = false;
    };
  }, [load]));

  const reuse = useCallback((menu: PublishedMenu) => {
    setMenuData(editorSeed(menu));
    router.push({ pathname: '/menu-editar', params: { reuse: '1' } });
  }, []);

  const openRename = useCallback((menu: PublishedMenu) => {
    setEditing(menu);
    setDraftName(menu.nombre ?? defaultHistoryTitle(menu));
  }, []);

  const closeRename = useCallback(() => {
    setEditing(null);
    setDraftName('');
  }, []);

  const saveName = useCallback(async () => {
    if (!editing) return false;
    const cleanName = draftName.trim();
    try {
      await renameLocalMenu(editing.id, cleanName, editing.secciones, editing.fecha, editing.published);
    } catch {
      Alert.alert(noWidow('No se pudo guardar el nombre'), noWidow('Inténtalo otra vez.'));
      return false;
    }
    setMenus((prev) => prev.map((menu) => (
      menu.id === editing.id ? { ...menu, nombre: cleanName || undefined } : menu
    )));
    closeRename();
    return true;
  }, [closeRename, draftName, editing]);

  const removeMenus = useCallback(async (ids: string[]) => {
    const fechas = menus.filter((menu) => ids.includes(menu.id) && menu.published).map((menu) => menu.fecha);
    try {
      const id = getFonditaId();
      if (id && fechas.length) {
        menuChanged();
        const { error } = await supabase.from('menus').delete().eq('negocio_id', id).in('fecha', fechas);
        if (error) throw error;
      }
      await deleteLocalMenus(ids);
      if (__DEV__ && !id && menus.some((menu) => ids.includes(menu.id) && menuPublicationState(menu) === 'live')) {
        // Dejar un menú vacío evita que el inicializador DEV lo vuelva a
        // sembrar al abrir la app, y conserva el perfil del negocio.
        await saveDevPublishedMenu({ secciones: [] });
      }
      setMenus((prev) => prev.filter((menu) => !ids.includes(menu.id)));
      return true;
    } catch {
      Alert.alert(noWidow('No se pudo completar la eliminación'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
      return false;
    }
  }, [menus]);

  const deleteMenu = useCallback((menu: PublishedMenu) => {
    Alert.alert(
      noWidow('Eliminar menú'),
      noWidow(menuPublicationState(menu) === 'live'
        ? `Se quitará "${menu.nombre || defaultHistoryTitle(menu)}" de tu ficha y de Menús. No se puede deshacer.`
        : `Se borrará "${menu.nombre || defaultHistoryTitle(menu)}" del historial. No se puede deshacer.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => { void removeMenus([menu.id]); } },
      ],
    );
  }, [removeMenus]);

  const deleteMenus = useCallback((fechas: string[], onDeleted?: () => void) => {
    if (!fechas.length) return;
    Alert.alert(
      noWidow('Eliminar menús'),
      noWidow(`Se borrarán ${fechas.length} ${fechas.length === 1 ? 'menú' : 'menús'} del historial. No se puede deshacer.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => { void removeMenus(fechas).then((deleted) => { if (deleted) onDeleted?.(); }); } },
      ],
    );
  }, [removeMenus]);

  const refresh = useCallback(() => load(), [load]);

  return {
    refresh,
    unread,
    closeRename,
    deleteMenu,
    deleteMenus,
    draftName,
    editing,
    loading,
    menus,
    openRename,
    reuse,
    saveName,
    setDraftName,
  };
}
