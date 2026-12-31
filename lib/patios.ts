import { isBusinessLogoUrl } from './business-logo-url';
import { isDishPhotoUrl } from './dish-photo-url';
import { isPhotoHash } from './photo-hash';
import { cleanAliases } from './dish-identity';
import { autoVegetarian, isVegetarian } from './dish-diet';
import { supabase } from './supabase';
import { localMenuDate } from './menu-date';
import { normalizeMenuData, type MenuData } from './menu-store';
import { cleanMenuText } from './menu';
import { publicCurrency } from './prices';
import { publicMenuPrices, withMenuPrecios, type PublicMenuPrice } from './menu-prices';
import { isModalidad, onMapToday, positionsFor, type Modalidad, type Position, type Punto } from './puntos';
import { placeSpend, type PlaceSpend } from './spend';
import {
  deserialize,
  migrarStringLegacy,
  horarioDeHoy,
  hoursRange,
  type HorarioSemanal,
} from './horario';

export type PatioMenuItem = {
  name: string;
  description?: string;
  price?: string;
  tags?: string[];
  /** Foto del platillo: se ve manteniéndolo presionado en la ficha. */
  photo?: string;
  /** Vista previa instantánea de la foto (lib/photo-hash.ts). */
  photoHash?: string;
  /** Otros nombres del mismo platillo confirmados por el negocio (lib/dish-identity.ts). */
  aliases?: string[];
  /** El negocio marcó que hoy ya se acabó. */
  soldOut?: boolean;
  /** Vegetariano: lo leyó Patio o lo marcó el negocio (lib/dish-diet.ts). */
  vegetarian?: boolean;
};

export type PatioMenuSection = {
  section: string;
  price?: string;
  items: PatioMenuItem[];
};

export type Patio = {
  id: string;
  name: string;
  // Multi-tag: un lugar puede traer varias etiquetas atómicas a la vez
  // (ej. ['Elotes', 'Botanas']), igual que Google Places/Yelp. Nunca vacío
  // en la práctica — usa ['Fondita'] como fallback cuando no hay dato.
  // Para UI de una sola línea (pin, subtítulo compacto) usa categories[0].
  categories: string[];
  area: string;
  price: string;
  address: string;
  open: string;
  rating: string;
  ratingCount?: number;
  reason: string;
  latitude: number;
  longitude: number;
  x: number;
  y: number;
  menu: PatioMenuSection[];
  // Presence of a nonempty publication for today's business date, independent
  // of the permanent menu used as a content fallback.
  hasTodayMenu?: boolean;
  payments: string[];
  weeklyHours: HorarioSemanal | null;
  patioJoinedAt?: string;
  // Fecha real de apertura del negocio. Nunca sustituir con la fecha de alta en Patio.
  businessOpenedAt?: string;
  /** Escribió su historia (`lib/place-story.ts`): «Abrió en» la abre. */
  hasStory?: boolean;
  // Distinción propia de Patio. En producción debe venir de señales verificables.
  isNeighborhoodFavorite?: boolean;
  // Confirma identidad/control del negocio; no certifica calidad ni reputación.
  isVerifiedBusiness?: boolean;
  // Agotado es disponibilidad de inventario, no estado de horario.
  soldOut?: boolean;
  // Foto del lugar que subió el negocio (alta o «Editar mi negocio»); sin ella
  // la ficha usa su foto botánica de siempre.
  photoUrl?: string;
  // Logo opcional del negocio; solo sale en el recuadro de las listas (28 nov).
  logoUrl?: string;
  // Número del negocio (opcional): llamar y, si lo marca, WhatsApp.
  phone?: string;
  whatsapp?: boolean;
  /** CLABE (18) o tarjeta (16) para pagar por transferencia, si el negocio la puso (17 dic 2026).
   *  Solo los lugares de ejemplo la traen puesta: la real se pide al abrirla (`fetchTransferAccount`). */
  transferAccount?: string;
  transferTitular?: string;
  /** El negocio tiene una cuenta que mostrar. */
  transferAvailable?: boolean;
  // Precios del menú de hoy («Completo $95», «Solo guisado $70»).
  menuPrices?: PublicMenuPrice[];
  // Cuánto gastan por persona, cuando 5 reseñas o más lo dicen (lib/spend.ts).
  spend?: PlaceSpend;
  // La carta de siempre, cuando además hay menú de hoy (sin menú de hoy, la
  // carta ocupa `menu`).
  carta?: PatioMenuSection[];
  // Dónde vende (2026-11-21, lib/puntos.ts): en su local (y otras sucursales),
  // en tianguis o sobre ruedas, o solo a domicilio.
  modalidad?: Modalidad;
  puntos?: Punto[];
  // Hoy, además del pin principal (`latitude`/`longitude`): otras sucursales.
  extraPositions?: Position[];
  /** Hoy no sale en el mapa: solo a domicilio, o un tianguis que hoy no sale (lib/puntos). */
  offMap?: boolean;
  // Hora límite para pedir («11:00»).
  pedidosHasta?: string;
  // Cuándo revisó el negocio los precios de su carta (ISO): «Precios de noviembre».
  cartaPreciosAl?: string;
};

