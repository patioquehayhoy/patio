// Las hojas del menú para WhatsApp (Parco, 28 dic 2026): una imagen de 9:16 por hoja,
// como un álbum. Stills aprobados: docs/design/poster-hojas-firma-chica-2026-12-28.png (y las
// vueltas anteriores en git); el armado del still, en
// docs/design/refresh-2026-12-28/poster_hojas_editorial.py. Estas son sus reglas puras: qué va
// en cada hoja a partir de lo que mide cada pieza. Las medidas las toma
// components/menu-poster-card.tsx con la letra que de verdad tiene el teléfono.
//
// - La fecha va primero en todas las hojas y nunca se mueve; el número de hoja, en naranja, a
//   su derecha (solo si hay más de una).
// - Portada: después de la fecha, la foto del lugar o su logo; el nombre en 44, 32 o 26; la
//   colonia y el horario; los precios del menú; la raya y lo que quepa del menú.
// - Las demás: el título con las secciones que lleva («Sopas · Guisados») en 21 o, si alguna
//   hoja no cabe en dos renglones, todas en 17; la raya y las secciones.
// - Una sección se parte con dos platillos o más de cada lado; si no, pasa entera.
// - La firma de Patio va abajo de la última hoja.
// - Si con el nombre un paso más chico cabe en una hoja menos, va así. Con cuatro hojas o más
//   (un álbum en WhatsApp), la portada se queda sola con el índice.

/** Una hoja: 1080 × 1920 en la imagen. */
export const PAGE = { width: 360, height: 640, top: 48, side: 28, bottom: 32 } as const;
/** Lo que queda adentro de los márgenes. */
export const INNER = { width: PAGE.width - PAGE.side * 2, height: PAGE.height - PAGE.top - PAGE.bottom } as const;

/** El aire entre piezas. Donde hay texto se mide de su mayúscula a su línea base, como en el still. */
export const SPACE = {
  /** De la fecha al nombre, sin foto ni logo. */
  name: 12,
  /** De la fecha a la foto o el logo, y de ahí al nombre. */
  media: 24,
  /** Del nombre a la colonia y el horario. */
  where: 16,
  /** A los precios del menú. */
  prices: 24,
  /** La raya, arriba y abajo; en la portada compacta, 12. */
  rule: 16,
  ruleCompact: 12,
  /** De la fecha al título de la hoja. */
  title: 12,
  /** Entre secciones. */
  section: 16,
  /** De la raya de la carta a la carta. */
  carta: 16,
  /** De lo último del menú a la firma; en compacto, 16. */
  foot: 24,
  footCompact: 16,
  /** Al índice de la portada, y de «En estas hojas» a su lista. */
  index: 24,
  indexLabel: 6,
} as const;

export const PHOTO_HEIGHT = 190;
/** La foto un poco más baja si el índice no cabe en la portada. */
export const PHOTO_SHORT = 176;
/** El logo del lugar. */
export const TILE = 56;
/** Una sección se parte con dos platillos o más de cada lado. */
const MIN_SPLIT = 2;
/** Un título de hoja nombra hasta ocho secciones: más no caben en dos renglones. */
export const MAX_TITLE = 8;

/** Un texto ya recortado a su mayúscula de arriba y su línea base de abajo. */
export type TextBox = { lines: number; height: number };

export type BlockSize = {
  /** Lo que dice el título de la hoja: el nombre de la sección o «La carta». */
  label: string;
  /** Sección de la carta. */
  carta: boolean;
  /** «La carta», arriba de la primera sección de la carta (0 en las demás). */
  cartaHead: number;
  /** «La carta» trae precio: se queda aunque el título ya lo diga. */
  cartaPriced: boolean;
  /** El nombre de la sección (0 si «La carta» ya lo dice). */
  head: number;
  /** La sección trae precio: su nombre se queda aunque el título ya lo diga. */
  headPriced: boolean;
  /** Cada platillo. */
  rows: number[];
};

