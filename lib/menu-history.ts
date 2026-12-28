// Historial local de menús publicados (AsyncStorage).
// Respaldo cuando no hay sesión con Supabase (p. ej. entrada DEV · Fondero):
// sin esto, "Usa un menú anterior" queda vacío para siempre.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isNewBusinessDemo } from './dev-new-business';

import { makePlatilloId, makeSectionId, normalizeMenuData, type MenuData } from './menu-store';

import { localMenuDate } from './menu-date';
import { withStorageLock } from './storage-queue';

const KEY = '@patio_menu_history';


export type LocalMenuEntry = {
  id: string;
  fecha: string;
  secciones: MenuData;
  nombre?: string;
  published: boolean;
  /** Menú programado (2026-11-21): a qué hora sale (ISO). */
  publishAt?: string;
};
export function newMenuDraftId(): string { return `draft:${makeSectionId()}`; }


// Las mutaciones leen dentro de la misma cola. Un fallo de lectura nunca
// se convierte en una lista vacía que sobrescriba el historial existente.
async function readLocalMenus(): Promise<LocalMenuEntry[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Historial inválido');
  return parsed.flatMap((entry): LocalMenuEntry[] => {
    if (!entry || typeof entry.fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.fecha)) return [];
    const secciones = normalizeMenuData(entry.secciones);
    const nombre = typeof entry.nombre === 'string' ? entry.nombre.trim() : '';
    const publishAt = typeof entry.publishAt === 'string' && !Number.isNaN(Date.parse(entry.publishAt)) ? entry.publishAt : undefined;
    return secciones ? [{ id: typeof entry.id === 'string' ? entry.id : entry.fecha, fecha: entry.fecha, secciones, published: entry.published === true, ...(nombre ? { nombre } : {}), ...(publishAt ? { publishAt } : {}) }] : [];
  }).sort((a, b) => b.fecha.localeCompare(a.fecha));
}

type SaveOptions = {
  id?: string;
  published?: boolean;
  fecha?: string;
  /** Autoguardado del editor: si ese menú ya está publicado, no se escribe encima. */
  onlyDraft?: boolean;
  /** Menú programado: a qué hora sale (ISO). */
  publishAt?: string;
};

async function writeMenu(data: MenuData, nombre: string | undefined, options: SaveOptions): Promise<void> {
  const list = await readLocalMenus();
  const id = options.id ?? newMenuDraftId();
  const current = list.find((menu) => menu.id === id);
  if (options.onlyDraft && current?.published) return;
  const fecha = options.fecha ?? current?.fecha ?? localMenuDate();
  const published = options.published ?? false;
  const entry: LocalMenuEntry = {
    id, fecha, secciones: data, published,
    nombre: nombre === undefined ? current?.nombre : nombre.trim() || undefined,
    ...(options.publishAt ? { publishAt: options.publishAt } : {}),
  };
  // Una publicación por día en servidor; los otros borradores/versiones
  // permanecen guardados y seleccionables por su identidad propia.
  const other = list.filter((menu) => menu.id !== id).map((menu) =>
    published && menu.fecha === fecha ? { ...menu, published: false } : menu);
  await AsyncStorage.setItem(KEY, JSON.stringify([entry, ...other]));
}

export async function saveLocalMenu(data: MenuData, nombre?: string, options: SaveOptions = {}): Promise<boolean> {
  return withStorageLock(KEY, async () => {
    try { await writeMenu(data, nombre, options); return true; } catch { return false; }
  });
}

// El cambio de cuenta espera toda la publicación, incluida la red. Las
// operaciones internas no vuelven a adquirir el lock y no pueden bloquearse.
export async function saveMenuPublication(
  data: MenuData,
  nombre: string | undefined,
  id: string,
  publish: (savedLocally: boolean) => Promise<void>,
  schedule?: { fecha: string; publishAt: string },
): Promise<void> {
  return withStorageLock(KEY, async () => {
    // Hoy, o el día de un menú programado.
    const fecha = schedule?.fecha ?? localMenuDate();
    const publishAt = schedule?.publishAt;
    let saved = false;
    try {
      // Una actualización fallida conserva el contenido público anterior.
      // Solo un borrador necesita respaldo antes de intentar la red.
      const existing = (await readLocalMenus()).find((entry) => entry.id === id);
      if (!existing?.published) await writeMenu(data, nombre, { id, fecha, publishAt });
      saved = true;
    } catch {}
    await publish(saved);
    try { await writeMenu(data, nombre, { id, fecha, published: true, publishAt }); } catch {}
  });
}

