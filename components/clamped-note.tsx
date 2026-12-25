import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/** Los párrafos de lo que alguien escribió: cada salto de renglón que dejó es un párrafo. */
export function noteParagraphs(text: string): string[] {
  return (text ?? '').split(/\n+/).map((paragraph) => paragraph.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
}

/** Entre un párrafo y otro, 12: el aire de un renglón nuevo sin parecer otra sección. */
export const PARAGRAPH_GAP = 12;

/** Del final se quitan palabras hasta dejar `room` letras libres para «… más», como en el pie de una reseña. */
function makeRoom(text: string, room: number) {
  let cut = text.trimEnd();
  for (let freed = 0; freed < room;) {
    const last = /\s+\S+$/.exec(cut)?.[0];
    if (!last) break;
    cut = cut.slice(0, -last.length);
    freed += last.length;
  }
  return cut.replace(/[\s.,:;—–-]+$/, '');
}

/**
 * Lo que alguien escribió (la nota de una lista), en párrafos a 12 y, si pasa de `lines` renglones,
 * cortado con «… más», como el pie de una reseña (Parco, 25 dic 2026: la nota de una lista puede
 * ser una frase o toda una nota). Cada párrafo se mide con una copia invisible, así el corte cae
 * donde de verdad acaba el renglón, también con letra grande. Tocarla la abre ahí mismo; con
 * `expand={false}` solo se corta y lo que la contiene decide (el índice del perfil abre la lista).
 */
export function ClampedNote({ text, lines, style, moreColor, after, room = 6, expand = true, containerStyle }: {
  text: string;
  lines: number;
  style: StyleProp<TextStyle>;
  /** El color de «más»; si no, el gris de siempre. */
  moreColor?: string;
  /** Lo que va pegado al final del último renglón que se ve (el circulito de quien la armó). */
  after?: ReactNode;
  /** Cuántas letras se le dejan a «… más» (y a `after`) en el último renglón. */
  room?: number;
  expand?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const paragraphs = useMemo(() => noteParagraphs(text).map((paragraph) => noWidow(paragraph)), [text]);
  const key = `${fontScale}|${paragraphs.join('\n')}`;
  const [measured, setMeasured] = useState<{ key: string; lines: Record<number, string[]> }>({ key, lines: {} });
  const width = useRef(0);
  const [open, setOpen] = useState(false);
  const known = measured.key === key ? measured.lines : {};
  const ready = paragraphs.every((_, index) => known[index]);
  const record = (index: number, found: string[]) => setMeasured((current) => {
    const base = current.key === key ? current.lines : {};
    const before = base[index];
    if (before && before.length === found.length && before.every((line, at) => line === found[at])) return current;
    return { key, lines: { ...base, [index]: found } };
  });

  // Hasta dónde se ve: párrafos completos y, el último, cortado para que quepa «… más».
  let shown: string[] = paragraphs;
  let clamped = false;
  if (!open && ready) {
    let used = 0;
    const out: string[] = [];
    for (let index = 0; index < paragraphs.length; index += 1) {
      const own = known[index];
      const left = lines - used;
      if (own.length > left) {
        out.push(makeRoom(own.slice(0, left).join(''), room));
        clamped = true;
        break;
      }
      out.push(paragraphs[index]);
      used += own.length;
      if (used >= lines && index < paragraphs.length - 1) {
        out[out.length - 1] = makeRoom(own.join(''), room);
        clamped = true;
        break;
      }
    }
    shown = out;
  }
  if (!paragraphs.length) return null;
  const more = moreColor ?? theme.textSecondary;
  const body = shown.map((paragraph, index) => {
    const last = index === shown.length - 1;
    return (
      <Text key={index} style={[s.text, style, index > 0 && s.gap]} allowFontScaling={true}>
        {paragraph}
        {clamped && last && <>{'… '}<Text style={{ color: more }}>más</Text></>}
        {last && after}
      </Text>
    );
  });
  // Mientras se mide (un cuadro), el primer párrafo con el corte del sistema.
  const waiting = !open && !ready && (
    <Text style={[s.text, style]} numberOfLines={lines} allowFontScaling={true}>{paragraphs[0]}{after}</Text>
  );
  const measure = !open && !ready && (
    <View style={s.measure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {paragraphs.map((paragraph, index) => (
        <Text key={index} style={[s.text, style]} allowFontScaling={true} onTextLayout={(event) => record(index, event.nativeEvent.lines.map((line) => line.text))}>{paragraph}</Text>
      ))}
    </View>
  );
  // Si cambia el ancho (girar el teléfono), se vuelve a medir.
  const onLayout = (next: number) => {
    const rounded = Math.round(next);
    if (width.current && rounded !== width.current) setMeasured({ key, lines: {} });
    width.current = rounded;
  };
  const content = <>{measure}{waiting || body}</>;
  if (!expand || !clamped) return <View style={containerStyle} onLayout={(event) => onLayout(event.nativeEvent.layout.width)}>{content}</View>;
  return (
    <Pressable style={containerStyle} onLayout={(event) => onLayout(event.nativeEvent.layout.width)} onPress={() => setOpen(true)} accessibilityRole="button"
      accessibilityLabel={noteParagraphs(text).join('\n')} accessibilityHint="Muestra la nota completa">
      {content}
    </Pressable>
  );
}

const s = StyleSheet.create({
  // La letra la pone quien la usa; sin ella, la del cuerpo (nunca la de 14 del sistema).
  text: { ...Type.body },
  gap: { marginTop: PARAGRAPH_GAP },
  // La copia que mide va encima, del mismo ancho, y no se ve ni se toca.
  measure: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 },
});
