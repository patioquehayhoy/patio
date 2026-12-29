import * as Font from 'expo-font';
import { Platform, TurboModuleRegistry, type TurboModule } from 'react-native';

import { Fonts } from '@/lib/theme';

// Solo en desarrollo (Parco, 3 dic 2026: «verla tal cual»). Las fuentes de prueba de
// Pangram Pangram viven en assets/fonts/prueba, fuera de git y de los builds: son de uso
// personal y no se pueden distribuir. Importarlas rompía el build de Android en una máquina
// sin ellas (29 oct), así que se piden al servidor de desarrollo que ya sirve la app. Si no
// están o tardan, la app sigue con la letra del sistema y sus pesos (components/app-text).
// Con las licencias, los archivos entran a assets/fonts y se cargan en app/_layout como
// cualquier fuente; esto se borra.
const FILES: Record<string, string> = {
  [Fonts.editorial]: 'EditorialNew-Regular.ttf',
  [Fonts.editorialItalic]: 'EditorialNew-Italic.ttf',
  [Fonts.text]: 'NeueMontreal-Regular.otf',
  [Fonts.textSemibold]: 'NeueMontreal-Semibold.otf',
};

// El módulo nativo que dice de dónde vino el código de la app (el mismo que lee React Native
// para sus herramientas). Se lee por la API pública: importar el archivo interno de React
// Native mostraba un aviso amarillo en cada recarga (3 dic 2026).
interface SourceCode extends TurboModule {
  getConstants(): { scriptURL: string };
}

function devServer(): string | null {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : `${window.location.origin}/`;
  try {
    const scriptURL = TurboModuleRegistry.get<SourceCode>('SourceCode')?.getConstants().scriptURL ?? '';
    return scriptURL.match(/^https?:\/\/.*?\//)?.[0] ?? null;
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
