import { isDishPhotoUrl } from './dish-photo-url';
import { isPhotoHash } from './photo-hash';
import { cleanAliases } from './dish-identity';
import { supabase } from './supabase';
import type { Patio, PatioMenuSection, PatioDishMatch } from './patios';
import { normalizeMenuData, type MenuData } from './menu-store';
import { localMenuDate } from './menu-date';
import { publicCurrency } from './prices';
import { publicMenuPrices, withMenuPrecios, type PublicMenuPrice } from './menu-prices';
import { autoVegetarian, isVegetarian } from './dish-diet';
import { placeAreas } from './place-map';

export function cleanMenuText(value?: string): string | undefined {
  if (!value) return undefined;
  const cleaned = value
    .replace(/^\s*opciones(?:\s+de\s+(?:preparaci[oó]n|relleno))?\s*:\s*/i, '')
    .replace(/\(\s*precio\s+no\s+(?:disponible|visible)\s*\)/gi, '')
    .replace(/\bprecio\s+no\s+(?:disponible|visible)\b/gi, '')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/^[\s,.;:·-]+|[\s,;:·-]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || undefined;
}

export const cleanMenuDescription = cleanMenuText;

/** `auto`: lo que Patio leyó como vegetariano en ese menú o carta (lib/dish-diet.ts). */
export function menuDataToSections(data: MenuData, kind: 'hoy' | 'carta' = 'hoy', auto?: Set<string>): PatioMenuSection[] {
  return (kind === 'carta' ? data : withMenuPrecios(data)).secciones
    // Un encabezado con precio («MENÚ DEL DÍA $100») sale aunque no tenga platillos debajo.
    .filter((sec) => sec.platillos.some((p) => p.nombre) || !!publicCurrency(sec.precio))
    .map((sec) => ({
      section: cleanMenuText(sec.nombre) || sec.nombre,
      price: publicCurrency(sec.precio) || undefined,
      items: sec.platillos
        .filter((p) => p.nombre)
        .map((p) => ({
          name: cleanMenuText(p.nombre) || p.nombre,
          description: cleanMenuDescription(p.descripcion),
          price: publicCurrency(p.precio) || undefined,
          ...(isDishPhotoUrl(p.foto) ? { photo: p.foto, ...(isPhotoHash(p.fotoHash) ? { photoHash: p.fotoHash } : {}) } : {}),
          ...(cleanAliases(p.antes, p.nombre).length ? { aliases: cleanAliases(p.antes, p.nombre) } : {}),
          ...(kind === 'hoy' && p.agotado ? { soldOut: true } : {}),
          ...(isVegetarian(p, auto) ? { vegetarian: true } : {}),
        })),
    }));
}

export type FonditaPublicMenu = {
  /** Lo de hoy; sin menú de hoy, la carta. */
  sections: PatioMenuSection[];
  /** Precios del menú de hoy. */
  prices: PublicMenuPrice[];
  /** La carta de siempre, debajo del menú de hoy. Vacía si `sections` ya es la carta. */
  carta: PatioMenuSection[];
};

export async function fetchMenuForFondita(fonditaId: string): Promise<FonditaPublicMenu> {
  if (__DEV__ && fonditaId.startsWith('demo-')) {
    const { DEV_MY_PATIO_ID, getDevPublishedMenu } = require('./demo') as typeof import('./demo');
    const menu = fonditaId === DEV_MY_PATIO_ID ? normalizeMenuData(await getDevPublishedMenu()) : null;
    return menu ? { sections: menuDataToSections(menu), prices: publicMenuPrices(menu), carta: [] } : { sections: [], prices: [], carta: [] };
  }
  // Lo de hoy (lo que cambia) arriba, con sus precios; la carta (lo de
  // siempre) abajo. Sin menú de hoy, la carta ocupa su lugar.
  const [{ data: menuHoy, error: menuError }, { data: carta, error: cartaError }] = await Promise.all([
    supabase.from('menus').select('secciones, vegetarianos').eq('negocio_id', fonditaId).eq('fecha', localMenuDate()).maybeSingle(),
    supabase.from('cartas').select('secciones, vegetarianos').eq('negocio_id', fonditaId).maybeSingle(),
  ]);
  // Sin señal no es «sin menú»: quien pregunta conserva lo que tenía.
  if (menuError || cartaError) throw menuError ?? cartaError;

  const permanent = normalizeMenuData(carta?.secciones);
  const cartaSections = permanent ? menuDataToSections(permanent, 'carta', autoVegetarian(carta?.vegetarianos)) : [];
  const today = normalizeMenuData(menuHoy?.secciones);
  if (today?.secciones.some((section) => section.platillos.some((dish) => dish.nombre.trim()))) {
    return { sections: menuDataToSections(today, 'hoy', autoVegetarian(menuHoy?.vegetarianos)), prices: publicMenuPrices(today), carta: cartaSections };
  }
  return { sections: cartaSections, prices: [], carta: [] };
}

