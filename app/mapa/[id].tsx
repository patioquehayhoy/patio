import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { GlassIconButton } from '@/components/glass-button';
import { LoadError } from '@/components/load-error';
import { DROP_HEIGHT, DROP_PIN, DropPin, SpotMark } from '@/components/place-marks';
import { PushScreen, usePushBack } from '@/components/push-screen';
import { openDirections } from '@/lib/directions';
import { distanceKm, formatDistance } from '@/lib/geo';
import { MAP_STYLE_DARK, MAP_STYLE_LIGHT } from '@/lib/map-style';
import { fetchFonditaById, getPatioById, type Patio } from '@/lib/patios';
import {
  bigMapPoints, frameOf, frameVisible, leaveBranch, mainMark, markMeta, markTitle, placeMarks, rememberedPlace, type PlaceMark,
} from '@/lib/place-map';
import { regionFor } from '@/lib/puntos';
import { useRoute, type Route } from '@/lib/route';
import { Layout, Type, useTheme, type Theme } from '@/lib/theme';
import { minutesLabel, minutesSpoken, preferredMode, routeMinutes, travelMinutes, type TravelMode } from '@/lib/travel';
import { noWidow } from '@/lib/typography';
import { useKnownLocation } from '@/lib/use-known-location';

// El mapa de un lugar, en grande y dentro de Patio (Parco, 5 dic 2026: «tener nuestro propio
// mapa en la aplicación»). Se abre al tocar el mapita de la ficha: pantalla completa, sin
// tarjeta que sube; tu punto azul y el lugar (la gota) o, en un tianguis, todos sus lugares
// (hoy en acento, los otros días en gris con su día). Con varias sucursales, aquí se escogen
// (Parco, 13 dic 2026): a la que vas, en naranja y más grande; tocas otra y el nombre, la
// dirección, los minutos y la ruta cambian a esa. Al regresar, la ficha enseña la que dejaste.
// Abajo, una barra fija con el nombre, a pie o en auto con sus minutos, y «Cómo llegar», la
// única acción en acento: abre Mapas para que te guíe con voz. En iPhone, la ruta se dibuja
// aquí mismo y los minutos son los de Apple; donde no la hay, se estiman (lib/route.ts).
// El mapa acaba donde empieza la barra: el logo y el aviso legal de Apple siempre se ven.

export default function PlaceMapScreen() {
  return <PushScreen><PlaceMap /></PushScreen>;
}

const MODES: { mode: TravelMode; icon: 'walk' | 'car'; spoken: string }[] = [
  { mode: 'walk', icon: 'walk', spoken: 'A pie' },
  { mode: 'car', icon: 'car', spoken: 'En auto' },
];

// Google Maps (Android) toma foto de cada marca: al elegirla hay que rehacerla con otra
// llave. El mapa de Apple dibuja la vista viva y cambia sin parpadear.
const SNAPSHOTS = Platform.OS === 'android';

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

