const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Reanimated/worklets need JSI globals before eager imports run.
// Expo's default eager loading can crash on boot without inline requires.
config.transformer.getTransformOptions = async () => ({
  transform: {
    inlineRequires: true,
  },
});

module.exports = config;