export type PosterSizes = {
  /** La fecha y el número de hoja, recortados. */
  dateRow: number;
  media: 'photo' | 'tile' | null;
  /** El nombre del lugar en 44, 32 y 26. */
  names: readonly [TextBox, TextBox, TextBox];
  /** Colonia y horario, recortados; 0 sin ellos. */
  where: number;
  /** Cada precio del menú. */
  prices: number[];
  /** La firma, recortada. */
  signature: number;
  blocks: BlockSize[];
  /** Cada título posible (`titleKey`), en 21 y en 17. */
  titles: Record<string, readonly [TextBox, TextBox]>;
  /** Cada renglón posible del índice (`titleKey`). */
  index: Record<string, number>;
  /** «En estas hojas». */
  indexLabel: number;
};

export type Fragment = {
  block: number;
  /** Los platillos de `from` a `to` (sin incluir `to`). */
  from: number;
  to: number;
  /** Lleva «La carta» arriba. */
  cartaHead: boolean;
  /** Lleva el nombre de la sección. */
  head: boolean;
  /** Empieza la carta: la raya arriba, si no es lo primero de la hoja. */
  rule: boolean;
};

export type Sheet = { cover: boolean; fragments: Fragment[]; names: string[]; signature: boolean };

export type SheetPlan = {
  sheets: Sheet[];
  compact: boolean;
  /** La portada lleva el índice y ningún platillo. */
  index: boolean;
  /** El nombre: 0 · 1 · 2 → 44, 32, 26. */
  nameStep: number;
  /** El título de las hojas: 0 · 1 → 21, 17. El mismo en todas. */
  titleStep: number;
  /** Alto de la foto; 0 sin foto. */
  photo: number;
  media: 'photo' | 'tile' | null;
};

const sum = (list: readonly number[]) => list.reduce((total, value) => total + value, 0);
const unique = (list: readonly string[]) => [...new Set(list)];

/** La llave de un título o de un renglón del índice: sus secciones, en orden. */
export const titleKey = (names: readonly string[]) => names.join('\n');

/** Los títulos que pueden salir: cada tramo seguido de secciones, hasta `MAX_TITLE`. */
export function titleRuns(labels: readonly string[]): string[][] {
  const order = labels.filter((label, i) => label !== labels[i - 1]);
  const runs = new Map<string, string[]>();
  for (let start = 0; start < order.length; start++) {
    for (let end = start; end < order.length && end - start < MAX_TITLE; end++) {
      const names = unique(order.slice(start, end + 1));
      runs.set(titleKey(names), names);
    }
  }
  return [...runs.values()];
}

type Context = { sizes: PosterSizes; compact: boolean; nameStep: number; photo: number };

function title(sizes: PosterSizes, names: readonly string[]): { height: number; step: number } {
  if (!names.length) return { height: 0, step: 0 };
  const measured = sizes.titles[titleKey(names)];
  // Más de ocho secciones no caben en un título: la hoja se corta antes.
  if (!measured) return { height: Infinity, step: 1 };
  const step = measured[0].lines <= 2 ? 0 : 1;
  return { height: measured[step].height, step };
}

function fragmentHeight(sizes: PosterSizes, fragment: Fragment): number {
  const block = sizes.blocks[fragment.block];
  return (fragment.cartaHead ? block.cartaHead : 0) + (fragment.head ? block.head : 0) + sum(block.rows.slice(fragment.from, fragment.to));
}

/** Lo que mide el menú de una hoja: entre secciones 16; la carta, además, su raya y 16. */
export function flowHeight(sizes: PosterSizes, fragments: readonly Fragment[]): number {
  return fragments.reduce((total, fragment, i) => total + (i ? SPACE.section + (fragment.rule ? 1 + SPACE.carta : 0) : 0) + fragmentHeight(sizes, fragment), 0);
}

