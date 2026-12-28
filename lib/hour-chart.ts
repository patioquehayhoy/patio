// La gráfica «A qué hora te abren» de Hoy (Parco, 22 dic 2026: la gráfica, opción A de
// docs/design/grafica-hoy-opciones-2026-12-22.png; el titular, opción B de
// docs/design/grafica-hoy-titular-opciones-2026-12-22.png): las reglas, sin pantalla. La dibuja
// components/hour-chart.tsx. Sale de las páginas «Charts» y «Charting data» de la HIG:
// un titular con lo importante, guías con números que se leen solos, la hora actual
// nombrada en la leyenda (no solo por su color) y VoiceOver con el tipo de gráfica, sus
// ejes y cada hora.

import type { RichSegment } from '@/lib/typography';

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const PLURAL_DAYS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
const NB = '\u00A0';
const fmt = (value: number) => Math.round(value).toLocaleString('es-MX');
/** Personas en una hora. Un día igual es un promedio (0.3, 1.5): lo que no es cero cuenta al menos una. */
const whole = (value: number) => (value > 0 ? Math.max(1, Math.round(value)) : 0);
/** «58 personas», «1 persona»; en el titular van con espacio duro y nunca se parten. */
const people = (value: number, glue = ' ') => `${whole(value).toLocaleString('es-MX')}${glue}${whole(value) === 1 ? 'persona' : 'personas'}`;
/** Lo de un día igual junto a otro dato: el número o, si nadie, «nadie». */
const usualCount = (value: number) => (whole(value) ? whole(value).toLocaleString('es-MX') : 'nadie');
/** «13:00 a 14:00»: una hora nunca se parte. */
const span = (hour: number) => `${hour}:00${NB}a${NB}${(hour + 1) % 24}:00`;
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

/** Desde cuántas personas en la hora más alta la gráfica lleva números a la derecha. */
export const FEW_PEOPLE = 10;

/**
 * La escala (Parco, 22 dic 2026, opción B de docs/design/grafica-eje-pocas-personas-2026-12-22.png):
 * con menos de 10 personas en la hora más alta, sin números ni guías, solo la línea de base, y lo
 * más alto llega arriba (Apple, Charts: en Pasos de Salud el tope cambia «so that the largest number
 * of steps… is close to the top»; y si la gráfica se toca, menos guías). Un «0 · 1 · 2» o un eje
 * hasta 10 con barras bajitas hacía sentir que nadie te ve; cuántas son lo dicen el titular y el
 * dedo. Desde 10, las guías de siempre.
 */