function PlaceMap() {
  const params = useLocalSearchParams<{ id: string | string[]; sucursal?: string; elegir?: string }>();
  const id = one(params.id);
  // Desde «Otras sucursales»: se abre con las más cercanas a la vista, para escoger.
  const choosing = one(params.elegir) === '1';
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const back = usePushBack();
  const [patio, setPatio] = useState<Patio | null>(() => rememberedPlace(id) ?? getPatioById(id));
  const [failed, setFailed] = useState(false);
  const [here] = useKnownLocation();
  const [selectedKey, setSelectedKey] = useState<string | null>(one(params.sucursal) ?? null);
  const [mode, setMode] = useState<TravelMode | null>(null);
  const [mapHeight, setMapHeight] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<MapView>(null);
  const region = useRef<Region | null>(null);
  const framed = useRef(false);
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
    () => (patio ? mainMark(patio, marks, weekday, { here, key: selectedKey }) : null),
    [marks, patio, selectedKey, weekday, here],
  );
  const km = here && target ? distanceKm(here, target) : null;
  const travel: TravelMode = mode ?? (km !== null ? preferredMode(km) : 'car');
  const walk = useRoute(here, target, 'walk');
  const car = useRoute(here, target, 'car');
  const route = travel === 'walk' ? walk : car;
  const points = useMemo(() => bigMapPoints(here, marks, target, choosing), [here, marks, target, choosing]);
  // La ruta entera, si estás cerca; de muy lejos se perderían las calles del lugar.
  const near = !!here && points.includes(here);
  const frame = useMemo(() => frameOf(near && route ? [...points, ...route.points] : points), [near, points, route]);

  // La sucursal que queda elegida es la que enseña la ficha al regresar.
  const placeId = patio?.id;
  const branch = target?.kind === 'place' ? target.key : null;
  useEffect(() => { if (placeId && branch) leaveBranch(placeId, branch); }, [placeId, branch]);

  // Al abrir, se acomoda de una vez; después, solo si algo quedó fuera de lo que se ve (tu
  // ubicación que llega, o una ruta más larga), y nunca si la persona ya movió el mapa.
  const top = insets.top + Layout.nav + DROP_HEIGHT;
  useEffect(() => {
    if (!mapReady || !mapHeight || moved.current || !frame) return;
    if (framed.current && region.current && frameVisible(frame, region.current, top / mapHeight)) return;
    const edgePadding = { top: top + 8, right: Layout.end + Layout.screen, bottom: Layout.section, left: Layout.end + Layout.screen };
    const animated = framed.current;
    framed.current = true;
    let active = true;
    const fit = (still: boolean) => { if (active) mapRef.current?.fitToCoordinates(frame, { edgePadding, animated: animated && !still }); };
    if (animated) AccessibilityInfo.isReduceMotionEnabled().then(fit, () => fit(false)); else fit(true);
    return () => { active = false; };
  }, [frame, mapHeight, mapReady, top]);

  const backButton = (
    <View style={[s.back, { top: insets.top + (Layout.nav - Layout.touchTarget) / 2 }]}>
      <GlassIconButton icon="chevron-back" size={Layout.touchTarget} accessibilityLabel="Volver" onPress={() => back?.()} />
    </View>
  );

  if (!patio) {
    return (
      <View style={[s.root, s.center, { paddingTop: insets.top + Layout.nav }]}>
        {backButton}
        {failed && <LoadError title="No pudimos cargar el mapa" onRetry={load} />}
      </View>
    );
  }

  const meta = target ? markMeta(patio, marks, target) : '';
  const minutes = (kind: TravelMode, found: Route | null) => (found ? routeMinutes(found.seconds) : travelMinutes(km ?? 0, kind));
  const branches = marks.filter((mark) => mark.kind === 'place').length > 1;
  const spoken = (mark: PlaceMark) => {
    if (mark.kind === 'spot') return `${mark.title}, ${mark.today ? 'hoy' : mark.days || 'otro día'}`;
    if (!branches) return patio.name;
    return [markTitle(patio, marks, mark), here && `a ${formatDistance(distanceKm(here, mark))}`, mark.key === target?.key && 'elegida'].filter(Boolean).join(', ');
  };
  const choose = (mark: PlaceMark) => {
    if (mark.key === target?.key) return;
    setSelectedKey(mark.key);
    Haptics.selectionAsync().catch(() => {});
    AccessibilityInfo.announceForAccessibility([markTitle(patio, marks, mark), markMeta(patio, marks, mark)].filter(Boolean).join(', '));
  };

  return (
    <View style={s.root}>
      <View style={s.map} onLayout={(event) => setMapHeight(event.nativeEvent.layout.height)}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={regionFor(points) ?? undefined}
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
          onRegionChangeComplete={(next) => { region.current = next; }}
          onPanDrag={() => { moved.current = true; }}>
          {/* A pie, puntos; en auto, línea, como en Apple Maps. */}
          {route && (
            <Polyline
              key={`${travel}-${target?.key}`}
              coordinates={route.points}
              strokeColor={theme.accent}
              strokeWidth={travel === 'walk' ? 6 : 5}
              lineCap="round"
              lineJoin="round"
              lineDashPattern={travel === 'walk' ? [0, 10] : undefined}
            />
          )}
          {marks.map((mark) => {
            const chosen = mark.key === target?.key;
            const drop = mark.kind === 'place';
            return (
              <Marker
                key={SNAPSHOTS && chosen ? `${mark.key}-elegida` : mark.key}
                coordinate={{ latitude: mark.latitude, longitude: mark.longitude }}
                centerOffset={drop ? DROP_PIN.centerOffset : undefined}
                anchor={drop ? DROP_PIN.anchor : { x: 0.5, y: 0.5 }}
                tracksViewChanges={false}
                zIndex={chosen ? 3 : mark.today ? 2 : 1}
                accessibilityLabel={spoken(mark)}
                onPress={() => choose(mark)}>
                {drop
                  ? <DropPin category={patio.categories[0] ?? 'Fondita'} chosen={chosen} />
                  : <SpotMark today={!!mark.today} days={mark.today ? undefined : mark.days} />}
              </Marker>
            );
          })}
        </MapView>
        {backButton}
      </View>

      <View style={[s.bar, { paddingBottom: insets.bottom + Layout.screen }]}>
        <Text style={s.name} accessibilityRole="header" allowFontScaling={true}>{noWidow(markTitle(patio, marks, target))}</Text>
        {!!meta && <Text style={s.meta} allowFontScaling={true}>{noWidow(meta)}</Text>}
        {km !== null && (
          <View style={s.modes} accessibilityRole="radiogroup">
            {MODES.map((item) => {
              const time = minutes(item.mode, item.mode === 'walk' ? walk : car);
              return (
                <Chip
                  key={item.mode}
                  icon={item.icon}
                  label={minutesLabel(time)}
                  selected={travel === item.mode}
                  onPress={() => setMode(item.mode)}
                  accessibilityLabel={`${item.spoken}, ${minutesSpoken(time)}`}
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
    map: { flex: 1 },
    back: { position: 'absolute', left: Layout.navSide },
    // Barra fija: su orilla lleva un filo, como toda barra fija.
    bar: {
      paddingTop: Layout.screen, paddingHorizontal: Layout.screen,
      backgroundColor: t.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border,
    },
    name: { ...Type.headline, color: t.text },
    meta: { ...Type.note, marginTop: 2, color: t.textSecondary },
    modes: { flexDirection: 'row', gap: 8, marginTop: Layout.inset },
    go: { marginTop: Layout.inset },
  });
}
