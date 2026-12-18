import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { NoticeCard } from '@/components/notice-card';
import type { PatioNotice } from '@/lib/business-pro';
import { lettersOverLabel, noticeLetters, noticeOverflowStart } from '@/lib/operation-notice';
import { Layout, Radius, Type, useTheme, type Theme } from '@/lib/theme';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';

// Escribir y mandar un aviso, igual en «Aviso» y en «Promoción» (still aprobado por Parco,
// 8 dic 2026): arriba, fijo, cómo queda (la tira como llega la notificación, donde también se
// escribe, y en «Aviso» cómo se ve en la ficha); en medio, lo que se elige; abajo, fijo sobre
// el teclado, el botón. Elegir o escribir nunca mueve lo que tocas: lo de arriba mide igual
// vacío que lleno. Ya enviado se quita lo que se elegía y queda la confirmación (12 dic 2026).

const EMPTY_NOTICE = 'Tu aviso';
// Con el teclado arriba, lo mínimo para que quepan la tira, la ficha y el botón.
const PINNED_MIN = 500;

type Written = Omit<TextInputProps, 'value' | 'onChangeText' | 'onLayout' | 'maxLength' | 'style' | 'children'> & {
  max: number;
  value: string;
  onChangeText: (text: string) => void;
};

/**
 * Lo escrito. Acepta todo lo que se escribe o se pega (Parco, 7 dic 2026;
 * docs/AVISOS_LARGO_2026-12-06.md): si pasa, lo que sobra se marca en rojo sobre rojo
 * suave y VoiceOver dice «3 letras de más». Nada se corta solo.
 */
function NoticeInput({ label, max, value, onChangeText, style, inputRef, ...input }: Written & { label: string; style: object; inputRef?: Ref<TextInput> }) {
  const { theme } = useTheme();
  const over = Math.max(0, noticeLetters(value) - max);
  const extra = over ? noticeOverflowStart(value, max) : null;
  // Al pasarse, VoiceOver lo oye una vez; el campo y el contador lo repiten al llegar a ellos.
  const wasOver = useRef(false);
  useEffect(() => {
    if (over > 0 && !wasOver.current) AccessibilityInfo.announceForAccessibility(lettersOverLabel(over));
    wasOver.current = over > 0;
  }, [over]);
  return (
    // El texto va adentro del campo y no en `value`: así lo que sobra se pinta aparte.
    // iOS no repinta el color mientras hay un emoji o se dicta (compara solo el texto):
    // el contador y el botón lo dicen igual.
    <TextInput
      ref={inputRef}
      accessibilityLabel={label}
      accessibilityHint={over ? lettersOverLabel(over) : undefined}
      onChangeText={onChangeText}
      keyboardAppearance={theme.isDark ? 'dark' : 'light'}
      returnKeyType="done"
      submitBehavior="blurAndSubmit"
      placeholderTextColor={theme.textMute}
      selectionColor={theme.accent}
      {...input}
      style={[s.input, { color: theme.text }, style]}>
      <Text style={s.typed}>
        {extra === null ? value : value.slice(0, extra)}
        {extra !== null && <Text style={{ color: theme.danger, backgroundColor: theme.dangerSoft }}>{value.slice(extra)}</Text>}
      </Text>
    </TextInput>
  );
}

/** Cuántas letras van de las que caben, contadas como se guardan; en rojo y negritas si sobran. */
function NoticeCounter({ value, max, style }: { value: string; max: number; style?: object }) {
  const { theme } = useTheme();
  const count = noticeLetters(value);
  const over = Math.max(0, count - max);
  return (
    <Text
      style={[s.counter, style, over > 0 && s.counterOver, { color: over ? theme.danger : theme.textMute }]}
      accessibilityLabel={`${count} de ${max} letras${over ? `, ${lettersOverLabel(over)}` : ''}`}>
      {count}/{max}
    </Text>
  );
}

/**
 * La tira, fija arriba: el aviso como llega. El nombre en un renglón con «ahora» y el aviso
 * en otro. `write`: se escribe ahí mismo y las letras que van toman el lugar de «ahora»; sin
 * él, el texto que arma Patio («Hoy abrimos a las 20:00»), en un renglón y con «…» si no cabe,
 * como el sistema. Sin texto, «Tu aviso» en gris. `children`: lo que va fijo con ella.
 */
