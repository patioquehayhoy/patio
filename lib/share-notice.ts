import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

import { track } from './analytics';

type SharedNotice = { placeId: string; placeName: string; body: string; image?: string | null; noticeId?: string };

// La imagen se baja una vez a la caché para pasarla como archivo (WhatsApp, Instagram).
async function localImage(image: string, noticeId?: string): Promise<string> {
  if (!/^https?:/.test(image)) return image;
  const name = `aviso-${(noticeId ?? String(Date.now())).replace(/[^0-9a-z-]/gi, '')}.jpg`;
  const file = await File.downloadFileAsync(image, new File(Paths.cache, name), { idempotent: true });
  return file.uri;
}

/**
 * Compartir un aviso especial como se comparte un post: la imagen de la marca (si tiene)
 * con el texto y el enlace al lugar. En iOS van juntos; Android solo deja mandar la
 * imagen como archivo, así que ahí va la imagen sola.
 */
export async function shareNotice(notice: SharedNotice): Promise<void> {
  track('notice_shared', { negocio_id: notice.placeId, image: !!notice.image });
  const placeUrl = `patio://patio/${notice.placeId}`;
  const message = `${notice.placeName}: ${notice.body}\n\nVer en Patio:\n${placeUrl}`;
  try {
    if (notice.image && Platform.OS !== 'web') {
      const uri = await localImage(notice.image, notice.noticeId);
      if (Platform.OS === 'ios') {
        await Share.share({ url: uri, message });
        return;
      }
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: notice.placeName });
        return;
      }
    }
  } catch {
    // Sin la imagen (sin red, por ejemplo) se comparte el texto.
  }
  await Share.share({ title: `${notice.placeName} en Patio`, message, url: placeUrl }).catch(() => undefined);
}
