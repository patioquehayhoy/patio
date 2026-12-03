import * as Font from 'expo-font';
import { Platform } from 'react-native';

import { Fonts } from '@/lib/theme';

// Solo en desarrollo (Parco, 3 dic 2026: «verla tal cual»). Las fuentes de prueba de
// Pangram Pangram viven en assets/fonts/prueba, fuera de git y de los builds: son de uso
// personal y no se pueden distribuir. Importarlas rompía el build de Android en una máquina
// sin ellas (29 oct), así que se piden al servidor de desarrollo que ya sirve la app. Si no
// están o tardan, la app sigue con la letra del sistema y sus pesos (components/app-text).
// Con las licencias, los archivos entran a assets/fonts y se cargan en app/_layout como
// cualquier fuente; esto se borra.
const FILES: Record<string, string> = {
  [Fonts.brand]: 'Monument-Black.otf',
  [Fonts.text]: 'NeueMontreal-Regular.otf',
  [Fonts.textSemibold]: 'NeueMontreal-Semibold.otf',
};

function devServer(): string | null {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : `${window.location.origin}/`;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const info = (require('react-native/Libraries/Core/Devtools/getDevServer').default as () => { url: string; bundleLoadedFromServer: boolean })();
    return info.bundleLoadedFromServer ? info.url : null;
  } catch {
    return null;
  }
}

/** Antes de dibujar el primer texto; nunca espera más de `timeoutMs`. Fuera de desarrollo, nada. */
export async function loadDevFonts(timeoutMs = 4000) {
  if (!__DEV__) return;
  const server = devServer();
  if (!server) return;
  const sources = Object.fromEntries(Object.entries(FILES).map(([family, file]) => [
    family,
    `${server}assets/?unstable_path=${encodeURIComponent(`./assets/fonts/prueba/${file}`)}&platform=${Platform.OS}`,
  ]));
  await Promise.race([
    Font.loadAsync(sources).catch(() => {}),
    new Promise((done) => setTimeout(done, timeoutMs)),
  ]);
}
