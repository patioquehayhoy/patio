import { useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { CompactButton } from '@/components/compact-button';

/**
 * «Seguir», como Instagram (Parco, 6 dic 2026): la palabra va siempre dentro del botón.
 * «Seguir», o «Seguir también» si esa persona ya te sigue, en naranja, aunque haya varios en
 * la lista (como el azul de Instagram); «Siguiendo» y «Solicitado», en gris. Mide lo mismo en
 * cada fila: lo que pide «Seguir también». Así la columna queda derecha y el botón no cambia
 * de tamaño al tocarlo. En el perfil va a lo ancho.
 *
 * La háptica (`selectionAsync`) suena cuando el cambio ya se hizo, al seguir y al dejar de
 * seguir, en cada pantalla que lo hace: si falla no suena, y abrir la confirmación de
 * «Dejar de seguir» tampoco (revisión general, 25 dic 2026).
 */
export function FollowButton({ status, followsYou = false, name, place = false, post = false, busy, disabled, onPress, style }: {
  status: 'none' | 'pending' | 'accepted';
  /** Esa persona ya te sigue: «Seguir también». */
  followsYou?: boolean;
  /** Para VoiceOver: a quién (o qué lugar) sigue el botón. */
  name: string;
  place?: boolean;
  /** En la cabeza de un post de «Hoy»: de 32 y del ancho de su palabra. */
  post?: boolean;
  busy?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { fontScale } = useWindowDimensions();
  const scale = Math.min(fontScale, MAX_SCALE);
  const who = place ? name : `a ${name}`;
  const label = status === 'accepted' ? 'Siguiendo' : status === 'pending' ? 'Solicitado' : followsYou ? 'Seguir también' : 'Seguir';
  return (
    <CompactButton
      style={[!post && { minWidth: Math.ceil(WIDEST * scale) + SIDES }, style]}
      post={post}
      tone={status === 'none' ? 'accent' : 'neutral'}
      label={label}
      busy={busy}
      disabled={disabled}
      selected={status !== 'none'}
      maxFontSizeMultiplier={MAX_SCALE}
      onPress={onPress}
      accessibilityLabel={status === 'accepted' ? `Dejar de seguir ${who}` : status === 'pending' ? `Retirar solicitud para seguir ${who}` : `${label} ${who}`}
    />
  );
}

// «Seguir también» en 15 seminegrita mide 103 (medido con la fuente); 16 de aire a cada lado.
const WIDEST = 104;
const SIDES = 32;
// Con letra muy grande, el botón deja de crecer en 1.3, como las secciones (`Segmented`).
const MAX_SCALE = 1.3;