export async function renameLocalMenu(id: string, nombre: string, secciones: MenuData, fecha = localMenuDate(), published = false): Promise<void> {
  return withStorageLock(KEY, async () => {
    const list = await readLocalMenus();
    const existing = list.find((menu) => menu.id === id);
    const cleanName = nombre.trim();
    const entry: LocalMenuEntry = {
      id, fecha: existing?.fecha ?? fecha, secciones: existing?.secciones ?? secciones,
      published: existing?.published ?? published, ...(cleanName ? { nombre: cleanName } : {}),
      ...(existing?.publishAt ? { publishAt: existing.publishAt } : {}),
    };
    await AsyncStorage.setItem(KEY, JSON.stringify([entry, ...list.filter((menu) => menu.id !== id)]));
  });
}

export async function deleteLocalMenu(id: string): Promise<void> { return deleteLocalMenus([id]); }

export async function deleteLocalMenus(ids: string[]): Promise<void> {
  return withStorageLock(KEY, async () => {
    const list = await readLocalMenus();
    const toRemove = new Set(ids);
    await AsyncStorage.setItem(KEY, JSON.stringify(list.filter((menu) => !toRemove.has(menu.id))));
  });
}

export async function getLocalMenus(): Promise<LocalMenuEntry[]> {
  try { return await readLocalMenus(); } catch { return []; }
}

export async function getLatestLocalMenu(): Promise<MenuData | null> {
  const menus = await getLocalMenus();
  return menus[0]?.secciones ?? null;
}

// ─── Modo demo (solo DEV) ─────────────────────────────────────────────────────
// Siembra menús de ejemplo en días pasados para poder recorrer historial /
// "usar menú anterior" sin depender de la imaginación. No corre en producción.

