import type { AuthorReview } from '@/lib/ratings';

// Las reseñas de un perfil pasan a su vista de publicaciones sin volver a pedirse: el perfil
// las deja aquí al tocar una foto o una reseña. Si no están (la app se reinició), la vista
// las vuelve a pedir.
type Held = { userId: string; name: string; avatarUrl?: string; reviews: AuthorReview[] };
let held: Held | null = null;

export function holdProfilePosts(userId: string, name: string, reviews: AuthorReview[], avatarUrl?: string) {
  held = { userId, name, avatarUrl, reviews };
}

export function peekProfilePosts(userId: string): Omit<Held, 'userId'> | null {
  return held?.userId === userId ? { name: held.name, avatarUrl: held.avatarUrl, reviews: held.reviews } : null;
}
