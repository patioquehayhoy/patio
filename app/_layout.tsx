import { PlusJakartaSans_800ExtraBold, useFonts } from '@expo-google-fonts/plus-jakarta-sans';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import * as SplashScreen from 'expo-splash-screen';
import { router, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, LogBox, Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import { routeForNotification, type NotificationRoute } from '@/lib/notification-routes';
import { ACTION_CLOSED_TODAY, ACTION_DAILY_AGAIN, ACTION_PRICES_SAME, registerReminderCategories, resumeDailyPublishReminder } from '@/lib/local-reminders';
import { confirmCartaPrices } from '@/lib/business-places';
import '@/lib/visits-task';
// Tu nombre público en memoria desde el arranque (ver lib/my-public-name.ts).
import '@/lib/my-public-name';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider, useTheme } from '@/lib/theme';
import { TabBarVisibilityProvider } from '@/lib/tab-bar-visibility';
import { PatioGiros } from '@/components/business-category-icon';
import { loadDevFonts } from '@/lib/dev-fonts';
import { loadNewBusinessDemo } from '@/lib/dev-new-business';
import { loadNewFoodieDemo } from '@/lib/dev-new-foodie';
import { FoodieFiltersProvider } from '@/lib/foodie-filters-context';
import { setAnalyticsRole, startAnalytics, track } from '@/lib/analytics';
import { getUserRole } from '@/lib/entry-flow';
import { onLocalAccountChange } from '@/lib/account-storage';
import { syncInBackground } from '@/lib/background-sync';
import { armLaunchFallback, launchReady, LAUNCH_PASSING, LAUNCH_WAITERS } from '@/lib/launch';
import { warmHeroPhotos } from '@/lib/hero-photos';
import { setPlacesListener } from '@/lib/patios';
import { warmPlaceTiles } from '@/lib/photo-prefetch';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Solo en desarrollo. React Native escucha el desplazamiento de las listas animadas
// (Animated.event) y, si una pantalla se cierra a medio rebote, iOS manda un último valor
// cuando ya nadie escucha. Es un aviso interno de React Native, no un error de Patio, y
// tapaba la barra de abajo con el aviso amarillo (Parco, 3 dic 2026).
LogBox.ignoreLogs(['Sending `onAnimatedValueUpdate` with no listeners registered.']);

// Las fotitos de los lugares bajan en cuanto llega la lista.
setPlacesListener(warmPlaceTiles);

// Botánicas de entrada/onboarding/acceso: precargarlas evita el flash negro
// del arranque (en dev los assets llegan por red desde Metro).
const HERO_ASSETS = [
  require('../assets/hero/botanica-1.jpg'),
  require('../assets/hero/botanica-2.jpg'),
  require('../assets/hero/botanica-3.jpg'),
  require('../assets/hero/botanica-5.jpg'),
  // La P de la bienvenida y del manifiesto: lista antes de abrirlos, así no llega después del texto.
  require('../assets/images/p-mark-blanco.png'),
  require('../assets/images/p-mark-negro.png'),
];

/**
 * Las pantallas con «‹» (Ajustes, Actividad y lo que se abre desde ellas) entran como en iOS:
 * desde la derecha, con el push del sistema (en iOS, `slide_from_right` es el de
 * UINavigationController; Apple no publica sus números). Con el desvanecido de las pestañas,
 * al tocar el engrane se veían las dos pantallas a la vez (QA de Parco, 22 dic 2026). Las
 * pestañas siguen con su desvanecido; personas y listas, con `PushScreen`.
 */
const PUSHED = [
  'ajustes', 'perfil', 'resenas', 'notificaciones', 'tu-cuenta', 'privacidad', 'eliminar-cuenta', 'plan',
  'equipo', 'registro-actividad', 'codigo', 'soporte', 'manifiesto', 'avisos', 'avisos-lugares',
  'perfil-editar', 'donde-vendes', 'tipo-lugar', 'historia-editar', 'perfil-comunidad', 'punto-editar', 'patio-smart', 'preview',
  'avisar', 'aviso-especial', 'comunidad-acceso', 'fondero-acceso',
] as const;
const PUSHED_OPTIONS = { headerShown: false, animation: 'slide_from_right' } as const;

