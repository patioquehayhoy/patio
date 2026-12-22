// La gráfica «A qué hora te abren» de Hoy (Parco, 22 dic 2026, opción A de
// docs/design/grafica-hoy-opciones-2026-12-22.png): las reglas, sin pantalla. La dibuja
// components/hour-chart.tsx. Sale de las páginas «Charts» y «Charting data» de la HIG:
// un titular con lo importante, guías con números que se leen solos, la hora actual
// nombrada en la leyenda (no solo por su color) y VoiceOver con el tipo de gráfica, sus
// ejes y cada hora.

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const PLURAL_DAYS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
const fmt = (value: number) => Math.round(value).toLocaleString('es-MX');
const people = (value: number) => `${fmt(value)} ${Math.round(value) === 1 ? 'persona' : 'personas'}`;
const span = (hour: number) => `de ${hour}:00 a ${(hour + 1) % 24}:00`;
const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('es-MX') + text.slice(1);

export type HourChartInput = {
  /** Personas que abrieron tu ficha hoy, hora por hora (0 a 23). */
  hours: number[];
  /** Un día igual, hora por hora; null sin historia. */
  usual: number[] | null;
  nowHour: number;
  /** 0 = domingo. */
  weekday: number;
};

export const formatCount = fmt;

/** Un día igual solo cuenta si tuvo a alguien: cuatro semanas en cero no son con qué comparar. */
export const usualDay = (usual: number[] | null): number[] | null => (usual && usual.some((value) => value > 0) ? usual : null);

/** Lo de hoy en una hora: lo que no ha llegado vale cero. */
export const todayAt = (input: HourChartInput, hour: number) => (hour > input.nowHour ? 0 : input.hours[hour] ?? 0);

/** Lo que lleva un día igual hasta este minuto: las horas que pasaron y lo que va de esta. */
export function usualSoFar(usual: number[], now: Date): number {
  const hour = now.getHours();
  let total = 0;
  for (let index = 0; index < hour; index++) total += usual[index] ?? 0;
  return total + (usual[hour] ?? 0) * (now.getMinutes() / 60);
}

/**
 * Las guías: el cero y pasos que se leen solos, hasta cubrir el máximo (Apple, Charts:
 * «Prefer familiar sequences of values»). De personas, nunca medio paso: 2.5 solo desde 25.
 */
export function niceTicks(max: number): { top: number; ticks: number[] } {
  const target = Math.max(1, max) / 3;
  const power = 10 ** Math.floor(Math.log10(target));
  const steps = (power >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10]).map((step) => step * power);
  const step = Math.max(1, steps.find((candidate) => candidate >= target) ?? steps[steps.length - 1]);
  const top = Math.max(step, Math.ceil(max / step) * step);
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step) };
}

/** Hay qué dibujar: alguien abrió tu ficha hoy o hay un día igual con qué comparar. */
export function hasHourChart(input: HourChartInput): boolean {
  return !!usualDay(input.usual) || input.hours.some((_, hour) => todayAt(input, hour) > 0);
}

const argmax = (values: number[], hours: number[]) => hours.reduce((best, hour) => ((values[hour] ?? 0) > (values[best] ?? 0) ? hour : best), hours[0]);

/** De qué hora habla el titular: la pico de un día igual mientras no llega, luego la de hoy. */
function headlinePeak(input: HourChartInput): { hour: number; today: boolean } | null {
  const usual = usualDay(input.usual);
  const all = Array.from({ length: 24 }, (_, hour) => hour);
  const sofar = all.filter((hour) => todayAt(input, hour) > 0);
  const todayPeak = sofar.length ? sofar.reduce((best, hour) => (todayAt(input, hour) > todayAt(input, best) ? hour : best), sofar[0]) : null;
  if (usual) {
    const usualPeak = argmax(usual, all);
    if (input.nowHour <= usualPeak || todayPeak === null) return { hour: usualPeak, today: false };
  }
  return todayPeak === null ? null : { hour: todayPeak, today: true };
}

/**
 * El titular (Apple, Charts: «Summarize the main message of your chart»): a qué hora te abren
 * más. Antes de esa hora, la de un día igual; ya pasada, la de hoy con cuántos fueron.
 */
