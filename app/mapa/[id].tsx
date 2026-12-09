import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { GlassIconButton } from '@/components/glass-button';
import { LoadError } from '@/components/load-error';
import { PlaceDrop, SpotMark } from '@/components/place-marks';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { openDirections } from '@/lib/directions';
import { distanceKm } from '@/lib/geo';
import { MAP_STYLE_DARK, MAP_STYLE_LIGHT } from '@/lib/map-style';
import { fetchFonditaById, getPatioById, type Patio } from '@/lib/patios';
import { bigMapPoints, mainMark, markMeta, placeMarks, rememberedPlace, type PlaceMark } from '@/lib/place-map';
import { regionFor, type Coordinates } from '@/lib/puntos';
import { Layout, Type, useTheme, type Theme } from '@/lib/theme';
import { minutesLabel, minutesSpoken, preferredMode, travelMinutes, type TravelMode } from '@/lib/travel';
import { noWidow } from '@/lib/typography';
import { useKnownLocation } from '@/lib/use-known-location';

// El mapa de un lugar, en grande y dentro de Patio (Parco, 5 dic 2026: «tener nuestro propio
// mapa en la aplicación»). Se abre al tocar el mapita de la ficha: pantalla completa, sin
// tarjeta que sube; tu punto azul y el lugar (la gota) o, en un tianguis, todos sus lugares
// (hoy en acento, los otros días en gris con su día). Abajo, una barra fija con el nombre,
// a pie o en auto con sus minutos, y «Cómo llegar», la única acción en acento: abre Mapas
// ya con la ruta. Se mueve y se acerca con los dedos; «‹» regresa a la ficha.
// Los minutos son estimados (lib/travel.ts) hasta tener las rutas de Apple Maps.

export default function PlaceMapScreen() {
  return <PushScreen><PlaceMap /></PushScreen>;
}

const MODES: { mode: TravelMode; icon: 'walk' | 'car'; spoken: string }[] = [
  { mode: 'walk', icon: 'walk', spoken: 'A pie' },
  { mode: 'car', icon: 'car', spoken: 'En auto' },
];