function normalize(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function extractPatioMenuMatches(patio: Patio, query: string): PatioDishMatch[] {
  const q = normalize(query);
  const tokens = q.split(/\s+/).filter(Boolean);
  const matches: PatioDishMatch[] = [];

  for (const section of patio.menu) {
    for (const item of section.items) {
      const haystack = [
        item.name,
        item.description ?? '',
        item.price ?? '',
        section.section,
        patio.name,
        ...patio.categories,
        patio.reason,
        ...(item.tags ?? []),
      ].map(normalize).join(' ');

      if (!haystack.includes(q) && !tokens.every((token) => haystack.includes(token))) continue;

      matches.push({
        patio,
        section: section.section,
        item,
        score: normalize(item.name).includes(q) ? 90 : normalize(section.section).includes(q) ? 50 : 25,
      });
    }
  }

  return matches;
}

function extractPatioIdentityMatch(patio: Patio, query: string): PatioDishMatch | null {
  const q = normalize(query);
  const stem = q.replace(/(?:es|s)$/u, '');
  // Con varias sucursales, todas sus colonias: «roma» y «toks roma» encuentran a Toks
  // aunque su dirección principal sea otra (13 dic 2026).
  const name = normalize(patio.name);
  const category = normalize(patio.categories.join(' '));
  const area = normalize(placeAreas(patio));
  const identity = normalize([name, category, patio.reason, area].join(' '));
  const asked = q.split(/\s+/);
  const both = asked.length > 1 && asked.some((word) => name.includes(word)) && asked.every((word) => `${name} ${area}`.includes(word));
  if (!both && !identity.includes(q) && (stem.length < 3 || !identity.includes(stem))) return null;
  const score = name === q
    ? 150
    : name.startsWith(q)
      ? 125
      : both || name.includes(q)
        ? 105
        : category.includes(stem || q)
          ? 52
          : area.includes(stem || q)
            ? 38
            : 28;
  return {
    patio,
    section: 'LUGAR',
    // Fila de una línea: solo el tag primario, no todos los que traiga el lugar.
    item: { name: patio.name, description: patio.categories[0] ?? 'Fondita', price: patio.price },
    score,
  };
}

// Busca en lo que ya llegó con el mapa: cada lugar trae su menú de hoy o, sin
// él, su carta (lib/patios.ts). Funciona sin red y con o sin acentos
// («cafe»/«café»). Hasta el 5 dic 2026 además pedía al servidor menús y cartas
// con un filtro que PostgREST rechaza siempre (`secciones::text`), y solo
// podía encontrar lugares que ya estaban aquí.
export async function searchLiveMenus(query: string, patios: Patio[]): Promise<PatioDishMatch[]> {
  if (!query.trim()) return [];
  const seen = new Set<string>();
  const results: PatioDishMatch[] = [];

  // A query can express a dish ("mole") or a type of place ("bares").
  // Place matches use the same result model but are labeled as LUGAR so the
  // UI can explain why they appeared.
  for (const patio of patios) {
    const match = extractPatioIdentityMatch(patio, query);
    if (!match) continue;
    const key = `${patio.id}-LUGAR`;
    seen.add(key);
    results.push(match);
  }

  for (const patio of patios) {
    for (const match of extractPatioMenuMatches(patio, query)) {
      const key = `${patio.id}-${match.item.name}`;
      if (!seen.has(key)) { seen.add(key); results.push(match); }
    }
  }

  return results.sort((a, b) => b.score - a.score);
}