// Fotos de muestra (Unsplash, uso libre): en desarrollo `isDishPhotoUrl` las deja pasar para que
// Hoy, el editor y la ficha se vean como un negocio que ya publica (Parco, 21 dic 2026).
const foto = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&q=75`;
const FOTO = {
  enchiladas: foto('1534352956036-cd81e27dd615'),
  chilaquiles: foto('1640719028782-8230f1bdc42a'),
  bistec: foto('1600891964092-4316c288032e'),
  arrachera: foto('1504674900247-0877df9cc836'),
  pechuga: foto('1547592180-85f173990554'),
  pollo: foto('1604908176997-125f25cc6f3d'),
  ensalada: foto('1625944230945-1b7dd3b949ab'),
  camaron: foto('1611250188496-e966043a0629'),
  pastel: foto('1565958011703-44f9829ba187'),
};

type DemoDish = [nombre: string, descripcion: string, foto?: string];

/** Como lo publica una fonda: la comida corrida con un precio, la carta con el suyo y las aguas. */
function demoMenu(comida: DemoDish[], carta: [string, string, string, string?][], bebidas: string[]): MenuData {
  const dish = ([nombre, descripcion, f]: DemoDish, precio = '') => ({ id: makePlatilloId(), nombre, descripcion, precio, ...(f ? { foto: f } : {}) });
  return {
    secciones: [
      { id: makeSectionId(), nombre: 'COMIDA CORRIDA', precio: '85', platillos: comida.map((d) => dish(d)) },
      { id: makeSectionId(), nombre: 'A LA CARTA', precio: '', platillos: carta.map(([n, d, precio, f]) => dish([n, d, f], precio)) },
      { id: makeSectionId(), nombre: 'AGUAS', precio: '25', platillos: bebidas.map((n) => dish([n, 'Vaso de medio litro'])) },
    ],
  };
}

// Una semana de una fonda: la sopa y el arroz cambian poco, los guisados rotan y la carta se repite.
const CARTA: [string, string, string, string?][] = [
  ['Bistec con papas', 'Con ensalada, frijoles y tortillas', '120', FOTO.bistec],
  ['Chilaquiles rojos con pollo', 'Con aguacate, crema y queso', '95', FOTO.chilaquiles],
  ['Arrachera', 'Con nopal asado, guacamole y frijoles', '155', FOTO.arrachera],
];
/** El menú de hoy del negocio de ejemplo: casi el de antier, con un guisado nuevo y otro de vuelta. */
export function makeDemoTodayMenu(): MenuData {
  return demoMenu(
    [['Sopa de fideo', 'Caldillo de jitomate'], ['Arroz rojo', ''], ['Mole con pollo', 'Pierna o muslo, con tortillas'], ['Enchiladas verdes', 'Pollo, crema y queso', FOTO.enchiladas], ['Pollo a la mexicana', 'Jitomate, cebolla y chile serrano', FOTO.pollo]],
    [...CARTA, ['Pastel de frutos rojos', 'Rebanada', '45', FOTO.pastel]], ['Jamaica', 'Horchata'],
  );
}

const DEMO_MENUS: [number, MenuData][] = [
  [1, demoMenu(
    [['Sopa de fideo', 'Caldillo de jitomate'], ['Arroz rojo', ''], ['Mole con pollo', 'Pierna o muslo, con tortillas'], ['Chiles rellenos', 'De queso, en caldillo de jitomate'], ['Pollo a la mexicana', 'Jitomate, cebolla y chile serrano', FOTO.pollo]],
    CARTA, ['Jamaica', 'Horchata'],
  )],
  [2, demoMenu(
    [['Consomé de pollo', 'Con arroz y garbanzo'], ['Arroz blanco', ''], ['Milanesa de res', 'Con ensalada y frijoles'], ['Enchiladas verdes', 'Pollo, crema y queso', FOTO.enchiladas], ['Tinga de pollo', 'Con tostadas']],
    CARTA, ['Limón con chía', 'Jamaica'],
  )],
  [3, demoMenu(
    [['Sopa de fideo', 'Caldillo de jitomate'], ['Arroz rojo', ''], ['Pechuga asada', 'Con verduras al vapor', FOTO.pechuga], ['Chiles rellenos', 'De queso, en caldillo de jitomate'], ['Albóndigas en chipotle', 'De res, con arroz']],
    CARTA, ['Horchata', 'Tamarindo'],
  )],
  [4, demoMenu(
    [['Crema de elote', ''], ['Arroz rojo', ''], ['Mole con pollo', 'Pierna o muslo, con tortillas'], ['Bistec en salsa verde', 'Con frijoles de la olla'], ['Ensalada de la casa', 'Con queso fresco y aceitunas', FOTO.ensalada]],
    [...CARTA, ['Tacos de camarón', 'Orden de tres, con col y chipotle', '120', FOTO.camaron]], ['Jamaica', 'Pepino con limón'],
  )],
  [5, demoMenu(
    [['Sopa de tortilla', 'Con aguacate y chile pasilla'], ['Arroz blanco', ''], ['Pollo a la mexicana', 'Jitomate, cebolla y chile serrano', FOTO.pollo], ['Enchiladas verdes', 'Pollo, crema y queso', FOTO.enchiladas], ['Tacos dorados', 'De papa, cuatro piezas']],
    CARTA, ['Horchata', 'Jamaica'],
  )],
  [6, demoMenu(
    [['Sopa de fideo', 'Caldillo de jitomate'], ['Arroz rojo', ''], ['Pozole rojo', 'Con tostadas, crema y lechuga'], ['Chiles rellenos', 'De queso, en caldillo de jitomate'], ['Milanesa de res', 'Con ensalada y frijoles']],
    [...CARTA, ['Pastel de frutos rojos', 'Rebanada', '45', FOTO.pastel]], ['Tamarindo', 'Horchata'],
  )],
];

/** Entrada DEV · Fondero (Parco, 15 dic 2026: «como si ya toda la app estuviera viva»): el
 *  negocio de ejemplo abre con el menú de hoy publicado, el de mañana programado, un borrador
 *  y los de días anteriores. Se rehace cada vez que se entra por ese botón. */
export async function resetDemoBusinessHistory(today: MenuData): Promise<void> {
  if (!__DEV__) return;
  const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return localMenuDate(d); };
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(8, 0, 0, 0);
  const [, scheduled, draft] = DEMO_MENUS.map(([, secciones]) => secciones);
  const entries: LocalMenuEntry[] = [
    { id: day(1), fecha: day(1), secciones: scheduled, nombre: 'Menú del día', published: true, publishAt: tomorrow.toISOString() },
    { id: day(0), fecha: day(0), secciones: today, nombre: 'Menú del día', published: true },
    { id: newMenuDraftId(), fecha: day(0), secciones: draft, nombre: 'Comida corrida del sábado', published: false },
    ...DEMO_MENUS.map(([daysAgo, secciones]) => ({ id: day(-daysAgo), fecha: day(-daysAgo), secciones, published: true })),
  ];
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(entries));
  } catch {}
}

export async function seedDemoHistory(): Promise<void> {
  if (!__DEV__ || isNewBusinessDemo()) return;
  const existing = await getLocalMenus();
  if (existing.length > 0) return;
  const entries: LocalMenuEntry[] = DEMO_MENUS.map(([daysAgo, secciones]) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return { id: localMenuDate(d), fecha: localMenuDate(d), secciones, published: true };
  });
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(entries));
  } catch {}
}
