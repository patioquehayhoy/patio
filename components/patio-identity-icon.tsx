import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { CategoryGlyph } from '@/components/business-category-icon';
import { PatioStatusIndicator } from '@/components/patio-status-indicator';
import { iconCentering } from '@/lib/icon-optics';
import { tileSize } from '@/lib/menu-tile';
import { sizedPhoto } from '@/lib/photo-size';
import { placeTileCandidates, type PlaceTile } from '@/lib/place-tile';
import type { Patio } from '@/lib/patios';
import { IconSize, Layout, useTheme } from '@/lib/theme';

/**
 * El recuadro del lugar (28 nov 2026): 44, del mismo ancho que el cuadrito de
 * fecha de Menús. Adentro va el logo si lo subieron; si no, su foto; si no, el
 * dibujo de su tipo. El punto de abierto vive en su esquina, sobre la tarjeta
 * y nunca sobre el glifo (contrato del 10–12 oct). Es decorativo: el estado y
 * el nombre los dice la fila completa.
 *
 * `mark`: un ícono en esa misma esquina, en lugar del punto, como un superíndice: la
 * campana de cada lugar en «Elegir lugares» (Parco, 18 dic 2026). Lo dice la fila en
 * palabras; el ícono no se lee aparte.
 */
export function PatioIdentityIcon({ patio, size: fixedSize, status = true, mark }: {
  patio: Patio;
  /** Sin medida ocupa el recuadro de su fila (44, crece con la letra); 32 en la cabeza de un post. */
  size?: number;
  /** El punto de abierto: solo en las filas. */
  status?: boolean;
  /** En la esquina del punto: `muted` lo deja tenue (la campana apagada). */
  mark?: { icon: keyof typeof Ionicons.glyphMap; muted?: boolean };
}) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const place = usePlaceTile(patio);
  const size = fixedSize ?? tileSize(fontScale);
  return (
    <View style={{ width: size, height: size, flexShrink: 0 }}>
      <View style={[s.frame, { borderRadius: size / 4, backgroundColor: place.tile.kind === 'logo' ? LOGO_BACKGROUND : theme.iconBg }]} accessible={false}>
        <PlaceTileFill patio={patio} place={place} glyph={Math.round(size / 2)} />
        <TileEdge radius={size / 4} />
      </View>
      {mark ? (
        <View style={[s.mark, { backgroundColor: theme.surface }]} accessible={false}>
          <Ionicons name={mark.icon} size={IconSize.tiny} color={mark.muted ? theme.textMute : theme.textSecondary} style={iconCentering(mark.icon, IconSize.tiny)} />
        </View>
      ) : status && <PatioStatusIndicator patio={patio} />}
    </View>
  );
}

/**
 * El filo de un logo o una foto, encima de la imagen y sin mover nada. Con el borde en la misma
 * vista, Yoga mete la imagen adentro del borde y entre los dos se asomaba el blanco de atrás del
 * logo (Parco, 28 dic 2026: el FD azul de «Una lista» con un trazo blanco en oscuro), como el
 * vidrio del 22 dic.
 */
export function TileEdge({ radius }: { radius: number }) {
  const { theme } = useTheme();
  return <View pointerEvents="none" style={[s.edge, { borderRadius: radius, borderColor: theme.border }]} />;
}

/** Atrás de un logo, blanco: los logos se dibujan para ir sobre blanco. */
export const LOGO_BACKGROUND = '#FFFFFF';

type PlaceTileState = { tile: PlaceTile; fail: () => void };

/**
 * Qué va adentro del recuadro de un lugar, a cualquier medida: el logo, su foto o el dibujo de
 * su giro, y si una imagen no abre, la que sigue (`lib/place-tile`). Lo usan el recuadro de 44 y
 * las fotitos de una lista (24 dic 2026: las fotitos lo dibujaban por su lado y sacaban «?»).
 */
export function usePlaceTile(patio: Patio): PlaceTileState {
  const candidates = placeTileCandidates(patio);
  // Cuenta las imágenes que no abrieron; si cambian las direcciones, empieza de nuevo.
  const key = `${patio.logoUrl ?? ''}|${patio.photoUrl ?? ''}`;
  const [failure, setFailure] = useState({ key, count: 0 });
  const failures = failure.key === key ? failure.count : 0;
  return { tile: candidates[Math.min(failures, candidates.length - 1)], fail: () => setFailure({ key, count: failures + 1 }) };
}

/** Lo de adentro del recuadro; el fondo y la forma los pone quien lo dibuja. */
export function PlaceTileFill({ patio, place, glyph }: { patio: Patio; place: PlaceTileState; glyph: number }) {
  const { theme } = useTheme();
  const { tile } = place;
  return tile.kind === 'icon'
    ? <CategoryGlyph icon={tile.icon} size={glyph} color={theme.textSecondary} />
    : <Image key={tile.uri} source={{ uri: sizedPhoto(tile.uri, Layout.tile, true) }} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk"
        transition={0} recyclingKey={patio.id} onError={place.fail} accessible={false} />;
}

const s = StyleSheet.create({
  frame: { ...StyleSheet.absoluteFillObject, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  edge: { ...StyleSheet.absoluteFillObject, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth },
  // Con el mismo centro que el punto de abierto (3 adentro de la esquina); su círculo, del
  // color de la caja, recorta la foto o el logo para que el ícono se lea encima.
  mark: { position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
