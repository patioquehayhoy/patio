import { DEMO_FACES } from './demo-faces';
import { demoFollowing } from './demo-community';
import { supabase } from './supabase';
import { createStore, useStore } from './tiny-store';

// Las caras junto a las estrellas (Parco, 13 dic 2026): de cada lugar, hasta tres personas
// que sigues y que también lo siguen. Se piden todas juntas, una vez al entrar a una lista
// de lugares, y cada fila lee las suyas. Sin cuenta o sin nadie, la fila queda igual.

export type Friend = { id: string; name: string; avatarUrl: string };
type FriendsByPlace = Record<string, Friend[]>;

const NONE: Friend[] = [];
let pending: Promise<void> | null = null;

// Solo en desarrollo, con o sin cuenta (Parco, 13 dic): los lugares Dev siempre enseñan sus
// caras, de una a tres. «Fonda Dev casi nada» y otros quedan sin nadie, para ver ese caso.
const DEMO_PLACES: Record<string, string[]> = {
  'demo-dev-1': ['demo-dev1-1', 'demo-dev1-2', 'demo-established-3'],
  'demo-dev-2': ['demo-review-sofia', 'demo-longtime-1'],
  'demo-dev-3': ['demo-dev1-2'],
  'demo-dev-4': ['demo-established-3', 'demo-review-sofia'],
  'demo-dev-5': ['demo-longtime-1', 'demo-dev1-1', 'demo-dev1-2'],
  'demo-dev-6': ['demo-dev1-1', 'demo-review-sofia', 'demo-established-3'],
  'demo-dev-tianguis': ['demo-dev1-2', 'demo-established-3'],
  'demo-dev-barbacoa': ['demo-longtime-1'],
  'demo-dev-ruedas': ['demo-review-sofia', 'demo-dev1-1'],
  'demo-dev-juntos': ['demo-established-3'],
  'demo-dev-domicilio': ['demo-dev1-1', 'demo-longtime-1'],
  'demo-dev-sucursales': ['demo-dev1-2', 'demo-review-sofia', 'demo-longtime-1'],
  'demo-dev-dos': ['demo-dev1-1'],
  'demo-dev-doce': ['demo-established-3', 'demo-longtime-1'],
  'demo-mi-patio': ['demo-dev1-1', 'demo-established-3'],
  'demo-patio-2': ['demo-review-sofia'],
  'demo-patio-3': ['demo-longtime-1', 'demo-review-sofia', 'demo-dev1-1'],
  'demo-patio-4': ['demo-dev1-1'],
  'demo-cocina-carmelita': ['demo-review-sofia', 'demo-longtime-1'],
  'demo-burgers-charly': ['demo-dev1-2'],
  'demo-pozoleria-jalisco': ['demo-established-3', 'demo-dev1-2', 'demo-review-sofia'],
};

function demoFriends(): FriendsByPlace {
  const people = new Map(demoFollowing().map((person) => [person.userId, person]));
  return Object.fromEntries(Object.entries(DEMO_PLACES).map(([place, ids]) => [place, ids.flatMap((id): Friend[] => {
    const person = people.get(id);
    return person && DEMO_FACES[id] ? [{ id, name: person.name, avatarUrl: DEMO_FACES[id] }] : [];
  })]));
}

const DEMO: FriendsByPlace = typeof __DEV__ !== 'undefined' && __DEV__ ? demoFriends() : {};
const store = createStore<FriendsByPlace>(DEMO);

/** «Comensal nuevo» (Ajustes, desarrollo): no sigues a nadie, así que no hay caras de ejemplo. */
export function emptyDemoFriends(): void {
  for (const place of Object.keys(DEMO)) delete DEMO[place];
  store.set({});
}

