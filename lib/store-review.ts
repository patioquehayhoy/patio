import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { track } from './analytics';
import { isFlagOn } from './flags';

// Calificar Patio en la tienda (16 dic 2026). Con las reglas que obligan a toda app de las tiendas,
// Airbnb y Uber incluidas (docs/CRECIMIENTO_2026-12-16.md, «H»): solo la hoja del sistema, justo después de
// algo logrado y contento, nunca al abrir ni a media tarea, sin preguntar antes «¿te gusta Patio?»
// (Google lo prohíbe) y con una o dos semanas entre una vez y otra (iOS, además, máximo tres al
// año). Dos momentos, una vez cada uno: una reseña de 4 o 5 estrellas desde la segunda (la primera
// ya ofrece «Tus visitas» y no se enciman) y el tercer día con menú publicado. Interruptor
// `calificar_app`.

type StoreReviewModule = typeof import('expo-store-review');
type Moment = 'resenas' | 'menus';
type Milestones = { resenas: number; menus: string[]; asked: Moment[]; last?: string };

const KEY = '@patio_store_review';
// «Al menos una o dos semanas entre una vez y otra» (Apple, Ratings and reviews).
const GAP_MS = 14 * 86_400_000;
/** Lo que necesita una reseña para que la persona esté contenta al preguntarle. */
export const HAPPY_STARS = 4;

function storeReview(): StoreReviewModule | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-store-review') as StoreReviewModule;
  } catch {
    return null;
  }
}

async function read(): Promise<Milestones> {
  try {
    const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') as Partial<Milestones>;
    return {
      resenas: Number(saved.resenas) || 0,
      menus: Array.isArray(saved.menus) ? saved.menus.filter((day) => typeof day === 'string') : [],
      asked: Array.isArray(saved.asked) ? saved.asked.filter((moment): moment is Moment => moment === 'resenas' || moment === 'menus') : [],
      ...(typeof saved.last === 'string' ? { last: saved.last } : {}),
    };
  } catch {
    return { resenas: 0, menus: [], asked: [] };
  }
}

async function ask(moment: Moment, milestones: Milestones): Promise<void> {
  if (milestones.asked.includes(moment) || !isFlagOn('calificar_app')) return;
  // Preguntó hace menos de dos semanas: espera al siguiente momento.
  if (milestones.last && Date.now() - Date.parse(milestones.last) < GAP_MS) return;
  const module = storeReview();
  if (!module || !(await module.isAvailableAsync().catch(() => false))) return;
  await AsyncStorage.setItem(KEY, JSON.stringify({ ...milestones, asked: [...milestones.asked, moment], last: new Date().toISOString() }));
  track('review_prompt', { moment });
  await module.requestReview().catch(() => {});
}

/** Después de publicar una reseña: pregunta si le fue bien (4 o 5 estrellas), desde la segunda. */
export async function afterReviewPublished(stars: number): Promise<void> {
  const milestones = await read();
  const next = { ...milestones, resenas: milestones.resenas + 1 };
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  if (next.resenas >= 2 && stars >= HAPPY_STARS) await ask('resenas', next);
}

/** Después de publicar (o programar) el menú de un día: cuenta días distintos. */
export async function afterMenuPublished(day: string): Promise<void> {
  const milestones = await read();
  const next = { ...milestones, menus: milestones.menus.includes(day) ? milestones.menus : [...milestones.menus, day].slice(-7) };
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  if (next.menus.length >= 3) await ask('menus', next);
}
