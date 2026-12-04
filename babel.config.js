module.exports = api => {
  // Expo's Metro transformer supplies isDev. Keep the RN preset for Jest and bare Android.
  const expo = api.caller(caller => typeof caller?.isDev === 'boolean');
  return {presets: [expo ? 'babel-preset-expo' : 'module:@react-native/babel-preset']};
};
