import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share } from 'react-native';

import { DEV_MY_PATIO_ID, getDevPublishedMenu } from '@/lib/demo';
import { getLatestLocalMenu, getLocalMenus } from '@/lib/menu-history';
import { loadCarta, loadMenuHoy } from '@/lib/db';
import { localMenuDate } from '@/lib/menu-date';
import { getFonditaName, getMenuData, normalizeMenuData, type MenuData } from '@/lib/menu-store';
import { getFonditaId } from '@/lib/user-store';
import { useOpenTab } from '@/lib/navigation';
import { posterFromMenu } from '@/lib/poster-data';

export function useMenuPreviewController() {
  const openTab = useOpenTab();
  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [businessName, setBusinessName] = useState('Tu Patio');
  // Desde el primer cuadro: la portada de las hojas pide el lugar sin esperar.
  const [patioId, setPatioId] = useState<string | null>(() => getFonditaId() || (__DEV__ ? DEV_MY_PATIO_ID : null));
  const [savedCarta, setSavedCarta] = useState<MenuData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  // Ya se leyó (haya o no): antes de eso no se dice que no hay menú.
  const [menuRead, setMenuRead] = useState(false);
  const [cartaRead, setCartaRead] = useState(false);
  // No se pudo leer lo de la calle: lo que se ve puede no traer el último cambio o la carta.
  const [stale, setStale] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useFocusEffect(
    useCallback(() => {
      // Cambia al tocar «Reintentar»: se vuelve a leer.
      void attempt;
      let active = true;
      setStale(false);
      const inMemory = getMenuData();
      if (inMemory) { setMenuData(inMemory); setMenuRead(true); }
      else {
        getLatestLocalMenu().then((latest) => {
          if (active) setMenuData(latest);
        }).finally(() => { if (active) setMenuRead(true); });
      }
      setBusinessName(getFonditaName() || 'Tu Patio');
      setPatioId(getFonditaId() || (__DEV__ ? DEV_MY_PATIO_ID : null));
      // El póster lleva también la carta, como el pizarrón de la fonda.
      const fonditaId = getFonditaId();
      setRefreshing(!!inMemory?.localLive);
      if (inMemory?.localLive) {
        // El póster refleja la disponibilidad guardada, no el editor antiguo.
        const scheduled = (!!inMemory.localFecha && inMemory.localFecha > localMenuDate())
          || (!!inMemory.localPublishAt && new Date(inMemory.localPublishAt).getTime() > Date.now());
        const fresh = fonditaId ? loadMenuHoy(fonditaId, inMemory.localFecha ?? localMenuDate())
          : __DEV__ ? scheduled
            ? getLocalMenus().then((entries) => entries.find((entry) => entry.id === inMemory.localDraftId)?.secciones ?? null)
            : getDevPublishedMenu()
          : Promise.resolve(null);
        fresh.then((raw) => {
          const menu = normalizeMenuData(raw);
          if (active && menu) setMenuData({ ...inMemory, ...menu });
        }).catch(() => { if (active) setStale(true); }).finally(() => { if (active) setRefreshing(false); });
      }
      if (fonditaId) {
        loadCarta(fonditaId)
          .then((raw) => { if (active) setSavedCarta(normalizeMenuData(raw)); })
          .catch(() => { if (active) setStale(true); })
          .finally(() => { if (active) setCartaRead(true); });
      } else setCartaRead(true);
      return () => {
        active = false;
      };
    }, [attempt])
  );

  const { sections, carta, menuPrices, priceLabel, priceName } = posterFromMenu(menuData, savedCarta);
  // La fecha es la del menú (hora de Ciudad de México), no la del teléfono al compartirlo.
  // «Lunes, 28 de diciembre», como en Hoy: la primera en mayúscula, nunca todo en mayúsculas.
  const menuDate = menuData?.localFecha ?? localMenuDate();
  const day = new Date(`${menuDate}T12:00:00-06:00`)
    .toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' });
  const fecha = day.charAt(0).toLocaleUpperCase('es-MX') + day.slice(1);

  // Desde Menús o desde tu ficha: vuelve a donde estabas.
  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/historial');
  }, []);

  // Tu propia ficha es la pestaña «Mi Patio».
  const handleOpenProfile = useCallback(() => openTab('/mi-patio'), [openTab]);

  const handleShare = useCallback(async () => {
    if (!patioId) return;
    const url = `patio://patio/${patioId}`;
    await Share.share({
      title: `${businessName} en Patio`,
      message: `${businessName}\nMira el menú publicado en Patio:\n${url}`,
      url,
    });
  }, [businessName, patioId]);

  return {
    loading: sections.length === 0 && !stale && (!menuRead || !cartaRead),
    refreshing,
    stale,
    retry,
    businessName,
    fecha,
    menuDate,
    handleBack,
    handleOpenProfile,
    handleShare,
    patioId,
    priceLabel,
    priceName,
    menuPrices,
    sections,
    carta,
  };
}
