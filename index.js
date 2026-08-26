/**
 * ArogyaAI - Application entry point.
 * Registers the root component and bootstraps i18n, Redux, and the SQLite DB.
 */
import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

import './src/i18n';
import { initDatabase } from './src/services/database';
import { registerBackgroundSync } from './src/services/sync';

// Initialize local SQLite DB (offline-first) before the app renders.
initDatabase()
  .then(() => registerBackgroundSync())
  .catch((err) => console.warn('[ArogyaAI] init warning:', err));

AppRegistry.registerComponent(appName, () => App);
