module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo (SDK 57) already injects react-native-worklets/plugin
    // when the package is installed. Do not add it again — double-transform
    // can break release bundles.
    presets: ['babel-preset-expo'],
  };
};
