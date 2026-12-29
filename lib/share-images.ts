import * as Sharing from 'expo-sharing';

// Compartir las hojas del menú (28 dic 2026): todas de una vez, como un álbum en WhatsApp. Lo hace
// react-native-share, que es nativo y llega con el siguiente build; en una app que todavía no lo
// trae, se comparte una hoja tras otra.

type MultiShare = { open(options: { urls: string[]; type: string; failOnCancel: boolean; title?: string }): Promise<unknown> };

function multiShare(): MultiShare | null {
  try {
    // Sin el módulo nativo, cargarlo truena: se queda en null.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('react-native-share') as { default: MultiShare }).default;
  } catch {
    return null;
  }
}

/** `false` si este teléfono no puede compartir archivos (web). */
export async function shareImages(uris: string[], title: string): Promise<boolean> {
  if (uris.length > 1) {
    const multi = multiShare();
    if (multi) {
      try {
        await multi.open({ urls: uris, type: 'image/jpeg', failOnCancel: false, title });
        return true;
      } catch {
        // Si no pudo abrir, una por una.
      }
    }
  }
  if (!(await Sharing.isAvailableAsync())) return false;
  for (const uri of uris) await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: title });
  return true;
}
