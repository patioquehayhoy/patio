import { router, usePathname } from 'expo-router';
import { BlurView } from 'expo-blur';
import { BottomContentFade } from '@/components/bottom-content-fade';
import { PatioGiros } from '@/components/business-category-icon';
import { Edge } from '@/components/edge';
import type { PatioGiroGlyph } from '@/lib/business-category-icons';
import { Animated, Keyboard, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActionSheet } from '@/components/action-sheet';

import { hasUnseenActivity, hasUnseenFoodieActivity } from '@/lib/activity-feed';
import { iconCentering } from '@/lib/icon-optics';
import { getFonditaId } from '@/lib/menu-store';
import { useTheme, type Theme } from '@/lib/theme';
import { useTabBarTranslate } from '@/lib/tab-bar-visibility';
import { BOTTOM_TAB_HEIGHT, bottomTabOffset } from '@/lib/layout-metrics';
import { floatingSurfaceShadow } from '@/lib/surface-styles';
import { hasLatestMenu, openLatestMenu } from '@/lib/controllers/useMenuHistoryController';

// Destinos raíz por tarea, con la Ley de Jakob (Nielsen): inicio a la
// izquierda y Perfil (o Mi Patio) a la derecha, como en las apps que la gente ya usa.
// Modo negocio (1 dic 2026, docs/NAVEGACION_NEGOCIO_2026-12-01.md): el mismo
// esqueleto que el comensal, Hoy · Menús · Mi Patio; Actividad y Ajustes van
// arriba en Mi Patio (campana y engrane). «Crear» no es pestaña (Apple: las
// pestañas navegan, no hacen): es un botón aparte, a la derecha de la barra,
// de vidrio y con relieve, como la búsqueda aparte de iOS 26 (Parco: «el + abajo»).

type Tab = {
  path: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  selectedIcon: keyof typeof Ionicons.glyphMap;
  /** Ícono propio (glifo de PatioGiros) en lugar de Ionicons. */
  image?: { off: PatioGiroGlyph; on: PatioGiroGlyph };
};

// Mi Patio: puestito con piso, a propósito ambiguo entre puesto y local.
// Fuente en assets/icons/mi-patio*.svg (retícula de Ionicons, trazo 32).
const MI_PATIO_IMAGE: { off: PatioGiroGlyph; on: PatioGiroGlyph } = {
  off: 'patio-mipatio',
  on: 'patio-mipatiofilled',
};

const FOODIE_TABS: Tab[] = [
  { path: '/explorar',  label: 'Mapa',      icon: 'map-outline',      selectedIcon: 'map' },
  // «Hoy», como Instagram (17 dic 2026): solo en desarrollo, para verla en el teléfono antes
  // de decidir; va después del lanzamiento (app/lo-de-hoy.tsx).
  ...(__DEV__ ? [{ path: '/lo-de-hoy', label: 'Hoy', icon: 'today-outline', selectedIcon: 'today' } as Tab] : []),
  { path: '/favoritos', label: 'Patios', icon: 'storefront-outline', selectedIcon: 'storefront', image: MI_PATIO_IMAGE },
  { path: '/cuenta',    label: 'Perfil',    icon: 'person-outline',   selectedIcon: 'person' },
];

const FONDERO_TABS: Tab[] = [
  // «Hoy» (Jev, 24 negocios, 1 dic: 45–60 % en claridad, ganas y cómo hablan; «Mi día» segundo).
  { path: '/hoy',       label: 'Hoy',       icon: 'today-outline',  selectedIcon: 'today' },
  { path: '/historial', label: 'Menús',     icon: 'book-outline',   selectedIcon: 'book' },
  { path: '/mi-patio',  label: 'Mi Patio',  icon: 'storefront-outline', selectedIcon: 'storefront', image: MI_PATIO_IMAGE },
];

