import { router, useFocusEffect, useNavigation } from 'expo-router';
import { usePreventRemove } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { Field, fieldTouch } from '@/components/field';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { TextButton } from '@/components/text-button';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { FormShape } from '@/components/placeholder';
import { NavBar } from '@/components/nav-bar';
import { useFonderoProfileController } from '@/lib/controllers/useFonderoProfileController';
import { sanitizeNombreInput } from '@/lib/fondita-name';
import { BUSINESS_TYPE_LABELS, type BusinessType } from '@/lib/smart-setup';
import { getTipoNegocio } from '@/lib/menu-store';
import { noWidow } from '@/lib/typography';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { TEXT_LIMITS } from '@/lib/text-limits';
import { BusinessLogoPicker } from '@/components/business-logo-picker';
import { PlacePhotoPicker } from '@/components/place-photo-picker';
import { BusinessPaymentSelector } from '@/components/business-payment-selector';
import { BusinessContactEditor } from '@/components/business-contact-editor';
import { BusinessTransferEditor } from '@/components/business-transfer-editor';
import { BusinessScheduleEditor } from '@/components/business-schedule-editor';
import { FadeScrollView } from '@/components/top-content-fade';
import { loadWhereTheySell, type WhereTheySell } from '@/lib/business-places';
import { fetchPlaceStory } from '@/lib/place-story';

