import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { DayDots } from '@/components/choice';
import { Field } from '@/components/field';
import { NavBar } from '@/components/nav-bar';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { deletePunto, loadWhereTheySell, savePunto } from '@/lib/business-places';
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
      setLoading(false);
    }).catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, negocioId]);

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
    if (!negocioId || !coords || blockedBy || saving) return;
    setSaving(true);
    try {
      await savePunto(negocioId, { id, nombre, direccion, latitude: coords.latitude, longitude: coords.longitude, ...(dia ? { dias } : {}) });
      router.back();
    } catch (error) {
      const rejected = error instanceof Error && /CONTENT_REJECTED/.test(error.message);
      Alert.alert(noWidow('No se guardó'), noWidow(rejected ? 'Patio no permite insultos ni lenguaje ofensivo.' : 'Revisa tu conexión e inténtalo otra vez.'));
    } finally {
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
          deletePunto(id).then(() => router.back()).catch(() => Alert.alert(noWidow('No se eliminó'), noWidow('Revisa tu conexión e inténtalo otra vez.')));
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar style={{ marginTop: insets.top }} onBack={() => router.back()} />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 48 }} color={theme.textSecondary} accessibilityLabel="Cargando" />
      ) : (
        <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.floor }]} keyboardShouldPersistTaps="handled">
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
            <Row lead={<IconTile icon="navigate-outline" color={theme.accent} />} title={locating === 'gps' ? 'Ubicando…' : 'Marcar donde estoy'} onPress={() => { void markHere(); }} disabled={!!locating} accessibilityLabel="Marcar donde estoy" />
            <Row lead={<IconTile icon="search-outline" color={theme.accent} />} title={locating === 'search' ? 'Buscando…' : 'Buscar la dirección'} onPress={() => { void searchAddress(); }} disabled={!!locating} accessibilityLabel="Buscar la dirección" />
          </Group>
          <View style={s.status} accessibilityLiveRegion="polite">
            <Ionicons name={coords ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={coords ? theme.accent : theme.textMute} />
            <Text style={s.statusText}>{noWidow(coords ? 'Marcado en el mapa' : 'Todavía no está en el mapa')}</Text>
          </View>

          {!!id && (
            <TouchableOpacity style={s.delete} onPress={remove} activeOpacity={0.7} accessibilityRole="button">
              <Text style={s.deleteText}>{dia ? 'Eliminar este lugar' : 'Eliminar esta sucursal'}</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}
      <View style={[s.ctaWrap, { paddingBottom: insets.bottom + 16 }]}>
        <Button label={blockedBy ?? 'Guardar'} busy={saving} disabled={!!blockedBy} onPress={() => { void save(); }} />
      </View>
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
    title: { ...Type.title, color: t.text },
    help: { ...Type.body, marginTop: 8, marginBottom: 16, color: t.textSecondary },
    status: { marginTop: 8, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', gap: 8 },
    statusText: { fontSize: 13, lineHeight: 18, color: t.textSecondary },
    delete: { marginTop: 32, minHeight: 44, justifyContent: 'center' },
    deleteText: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: t.danger },
    ctaWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: Layout.screen, paddingTop: 12, backgroundColor: t.bg },
  });
}
