// Solo para medir pantallas en el navegador (PATIO_MEDIR=1, ver metro.config.js):
// el mapa nativo no existe en web; aquí es una caja gris del mismo tamaño.
const React = require('react');
const { View } = require('react-native');

const MapView = React.forwardRef(function MapView({ style, children }, ref) {
  React.useImperativeHandle(ref, () => ({ animateToRegion() {}, animateCamera() {}, fitToCoordinates() {}, getCamera: async () => ({ center: { latitude: 19.43, longitude: -99.13 }, zoom: 14 }), pointForCoordinate: async () => ({ x: 0, y: 0 }) }));
  return React.createElement(View, { style: [style, { backgroundColor: '#d9d6cf' }] }, children);
});
const Marker = ({ children }) => React.createElement(View, { style: { display: 'none' } }, children);
module.exports = { __esModule: true, default: MapView, Marker, Callout: Marker, Circle: () => null, Polygon: () => null, Polyline: () => null, PROVIDER_GOOGLE: 'google', PROVIDER_DEFAULT: null };
