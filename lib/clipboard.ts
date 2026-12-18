import { Share } from 'react-native';

// Copiar un texto. expo-clipboard llega con el build del 17 dic 2026; en una app de desarrollo más
// vieja su pieza nativa no existe y `require` truena, así que se pide al tocar y, sin ella, se abre
// la hoja de compartir, que también trae «Copiar».
export async function copyText(text: string): Promise<'copied' | 'shared'> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- pieza nativa opcional en builds viejos
    const Clipboard = require('expo-clipboard') as typeof import('expo-clipboard');
    await Clipboard.setStringAsync(text);
    return 'copied';
  } catch {
    await Share.share({ message: text });
    return 'shared';
  }
}
