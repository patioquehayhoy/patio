// https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// `design-source/` guarda exports de Figma Make (proyecto web Vite/React, NO React Native).
// Es material de diseño de referencia — nunca debe entrar al bundle de la app.
// Ver design-source/README.md.
config.resolver.blockList = [/design-source\/.*/];

// Medir pantallas en el navegador (PATIO_MEDIR=1 npx expo start --web): el mapa
// nativo se cambia por una caja. Nunca afecta a iOS ni a Android.
if (process.env.PATIO_MEDIR === '1') {
  const path = require('node:path');
  const resolveRequest = config.resolver.resolveRequest;
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (platform === 'web' && moduleName === 'react-native-maps') {
      return { type: 'sourceFile', filePath: path.join(__dirname, 'scripts/design/web-stubs/react-native-maps.js') };
    }
    return resolveRequest ? resolveRequest(context, moduleName, platform) : context.resolveRequest(context, moduleName, platform);
  };
}

module.exports = config;