export function chartScale(max: number): { top: number; ticks: number[]; bare: boolean } {
  if (Math.round(max) < FEW_PEOPLE) return { top: max > 0 ? max : 1, ticks: [0], bare: true };
  return { ...niceTicks(max), bare: false };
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
 * Lo que dice el titular, como las frases de «Lo de hoy» (Parco, 22 dic 2026, opción B): una frase
 * normal con el dato en seminegrita (`{ b }`) y, debajo, el detalle en gris.
 */
export type HourText = { title: RichSegment[]; detail: string };

/**
 * El titular (Apple, Charts: «Summarize the main message of your chart»): a qué hora te abren
 * más. Antes de esa hora, la de un día igual; ya pasada, la de hoy con cuántos fueron.
 */
export function hourHeadline(input: HourChartInput): HourText | null {
  const peak = headlinePeak(input);
  if (!peak) return null;
  const usual = usualDay(input.usual);
  const normal = `un ${WEEKDAYS[input.weekday]} normal`;
  if (!peak.today && usual) {
    return { title: [`Los ${PLURAL_DAYS[input.weekday]}, tu hora pico es de `, { b: span(peak.hour) }], detail: capitalize(`${normal}, ${people(usual[peak.hour] ?? 0)}`) };
  }
  const today = people(todayAt(input, peak.hour));
  if (!usual) return { title: ['Tu hora pico de hoy, hasta ahora, es de ', { b: span(peak.hour) }], detail: today };
  return {
    title: [`Hoy tu hora pico ${peak.hour === input.nowHour ? 'es' : 'fue'} de `, { b: span(peak.hour) }],
    detail: `${today} · ${normal}, ${usualCount(usual[peak.hour] ?? 0)}`,
  };
}

/** «Cuándo hay más interés» sobra si el titular ya lo dice: el mismo día a la misma hora. */
export function headlineRepeatsPeak(input: HourChartInput, peak: { weekday: number; hour: number }): boolean {
  const said = headlinePeak(input);
  // También cuando habla de hoy (QA de Parco, 27 dic 2026): «Hoy tu hora pico fue de 13:00 a 14:00» y,
  // debajo, «Los domingos de 13:00 a 14:00» se leían como lo mismo dos veces.
  return !!said && peak.weekday === input.weekday && peak.hour === said.hour;
}

/**
 * Lo que dice el titular mientras el dedo está en una hora (Apple, Charts: como Bolsa): lo que
 * pasó, lo que va de esta hora o lo que suele pasar, con un día igual debajo.
 */
export function hourReadout(input: HourChartInput, hour: number): HourText {
  const usual = usualDay(input.usual);
  const usualAt = usual ? usual[hour] ?? 0 : null;
  const from = `De ${span(hour)} `;
  const normal = `Un ${WEEKDAYS[input.weekday]} normal`;
  if (hour > input.nowHour) {
    const notYet = hour === 1 ? 'todavía no es la 1:00' : `todavía no son las ${hour}:00`;
    // Sin un día igual no hay nada que decir de lo que no ha llegado (el dedo no llega ahí).
    if (usualAt === null) return { title: [`De ${span(hour)}`], detail: capitalize(notYet) };
    const usually = whole(usualAt);
    return {
      title: usually ? [`${from}${usually === 1 ? 'suele' : 'suelen'} abrirte `, { b: people(usually, NB) }] : [`${from}no suele abrirte `, { b: 'nadie' }],
      detail: `${normal} · ${notYet}`,
    };
  }
  const now = hour === input.nowHour;
  const today = whole(todayAt(input, hour));
  const verb = now ? (today === 1 ? 'va' : 'van') : today === 1 ? 'te abrió' : 'te abrieron';
  return {
    title: today ? [`${from}${verb} `, { b: people(today, NB) }] : [`${from}${now ? 'todavía no te abre' : 'no te abrió'} `, { b: 'nadie' }],
    detail: usualAt === null ? '' : `${normal}, ${usualCount(usualAt)}${now ? ' en toda la hora' : ''}`,
  };
}

/** Un titular de corrido, para VoiceOver: «De 12:00 a 13:00 te abrieron 61 personas. Un martes normal, 36». */
export function hourTextSpoken(text: HourText): string {
  const title = text.title.map((part) => (typeof part === 'string' ? part : part.b)).join('');
  return (text.detail ? `${title}. ${text.detail}` : title).replace(/\u00A0/g, ' ');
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

/** Lo que se oye de una hora al deslizar arriba o abajo con VoiceOver. */
export function hourSpoken(input: HourChartInput, hour: number): string {
  return hourTextSpoken(hourReadout(input, hour));
}

/**
 * Cómo va tu día en Hoy (Parco, 27 dic 2026, opción B de docs/design/hoy-unificado-2026-12-27.png):
 * publicado, programado, sin publicar, con carta fija (no cambia a diario) o cerrado hoy, y cuántos
 * platillos marcaste que se acabaron.
 */
export type HoyMoment = {
  menu: 'live' | 'scheduled' | 'none' | 'carta' | 'closed';
  /** A qué hora sale el programado. */
  scheduledHour?: number | null;
  soldOut?: number;
};

/**
 * El titular de «Cuándo te buscan»: cuándo te buscan más y, debajo, lo que conviene hacer con eso,
 * en tono de ánimo y nunca de regaño. Publicar una hora antes de lo más fuerte.
 */
export function hourNudge(input: HourChartInput, moment: HoyMoment): HourText | null {
  const peak = headlinePeak(input);
  if (!peak) return null;
  const passed = peak.today && peak.hour < input.nowHour;
  const title: HourText['title'] = passed ? ['Hoy te buscaron más de ', { b: span(peak.hour) }] : ['Te buscan más de ', { b: span(peak.hour) }];
  const before = Math.max(0, peak.hour - 1);
  const early = `${before}:00`;
  let detail: string;
  if (moment.menu === 'closed') detail = 'Hoy descansas; mañana te vuelven a buscar';
  else if (moment.menu === 'live') {
    if (!passed) detail = moment.soldOut ? 'Marcaste lo que se acabó: nadie llega en balde' : 'Tu menú ya está: llegas a tiempo';
    else detail = moment.soldOut ? 'Marcaste lo que se acabó: nadie llega en balde' : 'Si algo se acaba, márcalo y nadie llega en balde';
  } else if (moment.menu === 'scheduled') {
    const at = moment.scheduledHour ?? null;
    detail = at !== null && at > before ? `Tu menú sale a las ${at}:00; antes de las ${early} te ven más` : `Tu menú sale a las ${at ?? before}:00: llegas a tiempo`;
  } else if (moment.menu === 'carta') detail = passed ? 'Tu carta se ve todo el día' : `Tu carta se ve todo el día; si hoy hay algo especial, publícalo antes de las ${early}`;
  else if (passed) detail = 'Mañana publica más temprano y te ven más';
  else if (input.nowHour < before) detail = `Publica antes de las ${early} y te encuentran a tiempo`;
  else detail = 'Publica ya: todavía te alcanzan a ver';
  return { title, detail };
}