const MAX_DESCRIPCION = TEXT_LIMITS.businessDescription;
const MAX_UBICACION   = TEXT_LIMITS.address;
function makeStyles(theme: Theme) {
  const t = theme;
  return StyleSheet.create({
    container:          { flex: 1, backgroundColor: t.bg },
    scroll:             { flex: 1 },
    belowNav:           { paddingTop: Layout.nav },
    scrollContent:      { paddingHorizontal: Layout.screen, paddingBottom: Layout.floor },
    // El logo encima de la foto, a 12 de su orilla y colgando 28 abajo (Parco, 28 dic 2026).
    cover:              { marginTop: 8 },
    fieldNote:          { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    fieldNoteText:      { ...Type.note, marginTop: 8, color: t.textSecondary },
    accountNote:        { ...Type.note, marginTop: 24, paddingHorizontal: Layout.inset, color: t.textMute },
    lockedRow:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    lockedValue:        { flexShrink: 1, ...Type.row, fontWeight: '400', color: t.text },
    locationBtn:        { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 12, paddingBottom: 2, alignSelf: 'flex-start' },
    locationBtnText:    { flexShrink: 1, ...Type.note, color: t.textSecondary },
  });
}

const WHERE_ROW: Record<WhereTheySell['modalidad'], { title: string; icon: 'storefront-outline' | 'calendar-outline' | 'bicycle-outline' }> = {
  local: { title: 'En mi local', icon: 'storefront-outline' },
  itinerante: { title: 'En tianguis o sobre ruedas', icon: 'calendar-outline' },
  domicilio: { title: 'Solo a domicilio', icon: 'bicycle-outline' },
};


// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function PerfilScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const {
    descripcion,
    fotoUrl,
    negocioId,
    setFotoUrl,
    logoUrl,
    setLogoUrl,
    telefono,
    setTelefono,
    whatsapp,
    setWhatsapp,
    abrioEn,
    setAbrioEn,
    cuenta,
    setCuenta,
    titular,
    setTitular,
    colonia,
    handleBack,
    handleMarkLocation,
    handleSaveAll,
    isDirty,
    missingLabel,
    nameError,
    nameLockedUntil,
    isSaving,
    savedFlash,
    isSavingLocation,
    locationSaved,
    nombre,
    pagosEfectivo,
    pagosTarjeta,
    pagosTrans,
    ready,
    loadFailed,
    retryLoad,
    semanal,
    setDescripcion,
    setNombre,
    setPagosEfectivoState,
    setPagosTarjetaState,
    setPagosTransState,
    setSemanal,
    setUbicacion,
    tipoNegocio,
    ubicacion,
  } = useFonderoProfileController();
  // «‹», deslizar para regresar y el botón de atrás preguntan lo mismo.
  const navigation = useNavigation();
  usePreventRemove(isDirty, ({ data }) => {
    Alert.alert('¿Descartar cambios?', 'Hiciste cambios que no has guardado. Si sales, se pierden.', [
      { text: 'Seguir editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });
  // «Listo» guarda y regresa; sin cambios, solo regresa. Si falta algo, lo dice (antes lo decía el botón de abajo).
  const leaving = useRef(false);
  const done = () => {
    if (!isDirty) { router.back(); return; }
    if (missingLabel) { Alert.alert(noWidow(missingLabel), noWidow('Complétalo para guardar tus cambios.')); return; }
    leaving.current = true;
    void handleSaveAll();
  };
  useEffect(() => {
    if (savedFlash && leaving.current) { leaving.current = false; router.back(); }
    if (!isSaving && !savedFlash) leaving.current = false;
  }, [savedFlash, isSaving]);

  // Lo que dicen las filas que abren otra pantalla: dónde vendes y tu historia. Se pone al día al volver.
  const [where, setWhere] = useState<WhereTheySell | null>(null);
  const [story, setStory] = useState<{ year: number | null; photos: number; written: boolean } | null>(null);
  // El tipo se cambia en su pantalla; al volver se lee lo que quedó.
  const [tipoActual, setTipoActual] = useState(tipoNegocio);
  useFocusEffect(useCallback(() => { setTipoActual(getTipoNegocio() ?? tipoNegocio); }, [tipoNegocio]));
  const tipoLabel = BUSINESS_TYPE_LABELS[tipoActual as BusinessType] ?? 'Otro';
  useFocusEffect(useCallback(() => {
    if (!negocioId) return;
    let active = true;
    loadWhereTheySell(negocioId).then((value) => { if (active) setWhere(value); }).catch(() => {});
    fetchPlaceStory(negocioId).then((value) => {
      if (!active || !value) return;
      setStory({ year: value.openedYear, photos: value.blocks.filter((block) => block.t === 'foto').length, written: value.blocks.length > 0 });
    }).catch(() => {});
    return () => { active = false; };
  }, [negocioId]));
  const whereSub = where
    ? where.modalidad === 'domicilio'
      ? colonia || undefined
      : [where.puntos.length ? (where.modalidad === 'itinerante'
           ? `${where.puntos.length} ${where.puntos.length === 1 ? 'lugar' : 'lugares'}`
           : `y ${where.puntos.length} ${where.puntos.length === 1 ? 'sucursal' : 'sucursales'} más`) : null]
          .filter(Boolean).join(' · ') || undefined
    : undefined;
  const storySub = story?.written
    ? [story.year ? `Desde ${story.year}` : null, story.photos ? `${story.photos} ${story.photos === 1 ? 'foto' : 'fotos'}` : null].filter(Boolean).join(' · ') || 'Escrita'
    : 'Cuenta cómo empezó';
  const listo = <TextButton label="Listo" tone="accent" busy={isSaving} onPress={done} accessibilityHint={isDirty ? 'Guarda tus cambios y regresa' : undefined} />;

  // El formulario solo existe con todo leído: si no, guardar escribiría encima de lo real.
  if (!ready || loadFailed) {
    return (
      <View style={[s.container, { paddingTop: insets.top }]}>
      <BackLight>
        <View style={s.scroll}>
          <View style={[s.scroll, s.scrollContent, s.belowNav]}>
            {loadFailed
              ? <LoadError title="No pudimos cargar tu negocio" onRetry={retryLoad} />
              : <Loading label="Cargando tu negocio" shape={<FormShape fields={4} />} />}
          </View>
          <NavBar floating onBack={handleBack} />
        </View>
      </BackLight>
      </View>
    );
  }

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <BackLight>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <View style={s.scroll}>
        <FadeScrollView top={insets.top} under={Layout.nav} style={s.scroll} contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Editar mi negocio como una página (Parco, 28 dic 2026, opción B de docs/design/editar-negocio-b-2026-12-28.png):
              sin textos de ayuda; la foto y el logo se tocan para cambiarlos, como la foto de tu perfil. */}
          <View style={s.cover}>
            <PlacePhotoPicker
              negocioId={negocioId}
              photoUrl={fotoUrl}
              onChange={setFotoUrl}
              colors={{ surface: theme.surface, border: theme.border, text: theme.text, textSecondary: theme.textSecondary }}
            />
            <BusinessLogoPicker badge negocioId={negocioId} logoUrl={logoUrl} name={nombre} onChange={setLogoUrl} />
          </View>

          {/* ── TU NEGOCIO ── */}
          <View>
            <GroupLabel>Tu negocio</GroupLabel>
            <Group padded>
              <Field
                first
                label="Nombre"
                value={nombre}
                onChangeText={(v) => setNombre(sanitizeNombreInput(v))}
                placeholder="Nombre de tu negocio"
                autoCapitalize="words"
                editable={ready && !nameLockedUntil}
                returnKeyType="next"
                accessibilityHint={nameLockedUntil ? 'El nombre no se puede cambiar todavía' : undefined}
              />
              {/* La regla se dice antes de escribir, no al tocar Guardar. */}
              {nameError ? (
                <View style={s.fieldNote}>
                  <Ionicons name="alert-circle" size={14} color={theme.accent} />
                  <Text style={[s.fieldNoteText, { marginTop: 0, flexShrink: 1, color: theme.text }]} accessibilityLiveRegion="polite">{noWidow(nameError)}</Text>
                </View>
              ) : nameLockedUntil ? (
                <Text style={s.fieldNoteText}>{noWidow(`Podrás cambiarlo a partir del ${nameLockedUntil.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}.`)}</Text>
              ) : null}
              {/* El tipo de lugar se cambia en su pantalla, con el selector del alta, dos veces cada 14 días
                  (Parco, 28 dic 2026). */}
              <Field label="Tipo de lugar">
                <TouchableOpacity activeOpacity={0.7}
                  style={[s.lockedRow, fieldTouch]}
                  onPress={() => router.push('/tipo-lugar')}
                  accessibilityRole="button"
                  accessibilityLabel={`Tipo de lugar, ${tipoLabel}`}
                  accessibilityHint="Abre para cambiarlo">
                  <Text style={s.lockedValue}>{tipoLabel}</Text>
                  <Ionicons name="chevron-forward" size={16} color={theme.textMute} />
                </TouchableOpacity>
              </Field>
              <Field
                label="Descripción"
                value={descripcion}
                onChangeText={(v) => setDescripcion(v.slice(0, MAX_DESCRIPCION))}
                placeholder="Comida corrida, antojitos…"
                autoCapitalize="sentences"
                editable={ready}
                returnKeyType="next"
              />
              {/* Lo dice el negocio, como la fecha de apertura de Google; la ficha lo
                  muestra como «Abrió en 1998». Opcional. */}
              <Field
                label="Abrió en"
                value={abrioEn}
                onChangeText={(v) => setAbrioEn(v.replace(/\D/g, '').slice(0, 4))}
                placeholder="Opcional"
                keyboardType="number-pad"
                maxLength={4}
                editable={ready}
                returnKeyType="next"
              />
              <Field
                label="Dirección"
                value={ubicacion}
                onChangeText={(v) => setUbicacion(v.slice(0, MAX_UBICACION))}
                placeholder="Calle y colonia"
                autoCapitalize="sentences"
                editable={ready}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={s.locationBtn}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                onPress={handleMarkLocation}
                disabled={isSavingLocation}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={locationSaved ? (colonia ? `En el mapa, en ${colonia}. Toca para marcar otra vez` : 'En el mapa. Toca para marcar otra vez') : 'Marcar en el mapa'}
                accessibilityState={{ disabled: isSavingLocation, busy: isSavingLocation }}>
                <Ionicons
                  name={locationSaved ? 'checkmark-circle' : 'navigate-outline'}
                  size={14}
                  color={locationSaved ? theme.accent : theme.textSecondary}
                />
                <Text style={[s.locationBtnText, locationSaved && { color: theme.accent }]}>
                  {isSavingLocation ? 'Ubicando…' : locationSaved ? (colonia ? `En el mapa · ${colonia}` : 'En el mapa') : 'Marcar en el mapa'}
                </Text>
              </TouchableOpacity>
            </Group>
          </View>

          {/* ── TU HISTORIA ── opcional (28 dic 2026): la ficha la abre desde «Abrió en». */}
          {!!negocioId && (
            <Group style={{ marginTop: 24 }}>
              <Row title="Tu historia" sub={storySub} chevron
                onPress={() => router.push({ pathname: '/historia-editar', params: { id: negocioId } })} />
            </Group>
          )}

          {/* ── DÓNDE VENDES ── su pantalla, como una dirección en Contactos; se guarda al elegir. */}
          {!!negocioId && (
            <View>
              <GroupLabel>Dónde vendes</GroupLabel>
              <Group>
                <Row
                  lead={<IconTile icon={WHERE_ROW[where?.modalidad ?? 'local'].icon} />}
                  title={where ? WHERE_ROW[where.modalidad].title : 'Dónde vendes'}
                  sub={whereSub}
                  top
                  chevron
                  onPress={() => router.push('/donde-vendes')}
                />
              </Group>
            </View>
          )}

          {/* ── HORARIO ── el resumen abre el editor ahí mismo; el mismo editor del alta. */}
          <View>
            <GroupLabel>Horario</GroupLabel>
            <BusinessScheduleEditor colors={theme} value={semanal} onChange={setSemanal} isDark={theme.isDark} collapsible />
          </View>

          {/* ── PAGOS ── */}
          <View>
            <GroupLabel>Cómo cobras</GroupLabel>
            <BusinessPaymentSelector
              colors={theme}
              value={{ efectivo: pagosEfectivo, transferencia: pagosTrans, tarjeta: pagosTarjeta }}
              onChange={(pagos) => {
                setPagosEfectivoState(pagos.efectivo);
                setPagosTransState(pagos.transferencia);
                setPagosTarjetaState(pagos.tarjeta);
              }}
            />
          </View>

          {/* ── TRANSFERENCIA ── opcional; en la ficha, los pagos se abren con «Copiar» (17 dic 2026). */}
          {pagosTrans && (
            <View>
              <GroupLabel>Para que te transfieran</GroupLabel>
              <BusinessTransferEditor cuenta={cuenta} titular={titular} editable={ready} onChangeCuenta={setCuenta} onChangeTitular={setTitular} />
            </View>
          )}

          {/* ── CONTACTO ── opcional; en la ficha abre llamar o WhatsApp. */}
          <View>
            <GroupLabel>Contacto</GroupLabel>
            <BusinessContactEditor
              colors={theme}
              telefono={telefono}
              whatsapp={whatsapp}
              editable={ready}
              onChangeTelefono={setTelefono}
              onChangeWhatsapp={setWhatsapp}
            />
          </View>

          {/* Correo y cerrar sesión viven en Ajustes → Tu cuenta: aquí solo va el negocio. */}
          <Text style={s.accountNote}>{noWidow('Correo y cerrar sesión, en Ajustes → Tu cuenta.')}</Text>
        </FadeScrollView>
        <NavBar floating title="Editar negocio" onBack={handleBack} right={listo} />
      </View>
      </BackLight>
    </View>
  );
}
