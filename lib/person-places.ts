// Los lugares de una persona en el Mapa (Parco, 24 dic 2026; still
// `docs/design/mapa-de-alguien-2026-12-24.png`): desde su perfil se abre el Mapa de siempre con
// la persona dentro del buscador, como un contacto en la búsqueda de Mail (Apple, Search fields:
// «A token is a visual representation of a search term… and acts as a filter for any additional
// terms in the search»). Pines, filas, Abierto, Filtros, Listas y lo que escribas buscan solo en lo
// suyo. Una persona a la vez (Parco: «dejémoslo solo con una persona»).
import { categoryCountWord, PATIO_CATEGORIES } from '@/lib/patio-categories';
import { supabase } from '@/lib/supabase';
import { getFollowStatus } from '@/lib/profile-privacy';

export type PersonOnMap = { id: string; name: string; avatarUrl?: string; placeIds: string[] };
export type PlacesOfGiro = { category: string; count: number };

/** Lo que reseñó primero y luego lo de las listas de su perfil; cada lugar, una vez. */
export function personPlaceIds(reviewed: readonly string[], lists: readonly { placeIds: readonly string[] }[]): string[] {
  return [...new Set([...reviewed, ...lists.flatMap((list) => list.placeIds)].filter(Boolean))];
}

/** Cuántos de sus lugares salen hoy en Patio: los que no están publicados no cuentan. */
export function placesOnPatio(placeIds: readonly string[], known: ReadonlyMap<string, unknown> | ReadonlySet<string>): number {
  return placeIds.filter((id) => known.has(id)).length;
}

/**
 * Cuántos de sus lugares hay de cada giro, del que más tiene al que menos: los círculos de su
 * perfil (Parco, 24 dic 2026, opción A de `docs/design/sus-lugares-escala-2026-12-24.png`). Un
 * lugar con dos giros cuenta en los dos, como el filtro del Mapa: el número de cada círculo es el
 * que el Mapa enseña al tocarlo. Solo giros de la taxonomía; empatados, en su orden.
 */
export function placesByGiro(placeIds: readonly string[], places: ReadonlyMap<string, { categories: readonly string[] }>): PlacesOfGiro[] {
  const counts = new Map<string, number>();
  for (const id of new Set(placeIds)) {
    for (const category of new Set(places.get(id)?.categories ?? [])) {
      if (categoryCountWord(category, 2)) counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  const order = (category: string) => PATIO_CATEGORIES.indexOf(category);
  return [...counts].map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count || order(a.category) - order(b.category));
}

// El perfil ya tiene todo al tocar: el Mapa lo toma de aquí sin volver a pedirlo.
const remembered = new Map<string, PersonOnMap>();

export function rememberPersonOnMap(person: PersonOnMap) {
  remembered.set(person.id, person);
}

export function peekPersonOnMap(id: string): PersonOnMap | null {
  return remembered.get(id) ?? null;
}

/**
 * Todos los lugares que reseñó, sin el límite de las reseñas que enseña su perfil (60):
 * solo el lugar de cada una.
 */
export async function getReviewedPlaceIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('negocio_id')
    .eq('user_id', userId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(1000);
  if (error) throw error;
  return [...new Set((data ?? []).map((row: { negocio_id: string }) => row.negocio_id).filter(Boolean))];
}

/**
 * Si el Mapa abre con alguien que no viene del perfil (un enlace, la app que se recargó), se
 * pide lo mismo que el perfil: nada si no existe, te bloqueó o es privado y no lo sigues.
 */
export async function loadPersonOnMap(id: string): Promise<PersonOnMap | null> {
  const [person, collections, reviewed, auth] = await Promise.all([
    supabase.from('user_profiles').select('user_id,display_name,avatar_url,visibility').eq('user_id', id).maybeSingle(),
    supabase.from('collections').select('id,collection_places(negocio_id,sort_order)').eq('owner_id', id).eq('visibility', 'public'),
    getReviewedPlaceIds(id).catch(() => [] as string[]),
    supabase.auth.getUser(),
  ]);
  if (person.error || !person.data) return null;
  const own = auth.data.user?.id === id;
  if (person.data.visibility === 'private' && !own && (await getFollowStatus(id).catch(() => 'none')) !== 'accepted') return null;
  const lists = (collections.data ?? []).map((list: { collection_places?: { negocio_id: string; sort_order?: number | null }[] }) => ({
    placeIds: [...(list.collection_places ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((place) => place.negocio_id),
  }));
  const found: PersonOnMap = {
    id,
    name: String(person.data.display_name ?? '').trim() || 'Sin nombre',
    avatarUrl: person.data.avatar_url ?? undefined,
    placeIds: personPlaceIds(reviewed, lists),
  };
  rememberPersonOnMap(found);
  return found;
}
