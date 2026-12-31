import Constants from 'expo-constants';
import { DevSettings } from 'react-native';
import { isNewBusinessDemo, setNewBusinessDemo } from '@/lib/dev-new-business';
import { isNewFoodieDemo, setNewFoodieDemo } from '@/lib/dev-new-foodie';
import { router } from 'expo-router';
import { Alert, StyleSheet, Text } from 'react-native';

import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { ToggleSwitch } from '@/components/toggle-switch';
import { setGlow, useGlowChoice } from '@/lib/glow';
import { signOutAccount } from '@/lib/account-session';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ONBOARDING_DONE_KEY, saveUserRole } from '@/lib/entry-flow';
import { resetTo } from '@/lib/navigation';
import type { SettingsState } from '@/lib/settings-state';
import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Ajustes en un solo nivel, al final de Perfil, como Claude y la mayoría de
// apps: Perfil → Notificaciones, nunca Perfil → Ajustes → Notificaciones.
// Lo comparten los dos roles; lo que casi nadie usa queda al final. La sesión llega con lo demás de
// Ajustes (`useSettings`, lib/settings-state.ts): «Tu cuenta» ya no aparece después.
export function AccountSettings({ role, state }: { role: 'foodie' | 'fondero'; state: Pick<SettingsState, 'hasSession' | 'email'> }) {
  const fondero = role === 'fondero';
  const { theme, toggleTheme } = useTheme();
  const glow = useGlowChoice();
  const sc = settingsColors(theme);
  const { hasSession, email } = state;

  const signOut = async () => {
    try {
      await signOutAccount();
      // Lo de abajo era de la sesión que se cerró: la app vuelve a empezar desde su entrada.
      resetTo('/');
    } catch {
      Alert.alert(noWidow('No pudimos cerrar sesión'), noWidow('Inténtalo otra vez. Tus datos siguen guardados.'));
    }
  };

  const switchToFoodie = async () => {
    await saveUserRole('foodie').catch(() => {});
    // El Mapa queda solo como raíz: lo de abajo era del negocio.
    resetTo('/explorar');
  };

  return (
    <>
      <SettingsGroup c={sc} label="Preferencias">
        <SettingsRow
          c={sc}
          icon="notifications-outline"
          title="Notificaciones"
          sub={fondero ? 'Reseñas, respuestas y recordatorio' : 'Menú de hoy, comentarios y recordatorio'}
          onPress={() => router.push({ pathname: '/avisos', params: { role } })}
        />
        <SettingsRow c={sc} icon={theme.isDark ? 'moon' : 'sunny-outline'} title="Apariencia" sub={theme.isDark ? 'Oscura' : 'Clara'} trailing={<ToggleSwitch value={theme.isDark} onValueChange={toggleTheme} accessibilityLabel="Modo oscuro" />} />
        {/* El brillo de atrás solo existe en oscuro (lib/glow.ts). */}
        {theme.isDark && (
          <SettingsRow c={sc} icon="sparkles-outline" title="Brillo" sub="Una luz suave detrás de las cajas"
            trailing={<ToggleSwitch value={glow} onValueChange={(value) => { void setGlow(value); }} accessibilityLabel="Brillo" />} />
        )}
        {/* Solo en desarrollo: ver la app como un negocio recién dado de alta (Parco, 28 dic 2026). */}
        {__DEV__ && fondero && (
          <SettingsRow c={sc} icon="construct-outline" title="Negocio nuevo" sub="Desarrollo: la app como el primer día"
            trailing={<ToggleSwitch value={isNewBusinessDemo()} accessibilityLabel="Negocio nuevo"
              onValueChange={(value) => { void setNewBusinessDemo(value).then(() => DevSettings.reload()); }} />} />
        )}
        {__DEV__ && !fondero && (
          <SettingsRow c={sc} icon="construct-outline" title="Comensal nuevo" sub="Desarrollo: la app como el primer día"
            trailing={<ToggleSwitch value={isNewFoodieDemo()} accessibilityLabel="Comensal nuevo"
              onValueChange={(value) => { void setNewFoodieDemo(value).then(() => DevSettings.reload()); }} />} />
        )}
      </SettingsGroup>

      <SettingsGroup c={sc} label="Ayuda">
        <SettingsRow c={sc} icon="chatbubble-outline" title="Ayuda y soporte" onPress={() => router.push({ pathname: '/soporte', params: { role } })} />
        <SettingsRow c={sc} icon="sparkles-outline" title="Nuestro manifiesto" onPress={() => router.push('/manifiesto')} />
      </SettingsGroup>

      {/* Tu cuenta (5 dic 2026): el correo, las cuentas bloqueadas (bloquear vive en el
          ••• de cada perfil y reseña, Apple 1.2) y, al final, «Eliminar cuenta». */}
      {(fondero || hasSession) && <SettingsGroup c={sc}>
        {hasSession && <SettingsRow c={sc} icon="person-circle-outline" title="Tu cuenta" sub={email ?? undefined} onPress={() => router.push('/tu-cuenta')} />}
        {fondero && <SettingsRow c={sc} icon="repeat-outline" title="Cambiar a tu perfil" onPress={switchToFoodie} />}
        <SettingsRow c={sc} icon="log-out-outline" title="Cerrar sesión" onPress={signOut} />
      </SettingsGroup>}

      {/* Solo en desarrollo: recorrer la bienvenida y el alta con botones reales. */}
      {__DEV__ && <SettingsGroup c={sc} label="Desarrollo">
        <SettingsRow c={sc} icon="play-circle-outline" title="Ver bienvenida otra vez" onPress={() => {
          void AsyncStorage.removeItem(ONBOARDING_DONE_KEY).catch(() => {}).then(() => resetTo('/entrada'));
        }} />
        {fondero && <SettingsRow c={sc} icon="storefront-outline" title="Ver alta del negocio" sub="Sin guardar cambios" onPress={() => router.push({ pathname: '/patio-smart', params: { preview: '1' } })} />}
      </SettingsGroup>}

      <Text style={[s.footer, { color: theme.textMute }]} allowFontScaling={true}>
        {noWidow(`Patio · v${Constants.expoConfig?.version ?? '1.0.0'} · CDMX`)}
      </Text>
    </>
  );
}

const s = StyleSheet.create({
  footer: { ...Type.caption, marginTop: 24, textAlign: 'center' },
});
