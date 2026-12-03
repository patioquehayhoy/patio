import type { AuthorReview } from '@/lib/ratings';

// Las reseñas de un perfil pasan a su vista de publicaciones sin volver a pedirse: el perfil
// las deja aquí al tocar una foto o una reseña. Si no están (la app se reinició), la vista
// las vuelve a pedir.
let held: { userId: string; name: string; reviews: AuthorReview[] } | null = null;

export function holdProfilePosts(userId: string, name: string, reviews: AuthorReview[]) {
  held = { userId, name, reviews };
}

export function peekProfilePosts(userId: string): { name: string; reviews: AuthorReview[] } | null {
  return held?.userId === userId ? { name: held.name, reviews: held.reviews } : null;
}
