import type { FollowListPerson, FollowRequest } from './profile-privacy';
import type { MyCommentEvent } from './review-comments';
import type { MyReviewLikeEvent } from './review-likes';

// Comunidad de ejemplo (solo en desarrollo, 1 dic 2026): sin cuenta, la
// pestaña Perfil se ve como la de alguien con perfil, y los perfiles de las
// reseñas «Dev» se pueden seguir. Lo que sigues vive en la memoria del
// teléfono mientras la app está abierta; nada llega al servidor.

/** Tu perfil de ejemplo. Lo propio lleva el nombre público, nunca «Tú». */
export const DEMO_ME = {
  id: 'demo-dev1-me',
  first: 'Valeria',
  last: 'Martínez',
  name: 'Valeria M.',
  handle: 'vale.come',
  bio: 'Fondas, mercados y tacos de la Narvarte.',
};

/** Editar perfil sin cuenta (solo desarrollo): cambia el perfil de prueba en memoria. */
export function saveDemoProfile(next: { first: string; last: string; handle: string; bio: string }) {
  DEMO_ME.first = next.first;
  DEMO_ME.last = next.last;
  DEMO_ME.name = `${next.first} ${next.last.charAt(0)}.`;
  DEMO_ME.handle = next.handle;
  DEMO_ME.bio = next.bio;
}

export function isDemoProfileId(id: string | undefined): boolean {
  return typeof __DEV__ !== 'undefined' && __DEV__ && !!id?.startsWith('demo-');
}

// Valeria ya sigue a algunas personas (1 dic: un perfil con historia, no vacío).
const following = new Map<string, FollowListPerson>([
  ['demo-dev1-1', { userId: 'demo-dev1-1', name: 'Caro M.' }],
  ['demo-review-sofia', { userId: 'demo-review-sofia', name: 'Sofía R.' }],
  ['demo-review-mariana', { userId: 'demo-review-mariana', name: 'Mariana L.' }],
  ['demo-established-3', { userId: 'demo-established-3', name: 'Pilar N.' }],
  ['demo-dev1-2', { userId: 'demo-dev1-2', name: 'Iván R.' }],
  ['demo-longtime-1', { userId: 'demo-longtime-1', name: 'Elena C.' }],
]);
// Solicitudes para seguirte que ya confirmaste (pasan a tus seguidores).
const acceptedFollowers = new Map<string, FollowListPerson>();
const answeredRequests = new Set<string>();

// «Comensal nuevo» (Ajustes, desarrollo; lib/dev-new-foodie): sin seguidos, seguidores, listas,
// actividad ni descripción.
let newcomer = false;
export function emptyDemoCommunity(): void {
  newcomer = true;
  following.clear();
  DEMO_ME.bio = '';
}

export function isDemoFollowing(id: string): boolean {
  return following.has(id);
}

export function setDemoFollow(person: FollowListPerson, on: boolean): void {
  if (on) following.set(person.userId, person);
  else following.delete(person.userId);
}

/** A quién sigues, lo último primero, como Instagram. */
export function demoFollowing(): FollowListPerson[] {
  return [...following.values()].reverse();
}

// Siempre los mismos para el mismo perfil: los números no cambian al volver.
function pick(people: FollowListPerson[], seed: string, count: number): FollowListPerson[] {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const start = people.length ? hash % people.length : 0;
  return Array.from({ length: Math.min(count, people.length) }, (_, i) => people[(start + i * 3) % people.length])
    .filter((person, index, list) => list.findIndex((other) => other.userId === person.userId) === index);
}

/**
 * Seguidores y seguidos de un perfil de ejemplo. Los tuyos salen de lo que
 * sigues; los de los demás, de la gente de las reseñas, y tú apareces entre
 * sus seguidores en cuanto los sigues.
 */
export function demoFollowList(id: string, kind: 'seguidores' | 'siguiendo', people: FollowListPerson[]): FollowListPerson[] {
  const others = people.filter((person) => person.userId !== id && person.userId !== DEMO_ME.id);
  if (id === DEMO_ME.id && newcomer && kind === 'seguidores') return [];
  if (id === DEMO_ME.id) return kind === 'siguiendo' ? demoFollowing() : [...acceptedFollowers.values(), ...pick(others, `${id}-seguidores`, 18).filter((person) => !acceptedFollowers.has(person.userId))];
  const me: FollowListPerson = { userId: DEMO_ME.id, name: DEMO_ME.name, handle: DEMO_ME.handle };
  if (kind === 'seguidores') return [...(following.has(id) ? [me] : []), ...pick(others, `${id}-seguidores`, 5)];
  return pick(others, `${id}-siguiendo`, 4);
}

const HOUR = 3_600_000;

/** Actividad de ejemplo de tu perfil: comentarios a tus reseñas y respuestas (tocarlos abre el lugar). */
export function demoCommentEvents(now = Date.now()): MyCommentEvent[] {
  if (newcomer) return [];
  return [
    { id: 'demo-c1', reviewId: 'mia', kind: 'comment', author: 'Caro M.', body: '¿Pediste la gringa con piña? La próxima voy por ella.', fonditaId: 'demo-dev-1', fonditaName: 'Fondita Dev', createdAt: new Date(now - 2 * HOUR).toISOString() },
    { id: 'demo-c2', reviewId: 'mia', kind: 'reply', author: 'Fondita Dev', body: 'Gracias, Valeria. Los campechanos salen calientitos desde la una.', fonditaId: 'demo-dev-1', fonditaName: 'Fondita Dev', createdAt: new Date(now - 26 * HOUR).toISOString() },
    { id: 'demo-c3', reviewId: 'mia', kind: 'comment', author: 'Arturo V.', body: 'Coincido con lo del chamorro, de lo mejor de San Rafael.', fonditaId: 'demo-patio-3', fonditaName: 'Chochilocos de Neza Iztapalapa y Antojitos de la Güera', createdAt: new Date(now - 4 * 24 * HOUR).toISOString() },
  ];
}