type WhereTheySell = { modalidad: Modalidad; pedidosHasta?: string; puntos: Punto[] };

// Dónde vende cada negocio, en dos lecturas aparte: si el servidor aún no
// tiene estas tablas, el mapa y la ficha salen igual que antes.
async function fetchWhereTheySell(ids: string[]): Promise<Map<string, WhereTheySell>> {
  const result = new Map<string, WhereTheySell>();
  const realIds = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  if (!realIds.length) return result;
  const [modes, places] = await Promise.allSettled([
    supabase.from('negocios').select('id, modalidad, pedidos_hasta').in('id', realIds),
    supabase.from('negocio_puntos').select('id, negocio_id, nombre, direccion, latitude, longitude, dias, orden').in('negocio_id', realIds).order('orden'),
  ]);
  const ensure = (id: string) => {
    let entry = result.get(id);
    if (!entry) { entry = { modalidad: 'local', puntos: [] }; result.set(id, entry); }
    return entry;
  };
  if (modes.status === 'fulfilled' && !modes.value.error) {
    for (const row of (modes.value.data ?? []) as { id: string; modalidad?: unknown; pedidos_hasta?: unknown }[]) {
      const entry = ensure(row.id);
      if (isModalidad(row.modalidad)) entry.modalidad = row.modalidad;
      if (typeof row.pedidos_hasta === 'string' && /^\d{2}:\d{2}$/.test(row.pedidos_hasta)) entry.pedidosHasta = row.pedidos_hasta;
    }
  }
  if (places.status === 'fulfilled' && !places.value.error) {
    for (const row of (places.value.data ?? []) as { id: string; negocio_id: string; nombre: string; direccion: string | null; latitude: number; longitude: number; dias: number[] | null }[]) {
      ensure(row.negocio_id).puntos.push({
        id: row.id,
        nombre: row.nombre,
        ...(row.direccion ? { direccion: row.direccion } : {}),
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        ...(Array.isArray(row.dias) && row.dias.length ? { dias: row.dias.map(Number) } : {}),
      });
    }
  }
  return result;
}

type PlaceOrigin = { area?: string; businessOpenedAt?: string; hasStory?: boolean };

// Colonia (la pone Patio al marcar el mapa) y año en que abrió (lo dice el
// negocio), en una lectura aparte: si el servidor aún no tiene las columnas
// (20261204090000), todo sale igual.
async function fetchPlaceOrigins(ids: string[]): Promise<Map<string, PlaceOrigin>> {
  const result = new Map<string, PlaceOrigin>();
  const realIds = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  if (!realIds.length) return result;
  const { data, error } = await supabase.from('negocios').select('id, colonia, abrio_en, tiene_historia').in('id', realIds);
  if (error || !data) return result;
  for (const row of data as { id: string; colonia?: string | null; abrio_en?: number | null; tiene_historia?: boolean | null }[]) {
    result.set(row.id, {
      ...(row.colonia?.trim() ? { area: row.colonia.trim() } : {}),
      ...(row.abrio_en ? { businessOpenedAt: `${row.abrio_en}-01-01` } : {}),
      ...(row.tiene_historia ? { hasStory: true } : {}),
    });
  }
  return result;
}

// Cuánto gastan por persona (5 dic 2026, migración 20261205100000): el servidor solo
// entrega lugares con 5 reseñas o más que lo dicen. Sin la función, el precio sale del menú.
async function fetchPlaceSpend(ids: string[]): Promise<Map<string, PlaceSpend>> {
  const result = new Map<string, PlaceSpend>();
  const realIds = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  if (!realIds.length) return result;
  const { data, error } = await supabase.rpc('place_spend', { target_negocios: realIds });
  if (error || !Array.isArray(data)) return result;
  for (const row of data as { negocio_id: string; spend1: number; spend2: number; spend3: number; spend4: number }[]) {
    const spend = placeSpend([row.spend1, row.spend2, row.spend3, row.spend4]);
    if (spend) result.set(row.negocio_id, spend);
  }
  return result;
}

type PlaceImages = { photoUrl?: string; logoUrl?: string };
type PlaceImageRow = { id: string; foto_url?: string | null; logo_url?: string | null };

// Foto y logo del lugar, en una lectura aparte: si el servidor aún no deja leer
// el logo (o la foto), las listas y la ficha salen igual.
async function fetchPlaceImages(ids: string[]): Promise<Map<string, PlaceImages>> {
  const result = new Map<string, PlaceImages>();
  const realIds = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  if (!realIds.length) return result;
  let rows: PlaceImageRow[] = [];
  const both = await supabase.from('negocios').select('id, foto_url, logo_url').in('id', realIds);
  if (!both.error) rows = both.data as PlaceImageRow[];
  else {
    const photo = await supabase.from('negocios').select('id, foto_url').in('id', realIds);
    if (!photo.error) rows = photo.data as PlaceImageRow[];
  }
  for (const row of rows) {
    result.set(row.id, {
      ...(row.foto_url ? { photoUrl: row.foto_url } : {}),
      ...(isBusinessLogoUrl(row.logo_url) ? { logoUrl: row.logo_url } : {}),
    });
  }
  return result;
}

