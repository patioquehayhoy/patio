import type { PostPhoto } from '@/components/post-photos';
import type { Patio } from './patios';
import type { AuthorReview } from './ratings';

/**
 * «Hoy», como Instagram (Parco, 16 y 17 dic 2026; still `docs/design/hoy-como-instagram-2026-12-16.png`):
 * lo de hoy de lo que sigues, en imágenes, y se acaba («Estás al día»). Cada publicación sale
 * de algo que ya existe: el menú de hoy con las fotos de sus platillos (o la foto del lugar),
 * las reseñas con fotos, las listas y las promociones. Nadie publica nada aparte. Sin videos
 * (Jev, 17 dic: 88 % de los comensales lo ve como razón para irse; 0 % de los negocios lo
 * subiría a diario). Por ahora solo en desarrollo, con los datos de ejemplo, para verla en el
 * teléfono antes de decidir; va después del lanzamiento.
 */
export type TodayPost =
  | { kind: 'menu'; key: string; patio: Patio; photos: PostPhoto[]; price: string | null; dishes: string; followed: boolean; at: number }
  | { kind: 'review'; key: string; authorId: string; author: { name: string; avatarUrl?: string }; review: AuthorReview; at: number }
  | { kind: 'list'; key: string; list: { id: string; title: string; description: string; placeIds: string[]; ownerId: string; ownerName: string; ownerHandle?: string }; at: number }
  | { kind: 'promo'; key: string; patio: Patio; image: string; body: string; details: string | null; likes: number; at: number };

/** «Sopa de fideo, mole poblano, chiles rellenos y 6 más». */
export function dishesLine(names: readonly string[]): string {
  const clean = names.map((name) => name.trim()).filter(Boolean);
  if (clean.length <= 3) return clean.length === 3 ? `${clean[0]}, ${clean[1]} y ${clean[2]}` : clean.join(' y ');
  return `${clean.slice(0, 3).join(', ')} y ${clean.length - 3} más`;
}

/** Lo de hoy de un lugar: las fotos de sus platillos (o la del lugar), qué hay y cuánto. */
export function menuOfToday(patio: Patio): { photos: PostPhoto[]; dishes: string; price: string | null } | null {
  const items = patio.menu.flatMap((section) => section.items);
  if (!patio.hasTodayMenu || !items.length) return null;
  const dishPhotos = items.filter((item) => !!item.photo).map((item) => ({ url: item.photo!, dish: item.name, hash: item.photoHash }));
  // Sin fotos de platillos, la del lugar: nadie se queda fuera de Hoy por no tener fotos.
  const photos = dishPhotos.length ? dishPhotos : patio.photoUrl ? [{ url: patio.photoUrl }] : [];
  if (!photos.length) return null;
  const price = patio.menuPrices?.[0]?.price ?? patio.price ?? null;
  return { photos, dishes: dishesLine(items.map((item) => item.name)), price };
}

/**
 * El orden («para ti»): primero lo de quien sigues, luego lo que siguen tus amigos y al último
 * lo demás; dentro de cada grupo, lo más nuevo. Nunca dos del mismo tipo seguidos si hay con qué
 * alternar, como la regla de variedad de Instagram.
 */
export function orderToday(posts: TodayPost[], ctx: { followedPlaces: ReadonlySet<string>; followedPeople: ReadonlySet<string>; friendsAt: (placeId: string) => number }): TodayPost[] {
  const score = (post: TodayPost) => {
    if (post.kind === 'review') return ctx.followedPeople.has(post.authorId) ? 3 : 1;
    if (post.kind === 'list') return ctx.followedPeople.has(post.list.ownerId) ? 3 : 1;
    if (ctx.followedPlaces.has(post.patio.id)) return 3;
    return ctx.friendsAt(post.patio.id) > 0 ? 2 : 1;
  };
  const sorted = [...posts].sort((a, b) => score(b) - score(a) || b.at - a.at);
  const out: TodayPost[] = [];
  while (sorted.length) {
    const previous = out[out.length - 1]?.kind;
    const pick = sorted.slice(0, 3).findIndex((post) => post.kind !== previous);
    out.push(sorted.splice(Math.max(0, pick), 1)[0]);
  }
  return out;
}

/** Los datos de ejemplo de desarrollo, armados como el día de alguien que ya sigue lugares y personas. */
export async function loadDemoToday(followedPlaces: readonly string[], friendsAt: (placeId: string) => number): Promise<TodayPost[]> {
  if (!__DEV__) return [];
  /* eslint-disable @typescript-eslint/no-require-imports -- los datos de ejemplo no viajan a producción */
  const { DEMO_PATIOS, demoHighlights } = require('./demo') as typeof import('./demo');
  const { demoFollowing, DEMO_LISTS } = require('./demo-community') as typeof import('./demo-community');
  const { demoReviewsByAuthor } = require('./controllers/usePatioDetailController') as typeof import('./controllers/usePatioDetailController');
  /* eslint-enable @typescript-eslint/no-require-imports */
  const places = new Set(followedPlaces);
  const people = demoFollowing();
  const peopleIds = new Set(people.map((person) => person.userId));
  const morning = new Date();
  morning.setHours(9, 0, 0, 0);
  const posts: TodayPost[] = [];
  DEMO_PATIOS.forEach((patio, index) => {
    const today = menuOfToday(patio);
    const followed = places.has(patio.id);
    // De los que no sigues, solo los que siguen tus amigos (con «Seguir»).
    if (today && (followed || friendsAt(patio.id) > 0)) {
      posts.push({ kind: 'menu', key: `menu:${patio.id}`, patio, ...today, followed, at: morning.getTime() + index * 7 * 60_000 });
    }
    const highlight = demoHighlights(patio.id);
    if (highlight?.noticeImage && highlight.notice && followed) {
      posts.push({ kind: 'promo', key: `promo:${patio.id}`, patio, image: highlight.noticeImage, body: highlight.notice, details: highlight.noticeDetails, likes: highlight.noticeLikes, at: morning.getTime() + 3 * 3_600_000 });
    }
  });
  for (const person of people) {
    const withPhotos = demoReviewsByAuthor(person.userId).filter((review) => review.photos?.length);
    for (const review of withPhotos.slice(0, 2)) {
      posts.push({ kind: 'review', key: `review:${review.reviewId}`, authorId: person.userId, author: { name: person.name, avatarUrl: person.avatarUrl }, review, at: review.timestamp });
    }
  }
  for (const list of DEMO_LISTS.filter((item) => peopleIds.has(item.ownerId))) {
    posts.push({ kind: 'list', key: `list:${list.id}`, list, at: morning.getTime() + 2 * 3_600_000 });
  }
  return orderToday(posts, { followedPlaces: places, followedPeople: peopleIds, friendsAt });
}