export function NoticeStrip({ placeName, text, write, children }: { placeName: string; text: string; write?: Written; children?: ReactNode }) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  return (
    <View style={styles.strip}>
      <Group padded style={styles.push} {...(write ? null : { accessible: true, accessibilityLabel: `Así les llega: ${placeName}. ${text || EMPTY_NOTICE}` })}>
        <Image source={require('../assets/images/p-icon.png')} style={styles.icon} accessible={false} />
        <View style={styles.pushBody}>
          <View style={styles.pushHead}>
            <Text style={styles.pushTitle} numberOfLines={1}>{placeName}</Text>
            {write
              ? <NoticeCounter value={write.value} max={write.max} style={styles.pushCount} />
              : <Text style={styles.pushTime}>ahora</Text>}
          </View>
          {write
            ? <NoticeInput label="Tu aviso" {...write} style={styles.line} />
            : text
              ? <Text style={styles.pushText} numberOfLines={1}>{text}</Text>
              : <Text style={[styles.pushText, { color: theme.textMute }]} numberOfLines={1}>{EMPTY_NOTICE}</Text>}
        </View>
      </Group>
      {children}
    </View>
  );
}

/** Un texto más largo, en su caja: los detalles de la promoción (140, cuatro renglones). */
export function NoticeField({ label, max, value, onLayout, first = false, ...input }: Written & { label: string; first?: boolean; onLayout?: ViewProps['onLayout'] }) {
  return (
    <View onLayout={onLayout}>
      <GroupLabel first={first}>{label}</GroupLabel>
      <Group padded>
        <NoticeInput label={label} max={max} value={value} multiline {...input} style={s.area} />
        <NoticeCounter value={value} max={max} />
      </Group>
    </View>
  );
}

/**
 * Cómo se ve en tu ficha (Parco, 6 dic 2026). `pinned`: fija arriba, junto a la tira (Parco,
 * 12 dic 2026); está siempre, en gris si aún no hay aviso, y solo se quita si el teclado no
 * deja lugar (teléfonos chicos). Sin ella («Promoción», que lleva imagen y detalles), va al
 * final y se quita con el teclado arriba.
 */
export function NoticePreview({ placeName, notice, pinned = false }: { placeName: string; notice: Pick<PatioNotice, 'body' | 'kind' | 'image' | 'details'>; pinned?: boolean }) {
  const { keyboardVisible, viewportHeight } = useSheetKeyboard();
  if (keyboardVisible && (!pinned || viewportHeight < PINNED_MIN)) return null;
  if (!notice.body && !pinned) return null;
  return (
    <>
      <GroupLabel>Así se ve en tu ficha</GroupLabel>
      <NoticeCard notice={notice.body ? notice : { ...notice, body: EMPTY_NOTICE }} placeName={placeName} mode="preview" empty={!notice.body} />
    </>
  );
}

/** Ya salió: la confirmación, donde estaba lo que se elegía. VoiceOver la dice al aparecer. */
export function NoticeSent({ title, sub }: { title: string; sub?: string }) {
  const { theme } = useTheme();
  const said = sub ? `${title}. ${sub}` : title;
  useEffect(() => { AccessibilityInfo.announceForAccessibility(said); }, [said]);
  return (
    <Group>
      <Row lead={<IconTile icon="checkmark" color={theme.accent} />} title={title} sub={sub} strong accessibilityLabel={said} />
    </Group>
  );
}

/** El botón, fijo abajo; con el teclado, justo encima. `children`: el error y los botones. */
export function NoticeActions({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { keyboardVisible } = useSheetKeyboard();
  return (
    <View style={[s.actions, { backgroundColor: theme.bg, paddingBottom: keyboardVisible ? Layout.screen : insets.bottom + Layout.screen }]}>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  input: { fontSize: 15, lineHeight: 20, fontWeight: '400', paddingTop: 0, paddingBottom: 0, paddingHorizontal: 0 },
  area: { minHeight: 90, textAlignVertical: 'top' },
  // Lo escrito, con la misma letra del campo (lo que sobra solo cambia de color).
  typed: { ...Type.body },
  counter: { alignSelf: 'flex-end', marginTop: 4, fontSize: 11, lineHeight: 14, fontVariant: ['tabular-nums'] },
  counterOver: { fontWeight: '700' },
  actions: { paddingTop: 8, paddingHorizontal: Layout.screen },
});

function makeStyles(t: Theme) {
  return StyleSheet.create({
    // Barra fija: lo de abajo corre por debajo, así que su orilla lleva un filo.
    strip: {
      paddingTop: 8, paddingBottom: Layout.screen, paddingHorizontal: Layout.screen,
      backgroundColor: t.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border,
    },
    push: { flexDirection: 'row', alignItems: 'flex-start', gap: Layout.gap },
    icon: { width: Layout.tile, height: Layout.tile, borderRadius: Radius.option, borderCurve: 'continuous' },
    pushBody: { flex: 1, minWidth: 0 },
    pushHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
    pushTitle: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    pushTime: { fontSize: 13, lineHeight: 18, color: t.textMute },
    // En el renglón de «ahora», con su misma letra: la tira mide igual escribas o no.
    pushCount: { alignSelf: 'auto', marginTop: 0, fontSize: 13, lineHeight: 18 },
    pushText: { marginTop: 1, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    line: { marginTop: 1, minHeight: 20 },
  });
}