/** Lugares de ejemplo (DEV) que ya traen dónde venden: la misma regla que los reales. */
function withOwnWhere(patio: Patio): Patio {
  return patio.modalidad ? withWhereTheySell(patio, { modalidad: patio.modalidad, puntos: patio.puntos ?? [], ...(patio.pedidosHasta ? { pedidosHasta: patio.pedidosHasta } : {}) }) : patio;
}

/** El pin principal es donde está hoy; los demás lugares de hoy van aparte. */
function withWhereTheySell(patio: Patio, info: WhereTheySell | undefined, weekday = new Date().getDay()): Patio {
  if (!info) return patio;
  const enriched: Patio = {
    ...patio,
    modalidad: info.modalidad,
    ...(info.pedidosHasta ? { pedidosHasta: info.pedidosHasta } : {}),
    ...(info.puntos.length ? { puntos: info.puntos } : {}),
  };
  const positions = positionsFor(enriched, weekday);
  if (!onMapToday(enriched, weekday)) return { ...enriched, offMap: true };
  if (!positions.length) return enriched;
  return {
    ...enriched,
    latitude: positions[0].latitude,
    longitude: positions[0].longitude,
    ...(positions.length > 1 ? { extraPositions: positions.slice(1) } : {}),
  };
}

// Deriva el horario semanal de una fila: jsonb nuevo, o fallback al string viejo.
function weeklyFromRow(horarioSemanal: unknown, horario: string | null): HorarioSemanal | null {
  return deserialize(horarioSemanal) ?? migrarStringLegacy(horario);
}

// "open" para tarjetas (explorar): el rango de HOY si hay horario semanal,
// si no el string legacy crudo.
function openLabel(weekly: HorarioSemanal | null, horario: string | null): string {
  const hoy = horarioDeHoy(weekly);
  if (hoy && !hoy.cerrado && hoy.abre && hoy.cierra) {
    return hoursRange(hoy.abre, hoy.cierra);
  }
  return horario ?? '';
}

export type PatioDishMatch = {
  patio: Patio;
  section: string;
  item: PatioMenuItem;
  score: number;
};

