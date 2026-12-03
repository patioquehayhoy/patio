import AsyncStorage from '@react-native-async-storage/async-storage';

import { withStorageLock } from './storage-queue';
import { supabase } from '@/lib/supabase';

// «Me gusta» en el aviso especial (migración 20261203120000). Como el de los platillos
// (lib/dish-likes.ts): responde al instante y se guarda en el teléfono aunque no haya
// cuenta; con cuenta, además cuenta en el servidor para el negocio.
const KEY = '@patio_notice_likes';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Los avisos duran 24 horas: se recuerdan los últimos y los viejos se van solos.
const KEEP = 200;

export async function getLikedNotices(): Promise<Set<string>> {
  const raw = await AsyncStorage.getItem(KEY).catch(() => null);
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

/** Da o quita el «me gusta». Devuelve false si el servidor no lo guardó (con cuenta). */
export async function setNoticeLike(noticeId: string, like: boolean): Promise<boolean> {
  await withStorageLock(KEY, async () => {
    const liked = await getLikedNotices();
    liked.delete(noticeId);
    if (like) liked.add(noticeId);
    await AsyncStorage.setItem(KEY, JSON.stringify([...liked].slice(-KEEP)));
  });
  if (!UUID.test(noticeId)) return true;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return true;
  const { error } = like
    ? await supabase.from('notice_likes').upsert({ notice_id: noticeId, user_id: data.user.id }, { ignoreDuplicates: true })
    : await supabase.from('notice_likes').delete().eq('notice_id', noticeId).eq('user_id', data.user.id);
  return !error;
}
