import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { FONDITA_ID_KEY } from '@/lib/db';
import { signOutAccount } from '@/lib/account-session';
import { noWidow } from '@/lib/typography';
import { isNameChangeLimited, isReservedName, NAME_CHANGE_LIMIT_MESSAGE, RESERVED_NAME_MESSAGE, writeErrorMessage } from '@/lib/content-safety';
import { myBusinessId } from '@/lib/team';
import { nameLockEnd } from '@/lib/name-changes';
import { isBusinessLogoUrl } from '@/lib/business-logo-url';
import { isCompletePhone } from '@/lib/business-contact';
import {
  deserialize,
  horarioDefault,
  hhmmToDate,
  migrarStringLegacy,
  resumenHorario,
  serialize,
  type HorarioSemanal,
} from '@/lib/horario';
import { markHintSeen, shouldShowHint } from '@/lib/hints';
import {
  getFonditaDescription,
  getFonditaDireccion,
  getFonditaHorario,
  getFonditaHorarioSemanal,
  getFonditaName,
  getPagosEfectivo,
  getPagosTarjeta,
  getPagosTrans,
  getTipoNegocio,
  setFonditaDescription,
  setFonditaDireccion,
  setFonditaHorario,
  setFonditaHorarioSemanal,
  setFonditaName,
  setPagosEfectivo,
  setPagosTarjeta,
  setPagosTrans,
  setTipoNegocio,
} from '@/lib/menu-store';
import { supabase } from '@/lib/supabase';
import { getFonditaId, setFonditaId } from '@/lib/user-store';
import { accountIsValid } from '@/lib/transfer-account';

type SavedProfileValues = {
  nombre: string;
  descripcion: string;
  ubicacion: string;
  horarioJSON: string;
  pagosEfectivo: boolean;
  pagosTrans: boolean;
  pagosTarjeta: boolean;
  tipoNegocio: string;
  telefono: string;
  whatsapp: boolean;
  abrioEn: string;
  cuenta: string;
  titular: string;
};

/** Un año de cuatro cifras, de 1900 a este año: nadie abre en el futuro. */
export function isOpeningYear(value: string): boolean {
  if (!/^\d{4}$/.test(value)) return false;
  const year = Number(value);
  return year >= 1900 && year <= new Date().getFullYear();
}

/** La columna o función aún no existe en el servidor (migración sin aplicar): no es falta de señal. */
const missingSchema = (error: { code?: string } | null) => ['42703', '42883', 'PGRST202', 'PGRST204'].includes(error?.code ?? '');
/** Cualquier otra lectura fallida detiene la carga: un formulario a medias borraría datos al guardar. */
function checkRead(error: { code?: string } | null) {
  if (error && !missingSchema(error)) throw error;
}

const FONDITA_SELECT = 'id, nombre, nombre_updated_at, descripcion, direccion, direccion_visible, horario, horario_semanal, pagos_efectivo, pagos_transferencia, pagos_tarjeta, tipo_negocio, latitude, longitude';

function initialSemanal() {
  return getFonditaHorarioSemanal() ?? migrarStringLegacy(getFonditaHorario()) ?? horarioDefault();
}

function savedFromLocal(semanal: HorarioSemanal): SavedProfileValues {
  return {
    nombre: getFonditaName(),
    descripcion: getFonditaDescription(),
    ubicacion: getFonditaDireccion(),
    horarioJSON: JSON.stringify(serialize(semanal)),
    pagosEfectivo: getPagosEfectivo(),
    pagosTrans: getPagosTrans(),
    pagosTarjeta: getPagosTarjeta(),
    tipoNegocio: getTipoNegocio() ?? 'otro',
    telefono: '',
    whatsapp: false,
    abrioEn: '',
    cuenta: '',
    titular: '',
  };
}

