import { patioCardOpenState } from '@/lib/patio-card-info';
import { isNewBusinessDemo } from '@/lib/dev-new-business';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as Haptics from 'expo-haptics';

import { getPatioHighlights, getProStatus, type PatioHighlights } from '@/lib/business-pro';
import { getBusinessStats, getDishLikeCounts, peekBusinessStats, type BusinessStats, type DishLikeCount } from '@/lib/business-stats';
import { getFavoritePatioIds, peekFavoritePatioIds, toggleFavoritePatio } from '@/lib/favorites';
import {
  DIA_CORTO,
  horarioDeHoy,
  hoursRange,
  minutosParaCerrar,
  proximaAperturaTexto,
} from '@/lib/horario';
import { cleanMenuDescription, cleanMenuText, fetchMenuForFondita, type FonditaPublicMenu } from '@/lib/menu';
import { fetchFonditaById, getPatioById, withoutTodayMenu, type Patio, type PatioMenuSection } from '@/lib/patios';
import { localMenuDate } from '@/lib/menu-date';
import { publicCurrency, publicPrice } from '@/lib/prices';
import { getPatioRating, type AuthorReview, type PatioRating, type PublicPatioReview } from '@/lib/ratings';
import { sharePatio } from '@/lib/share-patio';
import { registerPatioView } from '@/lib/stats';
import { refreshKnownLocation } from '@/lib/use-known-location';
import { menuVersion } from '@/lib/menu-changes';
import { hasLoadedReviews, usePatioReviews } from '@/lib/controllers/usePatioReviews';
import { demoPhotoHash } from '@/lib/demo-photo-hashes';
import { DEMO_ME } from '@/lib/demo-community';
import { noWidow } from '@/lib/typography';
import { phoneCallUrl, whatsappUrl } from '@/lib/business-contact';

type PatioParam = string | string[] | undefined;

// Lo más que la ficha espera, después de llegar ella, a lo que dibuja al abrir (seguidores,
// calificación, distancia, su menú, su promoción y los «me gusta»): casi siempre llega todo junto;
// si algo tarda más, abre y eso llega después.
const HERO_WAIT_MS = 500;
const NO_HIGHLIGHTS: PatioHighlights = { featuredDish: null, notice: null };
const likesByDish = (counts: DishLikeCount[]) => Object.fromEntries(counts.map((dish) => [dish.dishName, dish.likes]));
const wait = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

// El menú vigente de un lugar (el de hoy o, sin él, la carta); sin platillos, ninguno.
async function loadLiveMenu(id: string): Promise<FonditaPublicMenu | null> {
  const menu = await fetchMenuForFondita(id);
  return menu.sections.length ? menu : null;
}

// El lugar como lo ve la gente. En desarrollo, los de ejemplo traen su menú publicado (Mi Patio,
// el tuyo): el de muestra sin menú salía primero y luego cambiaba el precio. En la tienda, los de
// muestra no existen en el servidor y salen al momento.
function loadPlace(id: string): Promise<Patio | null> {
  // «Negocio nuevo» no publica nada y su ejemplo tampoco está en el servidor: sale de aquí, vacío.
  if (id === 'demo-mi-patio' && isNewBusinessDemo()) return Promise.resolve(getPatioById(id));
  const sample = __DEV__ ? null : getPatioById(id);
  return sample ? Promise.resolve(sample) : fetchFonditaById(id, { throwOnError: true }).then((found) => found ?? getPatioById(id));
}

