import { useEffect, useMemo, useState } from 'react';

import { hoursRange } from './horario';
import { fetchPlaceCover, type PlaceCover } from './patios';

// La portada de las hojas del menú (28 dic 2026): dónde está el lugar, a qué hora abre el día
// del menú y su foto o su logo. Se recuerda por lugar: al volver, la portada sale de una vez.

export type PosterPlace = { area: string; hours: string; photoUrl?: string; logoUrl?: string };

const known = new Map<string, PlaceCover | null>();

/** El día de un menú («2026-12-28»), de domingo (0) a sábado (6), como `DiaHorario.dia`. */
export function menuWeekday(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, (month || 1) - 1, day || 1)).getUTCDay();
}

/** La portada con el horario del día del menú: un día que cierra no dice hora. */
export function posterPlace(cover: PlaceCover | null, weekday: number): PosterPlace | null {
  if (!cover) return null;
  const day = cover.weeklyHours?.find((item) => item.dia === weekday);
  return {
    area: cover.area.trim(),
    hours: day && !day.cerrado ? hoursRange(day.abre, day.cierra) : '',
    ...(cover.photoUrl ? { photoUrl: cover.photoUrl } : {}),
    ...(cover.logoUrl ? { logoUrl: cover.logoUrl } : {}),
  };
}

/** `undefined` mientras se pide la primera vez; `null` sin lugar o si no se pudo pedir. */
export function usePosterPlace(id: string | null, weekday: number): PosterPlace | null | undefined {
  const [state, setState] = useState<{ id: string | null; cover: PlaceCover | null | undefined }>(() => ({ id, cover: id ? known.get(id) : null }));
  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchPlaceCover(id)
      .then((value) => {
        known.set(id, value);
        if (active) setState({ id, cover: value });
      })
      // Sin red la portada sale sin colonia ni foto; lo de antes, si lo había, se queda.
      .catch(() => { if (active) setState({ id, cover: known.get(id) ?? null }); });
    return () => { active = false; };
  }, [id]);
  const cover = !id ? null : state.id === id ? state.cover : known.get(id);
  return useMemo(() => (cover === undefined ? undefined : posterPlace(cover, weekday)), [cover, weekday]);
}
