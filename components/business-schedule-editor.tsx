import { Chip, DayDots } from '@/components/choice';
import { Edge } from '@/components/edge';
import { Group, GroupLabel } from '@/components/group';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { hourLabel, type HorarioSemanal } from '@/lib/horario';
import { Layout, Radius, Type } from '@/lib/theme';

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

const PRESETS = [
  { label: 'Lun–Vie', days: [1, 2, 3, 4, 5] },
  { label: 'Fin de semana', days: [6, 0] },
  { label: 'Todos', days: [0, 1, 2, 3, 4, 5, 6] },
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
};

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
export function BusinessScheduleEditor({ colors, value, onChange, isDark = false }: Props) {
  const [activePicker, setActivePicker] = useState<{ dia: number; field: TimeField } | null>(null);

  const selectedDays = useMemo(
    () => DAYS.filter(({ id }) => !value.find((entry) => entry.dia === id)?.cerrado),
    [value],
  );

  const isPresetActive = (days: number[]) => {
    const selected = selectedDays.map(({ id }) => id);
    return selected.length === days.length && days.every((day) => selected.includes(day));
  };

  const applyPreset = (days: number[]) => {
    Haptics.selectionAsync().catch(() => {});
    onChange(value.map((day) => {
      const open = days.includes(day.dia);
      return {
        ...day,
        cerrado: !open,
        abre: open ? day.abre ?? '08:00' : day.abre,
        cierra: open ? day.cierra ?? '16:00' : day.cierra,
      };
    }));
  };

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
    onChange(value.map((day) => day.dia === dia
      ? { ...day, [field]: timeFromDate(next) }
      : day));
  };

  return (
    <>
      <View style={s.presets}>
        {PRESETS.map((preset) => <Chip key={preset.label} label={preset.label} selected={isPresetActive(preset.days)} onPress={() => applyPreset(preset.days)} />)}
      </View>

      <GroupLabel right={selectedDays.length === 1 ? '1 abierto' : `${selectedDays.length} abiertos`}>Días que abres</GroupLabel>
      <DayDots days={selectedDays.map((item) => item.id)} onToggle={toggleDay} words={{ on: 'abierto', off: 'cerrado' }} />

      {selectedDays.length > 0 && (
        <Group style={s.scheduleCard}>
          {selectedDays.map((item) => {
            const day = value.find((entry) => entry.dia === item.id)!;
            const renderPicker = (field: TimeField) => {
              return (
                <View key={field} style={s.timeColumn}>
                  <TouchableOpacity
                    accessibilityLabel={`${field === 'abre' ? 'Abre' : 'Cierra'} el ${item.label.toLowerCase()}, ${displayTime(day[field], field === 'abre' ? '08:00' : '16:00')}`}
                    accessibilityRole="button"
                    activeOpacity={0.7}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setActivePicker({ dia: item.id, field });
                    }}
                    style={[s.compactTime, { backgroundColor: colors.fill }]}>
                    <Text style={[s.compactTimeText, { color: colors.text }]} maxFontSizeMultiplier={1.6}>
                      {displayTime(day[field], field === 'abre' ? '08:00' : '16:00')}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            };
            return (
              <View
                key={item.id}
                style={s.scheduleRow}>
                <Text style={[s.scheduleDay, { color: colors.text }]} numberOfLines={1} maxFontSizeMultiplier={2}>
                  {item.label}
                </Text>
                <View style={s.timeLabels}>
                  <View style={s.timeSide}>
                    <Text style={[s.columnLabel, { color: colors.textMute }]} maxFontSizeMultiplier={1.8}>Abre</Text>
                  </View>
                  <View style={s.rangeConnector} />
                  <View style={s.timeSide}>
                    <Text style={[s.columnLabel, { color: colors.textMute }]} maxFontSizeMultiplier={1.8}>Cierra</Text>
                  </View>
                </View>
                <View style={s.timeRange}>
                  <View style={s.timeSide}>{renderPicker('abre')}</View>
                  <View style={s.rangeConnector}>
                    <Ionicons name="arrow-forward" size={14} color={colors.textMute} />
                  </View>
                  <View style={s.timeSide}>{renderPicker('cierra')}</View>
                </View>
              </View>
            );
          })}
        </Group>
      )}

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
            const item = DAYS.find(({ id }) => id === activePicker.dia)!;
            const day = value.find((entry) => entry.dia === activePicker.dia)!;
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
  presets: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  scheduleCard: { marginTop: 16 },
  columnLabel: { ...Type.label },
  scheduleRow: { minHeight: 112, padding: Layout.inset },
  scheduleDay: { fontSize: 15, lineHeight: 20, fontWeight: '700', textAlign: 'center' },
  timeLabels: { marginTop: 8, flexDirection: 'row', alignItems: 'center' },
  timeRange: { marginTop: 2, flexDirection: 'row', alignItems: 'center' },
  timeSide: { flex: 1, alignItems: 'center' },
  timeColumn: { alignItems: 'center' },
  rangeConnector: { width: 24, alignItems: 'center', justifyContent: 'center' },
  compactTime: { minWidth: 104, paddingHorizontal: 8, minHeight: 44, borderRadius: Radius.option, borderCurve: 'continuous', alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  compactTimeText: { fontSize: 17, lineHeight: 22, fontWeight: '500', textAlign: 'center' },
  pickerOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pickerSurface: { width: 320, minHeight: 236, borderRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 28, shadowOffset: { width: 0, height: 14 }, elevation: 18 },
  pickerTitle: { position: 'absolute', top: 18, left: 24, right: 24, zIndex: 1, ...Type.label, textAlign: 'center' },
  pickerWheel: { width: 288, height: 190, marginTop: 24, alignSelf: 'center' },
});