export function hourHeadline(input: HourChartInput): { title: string; detail?: string } | null {
  const peak = headlinePeak(input);
  if (!peak) return null;
  if (!peak.today) return { title: `Los ${PLURAL_DAYS[input.weekday]}, tu hora pico es ${span(peak.hour)}` };
  const usual = usualDay(input.usual);
  if (!usual) return { title: `Tu hora pico de hoy, hasta ahora: ${span(peak.hour)}`, detail: people(todayAt(input, peak.hour)) };
  return {
    title: `Hoy tu hora pico ${peak.hour === input.nowHour ? 'es' : 'fue'} ${span(peak.hour)}`,
    detail: `${people(todayAt(input, peak.hour))} · un ${WEEKDAYS[input.weekday]} normal, ${fmt(usual[peak.hour] ?? 0)}`,
  };
}

/** «Cuándo hay más interés» sobra si el titular ya lo dice: el mismo día a la misma hora. */
export function headlineRepeatsPeak(input: HourChartInput, peak: { weekday: number; hour: number }): boolean {
  const said = headlinePeak(input);
  return !!said && !said.today && peak.weekday === input.weekday && peak.hour === said.hour;
}

/** Lo que dice el titular mientras el dedo está en una hora (Apple, Charts: como Bolsa). */
export function hourReadout(input: HourChartInput, hour: number): { title: string; detail?: string } {
  const usual = usualDay(input.usual);
  const parts: string[] = [];
  if (hour < input.nowHour) parts.push(people(todayAt(input, hour)));
  else if (hour === input.nowHour) parts.push(`${people(todayAt(input, hour))} hasta ahora`);
  if (usual) parts.push(`un ${WEEKDAYS[input.weekday]} normal, ${fmt(usual[hour] ?? 0)}`);
  return { title: capitalize(span(hour)), ...(parts.length ? { detail: capitalize(parts.join(' · ')) } : {}) };
}

/**
 * VoiceOver (Apple, Charts: «identify the chart's type, explain what each axis represents, and
 * describe details like the upper and lower axis bounds»). Cada hora se oye al deslizar arriba o abajo.
 */
export function hourChartLabel(input: HourChartInput, shown: number[], top: number): string {
  const usual = usualDay(input.usual);
  const last = shown[shown.length - 1];
  return `Gráfica de barras: personas que abrieron tu ficha cada hora hoy, de ${shown[0]}:00 a ${(last + 1) % 24}:00${usual ? `, con una línea de un ${WEEKDAYS[input.weekday]} normal` : ''}. Va de 0 a ${people(top)}.`;
}

/** Lo que se oye de una hora: «De 12:00 a 13:00: 61 personas · Un martes normal, 36». */
export function hourSpoken(input: HourChartInput, hour: number): string {
  const readout = hourReadout(input, hour);
  return readout.detail ? `${readout.title}: ${readout.detail}` : readout.title;
}

/**
 * Un color sin transparencia: `color` encima de `under`. La línea se dibuja en tramos que se
 * enciman en sus uniones; con un gris translúcido, cada unión saldría más clara.
 */
export function opaque(color: string, under: string): string {
  const parse = (value: string): [number, number, number, number] => {
    const hex = value.match(/^#([0-9a-f]{6})$/i);
    if (hex) return [0, 2, 4].map((at) => parseInt(hex[1].slice(at, at + 2), 16)).concat(1) as [number, number, number, number];
    const rgba = value.match(/^rgba?\(([^)]+)\)$/i);
    if (!rgba) return [0, 0, 0, 1];
    const [r, g, b, a = '1'] = rgba[1].split(',').map((part) => part.trim());
    return [Number(r), Number(g), Number(b), Number(a)];
  };
  const [r, g, b, a] = parse(color);
  const [br, bg, bb] = parse(under);
  const mix = (top: number, bottom: number) => Math.round(top * a + bottom * (1 - a)).toString(16).padStart(2, '0');
  return `#${mix(r, br)}${mix(g, bg)}${mix(b, bb)}`;
}