function RootStack() {
  const { theme } = useTheme();
  const pathname = usePathname();
  const [pendingRoute, setPendingRoute] = useState<NotificationRoute | null>(null);

  useEffect(() => {
    if (!pendingRoute || LAUNCH_PASSING.includes(pathname)) return;
    router.push(pendingRoute as never);
    setPendingRoute(null);
  }, [pathname, pendingRoute]);

  // El arranque se queda hasta la primera pantalla de verdad (lib/launch): el Mapa y Hoy avisan
  // cuando están completos; las demás, en cuanto se dibujan.
  useEffect(() => {
    if (LAUNCH_PASSING.includes(pathname) || LAUNCH_WAITERS.includes(pathname)) return;
    launchReady();
  }, [pathname]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const refresh = (state: string) => {
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    };
    refresh(AppState.currentState);
    const subscription = AppState.addEventListener('change', refresh);
    return () => { subscription.remove(); supabase.auth.stopAutoRefresh(); };
  }, []);

  // Lo que se hizo sin red llega al servidor, y el teléfono queda registrado
  // para los avisos de la cuenta: al abrir, al volver y al entrar (lib/background-sync.ts).
  useEffect(() => {
    syncInBackground(true);
    const appState = AppState.addEventListener('change', (state) => { if (state === 'active') syncInBackground(); });
    const account = onLocalAccountChange(() => syncInBackground(true));
    return () => { appState.remove(); account(); };
  }, []);

  useEffect(() => {
    let Notifications: typeof import('expo-notifications') | null = null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      Notifications = require('expo-notifications') as typeof import('expo-notifications');
    } catch {
      return;
    }

    let lastOpened: string | null = null;
    const openResponse = (response: import('expo-notifications').NotificationResponse | null) => {
      const identifier = response?.notification.request.identifier;
      if (!identifier || identifier === lastOpened) return;
      // Botones del aviso de publicar: «Hoy no abro» abre «Avisar» con «Hoy no
      // abrimos» elegido; «Avísame a diario» vuelve al aviso diario.
      const action = response?.actionIdentifier;
      if (action === ACTION_DAILY_AGAIN) resumeDailyPublishReminder().catch(() => {});
      // «Siguen igual»: los precios de la carta quedan revisados hoy y se ve tu ficha.
      if (action === ACTION_PRICES_SAME) confirmCartaPrices().catch(() => {});
      const route: NotificationRoute | null = action === ACTION_CLOSED_TODAY
        ? { pathname: '/avisar', params: { tipo: 'closed', auto: '1' } }
        : action === ACTION_PRICES_SAME
          ? { pathname: '/mi-patio' }
          : routeForNotification(response?.notification.request.content.data);
      if (route) {
        lastOpened = identifier;
        const kind = response?.notification.request.content.data?.type;
        track('notification_open', { type: typeof kind === 'string' ? kind : action ?? 'otro' });
        setPendingRoute(route);
        Notifications?.clearLastNotificationResponseAsync().catch(() => {});
      }
    };

    registerReminderCategories().catch(() => {});
    // Covers a tap while Patio is foreground/background and a cold launch.
    const subscription = Notifications.addNotificationResponseReceivedListener(openResponse);
    Notifications.getLastNotificationResponseAsync().then(openResponse).catch(() => {});
    return () => subscription.remove();
  }, []);

  return (
    <>
      <Stack
        initialRouteName="index"
        screenOptions={{
          headerShown: true,
          animation: 'fade',
          animationDuration: 160,
          headerStyle: { backgroundColor: theme.bg },
          headerShadowVisible: false,
          headerTintColor: theme.text,
          contentStyle: { backgroundColor: theme.bg },
        }}>
        <Stack.Screen name="index" options={{ title: 'Login / Registro', headerShown: false, animation: 'none' }} />
        <Stack.Screen name="warmup" options={{ headerShown: false, animation: 'none' }} />
        <Stack.Screen name="entrada" options={{ headerShown: false }} />
        <Stack.Screen name="cuenta" options={{ headerShown: false }} />
        <Stack.Screen name="lo-de-hoy" options={{ headerShown: false }} />
        <Stack.Screen name="explorar" options={{ headerShown: false }} />
        {/* Perfil de otra persona y sus listas a pantalla completa (2 dic 2026, como la reseña):
            desde la ficha, una tarjeta encima de otra perdía el espacio de arriba. */}
        <Stack.Screen name="foodie/[id]" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="foodie/seguidores" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="foodie/publicaciones" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="coleccion-publica/[id]" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
        {/* Tu lista es una página (25 dic 2026): entra desde la derecha como la de alguien, y
            «Agregar lugares» sube desde abajo a pantalla completa, con «Listo». */}
        <Stack.Screen name="coleccion/[id]" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="historia/[id]" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="agregar-lugares/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        {/* Comentarios de un post: una hoja encima de lo que se comenta (ella misma sube y baja). */}
        <Stack.Screen name="aviso/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        {/* Personas que sigues (16 dic 2026): panel completo con ✕, como los comentarios. */}
        <Stack.Screen name="amigos" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="personas" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="invita/[code]" options={{ headerShown: false }} />
        <Stack.Screen name="comentarios/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="me-gusta" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="hoy" options={{ headerShown: false }} />
        <Stack.Screen name="favoritos" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="login-callback" options={{ headerShown: false }} />
        {/* «Crear» ocupa toda la pantalla (Parco, 24 nov): sin hoja que sube desde abajo. */}
        <Stack.Screen name="crear" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="foto-menu" options={{ headerShown: false }} />
        <Stack.Screen name="menu-editar" options={{ headerShown: false }} />
        <Stack.Screen name="historial" options={{ headerShown: false }} />
        <Stack.Screen name="patio/[id]" options={{ headerShown: false, presentation: 'transparentModal', animation: 'slide_from_bottom', animationDuration: 220, contentStyle: { backgroundColor: 'transparent' } }} />
        {/* La reseña ocupa toda la pantalla (Parco, 21 nov): sin hoja encima de la ficha. */}
        <Stack.Screen name="resena/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        {/* Lo que abre con «‹» entra desde la derecha y regresa a ella: el push del sistema. */}
        {PUSHED.map((name) => <Stack.Screen key={name} name={name} options={PUSHED_OPTIONS} />)}
      </Stack>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
    </>
  );
}