function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const MOCK_PATIOS: Patio[] = [
  {
    id: 'cochitacos',
    name: 'Cochitacos',
    categories: ['Tacos'],
    area: 'Irrigación',
    price: '$100-120',
    address: 'Presa Las Vírgenes 101',
    open: '8am-5pm',
    rating: '5.0',
    reason: 'Tacos cerca de Irrigación',
    latitude: 19.44358,
    longitude: -99.20564,
    x: 24,
    y: 30,
    menu: [
      {
        section: 'TACOS',
        items: [
          { name: 'Taco de cochinita', price: '$32', tags: ['tacos', 'cochinita', 'cerdo'] },
          { name: 'Orden para compartir', price: '$120', tags: ['tacos', 'orden', 'compartir'] },
          { name: 'Chamorro en taco', price: '$38', tags: ['tacos', 'chamorro'] },
        ],
      },
      { section: 'BEBIDAS', items: [{ name: 'Agua fresca', tags: ['bebida', 'agua'] }, { name: 'Refresco', tags: ['bebida'] }] },
    ],
    payments: ['Efectivo', 'Transferencia'],
    businessOpenedAt: '2018-08-11',
    isNeighborhoodFavorite: true,
    weeklyHours: null,
  },
  {
    id: 'cintora-taqueria',
    name: 'Cíntora Taquería',
    categories: ['Tacos'],
    area: 'Irrigación',
    price: '$',
    address: 'Calz. Legaria 800A',
    open: '9am-6pm',
    rating: '5.0',
    reason: 'Sobre Legaria',
    latitude: 19.44578,
    longitude: -99.20341,
    x: 62,
    y: 27,
    menu: [
      {
        section: 'TACOS',
        items: [
          { name: 'Taco al pastor', price: '$24', tags: ['tacos', 'pastor'] },
          { name: 'Bistec con queso', price: '$38', tags: ['tacos', 'bistec', 'queso'] },
          { name: 'Suadero', price: '$26', tags: ['tacos', 'suadero'] },
        ],
      },
      { section: 'BEBIDAS', items: [{ name: 'Agua', tags: ['bebida'] }, { name: 'Refresco', tags: ['bebida'] }] },
    ],
    payments: ['Efectivo'],
    businessOpenedAt: '2015-04-18',
    weeklyHours: null,
  },
  {
    id: 'don-bonachon',
    name: 'Don Bonachón',
    categories: ['Restaurante'],
    area: 'Irrigación',
    price: '$',
    address: 'Presa Endo 17A',
    open: '8am-4pm',
    rating: '5.0',
    reason: 'Comida de barrio',
    latitude: 19.44226,
    longitude: -99.20216,
    x: 46,
    y: 48,
    menu: [
      {
        section: 'MENÚ DEL DÍA',
        items: [
          { name: 'Mole rojo con arroz', price: '$95', tags: ['mole', 'pollo', 'comida corrida', 'guisado'] },
          { name: 'Sopa del día', tags: ['sopa', 'entrada'] },
          { name: 'Agua de jamaica', tags: ['agua', 'bebida'] },
        ],
      },
    ],
    payments: ['Efectivo', 'Tarjeta'],
    businessOpenedAt: '2009-10-03',
    isNeighborhoodFavorite: true,
    weeklyHours: null,
  },
  {
    id: 'aaattaco',
    name: 'AAATTACO',
    categories: ['Tacos'],
    area: 'Irrigación',
    price: '$',
    address: 'Av. Irrigación 126',
    open: '9am-5pm',
    rating: '5.0',
    reason: 'Guisados para comer rápido',
    latitude: 19.43986,
    longitude: -99.20095,
    x: 76,
    y: 60,
    menu: [
      {
        section: 'GUISADOS',
        items: [
          { name: 'Taco de chicharrón', price: '$28', tags: ['tacos', 'guisado', 'chicharron'] },
          { name: 'Tinga de pollo', price: '$28', tags: ['tacos', 'guisado', 'pollo'] },
          { name: 'Papa con chorizo', price: '$28', tags: ['tacos', 'guisado'] },
        ],
      },
      { section: 'EXTRAS', items: [{ name: 'Arroz rojo', tags: ['arroz'] }, { name: 'Agua del día', tags: ['agua', 'bebida'] }] },
    ],
    payments: ['Efectivo', 'Transferencia'],
    businessOpenedAt: '2020-02-21',
    weeklyHours: null,
  },
  {
    id: 'vianca',
    name: 'Restaurante Vianca',
    categories: ['Restaurante'],
    area: 'Irrigación',
    price: '$',
    address: 'Presa Angostura 167 A',
    open: '10am-6pm',
    rating: '5.0',
    reason: 'Opción de comida en la zona',
    latitude: 19.44116,
    longitude: -99.20786,
    x: 34,
    y: 64,
    menu: [
      {
        section: 'MENÚ DEL DÍA',
        items: [
          { name: 'Enchiladas de mole', price: '$105', tags: ['enchiladas', 'mole', 'pollo'] },
          { name: 'Caldo tlalpeño', price: '$90', tags: ['caldo', 'pollo'] },
          { name: 'Agua de anís', tags: ['anis', 'agua', 'bebida'] },
        ],
      },
      {
        section: 'POSTRES',
        items: [
          { name: 'Gelatina de anís', price: '$35', tags: ['anis', 'gelatina', 'postre'] },
          { name: 'Flan casero', price: '$40', tags: ['postre'] },
        ],
      },
    ],
    payments: ['Efectivo', 'Tarjeta'],
    businessOpenedAt: '2011-07-16',
    weeklyHours: null,
  },
];

// Taxonomía de giros: lib/patio-categories.ts (sin dependencias, la usan el
// mapa y los filtros).
export { PATIO_CATEGORIES } from './patio-categories';

// Fallback para filas de Supabase que todavía no tienen `categorias` (text[])
// poblado: deriva etiquetas atómicas desde el `tipo_negocio` legacy (single
// value). El caso 'elotes' es especial — antes de este cambio esa era la
// ÚNICA etiqueta compuesta "Elotes y botanas"; se expande a las dos atómicas
// para no perder significado en datos viejos sin migrar fila por fila.
function tipoLabels(tipo: string | null): string[] {
  const map: Record<string, string[]> = {
    fondita: ['Fondita'],
    taqueria: ['Tacos'],
    reposteria: ['Postres'],
    mariscos: ['Mariscos'],
    antojitos: ['Antojitos'],
    elotes: ['Elotes', 'Botanas'],
    botanas: ['Botanas'],
    bebidas: ['Bebidas'],
    jugos: ['Jugos y fruta'],
    cafeteria: ['Café'],
    restaurante: ['Restaurante'],
    casa: ['Venta en casa'],
    otro: ['Otro'],
  };
  return (tipo && map[tipo]) || ['Fondita'];
}

// Combina la columna nueva `categorias` (si ya trae datos) con el fallback
// derivado de `tipo_negocio`, para no romper filas que aún no se migraron.
// Etiquetas viejas guardadas en Supabase que hoy se muestran con otro nombre.
const LEGACY_CATEGORY_LABELS: Record<string, string> = { 'Repostería': 'Postres', 'Cafetería': 'Café', 'Taquería': 'Tacos' };

function categoriasFromRow(categorias: unknown, tipoNegocio: string | null): string[] {
  const fromColumn = Array.isArray(categorias) ? categorias.filter((c): c is string => typeof c === 'string' && c.length > 0) : [];
  const normalized = fromColumn.map((c) => LEGACY_CATEGORY_LABELS[c] ?? c);
  return normalized.length ? normalized : tipoLabels(tipoNegocio);
}

