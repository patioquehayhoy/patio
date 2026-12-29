import { dishesLine, inSentence } from './dishes-line';
import { ahoraCDMX, atHour, estaAbiertoAhora, hhmmToMin, hourLabel, minutosParaCerrar, type DiaHorario } from './horario';
import { isCartaHeading } from './menu-carta';
import type { Patio, PatioMenuSection } from './patios';
import { SPEND_MIN_REPORTS, spendLabel, spendShortLabel, spendSpoken, spendValue } from './spend';
import { compactCount } from './compact-count';

export type PatioCardPrice = {
  label: string;
  /** En la columna angosta de la tarjeta: sin «por persona». */
  short: string;
  accessibilityLabel: string;
  /**
   * spend: lo que 5 reseñas o más dicen que gastaron por persona;
   * menu-day: el «Precio del menú» que pone el negocio (comida corrida);
   * menu: lo que cuesta su menú, sin bebidas ni extremos; patio: precio publicado en su perfil.
   */
  source: 'spend' | 'menu-day' | 'menu' | 'patio' | 'missing';
  /** El número que representa al lugar al ordenar y comparar. */
  value: number | null;
};

/**
 * La calificación de un lugar se enseña desde 3 reseñas y siempre con su número (29 dic 2026,
 * docs/research/estrellas-mejor-calificados-2026-12-29.md). Con menos, ni promedio ni estrellas;
 * las reseñas escritas se ven igual. Toda pantalla pregunta aquí.
 */
export const MIN_REVIEWS_FOR_RATING = 3;

export function showsRating(count: number | null | undefined): count is number {
  return count != null && Number.isInteger(count) && count >= MIN_REVIEWS_FOR_RATING;
}

export type PatioCardInfoData = {
  name: string;
  area: string;
  verified: boolean;
  open: boolean | null;
  openLabel: string;
  closingSoon: boolean;
  closingLabel: string | null;
  /** La hora de cierre en la fila: solo cuando ya importa (`CLOSING_ROW_MINUTES`). */
  rowClosingLabel: string | null;
  closingAccessibilityLabel: string | null;
  menuLabel: string;
  today: PatioTodayLine;
  price: PatioCardPrice;
  publicRating: string;
  publicRatingValue: number | null;
  publicRatingAccessibilityLabel: string;
  personalRating: string;
  personalRatingValue: number | null;
  personalRatingAccessibilityLabel: string;
  distance: string;
  distanceAccessibilityLabel: string;
};

/**
 * La fila dice a qué hora cierra solo si faltan dos horas o menos (13 dic 2026): llegar,
 * pedir y comer toma hora y media. Antes basta el punto verde. VoiceOver la dice siempre.
 */
export const CLOSING_ROW_MINUTES = 120;

export type PatioCardInfoOptions = {
  /** Dónde le queda a la persona: la colonia de la sucursal más cercana (`placeWhere`). Sin ella, la del negocio. */
  area?: string;
  distanceLabel?: string | null;
  /** `false` donde lo de hoy no se dibuja (cuadrícula y filas de una lista): VoiceOver tampoco lo dice. */
  includeToday?: boolean;
  personalRating?: number | null;
  includePersonalRating?: boolean;
  /** «Lo siguen Caro M. e Iván R.»: las caras de la fila, dichas (lib/friends-by-place). */
  friendsLabel?: string;
  now?: Date;
};

// Accept only complete published amounts/ranges. Text such as "desde 80",
// size variants or "$" cannot establish both ends of a reliable range.
function numericPriceRange(value?: string | null): [number, number] | null {
  const clean = value?.trim().replace(/\s*MXN\s*$/i, '') ?? '';
  const amount = '(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?';
  const match = clean.match(new RegExp(`^\\$?\\s*(${amount})(?:\\s*[–—-]\\s*\\$?\\s*(${amount}))?$`));
  if (!match) return null;
  const first = Number(match[1].replace(/,/g, ''));
  const last = Number((match[2] ?? match[1]).replace(/,/g, ''));
  if (!Number.isFinite(first) || !Number.isFinite(last) || first <= 0 || last <= 0) return null;
  return [Math.min(first, last), Math.max(first, last)];
}

function amountLabel(amount: number): string {
  return amount.toLocaleString('es-MX', { maximumFractionDigits: 2 });
}

