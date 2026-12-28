import type { BusinessToday } from './business-today';
import { isNewBusinessDemo } from './dev-new-business';
import type { BusinessInsights, BusinessStats, DishLikeCount } from './business-stats';
import type { FollowListPerson } from './profile-privacy';
import { localMenuDate } from './menu-date';

export const DEMO_BUSINESS_ID = 'demo-mi-patio';

/** Solo DEV, sin crear sesión ni escribir cuentas o cifras en el servidor. */
export function getDemoBusinessSnapshot(id: string, day = localMenuDate(), now = new Date()): {
  today: BusinessToday; stats: BusinessStats; insights: BusinessInsights;
  dishes: DishLikeCount[]; followers: FollowListPerson[];
} | null {
  if (!__DEV__ || id !== DEMO_BUSINESS_ID) return null;
  // «Negocio nuevo» (Ajustes, solo desarrollo): todo en cero, como el primer día.
  if (isNewBusinessDemo()) {
    const zero = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${day}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() - (6 - index));
      return { day: date.toISOString().slice(0, 10), views: 0 };
    });
    return {
      stats: { saves: 0, dishLikes: 0, reviews: 0 }, insights: { saves: 0, savesWeek: 0, dishLikes: 0, dishLikesWeek: 0 }, followers: [], dishes: [],
      today: { viewsToday: 0, viewsUsual: null, week: zero, followersToday: 0, dishLikesToday: 0, reviewsToday: 0, topDishes: [], followersTotal: 0, newFollowers: [],
        likedDishes: [], likedDishCount: 0, latestReview: null, viewsHours: Array(24).fill(0), viewsHoursUsual: null, peak: null, unansweredReviews: 0, latestUnanswered: null },
    };
  }
  // Un negocio con movimiento (Parco, 21 dic 2026: «como si ya tuviera muchas visitas, likes y
  // comentarios»): 312 seguidores, primero la gente de las reseñas de ejemplo (sus perfiles se
  // abren con lo suyo) y luego vecinos. La lista entera, para que el número y la lista cuadren.
  const known = [
    ['demo-review-sofia', 'Sofía R.'], ['demo-review-diego', 'Diego M.'], ['demo-review-mariana', 'Mariana L.'],
    ['demo-dev1-1', 'Caro M.'], ['demo-dev1-2', 'Iván R.'], ['demo-dev1-5', 'Sofía P.'], ['demo-dev1-7', 'Daniela F.'],
    ['demo-dev1-11', 'Arturo V.'], ['demo-established-1', 'Fernanda T.'], ['demo-established-3', 'Pilar N.'],
    ['demo-longtime-1', 'Elena C.'], ['demo-critical-4', 'Raúl V.'], ['demo-dev6-3', 'Carmen R.'], ['demo-dev6-7', 'Gaby T.'],
    ['demo-dev1-me', 'Valeria M.'],
  ];
  const NAMES = ['Adriana', 'Beto', 'Claudia', 'Emilio', 'Fabiola', 'Gerardo', 'Hilda', 'Ignacio', 'Jazmín', 'Kevin', 'Lourdes', 'Mauricio', 'Nayeli', 'Óscar', 'Paola', 'Quique', 'Rocío', 'Samuel', 'Tania', 'Ulises', 'Vanesa', 'Wendy', 'Ximena', 'Yahir', 'Zaira', 'Alonso', 'Brenda', 'César', 'Dulce', 'Esteban', 'Frida', 'Gael', 'Itzel'];
  const INITIALS = 'ABCDEFGHIJLMNOPRSTUVZ';
  const followers = [
    ...known.map(([userId, name]) => ({ userId, name })),
    ...Array.from({ length: 312 - known.length }, (_, index) => ({
      userId: `demo-vecino-${index + 1}`,
      name: `${NAMES[index % NAMES.length]} ${INITIALS[(Math.floor(index / NAMES.length) * 7 + index) % INITIALS.length]}.`,
    })),
  ];
  // Los corazones de la ficha, de los platillos que sí están en su menú.
  const dishes = [
    { dishName: 'MOLE CON POLLO', displayName: 'Mole con pollo', likes: 412 },
    { dishName: 'ENCHILADAS VERDES', displayName: 'Enchiladas verdes', likes: 287 },
    { dishName: 'POLLO A LA MEXICANA', displayName: 'Pollo a la mexicana', likes: 196 },
    { dishName: 'ARRACHERA', displayName: 'Arrachera', likes: 143 },
    { dishName: 'CHILAQUILES ROJOS CON POLLO', displayName: 'Chilaquiles rojos con pollo', likes: 118 },
    { dishName: 'PASTEL DE FRUTOS ROJOS', displayName: 'Pastel de frutos rojos', likes: 96 },
  ];
  // Hoy, hora por hora, como un día con más gente que uno normal (393), cortado a la hora de ahora:
  // lo que no ha pasado no cuenta (22 dic 2026; antes a las 10 ya decía 310 y la gráfica salía vacía).
  const fullDay = [0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 22, 33, 61, 104, 76, 40, 22, 15, 6, 0, 0, 0, 0, 0];
  const viewsHours = fullDay.map((value, hour) => (hour < now.getHours() ? value : hour === now.getHours() ? Math.round((value * now.getMinutes()) / 60) : 0));
  const viewsToday = viewsHours.reduce((sum, value) => sum + value, 0);
  const views = [151, 209, 256, 227, 324, 374, viewsToday];
  const week = views.map((value, index) => {
    const date = new Date(`${day}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - (6 - index));
    return { day: date.toISOString().slice(0, 10), views: value };
  });
  const dishLikes = dishes.reduce((sum, dish) => sum + dish.likes, 0);
  return {
    stats: { saves: followers.length, dishLikes, reviews: 11 },
    insights: { saves: followers.length, savesWeek: 63, dishLikes, dishLikesWeek: 164 },
    followers, dishes,
    today: { viewsToday, viewsUsual: 231, week, followersToday: 9, dishLikesToday: 46, reviewsToday: 3,
      // Los 46 «me gusta» de hoy, repartidos en lo de hoy: suman lo mismo que el renglón de arriba.
      topDishes: dishes.slice(0, 3).map((dish, index) => ({ name: dish.displayName, likes: [21, 15, 10][index] })),
      followersTotal: followers.length,
      newFollowers: [{ id: 'demo-dev1-1', name: 'caro.mtz' }, { id: 'demo-dev1-2', name: 'ivan.rmz' }],
      likedDishes: dishes.slice(0, 3).map((dish) => dish.displayName), likedDishCount: 3,
      latestReview: { id: 'demo-review-today', authorId: 'demo-established-3', name: 'pilar.nav', stars: 5, text: 'La sopa de fideo como la de mi abuela' },
      // Las de hoy hasta ahora y un día igual (231).
      viewsHours,
      viewsHoursUsual: [0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 11, 18, 36, 58, 47, 25, 14, 11, 4, 0, 0, 0, 0, 0],
      peak: { weekday: 0, hour: 13 },
      unansweredReviews: 2,
      latestUnanswered: { id: 'demo-review-today', authorId: 'demo-established-3', name: 'pilar.nav', stars: 5, text: 'La sopa de fideo como la de mi abuela' } },
  };
}
