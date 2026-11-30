import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { GlassIconButton } from '@/components/glass-button';
import { Group, GroupLabel, IconTile, Row, Tile } from '@/components/group';
import { BusinessCategoryIcon } from '@/components/business-category-icon';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BusinessPaymentSelector } from '@/components/business-payment-selector';
import { BusinessScheduleEditor } from '@/components/business-schedule-editor';
import { saveUserRole } from '@/lib/entry-flow';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { sanitizeNombreInput } from '@/lib/fondita-name';
import {
  setFonditaDireccion,
  setFonditaHorarioSemanal,
  setFonditaName,
  setPagosEfectivo,
  setPagosTarjeta,
  setPagosTrans,
  setTipoNegocio,
} from '@/lib/menu-store';
import { BUSINESS_TYPE_LABELS, confirmedSchedule, saveSmartSetup, type BusinessType, type SmartSetupResult } from '@/lib/smart-setup';
import { checkReservedName, CONTENT_REJECTED_MESSAGE, isContentRejected, isReservedName, RESERVED_NAME_MESSAGE } from '@/lib/content-safety';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { TEXT_LIMITS } from '@/lib/text-limits';
import { PlacePhotoPicker } from '@/components/place-photo-picker';
import { BusinessContactEditor } from '@/components/business-contact-editor';
import { isCompletePhone } from '@/lib/business-contact';
import { supabase } from '@/lib/supabase';
import { getFonditaId } from '@/lib/user-store';

type Stage = 'name' | 'category' | 'location' | 'schedule' | 'payments' | 'photo' | 'finish';

const MAX_CATEGORIES = 3;

const INITIAL_RESULT: SmartSetupResult = {
  nombre: '',
  descripcion: '',
  direccion: '',
  latitude: null,
  longitude: null,
  tipo: 'otro',
  tipos: [],
  especialidades: [],
  pagos: { efectivo: false, transferencia: false, tarjeta: false },
  horario: Array.from({ length: 7 }, (_, dia) => ({
    dia,
    confirmado: true,
    cerrado: true,
    abre: null,
    cierra: null,
  })),
  faltantes: [],
};

const STEP_BY_STAGE: Record<Exclude<Stage, 'finish'>, number> = {
  name: 0,
  category: 1,
  location: 2,
  schedule: 3,
  payments: 4,
  photo: 5,
};
const STEP_COUNT = Object.keys(STEP_BY_STAGE).length;

// Multi-tag: hasta 3 (ver MAX_CATEGORIES). 'Elotes' y 'Botanas' viven
// separados — antes eran una sola etiqueta compuesta "Elotes y botanas".
// Iconos únicos dentro de este arreglo, sin repetir entre entradas.
const BUSINESS_TYPES: { id: BusinessType; label: string }[] = [
  { id: 'fondita', label: BUSINESS_TYPE_LABELS.fondita },
  { id: 'taqueria', label: BUSINESS_TYPE_LABELS.taqueria },
  { id: 'antojitos', label: BUSINESS_TYPE_LABELS.antojitos },
  { id: 'elotes', label: BUSINESS_TYPE_LABELS.elotes },
  { id: 'botanas', label: BUSINESS_TYPE_LABELS.botanas },
  { id: 'reposteria', label: BUSINESS_TYPE_LABELS.reposteria },
  { id: 'cafeteria', label: BUSINESS_TYPE_LABELS.cafeteria },
  { id: 'mariscos', label: BUSINESS_TYPE_LABELS.mariscos },
  { id: 'bebidas', label: BUSINESS_TYPE_LABELS.bebidas },
  { id: 'jugos', label: BUSINESS_TYPE_LABELS.jugos },
  { id: 'restaurante', label: BUSINESS_TYPE_LABELS.restaurante },
  { id: 'casa', label: BUSINESS_TYPE_LABELS.casa },
  { id: 'otro', label: 'Otro' },
];

function formatPlacemark(place?: Location.LocationGeocodedAddress): string {
  if (!place) return '';
  const street = [place.street, place.streetNumber].filter(Boolean).join(' ');
  const area = place.district ?? place.subregion;
  const city = place.city && place.city !== area ? place.city : null;
  return [...new Set([street, area, city].filter((value): value is string => Boolean(value)))].join(', ');
}