// En desarrollo, el mapa se llena con lugares sintéticos (lib/demo.ts) además
// de los reales, para poder recorrer la app completa. En producción solo Supabase.
async function withDevPatios(reales: Patio[]): Promise<Patio[]> {
  if (!__DEV__) return reales;
  const { ABC_DEMO_PATIOS, DEMO_PATIOS, DENSITY_DEMO_PATIOS, getDevPublishedPatio } = require('./demo') as typeof import('./demo');
  const published = await getDevPublishedPatio();
  const vistos = new Set(reales.map((p) => p.id));
  const extra = [...(published ? [published] : []), ...MOCK_PATIOS, ...DEMO_PATIOS.map(withOwnWhere), ...DENSITY_DEMO_PATIOS.slice(0, 40), ...ABC_DEMO_PATIOS].filter((p) => !vistos.has(p.id));
  return [...reales, ...extra.map((patio) => ({
    ...patio,
    hasTodayMenu: patio.hasTodayMenu ?? patio.menu.some((section) => section.items.some((item) => item.name.trim())),
  }))];
}

const FONDITAS_BASE_COLUMNS = 'id, nombre, descripcion, direccion, horario, horario_semanal, tipo_negocio, pagos_efectivo, pagos_transferencia, pagos_tarjeta, latitude, longitude';

type PublicMenuEntry = { menu: PatioMenuSection[]; hasTodayMenu: boolean; menuPrices: PublicMenuPrice[]; carta: PatioMenuSection[]; preciosAl?: string };

function publicMenuSections(value: unknown, kind: 'hoy' | 'carta' = 'hoy', auto?: Set<string>): PatioMenuSection[] {
  const normalized = normalizeMenuData(value);
  // Un menú del día guardado antes del 14 nov tiene el precio del menú en su
  // primera sección: sale como precio del menú, no como precio de esa
  // sección. La carta no tiene precios del menú: sus secciones quedan igual.
  const sections = !normalized ? [] : kind === 'carta' ? normalized.secciones : withMenuPrecios(normalized).secciones;
  return sections.flatMap((section) => {
    const items = section.platillos.filter((item) => item.nombre.trim()).map((item) => ({
      name: cleanMenuText(item.nombre) || item.nombre,
      description: cleanMenuText(item.descripcion),
      price: publicCurrency(item.precio) || undefined,
      ...(isDishPhotoUrl(item.foto) ? { photo: item.foto, ...(isPhotoHash(item.fotoHash) ? { photoHash: item.fotoHash } : {}) } : {}),
      ...(cleanAliases(item.antes, item.nombre).length ? { aliases: cleanAliases(item.antes, item.nombre) } : {}),
      ...(kind === 'hoy' && item.agotado ? { soldOut: true } : {}),
      ...(isVegetarian(item, auto) ? { vegetarian: true } : {}),
    }));
    // Un encabezado con precio («MENÚ DEL DÍA $100») sale aunque no tenga platillos debajo.
    return items.length || publicCurrency(section.precio) ? [{ section: cleanMenuText(section.nombre) || section.nombre, price: publicCurrency(section.precio) || undefined, items }] : [];
  });
}

// Two batched reads hydrate both Map and Saved consistently. A permanent menu
// provides useful dishes but must never advertise a publication made today.
async function fetchPublicMenus(ids: string[]): Promise<Map<string, PublicMenuEntry>> {
  const result = new Map<string, PublicMenuEntry>();
  if (!ids.length) return result;
  const today = localMenuDate();
  const [daily, permanent] = await Promise.all([
    supabase.from('menus').select('negocio_id, fecha, secciones, vegetarianos').in('negocio_id', ids).eq('fecha', today),
    supabase.from('cartas').select('negocio_id, secciones, precios_al, vegetarianos').in('negocio_id', ids),
  ]);
  // Si una falla, falla todo: «sin menú» no se guarda como respuesta buena.
  if (daily.error || permanent.error) throw daily.error ?? permanent.error;
  for (const row of permanent.data ?? []) {
    result.set(row.negocio_id, { menu: publicMenuSections(row.secciones, 'carta', autoVegetarian(row.vegetarianos)), hasTodayMenu: false, menuPrices: [], carta: [], ...(typeof row.precios_al === 'string' ? { preciosAl: row.precios_al } : {}) });
  }
  for (const row of daily.data ?? []) {
    if (row.fecha !== today) continue;
    const menu = publicMenuSections(row.secciones, 'hoy', autoVegetarian(row.vegetarianos));
    const normalized = normalizeMenuData(row.secciones);
    // La carta de siempre sigue debajo del menú de hoy.
    const carta = result.get(row.negocio_id)?.menu ?? [];
    const preciosAl = result.get(row.negocio_id)?.preciosAl;
    if (menu.length) result.set(row.negocio_id, { menu, hasTodayMenu: true, menuPrices: normalized ? publicMenuPrices(normalized) : [], carta, ...(preciosAl ? { preciosAl } : {}) });
  }
  return result;
}

