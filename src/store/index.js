import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persistStore, persistReducer } from 'redux-persist';
import autoMergeLevel1 from 'redux-persist/lib/stateReconciler/autoMergeLevel1';

import authReducer from './slices/authSlice';
import languageReducer from './slices/languageSlice';
import healthReducer from './slices/healthSlice';
import settingsReducer from './slices/settingsSlice';

const rootReducer = {
  auth: authReducer,
  language: languageReducer,
  health: healthReducer,
  settings: settingsReducer,
};

// We persist only non-sensitive settings. Health records are kept in SQLite
// (encrypted) and intentionally NOT in Redux-persist to limit memory use on
// low-end devices.
const persistConfig = {
  key: 'arogyaai-root',
  storage: AsyncStorage,
  whitelist: ['auth', 'language', 'settings'],
  stateReconciler: autoMergeLevel1,
};

const persistedReducer = persistReducer(persistConfig, (state, action) =>
  Object.entries(rootReducer).reduce((acc, [key, reducer]) => {
    acc[key] = reducer(state ? state[key] : undefined, action);
    return acc;
  }, {})
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefault) =>
    getDefault({
      // SQLite writes and large records can trip the serializability check.
      serializableCheck: false,
      immutableCheck: false,
    }),
});

export const persistor = persistStore(store);

export default store;