export function BottomTabBar({ variant = 'fondero', fade = true, lit = false, light }: { variant?: 'foodie' | 'fondero'; fade?: boolean; lit?: boolean; light?: Animated.AnimatedInterpolation<number> } = {}) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { translateY, reveal } = useTabBarTranslate();
  const createRef = useRef<View>(null);
  const [creating, setCreating] = useState(false);
  useEffect(() => {
    reveal();
  }, [pathname, reveal]);
  // Si hay un menú del que partir: se sabe antes de tocar el «+» y se pone al día en cada
  // pantalla (publicar o borrar lo cambia). Sin ninguno, «Menú nuevo» en vez de «Parte del último».
  const [hasLast, setHasLast] = useState<boolean | null>(null);
  useEffect(() => {
    if (variant !== 'fondero') return;
    let active = true;
    hasLatestMenu().then((value) => { if (active) setHasLast(value); }).catch(() => {});
    return () => { active = false; };
  }, [pathname, variant]);

  // Punto de "hay algo nuevo" en Actividad — no hay push todavía (ver
  // docs/TASKS.md), así que esto es lo único que avisa sin tener que entrar
  // a revisar. Se recalcula cada vez que se aterriza en cualquier pantalla
  // Fondero; se limpia cuando resenas.tsx marca la visita (markActivitySeen).
  const [hasUnseen, setHasUnseen] = useState(false);
  useEffect(() => {
    if (variant === 'fondero') {
      hasUnseenActivity(getFonditaId()).then(setHasUnseen).catch(() => {});
    } else {
      hasUnseenFoodieActivity().then(setHasUnseen).catch(() => {});
    }
  }, [variant, pathname]);
  // El COLOR de la barra sigue el tema real de la app (claro/oscuro), no el rol.
  // Antes usaba `variant === 'fondero'` → en modo oscuro + pantalla Foodie la barra
  // salía blanca. `variant` ahora SOLO decide qué tabs se muestran.
  const isDark = theme.isDark;
  const tabs = variant === 'foodie' ? FOODIE_TABS : FONDERO_TABS;
  return (
    <Animated.View pointerEvents="box-none" style={[styles.wrap, { bottom: bottomTabOffset(insets.bottom) }, translateY ? { transform: [{ translateY }] } : null]}>
      {/* Desvanece listas que pasan bajo la barra. Sobre el mapa no va: el mapa
          llega hasta el borde, como en Apple Maps. */}
      {fade && <BottomContentFade height={BOTTOM_TAB_HEIGHT + bottomTabOffset(insets.bottom) + 16} bottom={-bottomTabOffset(insets.bottom)} lit={lit} light={light} />}
      <View style={styles.row}>
      <View style={styles.pill} accessibilityRole="tablist">
        <BlurView
          intensity={isDark ? 16 : 20}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        {tabs.map(({ path, label, icon, selectedIcon, image }) => {
          const active = pathname === path || (variant === 'foodie' && path === '/cuenta' && pathname === '/notificaciones');
          // El punto de novedades va en la pestaña que trae la campana: Perfil o Mi Patio.
          const hasNews = hasUnseen && !active && (
            (variant === 'fondero' && path === '/mi-patio') ||
            (variant === 'foodie' && path === '/cuenta')
          );
          const onTabPress = () => {
            Keyboard.dismiss();
            // Reemplazar la ruta activa puede remontar la pantalla en Expo Router
            // y reiniciar scroll, búsqueda y controles locales. Un segundo toque
            // sobre el tab seleccionado conserva exactamente el estado visible.
            if (active) return;
            reveal();
            router.replace(path as any);
          };
          return (
            <TouchableOpacity
              key={path}
              accessibilityRole="tab"
              accessibilityLabel={label}
              // Con letra de accesibilidad, mantener presionado la muestra en grande, como la barra de iOS.
              accessibilityShowsLargeContentViewer
              accessibilityLargeContentTitle={label}
              accessibilityState={{ selected: active }}
              accessibilityValue={hasNews ? { text: 'Novedades' } : undefined}
              style={[styles.tab, active && styles.tabOn]}
              activeOpacity={0.7}
              hitSlop={{ top: 4, bottom: 4, left: 0, right: 0 }}
              onPress={onTabPress}>
              <View style={styles.icon} pointerEvents="none">
                {image
                  ? <PatioGiros name={active ? image.on : image.off} size={22} color={active ? theme.accent : theme.textSecondary} />
                  : <Ionicons name={active ? selectedIcon : icon} size={22} color={active ? theme.accent : theme.textSecondary} style={iconCentering(active ? selectedIcon : icon, 22)} />}
                {hasNews && <View style={styles.dot} />}
              </View>
              <Text style={[styles.label, { color: active ? theme.accent : theme.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.15}>{label}</Text>
            </TouchableOpacity>
          );
        })}
        <Edge radius={BOTTOM_TAB_HEIGHT / 2} />
      </View>
      {variant === 'fondero' && (
        // El «+» abre el menú anclado de siempre (20 dic 2026, docs/HOY_NEGOCIO_2026-12-20.md):
        // menú de hoy (parte del último, `openLatestMenu`, 21 dic), foto del menú, aviso y
        // promoción. Sin pantalla de en medio.
        <TouchableOpacity
          ref={createRef}
          style={styles.create}
          activeOpacity={0.7}
          onPress={() => { Keyboard.dismiss(); setCreating(true); }}
          accessibilityRole="button"
          accessibilityLabel={`Crear: ${hasLast === false ? 'menú nuevo' : 'menú de hoy'}, foto del menú, aviso o promoción`}>
          {/* El vidrio se recorta adentro; la sombra queda afuera para que se vea el relieve. */}
          <View style={styles.createGlass} pointerEvents="none">
            <BlurView intensity={isDark ? 16 : 20} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          </View>
          <Ionicons name="add" size={32} color={theme.accent} style={iconCentering('add', 32)} />
          <Edge radius={BOTTOM_TAB_HEIGHT / 2} />
        </TouchableOpacity>
      )}
      </View>
      {variant === 'fondero' && (
        <ActionSheet
          visible={creating}
          anchorRef={createRef}
          onDismiss={() => setCreating(false)}
          options={[
            hasLast === false
              ? { label: 'Menú nuevo', sectionLabel: 'Menú', description: 'Platillo por platillo', icon: 'create-outline', afterDismiss: true, onPress: () => openLatestMenu() }
              : { label: 'Menú de hoy', sectionLabel: 'Menú', description: 'Parte del último', icon: 'copy-outline', afterDismiss: true, onPress: () => openLatestMenu() },
            { label: 'Foto del menú', description: 'Patio lo escribe', icon: 'camera-outline', afterDismiss: true, onPress: () => router.push({ pathname: '/foto-menu', params: { source: 'camera' } }) },
            { label: 'Aviso', icon: 'notifications-outline', sectionLabel: 'Avisos', afterDismiss: true, onPress: () => router.push('/avisar') },
            { label: 'Promoción', icon: 'megaphone-outline', afterDismiss: true, onPress: () => router.push('/aviso-especial') },
          ]}
        />
      )}
    </Animated.View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 100 },
  // La barra y, en el negocio, «Crear» a su lado: el par queda centrado, a 8 uno del otro.
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: BOTTOM_TAB_HEIGHT / 2, borderCurve: 'continuous',
    height: BOTTOM_TAB_HEIGHT,
    backgroundColor: t.glass,
    overflow: 'hidden',
    ...floatingSurfaceShadow(t.isDark),
  },
  // «Crear»: un círculo del alto de la barra, del mismo vidrio y con la misma sombra
  // (relieve), con el «+» en acento: lo que se toca para hacer algo nuevo.
  create: {
    width: BOTTOM_TAB_HEIGHT,
    height: BOTTOM_TAB_HEIGHT,
    borderRadius: BOTTOM_TAB_HEIGHT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.glass,
    ...floatingSurfaceShadow(t.isDark),
  },
  createGlass: { ...StyleSheet.absoluteFillObject, borderRadius: BOTTOM_TAB_HEIGHT / 2, overflow: 'hidden' },
  // La pestaña elegida va sobre una cápsula gris, a 4 de la barra por los cuatro lados
  // y con su misma curva, como en iOS.
  // Mínimo 58; una palabra larga («Actividad», letra más grande) ensancha la cápsula
  // con 6 de aire a cada lado: el texto nunca se sale de ella (Parco, 1 dic 2026).
  tab: {
    minWidth: 58,
    paddingHorizontal: 6,
    height: BOTTOM_TAB_HEIGHT - 8,
    borderRadius: (BOTTOM_TAB_HEIGHT - 8) / 2, borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  tabOn: { backgroundColor: t.fill },
  icon: { width: 28, height: 24, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, lineHeight: 12, fontWeight: '700' },
  dot: { position: 'absolute', top: -1, right: -2, width: 7, height: 7, borderRadius: 4, backgroundColor: t.accent, borderColor: t.surface, borderWidth: StyleSheet.hairlineWidth },
});
