import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Stack, useLocalSearchParams } from 'expo-router';
import { goBack } from '@/lib/navigation';
import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { TextButton } from '@/components/text-button';
import { DayDots } from '@/components/choice';
import { Field } from '@/components/field';
import { NavBar } from '@/components/nav-bar';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { FormShape } from '@/components/placeholder';
import { FadeScrollView } from '@/components/top-content-fade';
import { deletePunto, loadWhereTheySell, savePunto } from '@/lib/business-places';
import { newId } from '@/lib/request-id';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { getFonditaId } from '@/lib/user-store';

// Una sucursal o un día de tianguis (2026-11-21, lib/puntos.ts), como una
// dirección en Contactos: nombre, dirección, los días (solo tianguis) y el
// punto en el mapa, que se marca estando ahí o buscando la dirección.
export default function PuntoEditarScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; tipo?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const dia = params.tipo === 'dia';
  const negocioId = getFonditaId();

  const [loading, setLoading] = useState(!!id);
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [dias, setDias] = useState<number[]>([]);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState<'gps' | 'search' | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const busy = useRef(false);
  // El id de una alta nueva: el mismo al volver a tocar «Guardar».
  const draftId = useRef(newId());
  // Lo que no cargó no se enseña como formulario vacío: se reintenta.
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!id || !negocioId) return;
    let active = true;
    loadWhereTheySell(negocioId).then((where) => {
      if (!active) return;
      const punto = where.puntos.find((item) => item.id === id);
      if (punto) {
        setNombre(punto.nombre);
        setDireccion(punto.direccion ?? '');
        setDias(punto.dias ?? []);
        setCoords({ latitude: punto.latitude, longitude: punto.longitude });
      }
      setFailed(false);
      setLoading(false);
    }).catch(() => { if (active) { setFailed(true); setLoading(false); } });
    return () => { active = false; };
  }, [id, negocioId, tries]);

  const markHere = async () => {
    setLocating('gps');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(noWidow('Sin permiso de ubicación'), noWidow('Activa la ubicación en Ajustes, o busca la dirección.'));
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude });
    } catch {
      Alert.alert(noWidow('No pudimos ubicarte'), noWidow('Inténtalo otra vez o busca la dirección.'));
    } finally {
      setLocating(null);
    }
  };
  const searchAddress = async () => {
    if (!direccion.trim()) {
      Alert.alert(noWidow('Escribe la dirección'), noWidow('Calle, número y colonia; o márcalo estando ahí.'));
      return;
    }
    setLocating('search');
    try {
      const [found] = await Location.geocodeAsync(`${direccion.trim()}, Ciudad de México, México`);
      if (!found) throw new Error('not found');
      setCoords({ latitude: found.latitude, longitude: found.longitude });
    } catch {
      Alert.alert(noWidow('No encontramos esa dirección'), noWidow('Revisa la calle y la colonia, o márcalo estando ahí.'));
    } finally {
      setLocating(null);
    }
  };
  const toggleDay = (day: number) => setDias((current) => (current.includes(day) ? current.filter((item) => item !== day) : [...current, day]));

  const missing = [
    !nombre.trim() ? 'el nombre' : null,
    dia && !dias.length ? 'los días' : null,
    !coords ? 'el lugar en el mapa' : null,
  ].filter((item): item is string => !!item);
  const blockedBy = missing.length ? `Falta ${missing.length > 1 ? `${missing.slice(0, -1).join(', ')} y ${missing[missing.length - 1]}` : missing[0]}` : null;

  const save = async () => {
    if (!negocioId || !coords || blockedBy || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await savePunto(negocioId, { id, nombre, direccion, latitude: coords.latitude, longitude: coords.longitude, ...(dia ? { dias } : {}) }, draftId.current);
      goBack('/mi-patio');
    } catch (error) {
      const rejected = error instanceof Error && /CONTENT_REJECTED/.test(error.message);
      Alert.alert(noWidow('No se guardó'), noWidow(rejected ? 'Patio no permite insultos ni lenguaje ofensivo.' : 'Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  const remove = () => {
    if (!id) return;
    Alert.alert(noWidow(dia ? '¿Eliminar este lugar?' : '¿Eliminar esta sucursal?'), noWidow('Deja de verse en tu ficha y en el mapa.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          if (busy.current) return;
          busy.current = true;
          setRemoving(true);
          deletePunto(id).then(() => goBack('/mi-patio'))
            .catch(() => Alert.alert(noWidow('No se eliminó'), noWidow('Revisa tu conexión e inténtalo otra vez.')))
            .finally(() => { busy.current = false; setRemoving(false); });
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={[s.root, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <View style={s.fill}>
      {loading ? (
        <View style={s.belowNav}><Loading label="Cargando el lugar" shape={<FormShape title fields={3} />} style={s.content} /></View>
      ) : failed ? (
        <View style={[s.failed, s.belowNav, { paddingBottom: insets.bottom }]}>
          <LoadError title={dia ? 'No pudimos cargar este lugar' : 'No pudimos cargar esta sucursal'} onRetry={() => { setLoading(true); setFailed(false); setTries((value) => value + 1); }} />
        </View>
      ) : (
        <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.title} accessibilityRole="header">{noWidow(id ? (dia ? 'Lugar' : 'Sucursal') : dia ? 'Agregar lugar' : 'Agregar sucursal')}</Text>
          <Text style={s.help}>{noWidow(dia ? 'Dónde te encuentran esos días. Ese día, tu pin del mapa se pone aquí.' : 'Otro lugar donde vendes lo mismo. Sale en el mapa y en tu ficha.')}</Text>

          <Group padded>
            <Field
              first
              label="Nombre"
              value={nombre}
              onChangeText={(value) => setNombre(value.slice(0, 60))}
              placeholder={dia ? 'Tianguis de la Portales' : 'Sucursal Roma'}
              autoCapitalize="sentences"
              returnKeyType="next"
            />
            <Field
              label="Dirección"
              value={direccion}
              onChangeText={(value) => setDireccion(value.slice(0, 200))}
              placeholder="Calle y colonia"
              autoCapitalize="sentences"
              returnKeyType="search"
              onSubmitEditing={() => { void searchAddress(); }}
            />
          </Group>

          {dia && (
            <>
              <GroupLabel>Días</GroupLabel>
              <DayDots days={dias} onToggle={toggleDay} />
            </>
          )}

          <GroupLabel>En el mapa</GroupLabel>
          <Group>
            <Row lead={<IconTile icon="navigate-outline" />} title={locating === 'gps' ? 'Ubicando…' : 'Marcar donde estoy'} onPress={() => { void markHere(); }} disabled={!!locating} accessibilityLabel="Marcar donde estoy" />
            <Row lead={<IconTile icon="search-outline" />} title={locating === 'search' ? 'Buscando…' : 'Buscar la dirección'} onPress={() => { void searchAddress(); }} disabled={!!locating} accessibilityLabel="Buscar la dirección" />
          </Group>
          <View style={s.status} accessibilityLiveRegion="polite">
            <Ionicons name={coords ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={coords ? theme.accent : theme.textMute} />
            <Text style={s.statusText}>{noWidow(coords ? 'Marcado en el mapa' : 'Todavía no está en el mapa')}</Text>
          </View>

          {!!id && (
            <TextButton label={dia ? 'Eliminar este lugar' : 'Eliminar esta sucursal'} tone="danger" onPress={remove} disabled={saving || removing} style={s.delete} />
          )}
        </FadeScrollView>
      )}
      <NavBar floating onBack={() => goBack('/mi-patio')} />
      </View>
      {!loading && !failed && (
        <ActionBar>
          <Button label={blockedBy ?? 'Guardar'} busy={saving} disabled={!!blockedBy || removing} onPress={() => { void save(); }} />
        </ActionBar>
      )}
      </BackLight>
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    fill: { flex: 1 },
    belowNav: { paddingTop: Layout.nav },
    content: { paddingHorizontal: Layout.screen, paddingTop: 4, paddingBottom: Layout.section },
    // Mientras carga, el espacio de la lista: la barra de abajo se queda abajo.
    failed: { flex: 1, justifyContent: 'center', paddingHorizontal: Layout.screen },
    title: { ...Type.title, color: t.text },
    help: { ...Type.body, marginTop: 8, marginBottom: 16, color: t.textSecondary },
    status: { marginTop: 8, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', gap: 8 },
    statusText: { fontSize: 13, lineHeight: 18, color: t.textSecondary },
    delete: { marginTop: 32, alignItems: 'flex-start' },
  });
}
