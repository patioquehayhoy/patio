import { router, useNavigation } from 'expo-router';
import { usePreventRemove } from '@react-navigation/native';
import { useRef } from 'react';
import { BlurView } from 'expo-blur';

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Field, fieldTouch } from '@/components/field';
import { Group, GroupLabel, Row } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { FormShape } from '@/components/placeholder';
import { NavBar } from '@/components/nav-bar';
import { useFonderoProfileController } from '@/lib/controllers/useFonderoProfileController';
import { sanitizeNombreInput } from '@/lib/fondita-name';
import { BUSINESS_TYPE_LABELS, type BusinessType } from '@/lib/smart-setup';
import { noWidow } from '@/lib/typography';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { TEXT_LIMITS } from '@/lib/text-limits';
import { BusinessLogoPicker } from '@/components/business-logo-picker';
import { PlacePhotoPicker } from '@/components/place-photo-picker';
import { BusinessPaymentSelector } from '@/components/business-payment-selector';
import { BusinessContactEditor } from '@/components/business-contact-editor';
import { BusinessTransferEditor } from '@/components/business-transfer-editor';
import { BusinessRhythmEditor } from '@/components/business-rhythm-editor';
import { BusinessWhereEditor } from '@/components/business-where-editor';
import { BusinessScheduleEditor } from '@/components/business-schedule-editor';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';

