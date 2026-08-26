const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration tuned for an offline-first build:
 * - Keeps the JS bundle small by disabling haste package exports where possible.
 * - Allows .tflite model assets to be bundled and required from src/ml/models.
 */
const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

const config = {
  resolver: {
    assetExts: [...assetExts, 'tflite', 'pb', 'txt'],
    sourceExts: [...sourceExts, 'json'],
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(defaultConfig, config);
