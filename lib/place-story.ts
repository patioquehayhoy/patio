import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import type { ImagePickerAsset } from 'expo-image-picker';

import { ownStoragePath } from './storage-path';
import { supabase } from './supabase';

/**
 * La historia del lugar (Parco y Jev, 28 dic 2026; docs/design/historia-del-lugar-2026-12-28.png):
 * una nota con fotos y, si el negocio quiere, sus años como subtítulos («1998», «2009»). Jev: la
 * nota da menos flojera de llenar (97 %) y más ganas de ir (74 %); los años la dejan recorrer
 * como la opción por años (60 % la lee con más gusto). Se abre desde «Abrió en» de la ficha.
 * Migración 20261228190000.
 */
export type StoryBlock =
  | { t: 'anio'; v: string }
  | { t: 'texto'; v: string }
  | { t: 'foto'; url: string };

export const STORY_TEXT_MAX = 2000;
export const STORY_BLOCKS_MAX = 30;
// Seis fotos de unos 150 KB: la historia entera pesa menos de 1 MB (28 dic 2026).
export const STORY_PHOTOS_MAX = 6;
export const STORY_TOTAL_MAX = 8000;
// Como las fotos de una reseña: 1200 px por el lado largo y calidad 0.72.
const LONG_SIDE = 1200;

export function isStoryYear(value: string): boolean {
  return /^(19|20)\d{2}$/.test(value) && Number(value) <= new Date().getFullYear();
}

/** Lo que llega del servidor, sin nada que no se pueda dibujar. */
export function parseStory(raw: unknown): StoryBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((block): StoryBlock[] => {
    if (!block || typeof block !== 'object') return [];
    const item = block as Record<string, unknown>;
    if (item.t === 'anio' && typeof item.v === 'string' && isStoryYear(item.v)) return [{ t: 'anio', v: item.v }];
    if (item.t === 'texto' && typeof item.v === 'string' && item.v.trim()) return [{ t: 'texto', v: item.v }];
    if (item.t === 'foto' && typeof item.url === 'string' && item.url.startsWith('https://')) return [{ t: 'foto', url: item.url }];
    return [];
  });
}

/** Para guardar: sin renglones vacíos ni años a medias; nada se guarda como historia si no hay texto ni foto. */
export function cleanStory(blocks: readonly StoryBlock[]): StoryBlock[] | null {
  const kept = blocks.flatMap((block): StoryBlock[] => {
    if (block.t === 'texto') return block.v.trim() ? [{ t: 'texto', v: block.v.trim().slice(0, STORY_TEXT_MAX) }] : [];
    if (block.t === 'anio') return isStoryYear(block.v) ? [block] : [];
    // Una foto que todavía sube no se guarda.
    return block.url ? [block] : [];
  }).slice(0, STORY_BLOCKS_MAX);
  return kept.some((block) => block.t !== 'anio') ? kept : null;
}

export type PlaceStory = { name: string; area: string; openedYear: number | null; blocks: StoryBlock[] };

/** La historia de un lugar, para leerla. Lanza si no hay señal; null si no tiene. */
export async function fetchPlaceStory(negocioId: string): Promise<PlaceStory | null> {
  if (!isRealId(negocioId)) return await demoStory(negocioId);
  const { data, error } = await supabase.from('negocios').select('nombre, colonia, abrio_en, historia').eq('id', negocioId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as { nombre?: string | null; colonia?: string | null; abrio_en?: number | null; historia?: unknown };
  return { name: row.nombre ?? '', area: row.colonia?.trim() ?? '', openedYear: row.abrio_en ?? null, blocks: parseStory(row.historia) };
}

// En desarrollo, lo que escribes en un lugar de ejemplo se queda en memoria y se lee igual.
const demoEdits = new Map<string, StoryBlock[] | null>();
const isRealId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

export async function saveStory(negocioId: string, blocks: readonly StoryBlock[]): Promise<void> {
  if (!isRealId(negocioId)) { demoEdits.set(negocioId, cleanStory(blocks)); return; }
  const { error } = await supabase.from('negocios').update({ historia: cleanStory(blocks) }).eq('id', negocioId);
  if (error) throw error;
}

/** Sube una foto de la historia a la carpeta de quien la sube. Regresa su URL; se guarda con la historia. */
export async function uploadStoryPhoto(negocioId: string, asset: Pick<ImagePickerAsset, 'uri' | 'width' | 'height'>): Promise<string> {
  if (!isRealId(negocioId)) return asset.uri;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user) throw new Error('auth');
  const landscape = (asset.width ?? 0) >= (asset.height ?? 0);
  const resize = landscape ? { width: Math.min(LONG_SIDE, asset.width || LONG_SIDE) } : { height: Math.min(LONG_SIDE, asset.height || LONG_SIDE) };
  const image = await manipulateAsync(asset.uri, [{ resize }], { compress: 0.72, format: SaveFormat.JPEG });
  const bytes = await new File(image.uri).arrayBuffer();
  const path = `${user.id}/historia-${negocioId}-${Date.now()}.jpg`;
  const bucket = supabase.storage.from('place-photos');
  const upload = await bucket.upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
  if (upload.error) throw upload.error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

/** En desarrollo, los lugares de ejemplo con historia la cuentan igual (sin servidor). */
async function demoStory(placeId: string): Promise<PlaceStory | null> {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DEMO_PATIOS, ABC_DEMO_PATIOS, DENSITY_DEMO_PATIOS, getDevPublishedPatio } = require('./demo') as typeof import('./demo');
  const place = [await getDevPublishedPatio(), ...DEMO_PATIOS, ...ABC_DEMO_PATIOS, ...DENSITY_DEMO_PATIOS].find((item) => item?.id === placeId);
  if (!place?.hasStory) return null;
  const year = place.businessOpenedAt ? new Date(place.businessOpenedAt).getFullYear() : null;
  if (demoEdits.has(placeId)) return { name: place.name, area: place.area, openedYear: year, blocks: demoEdits.get(placeId) ?? [] };
  return {
    name: place.name,
    area: place.area,
    openedYear: year,
    blocks: [
      { t: 'texto', v: 'Empezamos con cuatro mesas en la cochera de mi mamá. Los bisquets eran para la familia y los vecinos los empezaron a pedir.' },
      { t: 'foto', url: 'https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=1200&h=900&fit=crop&q=75' },
      ...(year ? [{ t: 'anio', v: String(year) } as StoryBlock] : []),
      { t: 'texto', v: 'Abrimos la cortina un lunes, con comida corrida y café de olla. Ese día vinieron doce personas.' },
      { t: 'anio', v: '2009' },
      { t: 'texto', v: 'Nos cambiamos a la esquina, donde seguimos. La receta de la nata es la misma.\n\nHoy cocina mi hija y yo sigo en la caja.' },
    ],
  };
}

/** Las fotos que ya no están en la historia guardada se borran de tu carpeta (las de otra persona del equipo se quedan). */
export async function removeStoryPhotos(urls: readonly string[]): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || !urls.length) return;
  const paths = urls.flatMap((url) => ownStoragePath(url, 'place-photos', user.id) ?? []).filter((path) => path.includes('/historia-'));
  if (paths.length) await supabase.storage.from('place-photos').remove(paths);
}
