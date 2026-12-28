// La reseña a medio escribir se queda en el teléfono, una por lugar y por cuenta, y vuelve al
// reabrir. Publicarla la borra (auditoría sin red, 28 dic 2026: M10).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import { activeLocalAccount } from '@/lib/account-storage';
import type { SpendBucket } from '@/lib/spend';

export type ReviewDraft = {
  stars: number;
  selected: string[];
  note: string;
  spend: SpendBucket | null;
  photos: { uri: string; dish?: string }[];
};

const KEY = '@patio_review_drafts';
const KEEP_MS = 30 * 24 * 60 * 60_000;

let queue: Promise<unknown> = Promise.resolve();
function serial<T>(run: () => Promise<T>): Promise<T> {
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}

type Stored = Record<string, ReviewDraft & { at: number }>;

async function readAll(): Promise<Stored> {
  try {
    const all: unknown = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
    if (!all || typeof all !== 'object') return {};
    return Object.fromEntries(Object.entries(all as Stored).filter(([, draft]) => Date.now() - draft.at < KEEP_MS));
  } catch {
    return {};
  }
}

const keyFor = (account: string | null, placeId: string) => `${account ?? 'guest'}:${placeId}`;

/** El teléfono puede haber borrado una foto que solo estaba de paso. */
async function stillThere(uri: string): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  try { return (await FileSystem.getInfoAsync(uri)).exists; } catch { return false; }
}

export function loadReviewDraft(placeId: string): Promise<ReviewDraft | null> {
  return serial(async () => {
    const all = await readAll();
    // Lo escrito antes de entrar a la cuenta sigue siendo tuyo.
    const draft = all[keyFor(await activeLocalAccount(), placeId)] ?? all[keyFor(null, placeId)];
    if (!draft) return null;
    const there = await Promise.all(draft.photos.map((photo) => stillThere(photo.uri)));
    return { ...draft, photos: draft.photos.filter((_, index) => there[index]) };
  });
}

/** `null` lo borra. */
export function saveReviewDraft(placeId: string, draft: ReviewDraft | null): Promise<void> {
  return serial(async () => {
    const all = await readAll();
    const account = await activeLocalAccount();
    const key = keyFor(account, placeId);
    if (!draft && !all[key] && !all[keyFor(null, placeId)]) return;
    delete all[key];
    delete all[keyFor(null, placeId)];
    if (draft) all[key] = { ...draft, at: Date.now() };
    await AsyncStorage.setItem(KEY, JSON.stringify(all));
  });
}