const MAX_DESCRIPCION = TEXT_LIMITS.businessDescription;
const MAX_UBICACION   = TEXT_LIMITS.address;
function makeStyles(theme: Theme) {
  const t = theme;
  return StyleSheet.create({
    container:          { flex: 1, backgroundColor: t.bg },
    scroll:             { flex: 1 },
    scrollContent:      { paddingHorizontal: Layout.screen, paddingBottom: Layout.floor },
    pageTitle:          { ...Type.title, color: t.text, marginTop: 4 },
    // Barra Guardar fija abajo (glass)
    saveBar:            { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: Layout.screen, paddingTop: 12, overflow: 'hidden' },
    saveBarBorder:      { position: 'absolute', top: 0, left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: t.border },
    fieldNote:          { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    fieldNoteText:      { ...Type.note, marginTop: 8, color: t.textSecondary },
    blockNote:          { ...Type.note, marginTop: 8, paddingHorizontal: Layout.inset, color: t.textSecondary },
    lockedRow:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    lockedValue:        { flexShrink: 1, fontSize: 16, lineHeight: 21, fontWeight: '400', color: t.text },
    lockedHint:         { fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    locationBtn:        { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 12, paddingBottom: 2, alignSelf: 'flex-start' },
    locationBtnText:    { flexShrink: 1, fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    // Sections
    block:              {},
    blockHelp:          { ...Type.note, marginBottom: 12, paddingHorizontal: Layout.inset, color: t.textSecondary },
  });
}


// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function PerfilScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const sc = settingsColors(theme);
  const insets = useSafeAreaInsets();
  const {
    descripcion,
    email,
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
    handleSignOut,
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
  const signingOut = useRef(false);
  usePreventRemove(isDirty, ({ data }) => {
    if (signingOut.current) { navigation.dispatch(data.action); return; }
    Alert.alert('¿Descartar cambios?', 'Hiciste cambios que no has guardado. Si sales, se pierden.', [
      { text: 'Seguir editando', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });
  const blockedBy = !savedFlash ? missingLabel : null;
  const saveLabel = isSaving ? 'Guardando…' : savedFlash ? 'Guardado' : blockedBy ?? 'Guardar cambios';

  // El formulario solo existe con todo leído: si no, guardar escribiría encima de lo real.
  if (!ready || loadFailed) {
    return (
      <View style={[s.container, { paddingTop: insets.top }]}>
        <NavBar onBack={handleBack} />
        <View style={s.scrollContent}>
          {loadFailed
            ? <LoadError title="No pudimos cargar tu negocio" onRetry={retryLoad} />
            : <Loading label="Cargando tu negocio" shape={<FormShape fields={4} />} />}
        </View>
      </View>
    );
  }

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <NavBar onBack={handleBack} />
      <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={s.pageTitle} accessibilityRole="header">{noWidow('Editar mi negocio')}</Text>
        <Text style={s.fieldNoteText}>{noWidow('Nombre, dirección, horario y formas de pago que verá la gente en Patio.')}</Text>

        {/* ── FOTO DEL LUGAR ── la misma del alta; se sube al elegirla. */}
        <View style={s.block}>
          <GroupLabel>Foto del lugar</GroupLabel>
          <PlacePhotoPicker
            negocioId={negocioId}
            photoUrl={fotoUrl}
            onChange={setFotoUrl}
            colors={{ surface: theme.surface, border: theme.border, text: theme.text, textSecondary: theme.textSecondary }}
          />
          <Text style={s.blockNote}>{noWidow('Es lo primero que ve la gente en tu ficha: lo que mejor te sale o tu fachada. Horizontal, con luz de día y sin texto encima.')}</Text>
        </View>

        {/* ── LOGO ── opcional; se guarda aparte, después de ver cómo queda en las listas. */}
        <View style={s.block}>
          <GroupLabel>Logo (opcional)</GroupLabel>
          <BusinessLogoPicker negocioId={negocioId} logoUrl={logoUrl} name={nombre} onChange={setLogoUrl} />
          <Text style={s.blockNote}>{noWidow('Se ve chico junto a tu nombre en las listas. Cuadrado y con pocas letras. También sirve una foto de tu letrero.')}</Text>
        </View>

        {/* ── IDENTIDAD ── */}
        <View style={s.block}>
          <GroupLabel>Identidad</GroupLabel>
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
            ) : (
              <Text style={s.fieldNoteText}>{noWidow(nameLockedUntil
                ? `Podrás cambiarlo a partir del ${nameLockedUntil.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}.`
                : 'Puedes cambiarlo dos veces cada 14 días.')}</Text>
            )}
            {/* El giro se elige en el alta y aquí solo se muestra: cambiarlo
                mueve dónde aparece el lugar y rompe la lectura de sus
                reseñas por giro. Como en Uber Eats y Rappi, el cambio se pide
                a soporte y se revisa. */}
            <Field label="Tipo de lugar">
              <TouchableOpacity activeOpacity={0.7}
                style={[s.lockedRow, fieldTouch]}
                onPress={() => router.push({ pathname: '/soporte', params: { role: 'fondero', motivo: 'tipo-lugar' } })}
                accessibilityRole="button"
                accessibilityLabel={`Tipo de lugar, ${BUSINESS_TYPE_LABELS[tipoNegocio as BusinessType] ?? 'Otro'}. Pedir un cambio a soporte`}>
                <Text style={s.lockedValue}>{BUSINESS_TYPE_LABELS[tipoNegocio as BusinessType] ?? 'Otro'}</Text>
                <Text style={s.lockedHint}>{noWidow('Pedir cambio')}</Text>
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
              label="Año en que abriste"
              value={abrioEn}
              onChangeText={(v) => setAbrioEn(v.replace(/\D/g, '').slice(0, 4))}
              placeholder="Opcional, por ejemplo 1998"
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
          <View style={s.block}>
            <GroupLabel>Tu historia</GroupLabel>
            <Group>
              <Row title="Cuenta cómo empezó tu negocio" sub="Opcional. La gente la ve al tocar «Abrió en» en tu ficha." chevron
                onPress={() => router.push({ pathname: '/historia-editar', params: { id: negocioId } })} />
            </Group>
          </View>
        )}

        {/* ── TU MENÚ ── cada cuándo cambia; decide el aviso (diario o una vez al mes). */}
        <View style={s.block}>
          <GroupLabel>Tu menú</GroupLabel>
          <Text style={s.blockHelp} allowFontScaling={true}>{noWidow('Así sabemos cada cuándo recordarte. Se guarda en cuanto lo eliges.')}</Text>
          <BusinessRhythmEditor colors={theme} negocioId={negocioId} />
        </View>

        {/* ── DÓNDE VENDES ── local y sucursales, tianguis o solo a domicilio; se guarda al elegir. */}
        <View style={s.block}>
          <GroupLabel>Dónde vendes</GroupLabel>
          <Text style={s.blockHelp} allowFontScaling={true}>{noWidow('Así te encuentra la gente en el mapa. Se guarda en cuanto lo eliges.')}</Text>
          <BusinessWhereEditor colors={theme} negocioId={negocioId} />
        </View>

        {/* ── HORARIO ── */}
        <View style={s.block}>
          <GroupLabel>Horario</GroupLabel>
          <Text style={s.blockHelp} allowFontScaling={true}>{noWidow('Toca los días que abres y ajusta cada hora.')}</Text>
          <BusinessScheduleEditor colors={theme} value={semanal} onChange={setSemanal} isDark={theme.isDark} />
        </View>

        {/* ── PAGOS ── */}
        <View style={s.block}>
          <GroupLabel>Cómo cobras</GroupLabel>
          <Text style={s.blockHelp} allowFontScaling={true}>{noWidow('Marca todas las formas que aceptas.')}</Text>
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
          <View style={s.block}>
            <GroupLabel>Para que te transfieran</GroupLabel>
            <Text style={s.blockHelp} allowFontScaling={true}>{noWidow('Opcional. En tu ficha, al tocar «Transferencia», aparece tu cuenta con un botón para copiarla.')}</Text>
            <BusinessTransferEditor cuenta={cuenta} titular={titular} editable={ready} onChangeCuenta={setCuenta} onChangeTitular={setTitular} />
          </View>
        )}

        {/* ── CONTACTO ── opcional; en la ficha abre llamar o WhatsApp. */}
        <View style={s.block}>
          <GroupLabel>Contacto</GroupLabel>
          <Text style={s.blockHelp} allowFontScaling={true}>{noWidow('Opcional. Si tiene WhatsApp, la gente podrá escribirte desde tu ficha para preguntar qué hay.')}</Text>
          <BusinessContactEditor
            colors={theme}
            telefono={telefono}
            whatsapp={whatsapp}
            editable={ready}
            onChangeTelefono={setTelefono}
            onChangeWhatsapp={setWhatsapp}
          />
        </View>

        {/* ── CUENTA: correo + cerrar sesión ── */}
        <View style={s.block}>
          <GroupLabel>Cuenta</GroupLabel>
          <SettingsGroup c={sc} flush>
            <SettingsRow c={sc} icon="mail-outline" title={email || 'Sin correo'} />
            <SettingsRow c={sc} icon="log-out-outline" title="Cerrar sesión" onPress={() => { signingOut.current = true; void handleSignOut().finally(() => { signingOut.current = false; }); }} />
          </SettingsGroup>
        </View>

      </ScrollView>

      {/* Guardar: barra fija abajo, glass, solo con cambios pendientes.
          Visibility + 80/20: la acción principal del Fondero siempre al alcance. */}
      {(isDirty || savedFlash) && (
        <View style={[s.saveBar, { paddingBottom: insets.bottom || 16 }]}>
          <BlurView intensity={40} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          <View style={s.saveBarBorder} />
          {/* Un estado por momento: falta algo (gris, dice qué), listo
              (naranja), guardando, guardado (hasta que vuelvas a editar). */}
          <Button label={saveLabel} busy={isSaving} disabled={savedFlash || !!blockedBy} onPress={handleSaveAll} />
        </View>
      )}

    </View>
  );
}
