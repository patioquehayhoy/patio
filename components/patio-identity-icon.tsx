import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { PatioGiros } from '@/components/business-category-icon';
import { PatioStatusIndicator } from '@/components/patio-status-indicator';
import type { PatioGiroGlyph } from '@/lib/business-category-icons';
import { iconCentering } from '@/lib/icon-optics';
import { tileSize } from '@/lib/menu-tile';
import { placeTileCandidates } from '@/lib/place-tile';
import type { Patio } from '@/lib/patios';
import { IconSize, useTheme } from '@/lib/theme';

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
  const candidates = placeTileCandidates(patio);
  // Cuenta las imágenes que no abrieron; si cambian las direcciones, empieza de nuevo.
  const key = `${patio.logoUrl ?? ''}|${patio.photoUrl ?? ''}`;
  const [failure, setFailure] = useState({ key, count: 0 });
  const failures = failure.key === key ? failure.count : 0;
  const tile = candidates[Math.min(failures, candidates.length - 1)];
  const size = fixedSize ?? tileSize(fontScale);
  return (
    <View style={{ width: size, height: size, flexShrink: 0 }}>
      <View style={[s.frame, { borderRadius: size / 4, borderColor: theme.border, backgroundColor: tile.kind === 'logo' ? '#FFFFFF' : theme.iconBg }]} accessible={false}>
        {tile.kind === 'icon' ? (
          tile.icon.startsWith('patio-')
            ? <PatioGiros name={tile.icon as PatioGiroGlyph} size={Math.round(size / 2)} color={theme.textSecondary} />
            : <Ionicons name={tile.icon as keyof typeof Ionicons.glyphMap} size={Math.round(size / 2)} color={theme.textSecondary} style={iconCentering(tile.icon, Math.round(size / 2))} />
        ) : (
          <Image
            key={tile.uri}
            source={{ uri: tile.uri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={0}
            recyclingKey={patio.id}
            onError={() => setFailure({ key, count: failures + 1 })}
            accessible={false}
          />
        )}
      </View>
      {mark ? (
        <View style={[s.mark, { backgroundColor: theme.surface }]} accessible={false}>
          <Ionicons name={mark.icon} size={IconSize.tiny} color={mark.muted ? theme.textMute : theme.textSecondary} style={iconCentering(mark.icon, IconSize.tiny)} />
        </View>
      ) : status && <PatioStatusIndicator patio={patio} />}
    </View>
  );
}

const s = StyleSheet.create({
  frame: { ...StyleSheet.absoluteFillObject, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  // Con el mismo centro que el punto de abierto (3 adentro de la esquina); su círculo, del
  // color de la caja, recorta la foto o el logo para que el ícono se lea encima.
  mark: { position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