function PlaceMap() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const back = usePushBack();
  const [patio, setPatio] = useState<Patio | null>(() => rememberedPlace(id) ?? getPatioById(id));
  const [failed, setFailed] = useState(false);
  const [here] = useKnownLocation();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [mode, setMode] = useState<TravelMode | null>(null);
  const [barHeight, setBarHeight] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<MapView>(null);
  // Si la persona ya movió el mapa, no se vuelve a acomodar solo (como Apple Maps).
  const moved = useRef(false);

  const load = useCallback(() => {
    if (!id) { setFailed(true); return; }
    setFailed(false);
    fetchFonditaById(id).then((found) => { if (found) setPatio(found); else setFailed(true); }).catch(() => setFailed(true));
  }, [id]);
  useEffect(() => { if (!patio) load(); }, [patio, load]);

  const weekday = new Date().getDay();
  const marks = useMemo(() => (patio ? placeMarks(patio, weekday) : []), [patio, weekday]);
  const target = useMemo(
    () => marks.find((mark) => mark.key === selectedKey) ?? (patio ? mainMark(patio, marks, weekday) : null),
    [marks, patio, selectedKey, weekday],
  );
  const km = here && target ? distanceKm(here, target) : null;
  const travel: TravelMode = mode ?? (km !== null ? preferredMode(km) : 'car');
  const points = useMemo(() => bigMapPoints(here, marks, target), [here, marks, target]);

  // Lo que tapan la barra de arriba y la de abajo no cuenta como mapa.
  const top = insets.top + Layout.nav;
  const regionAround = useCallback((point: Coordinates) => {
    const delta = 0.008;
    const shift = ((barHeight - top) / 2 / height) * delta;
    return { latitude: point.latitude - shift, longitude: point.longitude, latitudeDelta: delta, longitudeDelta: delta };
  }, [barHeight, height, top]);

  useEffect(() => {
    if (!mapReady || !barHeight || moved.current || !points.length) return;
    if (points.length === 1) {
      mapRef.current?.animateToRegion(regionAround(points[0]), 0);
      return;
    }
    mapRef.current?.fitToCoordinates(points, {
      edgePadding: { top: top + Layout.section, right: Layout.end + Layout.screen, bottom: barHeight + Layout.section, left: Layout.end + Layout.screen },
      animated: false,
    });
  }, [barHeight, mapReady, points, regionAround, top]);

  if (!patio) {
    return (
      <View style={[s.root, s.center, { paddingTop: top }]}>
        <View style={[s.back, { top: insets.top + (Layout.nav - Layout.touchTarget) / 2 }]}>
          <GlassIconButton icon="chevron-back" size={Layout.touchTarget} accessibilityLabel="Volver" onPress={() => back?.()} />
        </View>
        {failed && <LoadError title="No pudimos cargar el mapa" onRetry={load} />}
      </View>
    );
  }

  const meta = target ? markMeta(patio, target) : '';
  const initialRegion = regionFor(points) ?? undefined;
  const markLabel = (mark: PlaceMark) => (mark.kind === 'spot'
    ? `${mark.title}, ${mark.today ? 'hoy' : mark.days || 'otro día'}`
    : mark.main ? patio.name : mark.title);

  return (
    <View style={s.root}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        customMapStyle={theme.isDark ? MAP_STYLE_DARK : MAP_STYLE_LIGHT}
        mapType="mutedStandard"
        pitchEnabled={false}
        showsBuildings={false}
        showsCompass={false}
        showsPointsOfInterest={false}
        showsTraffic={false}
        showsUserLocation={!!here}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        userInterfaceStyle={theme.isDark ? 'dark' : 'light'}
        onMapReady={() => setMapReady(true)}
        onPanDrag={() => { moved.current = true; }}>
        {marks.map((mark) => (
          <Marker
            key={mark.key}
            coordinate={{ latitude: mark.latitude, longitude: mark.longitude }}
            tracksViewChanges={false}
            zIndex={mark.kind === 'spot' ? (mark.today ? 2 : 1) : mark.main ? 2 : 1}
            accessibilityLabel={markLabel(mark)}
            onPress={() => setSelectedKey(mark.key)}>
            {mark.kind === 'spot'
              ? <SpotMark today={!!mark.today} days={mark.today ? undefined : mark.days} />
              : <PlaceDrop category={patio.categories[0] ?? 'Fondita'} />}
          </Marker>
        ))}
      </MapView>

      <View style={[s.back, { top: insets.top + (Layout.nav - Layout.touchTarget) / 2 }]}>
        <GlassIconButton icon="chevron-back" size={Layout.touchTarget} accessibilityLabel="Volver" onPress={() => back?.()} />
      </View>

      <View style={[s.bar, { paddingBottom: insets.bottom + Layout.screen }]} onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)}>
        <Text style={s.name} accessibilityRole="header" allowFontScaling={true}>{noWidow(patio.name)}</Text>
        {!!meta && <Text style={s.meta} allowFontScaling={true}>{noWidow(meta)}</Text>}
        {km !== null && (
          <View style={s.modes} accessibilityRole="radiogroup">
            {MODES.map((item) => {
              const minutes = travelMinutes(km, item.mode);
              return (
                <Chip
                  key={item.mode}
                  icon={item.icon}
                  label={minutesLabel(minutes)}
                  selected={travel === item.mode}
                  onPress={() => setMode(item.mode)}
                  accessibilityLabel={`${item.spoken}, ${minutesSpoken(minutes)}`}
                />
              );
            })}
          </View>
        )}
        <Button
          label="Cómo llegar"
          icon="navigate"
          disabled={!target}
          onPress={() => { if (target) openDirections(target, travel); }}
          accessibilityHint={`Abre Mapas con la ruta ${travel === 'walk' ? 'a pie' : 'en auto'}`}
          style={s.go}
        />
      </View>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.isDark ? '#191A1B' : '#D8D6D0' },
    center: { alignItems: 'center', justifyContent: 'center' },
    back: { position: 'absolute', left: Layout.navSide },
    // Barra fija: su orilla lleva un filo, como toda barra fija.
    bar: {
      position: 'absolute', left: 0, right: 0, bottom: 0,
      paddingTop: Layout.screen, paddingHorizontal: Layout.screen,
      backgroundColor: t.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border,
    },
    name: { ...Type.headline, color: t.text },
    meta: { ...Type.note, marginTop: 2, color: t.textSecondary },
    modes: { flexDirection: 'row', gap: 8, marginTop: Layout.inset },
    go: { marginTop: Layout.inset },
  });
}
