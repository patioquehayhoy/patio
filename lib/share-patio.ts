import { Share } from 'react-native';

import { resumenHorario } from './horario';
import type { Patio } from './patios';
import { track } from './analytics';

/** Compartir un lugar: el mismo mensaje desde su ficha y desde la lista de Patios. */
export function sharePatio(patio: Patio): Promise<void> {
  track('place_shared', { negocio_id: patio.id });
  const patioUrl = `patio://patio/${patio.id}`;
  const mapsUrl = `https://maps.apple.com/?q=${patio.latitude},${patio.longitude}`;
  const horario = resumenHorario(patio.weeklyHours) || patio.open;
  return Share.share({
    title: `${patio.name} en Patio`,
    message: `${patio.name}\n${patio.categories[0] ?? 'Fondita'} · ${patio.area}\n${horario}\n\nVer menú en Patio:\n${patioUrl}\n\nCómo llegar:\n${mapsUrl}`,
    url: patioUrl,
  }).then(() => undefined, () => undefined);
}