async function load(): Promise<FriendsByPlace> {
  const { data: auth } = await supabase.auth.getSession();
  const user = auth.session?.user;
  if (!user || user.is_anonymous) return DEMO;
  const { data, error } = await supabase.rpc('friends_by_place');
  if (error) throw error;
  const next: FriendsByPlace = { ...DEMO };
  for (const row of (data ?? []) as { negocio_id: string; user_id: string; display_name: string; avatar_url: string }[]) {
    (next[row.negocio_id] ??= []).push({ id: row.user_id, name: row.display_name, avatarUrl: row.avatar_url });
  }
  return next;
}

/** Al entrar a una lista de lugares. Si falla, se quedan las que ya estaban. */
export function refreshFriendsByPlace(): Promise<void> {
  pending ??= load()
    .then((next) => { if (JSON.stringify(next) !== JSON.stringify(store.get())) store.set(next); })
    .catch(() => {})
    .finally(() => { pending = null; });
  return pending;
}

/** Las personas que sigues y que siguen este lugar (la fila enseña tres; el panel, todas). */
export function useFriendsAt(placeId: string): Friend[] {
  return useStore(store, (all) => all[placeId] ?? NONE);
}

/** Todas, para una pantalla que arma sus filas ella misma (Patios). */
export function useFriendsByPlace(): FriendsByPlace {
  return useStore(store, (all) => all);
}

/** Para VoiceOver: «Lo siguen Caro M., Iván R. y Pilar N.». */
export function friendsSpoken(friends: Friend[] | undefined): string {
  if (!friends?.length) return '';
  const names = friends.map((friend) => friend.name);
  if (names.length === 1) return `Lo sigue ${names[0]}`;
  // Desde el 16 dic llegan todos (el panel los enseña): VoiceOver dice tres y cuántos más.
  if (names.length > 3) return `Lo siguen ${names.slice(0, 3).join(', ')} y ${names.length - 3} más`;
  const last = names[names.length - 1];
  return `Lo siguen ${names.slice(0, -1).join(', ')} ${/^(i|í|hi)(?!e)/i.test(last) ? 'e' : 'y'} ${last}`;
}

export type FriendAcross = Friend & { places: number };

/**
 * Las personas que sigues y que siguen uno o varios lugares (16 dic 2026: la lista editorial
 * y el panel «Personas que sigues»). Una sola vez cada quien, primero quien sigue más de esos
 * lugares; a la par, en el orden en que llegaron.
 */
export function friendsAcross(all: FriendsByPlace, placeIds: readonly string[]): FriendAcross[] {
  const byId = new Map<string, FriendAcross>();
  for (const placeId of placeIds) {
    for (const friend of all[placeId] ?? NONE) {
      const known = byId.get(friend.id);
      if (known) known.places += 1;
      else byId.set(friend.id, { ...friend, places: 1 });
    }
  }
  return [...byId.values()].sort((a, b) => b.places - a.places);
}

const and = (last: string) => (/^(i|í|hi)(?!e)/i.test(last) ? 'e' : 'y');

/** «Ana», «Ana y Luis», «Ana, Luis y 3 más»: nunca más de dos nombres. */
export function friendsNames(friends: readonly Friend[]): string {
  const [first, second] = friends;
  if (!first) return '';
  if (!second) return first.name;
  if (friends.length === 2) return `${first.name} ${and(second.name)} ${second.name}`;
  return `${first.name}, ${second.name} y ${friends.length - 2} más`;
}

/** El renglón de una lista: «Ana sigue 2 de estos lugares», «Ana y Luis siguen estos lugares». */
export function friendsListLine(friends: readonly FriendAcross[], total: number): string {
  if (!friends.length) return '';
  if (friends.length > 1) return `${friendsNames(friends)} siguen estos lugares`;
  const [only] = friends;
  if (total <= 1) return `${only.name} sigue este lugar`;
  return only.places >= total ? `${only.name} sigue estos lugares` : `${only.name} sigue ${only.places === 1 ? 'uno' : only.places} de estos lugares`;
}
