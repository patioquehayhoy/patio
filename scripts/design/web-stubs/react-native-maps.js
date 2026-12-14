// Solo para medir pantallas en el navegador (PATIO_MEDIR=1, ver metro.config.js):
// el mapa nativo no existe en web; aquí es una caja gris del mismo tamaño, con cada marca
// donde le toca, para revisar qué se ve al abrir y qué cambia al tocar otra.
const React = require('react');
const { Pressable, View } = require('react-native');

const Space = React.createContext(() => null);
const START = { latitude: 19.43, longitude: -99.13, latitudeDelta: 0.012, longitudeDelta: 0.012 };
const wide = (latitude) => Math.cos((latitude * Math.PI) / 180);

const MapView = React.forwardRef(function MapView({ style, children, initialRegion, region, pointerEvents, onMapReady, onRegionChangeComplete }, ref) {
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const [moved, setMoved] = React.useState(initialRegion ?? START);
  const shown = region ?? moved;
  const { width, height } = size;
  const move = (next) => { setMoved(next); if (onRegionChangeComplete) onRegionChangeComplete(next); };
  React.useImperativeHandle(ref, () => ({
    animateToRegion: move,
    animateCamera() {},
    fitToCoordinates(points, options = {}) {
      if (!width || !points.length) return;
      const pad = { top: 0, right: 0, bottom: 0, left: 0, ...options.edgePadding };
      const lats = points.map((point) => point.latitude);
      const lngs = points.map((point) => point.longitude);
      const [south, north, west, east] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
      const middle = { latitude: (south + north) / 2, longitude: (west + east) / 2 };
      const cos = wide(middle.latitude);
      const [free, tall] = [Math.max(40, width - pad.left - pad.right), Math.max(40, height - pad.top - pad.bottom)];
      const scale = Math.min(tall / Math.max(north - south, 0.0001), free / Math.max((east - west) * cos, 0.0001));
      move({
        latitude: middle.latitude + (pad.top + tall / 2 - height / 2) / scale,
        longitude: middle.longitude - (pad.left + free / 2 - width / 2) / (scale * cos),
        latitudeDelta: height / scale, longitudeDelta: width / (scale * cos),
      });
    },
    getCamera: async () => ({ center: { latitude: shown.latitude, longitude: shown.longitude }, zoom: 14 }),
    pointForCoordinate: async () => ({ x: 0, y: 0 }),
  }));
  React.useEffect(() => { if (width && onMapReady) onMapReady(); }, [width, onMapReady]);
  const cos = wide(shown.latitude);
  const scale = Math.min(height / shown.latitudeDelta, width / (shown.longitudeDelta * cos));
  const place = (point) => (width ? {
    left: width / 2 + (point.longitude - shown.longitude) * cos * scale,
    top: height / 2 - (point.latitude - shown.latitude) * scale,
  } : null);
  return React.createElement(
    View,
    { pointerEvents, style: [style, { backgroundColor: '#d9d6cf', overflow: 'hidden' }], onLayout: (event) => setSize(event.nativeEvent.layout) },
    React.createElement(Space.Provider, { value: place }, children),
  );
});

/** La marca, con su centro (más `centerOffset`) en su coordenada, como en el mapa de Apple. */
const Marker = ({ children, coordinate, centerOffset, opacity = 1, zIndex, accessibilityLabel, onPress }) => {
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const at = React.useContext(Space)(coordinate);
  if (!at || opacity === 0) return null;
  const { x = 0, y = 0 } = centerOffset ?? {};
  return React.createElement(Pressable, {
    accessibilityRole: 'button', accessibilityLabel, onLayout: (event) => setSize(event.nativeEvent.layout),
    onPress: (event) => onPress && onPress(event),
    style: { position: 'absolute', zIndex, left: at.left - size.width / 2 + x, top: at.top - size.height / 2 + y },
  }, children);
};
const Nothing = () => null;
module.exports = { __esModule: true, default: MapView, Marker, Callout: Nothing, Circle: Nothing, Polygon: Nothing, Polyline: Nothing, PROVIDER_GOOGLE: 'google', PROVIDER_DEFAULT: null };
