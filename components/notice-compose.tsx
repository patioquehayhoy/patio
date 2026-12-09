import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Image, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Group, GroupLabel } from '@/components/group';
import { NoticeCard } from '@/components/notice-card';
import type { PatioNotice } from '@/lib/business-pro';
import { lettersOverLabel, noticeLetters, noticeOverflowStart } from '@/lib/operation-notice';
import { Layout, Radius, Type, useTheme, type Theme } from '@/lib/theme';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';

// Escribir y mandar un aviso, igual en «Avisar» (Recién salido) y en «Aviso especial»
// (Parco, 6 dic 2026): las dos pantallas hacen lo mismo y comparten la caja donde se
// escribe y la barra fija con la vista previa y el botón.

/**
 * Lo que se escribe del aviso: su etiqueta, la caja con el texto y, abajo a la derecha,
 * cuántas letras van de las que caben, contadas como se guardan. Acepta todo lo que se
 * escribe o se pega (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md): si pasa, el
 * contador y lo que sobra van en el color de error, VoiceOver dice «3 letras de más» y el
 * botón de la pantalla dice cuánto quitar. Nada se corta solo. La caja del aviso (40) deja
 * ver dos renglones, para que lo que sobra se vea; la de los detalles (140), cuatro. «Listo»
 * en el teclado la cierra.
 */
export function NoticeField({ label = 'Tu aviso', max, value, onChangeText, onLayout, ...input }: Omit<TextInputProps, 'value' | 'onChangeText' | 'onLayout' | 'maxLength' | 'style' | 'children'> & {
  label?: string;
  max: number;
  value: string;
  onChangeText: (text: string) => void;
  onLayout?: ViewProps['onLayout'];
}) {
  const { theme } = useTheme();
  const count = noticeLetters(value);
  const over = Math.max(0, count - max);
  const extra = over ? noticeOverflowStart(value, max) : null;
  // Al pasarse, VoiceOver lo oye una vez; el campo y el contador lo repiten al llegar a ellos.
  const wasOver = useRef(false);
  useEffect(() => {
    if (over > 0 && !wasOver.current) AccessibilityInfo.announceForAccessibility(lettersOverLabel(over));
    wasOver.current = over > 0;
  }, [over]);
  return (
    <View onLayout={onLayout}>
      <GroupLabel>{label}</GroupLabel>
      <Group padded>
        {/* El texto va adentro del campo y no en `value`: así lo que sobra se pinta aparte.
            iOS no repinta el color mientras hay un emoji o se dicta (compara solo el texto):
            el contador y el botón lo dicen igual. */}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={over ? lettersOverLabel(over) : undefined}
          onChangeText={onChangeText}
          multiline
          returnKeyType="done"
          submitBehavior="blurAndSubmit"
          placeholderTextColor={theme.textMute}
          selectionColor={theme.accent}
          {...input}
          style={[s.input, { color: theme.text, minHeight: max > 80 ? 90 : 50 }]}>
          <Text style={s.typed}>
            {extra === null ? value : value.slice(0, extra)}
            {extra !== null && <Text style={{ color: theme.danger }}>{value.slice(extra)}</Text>}
          </Text>
        </TextInput>
        <Text
          style={[s.counter, over > 0 && s.counterOver, { color: over ? theme.danger : theme.textMute }]}
          accessibilityLabel={`${count} de ${max} letras${over ? `, ${lettersOverLabel(over)}` : ''}`}>
          {count}/{max}
        </Text>
      </Group>
    </View>
  );
}

/**
 * Lo que se manda, fijo abajo junto al botón: cómo les llega y cómo se ve en tu ficha, para
 * ver cada cambio mientras se edita (Parco, 6 dic 2026). Con el teclado arriba quedan
 * «Así les llega» y el botón; con letra muy grande, las vistas previas corren dentro de la
 * barra y el botón sigue a la vista. `children`: el error, lo que queda y los botones.
 * «Así les llega» dibuja lo que ve la mayoría (7 dic 2026): el nombre en un renglón con
 * «ahora» y el aviso en otro, con «…» si no cabe, como el sistema; nunca el texto completo.
 * Los detalles de la promoción no van ahí: solo en la ficha.
 */
export function NoticeBar({ placeName, notice, muted = false, children }: {
  placeName: string;
  notice: Pick<PatioNotice, 'body' | 'kind' | 'image' | 'details'>;
  /** El texto de ejemplo, mientras no se escribe el aviso. */
  muted?: boolean;
  children: ReactNode;
}) {
  const { theme } = useTheme();
  const styles = makeBarStyles(theme);
  const insets = useSafeAreaInsets();
  const { keyboardVisible } = useSheetKeyboard();
  return (
    <View style={[styles.bar, { paddingBottom: keyboardVisible ? Layout.screen : insets.bottom + Layout.screen }]}>
      <ScrollView style={styles.previews} bounces={false} keyboardShouldPersistTaps="handled">
        <GroupLabel first>Así les llega</GroupLabel>
        <Group padded style={styles.push} accessible accessibilityLabel={`Así les llega: ${placeName}. ${notice.body}`}>
          <Image source={require('../assets/images/p-icon.png')} style={styles.icon} />
          <View style={styles.pushBody}>
            <View style={styles.pushHead}>
              <Text style={styles.pushTitle} numberOfLines={1}>{placeName}</Text>
              <Text style={styles.pushTime}>ahora</Text>
            </View>
            <Text style={[styles.pushText, muted && { color: theme.textMute }]} numberOfLines={1}>{notice.body}</Text>
          </View>
        </Group>
        {!keyboardVisible && (
          <>
            <GroupLabel>Así se ve en tu ficha</GroupLabel>
            <NoticeCard notice={notice} placeName={placeName} mode="preview" muted={muted} />
          </>
        )}
      </ScrollView>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  input: { fontSize: 15, lineHeight: 20, fontWeight: '400', paddingTop: 0, paddingBottom: 0, textAlignVertical: 'top' },
  // Lo escrito, con la misma letra del campo (lo que sobra solo cambia de color).
  typed: { ...Type.body },
  counter: { alignSelf: 'flex-end', fontSize: 11, lineHeight: 14, fontVariant: ['tabular-nums'] },
  counterOver: { fontWeight: '700' },
});

function makeBarStyles(t: Theme) {
  return StyleSheet.create({
    // Barra fija: su orilla lleva un filo, como toda barra fija.
    bar: {
      maxHeight: '75%', paddingTop: Layout.screen, paddingHorizontal: Layout.screen,
      backgroundColor: t.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border,
    },
    previews: { flexGrow: 0, flexShrink: 1 },
    push: { flexDirection: 'row', alignItems: 'flex-start', gap: Layout.gap },
    icon: { width: Layout.tile, height: Layout.tile, borderRadius: Radius.option, borderCurve: 'continuous' },
    pushBody: { flex: 1, minWidth: 0 },
    pushHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
    pushTitle: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    pushTime: { fontSize: 13, lineHeight: 18, color: t.textMute },
    pushText: { marginTop: 1, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    actions: { marginTop: Layout.section },
  });
}