export function useFonderoProfileController() {
  const initialSchedule = useMemo(() => initialSemanal(), []);
  const [nombre, setNombre] = useState(getFonditaName());
  const [descripcion, setDescripcion] = useState(getFonditaDescription());
  const [ubicacion, setUbicacion] = useState(getFonditaDireccion());
  const [semanal, setSemanal] = useState<HorarioSemanal>(initialSchedule);
  const [seleccion, setSeleccion] = useState<number[]>([]);
  const [showApertura, setShowApertura] = useState(false);
  const [showCierre, setShowCierre] = useState(false);
  const [pagosEfectivo, setPagosEfectivoState] = useState(getPagosEfectivo());
  const [pagosTrans, setPagosTransState] = useState(getPagosTrans());
  const [pagosTarjeta, setPagosTarjetaState] = useState(getPagosTarjeta());
  const [tipoNegocio, setTipoNegocioState] = useState(getTipoNegocio() ?? 'otro');
  const [email, setEmail] = useState('');
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  // Número del negocio: opcional; vacío o diez dígitos.
  const [telefono, setTelefono] = useState('');
  const [whatsapp, setWhatsapp] = useState(false);
  // Año en que abrió: opcional, lo dice el negocio («1998»). La colonia la pone
  // Patio al marcar el mapa.
  const [abrioEn, setAbrioEn] = useState('');
  // Cuenta para pagar por transferencia (17 dic 2026): opcional, CLABE o tarjeta y a nombre de quién.
  const [cuenta, setCuenta] = useState('');
  const [titular, setTitular] = useState('');
  const [colonia, setColonia] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  // Algo no se pudo leer: no se enseña el formulario ni se guarda.
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retryLoad = useCallback(() => { setLoadFailed(false); setReady(false); setAttempt((value) => value + 1); }, []);
  const [isSaving, setIsSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [locationSaved, setLocationSaved] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [savedValues, setSavedValues] = useState<SavedProfileValues>(() => savedFromLocal(initialSchedule));
  const [showPerfilHint, setShowPerfilHint] = useState(false);
  const fonditaIdRef = useRef<string | null>(getFonditaId());
  // Cambios de nombre de los últimos 14 días (dos como máximo, como Instagram).
  const [nameChanges, setNameChanges] = useState<string[]>([]);
  // Fecha desde la que se puede volver a cambiar el nombre; se avisa antes de
  // escribir, no después de tocar Guardar.
  const [nameLockedUntil, setNameLockedUntil] = useState<Date | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const horarioResumen = useMemo(() => resumenHorario(semanal), [semanal]);
  const semanalJSON = useMemo(() => JSON.stringify(serialize(semanal)), [semanal]);
  const diaActivo = useMemo(() => (
    seleccion.length > 0
      ? semanal.find((dia) => dia.dia === seleccion[0])!
      : (semanal.find((dia) => dia.dia === 1) ?? semanal[0])
  ), [seleccion, semanal]);
  const apertura = diaActivo && !diaActivo.cerrado && diaActivo.abre ? hhmmToDate(diaActivo.abre) : null;
  const cierre = diaActivo && !diaActivo.cerrado && diaActivo.cierra ? hhmmToDate(diaActivo.cierra) : null;
  // Lo que falta para poder guardar, en palabras: el botón lo dice en vez de
  // fallar al tocarlo (NN/g: prevención de errores y estado visible).
  const missing = [
    nombre.trim().length < 2 ? 'el nombre' : null,
    !pagosEfectivo && !pagosTrans && !pagosTarjeta ? 'cómo cobras' : null,
    semanal.every((dia) => dia.cerrado) ? 'los días que abres' : null,
    telefono && !isCompletePhone(telefono) ? 'el número completo' : null,
    abrioEn && !isOpeningYear(abrioEn) ? 'el año en que abriste' : null,
    pagosTrans && cuenta && !accountIsValid(cuenta) ? 'la cuenta completa' : null,
    pagosTrans && cuenta && titular.trim().length < 2 ? 'a nombre de quién' : null,
  ].filter((item): item is string => !!item);
  const missingLabel = missing.length
    ? `${missing.length > 1 || missing[0].startsWith('los ') ? 'Faltan' : 'Falta'} ${missing.length > 1 ? `${missing.slice(0, -1).join(', ')} y ${missing[missing.length - 1]}` : missing[0]}`
    : null;
  const isDirty =
    nombre !== savedValues.nombre ||
    descripcion !== savedValues.descripcion ||
    ubicacion !== savedValues.ubicacion ||
    semanalJSON !== savedValues.horarioJSON ||
    pagosEfectivo !== savedValues.pagosEfectivo ||
    pagosTrans !== savedValues.pagosTrans ||
    pagosTarjeta !== savedValues.pagosTarjeta ||
    tipoNegocio !== savedValues.tipoNegocio ||
    telefono !== savedValues.telefono ||
    whatsapp !== savedValues.whatsapp ||
    abrioEn !== savedValues.abrioEn ||
    cuenta !== savedValues.cuenta ||
    titular !== savedValues.titular;
  useEffect(() => { if (isDirty) setSavedFlash(false); }, [isDirty]);
  useEffect(() => { setNameError(null); }, [nombre]);

  const aplicarHora = useCallback((campo: 'abre' | 'cierra', value: string) => {
    const target = new Set(seleccion);
    setSemanal((prev) => prev.map((dia) =>
      target.has(dia.dia) ? { ...dia, cerrado: false, [campo]: value } : dia
    ));
  }, [seleccion]);

  const toggleCerrado = useCallback(() => {
    const target = new Set(seleccion);
    setSemanal((prev) => prev.map((dia) =>
      target.has(dia.dia)
        ? dia.cerrado
          ? { ...dia, cerrado: false, abre: '08:00', cierra: '16:00' }
          : { ...dia, cerrado: true, abre: null, cierra: null }
        : dia
    ));
  }, [seleccion]);

  const aplicarATodos = useCallback(() => {
    if (!diaActivo) return;
    setSemanal((prev) => prev.map((dia) => ({
      ...dia,
      cerrado: diaActivo.cerrado,
      abre: diaActivo.abre,
      cierra: diaActivo.cierra,
    })));
  }, [diaActivo]);

  const toggleDia = useCallback((dia: number) => {
    setShowApertura(false);
    setShowCierre(false);
    setSeleccion((prev) => prev[0] === dia ? [] : [dia]);
  }, []);

  const markPerfilHintDone = useCallback(() => {
    markHintSeen('fondero_perfil');
    setShowPerfilHint(false);
  }, []);

  useFocusEffect(useCallback(() => {
    shouldShowHint('fondero_perfil').then((show) => {
      if (!show) return;
      const name = getFonditaName();
      if (!name || name === 'Mi Fondita' || name === 'La Fondita') setShowPerfilHint(true);
    });
  }, []));

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        const user = sessionData.session?.user;
        if (!active) return;

        if (!user?.email) {
          if (sessionError || !__DEV__) throw sessionError ?? new Error('Sin sesión');
          let fallbackId: string | null = getFonditaId();
          if (!fallbackId) fallbackId = await AsyncStorage.getItem(FONDITA_ID_KEY);
          if (fallbackId && active) fonditaIdRef.current = fallbackId;
          return;
        }

        setEmail(user.email);

        // El suyo o el del equipo donde está (lib/team.ts).
        const businessId = await myBusinessId(user.id);
        const selectResult = businessId
          ? await supabase.from('negocios').select(FONDITA_SELECT).eq('id', businessId).maybeSingle()
          : { data: null, error: null };

        if (selectResult.error) throw selectResult.error;
        if (!active) return;

        let fondita = selectResult.data;

        if (!fondita) {
          const insertResult = await supabase
            .from('negocios')
            .insert({ owner_id: user.id, nombre: '' })
            .select(FONDITA_SELECT)
            .single();
          fondita = insertResult.data;
          if (insertResult.error) throw insertResult.error;
        }

        if (!fondita || !active) return;

        fonditaIdRef.current = fondita.id;
        setFonditaId(fondita.id);
        // La foto del lugar va aparte: si el servidor todavía no tiene la
        // columna (migración 20261109090000), lo demás carga igual.
        const photo = await supabase.from('negocios').select('foto_url').eq('id', fondita.id).maybeSingle();
        checkRead(photo.error);
        if (!photo.error && active) setFotoUrl((photo.data as { foto_url?: string | null } | null)?.foto_url ?? null);
        // El logo también (28 nov): solo sale en el recuadro de las listas.
        const logo = await supabase.from('negocios').select('logo_url').eq('id', fondita.id).maybeSingle();
        checkRead(logo.error);
        if (!logo.error && active) {
          const url = (logo.data as { logo_url?: string | null } | null)?.logo_url;
          setLogoUrl(isBusinessLogoUrl(url) ? url : null);
        }
        // El número también va aparte (migración 20261114090000).
        const contact = await supabase.from('negocios').select('contacto_telefono, contacto_whatsapp').eq('id', fondita.id).maybeSingle();
        checkRead(contact.error);
        const contactRow = contact.error ? null : contact.data as { contacto_telefono?: string | null; contacto_whatsapp?: boolean | null } | null;
        const nextTelefono = contactRow?.contacto_telefono ?? '';
        const nextWhatsapp = !!contactRow?.contacto_whatsapp;
        if (active) { setTelefono(nextTelefono); setWhatsapp(nextWhatsapp); }
        // La cuenta para transferencias y la calle de quien vende a domicilio no se leen de la
        // tabla: solo su equipo las pide (20261228150000). Si no llegan, se quedan vacías.
        const secret = await supabase.rpc('negocio_datos_privados', { target: fondita.id });
        checkRead(secret.error);
        const secretRow = secret.error ? null : (secret.data as { direccion?: string | null; transfer_cuenta?: string | null; transfer_titular?: string | null }[] | null)?.[0];
        const nextCuenta = secretRow?.transfer_cuenta ?? '';
        const nextTitular = secretRow?.transfer_titular ?? '';
        if (active) { setCuenta(nextCuenta); setTitular(nextTitular); }
        // Colonia y año (20261204090000): si aún no existen, se quedan vacíos.
        const origin = await supabase.from('negocios').select('colonia, abrio_en').eq('id', fondita.id).maybeSingle();
        checkRead(origin.error);
        const originRow = origin.error ? null : origin.data as { colonia?: string | null; abrio_en?: number | null } | null;
        const nextAbrioEn = originRow?.abrio_en ? String(originRow.abrio_en) : '';
        if (active) { setAbrioEn(nextAbrioEn); setColonia(originRow?.colonia?.trim() || null); }

        const nextNombre = fondita.nombre ?? getFonditaName();
        const nextDescripcion = fondita.descripcion ?? getFonditaDescription();
        const nextUbicacion = fondita.direccion ?? secretRow?.direccion ?? getFonditaDireccion();
        const horario = fondita.horario ?? '';
        const nextPagosEfectivo = fondita.pagos_efectivo ?? false;
        const nextPagosTrans = fondita.pagos_transferencia ?? false;
        const nextPagosTarjeta = fondita.pagos_tarjeta ?? false;
        const nextTipoNegocio = (fondita as any).tipo_negocio ?? 'otro';
        const nextSemanal = deserialize((fondita as any).horario_semanal)
          ?? migrarStringLegacy(horario)
          ?? horarioDefault();

        setNombre(nextNombre);
        setFonditaName(nextNombre);
        setDescripcion(nextDescripcion);
        setFonditaDescription(nextDescripcion);
        setUbicacion(nextUbicacion);
        setFonditaDireccion(nextUbicacion);
        setFonditaHorario(horario);
        setTipoNegocio(nextTipoNegocio);
        setTipoNegocioState(nextTipoNegocio);
        setSemanal(nextSemanal);
        setFonditaHorarioSemanal(nextSemanal);
        setSeleccion([]);

        setPagosEfectivoState(nextPagosEfectivo);
        setPagosEfectivo(nextPagosEfectivo);
        setPagosTransState(nextPagosTrans);
        setPagosTrans(nextPagosTrans);
        setPagosTarjetaState(nextPagosTarjeta);
        setPagosTarjeta(nextPagosTarjeta);
        setSavedValues({
          nombre: nextNombre,
          descripcion: nextDescripcion,
          ubicacion: nextUbicacion,
          horarioJSON: JSON.stringify(serialize(nextSemanal)),
          pagosEfectivo: nextPagosEfectivo,
          pagosTrans: nextPagosTrans,
          pagosTarjeta: nextPagosTarjeta,
          tipoNegocio: nextTipoNegocio,
          telefono: nextTelefono,
          whatsapp: nextWhatsapp,
          abrioEn: nextAbrioEn,
          cuenta: nextCuenta,
          titular: nextTitular,
        });

        const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
        const { data: changes } = await supabase.from('negocio_name_history').select('changed_at')
          .eq('negocio_id', fondita.id).gte('changed_at', since);
        if (active) {
          const recent = (changes ?? []).map((row: any) => row.changed_at as string);
          setNameChanges(recent);
          setNameLockedUntil(nameLockEnd(recent));
        }
        if (fondita.latitude != null && fondita.longitude != null) setLocationSaved(true);
      } catch {
        if (active) setLoadFailed(true);
      } finally {
        if (active) setReady(true);
      }
    };

    init();
    return () => { active = false; };
  }, [attempt]);

  // Con cambios sin guardar, la pantalla pregunta antes de salir (app/perfil-editar.tsx).
  const handleBack = useCallback(() => { router.back(); }, []);

  const handleSaveAll = useCallback(async () => {
    if (isSaving || missing.length || !ready || loadFailed) return;
    setIsSaving(true);
    try {
      const fonditaId = fonditaIdRef.current;
      const newSaved = { ...savedValues };
      const payload: Record<string, unknown> = {};
      // Como Instagram y Google Maps, dos negocios pueden llamarse igual; la
      // colonia y la distancia los distinguen en el mapa.
      if (nombre !== savedValues.nombre) {
        payload.nombre = nombre.trim();
        newSaved.nombre = nombre.trim();
      }

      if (descripcion !== savedValues.descripcion) {
        payload.descripcion = descripcion.trim();
        newSaved.descripcion = descripcion.trim();
      }
      if (ubicacion !== savedValues.ubicacion) {
        payload.direccion = ubicacion.trim();
        newSaved.ubicacion = ubicacion.trim();
      }
      if (semanalJSON !== savedValues.horarioJSON) {
        payload.horario_semanal = serialize(semanal);
        payload.horario = horarioResumen;
        newSaved.horarioJSON = semanalJSON;
      }
      if (pagosEfectivo !== savedValues.pagosEfectivo) {
        payload.pagos_efectivo = pagosEfectivo;
        newSaved.pagosEfectivo = pagosEfectivo;
      }
      if (pagosTrans !== savedValues.pagosTrans) {
        payload.pagos_transferencia = pagosTrans;
        newSaved.pagosTrans = pagosTrans;
      }
      if (pagosTarjeta !== savedValues.pagosTarjeta) {
        payload.pagos_tarjeta = pagosTarjeta;
        newSaved.pagosTarjeta = pagosTarjeta;
      }
      if (tipoNegocio !== savedValues.tipoNegocio) {
        payload.tipo_negocio = tipoNegocio;
        newSaved.tipoNegocio = tipoNegocio;
      }
      if (telefono !== savedValues.telefono || whatsapp !== savedValues.whatsapp) {
        payload.contacto_telefono = telefono || null;
        // Sin número no hay WhatsApp que abrir.
        payload.contacto_whatsapp = !!telefono && whatsapp;
        newSaved.telefono = telefono;
        newSaved.whatsapp = !!telefono && whatsapp;
        if (!telefono) setWhatsapp(false);
      }
      if (abrioEn !== savedValues.abrioEn) {
        payload.abrio_en = abrioEn ? Number(abrioEn) : null;
        newSaved.abrioEn = abrioEn;
      }
      if (cuenta !== savedValues.cuenta || titular !== savedValues.titular) {
        payload.transfer_cuenta = cuenta || null;
        payload.transfer_titular = cuenta ? titular.trim() || null : null;
        newSaved.cuenta = cuenta;
        newSaved.titular = cuenta ? titular : '';
        if (!cuenta) setTitular('');
      }

      if (Object.keys(payload).length > 0) {
        if (!fonditaId && !__DEV__) throw new Error('No hay un negocio activo.');
        if (fonditaId) {
          const { error } = await supabase.from('negocios').update(payload).eq('id', fonditaId).select('id').single();
          if (error && isNameChangeLimited(error)) {
            setNameError(NAME_CHANGE_LIMIT_MESSAGE);
            return;
          }
          if (error && isReservedName(error)) {
            setNameError(RESERVED_NAME_MESSAGE);
            return;
          }
          if (error) throw error;
        }
        if ('nombre' in payload) {
          setFonditaName(nombre.trim());
          setNombre(nombre.trim());
          const recent = [...nameChanges, new Date().toISOString()];
          setNameChanges(recent);
          setNameLockedUntil(nameLockEnd(recent));
        }
        if ('descripcion' in payload) setFonditaDescription(descripcion.trim());
        if ('direccion' in payload) setFonditaDireccion(ubicacion.trim());
        if ('horario_semanal' in payload) {
          setFonditaHorarioSemanal(semanal);
          setFonditaHorario(horarioResumen);
        }
        if ('pagos_efectivo' in payload) setPagosEfectivo(pagosEfectivo);
        if ('pagos_transferencia' in payload) setPagosTrans(pagosTrans);
        if ('pagos_tarjeta' in payload) setPagosTarjeta(pagosTarjeta);
        if ('tipo_negocio' in payload) setTipoNegocio(tipoNegocio);
      }

      setSavedValues(newSaved);
      if (!Object.keys(payload).length) return;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // «Guardado» se queda hasta que la persona vuelve a editar, no se va solo.
      setSavedFlash(true);
    } catch (error) {
      Alert.alert(noWidow('No pudimos guardar los cambios'), noWidow(writeErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez. Tus cambios siguen aquí.')));
    } finally {
      setIsSaving(false);
    }
  }, [
    descripcion,
    horarioResumen,
    isSaving,
    missing.length,
    ready,
    loadFailed,
    nameChanges,
    nombre,
    pagosEfectivo,
    pagosTarjeta,
    pagosTrans,
    savedValues,
    semanal,
    semanalJSON,
    telefono,
    tipoNegocio,
    ubicacion,
    whatsapp,
    abrioEn,
    cuenta,
    titular,
  ]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutAccount();
      router.replace('/');
    } catch {
      Alert.alert(noWidow('No pudimos cerrar sesión'), noWidow('Inténtalo otra vez. Tus datos siguen guardados.'));
    }
  }, []);

  const handleMarkLocation = useCallback(async () => {
    const fonditaId = fonditaIdRef.current;
    if (!fonditaId) {
      Alert.alert('Guarda tu perfil primero');
      return;
    }
    setIsSavingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Sin permiso de ubicación', 'Activa la ubicación en Ajustes para aparecer en el mapa.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      // La colonia del punto, sin la calle: la ficha de quien vende a domicilio
      // dice solo esto. Si el teléfono no la sabe, se guarda el punto igual.
      const place = await Location.reverseGeocodeAsync({ latitude, longitude }).then((list) => list[0]).catch(() => null);
      const nextColonia = place?.district?.trim() || null;
      const { error } = await supabase.from('negocios').update({ latitude, longitude, ...(nextColonia ? { colonia: nextColonia } : {}) }).eq('id', fonditaId);
      if (error) throw error;
      if (nextColonia) setColonia(nextColonia);
      setLocationSaved(true);
    } catch {
      Alert.alert('Error', 'No pudimos guardar la ubicación. Intenta otra vez.');
    } finally {
      setIsSavingLocation(false);
    }
  }, []);

  return {
    fotoUrl,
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
    negocioId: fonditaIdRef.current,
    apertura,
    aplicarATodos,
    aplicarHora,
    cierre,
    descripcion,
    diaActivo,
    email,
    handleBack,
    handleMarkLocation,
    handleSaveAll,
    handleSignOut,
    isDirty,
    missing,
    missingLabel,
    nameError,
    nameLockedUntil,
    isSaving,
    savedFlash,
    isSavingLocation,
    locationSaved,
    markPerfilHintDone,
    nombre,
    pagosEfectivo,
    pagosTarjeta,
    pagosTrans,
    tipoNegocio,
    ready,
    loadFailed,
    retryLoad,
    seleccion,
    semanal,
    setSemanal,
    setDescripcion,
    setNombre,
    setPagosEfectivoState,
    setPagosTarjetaState,
    setPagosTransState,
    setTipoNegocioState,
    setShowApertura,
    setShowCierre,
    setUbicacion,
    showApertura,
    showCierre,
    showPerfilHint,
    toggleCerrado,
    toggleDia,
    ubicacion,
  };
}