function rangeLabel(min: number, max: number): string {
  return min === max ? `$${amountLabel(min)}` : `$${amountLabel(min)}–${amountLabel(max)}`;
}

// Secciones que acompañan (bebidas, extras): no dicen lo que cuesta comer,
// salvo que sean la mayoría del menú (un café o una juguería).
const SIDE_SECTION = /^(bebidas?|aguas?|refrescos?|jugos?|licuados?|cervezas?|extras?|adicionales?|complementos?|guarnicion(es)?|acompanamientos?|tortillas?|salsas?)\b/;

function isSideSection(name: string): boolean {
  return SIDE_SECTION.test(name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase());
}

const NBSP = '\u00A0';

/** The middle published amount (the upper one on even counts): always a real menu price. */
function middleAmount(amounts: number[]): number {
  const sorted = [...amounts].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function amountsOf(price?: string | null): number[] {
  const range = numericPriceRange(price);
  return !range ? [] : range[0] === range[1] ? [range[0]] : range;
}

/** Los extremos se van: con 5 precios o más, el 10 % de cada lado (al menos uno). */
function withoutExtremes(sorted: number[]): number[] {
  const trim = sorted.length >= 5 ? Math.max(1, Math.floor(sorted.length * 0.1)) : 0;
  return sorted.slice(trim, sorted.length - trim);
}

/**
 * El precio en dos tiempos (Parco, 5 dic 2026). Desde el primer día, lo que el negocio
 * publicó: «Menú $85» si puso el precio del menú; si no, el rango de su menú sin bebidas
 * ni extras y sin los extremos («$24–38»: un agua y una parrillada para cuatro no dicen lo
 * que cuesta comer ahí; auditoría 2026-11-08). Con 5 reseñas que dicen cuánto gastaron,
 * «$100–200 por persona» (lib/spend.ts).
 */
export function patioCardPrice(patio: Pick<Patio, 'price' | 'menu'> & Pick<Partial<Patio>, 'menuPrices' | 'spend'>): PatioCardPrice {
  if (patio.spend && patio.spend.reports >= SPEND_MIN_REPORTS) {
    const { bucket } = patio.spend;
    return { label: spendLabel(bucket), short: spendShortLabel(bucket), source: 'spend', value: spendValue(bucket), accessibilityLabel: spendSpoken(patio.spend) };
  }

  // Precios del menú (2026-11-14): el primero es la forma principal de
  // cobrarlo («Completo»); los demás los dice la ficha.
  const menuPrices = (patio.menuPrices ?? []).filter((item) => amountsOf(item.price).length);
  if (menuPrices.length) {
    const [low, high = low] = amountsOf(menuPrices[0].price);
    const main = menuPrices[0].label ? `${menuPrices[0].label}, ` : '';
    const label = `Menú${NBSP}${rangeLabel(low, high)}`;
    return {
      label,
      short: label,
      source: 'menu-day',
      value: (low + high) / 2,
      accessibilityLabel: `Precio del menú, ${main}${amountLabel(low)}${low === high ? '' : ` a ${amountLabel(high)}`} pesos`,
    };
  }

  // El precio del menú vive en su encabezado (2026-11-16, editor como
  // pizarrón): una sola sección con precio, o la que se llama como menú
  // («MENÚ DEL DÍA $100», «COMIDA CORRIDA $95») aunque haya otras con precio.
  const pricedSections = patio.menu.filter((section) => amountsOf(section.price).length);
  const menuHeading = pricedSections.length === 1
    ? pricedSections[0]
    : pricedSections.find((section) => /^(?:men[uú]\b|comida corrida\b)/i.test(section.section.trim()));
  if (menuHeading) {
    const [low, high = low] = amountsOf(menuHeading.price);
    const label = `Menú${NBSP}${rangeLabel(low, high)}`;
    return {
      label,
      short: label,
      source: 'menu-day',
      value: (low + high) / 2,
      accessibilityLabel: low === high
        ? `Precio del menú, ${amountLabel(low)} pesos`
        : `Precio del menú, de ${amountLabel(low)} a ${amountLabel(high)} pesos`,
    };
  }

  const entries = patio.menu.flatMap((section) => {
    const side = isSideSection(section.section);
    return [...amountsOf(section.price), ...section.items.flatMap((item) => amountsOf(item.price))]
      .map((amount) => ({ amount, side }));
  });
  if (entries.length) {
    const main = entries.filter((entry) => !entry.side);
    const kept = withoutExtremes((main.length * 2 >= entries.length ? main : entries).map((entry) => entry.amount).sort((a, b) => a - b));
    const low = kept[0];
    const high = kept[kept.length - 1];
    const label = rangeLabel(low, high);
    return {
      label,
      short: label,
      source: 'menu',
      value: middleAmount(kept),
      accessibilityLabel: low === high
        ? `En el menú, ${amountLabel(low)} pesos`
        : `En el menú, de ${amountLabel(low)} a ${amountLabel(high)} pesos`,
    };
  }

  const published = numericPriceRange(patio.price);
  if (published) {
    const [low, high] = published;
    return {
      label: rangeLabel(low, high),
      short: rangeLabel(low, high),
      source: 'patio',
      value: (low + high) / 2,
      accessibilityLabel: low === high
        ? `Precio publicado, ${amountLabel(low)} pesos`
        : `Precios publicados, de ${amountLabel(low)} a ${amountLabel(high)} pesos`,
    };
  }
  return { label: 'Sin precio', short: 'Sin precio', accessibilityLabel: 'Sin precios publicados', source: 'missing', value: null };
}

function knownHours(day: DiaHorario | undefined): boolean {
  return !!day && (day.cerrado || (hhmmToMin(day.abre) !== null && hhmmToMin(day.cierra) !== null));
}

/** Missing/incomplete hours stay unknown; sold-out stock does not mean closed. */
export function patioCardOpenState(patio: Pick<Patio, 'weeklyHours'>, now = new Date()): boolean | null {
  if (!patio.weeklyHours) return null;
  const current = ahoraCDMX(now);
  const open = estaAbiertoAhora(patio.weeklyHours, current);
  if (open === true) return true;
  const today = patio.weeklyHours.find((day) => day.dia === current.dia);
  const yesterday = patio.weeklyHours.find((day) => day.dia === (current.dia + 6) % 7);
  return knownHours(today) && knownHours(yesterday) ? false : null;
}

/** Lo que hay hoy en un lugar, para su fila y para ordenar las listas (still que-hay-hoy-2026-12-28.png). */
export type PatioTodayKind = 'menu' | 'carta' | 'none' | 'closed';
export type PatioTodayLine = { kind: PatioTodayKind; text: string | null };

function sectionDishes(sections: readonly PatioMenuSection[]): string | null {
  const names = sections.flatMap((section) => section.items.map((item) => item.name.trim()).filter(Boolean));
  return dishesLine(names.slice(0, 3), names.length) ?? null;
}

/**
 * Primero lo publicado hoy; sin eso, si hoy cierra por horario; luego la carta. `text` es `null`
 * cuando publicó su menú sin un solo platillo escrito (solo el precio).
 */
export function patioTodayLine(patio: Pick<Patio, 'menu' | 'weeklyHours' | 'hasTodayMenu'>, now = new Date()): PatioTodayLine {
  if (patio.hasTodayMenu) {
    // Como «Tu menú» en Hoy: lo de arriba del encabezado de la carta.
    const carta = patio.menu.findIndex((section) => isCartaHeading(section.section));
    return { kind: 'menu', text: sectionDishes(carta > 0 ? patio.menu.slice(0, carta) : patio.menu) };
  }
  const weekday = ahoraCDMX(now).dia;
  // Lo de anoche que sigue abierto pasada la medianoche todavía no es «no abre».
  if (patio.weeklyHours?.find((day) => day.dia === weekday)?.cerrado && patioCardOpenState(patio, now) !== true) {
    return { kind: 'closed', text: 'Hoy no abre' };
  }
  const dishes = sectionDishes(patio.menu);
  return dishes ? { kind: 'carta', text: `Carta · ${inSentence(dishes)}` } : { kind: 'none', text: 'Todavía no publica hoy' };
}

function validRating(value: string | number | undefined | null): number | null {
  if (value == null || String(value).trim() === '') return null;
  const rating = Number(value);
  return Number.isFinite(rating) && rating >= 1 && rating <= 5 ? rating : null;
}

export function getPatioCardInfo(patio: Patio, options: PatioCardInfoOptions = {}): PatioCardInfoData {
  const now = options.now ?? new Date();
  const current = ahoraCDMX(now);
  const open = patioCardOpenState(patio, now);
  const remaining = open ? minutosParaCerrar(patio.weeklyHours, current) : null;
  const closingSoon = remaining !== null && remaining <= 30;
  const today = patio.weeklyHours?.find((day) => day.dia === current.dia);
  const yesterday = patio.weeklyHours?.find((day) => day.dia === (current.dia + 6) % 7);
  const activeDay = [today, yesterday].find((day) => {
    const start = hhmmToMin(day?.abre ?? null);
    const end = hhmmToMin(day?.cierra ?? null);
    if (!day || day.cerrado || start === null || end === null) return false;
    return day === today
      ? current.minutos >= start && (end <= start || current.minutos < end)
      : end <= start && current.minutos < end;
  });
  const allDay = remaining !== null && !!activeDay && hhmmToMin(activeDay.abre) === hhmmToMin(activeDay.cierra);
  // Se ve «Cierra 22:00» (Parco, 13 dic 2026: sin «a las»); VoiceOver dice «cierra a las 22:00».
  const closingMinute = remaining === null ? null : (current.minutos + remaining) % 1440;
  const closingAt = closingMinute === null ? null : atHour(closingMinute);
  const closingLabel = closingMinute === null ? null : allDay ? 'Abierto 24 h' : `Cierra ${hourLabel(closingMinute)}`;
  const count = showsRating(patio.ratingCount) ? patio.ratingCount : null;
  const rating = count === null ? null : validRating(patio.rating);
  const ownRating = validRating(options.personalRating);
  const distance = options.distanceLabel?.trim() || null;
  return {
    name: patio.name,
    area: (options.area ?? patio.area).trim(),
    verified: patio.isVerifiedBusiness === true,
    open,
    closingSoon,
    closingLabel,
    rowClosingLabel: remaining !== null && !allDay && remaining <= CLOSING_ROW_MINUTES ? closingLabel : null,
    closingAccessibilityLabel: closingAt === null ? null : allDay ? 'Horario publicado, abierto 24 horas' : `Horario publicado, cierra ${closingAt}`,
    openLabel: open === true ? (closingSoon ? 'Cierra pronto' : 'Abierto') : open === false ? 'Cerrado' : 'Sin horario',
    menuLabel: patio.hasTodayMenu === true ? 'Menú de hoy' : patio.hasTodayMenu === false ? 'Sin menú hoy' : 'Menú sin datos',
    today: patioTodayLine(patio, now),
    price: patioCardPrice(patio),
    publicRating: rating === null || count === null ? '—' : `${rating.toFixed(1)} (${compactCount(count)})`,
    publicRatingValue: rating,
    publicRatingAccessibilityLabel: rating === null || count === null ? ''
      : `Calificación pública, ${rating.toFixed(1)} de 5, ${count} reseñas`,
    personalRating: ownRating === null ? 'Tu calificación: —' : `Tu calificación: ${ownRating.toFixed(1)}`,
    personalRatingValue: ownRating,
    personalRatingAccessibilityLabel: ownRating === null ? 'Sin calificación propia' : `Tu calificación, ${ownRating.toFixed(1)} de 5`,
    distance: distance ?? '—',
    distanceAccessibilityLabel: distance ? `Distancia, ${distance}` : 'Distancia no disponible',
  };
}

/** A navigable card groups its children for VoiceOver/TalkBack. Include the
 * meaning of the color dot and the full text hidden by the compact layout. */
export function patioCardAccessibilityLabel(patio: Patio, options: PatioCardInfoOptions = {}): string {
  const info = getPatioCardInfo(patio, options);
  return [
    `Abrir ${info.name}`, info.area, options.includeToday === false ? '' : info.today.text,
    info.verified ? 'Negocio verificado' : '', info.openLabel, info.closingAccessibilityLabel,
    info.price.accessibilityLabel, info.publicRatingAccessibilityLabel, options.friendsLabel,
    options.distanceLabel?.trim() ? info.distanceAccessibilityLabel : '',
    // La tuya se ve en la estrella de la calificación: sin estrella, tampoco se dice.
    info.publicRatingValue !== null && (options.includePersonalRating || validRating(options.personalRating) !== null)
      ? info.personalRatingAccessibilityLabel : '',
  ].filter(Boolean).join('. ');
}
