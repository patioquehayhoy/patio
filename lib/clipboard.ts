import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform, Share, TurboModuleRegistry } from 'react-native';

type CoreClipboard = { setString(text: string): void };

// Copiar un texto, siempre ahí mismo: el botón dice «Copiado» y nada se abre (Parco, 18 dic 2026).
// expo-clipboard llega con el próximo build; en una app de desarrollo más vieja se usa el
// portapapeles que React Native todavía trae. Se pregunta antes de pedir cada pieza: con
// `require` a secas, aunque el error se atrapara, la app de desarrollo lo enseñaba en rojo.
// Solo si no hubiera ninguno se abre la hoja de compartir, que también trae «Copiar».
export async function copyText(text: string): Promise<'copied' | 'shared'> {
  if (requireOptionalNativeModule('ExpoClipboard')) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- pieza nativa opcional en builds viejos
      const Clipboard = require('expo-clipboard') as typeof import('expo-clipboard');
      await Clipboard.setStringAsync(text);
      return 'copied';
    } catch {
      // Sigue con el de React Native.
    }
  }
  try {
    const core = TurboModuleRegistry.get<CoreClipboard & import('react-native').TurboModule>('Clipboard');
    if (core) { core.setString(text); return 'copied'; }
  } catch {
    // Sigue con compartir.
  }
  await Share.share({ message: text });
  return 'shared';
}

/**
 * Android 13 o más ya avisa solo al copiar (su burbuja abajo, con lo copiado): Android pide no
 * repetirlo con un aviso propio («we strongly recommend removing toasts or snackbars shown after
 * an in-app copy for Android 13 and higher», Copy and paste). iPhone no avisa nada.
 */
export function systemConfirmsCopy(): boolean {
  return Platform.OS === 'android' && Number(Platform.Version) >= 33;
}
