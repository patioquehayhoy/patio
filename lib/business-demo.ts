import type { BusinessToday } from './business-today';
import type { BusinessInsights, BusinessStats, DishLikeCount } from './business-stats';
import type { FollowListPerson } from './profile-privacy';
import { localMenuDate } from './menu-date';

export const DEMO_BUSINESS_ID = 'demo-mi-patio';

/** Solo DEV, sin crear sesión ni escribir cuentas o cifras en el servidor. */
export function getDemoBusinessSnapshot(id: string, day = localMenuDate()): {
  today: BusinessToday; stats: BusinessStats; insights: BusinessInsights;
  dishes: DishLikeCount[]; followers: FollowListPerson[];
} | null {
  if (!__DEV__ || id !== DEMO_BUSINESS_ID) return null;
  // Seguidores con historia (1 dic): primero la gente de las reseñas de ejemplo (sus
  // perfiles se abren con lo suyo) y luego más vecinos, hasta 48.
  const known = [
    ['demo-review-sofia', 'Sofía R.'], ['demo-review-diego', 'Diego M.'], ['demo-review-mariana', 'Mariana L.'],
    ['demo-dev1-1', 'Caro M.'], ['demo-dev1-2', 'Iván R.'], ['demo-dev1-5', 'Sofía P.'], ['demo-dev1-7', 'Daniela F.'],
    ['demo-dev1-11', 'Arturo V.'], ['demo-established-1', 'Fernanda T.'], ['demo-established-3', 'Pilar N.'],
    ['demo-longtime-1', 'Elena C.'], ['demo-critical-4', 'Raúl V.'], ['demo-dev6-3', 'Carmen R.'], ['demo-dev6-7', 'Gaby T.'],
    ['demo-dev1-me', 'Valeria M.'],
  ];
  const NAMES = ['Adriana', 'Beto', 'Claudia', 'Emilio', 'Fabiola', 'Gerardo', 'Hilda', 'Ignacio', 'Jazmín', 'Kevin', 'Lourdes', 'Mauricio', 'Nayeli', 'Óscar', 'Paola', 'Quique', 'Rocío', 'Samuel', 'Tania', 'Ulises', 'Vanesa', 'Wendy', 'Ximena', 'Yahir', 'Zaira', 'Alonso', 'Brenda', 'César', 'Dulce', 'Esteban', 'Frida', 'Gael', 'Itzel'];
  const INITIALS = 'ABCDGHLMNPRST';
  const followers = [
    ...known.map(([userId, name]) => ({ userId, name })),
    ...NAMES.map((first, index) => ({ userId: `demo-vecino-${index + 1}`, name: `${first} ${INITIALS[(index * 5) % INITIALS.length]}.` })),
  ];
  const dishes = [
    { dishName: 'MOLE CON POLLO', displayName: 'Mole con pollo', likes: 34 },
    { dishName: 'CHILES RELLENOS', displayName: 'Chiles rellenos', likes: 23 },
    { dishName: 'ENCHILADAS VERDES', displayName: 'Enchiladas verdes', likes: 17 },
  ];
  const views = [42, 58, 71, 63, 90, 104, 86];
  const week = views.map((value, index) => {
    const date = new Date(`${day}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - (6 - index));
    return { day: date.toISOString().slice(0, 10), views: value };
  });
  return {
    stats: { saves: followers.length, dishLikes: 74, reviews: 11 },
    insights: { saves: followers.length, savesWeek: 5, dishLikes: 74, dishLikesWeek: 26 },
    followers, dishes,
    today: { viewsToday: 86, viewsUsual: 64, week, followersToday: 2, dishLikesToday: 8, reviewsToday: 1,
      // Los 8 «me gusta» de hoy, repartidos: suman lo mismo que el renglón de arriba.
      topDishes: dishes.map((dish, index) => ({ name: dish.displayName, likes: [4, 3, 1][index] })),
      followersTotal: followers.length,
      newFollowers: [{ id: 'demo-dev1-1', name: 'caro.mtz' }, { id: 'demo-dev1-2', name: 'ivan.rmz' }],
      likedDishes: dishes.map((dish) => dish.displayName), likedDishCount: dishes.length,
      latestReview: { id: 'demo-review-today', authorId: 'demo-established-3', name: 'pilar.nav', stars: 5, text: 'La sopa de fideo como la de mi abuela' },
      // Las 86 de hoy, hora por hora (hasta las 14), y un domingo normal.
      viewsHours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 6, 9, 17, 29, 21, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      viewsHoursUsual: [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 5, 10, 16, 13, 7, 4, 3, 1, 0, 0, 0, 0, 0],
      peak: { weekday: 0, hour: 13 },
      unansweredReviews: 1,
      latestUnanswered: { id: 'demo-review-today', authorId: 'demo-established-3', name: 'pilar.nav', stars: 5, text: 'La sopa de fideo como la de mi abuela' } },
  };
}