const DEMO_PROFILE_REVIEWS: PublicPatioReview[] = [
  {
    userId: 'demo-review-sofia',
    author: 'Sofía R.',
    stars: 5,
    reasons: ['Sabor casero', 'Buena porción'],
    note: 'El mole está muy bien servido y las tortillas llegan calientes. Regresaría por las enchiladas.',
    timestamp: Date.now() - 1000 * 60 * 60 * 26,
    businessReply: 'Gracias, Sofía. El mole lo preparamos desde temprano; aquí te esperamos.',
    isMine: false,
  },
  {
    userId: 'demo-review-diego',
    author: 'Diego M.',
    stars: 4,
    reasons: ['Precio justo', 'Servicio amable'],
    note: 'Comida sencilla y rica. Al mediodía se llena, pero avanzan rápido.',
    timestamp: Date.now() - 1000 * 60 * 60 * 52,
    isMine: false,
  },
  {
    userId: 'demo-review-mariana',
    author: 'Mariana L.',
    stars: 5,
    reasons: ['Menú variado'],
    note: 'Probé el chile relleno y el agua de horchata. Todo se sintió fresco.',
    timestamp: Date.now() - 1000 * 60 * 60 * 80,
    isMine: false,
  },
  // Fonda Doña Rosa con historia (Parco, 1 dic: «como si ya tuviera seguidores, reseñas…»):
  // corta, típica, larga, crítica, solo estrellas y con respuesta del negocio.
  { userId: 'demo-dev1-5', author: 'Sofía P.', stars: 5, reasons: ['Sabor casero'], note: 'Las enchiladas verdes pican lo justo. Doña Rosa se acuerda de cómo te gusta el café.', timestamp: Date.now() - 1000 * 60 * 60 * 98, businessReply: 'Gracias, Sofía. El café de olla va por la casa la próxima.', isMine: false },
  { userId: 'demo-established-1', author: 'Fernanda T.', stars: 4, reasons: ['Buena porción'], note: 'La sopa de tortilla viene con todo: aguacate, queso y chile pasilla.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 5, isMine: false },
  { userId: 'demo-critical-4', author: 'Raúl V.', stars: 3, reasons: ['Tardaron'], note: 'Rico, pero a las dos de la tarde tardaron casi veinte minutos.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 7, businessReply: 'Tienes razón, Raúl. Ya pusimos a alguien más en la barra a esa hora.', isMine: false },
  { userId: 'demo-longtime-1', author: 'Elena C.', stars: 5, reasons: ['Sabor casero', 'Precio justo'], note: 'Llevo años comiendo aquí entre semana. El mole rojo de los jueves es el mejor de Irrigación y la comida corrida sigue a buen precio aunque todo ha subido. Las tortillas salen del comal y el agua del día nunca está demasiado dulce.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 9, isMine: false },
  { userId: DEMO_ME.id, author: DEMO_ME.name, stars: 5, reasons: ['Sabor casero'], note: 'Las albóndigas en chipotle, como las de mi abuela.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 12, isMine: true },
  { userId: 'demo-dev6-3', author: 'Carmen R.', stars: 5, reasons: ['Servicio amable'], timestamp: Date.now() - 1000 * 60 * 60 * 24 * 15, isMine: false },
  { userId: 'demo-dev1-7', author: 'Daniela F.', stars: 4, reasons: ['Rápido'], note: 'Pedí para llevar y estuvo listo en diez minutos.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 21, isMine: false },
  { userId: 'demo-dev6-7', author: 'Gaby T.', stars: 5, reasons: ['Menú variado'], note: '¡Rico!', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 34, businessReply: 'Gracias, Gaby. Aquí te esperamos.', isMine: false },
];

const DEMO_CRITICAL_REVIEWS: PublicPatioReview[] = [
  { userId: 'demo-critical-1', author: 'Ana P.', stars: 2, reasons: ['Servicio lento'], note: 'La idea es buena, pero esperamos demasiado y varios platos llegaron fríos.', timestamp: Date.now() - 1000 * 60 * 60 * 20, isMine: false },
  { userId: 'demo-critical-2', author: 'Luis G.', stars: 1, reasons: ['No coincidió'], note: 'El menú publicado no coincidía con lo que tenían disponible al llegar.', timestamp: Date.now() - 1000 * 60 * 60 * 46, isMine: false },
  { userId: 'demo-critical-3', author: 'Majo C.', stars: 2, reasons: ['Porción pequeña'], note: 'El lugar se ve bien, aunque la porción fue menor de lo esperado por el precio.', timestamp: Date.now() - 1000 * 60 * 60 * 73, businessReply: 'Gracias por decirnos. Estamos ajustando porciones y tiempos durante estas primeras semanas.', isMine: false },
  { userId: 'demo-critical-4', author: 'Raúl V.', stars: 3, reasons: ['Buen ambiente'], note: 'Buen ambiente y café, todavía tienen que mejorar la coordinación del servicio.', timestamp: Date.now() - 1000 * 60 * 60 * 96, isMine: false },
];

const DEMO_ESTABLISHED_REVIEWS: PublicPatioReview[] = [
  { userId: 'demo-established-1', author: 'Fernanda T.', stars: 5, reasons: ['Sabor casero'], note: 'Venimos desde hace años. El chamorro sigue siendo el plato que siempre pedimos.', timestamp: Date.now() - 1000 * 60 * 60 * 30, isMine: false },
  { userId: 'demo-established-2', author: 'Jorge A.', stars: 4, reasons: ['Servicio amable'], note: 'Porciones generosas y servicio atento. Los domingos suele llenarse.', timestamp: Date.now() - 1000 * 60 * 60 * 70, isMine: false },
  { userId: 'demo-established-3', author: 'Pilar N.', stars: 5, reasons: ['Buena porción', 'Sabor casero'], note: 'Las enmoladas y el chile relleno valen mucho la visita.', timestamp: Date.now() - 1000 * 60 * 60 * 118, isMine: false },
  { userId: DEMO_ME.id, author: DEMO_ME.name, stars: 5, reasons: ['Sabor casero'], note: 'El chamorro se deshace. Pedí tortillas extra y llegaron calientitas.', timestamp: Date.now() - 1000 * 60 * 60 * 140, isMine: true },
];

const DEMO_LONGTIME_PATIO_REVIEWS: PublicPatioReview[] = [
  { userId: 'demo-longtime-1', author: 'Elena C.', stars: 5, reasons: ['Buen café', 'Servicio amable'], note: 'Es de esos lugares confiables a los que siempre se puede volver.', timestamp: Date.now() - 1000 * 60 * 60 * 40, isMine: false },
  { userId: 'demo-longtime-2', author: 'Marco V.', stars: 4, reasons: ['Ambiente tranquilo'], note: 'Buen desayuno y atención constante desde hace tiempo.', timestamp: Date.now() - 1000 * 60 * 60 * 92, isMine: false },
];

// Fotos de clientes en DEV (Unsplash, uso libre): Gringa solo tiene la de un
// cliente; Al pastor tiene la del negocio y, abajo, más de clientes.
const devCustomerPhoto = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&q=75`;
const HOUR = 1000 * 60 * 60;
const DAY = HOUR * 24;
// Casos de largo para las fotos de clientes (docs/design/CONTENT_STRESS_CASES.md):
// nombre de 39; foto de hace 200 días (va al final); la misma persona dos
// veces (va después de las demás); una reseña de 591 letras (la historia) y
// una foto tuya para probar Corregir y Quitar.
const DEMO_DEV1_REVIEWS: PublicPatioReview[] = [
  { userId: 'demo-dev1-1', author: 'Caro M.', stars: 5, reasons: ['Sabor casero'], note: 'La gringa de pastor está buenísima, pídela con piña.', timestamp: Date.now() - HOUR * 5, photos: [
    { url: devCustomerPhoto('1565299585323-38d6b0865b47'), dish: 'Gringas de pastor con queso' },
    // Varias fotos en una visita (21 nov): dos platillos y una sin platillo
    // (sale en la reseña, no en el menú).
    { url: `${devCustomerPhoto('1599974579688-8dbdd335c77f')}&v=caro-2`, dish: 'Suadero' },
    { url: `${devCustomerPhoto('1613514785940-daed07799d9b')}&v=caro-3` },
  ], isMine: false },
  { userId: 'demo-dev1-2', author: 'Iván R.', stars: 4, reasons: ['Buena porción'], note: 'Los de pastor llegan calientitos.', timestamp: Date.now() - HOUR * 26, photos: [{ url: devCustomerPhoto('1624300629298-e9de39c13be5'), dish: 'Al pastor' }], isMine: false },
  { userId: 'demo-dev1-3', author: 'María Guadalupe del Socorro Josefina H.', stars: 5, reasons: ['Sabor casero'], note: 'Volvería.', timestamp: Date.now() - DAY * 3, photos: [{ url: `${devCustomerPhoto('1565299585323-38d6b0865b47')}&v=3`, dish: 'Al pastor' }], isMine: false },
  { userId: 'demo-dev1-2', author: 'Iván R.', stars: 4, reasons: ['Rápido'], note: 'Otra vez bien.', timestamp: Date.now() - DAY * 9, photos: [{ url: `${devCustomerPhoto('1624300629298-e9de39c13be5')}&v=4`, dish: 'Al pastor' }], isMine: false },
  { userId: 'demo-dev1-4', author: 'Leo', stars: 3, reasons: ['Precio justo'], note: 'Bien, sin más.', timestamp: Date.now() - DAY * 200, photos: [{ url: `${devCustomerPhoto('1565299585323-38d6b0865b47')}&v=5`, dish: 'Al pastor' }], isMine: false },
  { userId: 'demo-dev1-5', author: 'Sofía P.', stars: 5, reasons: ['Sabor casero', 'Buena porción'], note: 'Llegué a la una y media, justo cuando salía la primera tanda de suadero. Doña Mary me reconoció de la semana pasada y me guardó lugar en la barra. Pedí tres de suadero y uno de pastor para comparar: el suadero gana, doradito de las orillas y suave por dentro. La salsa verde es de molcajete y se nota. El agua de horchata no está empalagosa. Pagué con tarjeta sin problema. Lo único: a las dos ya no cabe nadie, así que lleguen temprano o pidan para llevar. Volví el jueves con mi hermano y también salimos felices. Ya es mi lugar de los martes y, desde hoy, también de los jueves, sin duda.', timestamp: Date.now() - DAY * 2, photos: [{ url: `${devCustomerPhoto('1599974579688-8dbdd335c77f')}&v=6`, dish: 'Suadero' }], isMine: false },
  { userId: DEMO_ME.id, author: DEMO_ME.name, stars: 4, reasons: ['Rápido'], note: 'Rico y rápido.', timestamp: Date.now() - DAY, photos: [{ url: `${devCustomerPhoto('1551504734-5ee1c4a1479b')}&v=7`, dish: 'Campechanos' }], isMine: true },
  // Identidad del platillo: foto de cuando el menú decía «Tacos de suadero»
  // (sale en «Suadero», que guarda ese otro nombre) y la de arriba escrita en
  // plural, «Gringas…» (se junta sola con «Gringa…»).
  { userId: 'demo-dev1-11', author: 'Arturo V.', stars: 5, reasons: ['Sabor casero'], note: 'De los mejores suaderos de la Narvarte.', timestamp: Date.now() - DAY * 8, photos: [{ url: `${devCustomerPhoto('1613514785940-daed07799d9b')}&v=8`, dish: 'Tacos de suadero' }], isMine: false },
  // Reseñas sin foto, como serán la mayoría: corta, típica, larga, crítica y solo estrellas.
  { userId: 'demo-dev1-6', author: 'Rubén T.', stars: 5, reasons: ['Sabor casero'], note: '¡Rico!', timestamp: Date.now() - HOUR * 3, isMine: false },
  { userId: 'demo-dev1-7', author: 'Daniela F.', stars: 4, reasons: ['Buena porción', 'Rápido'], note: 'La comida corrida alcanza para dos: sopa de fideo, arroz y el guisado del día. El agua de jamaica sin tanta azúcar.', timestamp: Date.now() - DAY * 4, isMine: false },
  { userId: 'demo-dev1-8', author: 'Jorge Alberto R.', stars: 5, reasons: ['Sabor casero', 'Precio justo'], note: 'Vengo desde hace años, desde que la fonda era solo una barra con cuatro bancos. Doña Mary sigue haciendo el mole los jueves y el chile relleno los viernes, y se acuerda de cómo le gusta el café a cada quien. Subieron un poco los precios, como todo, pero la porción sigue siendo generosa y las tortillas salen calientes del comal. Si van en quincena, lleguen antes de la una o esperen tantito: vale la pena. Lo que más extraño es el pozole de los sábados, que ya solo hacen en septiembre.', timestamp: Date.now() - DAY * 6, isMine: false },
  { userId: 'demo-dev1-9', author: 'Mónica S.', stars: 2, reasons: ['Tardaron'], note: 'El caldo llegó tibio y tardaron mucho en traer la cuenta.', timestamp: Date.now() - DAY * 11, isMine: false },
  { userId: 'demo-dev1-10', author: 'Pablo N.', stars: 5, reasons: ['Sabor casero'], timestamp: Date.now() - DAY * 15, isMine: false },
];
// 40 fotos de un solo platillo (Chiles en nogada), para ver «12 de 40», el
// orden y una foto con 12,480 «me gusta» (ver la ficha, caso demo-dev6-1).
const DEV6_AUTHORS = ['Ana L.', 'Beto S.', 'Carmen R.', 'Diego M.', 'Elena V.', 'Fer G.', 'Gaby T.', 'Hugo P.', 'Inés C.', 'Jorge A.', 'Karla N.', 'Luis E.'];
const DEV6_PHOTOS = ['1565299585323-38d6b0865b47', '1624300629298-e9de39c13be5', '1613514785940-daed07799d9b', '1599974579688-8dbdd335c77f', '1551504734-5ee1c4a1479b'];
const DEMO_DEV6_REVIEWS: PublicPatioReview[] = Array.from({ length: 40 }, (_, i) => ({
  userId: `demo-dev6-${(i % DEV6_AUTHORS.length) + 1}`,
  author: DEV6_AUTHORS[i % DEV6_AUTHORS.length],
  stars: 3 + (i % 3),
  reasons: [],
  note: i % 5 === 0 ? 'Vale cada peso.' : undefined,
  timestamp: Date.now() - DAY * (i * 6 + 1),
  photos: [{ url: `${devCustomerPhoto(DEV6_PHOTOS[i % DEV6_PHOTOS.length])}&v=dev6-${i}`, dish: 'Chiles en nogada' }],
  isMine: false,
}));

// Las fotos de muestra traen su vista previa, como las reales.
const withDemoPhotoHashes = (reviews: PublicPatioReview[]) => reviews.map((review) => (review.photos ? {
  ...review,
  photos: review.photos.map((photo) => {
    const hash = demoPhotoHash(photo.url);
    return hash ? { ...photo, hash } : photo;
  }),
} : review));

// Reseñas de prueba de cada lugar «Dev» (solo en desarrollo).
// Más lugares con reseñas (1 dic): así los perfiles de ejemplo tienen historia y Valeria
// reseñó varios lugares, no uno.
const DEMO_MORE_REVIEWS: Record<string, PublicPatioReview[]> = {
  'demo-pozoleria-jalisco': [
    { userId: DEMO_ME.id, author: DEMO_ME.name, stars: 5, reasons: ['Buena porción'], note: 'Pozole rojo de los que ya casi no hay: maciza y cabeza, con su tostada.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 3, isMine: true },
    { userId: 'demo-dev1-11', author: 'Arturo V.', stars: 4, reasons: ['Sabor casero'], note: 'El verde también vale la pena los jueves.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 6, isMine: false },
    { userId: 'demo-review-diego', author: 'Diego M.', stars: 5, reasons: ['Precio justo'], timestamp: Date.now() - 1000 * 60 * 60 * 24 * 18, isMine: false },
  ],
  'demo-elotes-lupita': [
    { userId: DEMO_ME.id, author: DEMO_ME.name, stars: 4, reasons: ['Rápido'], note: 'Esquite con tuétano, pídelo con poquito chile.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 8, isMine: true },
    { userId: 'demo-dev1-1', author: 'Caro M.', stars: 5, reasons: ['Sabor casero'], note: 'Los mejores elotes de la colonia, sin exagerar.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 2, isMine: false },
  ],
  'demo-cocina-carmelita': [
    { userId: DEMO_ME.id, author: DEMO_ME.name, stars: 4, reasons: ['Precio justo'], note: 'Comida corrida completa por 90 pesos y te sirven doble arroz si pides.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 14, isMine: true },
    { userId: 'demo-established-3', author: 'Pilar N.', stars: 5, reasons: ['Buena porción'], note: 'Las tortitas de papa de los viernes.', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 4, isMine: false },
  ],
};

const DEMO_REVIEWS_BY_PATIO: Record<string, () => PublicPatioReview[]> = {
  ...Object.fromEntries(Object.entries(DEMO_MORE_REVIEWS).map(([id, reviews]) => [id, () => reviews])),
  'demo-dev-1': () => withDemoPhotoHashes(DEMO_DEV1_REVIEWS),
  'demo-dev-6': () => withDemoPhotoHashes(DEMO_DEV6_REVIEWS),
  'demo-mi-patio': () => DEMO_PROFILE_REVIEWS,
  'demo-patio-2': () => DEMO_CRITICAL_REVIEWS,
  'demo-patio-3': () => DEMO_ESTABLISHED_REVIEWS,
  'demo-patio-4': () => DEMO_LONGTIME_PATIO_REVIEWS,
};

/** «Comensal nuevo» (Ajustes, desarrollo): quita tus reseñas y fotos de ejemplo de todos los lugares. */
export function emptyDemoMyReviews(): void {
  if (!__DEV__) return;
  for (const reviews of [DEMO_PROFILE_REVIEWS, DEMO_CRITICAL_REVIEWS, DEMO_ESTABLISHED_REVIEWS, DEMO_LONGTIME_PATIO_REVIEWS, DEMO_DEV1_REVIEWS, DEMO_DEV6_REVIEWS, ...Object.values(DEMO_MORE_REVIEWS)]) {
    for (let i = reviews.length - 1; i >= 0; i -= 1) if (reviews[i].isMine) reviews.splice(i, 1);
  }
}

function withDemoProfileReviews(patioId: string, reviews: PublicPatioReview[]) {
  if (!__DEV__) return reviews;
  const demo = DEMO_REVIEWS_BY_PATIO[patioId];
  if (patioId === 'demo-mi-patio' && isNewBusinessDemo()) return reviews;
  return demo ? [...reviews, ...demo()] : reviews;
}

/** Las reseñas de ejemplo de un lugar (Actividad del negocio de ejemplo: las mismas de su ficha). */
export function demoPatioReviews(patioId: string): PublicPatioReview[] {
  if (!__DEV__ || (patioId === 'demo-mi-patio' && isNewBusinessDemo())) return [];
  return DEMO_REVIEWS_BY_PATIO[patioId]?.() ?? [];
}

/** La gente de las reseñas «Dev», para seguir y para las listas de seguidores de prueba. */
export function demoPeople(): { userId: string; name: string }[] {
  if (!__DEV__) return [];
  const people = new Map<string, string>();
  for (const reviews of Object.values(DEMO_REVIEWS_BY_PATIO)) {
    for (const review of reviews()) if (!review.isMine && !people.has(review.userId)) people.set(review.userId, review.author);
  }
  return [...people].map(([userId, name]) => ({ userId, name }));
}

/** Perfil de prueba: lo que una persona «Dev» reseñó, como lo daría el servidor. */
export function demoReviewsByAuthor(userId: string): AuthorReview[] {
  if (!__DEV__) return [];
  return Object.entries(DEMO_REVIEWS_BY_PATIO)
    .flatMap(([placeId, reviews]) => reviews()
      .filter((review) => review.userId === userId)
      .map((review) => ({
        reviewId: `${review.userId}-${review.timestamp}`,
        placeId,
        placeName: getPatioById(placeId)?.name ?? 'Lugar de prueba',
        stars: review.stars,
        note: review.note,
        timestamp: review.timestamp,
        ...(review.photos ? { photos: review.photos } : {}),
        ...(review.businessReply ? { businessReply: review.businessReply } : {}),
      })))
    .sort((a, b) => b.timestamp - a.timestamp);
}

function cleanParam(id: PatioParam): string | undefined {
  return Array.isArray(id) ? id[0] : id;
}

function patioStatus(patio: Patio): boolean | null {
  return patioCardOpenState(patio);
}

// Tu ficha tal como quedó (Parco, 23 dic 2026: Mi Patio se iba a negro medio segundo en cada cambio
// de pestaña). Al volver sale de una vez y se pone al día en su lugar, como recomienda Google para lo
// que ya se cargó (Android, «Build an offline-first app»: «Present users with local data immediately
// instead of waiting for the first network call»). Solo vale si en este teléfono no cambió el menú
// desde que se leyó (`lib/menu-changes`): nunca enseña un menú viejo. La ficha de otro negocio
// sigue esperando su menú: pudo publicar desde otro teléfono. Tampoco pasa de un día a otro.
type RememberedFicha = {
  day: string;
  menuVersion: number;
  patio: Patio;
  liveMenu: FonditaPublicMenu | null;
  highlights: PatioHighlights;
  dishLikeCounts: Record<string, number>;
  ownPro: boolean;
};
const rememberedFichas = new Map<string, RememberedFicha>();
function rememberedFicha(id: string | undefined, own: boolean): RememberedFicha | undefined {
  const found = own && id ? rememberedFichas.get(id) : undefined;
  return found && found.day === localMenuDate() && found.menuVersion === menuVersion() ? found : undefined;
}

export function usePatioDetailController(id: PatioParam, { own = false }: { own?: boolean } = {}) {
  const [patio, setPatio] = useState<Patio | null>(() => rememberedFicha(cleanParam(id), own)?.patio ?? null);
  const [loading, setLoading] = useState(() => !rememberedFicha(cleanParam(id), own));
  const [liveMenu, setLiveMenu] = useState<FonditaPublicMenu | null>(() => rememberedFicha(cleanParam(id), own)?.liveMenu ?? null);
  // La versión de los menús con la que se leyó el menú que se ve (`lib/menu-changes`).
  const menuSeen = useRef(rememberedFicha(cleanParam(id), own)?.menuVersion ?? -1);
  const [isSaved, setIsSaved] = useState(() => !!cleanParam(id) && !!peekFavoritePatioIds()?.includes(cleanParam(id)!));
  // Hasta saber si ya lo sigues, el botón no se muestra: antes salía
  // «Seguir» en naranja y medio segundo después cambiaba a «Siguiendo».
  const [savedKnown, setSavedKnown] = useState(() => peekFavoritePatioIds() !== null);
  const [userReview, setUserReview] = useState<PatioRating | null>(null);
  // Seguidores y «me gusta» del lugar: llegan con la ficha (ver abajo).
  const [stats, setStats] = useState<BusinessStats | null>(() => {
    const clean = cleanParam(id);
    return clean ? peekBusinessStats(clean) ?? null : null;
  });
  // Lo que va arriba y en el menú también llega con la ficha: su promoción y su platillo
  // recomendado, los «me gusta» de cada platillo y, en la tuya, la estrella de Pro. Antes los pedía
  // la ficha ya abierta y la promoción aparecía después, empujando el menú (Parco, 22 dic 2026).
  const [highlights, setHighlights] = useState<PatioHighlights>(() => rememberedFicha(cleanParam(id), own)?.highlights ?? NO_HIGHLIGHTS);
  const [dishLikeCounts, setDishLikeCounts] = useState<Record<string, number>>(() => rememberedFicha(cleanParam(id), own)?.dishLikeCounts ?? {});
  const [ownPro, setOwnPro] = useState(() => rememberedFicha(cleanParam(id), own)?.ownPro ?? false);
  const cleanId = cleanParam(id);
  const patioId = patio?.id;
  const reviewsPaged = usePatioReviews(cleanId, withDemoProfileReviews);
  const refreshReviews = reviewsPaged.refresh;
  // No contestó la lectura del lugar o de su menú: se queda lo que había y se dice.
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // El día de lo que se ve: lo de «hoy» no pasa a mañana.
  const dayRead = useRef(localMenuDate());
  const alive = useRef(cleanId);
  alive.current = cleanId;

  const refreshPlace = useCallback(() => {
    if (!cleanId) return;
    const current = () => alive.current === cleanId;
    const day = localMenuDate();
    if (dayRead.current !== day) {
      dayRead.current = day;
      setLiveMenu(null);
      setPatio((shown) => shown && withoutTodayMenu(shown));
    }
    const menuAsked = menuVersion();
    Promise.all([
      loadLiveMenu(cleanId).then((menu) => { if (current()) { menuSeen.current = menuAsked; setLiveMenu(menu); } }),
      loadPlace(cleanId).then((found) => { if (current() && found) setPatio(found); }),
    ]).then(
      () => { if (current()) setLoadFailed(false); },
      () => { if (current()) setLoadFailed(true); },
    );
  }, [cleanId]);

  useEffect(() => {
    let active = true;
    const remembered = rememberedFicha(cleanId, own);
    setPatio(remembered?.patio ?? null);
    setLiveMenu(remembered?.liveMenu ?? null);
    menuSeen.current = remembered?.menuVersion ?? -1;
    dayRead.current = remembered?.day ?? localMenuDate();
    setLoadFailed(false);
    setUserReview(null);
    setHighlights(remembered?.highlights ?? NO_HIGHLIGHTS);
    setDishLikeCounts(remembered?.dishLikeCounts ?? {});
    setOwnPro(remembered?.ownPro ?? false);
    // Con la copia en memoria se sabe de inmediato; si no, se espera al disco.
    const known = peekFavoritePatioIds();
    setIsSaved(!!cleanId && !!known?.includes(cleanId));
    setSavedKnown(known !== null);
    setLoading(!remembered);
    if (!cleanId) {
      setStats(null);
      setLoading(false);
      return;
    }

    // Todo se pide junto con la ficha y ella lo espera: así abre ya con sus seguidores, su
    // calificación, la distancia y su menú, y nada se reacomoda enfrente (Parco, 22 dic 2026:
    // «se reacomodan los seguidores»; en su video la calificación llegaba después y bajaba los
    // datos a su renglón). Los seguidores y las reseñas que ya se sabían de ese lugar se ven de
    // una vez y se ponen al día; el menú siempre se espera, para no enseñar uno viejo.
    const knownStats = peekBusinessStats(cleanId);
    setStats(knownStats ?? null);
    const statsLoad = getBusinessStats(cleanId).then((value) => { if (active) setStats(value); }).catch(() => {});
    const reviewsLoad = refreshReviews();
    const menuAsked = menuVersion();
    const menuArrived = loadLiveMenu(cleanId).then((menu) => { if (active) { menuSeen.current = menuAsked; setLiveMenu(menu); } }).catch(() => { if (active) setLoadFailed(true); });
    const highlightsArrived = getPatioHighlights(cleanId).then((value) => { if (active) setHighlights(value); }).catch(() => {});
    const likesArrived = getDishLikeCounts(cleanId).then((counts) => { if (active) setDishLikeCounts(likesByDish(counts)); }).catch(() => {});
    const proArrived = own ? getProStatus(cleanId).then((status) => { if (active) setOwnPro(!!status?.proUntil); }).catch(() => {}) : null;
    const statsArrived = knownStats === undefined ? statsLoad : null;
    const reviewsArrived = hasLoadedReviews(cleanId) ? null : reviewsLoad;
    loadPlace(cleanId).then(async (found) => {
      if (!active) return;
      // Recordada, ya se ve: lo nuevo se pone en su lugar conforme llega.
      if (found && !remembered) await Promise.race([Promise.all([statsArrived, reviewsArrived, menuArrived, highlightsArrived, likesArrived, proArrived, refreshKnownLocation()]), wait(HERO_WAIT_MS)]);
      if (!active) return;
      if (found || !remembered) setPatio(found);
      setLoading(false);
    }).catch(() => { if (active) { setLoadFailed(true); setLoading(false); } });
    return () => { active = false; };
  }, [cleanId, own, refreshReviews, attempt]);

  const retry = useCallback(() => {
    if (patio) refreshPlace();
    else setAttempt((value) => value + 1);
  }, [patio, refreshPlace]);

  // Lo que se ve de tu ficha queda recordado para la próxima vez (ver `rememberedFichas`).
  useEffect(() => {
    if (!own || !cleanId || !patio || loading) return;
    rememberedFichas.set(cleanId, { menuVersion: menuSeen.current, patio, liveMenu, highlights, dishLikeCounts, ownPro, day: dayRead.current });
  }, [own, cleanId, patio, loading, liveMenu, highlights, dishLikeCounts, ownPro]);

  // Se vuelven a contar cuando la persona lo sigue o deja de seguir, para que el número no se
  // quede atrás.
  const statsSaved = useRef(isSaved);
  useEffect(() => {
    if (!cleanId || statsSaved.current === isSaved) return;
    statsSaved.current = isSaved;
    let active = true;
    getBusinessStats(cleanId).then((value) => { if (active) setStats(value); }).catch(() => {});
    return () => { active = false; };
  }, [cleanId, isSaved]);

  useEffect(() => {
    if (!patioId) return;
    let active = true;
    void registerPatioView(patioId).catch(() => {});
    getFavoritePatioIds()
      .then((ids) => { if (active) setIsSaved(ids.includes(patioId)); })
      .catch(() => {})
      .finally(() => { if (active) setSavedKnown(true); });
    return () => { active = false; };
  }, [patioId]);

  const focusedOnce = useRef<string | undefined>(undefined);
  useFocusEffect(
    useCallback(() => {
      if (!cleanId) return undefined;
      let active = true;
      // Al abrirla ya se pidió todo junto (arriba). Al volver a ella, se pone al día: volver del
      // editor debe traer la disponibilidad actual, incluso si la pestaña Mi Patio siguió
      // montada. DEV usa la misma conversión pública.
      const back = focusedOnce.current === cleanId;
      focusedOnce.current = cleanId;
      if (back) {
        void refreshReviews();
        refreshPlace();
        // En Mi Patio, la promoción recién mandada ya se ve al volver.
        getPatioHighlights(cleanId).then((value) => { if (active) setHighlights(value); }).catch(() => {});
        if (own) getProStatus(cleanId).then((status) => { if (active) setOwnPro(!!status?.proUntil); }).catch(() => {});
      }
      Promise.all([getPatioRating(cleanId), getFavoritePatioIds()]).then(([rating, favoriteIds]) => {
        if (active) {
          setUserReview(rating);
          setIsSaved(favoriteIds.includes(cleanId));
        }
      }).catch(() => {});
      return () => {
        active = false;
      };
    }, [cleanId, own, refreshReviews, refreshPlace]),
  );

  const status = useMemo(() => (patio ? patioStatus(patio) : null), [patio]);
  const isClosed = status === false;
  // Aviso "cierra pronto" — solo cuando de verdad está abierto ahora mismo.
  // Ventana compartida de 30 min para tarjetas y detalle.
  const cierraProntoMin = useMemo(() => {
    if (!patio || status !== true) return null;
    const min = minutosParaCerrar(patio.weeklyHours);
    return min != null && min <= 30 ? min : null;
  }, [patio, status]);
  const soldOut = patio?.soldOut === true;
  const tidy = (list: PatioMenuSection[]) => list.map((section) => ({
      ...section,
      section: cleanMenuText(section.section) || section.section,
      items: section.items.map((item) => ({
        ...item,
        name: cleanMenuText(item.name) || item.name,
        ...(() => {
          const description = cleanMenuDescription(item.description);
          const inferredPrice = !item.price && description?.match(/^\(\s*(\$\s*[\d,.]+)\s*\)$/)?.[1];
          return {
            description: inferredPrice ? undefined : description,
            price: item.price || inferredPrice,
          };
        })(),
      })),
    }));
  const sections = useMemo(() => tidy(liveMenu?.sections ?? patio?.menu ?? []), [liveMenu, patio]);
  // Precios del menú de hoy y la carta de siempre (2026-11-14).
  const menuPrices = useMemo(() => (liveMenu ? liveMenu.prices : patio?.menuPrices) ?? [], [liveMenu, patio]);
  const carta = useMemo(() => tidy(liveMenu ? liveMenu.carta : patio?.carta ?? []), [liveMenu, patio]);
  const hoy = useMemo(() => (patio ? horarioDeHoy(patio.weeklyHours) : null), [patio]);
  const rangoHoy = useMemo(() => {
    if (!patio) return '';
    if (!patio.weeklyHours?.length) return 'Sin horario';
    if (!hoy) return 'Sin horario hoy';
    if (hoy.cerrado) return 'Cerrado hoy';
    return hoursRange(hoy.abre, hoy.cierra) || 'Sin horario hoy';
  }, [hoy, patio]);
  const proxTexto = useMemo(() => (patio ? proximaAperturaTexto(patio.weeklyHours) : null), [patio]);
  const menuPrice = menuPrices[0]?.price ?? sections.find((section) => publicPrice(section.price))?.price;
  const priceLabel = menuPrice ? publicCurrency(menuPrice) : publicPrice(patio?.price);
  const todayLabel = DIA_CORTO[hoy?.dia ?? new Date().getDay()];

  const handleBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/explorar');
  }, []);

  // Número del negocio: llamar o WhatsApp, lo que el negocio tenga.
  const handleCall = useCallback(() => {
    if (!patio?.phone) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Linking.openURL(phoneCallUrl(patio.phone)).catch(() => {
      Alert.alert(noWidow('No pudimos abrir el teléfono'), noWidow('Inténtalo otra vez.'));
    });
  }, [patio]);

  const handleWhatsapp = useCallback(() => {
    if (!patio?.phone) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Linking.openURL(whatsappUrl(patio.phone, patio.name)).catch(() => {
      Alert.alert(noWidow('No pudimos abrir WhatsApp'), noWidow('Revisa que esté instalado e inténtalo otra vez.'));
    });
  }, [patio]);

  const handleToggleSaved = useCallback(async () => {
    if (!patio) return;
    const next = await toggleFavoritePatio(patio.id);
    setIsSaved(next.includes(patio.id));
    // La háptica de seguir de toda la app (components/follow-button).
    Haptics.selectionAsync().catch(() => {});
  }, [patio]);

  const handleShare = useCallback(() => {
    if (patio) void sharePatio(patio);
  }, [patio]);

  const handleStarPress = useCallback((stars: number) => {
    if (!patio) return;
    router.push({ pathname: '/resena/[id]', params: { id: patio.id, stars: String(stars) } });
  }, [patio]);

  return {
    cierraProntoMin,
    cleanId,
    handleBack,
    handleCall,
    handleWhatsapp,
    handleShare,
    handleStarPress,
    handleToggleSaved,
    hoy,
    isClosed,
    isSaved,
    savedKnown,
    loading,
    loadFailed,
    retry,
    patio,
    patioId,
    businessStats: stats,
    highlights,
    setHighlights,
    dishLikeCounts,
    setDishLikeCounts,
    ownPro,
    priceLabel,
    menuPrices,
    carta,
    proxTexto,
    rangoHoy,
    reviews: reviewsPaged.known,
    reviewsPaged,
    sections,
    soldOut,
    status,
    todayLabel,
    userRating: userReview?.stars ?? null,
    userReview,
  };
}
