import { hourLabel } from './horario';
import { localMenuDate } from './menu-date';

// El cuadrito de fecha de Menús (28 nov 2026, Parco y Jev 74 %): el día de la
// semana en lo reciente («SÁB 28») y el mes en lo anterior («OCT 9»), como una
// hoja de calendario. Así la fecha deja de repetirse en el texto de la fila.
// Reglas puras, sin dependencias nativas, para probarlas en Node.

const WEEKDAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

export type MenuTile = {
  /** Día de la semana o mes, en tres letras. */
  top: string;
  day: number;
  /** Solo si el menú es de otro año: va en el segundo renglón. */
  year: number | null;
};

function parse(fecha: string): Date {
  return new Date(`${fecha}T12:00:00`);
}

export type MenuPeriod = 'week' | 'month' | 'older';
export const PERIOD_LABELS: Record<MenuPeriod, string> = { week: 'Esta semana', month: 'Este mes', older: 'Anteriores' };

/** Menos de una semana (lo programado cuenta), el mismo mes, o antes. */
export function menuPeriod(fecha: string, today: Date = new Date()): MenuPeriod {
  const date = parse(fecha);
  const base = parse(localMenuDate(today));
  if (Math.round((base.getTime() - date.getTime()) / 86400000) < 7) return 'week';
  return date.getFullYear() === base.getFullYear() && date.getMonth() === base.getMonth() ? 'month' : 'older';
}

/** Lo mismo para lo que se guarda como «hace N días» (Actividad de los dos roles). */
export function periodFromDaysAgo(daysAgo: number, today: Date = new Date()): MenuPeriod {
  const date = new Date(today);
  date.setDate(date.getDate() - daysAgo);
  return menuPeriod(localMenuDate(date), today);
}

export function menuTile(fecha: string, today: Date = new Date()): MenuTile {
  const date = parse(fecha);
  const year = date.getFullYear();
  // Lo de esta semana y este mes se lee por el día; lo anterior, por el mes.
  // Es la misma regla que su grupo: «Este mes» nunca lleva un cuadrito de octubre.
  return {
    top: menuPeriod(fecha, today) === 'older' ? MONTHS[date.getMonth()] : WEEKDAYS[date.getDay()],
    day: date.getDate(),
    year: year === parse(localMenuDate(today)).getFullYear() ? null : year,
  };
}

/** «8 am», «11:30 pm»: la hora de lo programado, con el reloj de toda la app. */
function clock(iso: string): string {
  const at = new Date(iso);
  return hourLabel(at.getHours() * 60 + at.getMinutes());
}

/** «14 platillos», «Programado · 8 am · 12 platillos», «Borrador · 2 platillos». */
export function menuMeta(menu: { state: 'draft' | 'scheduled' | 'live' | 'previous'; dishes: number; publishAt?: string | null; year: number | null; showLive?: boolean }): string {
  const count = `${menu.dishes.toLocaleString('es-MX')} ${menu.dishes === 1 ? 'platillo' : 'platillos'}`;
  if (menu.state === 'draft') return `Borrador · ${count}`;
  if (menu.state === 'scheduled') return `Programado${menu.publishAt ? ` · ${clock(menu.publishAt)}` : ''} · ${count}`;
  if (menu.state === 'live' && menu.showLive) return `Lo ven hoy · ${count}`;
  return menu.year ? `${menu.year} · ${count}` : count;
}

/** Tamaño del recuadro: 44, y crece con la letra hasta 1.3 (los de Menús y Patios comparten columna). */
export const TILE_SIZE = 44;
export function tileSize(fontScale: number): number {
  return Math.round(TILE_SIZE * Math.min(Math.max(fontScale, 1), 1.3));
}