/** Solicitudes de ejemplo para seguirte (tu perfil en privado); se contestan solo en el teléfono. */
export function demoFollowRequests(now = Date.now()): FollowRequest[] {
  if (newcomer) return [];
  return [
    { followerId: 'demo-dev1-11', name: 'Arturo V.', createdAt: new Date(now - 3 * HOUR).toISOString() },
    { followerId: 'demo-critical-3', name: 'Majo C.', createdAt: new Date(now - 30 * HOUR).toISOString() },
  ].filter((request) => !answeredRequests.has(request.followerId));
}

export function answerDemoFollowRequest(request: FollowRequest, accept: boolean): void {
  answeredRequests.add(request.followerId);
  if (accept) acceptedFollowers.set(request.followerId, { userId: request.followerId, name: request.name });
}

/** Listas públicas de ejemplo: las de tu perfil y las de la gente de las reseñas. */
export type DemoList = { id: string; ownerId: string; ownerName: string; ownerHandle?: string; title: string; description: string; placeIds: string[]; notes?: Record<string, string>; /** Cuántas personas la guardaron: solo lo ve quien la armó. */ saves?: number };

export const DEMO_LISTS: DemoList[] = [
  { id: 'demo-list-1', ownerId: DEMO_ME.id, ownerName: DEMO_ME.name, title: 'Comida corrida de menos de $100', description: 'Donde como entre semana sin gastar de más.', saves: 24, placeIds: ['demo-dev-1', 'demo-cocina-carmelita', 'demo-patio-3'], notes: { 'demo-cocina-carmelita': 'Te sirven doble arroz si pides. Las tortitas de los viernes.' } },
  { id: 'demo-list-2', ownerId: DEMO_ME.id, ownerName: DEMO_ME.name, title: 'Para ir con mis papás', description: '', placeIds: ['demo-pozoleria-jalisco', 'demo-patio-4'] },
  { id: 'demo-list-6', ownerId: DEMO_ME.id, ownerName: DEMO_ME.name, title: 'Antojos de la tarde en la Narvarte', description: 'Elotes, jugos y algo dulce de regreso a casa.', placeIds: ['demo-elotes-lupita', 'demo-jugos-sol', 'demo-pasteles-nube'] },
  { id: 'demo-list-7', ownerId: DEMO_ME.id, ownerName: DEMO_ME.name, title: 'Pozole y caldos para días fríos', description: '', placeIds: ['demo-pozoleria-jalisco', 'demo-cocina-carmelita', 'demo-mi-patio'] },
  { id: 'demo-list-3', ownerId: 'demo-dev1-1', ownerName: 'Caro M.', ownerHandle: 'caro.mtz', title: 'Tacos que sí valen la pena', description: 'Pastor, suadero y campechanos, de la Narvarte a la Doctores.', placeIds: ['demo-dev-1', 'demo-dev-6', 'demo-burgers-charly'], notes: { 'demo-dev-1': 'La gringa de pastor con piña. Llega antes de la una o se acaba el suadero.', 'demo-dev-6': 'En temporada, los chiles en nogada; el resto del año, las enchiladas.', 'demo-burgers-charly': 'La de chistorra vale la vuelta.' } },
  { id: 'demo-list-4', ownerId: 'demo-dev1-11', ownerName: 'Arturo V.', ownerHandle: 'arturo.come', title: 'Antojitos de la tarde', description: 'Elotes, esquites y algo dulce para cerrar.', placeIds: ['demo-elotes-lupita', 'demo-pasteles-nube', 'demo-jugos-sol'], notes: { 'demo-elotes-lupita': 'Esquite con tuétano. Pídelo con poquito chile.', 'demo-pasteles-nube': 'El tres leches de los viernes.' } },
  { id: 'demo-list-5', ownerId: 'demo-review-sofia', ownerName: 'Sofía R.', ownerHandle: 'sofi.ramos', title: 'Moles que extraño de mi abuela', description: '', placeIds: ['demo-mi-patio', 'demo-patio-3'] },
];

export function demoListsOf(ownerId: string): DemoList[] {
  if (newcomer && ownerId === DEMO_ME.id) return [];
  return DEMO_LISTS.filter((list) => list.ownerId === ownerId);
}

export function demoList(id: string): DemoList | null {
  return DEMO_LISTS.find((list) => list.id === id && !(newcomer && list.ownerId === DEMO_ME.id)) ?? null;
}

/** «Me gusta» de ejemplo a tus reseñas; tocarlos abre la ficha en tu reseña («mia»). */
export function demoReviewLikeEvents(): MyReviewLikeEvent[] {
  if (newcomer) return [];
  return [
    { reviewId: 'mia', fonditaId: 'demo-pozoleria-jalisco', fonditaName: 'Pozolería Jalisco', authors: [{ name: 'Diego M.' }, { name: 'Caro M.' }, { name: 'Iván R.' }], daysAgo: 1 },
    { reviewId: 'mia', fonditaId: 'demo-elotes-lupita', fonditaName: 'Elotes Doña Lupita', authors: [{ name: 'Pilar N.' }], daysAgo: 4 },
  ];
}
