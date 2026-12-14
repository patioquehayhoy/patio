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

/** Las personas que sigues y que siguen este lugar, hasta tres. */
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
  const last = names[names.length - 1];
  return `Lo siguen ${names.slice(0, -1).join(', ')} ${/^(i|í|hi)(?!e)/i.test(last) ? 'e' : 'y'} ${last}`;
}