function mediaHeight(sizes: PosterSizes, photo: number): number {
  return sizes.media === 'photo' ? photo : sizes.media === 'tile' ? TILE : 0;
}

/** De la fecha a los precios de la portada, sin la raya. */
export function coverTop(sizes: PosterSizes, nameStep: number, photo: number): number {
  const media = mediaHeight(sizes, photo);
  return sizes.dateRow + (media ? SPACE.media + media + SPACE.media : SPACE.name) + sizes.names[nameStep].height
    + (sizes.where ? SPACE.where + sizes.where : 0) + (sizes.prices.length ? SPACE.prices + sum(sizes.prices) : 0);
}

function footHeight(context: Context): number {
  return (context.compact ? SPACE.footCompact : SPACE.foot) + context.sizes.signature;
}

/** Lo que cabe del menú en una hoja con esos nombres en su título. */
function room(context: Context, sheet: Sheet, names: readonly string[], signature: boolean): number {
  const { sizes } = context;
  const top = sheet.cover
    ? coverTop(sizes, context.nameStep, context.photo) + (context.compact ? SPACE.ruleCompact : SPACE.rule) * 2 + 1
    : sizes.dateRow + SPACE.title + title(sizes, names).height + SPACE.rule * 2 + 1;
  return INNER.height - top - (signature ? footHeight(context) : 0);
}

const fits = (context: Context, sheet: Sheet, fragments: readonly Fragment[], names: readonly string[], signature: boolean) =>
  flowHeight(context.sizes, fragments) <= room(context, sheet, names, signature) + 0.5;

/** Llena una hoja con lo que sigue del menú. Lo último del menú cabe junto con la firma. */
function fill(context: Context, sheet: Sheet, pending: Fragment[]) {
  const { sizes } = context;
  let placed = 0;
  while (pending.length) {
    const block = sizes.blocks[pending[0].block];
    // El título de la hoja ya dice «La carta»: la hoja que empieza con la carta no lo repite.
    if (!sheet.cover && !sheet.fragments.length && pending[0].cartaHead && !block.cartaPriced) pending[0] = { ...pending[0], cartaHead: false };
    const next = pending[0];
    const names = unique([...sheet.names, block.label]);
    const last = pending.length === 1;
    if (fits(context, sheet, [...sheet.fragments, next], names, last)) {
      sheet.fragments.push(next);
      sheet.names = names;
      sheet.signature = last;
      pending.shift();
      placed++;
      continue;
    }
    // No cabe entera: se parte con dos platillos o más de cada lado; si no, pasa entera a la siguiente.
    const rows = next.to - next.from;
    let space = 0;
    for (let k = 1; k < rows; k++) {
      if (!fits(context, sheet, [...sheet.fragments, { ...next, to: next.from + k }], names, false)) break;
      space = k;
    }
    let moved = space;
    if (moved && (moved < MIN_SPLIT || rows - moved < MIN_SPLIT)) moved = rows - moved === 1 && moved > MIN_SPLIT ? moved - 1 : 0;
    // Una hoja nunca sale vacía: si con esas reglas no va nada, va lo que quepa.
    if (!moved && !placed && !sheet.cover) moved = space;
    if (moved) {
      sheet.fragments.push({ ...next, to: next.from + moved });
      sheet.names = names;
      pending[0] = { ...next, from: next.from + moved, cartaHead: false, rule: false };
    } else if (!placed && !sheet.cover) {
      // Ni un platillo cabe en una hoja vacía (con un menú de verdad no pasa): va entero.
      sheet.fragments.push(next);
      sheet.names = names;
      pending.shift();
    }
    break;
  }
}

