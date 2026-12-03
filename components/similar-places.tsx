import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Group, GroupLabel } from '@/components/group';
import { PlaceRow, usePlaceActions } from '@/components/place-list';
import { formatDistance } from '@/lib/geo';
import { fetchPublicFonditas, type Patio } from '@/lib/patios';
import { patioDistance } from '@/lib/patio-sort';
import { similarPlaces } from '@/lib/recommendations';
import { useKnownLocation } from '@/lib/use-known-location';

/**
 * «Parecidos cerca» al final de la ficha (Parco, 3 dic 2026): los mismos de después de
 * reseñar (lib/recommendations), con las filas de lugar de toda la app; primero los que
 * publicaron menú hoy, para que «¿qué hay hoy?» tenga respuesta aunque este lugar no
 * haya publicado. Sin parecidos, no se dibuja.
 */
export function SimilarPlaces({ patio }: { patio: Patio }) {
  const [places, setPlaces] = useState<Patio[]>([]);
  const [here] = useKnownLocation();
  const actions = usePlaceActions();
  useEffect(() => {
    let active = true;
    fetchPublicFonditas()
      .then((all) => { if (active) setPlaces(similarPlaces(patio, all, new Set(), 3, { todayFirst: true })); })
      .catch(() => {});
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patio.id]);
  if (!places.length) return null;
  return (
    <View style={s.wrap}>
      <GroupLabel style={s.label}>Parecidos cerca</GroupLabel>
      <Group>
        {places.map((place) => {
          const km = patioDistance(here, place);
          return (
            <PlaceRow key={place.id} patio={place} actions={actions} distanceLabel={km === null ? null : formatDistance(km)}
              onPress={() => router.push({ pathname: '/patio/[id]', params: { id: place.id } })} />
          );
        })}
      </Group>
      {actions.element}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 24 },
  // Las reseñas de arriba ya dejan 24: la etiqueta queda a 24 de lo de arriba, no a 48.
  label: { paddingTop: 0 },
});
