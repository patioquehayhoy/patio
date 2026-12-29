import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import { AvatarCircle } from '@/components/avatar-circle';
import { ClampedNote } from '@/components/clamped-note';
import { FriendsLine } from '@/components/friend-faces';
import { Lit, usePressed } from '@/components/group';
import { LOGO_BACKGROUND, PlaceTileFill, usePlaceTile } from '@/components/patio-identity-icon';
import { friendsAcross, friendsListLine, useFriendsByPlace } from '@/lib/friends-by-place';
import { opaque } from '@/lib/colors';
import type { Patio } from '@/lib/patios';
import { Radius, Type, useTheme } from '@/lib/theme';
import { headline, noWidow } from '@/lib/typography';

export type EditorialList = { id: string; title: string; description: string; placeIds: string[] };

const THUMBS = 3;
const THUMB = 24;
// El circulito del autor mide lo que las caras de quienes sigues (16).
const AUTHOR = 16;
// Lo que baja el circulito para centrarse en las mayúsculas del renglón: con 3 quedaba 1 pt arriba
// (QA de Parco, 25 dic 2026).
const AUTHOR_DROP = 4;

/** «Fondita Dev, Cocina Grande Dev 6 y Burgers Charly» o «…y 10 más». */
export function placesLine(names: readonly string[], total: number): string {
  if (!names.length) return '';
  if (total === 1) return names[0];
  if (total === 2 && names.length === 2) return `${names[0]} y ${names[1]}`;
  if (total === 3 && names.length === 3) return `${names[0]}, ${names[1]} y ${names[2]}`;
  return `${names.slice(0, 2).join(', ')} y ${total - 2} más`;
}

/**
 * Una lista en el perfil, como índice de revista (Parco, 16 dic 2026, opción C de
 * `docs/design/lista-tira-2026-12-16.png`): cuántos lugares, el título con la letra de marca,
 * lo que escribió y quiénes vienen. Sin caja, sin recuadro y sin flecha. Las fotitos
 * cuadradas son sus lugares (salen solas: logo, foto o dibujo); las caras redondas, gente que
 * sigues y que sigue esos lugares. Cuadrado lugar, redondo persona.
 */