// Los lugares públicos que ya se leyeron (Parco, 23 dic 2026: los puntos del Mapa tardaban en salir
// cada vez que volvías a él). Como recomienda Google (Android, «Build an offline-first app»: «Present
// users with local data immediately instead of waiting for the first network call»; web.dev,
// «stale-while-revalidate»), lo que ya se sabía sale de una vez y se pone al día en su lugar.
// Quien los pide al mismo tiempo comparte una sola petición, y si la respuesta no cambió se
// devuelve la misma lista: nada se vuelve a dibujar.
// La copia lleva su día: lo que decía «hoy» no pasa a mañana.
let knownPlaces: { places: Patio[]; json: string; day: string } | null = null;
let placesRequest: Promise<Patio[]> | null = null;

/** La copia de otro día, sin lo que era de ese «hoy»: queda el lugar con su carta. */
export function withoutTodayMenu(patio: Patio): Patio {
  return patio.hasTodayMenu ? { ...patio, hasTodayMenu: false, menu: patio.carta ?? [], carta: [], menuPrices: [] } : patio;
}

/** Los lugares de la última respuesta, o `null` si todavía no llega ninguna. */
export function knownPublicPlaces(): Patio[] | null {
  if (!knownPlaces) return null;
  const today = localMenuDate();
  if (knownPlaces.day !== today) knownPlaces = { places: knownPlaces.places.map(withoutTodayMenu), json: '', day: today };
  return knownPlaces.places;
}

let onNewPlaces: ((places: Patio[]) => void) | null = null;

/** La app adelanta aquí las fotitos de la lista (lib/photo-prefetch); este archivo no sabe de imágenes. */
export function setPlacesListener(listener: (places: Patio[]) => void) {
  onNewPlaces = listener;
}

export function fetchPublicFonditas(options: { throwOnError?: boolean } = {}): Promise<Patio[]> {
  placesRequest ??= readPublicPlaces({ throwOnError: true })
    .then((places) => {
      const json = JSON.stringify(places);
      const day = localMenuDate();
      if (knownPlaces?.json === json) { knownPlaces.day = day; return knownPlaces.places; }
      knownPlaces = { places, json, day };
      onNewPlaces?.(places);
      return places;
    })
    .finally(() => { placesRequest = null; });
  // Sin señal se queda lo que ya se sabía: un error nunca vacía el Mapa.
  return options.throwOnError ? placesRequest : placesRequest.catch(() => knownPublicPlaces() ?? withDevPatios([]));
}

async function readPublicPlaces(options: { throwOnError?: boolean } = {}): Promise<Patio[]> {
  // `categorias` es una columna nueva (migración 20260816). Si todavía no se
  // aplicó en el proyecto de Supabase, el select con ella falla; reintenta
  // sin la columna para no tumbar el mapa de Foodie mientras se aplica.
  let data: Record<string, unknown>[] | null = null;
  const withCategorias = await supabase
    .from('negocios')
    .select(`${FONDITAS_BASE_COLUMNS}, categorias`)
    .not('nombre', 'is', null)
    .neq('nombre', 'Mi Fondita');
  if (!withCategorias.error && withCategorias.data) {
    data = withCategorias.data as Record<string, unknown>[];
  } else {
    const withoutCategorias = await supabase
      .from('negocios')
      .select(FONDITAS_BASE_COLUMNS)
      .not('nombre', 'is', null)
      .neq('nombre', 'Mi Fondita');
    if (!withoutCategorias.error && withoutCategorias.data) data = withoutCategorias.data as Record<string, unknown>[];
    else if (withoutCategorias.error && options.throwOnError) throw withoutCategorias.error;
  }

  if (!data) return withDevPatios([]);
  const ids = data.map((row) => row.id as string);
  const [menus, where, images, origins, spends] = await Promise.all([fetchPublicMenus(ids), fetchWhereTheySell(ids), fetchPlaceImages(ids), fetchPlaceOrigins(ids), fetchPlaceSpend(ids).catch(() => new Map<string, PlaceSpend>())]);

  return withDevPatios(data.map((row: any): Patio => {
    const weekly = weeklyFromRow(row.horario_semanal, row.horario);
    return withWhereTheySell({
      id: row.id,
      ...images.get(row.id),
      name: row.nombre ?? 'Sin nombre',
      categories: categoriasFromRow(row.categorias, row.tipo_negocio),
      area: origins.get(row.id)?.area ?? '',
      ...(origins.get(row.id)?.businessOpenedAt ? { businessOpenedAt: origins.get(row.id)?.businessOpenedAt } : {}),
      ...(origins.get(row.id)?.hasStory ? { hasStory: true } : {}),
      price: '$',
      address: row.direccion ?? '',
      open: openLabel(weekly, row.horario),
      rating: '',
      reason: row.descripcion ?? '',
      latitude: row.latitude ?? 0,
      longitude: row.longitude ?? 0,
      x: 0,
      y: 0,
      menu: menus.get(row.id)?.menu ?? [],
      hasTodayMenu: menus.get(row.id)?.hasTodayMenu ?? false,
      menuPrices: menus.get(row.id)?.menuPrices ?? [],
      ...(spends.get(row.id) ? { spend: spends.get(row.id) } : {}),
      carta: menus.get(row.id)?.carta ?? [],
      ...(menus.get(row.id)?.preciosAl ? { cartaPreciosAl: menus.get(row.id)?.preciosAl } : {}),
      payments: [
        ...(row.pagos_efectivo ? ['Efectivo'] : []),
        ...(row.pagos_transferencia ? ['Transferencia'] : []),
        ...(row.pagos_tarjeta ? ['Tarjeta'] : []),
      ],
      weeklyHours: weekly,
    }, where.get(row.id));
  }));
}

