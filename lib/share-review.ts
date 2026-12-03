import { Share } from 'react-native';

// Compartir una reseña: quién, cuántas estrellas, a qué lugar, lo que escribió y el enlace
// al lugar. Lo mismo desde la ficha y desde las reseñas de un perfil.
export function shareReview(review: { author: string; stars: number; note?: string; placeId: string; placeName: string }) {
  return Share.share({
    message: `${review.author} calificó con ${review.stars} de 5 a ${review.placeName}${review.note ? `\n\n“${review.note}”` : ''}\n\npatio://patio/${review.placeId}`,
  }).catch(() => {});
}