// Registro de uso (lib/analytics): arranca una vez, con el rol guardado.
function useAnalyticsStart() {
  useEffect(() => {
    startAnalytics();
    getUserRole().then((role) => {
      setAnalyticsRole(role === 'fondero' ? 'negocio' : 'comensal');
      track('app_open');
    }).catch(() => track('app_open'));
  }, []);
}

export default function RootLayout() {
  useAnalyticsStart();
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_800ExtraBold,
    ...MaterialCommunityIcons.font,
    ...PatioGiros.font,
  });
  const [herosLoaded, setHerosLoaded] = useState(false);
  // En desarrollo, Neue Montreal y Monument de prueba (lib/dev-fonts); antes del primer texto.
  const [devFontsTried, setDevFontsTried] = useState(false);

  useEffect(() => {
    // Si un asset falla, no bloquear el arranque.
    Asset.loadAsync(HERO_ASSETS).catch(() => {}).finally(() => setHerosLoaded(true));
    // «Negocio nuevo» y «Comensal nuevo» (solo desarrollo) se saben antes de la primera pantalla.
    loadNewBusinessDemo().catch(() => false).then(() => loadNewFoodieDemo()).catch(() => false).finally(() => {
      loadDevFonts().catch(() => {}).finally(() => setDevFontsTried(true));
      warmHeroPhotos();
    });
  }, []);

  // Con las letras listas, el arranque espera a la primera pantalla, hasta 1.5 s (lib/launch).
  useEffect(() => {
    if ((fontsLoaded || fontError) && herosLoaded && devFontsTried) armLaunchFallback();
  }, [fontError, fontsLoaded, herosLoaded, devFontsTried]);

  if ((!fontsLoaded && !fontError) || !herosLoaded || !devFontsTried) return null;

  return (
    <ThemeProvider>
      <TabBarVisibilityProvider>
        <FoodieFiltersProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <RootStack />
          </GestureHandlerRootView>
        </FoodieFiltersProvider>
      </TabBarVisibilityProvider>
    </ThemeProvider>
  );
}
