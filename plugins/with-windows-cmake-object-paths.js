const { withGradleProperties } = require('expo/config-plugins');

module.exports = function withWindowsCmakeObjectPaths(config) {
  if (process.platform !== 'win32') {
    return config;
  }

  return withGradleProperties(config, (config) => {
    // Let CMake use its Windows default instead of Expo's 1024-character override.
    const propertyName = 'expo.android.cmakeObjectPathMax';
    const existingProperty = config.modResults.find(
      (property) => property.type === 'property' && property.key === propertyName,
    );

    if (existingProperty) {
      existingProperty.value = '0';
    } else {
      config.modResults.push({
        type: 'property',
        key: propertyName,
        value: '0',
      });
    }

    return config;
  });
};