export function ListEditorial({ list, places, author, compact = false, onPress }: {
  list: EditorialList;
  places: ReadonlyMap<string, Patio>;
  /**
   * Quién la armó, fuera de su perfil («Hoy», 17 dic 2026): su circulito va pegado a la última
   * palabra de lo que escribió (o del título si no escribió nada), nunca en un renglón aparte.
   */
  /** El autor: se ve su usuario, como en Instagram; su nombre, si no tiene, y VoiceOver dice su nombre. */
  author?: { name: string; handle?: string; avatarUrl?: string };
  /**
   * Corta («Hoy», 17 dic 2026; Parco: «demasiada info»): el título, lo que escribió con su
   * circulito y las fotitos con cuántos lugares. Sin el renglón de cuántos arriba, sin los
   * nombres de los lugares y sin quiénes los siguen: todo eso se ve al abrirla.
   */
  compact?: boolean;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const [pressed, press] = usePressed();
  const all = useFriendsByPlace();
  const known = list.placeIds.map((id) => places.get(id)).filter((patio): patio is Patio => !!patio);
  const total = list.placeIds.length;
  const count = `${total.toLocaleString('es-MX')} ${total === 1 ? 'lugar' : 'lugares'}`;
  const line = placesLine(known.slice(0, 3).map((patio) => patio.name), Math.max(total, known.length));
  const friends = friendsAcross(all, list.placeIds);
  const friendsText = friendsListLine(friends, total);
  return (
    <View style={s.wrap}>
      <TouchableOpacity activeOpacity={1} {...press} onPress={onPress} accessibilityRole="button"
        accessibilityLabel={[list.title, author ? `de ${author.name}` : '', count, list.description, line].filter(Boolean).join('. ')}>
        {/* Se ilumina como el platillo al que llegas: a 8 del texto a los lados y a 6 arriba y abajo. */}
        <Lit on={pressed} style={s.lit} />
        {!!total && !compact && <Text style={[s.count, { color: theme.textMute }]} allowFontScaling>{count}</Text>}
        <Text style={[s.title, compact && s.titleFirst, { color: theme.text }]} allowFontScaling>{headline(list.title)}</Text>
        {/* Lo que escribió, en dos renglones como mucho («… más» la abre al abrir la lista): una
            nota entera no se come el índice (25 dic 2026). Su circulito, pegado al final. */}
        {list.description?.trim()
          ? <ClampedNote text={list.description} lines={2} expand={false} style={[s.desc, { color: theme.textSecondary }]}
              after={author ? <AuthorDot author={author} /> : undefined} room={author ? 9 + (author.handle || author.name).length : 6} />
          : !!author && <Text style={[s.desc, { color: theme.textSecondary }]} allowFontScaling><AuthorDot author={author} first /></Text>}
        {!!known.length && (
          <View style={s.places}>
            <View style={s.thumbs}>
              {known.slice(0, THUMBS).map((patio, index) => <PlaceThumb key={patio.id} patio={patio} first={!index} />)}
            </View>
            <Text style={[s.line, { color: theme.textSecondary }]} allowFontScaling>{noWidow(compact ? count : line)}</Text>
          </View>
        )}
      </TouchableOpacity>
      {!compact && <FriendsLine friends={friends} text={friendsText} placeIds={list.placeIds} about={list.title} style={s.friends} />}
    </View>
  );
}

/** Quien la armó, al final del texto: su circulito y su nombre en negritas, como el autor en
 *  Instagram (Parco, 17 dic). Espacios duros los pegan: circulito y nombre nunca se separan. */
function AuthorDot({ author, first = false }: { author: { name: string; handle?: string; avatarUrl?: string }; first?: boolean }) {
  const { theme } = useTheme();
  // Crece con la letra, como un símbolo dentro del texto: a cualquier tamaño, su centro queda en
  // el de las mayúsculas del renglón (como los símbolos de Apple dentro del texto).
  const { fontScale } = useWindowDimensions();
  return (
    <>
      {first ? null : ' '}
      <View style={{ transform: [{ translateY: AUTHOR_DROP * fontScale }] }}>
        <AvatarCircle name={author.name} avatarUrl={author.avatarUrl} size={Math.round(AUTHOR * fontScale)} backgroundColor={theme.fill} textColor={theme.textSecondary} />
      </View>
      <Text style={[s.author, { color: theme.text }]}>{`\u00a0${(author.handle || author.name).trim().replace(/\s+/g, '\u00a0')}`}</Text>
    </>
  );
}

/** La fotito de un lugar: lo mismo que su recuadro de 44 (logo, foto o dibujo, con la misma pieza), a 24. */
function PlaceThumb({ patio, first }: { patio: Patio; first: boolean }) {
  const { theme } = useTheme();
  const place = usePlaceTile(patio);
  return (
    // El gris de siempre, pero opaco: encimadas, una no se ve a través de la otra.
    <View style={[s.thumb, { backgroundColor: place.tile.kind === 'logo' ? LOGO_BACKGROUND : opaque(theme.fill, theme.bg), borderColor: theme.bg }, !first && s.thumbNext]}>
      <PlaceTileFill patio={patio} place={place} glyph={14} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingVertical: 16 },
  lit: { top: -6, bottom: -6, left: -8, right: -8 },
  count: { ...Type.note },
  title: { ...Type.storySection, marginTop: 4 },
  titleFirst: { marginTop: 0 },
  desc: { ...Type.body, marginTop: 4 },
  places: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  thumbs: { flexDirection: 'row', flexShrink: 0 },
  // Un filo del color del lienzo separa las fotitos, como las caras.
  thumb: { width: THUMB + 2, height: THUMB + 2, borderRadius: Radius.tag, borderCurve: 'continuous', borderWidth: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  thumbNext: { marginLeft: -6 },
  line: { ...Type.note, flexShrink: 1 },
  friends: { marginTop: 8 },
  author: { ...Type.body, fontWeight: '700' },
});