export async function fetchFonditaById(id: string, options: { throwOnError?: boolean } = {}): Promise<Patio | null> {
  // Mocks y demo (DEV) se resuelven local: sus ids no existen en Supabase.
  const local = (await withDevPatios([])).find((p) => p.id === id);
  if (local) return local;

  const base = 'id, nombre, descripcion, direccion, horario, horario_semanal, tipo_negocio, pagos_efectivo, pagos_transferencia, pagos_tarjeta';
  let row: Record<string, unknown> | null = null;

  // Intenta con `categorias` (migración 20260816) + ubicación; va degradando
  // el select si alguna columna todavía no existe en el proyecto, para no
  // romper la ficha del negocio mientras se aplica la migración.
  const withLocAndCategorias = await supabase.from('negocios').select(`${base}, categorias, latitude, longitude`).eq('id', id).maybeSingle();
  if (!withLocAndCategorias.error && withLocAndCategorias.data) {
    row = withLocAndCategorias.data as Record<string, unknown>;
  } else {
    const withLoc = await supabase.from('negocios').select(`${base}, latitude, longitude`).eq('id', id).maybeSingle();
    if (!withLoc.error && withLoc.data) {
      row = withLoc.data as Record<string, unknown>;
    } else {
      const noLoc = await supabase.from('negocios').select(base).eq('id', id).maybeSingle();
      if (noLoc.error) { if (options.throwOnError) throw noLoc.error; return null; }
      if (!noLoc.data) return null;
      row = noLoc.data as Record<string, unknown>;
    }
  }

  const weekly = weeklyFromRow(row.horario_semanal, (row.horario as string | null) ?? null);
  // Las imágenes van aparte: si el servidor aún no tiene las columnas, la ficha sale igual.
  const [menus, images, contact, transfer, where, origins, spends] = await Promise.all([
    fetchPublicMenus([id]).catch((error: unknown) => {
      if (options.throwOnError) throw error;
      return new Map<string, PublicMenuEntry>();
    }),
    fetchPlaceImages([id]),
    supabase.from('negocios').select('contacto_telefono, contacto_whatsapp').eq('id', id).maybeSingle(),
    supabase.from('negocios').select('transfer_disponible').eq('id', id).maybeSingle(),
    fetchWhereTheySell([id]),
    fetchPlaceOrigins([id]),
    fetchPlaceSpend([id]).catch(() => new Map<string, PlaceSpend>()),
  ]);
  const origin = origins.get(id);
  const contactRow = contact.error ? null : contact.data as { contacto_telefono?: string | null; contacto_whatsapp?: boolean | null } | null;
  const transferAvailable = !transfer.error && !!(transfer.data as { transfer_disponible?: boolean | null } | null)?.transfer_disponible;
  const menu = menus.get(id);
  return withWhereTheySell({
    id: row.id as string,
    ...images.get(id),
    phone: contactRow?.contacto_telefono ?? undefined,
    whatsapp: !!contactRow?.contacto_telefono && !!contactRow?.contacto_whatsapp,
    ...(transferAvailable ? { transferAvailable } : {}),
    name: (row.nombre as string | null) ?? 'Sin nombre',
    categories: categoriasFromRow(row.categorias, row.tipo_negocio as string | null),
    area: origin?.area ?? '',
    ...(origin?.businessOpenedAt ? { businessOpenedAt: origin.businessOpenedAt } : {}),
    ...(origin?.hasStory ? { hasStory: true } : {}),
    price: '$',
    address: (row.direccion as string | null) ?? '',
    open: openLabel(weekly, (row.horario as string | null) ?? null),
    rating: '',
    reason: (row.descripcion as string | null) ?? '',
    latitude: (row.latitude as number | null) ?? 0,
    longitude: (row.longitude as number | null) ?? 0,
    x: 0, y: 0,
    menu: menu?.menu ?? [],
    hasTodayMenu: menu?.hasTodayMenu ?? false,
    menuPrices: menu?.menuPrices ?? [],
    ...(spends.get(id) ? { spend: spends.get(id) } : {}),
    carta: menu?.carta ?? [],
    ...(menu?.preciosAl ? { cartaPreciosAl: menu.preciosAl } : {}),
    payments: [
      ...(row.pagos_efectivo ? ['Efectivo'] : []),
      ...(row.pagos_transferencia ? ['Transferencia'] : []),
      ...(row.pagos_tarjeta ? ['Tarjeta'] : []),
    ],
    weeklyHours: weekly,
  }, where.get(id));
}

