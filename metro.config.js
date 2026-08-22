// Sentry's wrapper around the Expo defaults; it emits the source maps that make
// released stack traces readable.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

module.exports = getSentryExpoConfig(__dirname);
