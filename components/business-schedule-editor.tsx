import { DayDots } from '@/components/choice';
import { Edge } from '@/components/edge';
import { Group } from '@/components/group';
import { TextButton } from '@/components/text-button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { hourLabel, resumenHorarioFilas, type HorarioSemanal } from '@/lib/horario';
import { Radius, Type } from '@/lib/theme';

export type ScheduleEditorColors = {
  accent: string;
  border: string;
  bg: string;
  fill: string;
  surface: string;
  text: string;
  textSecondary: string;
  textMute: string;
};

type TimeField = 'abre' | 'cierra';

const DAYS = [
  { id: 1, short: 'LU', label: 'Lunes' },
  { id: 2, short: 'MA', label: 'Martes' },
  { id: 3, short: 'MI', label: 'Miércoles' },
  { id: 4, short: 'JU', label: 'Jueves' },
  { id: 5, short: 'VI', label: 'Viernes' },
  { id: 6, short: 'SÁ', label: 'Sábado' },
  { id: 0, short: 'DO', label: 'Domingo' },
];


function dateFromTime(value: string | null, fallback: string): Date {
  const [hours, minutes] = (value ?? fallback).split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function timeFromDate(value: Date): string {
  return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

/** «8:00», «16:30»: el reloj de toda la app (24 horas, 18 dic 2026). */
function displayTime(value: string | null, fallback: string): string {
  const at = dateFromTime(value, fallback);
  return hourLabel(at.getHours() * 60 + at.getMinutes());
}

type Props = {
  colors: ScheduleEditorColors;
  value: HorarioSemanal;
  onChange: (value: HorarioSemanal) => void;
  isDark?: boolean;
  /** Arriba, el resumen («Lun–Sáb · 8:00 – 16:00») que abre y cierra el editor ahí mismo (Editar mi negocio). */
  collapsible?: boolean;
};

/** Un día abierto, o todos los abiertos a la vez (`ALL`) cuando comparten hora. */
const ALL = -1;

/**
 * Editor canónico de Patio para días y horarios.
 *
 * El selector compacto permanece junto al día. La ruleta se queda abierta mientras
 * giras la hora y los minutos, y se cierra al tocar afuera (o con atrás en Android),
 * como el selector compacto de Apple (HIG, Pickers: «Within the modal view, people can
 * make multiple edits to dates and times before tapping outside the view to confirm
 * their choices»). Parco, 25 dic 2026:
 * antes se cerraba sola a los 1.1 s y, si te detenías entre la hora y los minutos, se
 * cerraba en medio.
 */
export function BusinessScheduleEditor({ colors, value, onChange, isDark = false, collapsible = false }: Props) {
  const [activePicker, setActivePicker] = useState<{ dia: number; field: TimeField } | null>(null);
  const [open, setOpen] = useState(!collapsible);
  // Una sola hora para todos los días que abres, hasta que pides «Otra hora algún día» (Parco, 28 dic 2026,
  // docs/design/editar-negocio-b-2026-12-28.png): antes cada día traía su Abre y su Cierra.
  const [perDay, setPerDay] = useState(false);

  const selectedDays = useMemo(
    () => DAYS.filter(({ id }) => !value.find((entry) => entry.dia === id)?.cerrado),
    [value],
  );

  const toggleDay = (dia: number) => {
    Haptics.selectionAsync().catch(() => {});
    onChange(value.map((day) => {
      if (day.dia !== dia) return day;
      const open = day.cerrado;
      return {
        ...day,
        cerrado: !open,
        abre: open ? day.abre ?? '08:00' : day.abre,
        cierra: open ? day.cierra ?? '16:00' : day.cierra,
      };
    }));
  };

  const updateTime = (dia: number, field: TimeField, next: Date) => {
    onChange(value.map((day) => (dia === ALL ? !day.cerrado : day.dia === dia)
      ? { ...day, [field]: timeFromDate(next) }
      : day));
  };

  const openDays = selectedDays.map((item) => value.find((entry) => entry.dia === item.id)!);
  const sameHours = openDays.every((day) => day.abre === openDays[0]?.abre && day.cierra === openDays[0]?.cierra);
  const oneHour = !perDay && sameHours;
  const shared = openDays[0];
  const summary = resumenHorarioFilas(value).filter((row) => row.horas !== 'Cerrado');
  const summaryDays = summary.length ? summary.map((row) => row.dias).join(', ') : 'Cerrado';
  const summaryHours = summary.length && summary.every((row) => row.horas === summary[0].horas) ? summary[0].horas : '';

  const timeButton = (dia: number, field: TimeField, label: string, time: string | null) => (
    <TouchableOpacity
      key={field}
      accessibilityLabel={`${field === 'abre' ? 'Abre' : 'Cierra'}${label ? ` el ${label.toLowerCase()}` : ''}, ${displayTime(time, field === 'abre' ? '08:00' : '16:00')}`}
      accessibilityRole="button"
      activeOpacity={0.7}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        setActivePicker({ dia, field });
      }}
      style={[s.pair, { backgroundColor: colors.fill }]}>
      <Text style={[s.pairLabel, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.6}>{field === 'abre' ? 'Abre' : 'Cierra'}</Text>
      <Text style={[s.pairTime, { color: colors.text }]} maxFontSizeMultiplier={1.6}>{displayTime(time, field === 'abre' ? '08:00' : '16:00')}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <Group padded>
        {collapsible && (
          <TouchableOpacity activeOpacity={0.7} onPress={() => { Haptics.selectionAsync().catch(() => {}); setOpen((value) => !value); }}
            style={[s.summary, open && s.summaryOpen]}
            accessibilityRole="button" accessibilityState={{ expanded: open }}
            accessibilityLabel={`Horario, ${summaryDays}${summaryHours ? `, ${summaryHours}` : ''}`}>
            <Text style={[s.summaryDays, { color: colors.text }]}>{summaryDays}</Text>
            <View style={s.summaryRight}>
              {!!summaryHours && <Text style={[s.summaryHours, { color: colors.textSecondary }]}>{summaryHours}</Text>}
              <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMute} />
            </View>
          </TouchableOpacity>
        )}
        {open && (
          <>
            <DayDots days={selectedDays.map((item) => item.id)} onToggle={toggleDay} words={{ on: 'abierto', off: 'cerrado' }} />
            {selectedDays.length > 0 && oneHour && shared && (
              <>
                <View style={s.pairs}>
                  {timeButton(ALL, 'abre', '', shared.abre)}
                  {timeButton(ALL, 'cierra', '', shared.cierra)}
                </View>
                {selectedDays.length > 1 && (
                  <View style={s.more}><TextButton label="Otra hora algún día" size={15} onPress={() => setPerDay(true)} /></View>
                )}
              </>
            )}
            {selectedDays.length > 0 && !oneHour && selectedDays.map((item) => {
              const day = value.find((entry) => entry.dia === item.id)!;
              return (
                <View key={item.id} style={s.dayRow}>
                  <Text style={[s.dayName, { color: colors.text }]} numberOfLines={1} maxFontSizeMultiplier={2}>{item.label}</Text>
                  <View style={s.pairs}>
                    {timeButton(item.id, 'abre', item.label, day.abre)}
                    {timeButton(item.id, 'cierra', item.label, day.cierra)}
                  </View>
                </View>
              );
            })}
          </>
        )}
      </Group>

      <Modal
        visible={activePicker !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        presentationStyle="overFullScreen"
        onRequestClose={() => setActivePicker(null)}>
        <View style={s.pickerOverlay} accessibilityViewIsModal onAccessibilityEscape={() => setActivePicker(null)}>
          <Pressable
            accessibilityLabel="Cerrar selector de hora"
            accessibilityRole="button"
            style={StyleSheet.absoluteFill}
            onPress={() => setActivePicker(null)}
          />
          {activePicker && (() => {
            const all = activePicker.dia === ALL;
            const item = all ? { id: ALL, label: 'Todos los días' } : DAYS.find(({ id }) => id === activePicker.dia)!;
            const day = all ? shared ?? value[0] : value.find((entry) => entry.dia === activePicker.dia)!;
            const field = activePicker.field;
            return (
              <View style={s.pickerSurface}>
                <BlurView intensity={92} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
                <Text style={[s.pickerTitle, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.2}>
                  {`${item.label} · ${field === 'abre' ? 'apertura' : 'cierre'}`}
                </Text>
                <DateTimePicker
                  key={`${activePicker.dia}-${field}`}
                  accessibilityLabel={`Ruleta de ${field === 'abre' ? 'apertura' : 'cierre'} de ${item.label}`}
                  value={dateFromTime(day[field], field === 'abre' ? '08:00' : '16:00')}
                  mode="time"
                  display="spinner"
                  minuteInterval={15}
                  locale="es-MX"
                  themeVariant={isDark ? 'dark' : 'light'}
                  accentColor={colors.accent}
                  style={s.pickerWheel}
                  onChange={(_, next) => next && updateTime(item.id, field, next)}
                />
                <Edge radius={Radius.sheet} />
              </View>
            );
          })()}
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44, marginVertical: -12, paddingVertical: 12 },
  summaryOpen: { marginBottom: 4 },
  summaryDays: { ...Type.row, fontWeight: '400', flexShrink: 1 },
  summaryRight: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
  summaryHours: { ...Type.body, fontVariant: ['tabular-nums'] },
  pairs: { flexDirection: 'row', gap: 8, marginTop: 12 },
  pair: { flex: 1, minHeight: 44, paddingHorizontal: 12, borderRadius: Radius.option, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pairLabel: { ...Type.row, fontWeight: '400' },
  pairTime: { ...Type.row, fontWeight: '500', fontVariant: ['tabular-nums'] },
  more: { flexDirection: 'row', marginTop: 12 },
  dayRow: { marginTop: 16 },
  dayName: { ...Type.label },
  pickerOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pickerSurface: { width: 320, minHeight: 236, borderRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 28, shadowOffset: { width: 0, height: 14 }, elevation: 18 },
  pickerTitle: { position: 'absolute', top: 18, left: 24, right: 24, zIndex: 1, ...Type.label, textAlign: 'center' },
  pickerWheel: { width: 288, height: 190, marginTop: 24, alignSelf: 'center' },
});