function build(sizes: PosterSizes, { index, compact }: { index: boolean; compact: boolean }): SheetPlan {
  // El nombre en 44 o un paso más chico en compacto; con índice cabe en tres renglones, si no en dos.
  const lines = index ? 3 : 2;
  let nameStep = compact ? 1 : 0;
  while (nameStep < 2 && sizes.names[nameStep].lines > lines) nameStep++;
  let photo = sizes.media === 'photo' ? PHOTO_HEIGHT : 0;
  const context: Context = { sizes, compact, nameStep, photo };
  const cover: Sheet = { cover: true, fragments: [], names: [], signature: false };
  const sheets = [cover];
  const pending: Fragment[] = sizes.blocks.map((block, i) => ({
    block: i, from: 0, to: block.rows.length, cartaHead: block.cartaHead > 0, head: block.head > 0, rule: block.cartaHead > 0,
  }));
  if (!index) fill(context, cover, pending);
  for (let guard = 0; pending.length && guard < 80; guard++) {
    const sheet: Sheet = { cover: false, fragments: [], names: [], signature: false };
    fill(context, sheet, pending);
    sheets.push(sheet);
  }
  // Sin menú, o si lo último entró a la fuerza: la firma en la última hoja si cabe; si no, en una suya.
  if (!sheets.some((sheet) => sheet.signature)) {
    const last = sheets[sheets.length - 1];
    if (!(index && last.cover) && fits(context, last, last.fragments, last.names, true)) last.signature = true;
    else sheets.push({ cover: false, fragments: [], names: [], signature: true });
  }
  // El título ya dice la sección: la hoja que solo lleva esa no la repite adentro, salvo que traiga precio.
  for (const sheet of sheets) {
    const first = sheet.fragments[0];
    if (sheet.cover || !first || sheet.names.length !== 1) continue;
    const block = sizes.blocks[first.block];
    if (!block.carta && block.label === sheet.names[0] && !block.headPriced) sheet.fragments[0] = { ...first, head: false };
  }
  const titleStep = Math.max(0, ...sheets.filter((sheet) => !sheet.cover).map((sheet) => title(sizes, sheet.names).step));
  if (index) {
    // El índice tiene que caber en la portada: primero la foto un poco más baja y luego el nombre más chico.
    const list = SPACE.index + sizes.indexLabel + SPACE.indexLabel
      + sum(sheets.slice(1).filter((sheet) => sheet.names.length).map((sheet) => sizes.index[titleKey(sheet.names)] ?? 24));
    const over = () => coverTop(sizes, nameStep, photo) + list > INNER.height + 0.5;
    if (over() && photo) photo = PHOTO_SHORT;
    while (over() && nameStep < 2) nameStep++;
    if (over() && photo) photo = 0;
  }
  return { sheets, compact, index, nameStep, titleStep, photo, media: sizes.media === 'photo' && !photo ? null : sizes.media };
}

/** Lo que sobra abajo de una hoja ya armada; negativo si algo no cupo. */
export function sheetSlack(sizes: PosterSizes, plan: SheetPlan, sheet: Sheet): number {
  const context: Context = { sizes, compact: plan.compact, nameStep: plan.nameStep, photo: plan.photo };
  if (plan.index && sheet.cover) {
    const list = SPACE.index + sizes.indexLabel + SPACE.indexLabel
      + sum(plan.sheets.slice(1).filter((item) => item.names.length).map((item) => sizes.index[titleKey(item.names)] ?? 24));
    return INNER.height - coverTop(sizes, plan.nameStep, plan.photo) - list;
  }
  return room(context, sheet, sheet.names, sheet.signature) - flowHeight(sizes, sheet.fragments);
}

/** Las hojas de un menú. */
export function planSheets(sizes: PosterSizes): SheetPlan {
  let plan = build(sizes, { index: false, compact: false });
  const count = plan.sheets.length;
  // Baja de tamaño antes que gastar una imagen.
  if (count > 1 && count <= 4) {
    const compact = build(sizes, { index: false, compact: true });
    if (compact.sheets.length < count) plan = compact;
  }
  if (plan.sheets.length > 3) plan = build(sizes, { index: true, compact: false });
  return plan;
}