export type PlaceCover = { area: string; weeklyHours: HorarioSemanal | null; photoUrl?: string; logoUrl?: string };

/**
 * Lo que lleva la portada de las hojas del menú (28 dic 2026): la colonia, el horario y la foto
 * o el logo, sin pedir la ficha entera. `null` si el lugar no existe.
 */
export async function fetchPlaceCover(id: string): Promise<PlaceCover | null> {
  const images = (patio: Patio): Pick<PlaceCover, 'photoUrl' | 'logoUrl'> => ({
    ...(patio.photoUrl ? { photoUrl: patio.photoUrl } : {}),
    ...(patio.logoUrl ? { logoUrl: patio.logoUrl } : {}),
  });
  const local = getPatioById(id);
  if (local) return { area: local.area, weeklyHours: local.weeklyHours, ...images(local) };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [row, origins, pictures] = await Promise.all([
    supabase.from('negocios').select('horario, horario_semanal').eq('id', id).maybeSingle(),
    fetchPlaceOrigins([id]),
    fetchPlaceImages([id]),
  ]);
  if (row.error) throw row.error;
  if (!row.data) return null;
  const data = row.data as { horario?: string | null; horario_semanal?: unknown };
  return { area: origins.get(id)?.area ?? '', weeklyHours: weeklyFromRow(data.horario_semanal, data.horario ?? null), ...pictures.get(id) };
}

/**
 * La cuenta de un negocio, al abrir «Transferencia» en su ficha: se entrega de una en una
 * (migración 20261228150000). `null` si ya no tiene ninguna; falla si no se pudo pedir.
 */
export async function fetchTransferAccount(id: string): Promise<{ account: string; titular?: string } | null> {
  const { data, error } = await supabase.rpc('patio_transfer_account', { target: id });
  if (error) throw error;
  const row = (data as { cuenta?: string | null; titular?: string | null }[] | null)?.[0];
  return row?.cuenta ? { account: row.cuenta, ...(row.titular ? { titular: row.titular } : {}) } : null;
}

export function getPatioById(id: string | string[] | undefined): Patio | null {
  const cleanId = Array.isArray(id) ? id[0] : id;
  const found = MOCK_PATIOS.find((patio) => patio.id === cleanId);
  if (found || !__DEV__ || !cleanId?.startsWith('demo-')) return found ?? null;
  // Lugares de ejemplo (desarrollo): sus nombres en perfiles y listas, no «Lugar de prueba».
  const { DEMO_PATIOS, DEV_MY_PATIO_ID, makeDevPublishedPatio } = require('./demo') as typeof import('./demo');
  if (cleanId === DEV_MY_PATIO_ID) return makeDevPublishedPatio({ secciones: [] } as MenuData);
  const demo = DEMO_PATIOS.find((patio) => patio.id === cleanId);
  return demo ? withOwnWhere(demo) : null;
}

export function searchPatiosByDish(query: string): PatioDishMatch[] {
  const normalizedQuery = normalizeSearch(query);
  if (!normalizedQuery) return [];
  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const matches: PatioDishMatch[] = [];
  const patios = __DEV__
    ? (() => {
        const { DEMO_PATIOS, DENSITY_DEMO_PATIOS } = require('./demo') as typeof import('./demo');
        return [...MOCK_PATIOS, ...DEMO_PATIOS.map(withOwnWhere), ...DENSITY_DEMO_PATIOS.slice(0, 40)];
      })()
    : MOCK_PATIOS;

  for (const patio of patios) {
    for (const section of patio.menu) {
      for (const item of section.items) {
        const itemName = normalizeSearch(item.name);
        const sectionName = normalizeSearch(section.section);
        const tags = (item.tags ?? []).map(normalizeSearch);
        const haystack = [itemName, sectionName, ...patio.categories, patio.reason, ...tags].map(normalizeSearch);
        const haystackText = haystack.join(' ');

        let score = 0;
        if (itemName === normalizedQuery) score += 100;
        if (itemName.includes(normalizedQuery)) score += 70;
        if (tags.some((tag) => tag === normalizedQuery)) score += 55;
        if (tags.some((tag) => tag.includes(normalizedQuery))) score += 35;
        if (haystack.some((value) => value.includes(normalizedQuery))) score += 12;
        if (queryTokens.length > 1 && queryTokens.every((token) => haystackText.includes(token))) score += 28;

        if (score > 0) {
          matches.push({ patio, section: section.section, item, score });
        }
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score || a.patio.name.localeCompare(b.patio.name));
}
