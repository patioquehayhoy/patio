// Los colores del mapa, también para dibujar uno chiquito sin mapa: el primer círculo de «sus
// lugares» en un perfil (components/profile-places, 24 dic 2026).
export const MAP_TINT = {
  light: { land: '#e9e8e0', park: '#dde0d4', road: '#ffffff' },
  dark: { land: '#191a1b', park: '#232424', road: '#262626' },
} as const;

// Muted monochrome style for Google Maps provider (Android + iOS PROVIDER_GOOGLE)
// On iOS with default Apple provider, mapType="mutedStandard" handles the muted look
export const MAP_STYLE_LIGHT = [
  { elementType: 'geometry', stylers: [{ color: MAP_TINT.light.land }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8c8c84' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f4f3ee' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: MAP_TINT.light.park }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: MAP_TINT.light.road }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f0efea' }] },
  { featureType: 'road.arterial', elementType: 'labels.text.fill', stylers: [{ color: '#aaa99a' }] },
  { featureType: 'road.local', elementType: 'labels.text.fill', stylers: [{ color: '#c0bfb8' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c8cfd8' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
];

export const MAP_STYLE_DARK = [
  { elementType: 'geometry', stylers: [{ color: MAP_TINT.dark.land }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#505048' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#111112' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: MAP_TINT.dark.park }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: MAP_TINT.dark.road }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2e2e2e' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e0e10' }] },
];