function StepHeader({ colors, title, subtitle }: {
  colors: FonderoColors;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={s.headerBlock}>
      <Text style={[s.title, { color: colors.text }]} lineBreakStrategyIOS="push-out" maxFontSizeMultiplier={1.35}>
        {noWidow(title)}
      </Text>
      <Text style={[s.subtitle, { color: colors.textSecondary }]} lineBreakStrategyIOS="push-out" maxFontSizeMultiplier={1.6}>
        {noWidow(subtitle)}
      </Text>
    </View>
  );
}

// Si falta algo, el botón se apaga y dice qué falta.
function ContinueButton({ missing, label, loading, onPress }: {
  missing?: string;
  label?: string;
  loading?: boolean;
  onPress: () => void;
}) {
  return <Button label={missing ?? label ?? 'Continuar'} disabled={!!missing} busy={loading} onPress={onPress} maxFontSizeMultiplier={1.3} style={s.continueButton} />;
}

export default function PatioSmartScreen() {
  const { theme } = useTheme();
  const colors = fonderoPalette(theme.isDark);
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<Stage>('name');
  const [nameError, setNameError] = useState('');
  const [placePhoto, setPlacePhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // En desarrollo, «Ver alta del negocio» recorre el alta sin guardar nada.
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const isPreview = __DEV__ && preview === '1';
  const [locating, setLocating] = useState(false);
  const [result, setResult] = useState<SmartSetupResult>(INITIAL_RESULT);
  // Número del negocio (opcional): el mismo editor que «Editar mi negocio».
  const [telefono, setTelefono] = useState('');
  const [whatsapp, setWhatsapp] = useState(false);

  useEffect(() => {
    saveUserRole('fondero').catch(() => {});
  }, []);

  const update = (values: Partial<SmartSetupResult>) => {
    setResult((current) => ({ ...current, ...values }));
  };

  const selectedDays = useMemo(
    () => result.horario.filter((day) => day.confirmado && !day.cerrado),
    [result.horario],
  );

  const hasCoordinates = Number.isFinite(result.latitude) && Number.isFinite(result.longitude);
  // Dirección escrita a mano: se busca en el mapa y se confirma antes de
  // seguir («Te ubicamos en…»); si no aparece en México, se pide revisarla.
  const [addressCheck, setAddressCheck] = useState<{ status: 'idle' | 'found' | 'notFound'; label?: string }>({ status: 'idle' });
  const hasLocation = hasCoordinates || Boolean(result.direccion.trim());

  const useCurrentLocation = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          noWidow('Ubicación desactivada'),
          noWidow('Puedes escribir la dirección para continuar.'),
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = position.coords;
      let direccion = result.direccion;
      try {
        const places = await Location.reverseGeocodeAsync({ latitude, longitude });
        direccion = formatPlacemark(places[0]) || direccion;
      } catch {}
      update({ latitude, longitude, direccion });
    } catch {
      Alert.alert(noWidow('No pudimos ubicarte'), noWidow('Escribe la dirección para continuar.'));
    } finally {
      setLocating(false);
    }
  };

  const continueFromLocation = async () => {
    if (!hasLocation || locating) return;
    Keyboard.dismiss();

    if (!hasCoordinates && result.direccion.trim()) {
      setLocating(true);
      try {
        const match = (await Location.geocodeAsync(result.direccion.trim()))[0];
        const place = match ? (await Location.reverseGeocodeAsync({ latitude: match.latitude, longitude: match.longitude }).catch(() => []))[0] : undefined;
        // Si no aparece, se avisa una vez y el segundo toque deja seguir:
        // la dirección escrita sirve y el punto se afina después.
        if (!match || (place?.isoCountryCode && place.isoCountryCode !== 'MX')) {
          if (addressCheck.status !== 'notFound') { setAddressCheck({ status: 'notFound' }); return; }
          setStage('schedule');
          return;
        }
        update({ latitude: match.latitude, longitude: match.longitude });
        setAddressCheck({ status: 'found', label: formatPlacemark(place) || result.direccion.trim() });
        return;
      } catch {
        // Sin conexión con el geocodificador no bloqueamos el alta: la
        // dirección escrita sirve y el punto se afina después.
      } finally {
        setLocating(false);
      }
    }

    setStage('schedule');
  };

  const persistSetup = async () => {
    await saveSmartSetup(result);
    setFonditaName(result.nombre);
    setFonditaDireccion(result.direccion);
    // Tag primario (el primero elegido) decide secciones sugeridas y perfil
    // de lectura de menú por visión — el resto vive en `categorias`.
    setTipoNegocio(result.tipos[0] ?? result.tipo);
    const schedule = confirmedSchedule(result);
    if (schedule) setFonditaHorarioSemanal(schedule);
    setPagosEfectivo(result.pagos.efectivo);
    setPagosTrans(result.pagos.transferencia);
    setPagosTarjeta(result.pagos.tarjeta);
    const negocioId = getFonditaId();
    if (negocioId && telefono) {
      const { error } = await supabase.from('negocios')
        .update({ contacto_telefono: telefono, contacto_whatsapp: whatsapp })
        .eq('id', negocioId);
      if (error) throw error;
    }
  };

  // Solo el nombre idéntico al de una marca registrada se detiene aquí
  // («Samborcito» pasa); el servidor lo vuelve a revisar al guardar.
  const continueFromName = async () => {
    if (!result.nombre.trim()) return;
    if (await checkReservedName(result.nombre)) { setNameError(RESERVED_NAME_MESSAGE); return; }
    setNameError('');
    setStage('category');
  };

  const confirmSchedule = () => {
    if (selectedDays.length === 0) {
      Alert.alert(noWidow('Elige tus días'), noWidow('Selecciona por lo menos un día para continuar.'));
      return;
    }

    setStage('payments');
  };

  const confirmPayments = async () => {
    if (!Object.values(result.pagos).some(Boolean)) {
      Alert.alert(noWidow('Elige una forma de pago'), noWidow('Selecciona por lo menos una opción para continuar.'));
      return;
    }
    if (telefono && !isCompletePhone(telefono)) {
      Alert.alert(noWidow('Revisa el número'), noWidow('Escribe los 10 dígitos o déjalo vacío.'));
      return;
    }

    setLoading(true);
    try {
      if (!isPreview) await persistSetup();
      setStage('photo');
    } catch (err) {
      if (isContentRejected(err)) {
        Alert.alert(noWidow('Revisa el nombre'), noWidow(CONTENT_REJECTED_MESSAGE));
        setStage('name');
      } else if (isReservedName(err)) {
        setNameError(RESERVED_NAME_MESSAGE);
        setStage('name');
      } else {
        Alert.alert(noWidow('No pudimos guardarlo'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    Keyboard.dismiss();
    // Abierta como primera pantalla (al volver a la app sin terminar el alta,
    // o desde la entrada de desarrollo) no hay a dónde regresar: cerrar lleva
    // al inicio. Antes la «×» no hacía nada (27 nov, GO_BACK en Metro).
    if (stage === 'name') {
      if (router.canGoBack()) router.back();
      else router.replace('/entrada');
    }
    else if (stage === 'category') setStage('name');
    else if (stage === 'location') setStage('category');
    else if (stage === 'schedule') setStage('location');
    else if (stage === 'photo') setStage('payments');
    else setStage('schedule');
  };

  if (stage === 'finish') {
    const businessName = result.nombre.trim();
    return (
      <View style={s.finishRoot}>
        <Stack.Screen options={{ headerShown: false }} />
        <Image source={require('../assets/hero/botanica-5.jpg')} resizeMode="cover" style={StyleSheet.absoluteFillObject} />
        <LinearGradient
          colors={['rgba(0,0,0,0.28)', 'rgba(0,0,0,0.04)', 'rgba(0,0,0,0.84)']}
          locations={[0, 0.46, 1]}
          style={StyleSheet.absoluteFillObject}
        />

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
          onPress={() => setStage('photo')}
          activeOpacity={0.7}
          style={[s.finishBack, { top: insets.top + 8 }]}>
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
        </TouchableOpacity>

        <View style={s.finishIdentity} pointerEvents="none">
          <Text
            style={s.finishName}
            lineBreakStrategyIOS="push-out"
            maxFontSizeMultiplier={1.25}>
            {noWidow(businessName)}
          </Text>
        </View>

        <View style={[s.finishContent, { paddingBottom: insets.bottom + 24 }]}>
          {/* La primera vez se vende la foto: es lo que Patio hace mejor
              (lee el menú solo). Una primaria y una secundaria, como pide la
              regla de celebraciones; los datos se editan con «volver». */}
          <Text style={s.finishTitle} lineBreakStrategyIOS="push-out" maxFontSizeMultiplier={1.35}>
            {noWidow('Tómale foto a tu menú.')}
          </Text>
          <Text style={s.finishBody} lineBreakStrategyIOS="push-out" maxFontSizeMultiplier={1.6}>
            {noWidow('Patio lo lee y lo acomoda por ti. Tú solo revisas y publicas.')}
          </Text>
          <Button label="Tomar foto del menú" maxFontSizeMultiplier={1.3} onPress={() => router.replace({ pathname: '/foto-menu', params: { source: 'camera' } })} style={s.finishButton} />
          {/* La cámara ya trae Fotos y «A mano»; aquí solo la salida. */}
          <TouchableOpacity
            onPress={() => router.replace('/historial')}
            activeOpacity={0.7}
            style={s.finishEdit}
            accessibilityRole="button"
            accessibilityLabel="Ahora no">
            <Text style={s.finishEditText} numberOfLines={1} maxFontSizeMultiplier={1.3}>Ahora no</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const stepIndex = STEP_BY_STAGE[stage];

  return (
    <View style={[s.root, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[s.nav, { paddingTop: insets.top + 8 }]}>
        <GlassIconButton icon={stage === 'name' ? 'close' : 'chevron-back'} accessibilityLabel={stage === 'name' ? 'Cerrar' : 'Volver'} onPress={goBack} />
        <View style={s.progress} accessibilityLabel={`Paso ${stepIndex + 1} de ${STEP_COUNT}`}>
          {Array.from({ length: STEP_COUNT }, (_, step) => step).map((step) => (
            <View
              key={step}
              style={[
                s.progressDot,
                {
                  backgroundColor: step === stepIndex
                    ? colors.accent
                    : step < stepIndex ? colors.text : colors.border,
                },
                step === stepIndex && s.progressDotCurrent,
              ]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
        onScrollBeginDrag={Keyboard.dismiss}>
        {stage === 'name' && (
          <>
            <StepHeader colors={colors} title="Nombre de tu negocio" subtitle="Así lo encontrará la gente en Patio." />
            <Group padded style={s.field}>
              <Field
                first
                label="Nombre"
                accessibilityLabel="Nombre del negocio"
                value={result.nombre}
                onChangeText={(nombre) => { update({ nombre: sanitizeNombreInput(nombre) }); if (nameError) setNameError(''); }}
                returnKeyType="next"
                clearButtonMode="while-editing"
                autoCorrect={false}
                onSubmitEditing={() => {
                  if (!result.nombre.trim()) return;
                  Keyboard.dismiss();
                  void continueFromName();
                }}
                maxFontSizeMultiplier={1.4}
              />
            </Group>
            {!!nameError && <Text style={[s.nameError, { color: colors.danger }]} maxFontSizeMultiplier={1.4}>{noWidow(nameError)}</Text>}
            <ContinueButton
              missing={result.nombre.trim() ? undefined : 'Falta el nombre'}
              onPress={() => { Keyboard.dismiss(); void continueFromName(); }}
            />
          </>
        )}

        {stage === 'category' && (
          <>
            <StepHeader
              colors={colors}
              title="¿Qué tipo de lugar es?"
              subtitle="Así te encuentran por lo que preparas."
            />
            <Group style={s.typeGrid}>
              {BUSINESS_TYPES.map((item) => {
                const selected = result.tipos.includes(item.id);
                const atMax = result.tipos.length >= MAX_CATEGORIES;
                const locked = atMax && !selected;
                return (
                  <Row
                    key={item.id}
                    lead={<Tile background={colors.iconBg}><BusinessCategoryIcon category={item.id} size={22} color={selected ? colors.accent : colors.textSecondary} /></Tile>}
                    title={item.label}
                    selected={selected}
                    right={<Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? colors.accent : locked ? colors.border : colors.textMute} />}
                    color={locked ? colors.textMute : undefined}
                    disabled={locked}
                    accessibilityRole="checkbox"
                    accessibilityLabel={item.label}
                    accessibilityState={{ checked: selected, disabled: locked }}
                    onPress={() => {
                      if (selected) {
                        const next = result.tipos.filter((id) => id !== item.id);
                        update({ tipos: next, tipo: next[0] ?? 'otro' });
                        Haptics.selectionAsync();
                      } else if (!atMax) {
                        const next = [...result.tipos, item.id];
                        update({ tipos: next, tipo: next[0] });
                        Haptics.selectionAsync();
                      } else {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                      }
                    }}
                  />
                );
              })}
            </Group>
            {result.tipos.includes('otro') ? (
              <Group padded style={[s.field, s.otroField]}>
                <Field
                  first
                  label="¿De qué es tu negocio?"
                  accessibilityLabel="De qué es tu negocio"
                  value={result.otroGiro ?? ''}
                  onChangeText={(otroGiro) => update({ otroGiro: otroGiro.slice(0, 40) })}
                  placeholder="Tamales, crepas, pozole…"
                  returnKeyType="done"
                  autoCapitalize="sentences"
                  maxFontSizeMultiplier={1.4}
                />
              </Group>
            ) : null}
            <ContinueButton
              missing={!result.tipos.length ? 'Elige el tipo de lugar' : result.tipos.includes('otro') && !result.otroGiro?.trim() ? 'Escribe de qué es' : undefined}
              onPress={() => { Keyboard.dismiss(); setStage('location'); }}
            />
          </>
        )}

        {stage === 'location' && (
          <>
            <StepHeader
              colors={colors}
              title="Ubicación del negocio"
              subtitle="Esto coloca tu negocio en el mapa de Patio."
            />

            <Group style={s.locationAction}>
              <Row
                lead={locating ? <Tile background={colors.iconBg}><ActivityIndicator size="small" color={colors.text} /></Tile> : <IconTile icon={hasCoordinates ? 'checkmark' : 'navigate-outline'} color={colors.text} />}
                title={hasCoordinates ? 'Ubicación guardada' : 'Usar mi ubicación actual'}
                sub={hasCoordinates ? 'Puedes ajustar la dirección abajo.' : 'La forma más rápida de aparecer en el mapa.'}
                chevron
                onPress={useCurrentLocation}
                disabled={locating}
                accessibilityLabel={hasCoordinates ? 'Actualizar ubicación del negocio' : 'Usar mi ubicación actual'}
                accessibilityState={{ disabled: locating, busy: locating }}
              />
            </Group>

            <Group padded style={[s.field, s.addressField]}>
              <Field
                first
                label="Dirección"
                accessibilityLabel="Dirección del negocio"
                value={result.direccion}
                onChangeText={(direccion) => { setAddressCheck({ status: 'idle' }); update({ direccion: direccion.slice(0, TEXT_LIMITS.address), latitude: null, longitude: null }); }}
                // El teclado de iOS sugiere direcciones guardadas en el teléfono.
                textContentType="fullStreetAddress"
                autoComplete="street-address"
                placeholder="Calle, número y colonia"
                returnKeyType="done"
                clearButtonMode="while-editing"
                autoCapitalize="words"
                onSubmitEditing={continueFromLocation}
                maxFontSizeMultiplier={1.4}
              />
            </Group>

            {result.tipos.includes('casa') && addressCheck.status === 'idle' && (
              // Vender desde casa no obliga a publicar el departamento.
              <Text style={[s.addressError, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.5}>
                {noWidow('Si vendes en tu casa, basta con tu edificio o unidad; no pongas el número de departamento.')}
              </Text>
            )}
            {addressCheck.status === 'found' && (
              <View style={s.addressCheck} accessibilityLiveRegion="polite">
                <Ionicons name="location" size={16} color={colors.accent} />
                <Text style={[s.addressCheckText, { color: colors.text }]} maxFontSizeMultiplier={1.5}>{noWidow(`Te ubicamos en ${addressCheck.label}. ¿Es aquí?`)}</Text>
              </View>
            )}
            {addressCheck.status === 'notFound' && (
              <Text style={[s.addressError, { color: colors.accent }]} accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.5}>
                {noWidow('No la encontramos en el mapa. Revisa calle, número y colonia, o continúa así y la ajustas después.')}
              </Text>
            )}
            <ContinueButton
              missing={!hasLocation ? 'Falta la dirección' : undefined}
              label={addressCheck.status === 'found' ? 'Sí, es aquí' : addressCheck.status === 'notFound' ? 'Continuar así' : undefined}
              loading={locating}
              onPress={continueFromLocation}
            />
          </>
        )}

        {stage === 'schedule' && (
          <>
            <StepHeader colors={colors} title="Días y horarios" subtitle="Selecciona los días que abres." />

            <View style={s.scheduleEditor}>
              <BusinessScheduleEditor
                colors={colors}
                value={result.horario}
                onChange={(horario) => update({ horario: horario.map((day) => ({ ...day, confirmado: true })) })}
                isDark={theme.isDark}
              />
            </View>

            <ContinueButton
              missing={selectedDays.length ? undefined : 'Elige los días que abres'}
              onPress={confirmSchedule}
            />
          </>
        )}

        {stage === 'payments' && (
          <>
            <StepHeader
              colors={colors}
              title="¿Cómo te pueden pagar?"
              subtitle="Elige todas las formas que aceptas."
            />
            <View style={s.paymentEditor}>
              <BusinessPaymentSelector
                colors={colors}
                value={result.pagos}
                onChange={(pagos) => update({ pagos })}
              />
            </View>
            {/* Número del negocio, opcional, en el mismo paso: si tiene
                WhatsApp, la gente puede escribirle desde la ficha. */}
            <View style={s.contactEditor}>
              <GroupLabel>Número del negocio · opcional</GroupLabel>
              <BusinessContactEditor
                colors={colors}
                telefono={telefono}
                whatsapp={whatsapp}
                onChangeTelefono={setTelefono}
                onChangeWhatsapp={setWhatsapp}
              />
            </View>
            <ContinueButton
              missing={Object.values(result.pagos).some(Boolean) ? undefined : 'Elige cómo te pagan'}
              loading={loading}
              onPress={confirmPayments}
            />
          </>
        )}

        {/* La foto del lugar (v4, 8 nov): es lo primero que ve la gente en la
            ficha. Opcional: «Después» sigue sin ella y se pone en Editar. */}
        {stage === 'photo' && (
          <>
            <StepHeader
              colors={colors}
              title="La foto de tu lugar"
              subtitle="Es lo primero que ve la gente en tu ficha: lo que mejor te sale o tu fachada."
            />
            <View style={s.photoEditor}>
              <PlacePhotoPicker
                negocioId={getFonditaId()}
                photoUrl={placePhoto}
                onChange={setPlacePhoto}
                colors={{ surface: colors.surface, border: colors.border, text: colors.text, textSecondary: colors.textSecondary }}
              />
              <Text style={[s.photoHint, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.6}>
                {noWidow('Horizontal, con luz de día y sin texto encima. Puedes cambiarla en Editar mi negocio.')}
              </Text>
            </View>
            <ContinueButton
              missing={placePhoto ? undefined : 'Elige una foto'}
              onPress={() => setStage('finish')}
            />
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setStage('finish')}
              activeOpacity={0.7}
              style={s.laterButton}>
              <Text style={[s.laterText, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.4}>Después</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  nameError: { marginTop: 8, fontSize: 13, lineHeight: 18 },
  root: { flex: 1 },
  nav: { minHeight: Layout.nav, paddingHorizontal: Layout.navSide, paddingBottom: 4, flexDirection: 'row', alignItems: 'center' },
  progress: { position: 'absolute', left: 0, right: 0, bottom: 21, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  progressDot: { width: 6, height: 6, borderRadius: 3 },
  progressDotCurrent: { width: 18 },
  content: { flexGrow: 1, paddingHorizontal: Layout.screen, paddingTop: 24 },
  headerBlock: { alignItems: 'center', paddingHorizontal: Layout.inset },
  title: { ...Type.screen, maxWidth: 340, textAlign: 'center' },
  subtitle: { ...Type.body, maxWidth: 330, marginTop: 8, textAlign: 'center' },
  field: { marginTop: 24 },
  addressField: { marginTop: 12 },
  addressCheck: { marginTop: 12, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  addressCheckText: { flex: 1, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  addressError: { marginTop: 8, paddingHorizontal: Layout.inset, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  otroField: { marginTop: 12 },
  continueButton: { marginTop: 24 },
  photoEditor: { marginTop: 24, gap: 8 },
  photoHint: { fontSize: 13, lineHeight: 18, fontWeight: '400', textAlign: 'center', paddingHorizontal: 8 },
  laterButton: { minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 6 },
  laterText: { fontSize: 16, lineHeight: 21, fontWeight: '400' },
  locationAction: { marginTop: 24 },
  typeGrid: { marginTop: 24 },
  scheduleEditor: { marginTop: 24 },
  paymentEditor: { marginTop: 24 },
  contactEditor: {},
  finishRoot: { flex: 1, backgroundColor: '#0B0B0C' },
  finishBack: { position: 'absolute', left: Layout.navSide, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.28)', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  finishIdentity: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  finishName: { ...Type.celebration, maxWidth: 350, color: '#fff', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.28)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 16 },
  finishContent: { position: 'absolute', left: Layout.screen, right: Layout.screen, bottom: 0, alignItems: 'center' },
  finishTitle: { color: '#fff', ...Type.section, textAlign: 'center' },
  finishBody: { maxWidth: 340, color: 'rgba(255,255,255,0.74)', marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400', textAlign: 'center' },
  finishButton: { alignSelf: 'stretch', marginTop: 24 },
  finishEdit: { minHeight: 44, marginTop: 4, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  finishEditText: { color: 'rgba(255,255,255,0.82)', fontSize: 15, lineHeight: 20, fontWeight: '700' },
});
